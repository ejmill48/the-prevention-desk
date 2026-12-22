import { productBySlug, PRODUCTS } from "./products";
import type { CertSlug, Entitlement, GrantRecord, ProductKind } from "./types";

/**
 * Pure entitlement logic — the same rules the Supabase RLS policies enforce in
 * production (see supabase/migrations/0001_init.sql). The label on an account
 * is ALWAYS computed from entitlements, never stored or hand-set.
 */

export function isActive(e: Entitlement, now: Date = new Date()): boolean {
  const t = now.getTime();
  if (new Date(e.startsAt).getTime() > t) return false;
  if (e.expiresAt && new Date(e.expiresAt).getTime() <= t) return false;
  return true;
}

export function activeEntitlements(list: Entitlement[], now: Date = new Date()): Entitlement[] {
  return list.filter((e) => isActive(e, now));
}

export function ownsProduct(list: Entitlement[], slug: string, now: Date = new Date()): boolean {
  return list.some((e) => e.productSlug === slug && isActive(e, now));
}

/** PLUS-CARRYING slugs (Commerce Wiring Batch, Oct 28, 2026): the
 *  slugs whose ACTIVE entitlement row carries PLUS access for its
 *  term. The PLUS terms themselves (kind "plus_term") — and, since
 *  the seat's ruling (Money's Terms Posture, adopted Oct 28, 2026),
 *  the Training Division membership: the membership CONTAINS PLUS
 *  itself (charter A-13), so a membership row carries PLUS for the
 *  membership's own term. The composition lives HERE, in the
 *  entitlement layer, as one named read — every PLUS gate (isPlus,
 *  the grant paths' term handling) consults this predicate, so the
 *  composition can never drift between readers. A holder WITH a
 *  personal PLUS term runs TWO INDEPENDENT TERMS: the membership
 *  row is its own row with its own startsAt/expiresAt; nothing here
 *  merges, extends, or converts either row, and when one term
 *  lapses the other still carries PLUS on its own dates. PLUS alone
 *  never implies the membership (hasTrainingDivisionMembership
 *  below reads the membership slug only). */
export function isPlusCarryingSlug(slug: string): boolean {
  const p = productBySlug(slug);
  if (!p) return false;
  // THE FOLD (Nov 27, 2026): the fold's Membership (kind
  // "membership", $159.99/yr) is the PLUS-class successor — it
  // joins this predicate, so every PLUS gate estate-wide (the
  // tutor fence, the Trouble Deck, the archives, the PLUS lab
  // tier, the watch gate) reads a Membership holder exactly as
  // it reads a PLUS term holder. PLUS terms themselves stand
  // for their holders until their terms lapse; the fold
  // retires the SKUs, never the rows.
  return p.kind === "plus_term" || p.kind === "td_membership" || p.kind === "membership";
}

/** PLUS member: an unexpired PLUS-carrying term entitlement (a PLUS
 *  term, or a Training Division membership — which contains PLUS). */
export function isPlus(list: Entitlement[], now: Date = new Date()): boolean {
  return list.some((e) => {
    if (!isActive(e, now)) return false;
    return isPlusCarryingSlug(e.productSlug);
  });
}

/** THE FOLD'S PER-CERT PLAN READ (Nov 27, 2026): the member's plan
 *  tier for one cert — "certified" while a Certified conferral for
 *  the cert stands active, else "study" while a Study conferral
 *  stands, else null. ONE state by construction: Certified is read
 *  first and wins, so a member whose Study row and Certified row
 *  both stand (the upgrade's grant form — the Certified row bound
 *  to the upgrade order, the Study row untouched) reads exactly
 *  one tier, never two stacked plans. Plan rows are permanent
 *  (no term); isActive still applies, so a refund-expired row
 *  reads as no plan. The flip's grant/refund arms live in
 *  lib/store.server.ts; this predicate only states what the rows
 *  in hand mean. */
export function planTierFor(
  list: Entitlement[],
  cert: CertSlug,
  now: Date = new Date(),
): "certified" | "study" | null {
  return planTierForTrack(list, cert, now);
}

/** THE SEVENTH LINE'S TRACK READ (Nov 28, 2026 — the seat's
 *  ruling, Nov 27, 2026, 21:46 PST): the same one-state plan
 *  read keyed to a TRACK rather than a cert — the
 *  Driver/Operator desk's line ("do"), whose plans confer
 *  through the desk's own pair, keyed to the driver-operator
 *  bank. planTierFor above is this read at a cert key; the
 *  flip fence and the grant expansion below speak the track
 *  form so the seventh line flips and grants exactly as the
 *  six cert lines do. */
export function planTierForTrack(
  list: Entitlement[],
  track: string,
  now: Date = new Date(),
): "certified" | "study" | null {
  if (ownsProduct(list, `certified-${track}`, now)) return "certified";
  if (ownsProduct(list, `study-${track}`, now)) return "study";
  return null;
}

/** The ACCESS predicate: the account holds any active entitlement at
 *  all. This is an access read, not the account label — AskTheDesk's
 *  study-scope mirror reads it because the server's study entitlement
 *  is "owners + PLUS" regardless of how the access arrived (a granted
 *  member studies exactly as a buyer does). The LABEL's truth-by-
 *  source rule is memberAccessClass below; do not "fix" this
 *  predicate into it, or granted members' faces would lock a scope
 *  the server admits them to. */
export function isPaidMember(list: Entitlement[], now: Date = new Date()): boolean {
  return activeEntitlements(list, now).length > 0;
}

/**
 * THE MEMBER LABEL'S SOURCE RULE (Owner Defect #7 cure, Oct 30,
 * 2026 — Eric's screenshot of a granted reviewer's profile printing
 * "PAID MEMBER — PLUS · rate locked" on a pure admin grant): the
 * label tells the truth about HOW the access arrived, read off the
 * entitlement rows' own source (lib/types.ts EntitlementSource):
 *   · "paid"    — at least one ACTIVE row carries source "purchase":
 *                 a paid order stands behind the account's access.
 *   · "granted" — the account holds active rows but NONE by
 *                 purchase: every row arrived by grant (source
 *                 "admin" — the comp / reviewer / tester grants —
 *                 or "promo"). No money moved; the label says so.
 *   · "free"    — no active rows at all.
 * A mixed account (any purchase row standing, grants beside it)
 * reads "paid": the paid claim is true of it, and the grant rows
 * ride along unmentioned. The old derivation called every account
 * holding a row PAID, which printed a purchase claim on granted
 * faces estate-wide — this class read is the cure, and every label
 * print site reads it through memberLabel / MEMBER_LABEL_TEXT so
 * the faces can never drift apart again.
 *
 * THE OWNER CLASS (Defect #7 follow-on, Oct 30, 2026 — Eric ruled
 * proposal (B) at the seat): ahead of "granted" stands "owner" —
 * the account the Desk's own owner-comp operation of record
 * (lib/ownergrant.server.ts) granted in full. The class is NOT
 * derived from the entitlement rows: an owner-comp writes ordinary
 * "admin" rows, indistinguishable from any other admin grant at
 * the row level, deliberately (access checks read entitlements
 * only; there is no owner flag on a row). What distinguishes the
 * account is the ops grant RECORD the operation appends — and
 * those records live server-side only (public.ops_grants is
 * service-role only, migration 0012; the dev face is the file
 * store's GrantRecord list). So the marker ARRIVES here as a
 * caller-supplied fact (opts.ownerComp), resolved by the server
 * seam (lib/ownercomp.server.ts, surfaced to the client through
 * /api/access/owner-comp) — this layer stays pure, and NO identity
 * literal (no email, no user id) is ever compared here: proposal
 * (C), special-casing the owner's email in the derivation, stands
 * rejected on the cure record's face. The marker requires active
 * rows to speak (a comp whose rows were all revoked reads by its
 * rows, like any account), and it outranks "paid" as well as
 * "granted": the marker names whose account this is, and a
 * purchase the owner later makes on it does not rename it.
 */
export type MemberAccessClass = "owner" | "paid" | "granted" | "free";

export interface MemberAccessClassOptions {
  /** The owner-comp marker, resolved server-side from the ops
   *  grant records (lib/ownercomp.server.ts). Absent/false for
   *  every account the owner-comp operation has not granted. */
  ownerComp?: boolean;
}

export function memberAccessClass(
  list: Entitlement[],
  now: Date = new Date(),
  opts: MemberAccessClassOptions = {},
): MemberAccessClass {
  const active = activeEntitlements(list, now);
  if (active.length === 0) return "free";
  if (opts.ownerComp) return "owner";
  return active.some((e) => e.source === "purchase") ? "paid" : "granted";
}

/** The member label text per access class — ONE named constant per
 *  class per printed form (status = the upper-case tierline form;
 *  badge = the title-case pill form). The WORDING is the App chair's
 *  proposal of Oct 30, 2026, filed for the seat's eye in
 *  files/Owner Defect 7 - Header Pills + Member Label - Cure Record
 *  - 2026-10-30.md: when the seat rules the granted class's wording,
 *  the conform is one line per form HERE and every face follows.
 *  The "rate locked" tail is NOT label text and does not live here:
 *  it is a purchase posture (a PLUS term SOLD at a rate locked for
 *  the term), so print sites append it only for the paid class — a
 *  grant holds no rate and no lock, and the granted face never
 *  prints it (the same cure's adjudication). */
export const MEMBER_LABEL_TEXT: Record<MemberAccessClass, { status: string; badge: string }> = {
  owner: { status: "OWNER", badge: "Owner" },
  paid: { status: "PAID MEMBER", badge: "Paid Member" },
  granted: { status: "GRANTED MEMBER", badge: "Granted Member" },
  free: { status: "FREE MEMBER", badge: "Free Member" },
};

export function memberLabel(
  list: Entitlement[],
  now: Date = new Date(),
  opts: MemberAccessClassOptions = {},
): "FREE MEMBER" | "PAID MEMBER" | "GRANTED MEMBER" | "OWNER" {
  return MEMBER_LABEL_TEXT[memberAccessClass(list, now, opts)].status as
    | "FREE MEMBER"
    | "PAID MEMBER"
    | "GRANTED MEMBER"
    | "OWNER";
}

/**
 * THE OWNER-COMP RECORD SIGNATURE (Defect #7 follow-on, Oct 30,
 * 2026). The ops grant records (GrantRecord in the dev store;
 * public.ops_grants in production) carry ONE kind/source value —
 * "owner-comp" — for TWO different operations: the owner-comp
 * itself (lib/ownergrant.server.ts; scripts/owner-grant.mjs
 * --prod), and the Diagnostic route enrolment's admin arm
 * (lib/store.server.ts grantDiagnosticEnrollment), whose records
 * reuse the value because migration 0012's check originally
 * admitted nothing else. Kind alone therefore does NOT name the
 * owner, and this predicate never reads kind alone. What the
 * enrolment's records can never carry is the owner-comp's
 * SIGNATURE: the enrolment grants exactly ONE route slug
 * (diagnostic-2021 or diagnostic-2024 — DiagnosticEnrollmentInput
 * takes one edition), while every owner-comp run partitions the
 * whole catalog in a single record, so its granted ∪ already-
 * active set always covers the full-access signature slugs —
 * every PLUS term in the catalog plus All-Access. A record is an
 * owner-comp record when its kind is "owner-comp" AND its covered
 * set covers that signature. (A reviewer-comp record fails the
 * kind gate whatever it covers; Codie Harrington's personal grant
 * wrote no record at all, so it can never satisfy this read.) The
 * signature derives from the catalog at run time — the PLUS terms
 * by kind, All-Access by its slug of record — never a copied list.
 */
export function ownerCompSignatureSlugs(): string[] {
  return [
    ...PRODUCTS.filter((p) => p.kind === "plus_term").map((p) => p.slug),
    "all-access",
  ];
}

export function isOwnerCompRecord(
  rec: Pick<GrantRecord, "kind" | "slugsGranted" | "slugsAlreadyActive">,
): boolean {
  if (rec.kind !== "owner-comp") return false;
  const covered = new Set([...rec.slugsGranted, ...rec.slugsAlreadyActive]);
  return ownerCompSignatureSlugs().every((slug) => covered.has(slug));
}

/**
 * CFI SALE FENCE — LIFTED AT THE FLIP (Nov 9, 2026). While the
 * fence stood (Review 002 Decision 1 — NO CFI SALE BEFORE THE
 * FLIP, Oct 26, 2026), this was the access layer's one statement
 * of which certs' Exam Systems the unscoped conferral clauses
 * (PLUS membership, All-Access) did NOT open: canAccessSystem
 * consulted it at both clauses, and face copy describing who
 * opens a system (the Exam System locknote,
 * app/practice/[cert]/system/page.tsx) read the same predicate,
 * so the copy and the refusal could never disagree (QA-41 F-1.1
 * cure, Oct 27, 2026). The fence scoped only the two unscoped
 * clauses — a cert's own system/upgrade entitlement always
 * opened it (grants are not sales). At the flip the carve-out
 * retired in the same stroke as the sale fence (lib/products.ts
 * isCfiSaleFenced): unscoped coverage now reaches the CFI Exam
 * System like every other track's. The predicate and its readers
 * stand so the fence's history keeps one locus.
 */
export function isSystemMembershipFenced(cert: CertSlug): boolean {
  return false;
}

/** Paid Exam System access for a cert — the app-layer twin of the SQL policy:
 *  the cert's own system, the Systems Bundle (FI-I/FI-II, plus FF-I since
 *  the Nov 1, 2026 fence-frame widening documented at its clause below),
 *  All-Access, the Career Track (same scope), or an active PLUS membership
 *  (the paid practice layer). One deliberate divergence from the SQL text
 *  of record is documented at the Systems Bundle clause below. */
export function canAccessSystem(list: Entitlement[], cert: CertSlug, now: Date = new Date()): boolean {
  // The CFI fence's access limb stood here while the fence stood
  // (Review 002 Decision 1, Oct 26, 2026): neither unscoped clause
  // below opened the CFI Exam System pre-flip. It lifted at the
  // flip (Nov 9, 2026) with the fence whole — the two unscoped
  // guards read isSystemMembershipFenced, the fence's one
  // access-layer statement, defined directly above.
  if (!isSystemMembershipFenced(cert) && isPlus(list, now)) return true;
  if (ownsProduct(list, `${cert}-system`, now)) return true;
  // The Guide-Owner System Upgrade IS the cert's Exam System, bought at the
  // owner price — an upgrade entitlement opens the system exactly as the
  // system entitlement does (Hunt #4 H4-01, Oct 19, 2026: the webhook granted
  // the upgrade slug verbatim and this predicate — and the mirrored RLS
  // policy — refused it, stranding paid buyers at a locked door; migration
  // 0013 carries the matching RLS clause). Eligibility to RECEIVE an upgrade
  // grant is a separate question, enforced at grant time (the ladder fence
  // in lib/store.server.ts) — this predicate only states what an
  // entitlement in hand means.
  if (ownsProduct(list, `${cert}-system-upgrade`, now)) return true;
  // The Gauge Owner Completion IS the cert's Exam System, bought at
  // the completion price (The Gauge, adopted Oct 29, 2026): a
  // gauge-upgrade entitlement opens the system exactly as the
  // system-upgrade entitlement above does. Eligibility to RECEIVE
  // the completion grant is the ladder fence's question
  // (LADDER_RUNGS below + lib/store.server.ts) — this predicate
  // only states what an entitlement in hand means. The mirrored
  // RLS clause is the sitting's scoping work, as with the clauses
  // above; this predicate is the governing seam meanwhile.
  if (ownsProduct(list, `${cert}-gauge-upgrade`, now)) return true;
  // THE FOLD (Nov 27, 2026): the cert's Certified plan confers the
  // full gated bank — the Exam System's layer is the plan's exam
  // layer by the Sales Sheet's own shape (Certified = Study plus
  // the full gated bank, timed practice, the Tool Roll verdict,
  // and the run-through). A post-fold Gauge completion lands here
  // too: its grant is a Certified conferral (lib/store.server.ts),
  // while pre-fold gauge-upgrade rows keep the clause above.
  if (ownsProduct(list, `certified-${cert}`, now)) return true;
  // The Jump Bags and the EMT Voucher Bundle include their cert's Exam
  // System (Packet Integration catch, Oct 17, 2026: the profile already
  // handed those buyers an "Open the Exam System" link this predicate —
  // and the mirrored 0002 RLS policy — refused to honor).
  if (ownsProduct(list, `${cert}-exam-room-kit`, now)) return true;
  // The EMT bundles that include the packet pair: the Voucher Bundle and
  // the material + shirt bundles (Option A, seat, Oct 22, 2026 — their
  // shirt leg is a component code and grants no content access itself).
  if (
    cert === "emt" &&
    (ownsProduct(list, "emt-voucher-bundle", now) ||
      ownsProduct(list, "emt-material-tee-bundle", now) ||
      ownsProduct(list, "emt-material-crew-bundle", now) ||
      ownsProduct(list, "emt-full-boat-bundle", now))
  )
    return true;
  // The Systems Bundle as sold covers FI-I + FI-II (lib/products.ts:
  // "Systems Bundle — Inspector I + II Exam Systems"; lib/library.ts
  // COVERS and lib/tutor/usage.ts BUNDLE_CERTS agree), and this clause
  // is cert-scoped on the Oct 21, 2026 seat ruling (Entitlement
  // Integrity Audit — F-2/F-3 Fix Record, checker addendum): the clause
  // shipped unscoped and a bundle owner was SERVED every other cert's
  // System (EMT exercised) — over-service is a leak under the access
  // law (access = what was sold, server-checked). FF-I joins the scope
  // on ERIC'S FENCE-FRAME RULING (seat, Nov 1, 2026: "Widen the system
  // faces — bundle ownership honored everywhere; the lab doors stand
  // as they are"): the Lab Door Fence's direct arm
  // (ownsFf1SystemDirect, below) and the Library's module attribution
  // already read a bundle owner as a Firefighter I Exam System holder
  // at the trainers, so the System faces honor the same ownership.
  // The widening is exactly ff1 — FF-II, EMT, and CFI stay outside:
  // no part of the estate's ownership picture shows the bundles
  // covering them, and CFI is fenced besides (Review 002 Decision 1,
  // at this predicate's head). The catalog's copy still describes an
  // FI pair; this ruling governs the ACCESS reading, not the copy.
  // DELIBERATE DIVERGENCE until the sitting: the RLS mirror (policy
  // "questions by access" on public.questions; text of record
  // supabase/migrations/0013_upgrade_access.sql, clause introduced in
  // 0002) still carries this clause UNSCOPED — and its career-track
  // clause unscoped as well, where the TS twin below scopes it. Both
  // are named for a scoping migration in the sitting's §5a set. This
  // predicate is the narrower, governing seam for every app surface in
  // the meantime — do not "align" it back to the SQL.
  if ((cert === "fi1" || cert === "fi2" || cert === "ff1") && ownsProduct(list, "systems-bundle", now)) return true;
  // All-Access confers the CFI system only from the re-base flip
  // (the CFI fence at this predicate's head).
  if (!isSystemMembershipFenced(cert) && ownsProduct(list, "all-access", now)) return true;
  // The Career Track carries the same scope as the Systems Bundle
  // clause above: FI-I/FI-II as sold, plus FF-I on the Nov 1, 2026
  // fence-frame widening (the Track's owner stands in the trainers'
  // direct arm on the same basis).
  if ((cert === "fi1" || cert === "fi2" || cert === "ff1") && ownsProduct(list, "career-track", now)) return true;
  // The packages (Eric's structure ruling, Nov 9, 2026): a package
  // confers its track's Exam System like the kit on its desk does
  // (the `${cert}-exam-room-kit` clause above) — the FF-I and EMT
  // packages on their own certs, the ICC package on both
  // inspector certs, its contents' own spread.
  if (ownsProduct(list, `${cert}-package`, now)) return true;
  if ((cert === "fi1" || cert === "fi2") && ownsProduct(list, "icc-package", now)) return true;
  return false;
}

/**
 * The priced training modules' DIRECT Firefighter I system bases
 * (the Lab Door Fence, Eric's ruling via the CEO seat, Nov 1, 2026 —
 * "Fence the doors to the ruled boundary"): Reading Smoke and Read
 * the Door stand BESIDE All-Access, never inside it, so their
 * inclusion arms may not resolve through canAccessSystem("ff1") —
 * its All-Access clause admits on the pass alone. The direct basis
 * is the ff1 slug set canAccessSystem honors MINUS that clause:
 * the system row, the two upgrade rows, the exam-room kit, and the
 * two FI-scoped bundles as the Lab door's arm carries them. This
 * export is the predicate of record for every surface that resolves
 * the modules outside the Lab door (the Library display,
 * lib/library.ts itemAccess); lib/lab-lookup.ts carries its local
 * mirror of the same set in its ownership arms' established form
 * (that seam carries no entitlement-logic import — its audit
 * loaders are hand-mapped), and the two are pinned to each other
 * by the smoke/door audits at the door and the admission-pathway
 * probe at the display.
 */
export const FF1_SYSTEM_DIRECT_SLUGS: readonly string[] = [
  "ff1-system",
  "ff1-system-upgrade",
  "ff1-gauge-upgrade",
  "ff1-exam-room-kit",
  "systems-bundle",
  "career-track",
];

export function ownsFf1SystemDirect(list: Entitlement[], now: Date = new Date()): boolean {
  return FF1_SYSTEM_DIRECT_SLUGS.some((slug) => ownsProduct(list, slug, now));
}

/** The Timed Run is a PLUS feature (All-Access includes the practice layer). */
export function canAccessSim(list: Entitlement[], now: Date = new Date()): boolean {
  return isPlus(list, now) || ownsProduct(list, "all-access", now);
}

/** The Size-Up Simulator gate (Eric's ruling, Dec 8, 2026, carried
 *  at §8 of CD's design package): the simulator gates at the
 *  Certified tier and everything containing it — Certified ·
 *  Membership · PLUS/All-Access. A Certified conferral is any
 *  active certified-<track> row (the tier is the plan family, not
 *  one cert's plan — the simulator is cert-blind), and everything
 *  containing it is the standing canAccessSim set (the PLUS class:
 *  Membership · PLUS terms · Training Division membership, plus
 *  All-Access). A scene whose `free` flag stands runs free on
 *  the sample seat (the house carried the flag until its removal
 *  from the website library, Dec 11, 2026; no scene carries it
 *  now); that seat is the scene's own `free` flag in
 *  lib/sizeup-sim-scenes.ts, not this predicate. */
export function canAccessSizeUpSimulator(list: Entitlement[], now: Date = new Date()): boolean {
  if (canAccessSim(list, now)) return true;
  return list.some((e) => isActive(e, now) && e.productSlug.startsWith("certified-"));
}

/** The cert-scoped Timed Run read (THE FOLD, Nov 27, 2026): the
 *  standing canAccessSim set, plus the cert's Certified plan —
 *  Certified confers timed practice FOR ITS CERT, so the per-cert
 *  seats (the sim + cite faces and their grade/run gates) read
 *  this predicate, and a Certified holder of one cert gains no
 *  other cert's timed surfaces. Cert-blind seats keep reading
 *  canAccessSim above, unchanged. */
export function canAccessSimForCert(list: Entitlement[], cert: CertSlug, now: Date = new Date()): boolean {
  return canAccessSim(list, now) || ownsProduct(list, `certified-${cert}`, now);
}

/**
 * The PLUS archives — the QOTD archive and the Daily Board archive.
 * RULED (U-2, Eric, seat, Oct 21, 2026, 19:58 PDT — archives IN on
 * the canAccessSim precedent): All-Access joins PLUS at both archive
 * gates — the practice layer the pass already opens at the Sim now
 * includes the archives wherever the Desk keeps them. This is the
 * ONE predicate of record for both gates; the app PLUS envelope
 * follows the same set by the U-4 ruling (unlock route). Catalog
 * naming of the archives remains Eric's wording — access only.
 */
export function canAccessArchives(list: Entitlement[], now: Date = new Date()): boolean {
  return isPlus(list, now) || ownsProduct(list, "all-access", now);
}

/**
 * The Diagnostic gate (Diagnostic Code Enforcement, Oct 26, 2026 —
 * Eric's ruling: "Build the code enforcement — the Diagnostic opens
 * only for accounts holding its grant."). The Fire Inspector I
 * Readiness Check — 66 Sprint enrols ONLY through the pilot path, and
 * the grant is ROUTE-LEVEL (Sprint Routes ruling + addendum, Oct 26,
 * 2026; Diagnostic spec §17; the pilot packet offers one route and
 * says so): an enrolment writes exactly ONE route slug —
 * "diagnostic-2021" or "diagnostic-2024" — and each route's surfaces
 * require that route's slug. A grant for one route never opens the
 * other. Nothing else implies diagnostic access: not All-Access, not
 * PLUS, not any packet or bundle — the pilot path's enrolment (or an
 * ops grant of record naming the Diagnostic) is the only way in.
 * With no edition given, any route's grant satisfies the check (the
 * door-level question "is this account enrolled at all"); surfaces
 * that serve a specific route pass the edition and get the strict
 * route check.
 */
export type DiagnosticEdition = 2021 | 2024;

export const DIAGNOSTIC_SLUGS: Record<DiagnosticEdition, string> = {
  2021: "diagnostic-2021",
  2024: "diagnostic-2024",
};

/** Field Mode's grant slug (Run #5, Oct 27, 2026). Field Mode is a
 *  second, AHJ-facing product — the Diagnostic's navigation engine
 *  aimed at on-the-job code lookups — and it enrols the same way the
 *  Diagnostic does: issued grants only, never implied. Its catalog
 *  entry (kind "field-mode") exists so the entitlement FK can bind
 *  to it, exactly as the diagnostic entries do. */
export const FIELD_MODE_SLUG = "field-mode";

/** Field Mode access (Run #5, Oct 27, 2026): an ACTIVE entitlement
 *  on the field-mode slug — and nothing else. No packet, bundle,
 *  PLUS term, Crew, or diagnostic grant implies it, and it implies
 *  none of them. */
export function canFieldMode(list: Entitlement[], now = new Date()): boolean {
  return list.some((e) => e.productSlug === FIELD_MODE_SLUG && isActive(e, now));
}

/** Field Mode's Training Division section carry (Placement Batch FM,
 *  Oct 28, 2026 — seat ruling Q-A2). Field Mode is its own section
 *  inside the Training Division tab, and the access held by existing
 *  Field Mode holders carries into that section. The carrying class
 *  is stated positively and exhaustively: an ACTIVE entitlement row
 *  on the field-mode slug — the same single class canFieldMode has
 *  always read. No packet, bundle, PLUS term, Crew, diagnostic
 *  grant, officer grant, Training Officer add-on, or Studio
 *  grandfather class is a carrying class, and an expired or
 *  not-yet-started field-mode row carries nothing. This predicate
 *  is deliberately a named read of canFieldMode rather than a
 *  second enumeration, so the carry cannot drift from Field Mode's
 *  own access definition. The carry opens the Field Mode section
 *  only: it does not open the Training Division tab face, any other
 *  section of that tab, or any Bureau surface. Conversely, tab
 *  access by itself never satisfies this predicate and never opens
 *  a built overlay or drill — those still require canFieldMode. */
export function hasFieldModeSectionCarry(
  list: Entitlement[],
  now: Date = new Date(),
): boolean {
  return canFieldMode(list, now);
}

/** The Training Division tab's individual path (seat ruling, Oct 28,
 *  2026; the membership construct ruled the same day): alongside the
 *  department officer-grant chain, the TRAINING DIVISION membership
 *  opens the tab to certified and working firefighters individually
 *  — the tab is the practice home, and the membership is how a
 *  firefighter without a department grant reaches it. The membership
 *  is a separate SKU containing PLUS itself (Money's Terms Posture
 *  of record): it supersedes the PLUS add-on concept this seam was
 *  first reserved under, and it is not stacked on a PLUS term.
 *  PLUS alone does NOT imply it (the membership is its own grant),
 *  and it never implies the department surfaces: Plan & Run and
 *  Records read the officer grant, not this predicate.
 *
 *  DISPOSITION — EXECUTED (Commerce Wiring Batch, Oct 28, 2026, the
 *  disposition the Rename Batch reserved to this slice): the legacy
 *  seam is RETIRED and the SKU stands in its place. The legacy slug
 *  "training-officer-addon" named a superseded construct twice over
 *  (the retired tab name + the superseded add-on concept), the
 *  estate census for this batch found NO row in any store, no
 *  harness, no SQL, and no seed binding it — the seam was
 *  unexercisable by construction (no grant, comp, admin, or
 *  checkout path ever wrote it) — so retirement re-keys nothing:
 *  the membership registers under its own ruled slug,
 *  "training-division-membership", as a priced catalog product
 *  (kind "td_membership", $199, 365-day term — lib/products.ts),
 *  and grants flow through the normal paths. Field Mode's carry
 *  reads are untouched: the carry predicates (canFieldMode /
 *  hasFieldModeSectionCarry above) never read this seam — the
 *  legacy slug was cited in their NEIGHBORHOOD only as the tab's
 *  membership class name — and their behavior is byte-unchanged. */
export const TRAINING_DIVISION_MEMBERSHIP_SLUG = "training-division-membership";

export function hasTrainingDivisionMembership(
  list: Entitlement[],
  now: Date = new Date(),
): boolean {
  return list.some((e) => e.productSlug === TRAINING_DIVISION_MEMBERSHIP_SLUG && isActive(e, now));
}

/** The grandfather's DIRECT Firefighter I system rows — the Q-1
 *  fenced enumeration (see hasStudioConfiguratorGrandfather
 *  below): canAccessSystem's four direct ff1 clauses named as
 *  slugs. Set against FF1_SYSTEM_DIRECT_SLUGS above: that set is
 *  the priced modules' direct basis and carries the two FI-scoped
 *  bundles, as the Lab door's arm carries them; this set is the
 *  grandfather's, and the Q-1 ruling keeps the bundles out of it.
 *  The two sets answer different rulings and drift on different
 *  duties, so neither derives from the other. */
const FF1_GRANDFATHER_DIRECT_SLUGS: readonly string[] = [
  "ff1-system",
  "ff1-system-upgrade",
  "ff1-gauge-upgrade",
  "ff1-exam-room-kit",
];

/** The Size-Up Studio TO Configurator's GRANDFATHER predicate
 *  (Placement Batch 1, Oct 28, 2026 — seat ruling Q-A1). The
 *  Configurator re-homed from the Lab (/lab/studio) to the Training
 *  Officer tab (/bureau/training-officer/studio): from the move, the
 *  tab's access law governs it — an officer grant or the Training
 *  Division membership (the reserved seam above) — and EXISTING
 *  member holders are grandfathered: their
 *  access carries by grant, and nobody loses access they already
 *  hold. This predicate is that carry, stated as a POSITIVE
 *  enumeration of the entitlement classes that opened the
 *  Configurator's PLUS base under the pre-move gate (lib/lab-lookup
 *  labAllowed's plus branch over the ff1-pathway Studio bases — the
 *  classes the old face's own copy named: "PLUS or a Firefighter
 *  packet"). The carrying classes, in grant terms:
 *    (i)  an ACTIVE PLUS term — any plus_term product (plus-3mo ·
 *         plus-6mo · plus-1yr), or the Training Division membership
 *         (isPlus reads both as PLUS-carrying);
 *    (ii) Firefighter I Exam System ownership on a DIRECT row —
 *         an active row on ff1-system, ff1-system-upgrade,
 *         ff1-gauge-upgrade, or ff1-exam-room-kit (the Jump Bag
 *         carries its cert's System; the Gauge completion IS its
 *         cert's Exam System, as its canAccessSystem clause
 *         states);
 *    (iii) All-Access — an active all-access row.
 *  The Systems Bundle and Career Track reach ff1 in canAccessSystem
 *  only since the fence-frame widening (Nov 1, 2026 — the Systems
 *  Bundle clause above): before it their clauses were FI-I/FI-II-
 *  scoped and they were not carrying classes. As first built, this
 *  predicate was a single read of canAccessSystem("ff1") — never a
 *  second copy of its clauses, so the enumeration could not drift
 *  from the definition — and the widening would therefore have
 *  carried the two bundles into this CLOSED class mechanically.
 *  THE ENUMERATION IS FENCED TO DIRECT ROWS (Q-1 — Eric's ruling,
 *  seat, Nov 1, 2026, 17:28 PST: "Fence the enumeration — the
 *  Studio Configurator's grandfather class stays direct-row
 *  only"): grandfather = direct-row only, BY RULING, not by the
 *  access function's shape. The classes above are now enumerated
 *  explicitly in the function below and do NOT resolve through
 *  canAccessSystem: the bundles confer the FF-I System faces and
 *  the trainers (the widening, untouched), but they do not
 *  grandfather, and no future change to canAccessSystem's clauses
 *  moves this class. In exchange the enumeration carries its own
 *  drift duty: it reproduces canAccessSystem's ff1 read exactly
 *  as that read stood before the widening (the PLUS, All-Access,
 *  and four direct-row clauses), and if the predicate's DIRECT
 *  ff1 clauses ever change, this enumeration is re-read against
 *  them in the same stroke. Expiry is
 *  the entitlement layer's own (isActive inside every clause): a
 *  lapsed PLUS term or system row carries nothing, exactly as it
 *  opened nothing the day it lapsed. The free member base (the
 *  member-tier Studio scenario) is NOT a carrying class: that
 *  scenario's run stays in the Lab as a member activity, untouched
 *  by the move; what carries is the Configurator face, for the
 *  classes above. New access to the Configurator runs on the tab's
 *  law only — this predicate reads pre-move entitlement classes and
 *  creates none. */
export function hasStudioConfiguratorGrandfather(
  list: Entitlement[],
  now: Date = new Date(),
): boolean {
  if (isPlus(list, now)) return true;
  if (ownsProduct(list, "all-access", now)) return true;
  return FF1_GRANDFATHER_DIRECT_SLUGS.some((slug) => ownsProduct(list, slug, now));
}

/**
 * Walk the Inspection access (Inspection Simulator v1, Oct 27, 2026 —
 * the access tier Eric's accuracy pass confirmed): Scenario 1, the
 * signature demo, is FREE TO MEMBERS — any signed-in account (the
 * caller checks the session; this predicate answers the entitlement
 * half, which for the member tier is no entitlement at all). Further
 * scenarios are PLUS / packet-owner: an active PLUS term, or
 * ownership of any Fire Inspector packet (FI-I / FI-II / CFI Guide,
 * System, or System Upgrade), or a bundle that carries inspector
 * packets (Guides Bundle, Systems Bundle, Career Track, All-Access).
 * The Exam Room Kits count as owners too (chair's adjudication on
 * Scenario 1 audit F-2, Oct 27, 2026): a kit owns its cert's Guide +
 * System pair in canAccessSystem above and in lib/library.ts COVERS,
 * so the kit slugs stand in the owner list — one definition of
 * "owner" across the estate. The kit family today is exactly
 * fi2-exam-room-kit and ff1-exam-room-kit, the only kits in the
 * catalog; a future kit joins this list in the same stroke that
 * registers it.
 */
export function canAccessInspectionScenario(
  list: Entitlement[],
  tier: "member" | "plus-or-owner",
  now: Date = new Date(),
): boolean {
  if (tier === "member") return true;
  if (isPlus(list, now)) return true;
  const ownerSlugs = [
    "fi1-guide",
    "fi1-system",
    "fi1-system-upgrade",
    "fi2-guide",
    "fi2-system",
    "fi2-system-upgrade",
    "cfi-guide",
    "cfi-system",
    "cfi-system-upgrade",
    "guides-bundle",
    "systems-bundle",
    "career-track",
    "all-access",
    "fi2-exam-room-kit",
    "ff1-exam-room-kit",
    "icc-package",
  ];
  return ownerSlugs.some((slug) => ownsProduct(list, slug, now));
}

export function diagnosticSlugForEdition(edition: DiagnosticEdition): string {
  return DIAGNOSTIC_SLUGS[edition];
}

/**
 * THE GAUGE (adopted Oct 29, 2026): the $29 self-serve diagnostic
 * door opens for the account that holds the track's Gauge — the
 * door entitlement itself, or the completion rung (a completer
 * keeps the run they proved themselves on). One bundle exception
 * stands by Eric's ruling (Dec 12, 2026, wired in Composition E):
 * the track's Package carries its Gauge — the package clause in
 * the body below. Nothing else implies it: no other bundle, PLUS
 * term, or packet opens a Gauge, and a Gauge opens no packet —
 * the Exam System a completer reaches arrives through
 * canAccessSystem's gauge-upgrade clause, not this one.
 */
export function canAccessGauge(list: Entitlement[], cert: CertSlug, now: Date = new Date()): boolean {
  return (
    ownsProduct(list, `${cert}-gauge`, now) ||
    ownsProduct(list, `${cert}-gauge-upgrade`, now) ||
    // The packages carry their track's Gauge (Eric's pricing
    // ruling, Dec 12, 2026 — the Gauge folds into the FF-I and EMT
    // Packages at the original $168; Composition E wires the
    // grant). Only those two package slugs exist in this shape —
    // `${cert}-package` matches no other cert's bundle.
    ownsProduct(list, `${cert}-package`, now)
  );
}

/**
 * THE LITTLE-BUY DRAWN RUNS (SIZE-UP + HOTSHOT, Nov 26, 2026):
 * a drawn-run purchase confers exactly ONE run, so the conferral
 * read is a COUNT, not a boolean — each active entitlement row
 * for the product's slug is one run the account may mint, and
 * lib/drawn-runs.server.ts nets the count against the sessions
 * the account has already minted on that track. Repeat purchases
 * stack as rows and confer further runs; nothing else implies a
 * run (no bundle, PLUS term, or packet carries one).
 */
export function drawnRunGrantCount(list: Entitlement[], slug: string, now: Date = new Date()): number {
  return activeEntitlements(list, now).filter((e) => e.productSlug === slug).length;
}

export function canAccessDiagnostic(
  list: Entitlement[],
  edition?: DiagnosticEdition,
  now: Date = new Date(),
): boolean {
  if (edition !== undefined) return ownsProduct(list, DIAGNOSTIC_SLUGS[edition], now);
  return (
    ownsProduct(list, DIAGNOSTIC_SLUGS[2021], now) || ownsProduct(list, DIAGNOSTIC_SLUGS[2024], now)
  );
}

/**
 * The owner ladder (Hunt #4 H4-02): seven SKUs are priced for buyers who
 * already own a specific guide — six `{cert}-system-upgrade`s ($69, "add
 * this title's Exam System to the guide you own") and `fi2-guide-upgrade`
 * ($39, the FI-II guide at the FI-I guide owner's price). The map states,
 * per rung, the prerequisite product and the product the rung delivers.
 * "Owning" the prerequisite means holding it directly OR through a
 * covering bundle (a Guides Bundle owner owns the FI-I guide in every
 * sense the library recognizes — lib/library.ts coveringSlug decides).
 *
 * Enforcement lives at the two fences: the buy surface never offers a
 * rung to an account that fails the prerequisite (lib/library.ts
 * purchaseGate, drawn by components/BuyButton.tsx), and the grant path
 * refuses a ladder grant without it (lib/store.server.ts — the real
 * fence, since checkout URLs can circulate). This map is the single
 * statement both fences read.
 */
export interface LadderRung {
  /** Product slug the buyer must already own (directly or via a cover). */
  prerequisite: string;
  /** Product slug whose content the rung delivers. */
  delivers: string;
}

export const LADDER_RUNGS: Record<string, LadderRung> = {
  "ff1-system-upgrade": { prerequisite: "ff1-guide", delivers: "ff1-system" },
  "emt-system-upgrade": { prerequisite: "emt-guide", delivers: "emt-system" },
  "ff2-system-upgrade": { prerequisite: "ff2-guide", delivers: "ff2-system" },
  "fi1-system-upgrade": { prerequisite: "fi1-guide", delivers: "fi1-system" },
  "fi2-system-upgrade": { prerequisite: "fi2-guide", delivers: "fi2-system" },
  "cfi-system-upgrade": { prerequisite: "cfi-guide", delivers: "cfi-system" },
  "fi2-guide-upgrade": { prerequisite: "fi1-guide", delivers: "fi2-guide" },
  // The CFPS owner rung (Pair 3, seated Nov 11, 2026 — Catalog
  // Roadmap, Eric, Oct 16, 2026, F-13-corrected Oct 17, 2026):
  // FI-II guide owners take the CFPS Guide at $55, delivered by
  // in-product code from the FI-II Guide once CFPS ships. THE
  // OWNER CLASS IS FI-II GUIDE OWNERS ONLY — the F-13
  // correction struck a wider class naming a CFI-II program
  // that closed to new applicants June 30, 2026; no rung for
  // that class exists or is promised.
  "cfps-guide-upgrade": { prerequisite: "fi2-guide", delivers: "cfps-guide" },
  // The Gauge completions (adopted Oct 29, 2026): a Gauge owner
  // completes to the track's full Exam System at $70 — door +
  // completion is exactly the $99 shelf price; no discount is
  // claimed or given. The prerequisite is the track's Gauge itself.
  "ff1-gauge-upgrade": { prerequisite: "ff1-gauge", delivers: "ff1-system" },
  "emt-gauge-upgrade": { prerequisite: "emt-gauge", delivers: "emt-system" },
  "ff2-gauge-upgrade": { prerequisite: "ff2-gauge", delivers: "ff2-system" },
  "fi1-gauge-upgrade": { prerequisite: "fi1-gauge", delivers: "fi1-system" },
  "fi2-gauge-upgrade": { prerequisite: "fi2-gauge", delivers: "fi2-system" },
  // THE FOLD'S PLAN STEP (Nov 27, 2026 — the desk seat cure):
  // the Study owner's step to Certified is a ladder rung in the
  // same form — prerequisite the cert's Study plan, delivers
  // the cert's Certified plan. The webhook's flip fence has
  // enforced this prerequisite server-side since the fold; the
  // rung entry makes purchaseGate state it too, so the step's
  // door (the cert desk's Products wall, through the standing
  // LadderGateServer wrap) renders for exactly its buyer class
  // and never enters a non-owner's payload. QA's per-plan
  // checkout proof found the step rendered nowhere; this entry
  // + the deskData seat are its cure.
  "upgrade-ff1": { prerequisite: "study-ff1", delivers: "certified-ff1" },
  "upgrade-ff2": { prerequisite: "study-ff2", delivers: "certified-ff2" },
  "upgrade-emt": { prerequisite: "study-emt", delivers: "certified-emt" },
  "upgrade-fi1": { prerequisite: "study-fi1", delivers: "certified-fi1" },
  "upgrade-fi2": { prerequisite: "study-fi2", delivers: "certified-fi2" },
  "upgrade-cfi": { prerequisite: "study-cfi", delivers: "certified-cfi" },
  // The seventh line's step (Nov 28, 2026): the Driver/Operator
  // desk's Study owner's step to its Certified plan, in the
  // same form — the desk's plan doors read it through the same
  // LadderGateServer wrap, so the step renders for exactly its
  // buyer class.
  "upgrade-do": { prerequisite: "study-do", delivers: "certified-do" },
};

/** The ladder rung a slug is, or null when the slug is not a ladder SKU. */
export function ladderRung(slug: string): LadderRung | null {
  return LADDER_RUNGS[slug] ?? null;
}

/** THE FOLD'S PLAN-UPGRADE SHAPE (Nov 27, 2026): the cert a
 *  plan-upgrade slug (`upgrade-{cert}`) flips, or null when the
 *  slug is not a plan upgrade. */
export function planUpgradeCert(slug: string): CertSlug | null {
  const track = planUpgradeTrack(slug);
  return track !== null && track !== "do" ? (track as CertSlug) : null;
}

/** THE SEVENTH LINE'S UPGRADE SHAPE (Nov 28, 2026): the TRACK
 *  a plan-upgrade slug flips — the six certs, or "do" for the
 *  Driver/Operator desk's line (upgrade-do → certified-do).
 *  The flip fence and the grant expansion read this form, so
 *  the seventh line's flip is fenced and expanded exactly as
 *  the cert lines' flips are. */
export function planUpgradeTrack(slug: string): string | null {
  if (!slug.startsWith("upgrade-")) return null;
  const track = slug.slice("upgrade-".length);
  return track === "fi1" || track === "fi2" || track === "cfi" || track === "ff1" || track === "ff2" || track === "emt" || track === "do"
    ? track
    : null;
}

/** THE FLIP'S FENCE (Nov 27, 2026): a plan upgrade seats ONLY
 *  where an active Study conferral for its cert stands — the
 *  grant path's real fence (lib/store.server.ts, beside the
 *  ladder fence, in both grant paths and both claim-heals),
 *  and the buy surface's offer reads planTierFor to the same
 *  shape. Non-upgrade slugs always pass. */
export function planFlipPrerequisiteHeld(
  list: Entitlement[],
  productSlug: string,
  now: Date = new Date(),
): boolean {
  const track = planUpgradeTrack(productSlug);
  if (!track) return true;
  return ownsProduct(list, `study-${track}`, now);
}

/** THE FOLD'S GRANT EXPANSIONS (Nov 27, 2026): the conferral
 *  rows a purchase grants, where they differ from the standing
 *  one-row-for-the-purchased-slug form — null for every other
 *  product (the standing form). Two shapes:
 *   · `upgrade-{cert}` grants the Certified row INSTEAD of a
 *     bare upgrade row (the BYOB form: the purchased SKU is a
 *     key, not a conferral). The Certified row binds to the
 *     upgrade order, so an upgrade refund expires exactly it
 *     and the tier read falls back to Study — one state, read
 *     by planTierFor, never two stacked plans.
 *   · `{cert}-gauge-upgrade` grants its own row BESIDE a
 *     Certified row on the same order: the rung row keeps its
 *     standing clauses (canAccessGauge, canAccessSystem), and
 *     the Certified row is the fold's deliverable — $29 +
 *     $75.99 completes into the Certified plan. A rung refund
 *     expires both rows together. */
export function planGrantExpansion(productSlug: string): string[] | null {
  const flipTrack = planUpgradeTrack(productSlug);
  if (flipTrack) return [`certified-${flipTrack}`];
  if (productSlug.endsWith("-gauge-upgrade")) {
    const cert = productSlug.slice(0, -"-gauge-upgrade".length);
    if (cert === "fi1" || cert === "fi2" || cert === "cfi" || cert === "ff1" || cert === "ff2" || cert === "emt") {
      return [productSlug, `certified-${cert}`];
    }
  }
  return null;
}

/** The shelf price — the only packet price in the estate. PLUS is
 *  the practice layer; it confers no packet price (the PLUS member
 *  packet price retired Oct 28, 2026 — Pricing Simplification
 *  Move 1). The signature keeps the entitlement list so callers
 *  written against the member-price era compile unchanged; the
 *  Training Division member seat price (tdSeatPriceFor below) is
 *  the estate's sole member price and composes beside this, never
 *  through it. */
export function priceFor(
  product: { price: number },
  _list: Entitlement[],
  _now: Date = new Date(),
): number {
  void _list;
  void _now;
  return product.price;
}

/**
 * The RETIRED PLUS10 fence (Pricing Simplification Move 1, Oct 28,
 * 2026 — PLUS10 + the PLUS member packet price RETIRED at the seat).
 * This block replaces the PLUS10 grant fence (Discount & Group-Seat
 * Integrity Audit, Oct 20, 2026), whose full text stands in the
 * pre-edit snapshot of record. The mechanic is gone: the catalog
 * carries no member packet price, checkout composes no code, and the
 * discount register issues nothing. What remains is the refusal: an
 * order whose paid amount equals the RETIRED member price — exactly
 * 90% of shelf — for a formerly in-scope product is the retired
 * code's charge signature (a leaked or replayed PLUS10 checkout, or
 * a stale LS-side discount), and it is refused BY NAME
 * ("plus10_retired"), never granted and never folded into the
 * generic amount mismatch — the Coordinator's term for this batch:
 * a retired code REFUSES CLEANLY as a named state. Nothing had sold
 * when the mechanic retired (Money's fact), so no buyer holds it
 * and no honor obligation exists. Enforcement lives in the grant
 * paths (the webhook's amount check + lib/store.server.ts
 * claim-heal, both stores): a refused order is recorded held under
 * held_plus10_retired and reconciled by a human — refund, never a
 * member-price grant. Full-price orders, out-of-scope products, and
 * orders with no recorded amount never trip this fence.
 */

/** The 13 slugs the retired PLUS10 scoped to — the scope of record
 *  (the discount register's former PLUS10_SCOPE_SLUGS, which retires
 *  with the register's issuing side). */
export const RETIRED_PLUS10_SCOPE_SLUGS: ReadonlySet<string> = new Set([
  "ff1-guide",
  "ff1-system",
  "emt-guide",
  "emt-system",
  "ff2-guide",
  "ff2-system",
  "fi1-guide",
  "fi1-system",
  "fi2-guide",
  "fi2-system",
  "cfi-guide",
  "cfi-system",
  "career-track",
]);

/** The retired member-price total for a product, in cents: exactly
 *  90% of shelf, rounded to the cent — the charge the retired code
 *  produced. Undefined for products outside the retired scope. */
export function retiredPlus10TotalCents(productSlug: string): number | undefined {
  if (!RETIRED_PLUS10_SCOPE_SLUGS.has(productSlug)) return undefined;
  const p = productBySlug(productSlug);
  if (!p) return undefined;
  return Math.round(p.price * 100 * 0.9);
}

export type RetiredPlus10Fence = { ok: true } | { ok: false; reason: "plus10_retired" };

/** The retired-amount predicate at the old fence's call shape:
 *  ok for every order EXCEPT one paid at exactly the retired member
 *  total for an in-scope product. Membership is irrelevant now —
 *  the price itself no longer exists, so member and non-member
 *  alike are refused. */
export function retiredPlus10Fence(
  productSlug: string,
  amountCents: number | null | undefined,
): RetiredPlus10Fence {
  if (amountCents === null || amountCents === undefined) return { ok: true };
  const retired = retiredPlus10TotalCents(productSlug);
  if (retired !== undefined && amountCents === retired) {
    return { ok: false, reason: "plus10_retired" };
  }
  return { ok: true };
}

/**
 * TRAINING DIVISION MEMBER SEAT DISCOUNT (Commerce Wiring Batch,
 * Oct 28, 2026 — Money's Terms Posture, charter A-14): a purchasing
 * account holding an ACTIVE Training Division membership at purchase
 * time pays 15% under shelf on DEPARTMENT SEAT purchases. The seat
 * products are the catalog's crew kind (the Crew/Bureau seat
 * machinery); the discount rides the MEMBER-OF-RECORD account only
 * (the officer's own account — never a rostered student's, never a
 * department record), and it is the ONLY member price in the
 * estate (the PLUS member packet price retired Oct 28, 2026 —
 * Pricing Simplification Move 1): the grant fence below recognizes
 * NO discounted seat price
 * other than the TD member price — a seat order paid at any other
 * discount is held, not granted.
 * D-7 gate credits count the DISCOUNTED paid figure, which is
 * exactly what the order records — no separate accounting exists.
 * The determination here is pure and shared: the checkout
 * composition (lib/checkout.ts), the buy button's displayed price,
 * and the grant fence all read these functions, so display,
 * charge, and grant can never disagree. The Bureau invoice path
 * composes department orders from the same catalog prices at
 * import; when an invoice is composed for a member-of-record
 * officer account it reads tdSeatPriceFor identically.
 */
export const TD_MEMBER_SEAT_DISCOUNT_RATE = 0.15;

/** The TD member price for a seat product, in cents: shelf less
 *  15%, rounded to the cent. Non-seat products carry no TD member
 *  price (undefined). */
export function tdMemberSeatPriceCents(product: { price: number; kind: ProductKind }): number | undefined {
  if (product.kind !== "crew") return undefined;
  return Math.round(product.price * 100 * (1 - TD_MEMBER_SEAT_DISCOUNT_RATE));
}

/** The price the purchasing account pays for a product, in whole
 *  dollars where the price is whole: the TD member seat price when
 *  the buyer actively holds the membership and the product is a
 *  department seat product; otherwise the shelf price
 *  (priceFor — every account pays shelf on everything else). */
export function tdSeatPriceFor(
  product: { price: number; kind: ProductKind },
  list: Entitlement[],
  now: Date = new Date(),
): number {
  if (product.kind === "crew" && hasTrainingDivisionMembership(list, now)) {
    const cents = tdMemberSeatPriceCents(product);
    if (cents !== undefined) return cents / 100;
  }
  return priceFor(product, list, now);
}

export type TdSeatDiscountFence =
  | { ok: true }
  | { ok: false; reason: "not_td_member" }
  | { ok: false; reason: "unrecognized_amount" };

/** The TD member seat-discount grant fence — the mirror of the
 *  retired-PLUS10 fence for seat products (same audit's discipline: a
 *  discount code is a bearer artifact, so the grant path re-proves
 *  the discount against the buyer's own account at grant time).
 *  For a crew product's order: full shelf price always grants; the
 *  TD member price grants ONLY while an active membership row
 *  stands on the buyer's account; ANY other amount is unrecognized
 *  and held — no other seat discount exists in the estate.
 *  Non-crew products and orders with
 *  no recorded amount never trip this fence. Enforcement lives in
 *  the grant paths (lib/store.server.ts — webhook grant +
 *  claim-heal, both stores), where a refusal is recorded held
 *  (held_td_seat_discount) and reconciled by a human, exactly as
 *  the retired-PLUS10 fence's refusals are. */
export function tdSeatDiscountFence(
  entitlements: Entitlement[],
  productSlug: string,
  amountCents: number | null | undefined,
  now: Date = new Date(),
): TdSeatDiscountFence {
  const product = productBySlug(productSlug);
  if (!product || product.kind !== "crew") return { ok: true };
  if (amountCents === null || amountCents === undefined) return { ok: true };
  if (amountCents === Math.round(product.price * 100)) return { ok: true };
  const memberCents = tdMemberSeatPriceCents(product);
  if (memberCents !== undefined && amountCents === memberCents) {
    return hasTrainingDivisionMembership(entitlements, now)
      ? { ok: true }
      : { ok: false, reason: "not_td_member" };
  }
  return { ok: false, reason: "unrecognized_amount" };
}
