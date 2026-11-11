import { promises as fs } from "node:fs";
import path from "node:path";
import { isByobSlug } from "./byob";
import { PRODUCTS } from "./products";
import { isActive } from "./entitlements";
import { DevFileStore } from "./store.server";
import { deleteOwnAccount } from "./account.server";
import { newId } from "./store";
import type { CertSlug, GrantRecord } from "./types";

/**
 * The First Seven — reviewer-comp program, DEV face (Comp Review
 * Program proposal, Oct 26, 2026, §2 as amended by Eric's build order).
 *
 * Three Desk-issued profiles — Test 1 · Test 2 · Test 3 — each carrying
 * a TERM-SCOPED comp grant in the owner grant's variant: All-Access
 * scope (every catalog product) + PLUS state, written as ordinary
 * entitlement rows (source "admin", order_id NULL — a comp is never
 * countable as revenue) with a 7-day expiry, plus one GrantRecord
 * (kind "reviewer-comp") per arming as the audit trail.
 *
 * The mechanics of record, and where each one lives:
 *  - DORMANT UNTIL FIRST SIGN-ON: creation writes NO entitlements.
 *    The grant arms at the profile's first authentication — on the dev
 *    face that is the /api/dev/entitlements sync a signed-in session
 *    performs on load (armCompIfDormant, called from that route).
 *  - 7 DAYS FROM ARMING: rows are granted with termDays 7, so
 *    startsAt = the arming moment and expiresAt = +7 days; the lapse
 *    itself is the estate's ordinary isActive expiry — no special
 *    cutoff code exists or is needed. No grace window.
 *  - DELETION AT EXPIRY: after the exit instrument, deleteCompProfile
 *    removes login, profile, and personal data through the account
 *    deletion path (deleteOwnAccount) and then VERIFIES the deletion
 *    by independent re-reads; the comp record stamps the verification.
 *    Retained per the program's consent terms: this lifecycle record
 *    and the GrantRecord (the audit trail), plus the tester's
 *    consented feedback/review artifacts (program files, not here).
 *  - FAKE PERSONAS: each comp profile can hold fake candidate
 *    personas (label + display name + target certs + exam date).
 *    Switching writes the persona's candidate context into the live
 *    profile (saving the outgoing context back to its persona), so a
 *    tester genuinely walks the surfaces as different candidates.
 *    Personas are test data by construction — they share the comp
 *    account's entitlements and data, are never counted as users,
 *    and are cleared when the profile deletes.
 *
 * Passwords: this module never creates, sets, reads, or stores a
 * hand-out password. The mirror users are created with a non-login
 * marker, exactly like /api/dev/register's mirrors; the profiles'
 * hand-out passwords belong to the Secure Vault step (see the build
 * record — that step is Eric's, via secure cards).
 *
 * Production: this module is the dev face (file store beside the
 * devdb). The production steps that remain are named in the build
 * record: migration 0037 (STAGED — widens ops_grants.source to
 * 'reviewer-comp' and adds comp_profiles), a --prod variant of the
 * operator script, and the arming hook beside maybeClaimUnmatched in
 * the production branch of getServerAccess. Nothing here runs against
 * Supabase.
 */

export const COMP_TERM_DAYS = 7;
export const COMP_SEATS = ["Test 1", "Test 2", "Test 3"] as const;
export type CompSeat = (typeof COMP_SEATS)[number];

export function compEmailForSeat(seat: CompSeat): string {
  return `${seat.toLowerCase().replace(" ", "")}@thepreventiondesk.com`;
}

export interface CompPersona {
  id: string;
  label: string;
  displayName: string;
  targetCerts: CertSlug[];
  examDate: string | null;
  createdAt: string;
}

export interface CompProfileRecord {
  seat: CompSeat;
  email: string;
  userId: string | null;
  state: "dormant" | "armed" | "deleted";
  createdAt: string;
  activatedAt: string | null;
  expiresAt: string | null;
  deletedAt: string | null;
  deletionVerified: boolean;
  grantRecordId: string | null;
  activePersonaId: string | null;
  personas: CompPersona[];
  personasClearedAtDeletion: number | null;
}

interface CompDb {
  profiles: CompProfileRecord[];
}

function compDir(): string {
  return process.env.PD_DEVDB_DIR ?? process.cwd();
}

function compFile(): string {
  return path.join(compDir(), "comp-profiles.json");
}

async function loadCompDb(): Promise<CompDb> {
  try {
    const raw = await fs.readFile(compFile(), "utf8");
    const parsed = JSON.parse(raw) as Partial<CompDb>;
    return { profiles: Array.isArray(parsed.profiles) ? parsed.profiles : [] };
  } catch {
    return { profiles: [] };
  }
}

async function saveCompDb(db: CompDb): Promise<void> {
  await fs.mkdir(compDir(), { recursive: true });
  await fs.writeFile(compFile(), JSON.stringify(db, null, 2), "utf8");
}

export async function getCompByEmail(email: string): Promise<CompProfileRecord | null> {
  const db = await loadCompDb();
  return db.profiles.find((p) => p.email === email.trim().toLowerCase()) ?? null;
}

export async function getCompBySeat(seat: string): Promise<CompProfileRecord | null> {
  const db = await loadCompDb();
  return db.profiles.find((p) => p.seat === seat) ?? null;
}

async function upsertComp(record: CompProfileRecord): Promise<void> {
  const db = await loadCompDb();
  const i = db.profiles.findIndex((p) => p.seat === record.seat);
  if (i >= 0) db.profiles[i] = record;
  else db.profiles.push(record);
  await saveCompDb(db);
}

/** Create the three profiles DORMANT: mirror users exist, comp records
 *  exist, and NO entitlement rows are written — the grant arms only
 *  at first sign-on. Idempotent per seat. */
export async function createCompProfiles(grantedBy: string): Promise<CompProfileRecord[]> {
  const store = new DevFileStore();
  const out: CompProfileRecord[] = [];
  for (const seat of COMP_SEATS) {
    const existing = await getCompBySeat(seat);
    if (existing) {
      out.push(existing);
      continue;
    }
    const email = compEmailForSeat(seat);
    const user = await store.createUser(email, "comp-dormant-no-login", seat);
    const record: CompProfileRecord = {
      seat,
      email,
      userId: user.id,
      state: "dormant",
      createdAt: new Date().toISOString(),
      activatedAt: null,
      expiresAt: null,
      deletedAt: null,
      deletionVerified: false,
      grantRecordId: null,
      activePersonaId: null,
      personas: [],
      personasClearedAtDeletion: null,
    };
    await upsertComp(record);
    console.log(`[comp] created dormant profile ${seat} <${email}> by ${grantedBy}`);
    out.push(record);
  }
  return out;
}

/** THE ARMING — called from the dev face's first-authentication seam
 *  (/api/dev/entitlements). If the account bearing this email is a
 *  dormant comp profile, write the term-scoped grant now: every
 *  catalog product, source "admin", no order row, termDays = 7, plus
 *  the reviewer-comp GrantRecord. Returns the armed record, or null
 *  when there was nothing to arm. Fail-soft by contract with the
 *  caller (an arming error must never lock a session out). */
export async function armCompIfDormant(email: string): Promise<CompProfileRecord | null> {
  const record = await getCompByEmail(email);
  if (!record || record.state !== "dormant") return null;
  const store = new DevFileStore();
  const user = await store.findUserByEmail(record.email);
  if (!user) return null;

  const existing = await store.listEntitlements(user.id);
  const now = new Date();
  const grantedNow: string[] = [];
  const alreadyActive: string[] = [];
  for (const product of PRODUCTS) {
    // Diagnostic routes are NEVER blanket-armed (Diagnostic Code
    // Enforcement, Oct 26, 2026): a diagnostic grant is a seat-scoped
    // grant of record — the First Seven markings name the Diagnostic
    // for Test 1 and Test 3 and exclude Test 2 by design. Arming every
    // catalog slug here would hand Test 2 (and both routes, to every
    // seat) what the ruling reserves to the named grant write.
    if (product.kind === "diagnostic") continue;
    // Field Mode is never blanket-armed either (Run #5, Oct 27,
    // 2026): a field-mode grant is an issued grant of record on the
    // pilot path, not catalog furniture — arming every comp seat
    // with it would hand out what issuance reserves to a named
    // grant write, the diagnostic reasoning exactly.
    if (product.kind === "field-mode") continue;
    // BYOB tiers are never blanket-armed either (BYOB provisioning
    // conform, Oct 27, 2026): a byob-N slug is a count, not contents —
    // a comp carries no pick, so a bare byob row would confer nothing
    // (BYOB has no COVERS entry) and invent nothing. The seat still
    // reaches every packet directly through its own slug below.
    if (isByobSlug(product.slug)) {
      console.log(
        `[comp] skipped ${product.slug} for ${record.seat} — BYOB slugs are never blanket-armed (a comp carries no pick; a bare byob row confers nothing and invents nothing)`,
      );
      continue;
    }
    // The Retake Reset is never blanket-armed either (U10 Rescue
    // Door, Oct 27, 2026): it is an engagement against an entered
    // result in the holder's own account — a comp seat holds no
    // entered result, so arming the slug would mint engagements
    // with nothing behind them, and its price binds to verified
    // packet ownership a blanket grant does not speak to.
    if (product.kind === "retake-reset") continue;
    // The companions are never blanket-armed either (the
    // companion sale forms, Nov 8, 2026): a companion is a
    // program on the funnel-head pair's own surfaces and sale
    // forms — arming every comp seat with the rows would hand
    // out what the pair's own build and Forms 1-3 reserve.
    if (product.kind === "companion") continue;
    const covered = existing.some((e) => e.productSlug === product.slug && isActive(e, now));
    if (covered) {
      alreadyActive.push(product.slug);
      continue;
    }
    await store.grantEntitlement(user.id, product.slug, "admin", null, COMP_TERM_DAYS);
    grantedNow.push(product.slug);
  }
  const grant: GrantRecord = {
    id: newId("grant"),
    kind: "reviewer-comp",
    userId: user.id,
    email: record.email,
    grantedBy: "comp-program (armed at first sign-on)",
    grantedAt: now.toISOString(),
    slugsGranted: grantedNow,
    slugsAlreadyActive: alreadyActive,
  };
  await store.recordGrant(grant);

  const armed: CompProfileRecord = {
    ...record,
    userId: user.id,
    state: "armed",
    activatedAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + COMP_TERM_DAYS * 86_400_000).toISOString(),
    grantRecordId: grant.id,
  };
  await upsertComp(armed);
  console.log(
    `[comp] ARMED ${record.seat} <${record.email}> at ${armed.activatedAt} — ${grantedNow.length} slugs, expires ${armed.expiresAt}`,
  );
  return armed;
}

/** The derived state a surface should report: an armed profile whose
 *  rows have all lapsed reads "expired" even before deletion runs. */
export async function compStatusFor(email: string): Promise<{
  seat: CompSeat;
  state: "dormant" | "armed" | "expired" | "deleted";
  activatedAt: string | null;
  expiresAt: string | null;
  personas: number;
} | null> {
  const record = await getCompByEmail(email);
  if (!record) return null;
  if (record.state === "deleted") {
    return { seat: record.seat, state: "deleted", activatedAt: record.activatedAt, expiresAt: record.expiresAt, personas: 0 };
  }
  if (record.state === "dormant") {
    return { seat: record.seat, state: "dormant", activatedAt: null, expiresAt: null, personas: record.personas.length };
  }
  const store = new DevFileStore();
  const rows = record.userId ? await store.listEntitlements(record.userId) : [];
  const anyActive = rows.some((e) => isActive(e));
  return {
    seat: record.seat,
    state: anyActive ? "armed" : "expired",
    activatedAt: record.activatedAt,
    expiresAt: record.expiresAt,
    personas: record.personas.length,
  };
}

/** Proof/ops helper: move a profile's rows into the past so the real
 *  lapse path closes its surfaces without waiting out the term. */
export async function expireCompNow(seat: string): Promise<number> {
  const record = await getCompBySeat(seat);
  if (!record || !record.userId) return 0;
  const store = new DevFileStore();
  return store.setEntitlementsExpiry(record.userId, new Date(Date.now() - 60_000).toISOString());
}

/** The verified deletion: run the account deletion path, then prove
 *  by independent re-reads that login, profile, and entitlements are
 *  gone. Personas clear with the profile; the lifecycle record and
 *  the GrantRecord remain as the program's audit trail. */
export async function deleteCompProfile(seat: string): Promise<CompProfileRecord | null> {
  const record = await getCompBySeat(seat);
  if (!record || record.state === "deleted" || !record.userId) return record;
  const personasCleared = record.personas.length;
  await deleteOwnAccount({ id: record.userId, email: record.email });

  const store = new DevFileStore();
  const userGone = (await store.findUserByEmail(record.email)) === null;
  const profileGone = (await store.getProfile(record.userId)) === null;
  const rowsGone = (await store.listEntitlements(record.userId)).length === 0;
  const verified = userGone && profileGone && rowsGone;

  const deleted: CompProfileRecord = {
    ...record,
    state: "deleted",
    deletedAt: new Date().toISOString(),
    deletionVerified: verified,
    personas: [],
    activePersonaId: null,
    personasClearedAtDeletion: personasCleared,
  };
  await upsertComp(deleted);
  console.log(
    `[comp] DELETED ${record.seat} <${record.email}> — verified=${verified} (user ${userGone}, profile ${profileGone}, rows ${rowsGone}), personas cleared ${personasCleared}`,
  );
  return deleted;
}

/** Add a fake candidate persona under a comp profile. Personas are
 *  the tester's own test data — created only while the profile lives. */
export async function addCompPersona(
  seat: string,
  input: { label: string; displayName: string; targetCerts: CertSlug[]; examDate: string | null },
): Promise<CompPersona | null> {
  const record = await getCompBySeat(seat);
  if (!record || record.state === "deleted") return null;
  const persona: CompPersona = {
    id: newId("persona"),
    label: input.label.trim(),
    displayName: input.displayName.trim(),
    targetCerts: [...input.targetCerts],
    examDate: input.examDate || null,
    createdAt: new Date().toISOString(),
  };
  record.personas = [...record.personas, persona];
  await upsertComp(record);
  return persona;
}

/** Walk as a persona (or back to the profile's own identity with
 *  personaId null): the outgoing context is saved back into the
 *  persona being left, then the target persona's context is written
 *  into the live profile. Returning to the profile's own identity
 *  restores the seat label as the display name and clears the
 *  candidate context (targets + exam date) — the seat's own identity
 *  carries no candidate context of its own. */
export async function switchCompPersona(
  seat: string,
  personaId: string | null,
): Promise<CompProfileRecord | null> {
  const record = await getCompBySeat(seat);
  if (!record || record.state === "deleted" || !record.userId) return null;
  const store = new DevFileStore();
  const live = await store.getProfile(record.userId);
  if (!live) return null;

  // Save the outgoing context back into the persona being left.
  if (record.activePersonaId) {
    const leaving = record.personas.find((p) => p.id === record.activePersonaId);
    if (leaving) {
      leaving.displayName = live.displayName;
      leaving.targetCerts = [...live.targetCerts];
      leaving.examDate = live.examDate;
    }
  }

  if (personaId === null) {
    await store.updateProfile(record.userId, {
      displayName: record.seat,
      targetCerts: [],
      examDate: null,
    });
    record.activePersonaId = null;
  } else {
    const target = record.personas.find((p) => p.id === personaId);
    if (!target) return null;
    await store.updateProfile(record.userId, {
      displayName: target.displayName,
      targetCerts: [...target.targetCerts],
      examDate: target.examDate,
    });
    record.activePersonaId = target.id;
  }
  await upsertComp(record);
  return record;
}
