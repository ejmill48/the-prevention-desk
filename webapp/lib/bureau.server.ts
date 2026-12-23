import { promises as fs } from "node:fs";
import path from "node:path";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { DevFileStore } from "./store.server";
import { fencedReadout } from "./fenced-readout";
import {
  FIELD_LIST_VERSION,
  activeOfficerGrant,
  classActivationList,
  deskContentItems,
  emptySnapshot,
  evaluateGroup,
  mirrorVisibility,
  orderDashboardRows,
  projectMemberContent,
  readCohort,
  readCohortFormation,
  readMemberMirrorRow,
  reconcileOrder,
  resolveTitleToCert,
  sessionCompleteness,
  validateClassList,
  validateDocumentIngest,
  validateRosterImport,
  type BureauAmendment,
  type BureauClassActivationList,
  type BureauClassEntry,
  type BureauCohortFormation,
  type BureauCohortRead,
  type BureauNamedRow,
  type MirrorVisibility,
  type BureauConsentEvent,
  type BureauConsentRecord,
  type BureauContentItem,
  type BureauContentProjection,
  type BureauDrillSession,
  type BureauGroupSpec,
  type BureauInvite,
  type BureauOfficerEvent,
  type BureauOfficerGrant,
  type BureauOrder,
  type BureauOrgProfile,
  type BureauPeriod,
  type BureauRosterEvent,
  type BureauSeat,
  type BureauSessionAttendance,
  type BureauSessionCompleteness,
  type BureauSessionCompletion,
  type BureauSnapshot,
  type BureauSuppressionEntry,
  type ClassListReport,
  type ClassListRow,
  type DocumentIngestReport,
  type DocumentIngestRow,
  type OfficerRole,
  type ReconciliationResult,
  type RosterImportReport,
  type RosterImportRow,
  type TaggedRun,
} from "./bureau";
import { createHash, randomBytes } from "node:crypto";
import {
  hasFieldModeSectionCarry,
  hasStudioConfiguratorGrandfather,
  hasBureauClassCarry,
} from "./entitlements";
import { listEntitlementsAdmin, type EntitlementRead } from "./supabase.server";
import type { Entitlement } from "./types";
import type { AttemptRecord, SessionUser } from "./types";

/**
 * Bureau Console — Stage 1 SERVER seam (Oct 26, 2026).
 *
 * Storage faces for the bureau snapshot (migration 0042's tables in
 * production; a JSON file beside the dev store in dev), the tagging
 * seam's seat lookup, and the officer/member read functions behind
 * the ONE membership-verified route (app/api/bureau/seam).
 *
 * NEVER-LIST REACH — THE ENFORCEMENT AS IT ACTUALLY STANDS
 * (corrected Oct 26, 2026, Stage 1 cure S-1 — the original header
 * claimed a "database-grant allowlist"; NO such database property
 * exists and none is claimed anymore): migration 0042 contains ZERO
 * GRANT statements and creates NO seam role. What enforces the
 * never-list's unreachability today is: (1) RLS enabled with zero
 * policies on every bureau table, so anon/authenticated roles read
 * nothing; (2) this seam runs on the estate's service role, which
 * bypasses RLS — so at the database level this client COULD reach
 * tutor and personal-attempt tables; (3) CODE DISCIPLINE, verified by
 * census: no function in this module selects attempt_answers,
 * question-level detail, or any tutor table — named reads touch only
 * the bureau tables + the attempts / diagnostic_sessions TAG COLUMNS,
 * and the named-row projection joins consent status IN the query
 * (active record at the current field-list version), never as a
 * render-time filter. A restricted seam role remains a named option
 * for a later stage; until one is built, no record may describe this
 * enforcement as a database permission property.
 *
 * Skeleton scope: no officer UI, no reporting surfaces, no roster
 * admin writes — Stages 2/4/5 own those. Writes here are the
 * append-only event logs and the suppression log only.
 *
 * Stage 2 (Oct 27, 2026) extends this seam BELOW with the roster /
 * seat administration family behind app/api/bureau/admin: the
 * S0-2 import (validate → recorded exclusions → commit), seat
 * assign / re-assign / move / revoke / leave, the S0-4 invite +
 * AFFIRMATIVE-ACCEPTANCE flow (D-2 / R-1: the member's own recorded
 * act is the consent instrument — delivery alone creates no
 * consent record), activation at first sign-in — purchase-order
 * seats reserved at acceptance, activating on cleared payment only
 * (P-3) — officer provisioning under the S0-3 matrix, the C-II-3 org
 * profile and C-II-2 amendment registrations, and the §F
 * reconciliation proof. Stage 2 renders NOTHING: admin is a write
 * route, and its responses carry act results only — never the
 * snapshot or slices of it (Stage 1 panel condition A-N9).
 *
 * Stage 3 (Oct 27, 2026) extends this seam BELOW with the cohort-
 * assignment family: formation acts (stations · crews · placement
 * · group assignment by dimension, F-A: acts, no cohort entity),
 * the Class Pass cohort variant (S0-2 §2.6 class-list intake ·
 * the instructor's activation-list-only read · redemption recorded
 * by the member's own act, counted against paid headcount), the
 * C-II-2 build (document ingestion over the Stage 2 amendment home
 * · the seam-level content projection — F-D: machinery exercised
 * on the rig, rendered nowhere), and the C-III-3 drill-session
 * machinery (session + attendance + completion CAPTURE against
 * the session — F-B: the completion record's final shape and its
 * C-I-2 ledger landing are Stage 4's, unbuilt past this seam).
 * Migration 0052's tables are STAGED like 0047's: the Supabase
 * face is code-complete but unexercised until a seat-authorized
 * sitting applies it; the dev face carries the rig proofs.
 *
 * Stage 4 (Oct 27, 2026) extends this seam BELOW with the read
 * faces the console's first rendered surfaces consume (app/bureau):
 * the officer dashboard reads (per-grant seamCohortRead, rows in
 * D4 order, formation state alongside), the member mirror overview
 * (the member's own seats: mirror row + A-N8 visibility state), the
 * member content overview (readContentProjection over the REAL
 * Desk catalog — deskContentItems), and the officer sessions
 * overview (session state from the Stage 3 read faces). Stage 4
 * adds NO write path and NO new route: surfaces render server-side
 * from these faces, and capture acts keep riding the Stage 2/3
 * admin route (act results only — A-N9 holds on every Stage 4
 * surface). No migration: Stage 4 persists nothing new.
 */

const DEV_PATH = path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), "bureau.json");
const DEV_DIAG_PATH = path.join(
  process.env.PD_DEVDB_DIR ?? process.cwd(),
  "diagnostic-sessions.json",
);

async function devReadSnapshot(): Promise<BureauSnapshot> {
  try {
    const raw = await fs.readFile(DEV_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<BureauSnapshot>;
    return { ...emptySnapshot(), ...parsed };
  } catch {
    return emptySnapshot();
  }
}

async function devWriteSnapshot(snapshot: BureauSnapshot): Promise<void> {
  await fs.mkdir(path.dirname(DEV_PATH), { recursive: true });
  await fs.writeFile(DEV_PATH, JSON.stringify(snapshot, null, 2), "utf8");
}

function newBureauId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/* ── snapshot loading ─────────────────────────────────────────────── */

export async function loadBureauSnapshot(): Promise<BureauSnapshot> {
  if (!supabaseConfigured()) return devReadSnapshot();
  if (!supabaseAdminConfigured()) {
    console.error("[bureau] SUPABASE_SERVICE_ROLE_KEY unset — bureau snapshot unavailable.");
    return emptySnapshot();
  }
  const admin = supabaseAdmin();
  const [orgs, stations, crews, orders, seats, consents, consentEvents, officerGrants, officerEvents, suppression, invites, rosterEvents, orgProfiles, amendments, classEntries, sessions, sessionAttendance, sessionCompletions] =
    await Promise.all([
      admin.from("bureau_orgs").select("*"),
      admin.from("bureau_stations").select("*"),
      admin.from("bureau_crews").select("*"),
      admin.from("bureau_orders").select("*"),
      admin.from("bureau_seats").select("*"),
      admin.from("bureau_consent_records").select("*"),
      admin.from("bureau_consent_events").select("*"),
      admin.from("bureau_officer_grants").select("*"),
      admin.from("bureau_officer_events").select("*"),
      admin.from("bureau_suppression_log").select("*"),
      admin.from("bureau_invites").select("*"),
      admin.from("bureau_roster_events").select("*"),
      admin.from("bureau_org_profiles").select("*"),
      admin.from("bureau_org_amendments").select("*"),
      admin.from("bureau_class_entries").select("*"),
      admin.from("bureau_sessions").select("*"),
      admin.from("bureau_session_attendance").select("*"),
      admin.from("bureau_session_completions").select("*"),
    ]);
  const rows = <T,>(r: { data: unknown; error: unknown }, label: string): T[] => {
    if (r.error) {
      console.error(`[bureau] snapshot read failed (${label}).`);
      return [];
    }
    return (r.data ?? []) as T[];
  };
  /* eslint-disable @typescript-eslint/no-explicit-any */
  return {
    orgs: rows<any>(orgs, "orgs").map((r) => ({
      id: r.id, name: r.name, orgType: r.org_type,
      paused: r.paused === true, pauseReason: r.pause_reason ?? null,
      pausedAt: r.paused_at ?? null, createdAt: r.created_at,
    })),
    stations: rows<any>(stations, "stations").map((r) => ({
      id: r.id, orgId: r.org_id, name: r.name, createdAt: r.created_at,
    })),
    crews: rows<any>(crews, "crews").map((r) => ({
      id: r.id, orgId: r.org_id, stationId: r.station_id, name: r.name, createdAt: r.created_at,
    })),
    orders: rows<any>(orders, "orders").map((r) => ({
      orderRef: r.order_ref, orgId: r.org_id, orderDate: r.order_date,
      productFamily: r.product_family, productDetail: r.product_detail,
      seatsPurchased: r.seats_purchased, amountCharged: Number(r.amount_charged),
      paymentPath: r.payment_path, paymentStatus: r.payment_status,
      paymentClearedDate: r.payment_cleared_date ?? null,
      taxExempt: r.tax_exempt === true, exemptionCertOnFile: r.exemption_cert_on_file,
      buyerName: r.buyer_name, buyerEmail: r.buyer_email, buyerRole: r.buyer_role,
      authorizingOfficerName: r.authorizing_officer_name,
      authorizingOfficerRole: r.authorizing_officer_role,
      authorizationDate: r.authorization_date ?? null, apContact: r.ap_contact ?? null,
      createdAt: r.created_at,
    })),
    seats: rows<any>(seats, "seats").map((r) => ({
      id: r.id, orgId: r.org_id, stationId: r.station_id ?? null, crewId: r.crew_id ?? null,
      orderRef: r.order_ref, seatNo: r.seat_no, status: r.status,
      memberUserId: r.member_user_id ?? null, memberName: r.member_name ?? null,
      memberEmail: r.member_email ?? null, title: r.title ?? null, cert: r.cert ?? null,
      rank: r.rank ?? null, shift: r.shift ?? null, planLabel: r.plan_label ?? null,
      entitlementSource: r.entitlement_source ?? null,
      assignedAt: r.assigned_at ?? null, activationAt: r.activation_at ?? null,
      disclosureDeliveredAt: r.disclosure_delivered_at ?? null,
      firstAccessAt: r.first_access_at ?? null,
      revokedAt: r.revoked_at ?? null, revokeReason: r.revoke_reason ?? null,
      createdAt: r.created_at,
    })),
    consents: rows<any>(consents, "consents").map((r) => ({
      id: r.id, seatId: r.seat_id, memberUserId: r.member_user_id, orgId: r.org_id,
      cert: r.cert, fieldListVersion: r.field_list_version, instrument: r.instrument,
      toNameShown: r.to_name_shown, toOrgShown: r.to_org_shown,
      deliveredAt: r.delivered_at ?? null, acceptedAt: r.accepted_at ?? null,
      status: r.status, createdAt: r.created_at, updatedAt: r.updated_at,
    })),
    consentEvents: rows<any>(consentEvents, "consentEvents").map((r) => ({
      id: r.id, orgId: r.org_id, seatId: r.seat_id ?? null, eventType: r.event_type,
      reason: r.reason ?? null, requestedBy: r.requested_by ?? null,
      channel: r.channel ?? null, createdAt: r.created_at,
    })),
    officerGrants: rows<any>(officerGrants, "officerGrants").map((r) => ({
      id: r.id, orgId: r.org_id, officerUserId: r.officer_user_id, role: r.role,
      status: r.status, grantedBy: r.granted_by, grantedAt: r.granted_at,
      expiresAt: r.expires_at ?? null, revokedAt: r.revoked_at ?? null, createdAt: r.created_at,
    })),
    officerEvents: rows<any>(officerEvents, "officerEvents").map((r) => ({
      id: r.id, orgId: r.org_id, officerUserId: r.officer_user_id, eventType: r.event_type,
      actor: r.actor, detail: r.detail ?? null, createdAt: r.created_at,
    })),
    suppressionLog: rows<any>(suppression, "suppressionLog").map((r) => ({
      id: r.id, orgId: r.org_id, gate: r.gate, count: r.count,
      periodStart: r.period_start, periodEnd: r.period_end, createdAt: r.created_at,
    })),
    invites: rows<any>(invites, "invites").map((r) => ({
      id: r.id, orgId: r.org_id, seatId: r.seat_id, tokenHash: r.token_hash,
      memberEmail: r.member_email, fieldListVersion: r.field_list_version,
      toNameShown: r.to_name_shown, toOrgShown: r.to_org_shown, status: r.status,
      sentAt: r.sent_at, expiresAt: r.expires_at, resentCount: r.resent_count ?? 0,
      lastRemindedAt: r.last_reminded_at ?? null, createdAt: r.created_at, updatedAt: r.updated_at,
    })),
    rosterEvents: rows<any>(rosterEvents, "rosterEvents").map((r) => ({
      id: r.id, orgId: r.org_id, seatId: r.seat_id ?? null, eventType: r.event_type,
      actor: r.actor, channel: r.channel ?? null, detail: r.detail ?? null, createdAt: r.created_at,
    })),
    orgProfiles: rows<any>(orgProfiles, "orgProfiles").map((r) => ({
      orgId: r.org_id, jurisdictionName: r.jurisdiction_name ?? null,
      jurisdictionLevel: r.jurisdiction_level ?? null,
      adoptedCodes: Array.isArray(r.adopted_codes) ? r.adopted_codes : [],
      trainingMatrix: r.training_matrix ?? null, updatedBy: r.updated_by ?? null,
      createdAt: r.created_at, updatedAt: r.updated_at,
    })),
    amendments: rows<any>(amendments, "amendments").map((r) => ({
      id: r.id, orgId: r.org_id, kind: r.kind, title: r.title, body: r.body,
      appliesTo: r.applies_to ?? null, status: r.status, createdBy: r.created_by,
      createdAt: r.created_at, updatedAt: r.updated_at,
    })),
    classEntries: rows<any>(classEntries, "classEntries").map((r) => ({
      id: r.id, orgId: r.org_id, orderRef: r.order_ref, memberName: r.member_name,
      memberEmail: r.member_email, redeemedByUserId: r.redeemed_by_user_id ?? null,
      redeemedAt: r.redeemed_at ?? null, createdAt: r.created_at, updatedAt: r.updated_at,
    })),
    sessions: rows<any>(sessions, "sessions").map((r) => ({
      id: r.id, orgId: r.org_id, orderRef: r.order_ref ?? null,
      stationId: r.station_id ?? null, crewId: r.crew_id ?? null,
      scheduledFor: r.scheduled_for, contentFamily: r.content_family,
      contentRef: r.content_ref, groupSpec: r.group_spec ?? {},
      status: r.status, openedBy: r.opened_by, openedAt: r.opened_at,
      closedBy: r.closed_by ?? null, closedAt: r.closed_at ?? null, createdAt: r.created_at,
    })),
    sessionAttendance: rows<any>(sessionAttendance, "sessionAttendance").map((r) => ({
      id: r.id, sessionId: r.session_id, orgId: r.org_id, seatId: r.seat_id,
      present: r.present ?? null, recordedBy: r.recorded_by ?? null,
      recordedAt: r.recorded_at ?? null, createdAt: r.created_at,
    })),
    sessionCompletions: rows<any>(sessionCompletions, "sessionCompletions").map((r) => ({
      id: r.id, sessionId: r.session_id, orgId: r.org_id, seatId: r.seat_id,
      contentRef: r.content_ref, recordedBy: r.recorded_by,
      recordedAt: r.recorded_at, createdAt: r.created_at,
    })),
  };
  /* eslint-enable @typescript-eslint/no-explicit-any */
}

/** The tagging seam's seat lookup — seats only, nothing else. */
export async function loadBureauSeats(): Promise<BureauSeat[]> {
  if (!supabaseConfigured()) return (await devReadSnapshot()).seats;
  if (!supabaseAdminConfigured()) return [];
  const { data, error } = await supabaseAdmin().from("bureau_seats").select("*");
  if (error || !data) return [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data as any[]).map((r) => ({
    id: r.id, orgId: r.org_id, stationId: r.station_id ?? null, crewId: r.crew_id ?? null,
    orderRef: r.order_ref, seatNo: r.seat_no, status: r.status,
    memberUserId: r.member_user_id ?? null, memberName: r.member_name ?? null,
    memberEmail: r.member_email ?? null, title: r.title ?? null, cert: r.cert ?? null,
    rank: r.rank ?? null, shift: r.shift ?? null, planLabel: r.plan_label ?? null,
    entitlementSource: r.entitlement_source ?? null,
    assignedAt: r.assigned_at ?? null, activationAt: r.activation_at ?? null,
    disclosureDeliveredAt: r.disclosure_delivered_at ?? null,
    firstAccessAt: r.first_access_at ?? null,
    revokedAt: r.revoked_at ?? null, revokeReason: r.revoke_reason ?? null,
    createdAt: r.created_at,
  }));
}

/* ── measured-run sources ─────────────────────────────────────────── */

/**
 * Diagnostic completions as the second measured-run source relation
 * (S0-1 N-1): a session counts when BOTH forms are submitted; the
 * completion instant is the later form's submittedAt. Sessions
 * enrolled before tagging carry a null tag — aggregate-only forever.
 */
export async function loadDiagnosticRuns(userIds: string[]): Promise<TaggedRun[]> {
  const wanted = new Set(userIds);
  const runs: TaggedRun[] = [];
  const collect = (s: {
    userId: string;
    submissions: Partial<Record<"A" | "B", { submittedAt: string }>>;
    entitlementSource?: import("./types").AttemptEntitlementSource | null;
    seatId?: string | null;
    orgId?: string | null;
  }) => {
    const a = s.submissions.A;
    const b = s.submissions.B;
    if (!a || !b || !wanted.has(s.userId)) return;
    runs.push({
      userId: s.userId,
      cert: "fi1",
      createdAt: a.submittedAt > b.submittedAt ? a.submittedAt : b.submittedAt,
      entitlementSource: s.entitlementSource ?? null,
      seatId: s.seatId ?? null,
      orgId: s.orgId ?? null,
    });
  };
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured() || userIds.length === 0) return [];
    const { data, error } = await supabaseAdmin()
      .from("diagnostic_sessions")
      .select("user_id, submissions, entitlement_source, seat_id, org_id")
      .in("user_id", userIds);
    if (error || !data) return [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    for (const row of data as any[]) {
      collect({
        userId: row.user_id as string,
        submissions: (row.submissions ?? {}) as Partial<
          Record<"A" | "B", { submittedAt: string }>
        >,
        entitlementSource: row.entitlement_source ?? null,
        seatId: row.seat_id ?? null,
        orgId: row.org_id ?? null,
      });
    }
    return runs;
  }
  try {
    const raw = await fs.readFile(DEV_DIAG_PATH, "utf8");
    const parsed = JSON.parse(raw) as {
      sessions?: {
        userId: string;
        submissions: Partial<Record<"A" | "B", { submittedAt: string }>>;
        entitlementSource?: import("./types").AttemptEntitlementSource | null;
        seatId?: string | null;
        orgId?: string | null;
      }[];
    };
    for (const s of parsed.sessions ?? []) collect(s);
  } catch {
    /* no dev diagnostic file yet — no completions */
  }
  return runs;
}

const ATTEMPT_COLUMNS =
  "id, user_id, cert, mode, total, correct, scaled_score, domain_scores, book_split, duration_seconds, entitlement_source, seat_id, org_id, order_ref, finished_at, started_at";

/** Attempts for a set of members (tag columns ride AttemptRecord).
 *  The load's shape is part of the firewall (Stage 1 Cure Round 2,
 *  Oct 26, 2026 — audit finding SF-1 + the fieldlist_v2 ruling):
 *  · FENCED on both faces with the member surface's own readout
 *    (lib/fenced-readout.ts — one definition, imported by both load
 *    paths). As first built, this loader skipped the F-1 recompute,
 *    so a pre-fence seat-tagged sim (stored total = the whole timed
 *    bank) would have misread every verdict derived from it.
 *  · PER-MEMBER on the Supabase face: each member's rows return
 *    newest-first (finished_at desc) under a per-member cap of
 *    1,000. As first built, ONE unordered cohort-global query capped
 *    at 1,000 rows could truncate a member's own rows — including
 *    their seat-tagged runs — behind other members' volume, moving
 *    fields 3/4/5/6 silently. A failed member query now empties only
 *    that member's rows.
 *  The load is deliberately NOT windowed to any member-view subset:
 *  under fieldlist_v2 every named field derives from the seat set
 *  drawn out of this full load, and the counts read it whole. */
export async function loadMemberAttempts(userIds: string[]): Promise<AttemptRecord[]> {
  if (userIds.length === 0) return [];
  if (!supabaseConfigured()) {
    const store = new DevFileStore();
    const out: AttemptRecord[] = [];
    for (const id of userIds) {
      out.push(...(await store.listAttempts(id)).map(fencedReadout));
    }
    return out;
  }
  if (!supabaseAdminConfigured()) return [];
  const admin = supabaseAdmin();
  const out: AttemptRecord[] = [];
  for (const id of userIds) {
    const { data, error } = await admin
      .from("attempts")
      .select(ATTEMPT_COLUMNS)
      .eq("user_id", id)
      .order("finished_at", { ascending: false })
      .limit(1000);
    if (error || !data) continue;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    for (const row of data as any[]) {
      out.push(
        fencedReadout({
          id: row.id as string,
          userId: row.user_id as string,
          cert: row.cert,
          mode: row.mode,
          total: row.total as number,
          correct: row.correct as number,
          pct: row.total ? Math.round(((row.correct as number) / (row.total as number)) * 100) : 0,
          scaledScore: row.scaled_score ?? null,
          domainScores: Array.isArray(row.domain_scores) ? row.domain_scores : [],
          bookSplit: row.book_split ?? null,
          createdAt: (row.finished_at ?? row.started_at) as string,
          durationSeconds: typeof row.duration_seconds === "number" ? row.duration_seconds : null,
          entitlementSource: row.entitlement_source ?? null,
          seatId: row.seat_id ?? null,
          orgId: row.org_id ?? null,
          orderRef: row.order_ref ?? null,
        }),
      );
    }
  }
  return out;
}

/* ── append-only writes (events + suppression log) ────────────────── */

export async function appendConsentEvent(
  event: Omit<BureauConsentEvent, "id" | "createdAt">,
): Promise<void> {
  const full: BureauConsentEvent = {
    ...event,
    id: newBureauId("cev"),
    createdAt: new Date().toISOString(),
  };
  try {
    if (supabaseConfigured()) {
      if (!supabaseAdminConfigured()) return;
      await supabaseAdmin().from("bureau_consent_events").insert({
        id: full.id, org_id: full.orgId, seat_id: full.seatId,
        event_type: full.eventType, reason: full.reason,
        requested_by: full.requestedBy, channel: full.channel,
        created_at: full.createdAt,
      });
    } else {
      const snapshot = await devReadSnapshot();
      snapshot.consentEvents.push(full);
      await devWriteSnapshot(snapshot);
    }
  } catch (e) {
    console.error(`[bureau] consent event append failed: ${e instanceof Error ? e.message : String(e)}`);
  }
}

export async function appendOfficerEvent(
  event: Omit<BureauOfficerEvent, "id" | "createdAt">,
): Promise<void> {
  const full: BureauOfficerEvent = {
    ...event,
    id: newBureauId("oev"),
    createdAt: new Date().toISOString(),
  };
  try {
    if (supabaseConfigured()) {
      if (!supabaseAdminConfigured()) return;
      await supabaseAdmin().from("bureau_officer_events").insert({
        id: full.id, org_id: full.orgId, officer_user_id: full.officerUserId,
        event_type: full.eventType, actor: full.actor, detail: full.detail,
        created_at: full.createdAt,
      });
    } else {
      const snapshot = await devReadSnapshot();
      snapshot.officerEvents.push(full);
      await devWriteSnapshot(snapshot);
    }
  } catch (e) {
    console.error(`[bureau] officer event append failed: ${e instanceof Error ? e.message : String(e)}`);
  }
}

/** Persist one read's fired gates (names + counts ONLY, §6.5). */
export async function appendSuppressionEntries(
  orgId: string,
  period: BureauPeriod,
  gatesFired: { gate: BureauSuppressionEntry["gate"]; count: number }[],
): Promise<void> {
  if (gatesFired.length === 0) return;
  const entries: BureauSuppressionEntry[] = gatesFired.map((g) => ({
    id: newBureauId("sup"),
    orgId,
    gate: g.gate,
    count: g.count,
    periodStart: period.start,
    periodEnd: period.end,
    createdAt: new Date().toISOString(),
  }));
  try {
    if (supabaseConfigured()) {
      if (!supabaseAdminConfigured()) return;
      await supabaseAdmin()
        .from("bureau_suppression_log")
        .insert(
          entries.map((e) => ({
            id: e.id, org_id: e.orgId, gate: e.gate, count: e.count,
            period_start: e.periodStart, period_end: e.periodEnd, created_at: e.createdAt,
          })),
        );
    } else {
      const snapshot = await devReadSnapshot();
      snapshot.suppressionLog.push(...entries);
      await devWriteSnapshot(snapshot);
    }
  } catch (e) {
    console.error(`[bureau] suppression log append failed: ${e instanceof Error ? e.message : String(e)}`);
  }
}

/* ── the seam reads (behind the one route) ────────────────────────── */

export type SeamReadResult =
  | { ok: true; read: BureauCohortRead }
  | { ok: false; status: number; error: string };

/**
 * Officer cohort read. Membership is verified HERE, per request,
 * against the officer-grant objects (IBS-1) — a session alone grants
 * nothing. Role projections (S0-3): training_officer gets the gated
 * read; chief / class_pass_instructor / desk_admin get counts-only
 * from this skeleton (the chief projection contains no member-row
 * relation at all; the instructor's activation list and desk-admin's
 * support reads are Stage 2/4 surfaces, named-not-built here).
 * The consent-incident pause flag is checked inside readCohort on
 * every call — a paused org degrades to counts-only, and the fired
 * gates land in the suppression log before the result returns.
 */
export async function seamCohortRead(
  officer: SessionUser,
  orgId: string,
  period: BureauPeriod,
  comparisonPeriod: BureauPeriod | null,
): Promise<SeamReadResult> {
  const snapshot = await loadBureauSnapshot();
  const org = snapshot.orgs.find((o) => o.id === orgId);
  if (!org) return { ok: false, status: 404, error: "Unknown organization." };
  const grant = activeOfficerGrant(snapshot, officer.id, orgId);
  if (!grant) {
    return { ok: false, status: 403, error: "No active officer grant for this organization." };
  }
  const seats = snapshot.seats.filter((s) => s.orgId === orgId);
  const consents = snapshot.consents.filter((c) => c.orgId === orgId);
  const memberIds = seats
    .map((s) => s.memberUserId)
    .filter((id): id is string => typeof id === "string");
  const [attempts, diagnosticRuns] = await Promise.all([
    loadMemberAttempts(memberIds),
    loadDiagnosticRuns(memberIds),
  ]);
  const read = readCohort({
    org,
    seats,
    consents,
    attempts,
    diagnosticRuns,
    period,
    comparisonPeriod,
    countsOnly: grant.role !== "training_officer",
  });
  await appendSuppressionEntries(orgId, period, read.gatesFired);
  return { ok: true, read };
}

/**
 * Member mirror: the member reads their OWN six-field row through
 * the same projection the officer read uses (identical fields). No
 * officer grant is involved; identity is the seat's member_user_id.
 */
export async function seamMemberMirror(
  user: SessionUser,
  seatId: string,
  period: BureauPeriod,
): Promise<{ ok: true; row: ReturnType<typeof readMemberMirrorRow> } | { ok: false; status: number; error: string }> {
  const snapshot = await loadBureauSnapshot();
  const seat = snapshot.seats.find((s) => s.id === seatId);
  if (!seat) return { ok: false, status: 404, error: "Unknown seat." };
  const [attempts, diagnosticRuns] = await Promise.all([
    loadMemberAttempts([user.id]),
    loadDiagnosticRuns([user.id]),
  ]);
  const row = readMemberMirrorRow({
    userId: user.id,
    seat,
    memberAttempts: attempts,
    diagnosticRuns,
    period,
  });
  if (!row) return { ok: false, status: 403, error: "That seat is not yours." };
  return { ok: true, row };
}

/* ══ Stage 2 — roster / seat administration (Oct 27, 2026) ══════════
 *
 * Every function below: (1) loads a FRESH snapshot, (2) verifies the
 * actor's authority per request against the officer-grant objects
 * (never session claims), (3) mutates the snapshot in memory, (4)
 * persists — the dev face writes the file whole; the Supabase face
 * upserts the diff (migration 0047's tables are STAGED, so the
 * Supabase write face is code-complete but unexercised until the
 * migration is applied by a seat-authorized sitting; the dev face
 * carries the rig proofs). Entitlements live in the store faces,
 * not the snapshot: grants/expiry go through the helpers at the
 * end of this section.
 */

export type AdminResult<T> =
  | ({ ok: true } & T)
  | { ok: false; status: number; error: string };

const fail = (status: number, error: string): { ok: false; status: number; error: string } => ({
  ok: false,
  status,
  error,
});

const nowIso = () => new Date().toISOString();
const DAY_MS = 86_400_000;

/** Org-admin authority (S0-3 §3.4): an active training_officer or
 *  desk_admin grant for THIS org. Returns the grant or null. */
function orgAdminGrant(
  snapshot: BureauSnapshot,
  user: SessionUser,
  orgId: string,
): BureauOfficerGrant | null {
  const g = activeOfficerGrant(snapshot, user.id, orgId);
  if (!g) return null;
  return g.role === "training_officer" || g.role === "desk_admin" ? g : null;
}

function deskAdminGrant(
  snapshot: BureauSnapshot,
  user: SessionUser,
  orgId: string,
): BureauOfficerGrant | null {
  const g = activeOfficerGrant(snapshot, user.id, orgId);
  return g && g.role === "desk_admin" ? g : null;
}

function pushRosterEvent(
  snapshot: BureauSnapshot,
  e: Omit<BureauRosterEvent, "id" | "createdAt"> & { createdAt?: string },
): void {
  snapshot.rosterEvents.push({
    ...e,
    id: newBureauId("rev"),
    createdAt: e.createdAt ?? nowIso(),
  });
}

function pushConsentEvent(
  snapshot: BureauSnapshot,
  e: Omit<BureauConsentEvent, "id" | "createdAt"> & { createdAt?: string },
): void {
  snapshot.consentEvents.push({
    ...e,
    id: newBureauId("cev"),
    createdAt: e.createdAt ?? nowIso(),
  });
}

function pushOfficerEvent(
  snapshot: BureauSnapshot,
  e: Omit<BureauOfficerEvent, "id" | "createdAt">,
): void {
  snapshot.officerEvents.push({ ...e, id: newBureauId("oev"), createdAt: nowIso() });
}

/* ── snapshot persistence (diff-upsert on the Supabase face) ────── */

/* eslint-disable @typescript-eslint/no-explicit-any */
const seatRow = (s: BureauSeat): any => ({
  id: s.id, org_id: s.orgId, station_id: s.stationId, crew_id: s.crewId,
  order_ref: s.orderRef, seat_no: s.seatNo, status: s.status,
  member_user_id: s.memberUserId, member_name: s.memberName, member_email: s.memberEmail,
  title: s.title, cert: s.cert, rank: s.rank, shift: s.shift, plan_label: s.planLabel,
  entitlement_source: s.entitlementSource, assigned_at: s.assignedAt,
  activation_at: s.activationAt, disclosure_delivered_at: s.disclosureDeliveredAt,
  first_access_at: s.firstAccessAt, revoked_at: s.revokedAt, revoke_reason: s.revokeReason,
  created_at: s.createdAt,
});
const consentRow = (c: BureauConsentRecord): any => ({
  id: c.id, seat_id: c.seatId, member_user_id: c.memberUserId, org_id: c.orgId,
  cert: c.cert, field_list_version: c.fieldListVersion, instrument: c.instrument,
  to_name_shown: c.toNameShown, to_org_shown: c.toOrgShown, delivered_at: c.deliveredAt,
  accepted_at: c.acceptedAt, status: c.status, created_at: c.createdAt, updated_at: c.updatedAt,
});
const consentEventRow = (e: BureauConsentEvent): any => ({
  id: e.id, org_id: e.orgId, seat_id: e.seatId, event_type: e.eventType,
  reason: e.reason, requested_by: e.requestedBy, channel: e.channel, created_at: e.createdAt,
});
const officerGrantRow = (g: BureauOfficerGrant): any => ({
  id: g.id, org_id: g.orgId, officer_user_id: g.officerUserId, role: g.role,
  status: g.status, granted_by: g.grantedBy, granted_at: g.grantedAt,
  expires_at: g.expiresAt, revoked_at: g.revokedAt, created_at: g.createdAt,
});
const officerEventRow = (e: BureauOfficerEvent): any => ({
  id: e.id, org_id: e.orgId, officer_user_id: e.officerUserId, event_type: e.eventType,
  actor: e.actor, detail: e.detail, created_at: e.createdAt,
});
const orderRow = (o: BureauSnapshot["orders"][number]): any => ({
  order_ref: o.orderRef, org_id: o.orgId, order_date: o.orderDate,
  product_family: o.productFamily, product_detail: o.productDetail,
  seats_purchased: o.seatsPurchased, amount_charged: o.amountCharged,
  payment_path: o.paymentPath, payment_status: o.paymentStatus,
  payment_cleared_date: o.paymentClearedDate, tax_exempt: o.taxExempt,
  exemption_cert_on_file: o.exemptionCertOnFile, buyer_name: o.buyerName,
  buyer_email: o.buyerEmail, buyer_role: o.buyerRole,
  authorizing_officer_name: o.authorizingOfficerName,
  authorizing_officer_role: o.authorizingOfficerRole,
  authorization_date: o.authorizationDate, ap_contact: o.apContact, created_at: o.createdAt,
});
const inviteRow = (i: BureauInvite): any => ({
  id: i.id, org_id: i.orgId, seat_id: i.seatId, token_hash: i.tokenHash,
  member_email: i.memberEmail, field_list_version: i.fieldListVersion,
  to_name_shown: i.toNameShown, to_org_shown: i.toOrgShown, status: i.status,
  sent_at: i.sentAt, expires_at: i.expiresAt, resent_count: i.resentCount,
  last_reminded_at: i.lastRemindedAt, created_at: i.createdAt, updated_at: i.updatedAt,
});
const rosterEventRow = (e: BureauRosterEvent): any => ({
  id: e.id, org_id: e.orgId, seat_id: e.seatId, event_type: e.eventType,
  actor: e.actor, channel: e.channel, detail: e.detail, created_at: e.createdAt,
});
const profileRow = (pr: BureauOrgProfile): any => ({
  org_id: pr.orgId, jurisdiction_name: pr.jurisdictionName,
  jurisdiction_level: pr.jurisdictionLevel, adopted_codes: pr.adoptedCodes,
  training_matrix: pr.trainingMatrix, updated_by: pr.updatedBy,
  created_at: pr.createdAt, updated_at: pr.updatedAt,
});
const amendmentRow = (a: BureauAmendment): any => ({
  id: a.id, org_id: a.orgId, kind: a.kind, title: a.title, body: a.body,
  applies_to: a.appliesTo, status: a.status, created_by: a.createdBy,
  created_at: a.createdAt, updated_at: a.updatedAt,
});
const classEntryRow = (e: BureauClassEntry): any => ({
  id: e.id, org_id: e.orgId, order_ref: e.orderRef, member_name: e.memberName,
  member_email: e.memberEmail, redeemed_by_user_id: e.redeemedByUserId,
  redeemed_at: e.redeemedAt, created_at: e.createdAt, updated_at: e.updatedAt,
});
const sessionRow = (s: BureauDrillSession): any => ({
  id: s.id, org_id: s.orgId, order_ref: s.orderRef, station_id: s.stationId,
  crew_id: s.crewId, scheduled_for: s.scheduledFor, content_family: s.contentFamily,
  content_ref: s.contentRef, group_spec: s.groupSpec, status: s.status,
  opened_by: s.openedBy, opened_at: s.openedAt, closed_by: s.closedBy,
  closed_at: s.closedAt, created_at: s.createdAt,
});
const sessionAttendanceRow = (a: BureauSessionAttendance): any => ({
  id: a.id, session_id: a.sessionId, org_id: a.orgId, seat_id: a.seatId,
  present: a.present, recorded_by: a.recordedBy, recorded_at: a.recordedAt,
  created_at: a.createdAt,
});
const sessionCompletionRow = (c: BureauSessionCompletion): any => ({
  id: c.id, session_id: c.sessionId, org_id: c.orgId, seat_id: c.seatId,
  content_ref: c.contentRef, recorded_by: c.recordedBy, recorded_at: c.recordedAt,
  created_at: c.createdAt,
});
/* eslint-enable @typescript-eslint/no-explicit-any */

async function persistDiff(before: BureauSnapshot, after: BureauSnapshot): Promise<void> {
  if (!supabaseConfigured()) {
    await devWriteSnapshot(after);
    return;
  }
  if (!supabaseAdminConfigured()) return;
  const admin = supabaseAdmin();
  const diff = <T,>(
    b: T[],
    a: T[],
    key: (x: T) => string,
  ): { upserts: T[]; inserts: T[] } => {
    const bm = new Map(b.map((x) => [key(x), JSON.stringify(x)]));
    const upserts: T[] = [];
    const inserts: T[] = [];
    for (const x of a) {
      const prev = bm.get(key(x));
      if (prev === undefined) inserts.push(x);
      else if (prev !== JSON.stringify(x)) upserts.push(x);
    }
    return { upserts, inserts };
  };
  const up = async (table: string, rows: Record<string, unknown>[], conflict?: string) => {
    if (rows.length === 0) return;
    const q = conflict
      ? admin.from(table).upsert(rows, { onConflict: conflict })
      : admin.from(table).upsert(rows);
    const { error } = await q;
    if (error) console.error(`[bureau] persist failed (${table}): ${error.message}`);
  };
  const ins = async (table: string, rows: Record<string, unknown>[]) => {
    if (rows.length === 0) return;
    const { error } = await admin.from(table).insert(rows);
    if (error) console.error(`[bureau] persist failed (${table}): ${error.message}`);
  };
  const seats = diff(before.seats, after.seats, (x) => x.id);
  await up("bureau_seats", [...seats.upserts, ...seats.inserts].map(seatRow));
  const consents = diff(before.consents, after.consents, (x) => x.id);
  await up("bureau_consent_records", [...consents.upserts, ...consents.inserts].map(consentRow));
  await ins("bureau_consent_events", diff(before.consentEvents, after.consentEvents, (x) => x.id).inserts.map(consentEventRow));
  const grants = diff(before.officerGrants, after.officerGrants, (x) => x.id);
  await up("bureau_officer_grants", [...grants.upserts, ...grants.inserts].map(officerGrantRow));
  await ins("bureau_officer_events", diff(before.officerEvents, after.officerEvents, (x) => x.id).inserts.map(officerEventRow));
  const orders = diff(before.orders, after.orders, (x) => x.orderRef);
  await up("bureau_orders", [...orders.upserts, ...orders.inserts].map(orderRow), "order_ref");
  const invites = diff(before.invites, after.invites, (x) => x.id);
  await up("bureau_invites", [...invites.upserts, ...invites.inserts].map(inviteRow));
  await ins("bureau_roster_events", diff(before.rosterEvents, after.rosterEvents, (x) => x.id).inserts.map(rosterEventRow));
  const profiles = diff(before.orgProfiles, after.orgProfiles, (x) => x.orgId);
  await up("bureau_org_profiles", [...profiles.upserts, ...profiles.inserts].map(profileRow), "org_id");
  const amendments = diff(before.amendments, after.amendments, (x) => x.id);
  await up("bureau_org_amendments", [...amendments.upserts, ...amendments.inserts].map(amendmentRow));
  const classEntries = diff(before.classEntries, after.classEntries, (x) => x.id);
  await up("bureau_class_entries", [...classEntries.upserts, ...classEntries.inserts].map(classEntryRow));
  const sessions = diff(before.sessions, after.sessions, (x) => x.id);
  await up("bureau_sessions", [...sessions.upserts, ...sessions.inserts].map(sessionRow));
  const sAtt = diff(before.sessionAttendance, after.sessionAttendance, (x) => x.id);
  await up("bureau_session_attendance", [...sAtt.upserts, ...sAtt.inserts].map(sessionAttendanceRow));
  const sComp = diff(before.sessionCompletions, after.sessionCompletions, (x) => x.id);
  await up("bureau_session_completions", [...sComp.upserts, ...sComp.inserts].map(sessionCompletionRow));
}

async function mutate<T>(fn: (snapshot: BureauSnapshot) => Promise<T> | T): Promise<T> {
  const before = await loadBureauSnapshot();
  const working = JSON.parse(JSON.stringify(before)) as BureauSnapshot;
  const out = await fn(working);
  await persistDiff(before, working);
  return out;
}

/* ── entitlement faces for seat grants ──────────────────────────── */

async function listUserEntitlements(userId: string): Promise<EntitlementRead> {
  if (!supabaseConfigured()) {
    return { status: "ok", entitlements: await new DevFileStore().listEntitlements(userId) };
  }
  return listEntitlementsAdmin(userId);
}

/** QA-42 cure (Oct 27, 2026): bureau's consumers act on the
 *  entitlement set (idempotent seat grants, order reconciliation),
 *  so a DEGRADED read must stop them, never read as an empty set:
 *  a grant checked against a false empty inserts a duplicate row,
 *  and a reconciliation computed on one invents row_without_seat
 *  findings. The throw is the loud, named refusal both consumers
 *  surface (the admin boundary converts it to a 503 result). */
export class EntitlementReadDegradedError extends Error {
  readonly errorClass: string;
  constructor(userId: string, read: Extract<EntitlementRead, { status: "degraded" }>, context: string) {
    super(
      `[bureau] ${context} refused for ${userId}: entitlement read degraded (${read.errorClass}: ${read.errorMessage}) — acting on an unverified empty set is forbidden`,
    );
    this.name = "EntitlementReadDegradedError";
    this.errorClass = read.errorClass;
  }
}

/** The acceptance grant (reconciliation §F's row): one live admin
 *  row, slug = the seat title's System, orderId = the order ref.
 *  Idempotent: an existing live row for (user, order) is kept. */
async function grantSeatEntitlement(
  userId: string,
  cert: string,
  orderRef: string,
): Promise<void> {
  const slug = `${cert}-system`;
  const read = await listUserEntitlements(userId);
  if (read.status === "degraded") {
    throw new EntitlementReadDegradedError(userId, read, "seat grant");
  }
  const existing = read.entitlements;
  const live = existing.find(
    (e) =>
      e.source === "admin" &&
      e.orderId === orderRef &&
      e.productSlug === slug &&
      (!e.expiresAt || e.expiresAt > nowIso()),
  );
  if (live) return;
  if (!supabaseConfigured()) {
    await new DevFileStore().grantEntitlement(userId, slug, "admin", orderRef, null);
    return;
  }
  if (!supabaseAdminConfigured()) return;
  await supabaseAdmin().from("entitlements").insert({
    user_id: userId,
    product_slug: slug,
    source: "admin",
    order_id: orderRef,
    starts_at: nowIso(),
    expires_at: null,
  });
}

/** End a seat occupancy's grant: expire the (user, order) rows. */
async function expireSeatEntitlements(userId: string, orderRef: string): Promise<void> {
  if (!supabaseConfigured()) {
    await new DevFileStore().expireEntitlementsForOrder(userId, orderRef);
    return;
  }
  if (!supabaseAdminConfigured()) return;
  await supabaseAdmin()
    .from("entitlements")
    .update({ expires_at: nowIso() })
    .eq("user_id", userId)
    .eq("order_id", orderRef)
    .eq("source", "admin");
}

/* ── import (S0-2) ──────────────────────────────────────────────── */

export async function adminValidateImport(
  actor: SessionUser,
  orgId: string,
  orderRef: string,
  rows: RosterImportRow[],
  fileHash: string,
): Promise<AdminResult<{ report: RosterImportReport }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const order = snap.orders.find((o) => o.orderRef === orderRef && o.orgId === orgId);
    if (!order) return fail(404, "Unknown order for this organization.");
    const report = validateRosterImport({
      rows,
      fileHash,
      seatsPurchased: order.seatsPurchased,
      existingSeats: snap.seats.filter((s) => s.orgId === orgId),
      stations: snap.stations.filter((s) => s.orgId === orgId),
    });
    pushRosterEvent(snap, {
      orgId, seatId: null, eventType: "import_validated", actor: actor.id, channel: "console_admin",
      detail: { orderRef, fileHash, totalRows: report.totalRows, okRows: report.okRows, fileError: report.fileError },
    });
    return { ok: true as const, report };
  });
}

export async function adminCommitImport(
  actor: SessionUser,
  orgId: string,
  orderRef: string,
  rows: RosterImportRow[],
  fileHash: string,
  excludedLines: number[],
): Promise<AdminResult<{ report: RosterImportReport; committed: number; alreadyCommitted: boolean }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const order = snap.orders.find((o) => o.orderRef === orderRef && o.orgId === orgId);
    if (!order) return fail(404, "Unknown order for this organization.");
    // Idempotence (S0-2 §2.3): the same canonical file hash already
    // committed for this order is a detected NO-OP.
    const prior = snap.rosterEvents.find(
      (e) =>
        e.orgId === orgId &&
        e.eventType === "import_committed" &&
        (e.detail as { fileHash?: string } | null)?.fileHash === fileHash &&
        (e.detail as { orderRef?: string } | null)?.orderRef === orderRef,
    );
    const report = validateRosterImport({
      rows,
      fileHash,
      seatsPurchased: order.seatsPurchased,
      existingSeats: snap.seats.filter((s) => s.orgId === orgId),
      stations: snap.stations.filter((s) => s.orgId === orgId),
    });
    if (prior) return { ok: true as const, report, committed: 0, alreadyCommitted: true };
    if (report.fileError) return fail(422, `Import refused at file level: ${report.fileError}.`);
    const excluded = new Set(excludedLines);
    const committable = report.verdicts.filter((v) => v.ok && !excluded.has(v.line));
    // Seats are filled from the order's unassigned rows first; new
    // rows are created only while the order has purchased capacity.
    const freeSeats = snap.seats.filter(
      (s) => s.orgId === orgId && s.orderRef === orderRef && s.status === "unassigned",
    );
    let committed = 0;
    for (const v of committable) {
      const row = rows[v.line - 2];
      let seat = freeSeats.shift();
      if (!seat) {
        const orderSeats = snap.seats.filter((s) => s.orderRef === orderRef);
        if (orderSeats.length >= order.seatsPurchased) break;
        seat = {
          id: newBureauId("seat"), orgId, stationId: null, crewId: null, orderRef,
          seatNo: orderSeats.length + 1, status: "unassigned", memberUserId: null,
          memberName: null, memberEmail: null, title: null, cert: null,
          rank: null, shift: null, planLabel: null,
          entitlementSource: order.productFamily, assignedAt: null, activationAt: null,
          disclosureDeliveredAt: null, firstAccessAt: null, revokedAt: null,
          revokeReason: null, createdAt: nowIso(),
        } as BureauSeat;
        snap.seats.push(seat);
      }
      if (row.station) {
        const st = snap.stations.find(
          (x) => x.orgId === orgId && x.name.trim().toLowerCase() === row.station!.trim().toLowerCase(),
        );
        if (st) seat.stationId = st.id;
      }
      seat.memberName = (row.name ?? "").trim();
      seat.memberEmail = (row.email ?? "").trim().toLowerCase();
      seat.title = (row.title ?? "").trim();
      seat.cert = v.cert;
      seat.rank = v.rank;
      seat.shift = v.shift;
      seat.status = "assigned_unactivated";
      seat.assignedAt = nowIso();
      committed++;
      pushRosterEvent(snap, {
        orgId, seatId: seat.id, eventType: "seat_assigned", actor: actor.id, channel: "roster_import",
        detail: { orderRef, line: v.line },
      });
    }
    if (excluded.size > 0) {
      pushRosterEvent(snap, {
        orgId, seatId: null, eventType: "import_rows_excluded", actor: actor.id, channel: "console_admin",
        detail: { orderRef, fileHash, lines: [...excluded].sort((a, b) => a - b) },
      });
    }
    pushRosterEvent(snap, {
      orgId, seatId: null, eventType: "import_committed", actor: actor.id, channel: "console_admin",
      detail: { orderRef, fileHash, committed },
    });
    return { ok: true as const, report, committed, alreadyCommitted: false };
  });
}

/* ── seat acts ──────────────────────────────────────────────────── */

function voidOutstandingInvite(snap: BureauSnapshot, seatId: string): void {
  for (const inv of snap.invites) {
    if (inv.seatId === seatId && inv.status === "sent") {
      inv.status = "superseded";
      inv.updatedAt = nowIso();
    }
  }
}

export async function adminAssignSeat(
  actor: SessionUser,
  orgId: string,
  seatId: string,
  person: { memberName: string; memberEmail: string; title: string; rank?: string | null; shift?: string | null },
): Promise<AdminResult<{ seatId: string }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const seat = snap.seats.find((s) => s.id === seatId && s.orgId === orgId);
    if (!seat) return fail(404, "Unknown seat.");
    if (seat.status === "activated") {
      return fail(409, "Seat is activated — a separation move is the path, not re-assignment.");
    }
    if (seat.status === "revoked" || seat.status === "refunded") {
      return fail(409, "Seat is closed.");
    }
    const cert = resolveTitleToCert(person.title);
    if (!cert) return fail(422, "Title does not resolve to a single cert.");
    const reassignment = seat.status === "assigned_unactivated";
    if (reassignment) {
      // S0-4 §4.4: re-assignment voids the outstanding invite and
      // any pending consent state for the prior person.
      voidOutstandingInvite(snap, seatId);
      seat.disclosureDeliveredAt = null;
    }
    seat.memberName = person.memberName.trim();
    seat.memberEmail = person.memberEmail.trim().toLowerCase();
    seat.title = person.title.trim();
    seat.cert = cert;
    seat.rank = person.rank?.trim() ? person.rank.trim() : null;
    seat.shift = person.shift?.trim() ? person.shift.trim() : null;
    seat.status = "assigned_unactivated";
    seat.assignedAt = nowIso();
    pushRosterEvent(snap, {
      orgId, seatId, eventType: reassignment ? "seat_reassigned" : "seat_assigned",
      actor: actor.id, channel: "console_admin", detail: { title: seat.title },
    });
    return { ok: true as const, seatId };
  });
}

async function endOccupancy(
  snap: BureauSnapshot,
  seat: BureauSeat,
  eventType: "seat_revoked" | "member_left",
  actorId: string,
  requestedBy: string | null,
  channel: string | null,
): Promise<void> {
  const consent = snap.consents.find(
    (c) => c.seatId === seat.id && c.status === "active",
  );
  if (consent) {
    consent.status = eventType === "member_left" ? "left" : "revoked";
    consent.updatedAt = nowIso();
  }
  pushConsentEvent(snap, {
    orgId: seat.orgId, seatId: seat.id, eventType,
    reason: null, requestedBy, channel,
  });
  if (seat.memberUserId) await expireSeatEntitlements(seat.memberUserId, seat.orderRef);
}

export async function adminMoveSeat(
  actor: SessionUser,
  orgId: string,
  seatId: string,
  person: { memberName: string; memberEmail: string; title: string; rank?: string | null; shift?: string | null },
): Promise<AdminResult<{ seatId: string }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const seat = snap.seats.find((s) => s.id === seatId && s.orgId === orgId);
    if (!seat) return fail(404, "Unknown seat.");
    if (seat.status !== "activated") return fail(409, "Only an activated seat can be moved.");
    const cert = resolveTitleToCert(person.title);
    if (!cert) return fail(422, "Title does not resolve to a single cert.");
    await endOccupancy(snap, seat, "seat_revoked", actor.id, actor.id, "console_move");
    voidOutstandingInvite(snap, seatId);
    seat.memberUserId = null;
    seat.memberName = person.memberName.trim();
    seat.memberEmail = person.memberEmail.trim().toLowerCase();
    seat.title = person.title.trim();
    seat.cert = cert;
    seat.rank = person.rank?.trim() ? person.rank.trim() : null;
    seat.shift = person.shift?.trim() ? person.shift.trim() : null;
    seat.status = "assigned_unactivated";
    seat.assignedAt = nowIso();
    seat.activationAt = null;
    seat.disclosureDeliveredAt = null;
    seat.revokedAt = null;
    seat.revokeReason = null;
    pushRosterEvent(snap, {
      orgId, seatId, eventType: "seat_moved", actor: actor.id, channel: "console_admin",
      detail: { title: seat.title },
    });
    return { ok: true as const, seatId };
  });
}

export async function adminRevokeSeat(
  actor: SessionUser,
  orgId: string,
  seatId: string,
  opts: { requestedBy: string; channel: string; reason?: string | null },
): Promise<AdminResult<{ seatId: string }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const seat = snap.seats.find((s) => s.id === seatId && s.orgId === orgId);
    if (!seat) return fail(404, "Unknown seat.");
    if (seat.status === "revoked" || seat.status === "refunded") return fail(409, "Seat is already closed.");
    if (seat.status === "activated") {
      await endOccupancy(snap, seat, "seat_revoked", actor.id, opts.requestedBy, opts.channel);
    } else {
      pushConsentEvent(snap, {
        orgId, seatId, eventType: "seat_revoked", reason: opts.reason ?? null,
        requestedBy: opts.requestedBy, channel: opts.channel,
      });
    }
    voidOutstandingInvite(snap, seatId);
    seat.status = "revoked";
    seat.revokedAt = nowIso();
    seat.revokeReason = opts.reason ?? null;
    pushRosterEvent(snap, {
      orgId, seatId, eventType: "seat_revoked", actor: actor.id, channel: opts.channel,
      detail: { requestedBy: opts.requestedBy },
    });
    return { ok: true as const, seatId };
  });
}

export async function memberLeaveSeat(
  user: SessionUser,
  seatId: string,
): Promise<AdminResult<{ seatId: string }>> {
  return mutate(async (snap) => {
    const seat = snap.seats.find((s) => s.id === seatId);
    if (!seat) return fail(404, "Unknown seat.");
    if (seat.memberUserId !== user.id) return fail(403, "That seat is not yours.");
    if (seat.status !== "activated") return fail(409, "Seat is not activated.");
    await endOccupancy(snap, seat, "member_left", user.id, null, "member_self_serve");
    seat.status = "unassigned";
    seat.memberUserId = null;
    seat.memberName = null;
    seat.memberEmail = null;
    seat.title = null;
    seat.cert = null;
    seat.rank = null;
    seat.shift = null;
    seat.assignedAt = null;
    seat.activationAt = null;
    seat.disclosureDeliveredAt = null;
    pushRosterEvent(snap, {
      orgId: seat.orgId, seatId, eventType: "member_left", actor: user.id,
      channel: "member_self_serve", detail: null,
    });
    return { ok: true as const, seatId };
  });
}

/* ── payment (P-3) ──────────────────────────────────────────────── */

export async function adminRecordPaymentCleared(
  actor: SessionUser,
  orgId: string,
  orderRef: string,
  clearedDate: string,
): Promise<AdminResult<{ orderRef: string }>> {
  return mutate(async (snap) => {
    if (!deskAdminGrant(snap, actor, orgId)) {
      return fail(403, "Recording cleared payment is a Desk-admin act.");
    }
    const order = snap.orders.find((o) => o.orderRef === orderRef && o.orgId === orgId);
    if (!order) return fail(404, "Unknown order for this organization.");
    order.paymentStatus = "cleared";
    order.paymentClearedDate = clearedDate;
    pushRosterEvent(snap, {
      orgId, seatId: null, eventType: "payment_cleared", actor: actor.id, channel: "console_admin",
      detail: { orderRef, clearedDate },
    });
    return { ok: true as const, orderRef };
  });
}

/* ── invite + affirmative acceptance (S0-4 · D-2/R-1) ───────────── */

const INVITE_TTL_DAYS = 14;
const REMINDER_AFTER_DAYS = 7;
const RESEND_CAP_PER_30D = 3;

function newInviteFor(
  snap: BureauSnapshot,
  seat: BureauSeat,
  actorId: string,
  resentCount: number,
): { invite: BureauInvite; token: string } {
  const org = snap.orgs.find((o) => o.id === seat.orgId);
  const order = snap.orders.find((o) => o.orderRef === seat.orderRef);
  const token = randomBytes(32).toString("hex");
  const now = nowIso();
  const invite: BureauInvite = {
    id: newBureauId("inv"),
    orgId: seat.orgId,
    seatId: seat.id,
    tokenHash: createHash("sha256").update(token).digest("hex"),
    memberEmail: seat.memberEmail ?? "",
    fieldListVersion: FIELD_LIST_VERSION,
    toNameShown: order?.authorizingOfficerName ?? actorId,
    toOrgShown: org?.name ?? "",
    status: "sent",
    sentAt: now,
    expiresAt: new Date(Date.now() + INVITE_TTL_DAYS * DAY_MS).toISOString(),
    resentCount,
    lastRemindedAt: null,
    createdAt: now,
    updatedAt: now,
  };
  snap.invites.push(invite);
  return { invite, token };
}

export async function adminSendInvite(
  actor: SessionUser,
  orgId: string,
  seatId: string,
): Promise<AdminResult<{ inviteId: string; token: string; expiresAt: string }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const seat = snap.seats.find((s) => s.id === seatId && s.orgId === orgId);
    if (!seat) return fail(404, "Unknown seat.");
    if (seat.status !== "assigned_unactivated" || !seat.memberEmail || !seat.cert) {
      return fail(409, "Seat is not in an invitable state.");
    }
    voidOutstandingInvite(snap, seatId);
    const { invite, token } = newInviteFor(snap, seat, actor.id, 0);
    // Delivery is recorded ON THE SEAT (the S0-4 delivery leg) —
    // and NOTHING ELSE happens here: no consent record, no consent
    // event, no activation, no entitlement. Under D-2 the consent
    // instrument is the member's own affirmative act, below.
    seat.disclosureDeliveredAt = invite.sentAt;
    pushRosterEvent(snap, {
      orgId, seatId, eventType: "invite_sent", actor: actor.id, channel: "console_admin",
      detail: { inviteId: invite.id, fieldListVersion: invite.fieldListVersion },
    });
    return { ok: true as const, inviteId: invite.id, token, expiresAt: invite.expiresAt };
  });
}

export async function adminResendInvite(
  actor: SessionUser,
  orgId: string,
  seatId: string,
): Promise<AdminResult<{ inviteId: string; token: string; expiresAt: string }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const seat = snap.seats.find((s) => s.id === seatId && s.orgId === orgId);
    if (!seat) return fail(404, "Unknown seat.");
    if (seat.status !== "assigned_unactivated" || !seat.memberEmail || !seat.cert) {
      return fail(409, "Seat is not in an invitable state.");
    }
    const since = Date.now() - 30 * DAY_MS;
    const resends = snap.rosterEvents.filter(
      (e) =>
        e.seatId === seatId &&
        e.eventType === "invite_resent" &&
        new Date(e.createdAt).getTime() >= since,
    ).length;
    if (resends >= RESEND_CAP_PER_30D) {
      return fail(429, "Resend cap reached for this seat — Desk-assisted recovery only.");
    }
    const prior = snap.invites
      .filter((i) => i.seatId === seatId)
      .sort((a, b) => (a.sentAt < b.sentAt ? 1 : -1))[0];
    voidOutstandingInvite(snap, seatId);
    const { invite, token } = newInviteFor(snap, seat, actor.id, (prior?.resentCount ?? 0) + 1);
    seat.disclosureDeliveredAt = invite.sentAt;
    pushRosterEvent(snap, {
      orgId, seatId, eventType: "invite_resent", actor: actor.id, channel: "console_admin",
      detail: { inviteId: invite.id, resendNumber: resends + 1 },
    });
    return { ok: true as const, inviteId: invite.id, token, expiresAt: invite.expiresAt };
  });
}

export async function sendInviteReminderIfDue(
  actor: SessionUser,
  orgId: string,
  inviteId: string,
): Promise<AdminResult<{ reminded: boolean; reason: string | null }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const invite = snap.invites.find((i) => i.id === inviteId && i.orgId === orgId);
    if (!invite) return fail(404, "Unknown invite.");
    if (invite.status !== "sent") return { ok: true as const, reminded: false, reason: "not_outstanding" };
    if (invite.lastRemindedAt) return { ok: true as const, reminded: false, reason: "already_reminded" };
    const dueAt = new Date(invite.sentAt).getTime() + REMINDER_AFTER_DAYS * DAY_MS;
    if (Date.now() < dueAt) return { ok: true as const, reminded: false, reason: "not_due" };
    invite.lastRemindedAt = nowIso();
    invite.updatedAt = nowIso();
    pushRosterEvent(snap, {
      orgId, seatId: invite.seatId, eventType: "invite_reminder_sent", actor: actor.id,
      channel: "console_admin", detail: { inviteId },
    });
    return { ok: true as const, reminded: true, reason: null };
  });
}

export async function requestInviteRenewal(
  user: SessionUser,
  token: string,
): Promise<AdminResult<{ seatId: string }>> {
  return mutate(async (snap) => {
    const hash = createHash("sha256").update(token).digest("hex");
    const invite = snap.invites.find((i) => i.tokenHash === hash);
    if (!invite) return fail(404, "Unknown invite link.");
    const seat = snap.seats.find((s) => s.id === invite.seatId);
    if (!seat) return fail(404, "Unknown seat.");
    if (seat.memberEmail?.toLowerCase() !== user.email.toLowerCase()) {
      return fail(403, "That invite belongs to a different account.");
    }
    const expired = invite.status === "expired" || new Date(invite.expiresAt).getTime() <= Date.now();
    if (!expired) return fail(409, "Invite is still live.");
    if (invite.status === "sent") {
      invite.status = "expired";
      invite.updatedAt = nowIso();
    }
    pushRosterEvent(snap, {
      orgId: invite.orgId, seatId: invite.seatId, eventType: "invite_rerequested",
      actor: user.id, channel: "member_link", detail: { inviteId: invite.id },
    });
    return { ok: true as const, seatId: invite.seatId };
  });
}

/**
 * THE ACCEPTANCE ACT (D-2 / R-1, seat ruling Oct 27, 2026): the
 * member's own recorded act of acceptance at invite IS the consent
 * instrument. One act, in order: token live · account email ==
 * invited email (a wrong account is a hard stop, logged, and can
 * never accept or transfer the invite) · the order's payment has
 * CLEARED (P-3 — a PO reserves, never activates). The act writes
 * the consent record (instrument console_acceptance · the invite's
 * PINNED field-list version · deliveredAt = the invite's send ·
 * acceptedAt = now), the delivered+accepted consent events, the
 * seat's activation, and the §F entitlement row — then §F is run
 * for the order and returned as the act's own proof.
 */
export async function acceptInvite(
  user: SessionUser,
  token: string,
): Promise<AdminResult<{ seatId: string; consentId: string; reconciliation: ReconciliationResult }>> {
  let grantUserId: string | null = null;
  let grantCert: string | null = null;
  let grantOrderRef: string | null = null;
  const result = await mutate(async (snap) => {
    const hash = createHash("sha256").update(token).digest("hex");
    const invite = snap.invites.find((i) => i.tokenHash === hash);
    if (!invite) return fail(404, "Unknown invite link.");
    const seat = snap.seats.find((s) => s.id === invite.seatId);
    if (!seat) return fail(404, "Unknown seat.");
    if (invite.status === "superseded") return fail(410, "This invite was superseded by a newer one.");
    if (invite.status === "accepted") return fail(409, "This invite was already accepted.");
    if (invite.status === "expired" || new Date(invite.expiresAt).getTime() <= Date.now()) {
      if (invite.status === "sent") {
        invite.status = "expired";
        invite.updatedAt = nowIso();
      }
      return fail(410, "This invite has expired.");
    }
    if (seat.memberEmail?.toLowerCase() !== user.email.toLowerCase()) {
      pushRosterEvent(snap, {
        orgId: invite.orgId, seatId: invite.seatId, eventType: "invite_wrong_account",
        actor: user.id, channel: "member_link", detail: { inviteId: invite.id },
      });
      return fail(403, "This invite belongs to a different account.");
    }
    const order = snap.orders.find((o) => o.orderRef === seat.orderRef);
    if (!order || order.paymentStatus !== "cleared") {
      return fail(409, "Payment has not cleared for this order — a purchase order reserves a seat; it never activates one.");
    }
    if (seat.status !== "assigned_unactivated" || !seat.cert) {
      return fail(409, "Seat is not awaiting acceptance.");
    }
    const now = nowIso();
    const consent: BureauConsentRecord = {
      id: newBureauId("con"),
      seatId: seat.id,
      memberUserId: user.id,
      orgId: seat.orgId,
      cert: seat.cert,
      fieldListVersion: invite.fieldListVersion,
      instrument: "console_acceptance",
      toNameShown: invite.toNameShown,
      toOrgShown: invite.toOrgShown,
      deliveredAt: invite.sentAt,
      acceptedAt: now,
      status: "active",
      createdAt: now,
      updatedAt: now,
    };
    snap.consents.push(consent);
    pushConsentEvent(snap, {
      orgId: seat.orgId, seatId: seat.id, eventType: "consent_delivered",
      reason: null, requestedBy: null, channel: "invite_email", createdAt: invite.sentAt,
    });
    pushConsentEvent(snap, {
      orgId: seat.orgId, seatId: seat.id, eventType: "consent_accepted",
      reason: null, requestedBy: null, channel: "member_act",
    });
    seat.status = "activated";
    seat.memberUserId = user.id;
    seat.activationAt = now;
    invite.status = "accepted";
    invite.updatedAt = now;
    pushRosterEvent(snap, {
      orgId: seat.orgId, seatId: seat.id, eventType: "invite_accepted", actor: user.id,
      channel: "member_act", detail: { inviteId: invite.id, consentId: consent.id },
    });
    pushRosterEvent(snap, {
      orgId: seat.orgId, seatId: seat.id, eventType: "seat_activated", actor: user.id,
      channel: "member_act", detail: { orderRef: seat.orderRef },
    });
    grantUserId = user.id;
    grantCert = seat.cert;
    grantOrderRef = seat.orderRef;
    return { ok: true as const, seatId: seat.id, consentId: consent.id, orderRef: seat.orderRef };
  });
  if (!result.ok) return result;
  if (grantUserId && grantCert && grantOrderRef) {
    await grantSeatEntitlement(grantUserId, grantCert, grantOrderRef);
  }
  const reconciliation = await runReconciliationForOrder(result.orderRef);
  return { ok: true, seatId: result.seatId, consentId: result.consentId, reconciliation };
}

/* ── reconciliation (§F) ────────────────────────────────────────── */

export async function runReconciliationForOrder(
  orderRef: string,
): Promise<ReconciliationResult> {
  const snap = await loadBureauSnapshot();
  const userIds = [
    ...new Set(
      snap.seats
        .filter((s) => s.orderRef === orderRef && s.memberUserId)
        .map((s) => s.memberUserId as string),
    ),
  ];
  // Rows keyed to the order may also sit on users no seat names
  // (the row_without_seat shape) — the dev face can census them
  // whole; on the Supabase face the census is the seat members
  // plus any user the caller adds. Stage 2's rig runs the dev face.
  const entitlements: Entitlement[] = [];
  for (const id of userIds) {
    const read = await listUserEntitlements(id);
    if (read.status === "degraded") {
      throw new EntitlementReadDegradedError(id, read, "reconciliation");
    }
    entitlements.push(...read.entitlements);
  }
  if (!supabaseConfigured()) {
    const store = new DevFileStore();
    const all = await store.listAllEntitlements();
    const seen = new Set(entitlements.map((e) => e.id));
    for (const e of all) {
      if (e.orderId === orderRef && !seen.has(e.id)) entitlements.push(e);
    }
  }
  return reconcileOrder({ snapshot: snap, entitlements, orderRef });
}

export async function adminRunReconciliation(
  actor: SessionUser,
  orgId: string,
  orderRef: string,
): Promise<AdminResult<{ reconciliation: ReconciliationResult }>> {
  const snap = await loadBureauSnapshot();
  if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
  const order = snap.orders.find((o) => o.orderRef === orderRef && o.orgId === orgId);
  if (!order) return fail(404, "Unknown order for this organization.");
  // QA-42 cure: a degraded entitlement read aborts the reconciliation
  // (EntitlementReadDegradedError) — surfaced here as a 503 result,
  // never as a reconciliation computed on an unverified empty set.
  let reconciliation: ReconciliationResult;
  try {
    reconciliation = await runReconciliationForOrder(orderRef);
  } catch (e) {
    if (e instanceof EntitlementReadDegradedError) {
      return fail(
        503,
        "Entitlement read degraded — reconciliation not run. Nothing was computed on an unverified set; retry once the read recovers.",
      );
    }
    throw e;
  }
  return { ok: true, reconciliation };
}

/* ── officers (S0-3) ────────────────────────────────────────────── */

export async function adminProvisionOfficer(
  actor: SessionUser,
  orgId: string,
  input: { officerUserId: string; role: OfficerRole; expiresAt?: string | null },
): Promise<AdminResult<{ grantId: string }>> {
  return mutate(async (snap) => {
    const actorGrant = activeOfficerGrant(snap, actor.id, orgId);
    if (!actorGrant) return fail(403, "No active officer grant for this organization.");
    const isDesk = actorGrant.role === "desk_admin";
    const isTO = actorGrant.role === "training_officer";
    if (!isDesk && !isTO) return fail(403, "This role cannot provision officers.");
    if (input.role === "desk_admin" && !isDesk) {
      return fail(403, "Only a Desk admin can grant the Desk-admin role.");
    }
    if (isTO && input.role !== "training_officer" && input.role !== "chief") {
      return fail(403, "A training officer may delegate only TO/chief within their own org.");
    }
    const existing = snap.officerGrants.find(
      (g) => g.orgId === orgId && g.officerUserId === input.officerUserId && g.status === "active",
    );
    if (existing) return fail(409, "An active grant already exists for this officer.");
    const grant: BureauOfficerGrant = {
      id: newBureauId("ogr"),
      orgId,
      officerUserId: input.officerUserId,
      role: input.role,
      status: "active",
      grantedBy: actor.id,
      grantedAt: nowIso(),
      expiresAt: input.expiresAt ?? null,
      revokedAt: null,
      createdAt: nowIso(),
    };
    snap.officerGrants.push(grant);
    pushOfficerEvent(snap, {
      orgId, officerUserId: input.officerUserId,
      eventType: isTO ? "officer_delegated" : "officer_granted",
      actor: actor.id, detail: input.role,
    });
    return { ok: true as const, grantId: grant.id };
  });
}

export async function adminChangeOfficerRole(
  actor: SessionUser,
  orgId: string,
  officerUserId: string,
  newRole: OfficerRole,
): Promise<AdminResult<{ grantId: string }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    if (newRole === "desk_admin" && !deskAdminGrant(snap, actor, orgId)) {
      return fail(403, "Only a Desk admin can grant the Desk-admin role.");
    }
    const grant = snap.officerGrants.find(
      (g) => g.orgId === orgId && g.officerUserId === officerUserId && g.status === "active",
    );
    if (!grant) return fail(404, "No active grant for this officer.");
    grant.role = newRole;
    pushOfficerEvent(snap, {
      orgId, officerUserId, eventType: "officer_role_changed", actor: actor.id, detail: newRole,
    });
    return { ok: true as const, grantId: grant.id };
  });
}

export async function adminRevokeOfficer(
  actor: SessionUser,
  orgId: string,
  officerUserId: string,
  opts: { successorUserId?: string | null; deskHandoff?: boolean },
): Promise<AdminResult<{ grantId: string }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const grant = snap.officerGrants.find(
      (g) => g.orgId === orgId && g.officerUserId === officerUserId && g.status === "active",
    );
    if (!grant) return fail(404, "No active grant for this officer.");
    // No-orphaned-org rule: revoking the LAST active training
    // officer requires a successor grant or a Desk-admin handoff
    // in the same act.
    if (grant.role === "training_officer") {
      const otherTOs = snap.officerGrants.filter(
        (g) =>
          g.orgId === orgId && g.role === "training_officer" && g.status === "active" && g.id !== grant.id,
      );
      if (otherTOs.length === 0 && !opts.successorUserId && !opts.deskHandoff) {
        return fail(409, "Last training officer: name a successor or a Desk-admin handoff in the same act.");
      }
      if (opts.successorUserId) {
        const successor: BureauOfficerGrant = {
          id: newBureauId("ogr"), orgId, officerUserId: opts.successorUserId,
          role: "training_officer", status: "active", grantedBy: actor.id,
          grantedAt: nowIso(), expiresAt: null, revokedAt: null, createdAt: nowIso(),
        };
        snap.officerGrants.push(successor);
        pushOfficerEvent(snap, {
          orgId, officerUserId: opts.successorUserId, eventType: "officer_delegated",
          actor: actor.id, detail: "training_officer (succession)",
        });
      }
    }
    grant.status = "revoked";
    grant.revokedAt = nowIso();
    pushOfficerEvent(snap, {
      orgId, officerUserId, eventType: "officer_revoked", actor: actor.id,
      detail: opts.deskHandoff ? "desk handoff" : null,
    });
    return { ok: true as const, grantId: grant.id };
  });
}

/* ── org profile + amendments (C-II-3 · C-II-2 design home) ─────── */

export async function adminUpsertOrgProfile(
  actor: SessionUser,
  orgId: string,
  input: Omit<BureauOrgProfile, "orgId" | "createdAt" | "updatedAt" | "updatedBy">,
): Promise<AdminResult<{ orgId: string }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const existing = snap.orgProfiles.find((p) => p.orgId === orgId);
    if (existing) {
      existing.jurisdictionName = input.jurisdictionName;
      existing.jurisdictionLevel = input.jurisdictionLevel;
      existing.adoptedCodes = input.adoptedCodes;
      existing.trainingMatrix = input.trainingMatrix;
      existing.updatedBy = actor.id;
      existing.updatedAt = nowIso();
    } else {
      snap.orgProfiles.push({
        orgId, ...input, updatedBy: actor.id, createdAt: nowIso(), updatedAt: nowIso(),
      });
    }
    return { ok: true as const, orgId };
  });
}

export async function readOrgProfile(
  actor: SessionUser,
  orgId: string,
): Promise<AdminResult<{ profile: BureauOrgProfile | null }>> {
  const snap = await loadBureauSnapshot();
  if (!activeOfficerGrant(snap, actor.id, orgId)) {
    return fail(403, "No active officer grant for this organization.");
  }
  return { ok: true, profile: snap.orgProfiles.find((p) => p.orgId === orgId) ?? null };
}

export async function adminPutAmendment(
  actor: SessionUser,
  orgId: string,
  input: { kind: BureauAmendment["kind"]; title: string; body: string; appliesTo: string | null },
): Promise<AdminResult<{ amendmentId: string }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const amendment: BureauAmendment = {
      id: newBureauId("amd"),
      orgId,
      kind: input.kind,
      title: input.title,
      body: input.body,
      appliesTo: input.appliesTo,
      status: "active",
      createdBy: actor.id,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    snap.amendments.push(amendment);
    return { ok: true as const, amendmentId: amendment.id };
  });
}

export async function adminRetireAmendment(
  actor: SessionUser,
  orgId: string,
  amendmentId: string,
): Promise<AdminResult<{ amendmentId: string }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const amendment = snap.amendments.find((a) => a.id === amendmentId && a.orgId === orgId);
    if (!amendment) return fail(404, "Unknown amendment for this organization.");
    amendment.status = "retired";
    amendment.updatedAt = nowIso();
    return { ok: true as const, amendmentId };
  });
}

export async function listAmendments(
  actor: SessionUser,
  orgId: string,
): Promise<AdminResult<{ amendments: BureauAmendment[] }>> {
  const snap = await loadBureauSnapshot();
  if (!activeOfficerGrant(snap, actor.id, orgId)) {
    return fail(403, "No active officer grant for this organization.");
  }
  // Org-scoped on the query itself: another org's amendments are
  // never loaded into the result, let alone filtered at render.
  return { ok: true, amendments: snap.amendments.filter((a) => a.orgId === orgId) };
}

/* ══ Stage 3 — cohort assignment · Class Pass · ingestion · sessions ═
 *
 * Authority posture, identical to Stage 2: every act verifies the
 * actor per request against the officer-grant objects (never a
 * session claim), scopes to the org on the query itself, and
 * appends its roster/officer event. The role matrix (S0-3, packet
 * §3.6) is consumed, not re-built: TO writes within own org only ·
 * the chief receives NO named row from any Stage 3 read (formation
 * and session-count reads carry structure + counts only) · the
 * instructor reads the activation list and nothing else · Desk
 * acts are recorded as Desk-acted by the actor field, as Stage 2.
 */

/* ── formation acts (F-A: constitution + placement, no entity) ──── */

export async function adminCreateStation(
  actor: SessionUser,
  orgId: string,
  name: string,
): Promise<AdminResult<{ stationId: string }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const clean = (name ?? "").trim();
    if (!clean) return fail(400, "A station name is required.");
    if (snap.stations.some((s) => s.orgId === orgId && s.name.trim().toLowerCase() === clean.toLowerCase())) {
      return fail(409, "A station with that name already exists in this organization.");
    }
    const station = { id: newBureauId("st"), orgId, name: clean, createdAt: nowIso() };
    snap.stations.push(station);
    pushRosterEvent(snap, {
      orgId, seatId: null, eventType: "station_created", actor: actor.id, channel: "console_admin",
      detail: { stationId: station.id, name: clean },
    });
    return { ok: true as const, stationId: station.id };
  });
}

export async function adminCreateCrew(
  actor: SessionUser,
  orgId: string,
  stationId: string,
  name: string,
): Promise<AdminResult<{ crewId: string }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const clean = (name ?? "").trim();
    if (!clean) return fail(400, "A crew name is required.");
    const station = snap.stations.find((s) => s.id === stationId && s.orgId === orgId);
    if (!station) return fail(404, "Unknown station for this organization.");
    if (
      snap.crews.some(
        (c) => c.orgId === orgId && c.stationId === stationId && c.name.trim().toLowerCase() === clean.toLowerCase(),
      )
    ) {
      return fail(409, "A crew with that name already exists at this station.");
    }
    const crew = { id: newBureauId("crew"), orgId, stationId, name: clean, createdAt: nowIso() };
    snap.crews.push(crew);
    pushRosterEvent(snap, {
      orgId, seatId: null, eventType: "crew_created", actor: actor.id, channel: "console_admin",
      detail: { crewId: crew.id, stationId, name: clean },
    });
    return { ok: true as const, crewId: crew.id };
  });
}

/** Placement: a seat's hierarchy home (station · crew). Placement
 *  is an org fact about the seat — it re-persons nobody, touches
 *  no title (the activation title lock is Stage 2's and stands),
 *  and writes no plan field (R-3). A crew implies its station. */
export async function adminPlaceSeat(
  actor: SessionUser,
  orgId: string,
  seatId: string,
  placement: { stationId: string | null; crewId: string | null },
): Promise<AdminResult<{ seatId: string; stationId: string | null; crewId: string | null }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const seat = snap.seats.find((s) => s.id === seatId && s.orgId === orgId);
    if (!seat) return fail(404, "Unknown seat for this organization.");
    if (seat.status === "revoked" || seat.status === "refunded") {
      return fail(409, "A closed seat cannot be placed.");
    }
    let stationId = placement.stationId;
    const crewId = placement.crewId;
    if (stationId !== null && !snap.stations.some((s) => s.id === stationId && s.orgId === orgId)) {
      return fail(404, "Unknown station for this organization.");
    }
    if (crewId !== null) {
      const crew = snap.crews.find((c) => c.id === crewId && c.orgId === orgId);
      if (!crew) return fail(404, "Unknown crew for this organization.");
      if (stationId !== null && crew.stationId !== stationId) {
        return fail(422, "That crew belongs to a different station.");
      }
      stationId = crew.stationId;
    }
    const from = { stationId: seat.stationId, crewId: seat.crewId };
    seat.stationId = stationId;
    seat.crewId = crewId;
    pushRosterEvent(snap, {
      orgId, seatId: seat.id, eventType: "seat_placed", actor: actor.id, channel: "console_admin",
      detail: { from, to: { stationId, crewId } },
    });
    return { ok: true as const, seatId: seat.id, stationId, crewId };
  });
}

/** Group assignment (C-III-2): the spec is evaluated against the
 *  live roster AT THIS ACT (evaluateGroup — exactness is the pure
 *  function's contract) and the evaluated set receives the
 *  placement. The lasting state is the placement + this event;
 *  no group object persists (F-A). */
export async function adminAssignGroup(
  actor: SessionUser,
  orgId: string,
  spec: BureauGroupSpec,
  placement: { stationId?: string | null; crewId?: string | null },
): Promise<AdminResult<{ matched: number; seatIds: string[] }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    if (placement.stationId != null && !snap.stations.some((s) => s.id === placement.stationId && s.orgId === orgId)) {
      return fail(404, "Unknown station for this organization.");
    }
    let crewStationId: string | null = null;
    if (placement.crewId != null) {
      const crew = snap.crews.find((c) => c.id === placement.crewId && c.orgId === orgId);
      if (!crew) return fail(404, "Unknown crew for this organization.");
      if (placement.stationId != null && crew.stationId !== placement.stationId) {
        return fail(422, "That crew belongs to a different station.");
      }
      crewStationId = crew.stationId;
    }
    const matched = evaluateGroup(snap, orgId, spec);
    const applyPlacement = placement.stationId !== undefined || placement.crewId !== undefined;
    for (const seat of applyPlacement ? matched : []) {
      let stationId = placement.stationId !== undefined ? placement.stationId : seat.stationId;
      let crewId = placement.crewId !== undefined ? placement.crewId : seat.crewId;
      if (crewId !== null && crewId !== undefined) stationId = crewStationId;
      if (stationId !== seat.stationId && placement.crewId === undefined) crewId = null;
      seat.stationId = stationId ?? null;
      seat.crewId = crewId ?? null;
    }
    const seatIds = matched.map((s) => s.id);
    pushRosterEvent(snap, {
      orgId, seatId: null, eventType: "group_assigned", actor: actor.id, channel: "console_admin",
      detail: { spec, seatIds, placement: placement ?? {} },
    });
    return { ok: true as const, matched: seatIds.length, seatIds };
  });
}

export async function readFormation(
  actor: SessionUser,
  orgId: string,
  orderRef: string,
): Promise<AdminResult<{ formation: BureauCohortFormation }>> {
  const snap = await loadBureauSnapshot();
  const grant = activeOfficerGrant(snap, actor.id, orgId);
  if (!grant) return fail(403, "No active officer grant for this organization.");
  if (grant.role === "class_pass_instructor") {
    return fail(403, "The instructor role reads the activation list only.");
  }
  const formation = readCohortFormation(snap, orderRef);
  if (!formation || formation.orgId !== orgId) return fail(404, "Unknown order for this organization.");
  return { ok: true, formation };
}

/* ── Class Pass cohort variant (S0-2 §2.6) ──────────────────────── */

function instructorOfRecord(
  snap: BureauSnapshot,
  orgId: string,
  orderRef: string,
): { name: string; email: string } | null {
  const events = snap.rosterEvents.filter(
    (e) =>
      e.orgId === orgId &&
      e.eventType === "class_list_imported" &&
      (e.detail as { orderRef?: string } | null)?.orderRef === orderRef,
  );
  const last = events[events.length - 1];
  const d = last?.detail as { instructorName?: string; instructorEmail?: string } | null;
  if (!d?.instructorEmail) return null;
  return { name: d.instructorName ?? "", email: d.instructorEmail };
}

function classOrder(
  snap: BureauSnapshot,
  orgId: string,
  orderRef: string,
): BureauSnapshot["orders"][number] | null {
  const order = snap.orders.find((o) => o.orderRef === orderRef && o.orgId === orgId);
  if (!order || order.productFamily !== "class_pass") return null;
  return order;
}

export async function adminValidateClassList(
  actor: SessionUser,
  orgId: string,
  orderRef: string,
  rows: ClassListRow[],
): Promise<AdminResult<{ report: ClassListReport }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const order = classOrder(snap, orgId, orderRef);
    if (!order) return fail(404, "Unknown Class Pass order for this organization.");
    const report = validateClassList({
      rows,
      existing: snap.classEntries.filter((e) => e.orderRef === orderRef),
      headcount: order.seatsPurchased,
    });
    pushRosterEvent(snap, {
      orgId, seatId: null, eventType: "class_list_validated", actor: actor.id, channel: "console_admin",
      detail: { orderRef, rowsReceived: report.rowsReceived, okRows: report.okRows, exceedsHeadcount: report.exceedsHeadcount },
    });
    return { ok: true as const, report };
  });
}

export async function adminImportClassList(
  actor: SessionUser,
  orgId: string,
  orderRef: string,
  rows: ClassListRow[],
  fileHash: string,
  excludedLines: number[],
  instructor: { name: string; email: string },
): Promise<AdminResult<{ report: ClassListReport; committed: number; alreadyCommitted: boolean }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const order = classOrder(snap, orgId, orderRef);
    if (!order) return fail(404, "Unknown Class Pass order for this organization.");
    if (!instructor?.name?.trim() || !instructor?.email?.trim()) {
      return fail(400, "The instructor of record (name + email) is part of the class-list import.");
    }
    const existing = snap.classEntries.filter((e) => e.orderRef === orderRef);
    const report = validateClassList({ rows, existing, headcount: order.seatsPurchased });
    const prior = snap.rosterEvents.find(
      (e) =>
        e.orgId === orgId &&
        e.eventType === "class_list_imported" &&
        (e.detail as { fileHash?: string } | null)?.fileHash === fileHash &&
        (e.detail as { orderRef?: string } | null)?.orderRef === orderRef,
    );
    if (prior) return { ok: true as const, report, committed: 0, alreadyCommitted: true };
    const excluded = new Set(excludedLines);
    const committable = report.verdicts.filter((v) => v.ok && !excluded.has(v.line));
    if (existing.length + committable.length > order.seatsPurchased) {
      return fail(422, "Import refused at file level: EXCEEDS_HEADCOUNT — the class list may never exceed the paid headcount.");
    }
    let committed = 0;
    for (const v of committable) {
      const row = rows[v.line - 2];
      snap.classEntries.push({
        id: newBureauId("cpe"),
        orgId,
        orderRef,
        memberName: (row.name ?? "").trim(),
        memberEmail: (row.email ?? "").trim().toLowerCase(),
        redeemedByUserId: null,
        redeemedAt: null,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      });
      committed++;
    }
    pushRosterEvent(snap, {
      orgId, seatId: null, eventType: "class_list_imported", actor: actor.id, channel: "console_admin",
      detail: {
        orderRef, fileHash, committed,
        instructorName: instructor.name.trim(),
        instructorEmail: instructor.email.trim().toLowerCase(),
        excludedLines: [...excluded].sort((a, b) => a - b),
      },
    });
    return { ok: true as const, report, committed, alreadyCommitted: false };
  });
}

/** The instructor's ONLY read (S0-3): the activation list of the
 *  one cohort whose instructor of record they are — bound by the
 *  order's recorded instructor email against the session account,
 *  so an instructor grant alone never widens to another cohort.
 *  Desk admin reads it as provisioning support. No other role
 *  receives it: Class Pass has no seats, so there is no TO cohort
 *  read to have. */
export async function readClassActivationList(
  actor: SessionUser,
  orgId: string,
  orderRef: string,
): Promise<AdminResult<{ activationList: BureauClassActivationList }>> {
  const snap = await loadBureauSnapshot();
  const grant = activeOfficerGrant(snap, actor.id, orgId);
  if (!grant) return fail(403, "No active officer grant for this organization.");
  if (grant.role !== "class_pass_instructor" && grant.role !== "desk_admin") {
    return fail(403, "The activation list is the instructor's read.");
  }
  const order = classOrder(snap, orgId, orderRef);
  if (!order) return fail(404, "Unknown Class Pass order for this organization.");
  if (grant.role === "class_pass_instructor") {
    const record = instructorOfRecord(snap, orgId, orderRef);
    if (!record || record.email !== actor.email.trim().toLowerCase()) {
      return fail(403, "This cohort's activation list belongs to its instructor of record.");
    }
  }
  const list = classActivationList(snap, orderRef);
  if (!list) return fail(404, "Unknown Class Pass order for this organization.");
  return { ok: true, activationList: list };
}

/** Cohort end (§3.4's officer_expired): the instructor's grant is
 *  born scoped to the cohort and expires with it. The act names
 *  its subject, like revoke_officer; the grant's own lifecycle is
 *  untouched by anything else in the cohort. */
export async function adminCloseClassCohort(
  actor: SessionUser,
  orgId: string,
  orderRef: string,
  instructorUserId: string,
): Promise<AdminResult<{ grantId: string }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const order = classOrder(snap, orgId, orderRef);
    if (!order) return fail(404, "Unknown Class Pass order for this organization.");
    const grant = snap.officerGrants.find(
      (g) =>
        g.orgId === orgId &&
        g.officerUserId === instructorUserId &&
        g.role === "class_pass_instructor" &&
        g.status === "active",
    );
    if (!grant) return fail(404, "No active instructor grant for that officer in this organization.");
    grant.status = "expired";
    grant.revokedAt = nowIso();
    pushOfficerEvent(snap, {
      orgId, officerUserId: instructorUserId, eventType: "officer_expired",
      actor: actor.id, detail: `class cohort ${orderRef} closed`,
    });
    pushRosterEvent(snap, {
      orgId, seatId: null, eventType: "class_cohort_closed", actor: actor.id, channel: "console_admin",
      detail: { orderRef, instructorUserId },
    });
    return { ok: true as const, grantId: grant.id };
  });
}

/** Redemption, recorded (S0-2 §2.6): the listed student's own act.
 *  The console RECORDS redemption and counts it against the paid
 *  headcount; it mints no entitlement here — §F's arithmetic keys
 *  admin rows to activated SEATS, and a Class Pass entry is not a
 *  seat. The Guide-access grant is the commerce layer's act at
 *  launch, outside this console's machinery. */
export async function redeemClassPass(
  actor: SessionUser,
  orderRef: string,
): Promise<
  AdminResult<{ redeemed: boolean; alreadyRedeemed: boolean; redeemedCount: number; headcount: number; remaining: number }>
> {
  return mutate(async (snap) => {
    const order = snap.orders.find((o) => o.orderRef === orderRef && o.productFamily === "class_pass");
    if (!order) return fail(404, "Unknown Class Pass cohort.");
    const entry = snap.classEntries.find(
      (e) => e.orderRef === orderRef && e.memberEmail === actor.email.trim().toLowerCase(),
    );
    if (!entry) return fail(404, "You are not on this class list.");
    const list = classActivationList(snap, orderRef);
    const counts = {
      redeemedCount: list?.redeemed ?? 0,
      headcount: list?.headcount ?? order.seatsPurchased,
      remaining: list?.remaining ?? order.seatsPurchased,
    };
    if (entry.redeemedAt) {
      if (entry.redeemedByUserId !== actor.id) {
        return fail(409, "This class entry has already been redeemed.");
      }
      return { ok: true as const, redeemed: true, alreadyRedeemed: true, ...counts };
    }
    entry.redeemedByUserId = actor.id;
    entry.redeemedAt = nowIso();
    entry.updatedAt = nowIso();
    pushRosterEvent(snap, {
      orgId: order.orgId, seatId: null, eventType: "class_pass_redeemed", actor: actor.id, channel: "member",
      detail: { orderRef, entryId: entry.id },
    });
    return {
      ok: true as const, redeemed: true, alreadyRedeemed: false,
      redeemedCount: counts.redeemedCount + 1,
      headcount: counts.headcount,
      remaining: counts.remaining - 1,
    };
  });
}

/* ── C-II-2 build: document ingestion over the amendment home ───── */

export async function adminValidateIngest(
  actor: SessionUser,
  orgId: string,
  rows: DocumentIngestRow[],
): Promise<AdminResult<{ report: DocumentIngestReport }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const report = validateDocumentIngest(rows);
    pushRosterEvent(snap, {
      orgId, seatId: null, eventType: "documents_validated", actor: actor.id, channel: "console_admin",
      detail: { rowsReceived: report.rowsReceived, okRows: report.okRows },
    });
    return { ok: true as const, report };
  });
}

export async function adminCommitIngest(
  actor: SessionUser,
  orgId: string,
  rows: DocumentIngestRow[],
  fileHash: string,
  excludedLines: number[],
): Promise<AdminResult<{ report: DocumentIngestReport; committed: number; amendmentIds: string[]; alreadyCommitted: boolean }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const report = validateDocumentIngest(rows);
    const prior = snap.rosterEvents.find(
      (e) =>
        e.orgId === orgId &&
        e.eventType === "documents_ingested" &&
        (e.detail as { fileHash?: string } | null)?.fileHash === fileHash,
    );
    if (prior) return { ok: true as const, report, committed: 0, amendmentIds: [], alreadyCommitted: true };
    const excluded = new Set(excludedLines);
    const committable = report.verdicts.filter((v) => v.ok && !excluded.has(v.line));
    const amendmentIds: string[] = [];
    for (const v of committable) {
      const row = rows[v.line - 2];
      const amendment: BureauAmendment = {
        id: newBureauId("amd"),
        orgId,
        kind: (row.kind ?? "").trim() as BureauAmendment["kind"],
        title: (row.title ?? "").trim(),
        body: row.body ?? "",
        appliesTo: typeof row.appliesTo === "string" && row.appliesTo.trim() ? row.appliesTo.trim() : null,
        status: "active",
        createdBy: actor.id,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      snap.amendments.push(amendment);
      amendmentIds.push(amendment.id);
    }
    if (excluded.size > 0) {
      pushRosterEvent(snap, {
        orgId, seatId: null, eventType: "documents_rows_excluded", actor: actor.id, channel: "console_admin",
        detail: { fileHash, lines: [...excluded].sort((a, b) => a - b) },
      });
    }
    pushRosterEvent(snap, {
      orgId, seatId: null, eventType: "documents_ingested", actor: actor.id, channel: "console_admin",
      detail: { fileHash, committed: amendmentIds.length },
    });
    return { ok: true as const, report, committed: amendmentIds.length, amendmentIds, alreadyCommitted: false };
  });
}

/** The F-D read: the member's (or a TO/Desk preview's) seam-level
 *  content projection for an org — Desk content items arrive as
 *  data-in from the calling Desk surface (the content lanes own
 *  the catalog; Stage 4 wires the real source). Membership is
 *  verified here: an ACTIVATED seat in the org, or a TO/Desk
 *  grant. The chief receives no content projection (the cohort
 *  block is the chief's read); the instructor none (list only).
 *  This read renders NOWHERE at Stage 3 — it is machinery,
 *  exercised on the rig, behind the same route discipline. */
export async function readContentProjection(
  actor: SessionUser,
  orgId: string,
  items: BureauContentItem[],
): Promise<AdminResult<{ projection: BureauContentProjection }>> {
  const snap = await loadBureauSnapshot();
  const org = snap.orgs.find((o) => o.id === orgId);
  if (!org) return fail(404, "Unknown organization.");
  const grant = activeOfficerGrant(snap, actor.id, orgId);
  const officerPath = !!grant && (grant.role === "training_officer" || grant.role === "desk_admin");
  const memberPath = snap.seats.some(
    (s) => s.orgId === orgId && s.memberUserId === actor.id && s.status === "activated",
  );
  if (!officerPath && !memberPath) {
    return fail(403, "No membership or officer grant for this organization.");
  }
  const projection = projectMemberContent({
    org,
    profile: snap.orgProfiles.find((p) => p.orgId === orgId) ?? null,
    amendments: snap.amendments,
    items,
  });
  return { ok: true, projection };
}

/* ── C-III-3 machinery: drill sessions ──────────────────────────── */

export async function adminOpenSession(
  actor: SessionUser,
  orgId: string,
  input: {
    orderRef?: string | null;
    scheduledFor: string;
    contentFamily: string;
    contentRef: string;
    groupSpec: BureauGroupSpec;
    stationId?: string | null;
    crewId?: string | null;
  },
): Promise<AdminResult<{ sessionId: string; rosterCount: number; unpersonedSkipped: number }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.scheduledFor ?? "")) {
      return fail(400, "scheduledFor must be a YYYY-MM-DD date.");
    }
    if (!input.contentFamily?.trim() || !input.contentRef?.trim()) {
      return fail(400, "A session references its content (family + ref) — content is referenced, never authored here.");
    }
    if (input.orderRef != null && !snap.orders.some((o) => o.orderRef === input.orderRef && o.orgId === orgId)) {
      return fail(404, "Unknown order for this organization.");
    }
    const stationId = input.stationId ?? null;
    const crewId = input.crewId ?? null;
    if (stationId !== null && !snap.stations.some((s) => s.id === stationId && s.orgId === orgId)) {
      return fail(404, "Unknown station for this organization.");
    }
    if (crewId !== null) {
      const crew = snap.crews.find((c) => c.id === crewId && c.orgId === orgId);
      if (!crew) return fail(404, "Unknown crew for this organization.");
      if (stationId !== null && crew.stationId !== stationId) {
        return fail(422, "That crew belongs to a different station.");
      }
    }
    // The group is evaluated NOW and the evaluated roster freezes
    // onto attendance rows: later roster churn never rewrites a
    // held session's roster.
    const group = evaluateGroup(snap, orgId, input.groupSpec ?? {});
    const personed = group.filter((s) => s.memberEmail !== null);
    const session: BureauDrillSession = {
      id: newBureauId("ses"),
      orgId,
      orderRef: input.orderRef ?? null,
      stationId,
      crewId,
      scheduledFor: input.scheduledFor,
      contentFamily: input.contentFamily.trim(),
      contentRef: input.contentRef.trim(),
      groupSpec: input.groupSpec ?? {},
      status: "open",
      openedBy: actor.id,
      openedAt: nowIso(),
      closedBy: null,
      closedAt: null,
      createdAt: nowIso(),
    };
    snap.sessions.push(session);
    for (const seat of personed) {
      snap.sessionAttendance.push({
        id: newBureauId("att"),
        sessionId: session.id,
        orgId,
        seatId: seat.id,
        present: null,
        recordedBy: null,
        recordedAt: null,
        createdAt: nowIso(),
      });
    }
    pushRosterEvent(snap, {
      orgId, seatId: null, eventType: "session_opened", actor: actor.id, channel: "console_admin",
      detail: {
        sessionId: session.id, contentRef: session.contentRef,
        rosterSeatIds: personed.map((s) => s.id),
        unpersonedSkipped: group.length - personed.length,
      },
    });
    return {
      ok: true as const, sessionId: session.id,
      rosterCount: personed.length, unpersonedSkipped: group.length - personed.length,
    };
  });
}

export async function adminRecordAttendance(
  actor: SessionUser,
  orgId: string,
  sessionId: string,
  marks: { seatId: string; present: boolean }[],
): Promise<AdminResult<{ marked: number; failedSeatIds: string[] }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const session = snap.sessions.find((s) => s.id === sessionId && s.orgId === orgId);
    if (!session) return fail(404, "Unknown session for this organization.");
    if (session.status !== "open") return fail(409, "That session is closed; its record stands as recorded.");
    let marked = 0;
    const failedSeatIds: string[] = [];
    for (const mark of marks ?? []) {
      const row = snap.sessionAttendance.find((a) => a.sessionId === sessionId && a.seatId === mark.seatId);
      if (!row) {
        failedSeatIds.push(mark.seatId);
        continue;
      }
      row.present = mark.present === true;
      row.recordedBy = actor.id;
      row.recordedAt = nowIso();
      marked++;
    }
    pushRosterEvent(snap, {
      orgId, seatId: null, eventType: "session_attendance_recorded", actor: actor.id, channel: "console_admin",
      detail: { sessionId, marked, failedSeatIds },
    });
    return { ok: true as const, marked, failedSeatIds };
  });
}

export async function adminRecordCompletions(
  actor: SessionUser,
  orgId: string,
  sessionId: string,
  items: { seatId: string; contentRef?: string | null }[],
): Promise<AdminResult<{ recorded: number; alreadyRecorded: number; failedSeatIds: string[] }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const session = snap.sessions.find((s) => s.id === sessionId && s.orgId === orgId);
    if (!session) return fail(404, "Unknown session for this organization.");
    if (session.status !== "open") return fail(409, "That session is closed; its record stands as recorded.");
    let recorded = 0;
    let alreadyRecorded = 0;
    const failedSeatIds: string[] = [];
    for (const item of items ?? []) {
      const onRoster = snap.sessionAttendance.some((a) => a.sessionId === sessionId && a.seatId === item.seatId);
      if (!onRoster) {
        failedSeatIds.push(item.seatId);
        continue;
      }
      if (snap.sessionCompletions.some((c) => c.sessionId === sessionId && c.seatId === item.seatId)) {
        alreadyRecorded++;
        continue;
      }
      snap.sessionCompletions.push({
        id: newBureauId("cmp"),
        sessionId,
        orgId,
        seatId: item.seatId,
        contentRef: item.contentRef?.trim() ? item.contentRef.trim() : session.contentRef,
        recordedBy: actor.id,
        recordedAt: nowIso(),
        createdAt: nowIso(),
      });
      recorded++;
    }
    pushRosterEvent(snap, {
      orgId, seatId: null, eventType: "session_completion_recorded", actor: actor.id, channel: "console_admin",
      detail: { sessionId, recorded, alreadyRecorded, failedSeatIds },
    });
    return { ok: true as const, recorded, alreadyRecorded, failedSeatIds };
  });
}

export async function adminCloseSession(
  actor: SessionUser,
  orgId: string,
  sessionId: string,
): Promise<AdminResult<{ sessionId: string; completeness: BureauSessionCompleteness }>> {
  return mutate(async (snap) => {
    if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
    const session = snap.sessions.find((s) => s.id === sessionId && s.orgId === orgId);
    if (!session) return fail(404, "Unknown session for this organization.");
    if (session.status !== "open") return fail(409, "That session is already closed.");
    const completeness = sessionCompleteness({
      session,
      attendance: snap.sessionAttendance,
      completions: snap.sessionCompletions,
    });
    if (!completeness.closable) {
      return fail(
        409,
        `Session record incomplete: ${completeness.unmarkedSeatIds.length} attendance mark(s) outstanding — a session closes with a complete record or not at all.`,
      );
    }
    session.status = "closed";
    session.closedBy = actor.id;
    session.closedAt = nowIso();
    pushRosterEvent(snap, {
      orgId, seatId: null, eventType: "session_closed", actor: actor.id, channel: "console_admin",
      detail: {
        sessionId,
        rosterCount: completeness.rosterCount,
        presentCount: completeness.presentCount,
        absentCount: completeness.absentCount,
        completionCount: completeness.completionCount,
        presentWithoutCompletion: completeness.presentWithoutCompletion,
        completionWithoutPresence: completeness.completionWithoutPresence,
      },
    });
    return { ok: true as const, sessionId, completeness };
  });
}

/** The named session record — TO/Desk only. The chief's session
 *  read is readSessionCounts below: no named row rises above the
 *  owning TO (S0-3), and a session record is named by construction. */
export async function readSessionRecord(
  actor: SessionUser,
  orgId: string,
  sessionId: string,
): Promise<
  AdminResult<{
    session: BureauDrillSession;
    attendance: { seatId: string; memberName: string | null; present: boolean | null; recordedAt: string | null }[];
    completions: { seatId: string; contentRef: string; recordedAt: string }[];
    completeness: BureauSessionCompleteness;
  }>
> {
  const snap = await loadBureauSnapshot();
  if (!orgAdminGrant(snap, actor, orgId)) return fail(403, "No org-admin grant for this organization.");
  const session = snap.sessions.find((s) => s.id === sessionId && s.orgId === orgId);
  if (!session) return fail(404, "Unknown session for this organization.");
  const seatById = new Map(snap.seats.map((s) => [s.id, s]));
  const attendance = snap.sessionAttendance
    .filter((a) => a.sessionId === sessionId)
    .sort((a, b) => (seatById.get(a.seatId)?.seatNo ?? 0) - (seatById.get(b.seatId)?.seatNo ?? 0))
    .map((a) => ({
      seatId: a.seatId,
      memberName: seatById.get(a.seatId)?.memberName ?? null,
      present: a.present,
      recordedAt: a.recordedAt,
    }));
  const completions = snap.sessionCompletions
    .filter((c) => c.sessionId === sessionId)
    .map((c) => ({ seatId: c.seatId, contentRef: c.contentRef, recordedAt: c.recordedAt }));
  const completeness = sessionCompleteness({
    session,
    attendance: snap.sessionAttendance,
    completions: snap.sessionCompletions,
  });
  return { ok: true, session, attendance, completions, completeness };
}

export async function readSessionCounts(
  actor: SessionUser,
  orgId: string,
  sessionId: string,
): Promise<
  AdminResult<{
    sessionId: string;
    status: BureauDrillSession["status"];
    scheduledFor: string;
    counts: { roster: number; present: number; absent: number; unmarked: number; completions: number };
  }>
> {
  const snap = await loadBureauSnapshot();
  const grant = activeOfficerGrant(snap, actor.id, orgId);
  if (!grant) return fail(403, "No active officer grant for this organization.");
  if (grant.role === "class_pass_instructor") {
    return fail(403, "The instructor role reads the activation list only.");
  }
  const session = snap.sessions.find((s) => s.id === sessionId && s.orgId === orgId);
  if (!session) return fail(404, "Unknown session for this organization.");
  const c = sessionCompleteness({
    session,
    attendance: snap.sessionAttendance,
    completions: snap.sessionCompletions,
  });
  return {
    ok: true,
    sessionId,
    status: session.status,
    scheduledFor: session.scheduledFor,
    counts: {
      roster: c.rosterCount,
      present: c.presentCount,
      absent: c.absentCount,
      unmarked: c.unmarkedSeatIds.length,
      completions: c.completionCount,
    },
  };
}

/* ══ Stage 4 — rendered-surface read faces (Oct 27, 2026) ═══════════
 *
 * The faces behind app/bureau/*. Every read below composes the
 * existing seam functions — the dashboard IS seamCohortRead per
 * grant (threshold gate, consent join, pause check, suppression
 * logging all run inside it, per read, exactly as the seam route
 * drives it); the mirror IS seamMemberMirror per seat plus the
 * A-N8 visibility decision; the content overview IS
 * readContentProjection with the real catalog wired in. A surface
 * rendering from these faces can no more widen a projection than
 * the seam route can.
 */

export interface OfficerDashboardEntry {
  orgId: string;
  orgName: string;
  role: OfficerRole;
  read: BureauCohortRead;
  /** C-III-4 assignment state: the cohort's formation per order
   *  (structure + lifecycle counts — the formation read carries no
   *  member facts). */
  formations: BureauCohortFormation[];
}

/** Every org the user holds an active officer grant for, read
 *  through the seam. Rows arrive in D4 dashboard order (actionable
 *  first) — the ordering is applied here so every consumer of the
 *  dashboard read renders the same order. */
export async function officerDashboardReads(
  user: SessionUser,
  period: BureauPeriod,
  comparisonPeriod: BureauPeriod | null,
): Promise<OfficerDashboardEntry[]> {
  const snapshot = await loadBureauSnapshot();
  const grants = snapshot.officerGrants.filter(
    (g) => g.officerUserId === user.id && g.status === "active",
  );
  const entries: OfficerDashboardEntry[] = [];
  for (const grant of grants) {
    const org = snapshot.orgs.find((o) => o.id === grant.orgId);
    if (!org) continue;
    const result = await seamCohortRead(user, grant.orgId, period, comparisonPeriod);
    if (!result.ok) continue;
    const read = result.read.rows
      ? { ...result.read, rows: orderDashboardRows(result.read.rows) }
      : result.read;
    const formations = snapshot.orders
      .filter((o) => o.orgId === grant.orgId)
      .map((o) => readCohortFormation(snapshot, o.orderRef))
      .filter((f): f is BureauCohortFormation => f !== null && f.orgId === grant.orgId);
    entries.push({ orgId: grant.orgId, orgName: org.name, role: grant.role, read, formations });
  }
  return entries.sort((a, b) => a.orgName.localeCompare(b.orgName));
}

export interface TrainingOfficerGrantEntry {
  orgId: string;
  orgName: string;
  role: OfficerRole;
}

export interface TrainingOfficerAccess {
  /** The user's active officer grants, expiry-checked through
   *  activeOfficerGrant — the department path into the tab. */
  grants: TrainingOfficerGrantEntry[];
  /** The individual path: PLUS / Membership carry (ERIC'S
   *  RE-GATE, Dec 22, 2026) — an active PLUS term or the fold's
   *  Membership opens the tab individually, read through
   *  lib/entitlements.ts hasBureauClassCarry. (Before the re-gate
   *  this read the retired $199 Training Division membership SKU
   *  and PLUS alone never set it; the SKU is cleared from the
   *  catalog and the gate now reads the PLUS-carrying
   *  composition.) It never implies the department surfaces —
   *  Plan & Run and Records read the officer grants, not this
   *  field. The field keeps its name: its consumers read it as
   *  "the individual path stands". */
  membership: boolean;
  /** The Size-Up Studio TO Configurator's grandfather carry
   *  (Placement Batch 1, Oct 28, 2026 — seat ruling Q-A1): true when
   *  the account holds one of the pre-move entitlement classes that
   *  opened the Configurator in its Lab home (PLUS term · Firefighter
   *  I Exam System ownership — the positive enumeration lives at
   *  hasStudioConfiguratorGrandfather in lib/entitlements.ts). It
   *  opens the Configurator's new home inside this tab and nothing
   *  else: it is not a tab grant, carries no section of the tab
   *  face, and creates no access class — it only carries. */
  studioGrandfather: boolean;
  /** Field Mode's section carry (Placement Batch FM, Oct 28, 2026 —
   *  seat ruling Q-A2): true exactly when the account holds an
   *  ACTIVE entitlement row on the field-mode slug — the positive
   *  enumeration lives at hasFieldModeSectionCarry in
   *  lib/entitlements.ts, as a named read of canFieldMode. It opens
   *  the Field Mode section inside this tab and nothing else: it is
   *  not a tab grant, carries no other section of the tab face, and
   *  creates no access class — it only carries the access Field
   *  Mode holders already held into the section that is now Field
   *  Mode's home. */
  fieldModeCarry: boolean;
}

/** The Training Division tab's access picture (Slice 0, Oct 28,
 *  2026; the tab renamed Training Division the same day): the officer
 *  grants the user holds across every org (the membership check
 *  itself — activeOfficerGrant over a fresh snapshot, per request,
 *  never a session claim) plus the membership predicate (the legacy
 *  training-officer-addon seam, retired by the Commerce Wiring
 *  Batch in favor of the membership SKU's own slug) over the
 *  caller's entitlements. Grants arrive in org-name order so every
 *  consumer renders the same order. */
export async function trainingOfficerAccess(
  user: SessionUser,
  entitlements: Entitlement[],
): Promise<TrainingOfficerAccess> {
  const snapshot = await loadBureauSnapshot();
  const grants: TrainingOfficerGrantEntry[] = [];
  for (const org of snapshot.orgs) {
    const grant = activeOfficerGrant(snapshot, user.id, org.id);
    if (grant) grants.push({ orgId: org.id, orgName: org.name, role: grant.role });
  }
  grants.sort((a, b) => a.orgName.localeCompare(b.orgName));
  return {
    grants,
    membership: hasBureauClassCarry(entitlements),
    studioGrandfather: hasStudioConfiguratorGrandfather(entitlements),
    fieldModeCarry: hasFieldModeSectionCarry(entitlements),
  };
}

export interface OfficerRosterSeat {
  orgId: string;
  orgName: string;
  seatId: string;
  seatNo: number;
  orderRef: string;
  /** The order's payment state, stated plainly for the form: a seat
   *  on an uncleared order can be associated now, but its invite
   *  cannot activate (acceptInvite refuses) until the order clears —
   *  the form says so beside the seat rather than hiding it. */
  paymentStatus: BureauOrder["paymentStatus"];
  productDetail: string;
}

/** The Seats & Students roster door's read (Commerce Wiring Batch,
 *  Oct 28, 2026): the UNASSIGNED seats across every org where the
 *  caller holds org-admin authority (orgAdminGrant — an active
 *  training_officer or desk_admin grant, S0-3 §3.4), each labeled
 *  with its order's payment state. This is the frame's add form's
 *  seat source: the officer picks a seat, names the student by
 *  email + title, and the write goes through the standing admin
 *  actions (adminAssignSeat + adminSendInvite via
 *  POST /api/bureau/admin) — the association machinery itself is
 *  untouched, and authority is re-verified inside those actions per
 *  request, so this read can never leak a seat the caller cannot
 *  act on: it applies the same orgAdminGrant test the writes do. */
export async function officerRosterSeats(user: SessionUser): Promise<OfficerRosterSeat[]> {
  const snapshot = await loadBureauSnapshot();
  const out: OfficerRosterSeat[] = [];
  for (const org of snapshot.orgs) {
    if (!orgAdminGrant(snapshot, user, org.id)) continue;
    const orders = new Map(snapshot.orders.filter((o) => o.orgId === org.id).map((o) => [o.orderRef, o]));
    for (const seat of snapshot.seats) {
      if (seat.orgId !== org.id || seat.status !== "unassigned") continue;
      const order = orders.get(seat.orderRef);
      if (!order) continue;
      out.push({
        orgId: org.id,
        orgName: org.name,
        seatId: seat.id,
        seatNo: seat.seatNo,
        orderRef: seat.orderRef,
        paymentStatus: order.paymentStatus,
        productDetail: order.productDetail,
      });
    }
  }
  return out.sort((a, b) => a.orgName.localeCompare(b.orgName) || a.seatNo - b.seatNo);
}

export interface MemberMirrorEntry {
  orgId: string;
  orgName: string;
  seat: BureauSeat;
  /** The member's own six-field row — the SAME projection the
   *  officer read returns for this seat (null only if the seat's
   *  identity does not resolve to this member, which the seat
   *  filter already excludes; kept nullable for the seam's own
   *  refusal shape). */
  row: BureauNamedRow | null;
  /** A-N8: what the member's officers can see of them, stated. */
  visibility: MirrorVisibility;
}

/** The member's mirror overview: every seat the member occupies,
 *  its mirror row, and its officer-visibility state. */
export async function memberMirrorOverview(
  user: SessionUser,
  period: BureauPeriod,
): Promise<MemberMirrorEntry[]> {
  const snapshot = await loadBureauSnapshot();
  const seats = snapshot.seats.filter((s) => s.memberUserId === user.id);
  const entries: MemberMirrorEntry[] = [];
  for (const seat of seats) {
    const org = snapshot.orgs.find((o) => o.id === seat.orgId);
    if (!org) continue;
    const mirror = await seamMemberMirror(user, seat.id, period);
    const visibility = mirrorVisibility({
      seat,
      consents: snapshot.consents.filter((c) => c.orgId === seat.orgId),
      org,
    });
    entries.push({
      orgId: seat.orgId,
      orgName: org.name,
      seat,
      row: mirror.ok ? mirror.row : null,
      visibility,
    });
  }
  return entries.sort((a, b) => a.orgName.localeCompare(b.orgName));
}

export interface MemberContentEntry {
  orgId: string;
  orgName: string;
  /** True when the actor reached the projection through an officer
   *  grant (TO/Desk preview) rather than their own activated seat —
   *  the withheld-counts explanation is officer-facing (the
   *  projection's own discipline), so the surface renders it only
   *  on this path. */
  viaOfficer: boolean;
  projection: BureauContentProjection;
}

/** The member content overview (A3-N2's rendered surface): every
 *  org the actor belongs to as an activated member — or previews
 *  as a TO/Desk officer — projected over the REAL Desk catalog. */
export async function memberContentOverview(
  user: SessionUser,
): Promise<MemberContentEntry[]> {
  const snapshot = await loadBureauSnapshot();
  const items = deskContentItems();
  const orgIds = new Set<string>();
  for (const seat of snapshot.seats) {
    if (seat.memberUserId === user.id && seat.status === "activated") orgIds.add(seat.orgId);
  }
  const officerOrgIds = new Set<string>();
  for (const g of snapshot.officerGrants) {
    if (
      g.officerUserId === user.id &&
      g.status === "active" &&
      (g.role === "training_officer" || g.role === "desk_admin")
    ) {
      officerOrgIds.add(g.orgId);
      orgIds.add(g.orgId);
    }
  }
  const entries: MemberContentEntry[] = [];
  for (const orgId of [...orgIds].sort()) {
    const result = await readContentProjection(user, orgId, items);
    if (!result.ok) continue;
    const org = snapshot.orgs.find((o) => o.id === orgId);
    entries.push({
      orgId,
      orgName: org?.name ?? orgId,
      viaOfficer: officerOrgIds.has(orgId),
      projection: result.projection,
    });
  }
  return entries;
}

export interface OfficerSessionEntry {
  session: BureauDrillSession;
  counts: { roster: number; present: number; absent: number; unmarked: number; completions: number };
  /** The named record — present only for org-admin roles (TO /
   *  desk_admin) via readSessionRecord; the chief's session state
   *  is counts (S0-3: no named row rises above the owning TO). */
  record: {
    attendance: { seatId: string; memberName: string | null; present: boolean | null; recordedAt: string | null }[];
    completions: { seatId: string; contentRef: string; recordedAt: string }[];
    closable: boolean;
  } | null;
}

export interface OfficerSessionsEntry {
  orgId: string;
  orgName: string;
  role: OfficerRole;
  sessions: OfficerSessionEntry[];
}

/** C-III-4's session-state limb + C-III-3's capture surfaces: every
 *  org the user officers (instructor excluded — the activation list
 *  is that role's only read), its sessions with their state. */
export async function officerSessionsOverview(
  user: SessionUser,
): Promise<OfficerSessionsEntry[]> {
  const snapshot = await loadBureauSnapshot();
  const grants = snapshot.officerGrants.filter(
    (g) => g.officerUserId === user.id && g.status === "active" && g.role !== "class_pass_instructor",
  );
  const entries: OfficerSessionsEntry[] = [];
  for (const grant of grants) {
    const org = snapshot.orgs.find((o) => o.id === grant.orgId);
    if (!org) continue;
    const sessions: OfficerSessionEntry[] = [];
    const orgSessions = snapshot.sessions
      .filter((s) => s.orgId === grant.orgId)
      .sort((a, b) => (a.scheduledFor < b.scheduledFor ? 1 : -1));
    for (const session of orgSessions) {
      const counts = await readSessionCounts(user, grant.orgId, session.id);
      if (!counts.ok) continue;
      let record: OfficerSessionEntry["record"] = null;
      if (grant.role === "training_officer" || grant.role === "desk_admin") {
        const rec = await readSessionRecord(user, grant.orgId, session.id);
        if (rec.ok) {
          record = {
            attendance: rec.attendance,
            completions: rec.completions,
            closable: rec.completeness.closable,
          };
        }
      }
      sessions.push({
        session,
        counts: counts.counts,
        record,
      });
    }
    entries.push({ orgId: grant.orgId, orgName: org.name, role: grant.role, sessions });
  }
  return entries.sort((a, b) => a.orgName.localeCompare(b.orgName));
}

export interface OfficerOrgCrewsEntry {
  orgId: string;
  crews: { id: string; name: string; stationId: string | null }[];
  stations: { id: string; name: string }[];
}

/** The Plan & Run face's crew vocabulary (Slice 3): the stations
 *  and crews of each org where the caller holds an org-admin grant
 *  (training_officer / desk_admin — the same authority the session
 *  acts check), read off the same snapshot officerSessionsOverview
 *  reads. Structure only — ids and the department's own names; no
 *  member data of any kind. It exists so the tab's plan form can
 *  scope a session's roster by crew through the machinery's own
 *  groupSpec (C-III-2), the way the console's formation reads do. */
export async function officerOrgCrews(user: SessionUser): Promise<OfficerOrgCrewsEntry[]> {
  const snapshot = await loadBureauSnapshot();
  const orgIds = new Set(
    snapshot.officerGrants
      .filter(
        (g) =>
          g.officerUserId === user.id &&
          g.status === "active" &&
          (g.role === "training_officer" || g.role === "desk_admin"),
      )
      .map((g) => g.orgId),
  );
  return [...orgIds].sort().map((orgId) => ({
    orgId,
    crews: snapshot.crews
      .filter((c) => c.orgId === orgId)
      .map((c) => ({ id: c.id, name: c.name, stationId: c.stationId })),
    stations: snapshot.stations
      .filter((s) => s.orgId === orgId)
      .map((s) => ({ id: s.id, name: s.name })),
  }));
}
