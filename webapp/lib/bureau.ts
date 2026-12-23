import { PRODUCTS, productBySlug } from "./products";
import { readinessForCert, type VerdictState } from "./readiness.server";
import type {
  AttemptEntitlementSource,
  AttemptRecord,
  AttemptTag,
  CertSlug,
  Entitlement,
  GradeMode,
} from "./types";

/**
 * Bureau Console — Stage 1 (Oct 26, 2026): the PURE seam logic.
 *
 * Everything in this module is data-in / data-out: the attempt-tagging
 * firewall resolution (Stage 0 S0-1 F-1), the consent-joined six-field
 * named-row projection (Scope of Record §§3.1/4.1 — the SIGNED list,
 * fieldlist_v1), the §6.1 threshold gate, the suppression log shape,
 * and the benchmarking silence rule (§6.4). lib/bureau.server.ts owns
 * storage (Supabase + dev-file faces) and the officer/mirror reads that
 * call these functions; app/api/bureau/seam is the one membership-
 * verified route over them. No officer UI and no reporting surfaces
 * live here — Stages 2/4/5 own those.
 *
 * The eight fieldlist_v2 STOPs (Scope/build-plan STOP-1/2/3, S0-5
 * STOP-3a–3e) stood 0-of-8 when Stage 1 closed; on Oct 27, 2026 the
 * seat signed ALL EIGHT (R-4 STOP-1 · R-5 STOP-2 · R-6 STOP-3a–3e),
 * every item riding ONE new version, fieldlist_v3 (see the version
 * record below). The named-row fields remain the signed six at
 * every version; the v3 data are separate consented data with
 * their own gates, never named-row fields.
 *
 * D-9: NO credit fields of any kind exist here (credit = NO PROMISE).
 *
 * Stage 2 (Oct 27, 2026) extends this module with the seat/roster
 * administration pure logic: the S0-2 roster-import validation, the
 * ledger §F reconciliation, the org-profile / amendment data shapes
 * (Cure Program C-II-3 / C-II-2's design home), and the fieldlist_v3
 * version record (R-4 / STOP-1, below). The Stage 2 server faces and
 * the invite/acceptance mechanics live in lib/bureau.server.ts
 * behind app/api/bureau/admin — the seam route above stays the one
 * READ route; admin is the one WRITE route. No rendered surface is
 * added by Stage 2 (the console's first rendered surface is Stage 4).
 *
 * Stage 3 (Oct 27, 2026) extends this module with cohort assignment:
 * group evaluation (C-III-2), cohort formation, the Class Pass
 * variant, C-II-2 document ingestion + the content-slotting
 * projection (projectMemberContent — machinery, rendered nowhere),
 * and C-III-3 session machinery (sessionCompleteness below).
 *
 * Stage 4 (Oct 27, 2026) adds the RENDERING machinery at the bottom
 * of this module: the D4 dashboard row ordering (actionable rows
 * first), the member mirror's officer-visibility state (Stage 1
 * panel condition A-N8 — discharged here as a pure function the
 * mirror surface renders), and the real Desk catalog wired as
 * content-projection descriptors (deskContentItems — Stage 3's
 * NOT-TESTED-4 wiring). Stage 4 renders the SIGNED SIX fields only,
 * at FIELD_LIST_VERSION (fieldlist_v2): the F-1 flip to v3 is a
 * Stage 6 re-consent event, never a constant edit, and no v3 datum
 * is rendered here. The records limbs (C-I-2 ledger · C-I-3
 * credentials · C-I-5 signoff capture) are NOT in this stage's
 * shapes: they stand gated in full on the C-I-1 records data-model
 * design pass, which is unfiled (Stage 3 Audit A3-N4 — C-I-1
 * inherits Stage 3's keyed completion rows as an input constraint;
 * Stage 3/4 machinery is not C-I-1 progress).
 */

/* ── field list (consent-as-data, Scope §3.1) ─────────────────────── */

/** The CURRENT field-list version. Version record:
 *  · fieldlist_v1 — the six fields as signed Oct 21, 2026 (field 5 =
 *    the member's own all-runs Desk Check standing). v1 stands as
 *    the historical signed version: its records and its evidence
 *    are untouched by the succession below.
 *  · fieldlist_v2 — Eric's tap, Oct 26, 2026 (seat ruling carried
 *    into Cure Round 2): field 5 is SEAT-SCOPED — the Desk Check
 *    verdict derives from this seat's seat-tagged runs only, the
 *    same set fields 3/4/6 use. The other five fields are unchanged.
 *    Settlement C1 (Eric's tap, Oct 26, 2026): this ruling is an
 *    answered scope clarification ADJACENT to the eight fieldlist_v2
 *    STOPs — it scoped which runs source the existing field 5 — NOT
 *    a STOP closure; the eight STOPs stand 0-of-8 answered, all open
 *    at the seat (Side B governs — Stage 1 Audit Record §4 census).
 *  · fieldlist_v3 — Eric's tap, Oct 27, 2026 (Ruling R-4 /
 *    STOP-1 SIGNED): the per-candidate TEST DATE becomes a
 *    consented field, in this new version only. v3 is ADDITIVE of
 *    record: the six v2 fields stand unchanged in substance, and
 *    the seventh key (exam_test_date) exists ONLY for members
 *    whose consent record carries v3. Records under v1/v2 stand
 *    exactly as written and are never silently upgraded. The test
 *    date's consumer is the Stage 6 step 3 calendar leg (C-III-5)
 *    — no calendar, countdown-for-others, or drift surface is
 *    built at Stage 2; what Stage 2 lays is the version-carrying
 *    shape (FIELD_LISTS + the gate in §"fieldlist_v3" below). With
 *    STOP-1 signed, the STOP census reads 1-of-8 answered; STOP-2,
 *    STOP-3, and STOP-3a–3e remain open and undesigned-around.
 *  · R-5 / STOP-2 — Eric's tap, Oct 27, 2026 (SIGNED, later the
 *    same day): AGGREGATE cohort completion of advanced modules
 *    is a consented datum riding THIS SAME version — one version
 *    carries both new data; no second version is minted. The
 *    datum lives at COHORT grain only: this ruling creates NO
 *    per-member module-completion record, and no shape in this
 *    module may grow one. Prior-version members contribute
 *    neither new datum at any grain. Stage 2 lays only the
 *    aggregate's record shape + its consent gate (below); the
 *    computation's source facts belong to C-II-4's reporting
 *    face and Stage 5's renewal packet — neither is Stage 2's.
 *    STOP census now reads 2-of-8 answered (STOP-1 · STOP-2);
 *    STOP-3 and STOP-3a–3e remain open and undesigned-around.
 *  · R-6 / STOP-3a — Eric's tap, Oct 27, 2026 (SIGNED, same day):
 *    PER-PLAN IDENTITY renders as member progress, riding THIS
 *    SAME version (STOP-1 + STOP-2 + 3a on ONE version). The
 *    member record carries plan identity AS DATA (BureauSeat.plan
 *    Label, below) so an officer's read CAN frame fields 3/5/6
 *    by the plan the member is on; the rendering is Stage 4's.
 *    NOT R-3's layer: this is a fact about the member (a framing
 *    key), not assignment machinery — no assignment object, no
 *    assign action, no template exists or is pre-built here, and
 *    no Stage 2 write path sets the field; it is written by
 *    whatever owns plans when that layer is charged. Prior-
 *    version members carry no plan-framed rendering basis.
 *    STOP census now reads 3-of-8 answered (STOP-1 · STOP-2 ·
 *    STOP-3a); STOP-3's umbrella and STOP-3b–3e remain open and
 *    undesigned-around (no completion %, no per-plan timestamps,
 *    no per-section detail, no drift alerts anywhere below).
 *  · R-6 / STOP-3b — Eric's tap, Oct 27, 2026 (SIGNED, same day):
 *    PER-PLAN COMPLETION STATE RENDERS, riding v3. The shapes
 *    below carry a per-plan completion state/percentage for v3
 *    members ONLY (BureauPlanCompletion + its gate); computation
 *    and rendering are Stage 4's. This percentage is per-PLAN
 *    completion in the officer read — a different datum from
 *    field 5's Desk Check standing (a verdict in words), and the
 *    shapes keep them unblurred. Prior-version members: no
 *    completion state exists, and no shape derives one by default.
 *  · R-6 / STOP-3c — Eric's tap, Oct 27, 2026 (SIGNED, SCOPED):
 *    completion TIMESTAMPS on ASSIGNED WORK + due-window adherence
 *    as a STATE (met / missed), riding v3 (BureauAssignment
 *    Completion + its gate). EXPRESS NEGATIVE: no open-ended
 *    activity feed is authorized — a member's general activity
 *    patterns are NOT a consented datum; no timeline/activity-
 *    stream shape exists below, and none may be built by
 *    accumulation from the assignment-scoped records. Session
 *    completions in the Gap (i) ledger are untouched by this.
 *  · R-6 / STOP-3d — Eric's tap, Oct 27, 2026 (SIGNED): PER-
 *    SECTION / PER-ITEM COMPLETION DETAIL (done / not done),
 *    riding v3 (BureauSectionCompletion + its gate). SHAPE
 *    CONSTRAINT: a member's ANSWER CONTENT is not a datum under
 *    any ruling — the completion shape carries refs + state ONLY
 *    and is structurally incapable of carrying response payloads
 *    (no answer text, no chosen options, no free-response field).
 *  · R-6 / STOP-3e — Eric's tap, Oct 27, 2026 (SIGNED): PER-PLAN
 *    DRIFT ALERTS BUILD, riding v3. With 3e the STOP-3 umbrella
 *    closes: STOP CENSUS 8-OF-8 ANSWERED, R-6 COMPLETE. Stage 2
 *    lays only the DATA BASIS (plan identity + completion state
 *    + the consented test date are jointly sufficient to compute
 *    drift without redesign — see driftBasisFor below); the
 *    alerting surface is Stage 6 step 3 with the calendar leg.
 *  · R-7 / Bureau D-3 — Eric's tap, Oct 27, 2026 (SIGNED): the
 *    D2 cohort thresholds are adopted into the reporting spec
 *    (n<5 counts-only · domain reads absent below n>=10 · cells
 *    <3 suppressed · churn<3 nulled · pause halts named reporting
 *    · exports byte-match screen · suppression log counts-only —
 *    all already the Stage 1 seam's discipline). BINDING HERE as
 *    a design constraint: no shape in this module pre-computes or
 *    caches a cohort aggregate outside that discipline; cohort
 *    facts stay derivable from member records at read time. The
 *    R-5 aggregate shape above is a STATEMENT type only — Stage 2
 *    creates NO table and NO stored instance for it (migration
 *    0047 carries none); any later computation of it runs at
 *    read time under the thresholds.
 *  · R-8 / C-II-5 — Eric's tap, Oct 27, 2026 (SIGNED): the
 *    refresh cadence is ruled, with its promise attaching at the
 *    Advanced layer's first release. BINDING HERE in one line: no
 *    Stage 2 shape, field, or comment pre-promises the cadence,
 *    and no obligation clock runs while Wave 1 stands behind the
 *    D-7 paid gate. (The cure sheet R-1…R-8 is now COMPLETE.)
 *  Per Scope §3.1/§3.3, named reporting under a version begins for a
 *  member only when their consent record carries that version: the
 *  consent join keys on THIS constant, records keep the version
 *  they were written under, and new records are written at the
 *  current version. (D-7's v1-confirmation residue is overtaken by
 *  the v2 ruling itself — the same authority that signed v1.)
 *  FIELD_LIST_VERSION stays "fieldlist_v2" at Stage 2: R-4 orders
 *  the version-carrying shape laid, not the acceptance version
 *  flipped — new console acceptances write v2 explicitly, and the
 *  first v3 acceptance rides the re-consent mechanics when the
 *  seat charges the calendar leg. */
export const FIELD_LIST_VERSION = "fieldlist_v2";

/** Every signed field-list version and its keys, as DATA — the
 *  registry the versioning stands on. v3's seventh key is the
 *  R-4/STOP-1 test date; it is NOT part of the six-field named-row
 *  projection (BureauNamedRow carries the six at every version —
 *  the test date is a separate consented datum with its own gate,
 *  shaped below). */
export const FIELD_LISTS: Record<string, readonly string[]> = {
  fieldlist_v1: [
    "member_name_and_title",
    "activation_status_and_date",
    "measured_runs_in_period",
    "last_active_date",
    "desk_check_standing",
    "weakest_domain",
  ],
  fieldlist_v2: [
    "member_name_and_title",
    "activation_status_and_date",
    "measured_runs_in_period",
    "last_active_date",
    "desk_check_standing",
    "weakest_domain",
  ],
  fieldlist_v3: [
    "member_name_and_title",
    "activation_status_and_date",
    "measured_runs_in_period",
    "last_active_date",
    "desk_check_standing",
    "weakest_domain",
    "exam_test_date",
    "aggregate_module_completion",
    "plan_identity",
    "plan_completion_state",
    "assignment_completion",
    "section_item_completion",
    "plan_drift_alerts",
  ],
};

/** The R-4 gate, as a pure shape: a member's test date is visible
 *  to an officer ONLY when the member's ACTIVE consent record
 *  carries fieldlist_v3. Under any other version — or no active
 *  record — the datum does not exist to the read (null), whatever
 *  the member's own surfaces hold. The member's own countdown is
 *  the member's data and is not Bureau scope; this gate governs
 *  only officer visibility, for the Stage 6 calendar leg to
 *  consume. No consumer is built at Stage 2. */
export function officerVisibleTestDate(input: {
  consent: BureauConsentRecord | null;
  /** The member's test date as the member declared it (their own
   *  record), YYYY-MM-DD or null. */
  memberTestDate: string | null;
}): string | null {
  if (!input.consent || input.consent.status !== "active") return null;
  if (input.consent.fieldListVersion !== "fieldlist_v3") return null;
  return input.memberTestDate;
}

/** The R-5 aggregate's RECORD SHAPE (Cure Program §7 STOP-2 row;
 *  the statement C-II-4's reporting face and the Stage 5 renewal
 *  packet may carry). One recorded statement per (org, period,
 *  module): how many of the cohort's FIELD-LIST-V3-CONSENTED
 *  members completed the module, out of how many such members were
 *  eligible. There is deliberately NO member list, NO per-member
 *  flag, and NO source-fact field on this shape — the aggregate is
 *  the datum; the per-member facts that produced it live (if they
 *  ever exist) in the advanced layer's own records, never in the
 *  Bureau consent machinery, and this shape cannot be expanded
 *  into a per-member record without a new ruling. */
export interface BureauModuleCompletionAggregate {
  orgId: string;
  periodStart: string;
  periodEnd: string;
  /** The advanced module's identity in the layer's own naming. */
  module: string;
  /** Members with an ACTIVE fieldlist_v3 consent record in the
   *  period — the ONLY members this datum may be computed over. */
  consentedMembers: number;
  /** Of those, how many completed the module in the period. */
  completedMembers: number;
  recordedAt: string;
}

/** The R-5 consent gate: the set of members an aggregate may be
 *  computed over — active consent at fieldlist_v3, this org, no
 *  one else. Prior-version members are absent from the set, so
 *  neither new v3 datum (test date · module aggregate) exists for
 *  them at any grain. */
export function v3ConsentedMemberIds(consents: BureauConsentRecord[], orgId: string): Set<string> {
  return new Set(
    consents
      .filter(
        (c) => c.orgId === orgId && c.status === "active" && c.fieldListVersion === "fieldlist_v3",
      )
      .map((c) => c.memberUserId),
  );
}

/** Whether a recorded aggregate is LAWFUL under R-5: computed over
 *  at least one v3-consented member (an aggregate over zero
 *  consented members is not a zero — the datum does not exist),
 *  and completed never exceeds consented. */
export function moduleAggregateLawful(a: BureauModuleCompletionAggregate): boolean {
  return a.consentedMembers > 0 && a.completedMembers >= 0 && a.completedMembers <= a.consentedMembers;
}

/** The R-6 gate: the plan-framing key for an officer's read — the
 *  seat's plan identity, returned ONLY when the member's ACTIVE
 *  consent record carries fieldlist_v3. Under any other version
 *  the framing basis does not exist (null), even if the seat
 *  carries a plan label: prior-version records stand as written
 *  and are never silently upgraded into a framed rendering. */
export function planFramingKey(input: {
  consent: BureauConsentRecord | null;
  seat: BureauSeat;
}): string | null {
  if (!input.consent || input.consent.status !== "active") return null;
  if (input.consent.fieldListVersion !== "fieldlist_v3") return null;
  return input.seat.planLabel;
}

/** STOP-3b's data basis (R-6, signed Oct 27, 2026): per-plan
 *  completion as a STATE plus an optional percentage, for one
 *  member on one plan. Type-level basis only at Stage 2 — the
 *  computation (from the member's own plan facts) and the officer
 *  rendering are Stage 4's, and per R-7 nothing here is a stored
 *  or cached aggregate: this is a per-member datum, derived at
 *  read time. Distinct from field 5 by construction: field 5 is
 *  a verdict in words from readiness; this is plan progress. */
export interface BureauPlanCompletion {
  memberUserId: string;
  planLabel: string;
  state: "not_started" | "in_progress" | "complete";
  /** 0–100, or null where the plan carries no percentage basis. */
  percent: number | null;
}

/** The 3b consent gate: a completion state/percentage EXISTS only
 *  where the member's ACTIVE consent record carries fieldlist_v3.
 *  Prior-version members have no completion state at any surface,
 *  and this gate derives none for them by default. */
export function planCompletionFor(input: {
  consent: BureauConsentRecord | null;
  completion: BureauPlanCompletion | null;
}): BureauPlanCompletion | null {
  if (!input.consent || input.consent.status !== "active") return null;
  if (input.consent.fieldListVersion !== "fieldlist_v3") return null;
  return input.completion;
}

/** STOP-3c's data basis (R-6, signed SCOPED Oct 27, 2026): ONE
 *  record per ASSIGNMENT — a completion timestamp and due-window
 *  adherence as a state. This is assignment-scoped by
 *  construction: it is NOT a timeline, NOT an activity stream,
 *  and carries no field a general activity pattern could be
 *  reconstructed from beyond the assignment it names. */
export interface BureauAssignmentCompletion {
  memberUserId: string;
  /** The assignment's own identity, in the assigning layer's
   *  naming (a ref, never member content). */
  assignmentRef: string;
  planLabel: string | null;
  completedAt: string | null;
  dueWindow: "met" | "missed" | "pending" | null;
}

export function assignmentCompletionFor(input: {
  consent: BureauConsentRecord | null;
  completion: BureauAssignmentCompletion | null;
}): BureauAssignmentCompletion | null {
  if (!input.consent || input.consent.status !== "active") return null;
  if (input.consent.fieldListVersion !== "fieldlist_v3") return null;
  return input.completion;
}

/** STOP-3d's data basis (R-6, signed Oct 27, 2026): per-section /
 *  per-item completion STATE — refs and a done flag ONLY. The
 *  shape is structurally incapable of carrying answer content:
 *  there is no text field, no options field, no payload field of
 *  any kind on it, and none may be added without a new ruling. */
export interface BureauSectionCompletion {
  memberUserId: string;
  planLabel: string | null;
  sectionRef: string;
  itemRef: string | null;
  done: boolean;
}

export function sectionCompletionFor(input: {
  consent: BureauConsentRecord | null;
  completion: BureauSectionCompletion | null;
}): BureauSectionCompletion | null {
  if (!input.consent || input.consent.status !== "active") return null;
  if (input.consent.fieldListVersion !== "fieldlist_v3") return null;
  return input.completion;
}

/** STOP-3e's data basis (R-6, signed Oct 27, 2026): drift is
 *  computable from exactly three v3-consented facts — the plan
 *  identity (3a), the plan completion state (3b), and the
 *  consented test date (STOP-1) — measured against "now" by
 *  whichever stage owns the alerting surface (Stage 6 step 3).
 *  This gate assembles the basis for v3 members only; it computes
 *  no drift and fires no alert at Stage 2. */
export function driftBasisFor(input: {
  consent: BureauConsentRecord | null;
  seat: BureauSeat;
  completion: BureauPlanCompletion | null;
  memberTestDate: string | null;
}): { planLabel: string; percent: number | null; testDate: string } | null {
  const planLabel = planFramingKey({ consent: input.consent, seat: input.seat });
  if (!planLabel) return null;
  const completion = planCompletionFor({ consent: input.consent, completion: input.completion });
  if (!completion) return null;
  const testDate = officerVisibleTestDate({ consent: input.consent, memberTestDate: input.memberTestDate });
  if (!testDate) return null;
  return { planLabel, percent: completion.percent, testDate };
}

/** The signed six — the ONLY fields a named row may carry. The six
 *  keys are identical in v1 and v2; v2 changed field 5's derivation
 *  (see the version record above), not the list's membership. */
export const FIELD_LIST_V1 = [
  "member_name_and_title",
  "activation_status_and_date",
  "measured_runs_in_period",
  "last_active_date",
  "desk_check_standing",
  "weakest_domain",
] as const;

export type ConsentInstrument = "bridge_delivery" | "console_acceptance";
export type ConsentStatus = "active" | "left" | "revoked" | "superseded_by_new_version";
export type ConsentEventType =
  | "consent_delivered"
  | "consent_accepted"
  | "consent_version_superseded"
  | "member_left"
  | "seat_revoked"
  | "consent_incident"
  | "rollup_sent"
  | "refund";

export type OfficerRole = "training_officer" | "chief" | "class_pass_instructor" | "desk_admin";
export type OfficerEventType =
  | "officer_granted"
  | "officer_delegated"
  | "officer_role_changed"
  | "officer_revoked"
  | "officer_expired";

export type SeatStatus =
  | "unassigned"
  | "assigned_unactivated"
  | "activated"
  | "revoked"
  | "refunded";

/* ── data model (migration 0042's TypeScript face) ────────────────── */

export interface BureauOrg {
  id: string;
  name: string;
  orgType: "career" | "volunteer" | "combination" | "industrial" | "academy_program" | "other";
  /** Consent-incident pause (Scope §3.5): while set, every named read
   *  for this org degrades to counts-only and the seam logs it. */
  paused: boolean;
  pauseReason: string | null;
  pausedAt: string | null;
  createdAt: string;
}

/** Hierarchy level 2 (D-4, Option 1 confirmed Oct 26, 2026): stations
 *  exist in the schema NOW; surfaces stay single-level in v1. */
export interface BureauStation {
  id: string;
  orgId: string;
  name: string;
  createdAt: string;
}

/** Hierarchy level 3: a crew belongs to one station of one org. */
export interface BureauCrew {
  id: string;
  orgId: string;
  stationId: string;
  name: string;
  createdAt: string;
}

/** One row of the Bridge seat ledger's order block (§A/§B), kept
 *  denormalized-flat at import exactly as the ledger spec'd it. */
export interface BureauOrder {
  orderRef: string;
  orgId: string;
  orderDate: string; // YYYY-MM-DD
  productFamily: "crew_pack" | "guide_crew_quote" | "class_pass" | "quote_pack";
  productDetail: string;
  seatsPurchased: number;
  amountCharged: number; // USD, 2dp — order fact, never a credit field
  paymentPath: "lemonsqueezy_card" | "invoice_check" | "invoice_ach";
  paymentStatus: "reserved_po" | "awaiting_payment" | "cleared" | "refunded_partial" | "refunded_full";
  paymentClearedDate: string | null;
  taxExempt: boolean;
  exemptionCertOnFile: "yes" | "no" | "n/a";
  buyerName: string;
  buyerEmail: string;
  buyerRole: string;
  authorizingOfficerName: string;
  authorizingOfficerRole: string;
  authorizationDate: string | null;
  apContact: string | null;
  createdAt: string;
}

/** One seat (ledger §C fields). The seat is a MEMBER grant object;
 *  officer access is a separate object with a separate lifecycle
 *  (IBS-1 two-grant split — see BureauOfficerGrant). */
export interface BureauSeat {
  id: string;
  orgId: string;
  stationId: string | null;
  crewId: string | null;
  orderRef: string;
  seatNo: number;
  status: SeatStatus;
  memberUserId: string | null;
  memberName: string | null;
  memberEmail: string | null;
  /** The one title this seat covers, as recorded on the roster. */
  title: string | null;
  /** C-III-1 (Cure Program §6, Stage 2): the member's rank and
   *  shift as ASSIGNMENT DIMENSIONS — department-declared roster
   *  facts (the department's own vocabulary; free text by design,
   *  no Desk enumeration), carried on the seat so Stage 3's
   *  assignment can group by them. Roster data, never a reported
   *  field: neither appears in the six-field projection. */
  rank: string | null;
  shift: string | null;
  /** R-6 / STOP-3a (signed Oct 27, 2026): the identity of the
   *  plan this member is on, AS DATA — a framing key under which
   *  an officer's read may present fields 3/5/6 for members whose
   *  consent carries fieldlist_v3 (see planFramingKey below; the
   *  rendering is Stage 4's). This is a fact about the member,
   *  NOT an assignment record: it carries no assigner, no state,
   *  no template — R-3's assignable-plans machinery (officer
   *  assignment acts, the +24 h, accuracy-gated templates) is
   *  post-v1 and unbuilt, and nothing at Stage 2 writes this
   *  field; the layer that owns plans writes it when charged. */
  planLabel: string | null;
  /** The cert the title keys to — the resolution key for tagging. */
  cert: CertSlug | null;
  /** Seat-level source tag (mirrors the order's product family). */
  entitlementSource: "crew_pack" | "guide_crew_quote" | "class_pass" | "quote_pack" | null;
  assignedAt: string | null;
  activationAt: string | null;
  disclosureDeliveredAt: string | null;
  firstAccessAt: string | null;
  revokedAt: string | null;
  revokeReason: string | null;
  createdAt: string;
}

/** One consent record per member-seat (Scope §3.1). Field list is
 *  versioned DATA on the record, never code. */
export interface BureauConsentRecord {
  id: string;
  seatId: string;
  memberUserId: string;
  orgId: string;
  cert: CertSlug;
  fieldListVersion: string;
  instrument: ConsentInstrument;
  /** TO name + org, exactly as shown to the member. */
  toNameShown: string;
  toOrgShown: string;
  deliveredAt: string | null;
  acceptedAt: string | null;
  status: ConsentStatus;
  createdAt: string;
  updatedAt: string;
}

/** Append-only consent event log (Scope §3.1 + ledger §D). */
export interface BureauConsentEvent {
  id: string;
  orgId: string;
  seatId: string | null;
  eventType: ConsentEventType;
  reason: string | null;
  /** For seat_revoked: who asked, by what channel (IBS-1). */
  requestedBy: string | null;
  channel: string | null;
  createdAt: string;
}

/** An OFFICER grant (IBS-1): separate object, separate lifecycle from
 *  any member seat. Revoking either never touches the other. */
export interface BureauOfficerGrant {
  id: string;
  orgId: string;
  officerUserId: string;
  role: OfficerRole;
  status: "active" | "revoked" | "expired";
  grantedBy: string;
  grantedAt: string;
  expiresAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

export interface BureauOfficerEvent {
  id: string;
  orgId: string;
  officerUserId: string;
  eventType: OfficerEventType;
  actor: string;
  detail: string | null;
  createdAt: string;
}

/* ── Stage 2 shapes (migration 0047) ────────────────────────────── */

/** An invite (S0-4): one per seat per send. The token itself is
 *  NEVER stored — only its SHA-256 hash; the raw token exists in
 *  the send act and in the member's email, nowhere else. The
 *  field-list version is PINNED at send: an outstanding invite
 *  renders and accepts under the version it was sent under,
 *  whatever version is current later (S0-4 §4.1). */
export interface BureauInvite {
  id: string;
  orgId: string;
  seatId: string;
  tokenHash: string;
  memberEmail: string;
  fieldListVersion: string;
  /** TO name + org exactly as rendered in the invite (Scope §3.2
   *  step 2) — the acceptance record copies THESE, so the record
   *  states what the member actually saw. */
  toNameShown: string;
  toOrgShown: string;
  status: "sent" | "accepted" | "superseded" | "expired";
  sentAt: string;
  expiresAt: string;
  resentCount: number;
  lastRemindedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** The roster event log (Stage 2): the seat/invite lifecycle as the
 *  org's own action record (governance data — the officers' acts,
 *  not member study data). Append-only, like its Stage 1 siblings. */
export type RosterEventType =
  | "seat_assigned"
  | "seat_reassigned"
  | "seat_moved"
  | "seat_revoked"
  | "member_left"
  | "invite_sent"
  | "invite_resent"
  | "invite_reminder_sent"
  | "invite_rerequested"
  | "invite_wrong_account"
  | "invite_accepted"
  | "seat_activated"
  | "payment_cleared"
  | "import_validated"
  | "import_committed"
  | "import_rows_excluded"
  /* Stage 3 (Oct 27, 2026): cohort formation · Class Pass ·
   * document ingestion · drill-session acts. Every Stage 3 act
   * appends here — the org's own action record, append-only. */
  | "station_created"
  | "crew_created"
  | "seat_placed"
  | "group_assigned"
  | "class_list_validated"
  | "class_list_imported"
  | "class_pass_redeemed"
  | "class_cohort_closed"
  | "documents_validated"
  | "documents_ingested"
  | "documents_rows_excluded"
  | "session_opened"
  | "session_attendance_recorded"
  | "session_completion_recorded"
  | "session_closed";

export interface BureauRosterEvent {
  id: string;
  orgId: string;
  seatId: string | null;
  eventType: RosterEventType;
  /** Who acted: an officer/Desk identity, or the member for
   *  member acts (leave · re-request), or "system" for the
   *  reconciliation runs. */
  actor: string;
  /** The channel where the act arrived (IBS-1 discipline). */
  channel: string | null;
  /** Structured detail (counts, line numbers, hashes) — never
   *  member study data. */
  detail: Record<string, unknown> | null;
  createdAt: string;
}

/** One adopted-code entry on the jurisdiction profile (C-II-3):
 *  a code family as the JURISDICTION names it + the edition the
 *  jurisdiction adopted. Department-stated facts; the Desk asserts
 *  none of it. */
export interface AdoptedCodeEntry {
  /** e.g. "IFC" · "IBC" · "NFPA 1" — the department's naming. */
  family: string;
  /** e.g. "2021" — the adopted edition, as stated. */
  edition: string;
  /** Optional: the department's own note (local amendment cite). */
  note: string | null;
}

/** The jurisdiction / adopted-code profile (Cure Program C-II-3,
 *  Stage 2): the org-level record C-II-2's amendments and the
 *  advanced layer's assignments key against. Data only — no
 *  content selection runs at Stage 2 (no content surface exists
 *  to select for); adoptedEdition below is the keying function
 *  the later stages consume. The department's training matrix is
 *  carried as the department's own structured statement, in the
 *  department's terms — the Desk does not interpret it here. */
export interface BureauOrgProfile {
  orgId: string;
  jurisdictionName: string | null;
  jurisdictionLevel: "municipal" | "county" | "district" | "state" | "federal" | "other" | null;
  adoptedCodes: AdoptedCodeEntry[];
  trainingMatrix: Record<string, unknown> | null;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

/** The keying function (C-II-3's closing test, at data depth):
 *  the edition THIS org adopted for a code family, or null — an
 *  org with no stated edition for the family has no edition to
 *  key against, and a later stage must treat null as "not keyed
 *  for this org", never as a default edition. */
export function adoptedEdition(profile: BureauOrgProfile | null, family: string): string | null {
  if (!profile) return null;
  const hit = profile.adoptedCodes.find(
    (c) => c.family.trim().toLowerCase() === family.trim().toLowerCase(),
  );
  return hit ? hit.edition : null;
}

/** A department-content registration (C-II-2's design home, Stage 2
 *  depth): the org's own SOP/SOG set registered BY REFERENCE and
 *  its local amendments recorded as the department's own text.
 *  Design-depth bars, structural here: the record is org-scoped
 *  on every read (cross-org isolation is a query property, like
 *  the consent join) · amendment text is the DEPARTMENT's data —
 *  it is stored as theirs, attributed to them, and never absorbed
 *  into Desk content · NO evaluation/signoff field exists on this
 *  shape (R-2/Branch B: the signoff record's shape is C-I-1's
 *  design, capture is Stage 4, export Stage 5 — none built here)
 *  · NO plan/assignment field exists (R-3: post-v1, unbuilt). */
export interface BureauAmendment {
  id: string;
  orgId: string;
  kind: "sop_sog_reference" | "local_amendment";
  title: string;
  /** For a reference: where the department's document lives (their
   *  system). For an amendment: the department's own procedure
   *  text, verbatim theirs. */
  body: string;
  /** What the entry speaks to, in the department's terms (a code
   *  family / topic label) — a routing label, not Desk analysis. */
  appliesTo: string | null;
  status: "active" | "retired";
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

/** Suppression log (Scope §6.5): gate names + counts ONLY — never a
 *  suppressed value. Desk-internal; never a department surface. */
export type SuppressionGate =
  | "pause_counts_only"
  | "threshold_n_lt_5"
  | "threshold_n_lt_10_domain_blocked"
  | "churn_lt_3_delta_nulled"
  | "benchmark_lt_10_peers";

export interface BureauSuppressionEntry {
  id: string;
  orgId: string;
  gate: SuppressionGate;
  /** The count the gate acted on (e.g. cohort n, churn, peer count). */
  count: number;
  periodStart: string;
  periodEnd: string;
  createdAt: string;
}

/** The full bureau snapshot the seam reads. Storage faces
 *  (lib/bureau.server.ts) produce this; every function below is pure
 *  over it. */
export interface BureauSnapshot {
  orgs: BureauOrg[];
  stations: BureauStation[];
  crews: BureauCrew[];
  orders: BureauOrder[];
  seats: BureauSeat[];
  consents: BureauConsentRecord[];
  consentEvents: BureauConsentEvent[];
  officerGrants: BureauOfficerGrant[];
  officerEvents: BureauOfficerEvent[];
  suppressionLog: BureauSuppressionEntry[];
  /** Stage 2 (migration 0047): invites · roster events · the org
   *  profile (one row per org, keyed by orgId) · amendments. */
  invites: BureauInvite[];
  rosterEvents: BureauRosterEvent[];
  orgProfiles: BureauOrgProfile[];
  amendments: BureauAmendment[];
  /** Stage 3 (migration 0052): Class Pass entries · drill
   *  sessions · session attendance · session completions. */
  classEntries: BureauClassEntry[];
  sessions: BureauDrillSession[];
  sessionAttendance: BureauSessionAttendance[];
  sessionCompletions: BureauSessionCompletion[];
}

export function emptySnapshot(): BureauSnapshot {
  return {
    orgs: [],
    stations: [],
    crews: [],
    orders: [],
    seats: [],
    consents: [],
    consentEvents: [],
    officerGrants: [],
    officerEvents: [],
    suppressionLog: [],
    invites: [],
    rosterEvents: [],
    orgProfiles: [],
    amendments: [],
    classEntries: [],
    sessions: [],
    sessionAttendance: [],
    sessionCompletions: [],
  };
}

/* ── the tagging firewall (S0-1 F-1) ──────────────────────────────── */

/**
 * Does ONE entitlement row, by its own product, cover a graded run of
 * (mode, cert)? The row-level decomposition of lib/entitlements.ts's
 * boolean predicates — canAccessSystem's clauses per row, canAccessSim
 * for sim/cite. `sample` is never recorded (latent, client-graded) and
 * `simtaste` is covered by NOTHING (a free member surface).
 */
export function rowCoversMode(slug: string, mode: GradeMode, cert: CertSlug): boolean {
  if (mode === "sample" || mode === "simtaste") return false;
  // PLUS-carrying rows, by the predicate's one composition
  // (isPlusCarryingSlug): a PLUS term, or the Membership (kind
  // "membership"). This mirror matches the predicate exactly —
  // the books conform (Dec 22, 2026) cleared the td_membership
  // kind from the predicate, and Eric's re-gate the same day
  // retired its arm here as well.
  const plusCarrying =
    productBySlug(slug)?.kind === "plus_term" ||
    productBySlug(slug)?.kind === "membership";
  if (mode === "sim" || mode === "cite") {
    return slug === "all-access" || plusCarrying;
  }
  // mode === "system"
  if (slug === `${cert}-system` || slug === `${cert}-system-upgrade`) return true;
  // The Gauge Owner Completion opens the system in the predicate
  // (canAccessSystem's gauge-upgrade clause): a completed upgrade
  // tags like the ownership it completes into. The mirror first
  // carried the clause for FF-I alone — the gauge-completion row
  // of record (FF1_SYSTEM_DIRECT_SLUGS names ff1-gauge-upgrade
  // alone) — on the seat's settlement (Nov 1, 2026); the seat's
  // disposition later the same day EXTENDS the clause to every
  // track where the Gauge is sold (GAUGE_TRACKS: ff1 · ff2 · emt ·
  // fi1 · fi2 — CFI carries no Gauge line and no such row), in the
  // predicate's own general construction.
  if (slug === `${cert}-gauge-upgrade`) return true;
  if (slug === `${cert}-exam-room-kit`) return true;
  if (slug === "all-access") return true;
  // The CFI sale fence scopes the predicate's PLUS clause
  // (isSystemMembershipFenced, at canAccessSystem's head: PLUS
  // opens no CFI Exam System pre-flip); this PLUS-carrying clause
  // conforms to it on the seat's settlement (Nov 1, 2026). The
  // sim/cite arm above is canAccessSim's decomposition and carries
  // no fence, exactly as its predicate does not.
  if (cert !== "cfi" && plusCarrying) return true;
  // The bundles' scope mirrors canAccessSystem's: FI-I/FI-II as sold,
  // plus FF-I on Eric's fence-frame widening (Nov 1, 2026), extended to
  // this tagging mirror by his Q-3 ruling the same day.
  if (
    (cert === "fi1" || cert === "fi2" || cert === "ff1") &&
    (slug === "systems-bundle" || slug === "career-track")
  ) {
    return true;
  }
  if (
    cert === "emt" &&
    (slug === "emt-voucher-bundle" ||
      slug === "emt-material-tee-bundle" ||
      slug === "emt-material-crew-bundle" ||
      slug === "emt-full-boat-bundle")
  ) {
    return true;
  }
  return false;
}

function isActiveRow(e: Entitlement, now: Date): boolean {
  const t = now.getTime();
  if (new Date(e.startsAt).getTime() > t) return false;
  if (e.expiresAt && new Date(e.expiresAt).getTime() <= t) return false;
  return true;
}

/** A seat covers a run only in its one title's System mode: crew seats
 *  ARE Exam System grants (reconciliation §F), so a seat row never
 *  covers sim/cite — a PLUS-bought Timed Run is personal even for a
 *  seat holder (F-1 rule 3). */
function seatCoversMode(seat: BureauSeat, mode: GradeMode, cert: CertSlug): boolean {
  return mode === "system" && seat.cert === cert && seat.status === "activated";
}

export interface TagResolutionInput {
  userId: string;
  entitlements: Entitlement[];
  mode: GradeMode;
  cert: CertSlug;
  /** Every seat in the estate (the resolver picks by order ref +
   *  member + title). Storage faces load it; the harness seeds it. */
  seats: BureauSeat[];
  /** The entry-context stamp: set ONLY by an org surface (Stages 4/5).
   *  Today's grade route passes null — unstamped both-cover runs
   *  resolve `ambiguous` by law, never guessed. */
  entryContext: "org" | null;
  now?: Date;
}

/**
 * F-1 resolution — which world paid for this run, decided ONCE at
 * grade time from the winner's own entitlement list:
 *  1. Exactly one covering class → that class. A row is a SEAT row
 *     only when source="admin" AND orderId non-null AND the order ref
 *     resolves to a live (activated) seat for THIS member + title.
 *     Comps (admin, orderId null) are personal-class, never seats.
 *  2. Both classes cover → the entry stamp decides (org → seat);
 *     unstamped → "ambiguous": NOT a named-row source — the run counts
 *     in cohort aggregates only (the Bridge fallback, Scope §4.1).
 *     Over-attribution is the consent harm; never guess seat-ness.
 *  3. A mode the seat doesn't cover resolves personal even when a
 *     personal row and the seat coexist (seatCoversMode).
 *  4. simtaste → "personal"-class by construction (covered by
 *     nothing). Stage 1 seam definition, decided explicitly per S0-1:
 *     simtaste runs are EXCLUDED from field-3 measured runs — field 3
 *     counts seat-tagged runs only, and a taste run can never be
 *     seat-tagged (it is recorded, tagged "personal").
 *  5. Pre-tagging history carries NO tag (null) — aggregate-only
 *     forever, never retro-attributed (handled at read time).
 */
export function resolveAttemptTag(input: TagResolutionInput): AttemptTag {
  const now = input.now ?? new Date();
  const covering = input.entitlements.filter(
    (e) => isActiveRow(e, now) && rowCoversMode(e.productSlug, input.mode, input.cert),
  );

  let seat: BureauSeat | null = null;
  for (const row of covering) {
    if (row.source !== "admin" || !row.orderId) continue;
    const found = input.seats.find(
      (s) =>
        s.orderRef === row.orderId &&
        s.memberUserId === input.userId &&
        seatCoversMode(s, input.mode, input.cert),
    );
    if (found) {
      seat = found;
      break;
    }
  }
  const seatRowIds = new Set(
    seat
      ? covering
          .filter((r) => r.source === "admin" && r.orderId === seat!.orderRef)
          .map((r) => r.id)
      : [],
  );
  const personalCover = covering.some((r) => !seatRowIds.has(r.id));

  if (seat && !personalCover) {
    return { source: "seat", seatId: seat.id, orgId: seat.orgId, orderRef: seat.orderRef };
  }
  if (seat && personalCover) {
    if (input.entryContext === "org") {
      return { source: "seat", seatId: seat.id, orgId: seat.orgId, orderRef: seat.orderRef };
    }
    return { source: "ambiguous", seatId: seat.id, orgId: seat.orgId, orderRef: seat.orderRef };
  }
  return { source: "personal", seatId: null, orgId: null, orderRef: null };
}

/**
 * The diagnostic enrolment tag (S0-1 N-1): diagnostic_sessions is the
 * SECOND measured-run source relation, tagged ONCE at enrolment under
 * the same F-1 rules. The diagnostic is the FI-1 title's instrument,
 * so coverage is judged on (system, fi1) — the seat test is identical:
 * a live FI-1 seat reached through an admin row's order ref.
 */
export function resolveDiagnosticTag(input: {
  userId: string;
  entitlements: Entitlement[];
  seats: BureauSeat[];
  entryContext: "org" | null;
  now?: Date;
}): AttemptTag {
  return resolveAttemptTag({
    userId: input.userId,
    entitlements: input.entitlements,
    mode: "system",
    cert: "fi1",
    seats: input.seats,
    entryContext: input.entryContext,
    now: input.now,
  });
}

/** Source shape shared by attempts and diagnostic sessions at read
 *  time: the tag columns, nothing else. `null` source = pre-tagging
 *  history (aggregate-only forever). */
export interface TaggedRun {
  userId: string;
  cert: CertSlug;
  createdAt: string; // ISO — for diagnostics, the completion stamp
  entitlementSource: AttemptEntitlementSource | null;
  seatId: string | null;
  orgId: string | null;
}

/* ── the six-field named-row projection (Scope §4.1) ──────────────── */

/** EXACTLY the signed six fields. Nothing else may be added to this
 *  shape without a new signed field-list version. */
export interface BureauNamedRow {
  /** Field 1: member name + the title the seat covers. */
  memberName: string;
  title: string;
  /** Field 2: activation status + date. */
  activationStatus: SeatStatus;
  activationDate: string | null;
  /** Field 3: measured runs completed in the period — seat-tagged
   *  scored practice exams + completed diagnostics ONLY. */
  measuredRuns: number;
  /** Field 4: last active date (YYYY-MM-DD) — THIS SEAT's seat-tagged
   *  activity on the title only (Stage 1 cure, Oct 26, 2026). */
  lastActiveDate: string | null;
  /** Field 5: Desk Check standing, in the Tool Roll's own verdict
   *  wording (lib/readiness.server.ts) — under fieldlist_v2 computed
   *  from THIS SEAT's seat-tagged runs only (Cure Round 2). The
   *  member's own account surface (all their runs) is a different
   *  surface and is not this field. */
  deskCheck: VerdictState;
  /** Field 6: weakest domain — only once a measured run supports one. */
  weakestDomain: string | null;
}

export interface BureauPeriod {
  /** ISO instants; containment is [start, end). */
  start: string;
  end: string;
}

function inPeriod(iso: string, period: BureauPeriod): boolean {
  return iso >= period.start && iso < period.end;
}

function dateOf(iso: string): string {
  return iso.slice(0, 10);
}

/**
 * THIS SEAT's seat-tagged activity on the seat's title — the source
 * set the firewall binds fields 3, 4, and 6 to (Scope §4.2 · Build
 * Plan §2.2/§4; Stage 1 cure, Oct 26, 2026) and field 5 under
 * fieldlist_v2 (Cure Round 2, same day): attempts tagged `seat`
 * carrying THIS seat's id on the title, plus diagnostic completions
 * tagged the same way for that title. Personal, ambiguous, untagged,
 * other-cert, and other-seat activity is NEVER in this set, so it can
 * never source a named-row field.
 */
export function seatTaggedTitleActivity(
  seat: BureauSeat,
  attempts: AttemptRecord[],
  diagnosticRuns: TaggedRun[],
): { seatTitleAttempts: AttemptRecord[]; seatDiagnosticRuns: TaggedRun[] } {
  const seatTitleAttempts = attempts.filter(
    (a) =>
      a.userId === seat.memberUserId &&
      a.entitlementSource === "seat" &&
      a.seatId === seat.id &&
      a.cert === seat.cert,
  );
  const seatDiagnosticRuns = diagnosticRuns.filter(
    (d) =>
      d.userId === seat.memberUserId &&
      d.entitlementSource === "seat" &&
      d.seatId === seat.id &&
      d.cert === seat.cert,
  );
  return { seatTitleAttempts, seatDiagnosticRuns };
}

/**
 * Build the six-field row for ONE seat.
 *
 * The firewall binds fields 3, 4, and 6 to THIS SEAT's seat-tagged
 * runs on the title (Scope §4.2 · Build Plan §2.2/§4), and — under
 * fieldlist_v2 — field 5 to the same set:
 *  - Field 3 counts that set's runs in the period (attempts +
 *    diagnostic completions), passed in as a count.
 *  - Field 4 is the last activity instant IN that set (seat-tagged
 *    attempts on the title + seat-tagged diagnostic completions for
 *    the title) — or null when the seat has no seat-tagged activity.
 *  - Field 6 is the weakest domain OF that set (readiness over the
 *    seat-tagged title attempts) — present only where a seat-tagged
 *    measured run supports one, else null.
 *  - Field 5 (fieldlist_v2) is the Desk Check verdict OF that set —
 *    the same readiness object field 6 reads its weakest domain
 *    from; with no seat-tagged measured run it is the unmeasured
 *    posture ("No runs yet").
 * Under fieldlist_v1 as signed, field 5 was the ONE exception to
 * the seat set: the member's OWN all-runs standing, "in the same
 * words your own account shows you" (verify adjudication, Oct 26,
 * 2026 — Cure Round 1 held that line deliberately and proved field
 * 5's outcome byte-identical across its cure). Eric's tap later the
 * same day created fieldlist_v2: field 5 is SEAT-SCOPED — it reads
 * readinessForCert over THIS SEAT's seat-tagged title attempts, the
 * same set fields 4 and 6 read, so personal, ambiguous, untagged,
 * other-cert, and other-seat activity can no longer move ANY named
 * field. The mirror law is unchanged: the officer's row is the row
 * the member's mirror returns — both go through this one function,
 * so the mirror shows the SAME seat-set verdict. The member's own
 * ACCOUNT surface keeps its all-runs words — that is a different
 * surface (their profile/readiness), not this projection.
 */
export function projectNamedRow(input: {
  seat: BureauSeat;
  /** THIS seat's seat-tagged attempts on the title — fields 5 AND
   *  6's source, and half of field 4's. */
  seatTitleAttempts: AttemptRecord[];
  /** THIS seat's seat-tagged diagnostic completions for the title —
   *  the other half of field 4's source. */
  seatDiagnosticRuns: TaggedRun[];
  /** Seat-tagged runs in the period for this seat (attempts +
   *  diagnostic completions, pre-filtered to this seat + period) —
   *  field 3. */
  seatRunsInPeriod: number;
}): BureauNamedRow {
  const seatReadiness = input.seat.cert
    ? readinessForCert(input.seatTitleAttempts, input.seat.cert)
    : null;
  let lastActiveAt: string | null = null;
  for (const a of input.seatTitleAttempts) {
    if (!lastActiveAt || a.createdAt > lastActiveAt) lastActiveAt = a.createdAt;
  }
  for (const d of input.seatDiagnosticRuns) {
    if (!lastActiveAt || d.createdAt > lastActiveAt) lastActiveAt = d.createdAt;
  }
  return {
    memberName: input.seat.memberName ?? "",
    title: input.seat.title ?? "",
    activationStatus: input.seat.status,
    activationDate: input.seat.activationAt ? dateOf(input.seat.activationAt) : null,
    measuredRuns: input.seatRunsInPeriod,
    lastActiveDate: lastActiveAt ? dateOf(lastActiveAt) : null,
    deskCheck: seatReadiness ? seatReadiness.verdict : "No runs yet",
    weakestDomain:
      seatReadiness && seatReadiness.measuredRuns > 0
        ? (seatReadiness.weakest?.domain ?? null)
        : null,
  };
}

/* ── the threshold gate + cohort read (Scope §6.1) ────────────────── */

export type CohortTier = "counts_only" | "aggregates" | "named";

export interface BureauCohortCounts {
  seatsPurchased: number;
  seatsAssigned: number;
  seatsActivated: number;
}

export interface BureauCohortAggregates {
  /** Activated members in the cohort for the period (n). */
  members: number;
  /** Seat-tagged measured runs in the period (all members). */
  measuredRuns: number;
  /** Ambiguous-tag runs in the period: counted here, attributed to
   *  NO named row (the Bridge fallback). */
  ambiguousRuns: number;
  /** Untagged (pre-tagging history) runs by cohort members in the
   *  period: aggregate-only forever, never retro-attributed. */
  untaggedRuns: number;
  /** Pace distribution in Desk Check wording, consent-joined members
   *  only (Scope §6.2's aggregates carry it; domain distribution is
   *  NOT part of this tier). */
  paceDistribution: Partial<Record<VerdictState, number>>;
  /** Runs delta vs the comparison period — NULLED (null) when churn
   *  < 3: levels only (§6.1 churn gate). */
  deltaMeasuredRuns: number | null;
}

export interface BureauDomainCell {
  domain: string;
  /** Members whose seat-tagged runs in the period touch this domain. */
  members: number;
}

export interface BureauCohortRead {
  tier: CohortTier;
  counts: BureauCohortCounts;
  aggregates: BureauCohortAggregates | null;
  /** Named rows — present ONLY at the named tier, and only for
   *  consent-joined members (active consent at FIELD_LIST_VERSION). */
  rows: BureauNamedRow[] | null;
  /** Domain distribution — present ONLY at the named tier, cells
   *  under 3 members already excluded by the grouping (§6.1). At
   *  lower tiers the query is not offered to this layer at all. */
  domainCells: BureauDomainCell[] | null;
  /** Gates that fired on this read, in firing order. The caller
   *  persists them to the suppression log (names + counts only). */
  gatesFired: { gate: SuppressionGate; count: number }[];
}

export interface CohortReadInput {
  org: BureauOrg;
  /** All seats of the org (any status). */
  seats: BureauSeat[];
  /** All consent records of the org. */
  consents: BureauConsentRecord[];
  /** Every attempt row for cohort members (any tag, any period) —
   *  the seam loads them by member id; this function filters. */
  attempts: AttemptRecord[];
  /** Diagnostic completions flattened to TaggedRun (both forms in). */
  diagnosticRuns: TaggedRun[];
  period: BureauPeriod;
  comparisonPeriod: BureauPeriod | null;
  /** Force the counts-only tier regardless of n (the CHIEF role
   *  projection: its relation contains no member rows at all, S0-3 —
   *  the server applies the same rule for desk_admin outside a named
   *  support event). */
  countsOnly?: boolean;
}

function seatRunsFor(
  seat: BureauSeat,
  attempts: AttemptRecord[],
  diagnosticRuns: TaggedRun[],
  period: BureauPeriod,
): number {
  // N-7 alignment (Build Plan G-1 addendum, decided in Stage 2's
  // read-path pass, Oct 27, 2026): the seat-tagged-title set is
  // STRICT everywhere it is counted — seatId match AND the run's
  // member is THIS seat's member AND the run's cert is the seat's
  // title. Earlier counters trusted the seatId alone; a hand-fed
  // row carrying this seat's id under another member or another
  // cert counted here and nowhere else. One definition now:
  // seatTaggedTitleActivity's set, counted in the period.
  const { seatTitleAttempts, seatDiagnosticRuns } = seatTaggedTitleActivity(
    seat,
    attempts,
    diagnosticRuns,
  );
  let n = 0;
  for (const a of seatTitleAttempts) if (inPeriod(a.createdAt, period)) n++;
  for (const d of seatDiagnosticRuns) if (inPeriod(d.createdAt, period)) n++;
  return n;
}

function activatedIn(seat: BureauSeat, period: BureauPeriod): boolean {
  // Roster membership for a period: activated at or before period end
  // and not revoked/refunded before period end. (Leave/revocation
  // mid-period removes the member from NAMED rows forward via the
  // consent join; the roster count here is the §6.1 "activated
  // members in cohort for period".)
  if (!seat.activationAt) return false;
  if (seat.activationAt >= period.end) return false;
  if (seat.revokedAt && seat.revokedAt < period.end) return false;
  return true;
}

export function readCohort(input: CohortReadInput): BureauCohortRead {
  const { org, seats, consents, attempts, diagnosticRuns, period } = input;
  const gatesFired: { gate: SuppressionGate; count: number }[] = [];

  const counts: BureauCohortCounts = {
    seatsPurchased: seats.length,
    seatsAssigned: seats.filter(
      (s) => s.status !== "unassigned" && s.status !== "refunded",
    ).length,
    seatsActivated: seats.filter((s) => s.status === "activated").length,
  };

  const roster = seats.filter((s) => activatedIn(s, period));
  const n = roster.length;
  const memberIds = new Set(roster.map((s) => s.memberUserId).filter(Boolean) as string[]);

  // Consent join FIRST (Scope §6.1): a member is in the named
  // relation only with an ACTIVE consent record at the current field
  // list version for their seat. Absent from the relation — never
  // filtered at render.
  const consentedSeatIds = new Set(
    consents
      .filter((c) => c.status === "active" && c.fieldListVersion === FIELD_LIST_VERSION)
      .map((c) => c.seatId),
  );
  const namedSeats = roster.filter((s) => consentedSeatIds.has(s.id));

  // Churn: roster change vs the comparison period (§6.1).
  let churn: number | null = null;
  if (input.comparisonPeriod) {
    const before = new Set(
      seats
        .filter((s) => activatedIn(s, input.comparisonPeriod!))
        .map((s) => s.memberUserId)
        .filter(Boolean) as string[],
    );
    const nowSet = new Set(roster.map((s) => s.memberUserId).filter(Boolean) as string[]);
    churn = 0;
    for (const id of nowSet) if (!before.has(id)) churn++;
    for (const id of before) if (!nowSet.has(id)) churn++;
  }

  // Aggregates over the WHOLE roster (counts are the one thing every
  // tier publishes): seat-tagged runs, ambiguous runs, untagged runs.
  let measuredRuns = 0;
  let ambiguousRuns = 0;
  let untaggedRuns = 0;
  // N-7 (Stage 2 read-path pass): the seat bucket counts a run
  // only when it belongs to the STRICT seat-tagged-title set of
  // some roster seat (seatId + member + cert all matching — the
  // same set seatRunsFor counts per seat). Ambiguous and untagged
  // buckets are cohort-level by definition (Scope §4.1) and keep
  // their member+period test.
  const strictSeatRuns = new Set<AttemptRecord | TaggedRun>();
  for (const seat of roster) {
    const { seatTitleAttempts, seatDiagnosticRuns } = seatTaggedTitleActivity(
      seat,
      attempts,
      diagnosticRuns,
    );
    for (const a of seatTitleAttempts) strictSeatRuns.add(a);
    for (const d of seatDiagnosticRuns) strictSeatRuns.add(d);
  }
  const countRuns = (p: BureauPeriod) => {
    let m = 0;
    let amb = 0;
    let unt = 0;
    for (const a of attempts) {
      if (!a.userId || !memberIds.has(a.userId) || !inPeriod(a.createdAt, p)) continue;
      if (a.entitlementSource === "seat") {
        if (strictSeatRuns.has(a)) m++;
      } else if (a.entitlementSource === "ambiguous") amb++;
      else if (a.entitlementSource == null) unt++;
    }
    for (const d of diagnosticRuns) {
      if (!memberIds.has(d.userId) || !inPeriod(d.createdAt, p)) continue;
      if (d.entitlementSource === "seat") {
        if (strictSeatRuns.has(d)) m++;
      } else if (d.entitlementSource === "ambiguous") amb++;
      else if (d.entitlementSource == null) unt++;
    }
    return { m, amb, unt };
  };
  const cur = countRuns(period);
  measuredRuns = cur.m;
  ambiguousRuns = cur.amb;
  untaggedRuns = cur.unt;

  // Pace distribution over consent-joined members only — field 5's
  // aggregate derivative, so under fieldlist_v2 it books the same
  // per-seat seat-set verdict field 5 books (Cure Round 2).
  const paceDistribution: Partial<Record<VerdictState, number>> = {};
  for (const seat of namedSeats) {
    if (!seat.cert) continue;
    const { seatTitleAttempts } = seatTaggedTitleActivity(seat, attempts, diagnosticRuns);
    const verdict = readinessForCert(seatTitleAttempts, seat.cert).verdict;
    paceDistribution[verdict] = (paceDistribution[verdict] ?? 0) + 1;
  }

  let deltaMeasuredRuns: number | null = null;
  if (input.comparisonPeriod) {
    const prev = countRuns(input.comparisonPeriod);
    deltaMeasuredRuns = measuredRuns - prev.m;
    if (churn !== null && churn < 3) {
      // Levels only — the delta is nulled at the seam (§6.1).
      deltaMeasuredRuns = null;
      gatesFired.push({ gate: "churn_lt_3_delta_nulled", count: churn });
    }
  }

  const aggregates: BureauCohortAggregates = {
    members: n,
    measuredRuns,
    ambiguousRuns,
    untaggedRuns,
    paceDistribution,
    deltaMeasuredRuns,
  };

  // ── Tier decision (§6.1), in order ──
  if (org.paused) {
    gatesFired.push({ gate: "pause_counts_only", count: n });
    return { tier: "counts_only", counts, aggregates: null, rows: null, domainCells: null, gatesFired };
  }
  if (input.countsOnly || n < 5) {
    if (n < 5) gatesFired.push({ gate: "threshold_n_lt_5", count: n });
    return { tier: "counts_only", counts, aggregates: null, rows: null, domainCells: null, gatesFired };
  }
  if (n < 10) {
    // Cohort aggregates publish; domain-distribution queries are not
    // offered to the query layer at all at this tier.
    gatesFired.push({ gate: "threshold_n_lt_10_domain_blocked", count: n });
    return { tier: "aggregates", counts, aggregates, rows: null, domainCells: null, gatesFired };
  }

  // Named tier: rows for consent-joined members only. Every
  // activity field (3/4/5/6) is sourced from THIS seat's seat-tagged
  // title activity — fields 4/6 by the Stage 1 cure, field 5 by
  // fieldlist_v2 (Cure Round 2).
  const rows: BureauNamedRow[] = namedSeats.map((seat) => {
    const { seatTitleAttempts, seatDiagnosticRuns } = seatTaggedTitleActivity(
      seat,
      attempts,
      diagnosticRuns,
    );
    return projectNamedRow({
      seat,
      seatTitleAttempts,
      seatDiagnosticRuns,
      seatRunsInPeriod: seatRunsFor(seat, attempts, diagnosticRuns, period),
    });
  });

  // Domain distribution with cell suppression IN the aggregation:
  // a domain cell under 3 members is excluded by the grouping, so no
  // layer above this function ever sees it.
  const cellMembers = new Map<string, Set<string>>();
  for (const seat of namedSeats) {
    const domains = new Set<string>();
    // N-7: domain cells group the STRICT seat-tagged-title set —
    // the same attempts seatTaggedTitleActivity admits for this
    // seat (member + cert verified), never seatId alone.
    const { seatTitleAttempts } = seatTaggedTitleActivity(seat, attempts, diagnosticRuns);
    for (const a of seatTitleAttempts) {
      if (inPeriod(a.createdAt, period)) {
        for (const d of a.domainScores) domains.add(d.domain);
      }
    }
    for (const domain of domains) {
      const set = cellMembers.get(domain) ?? new Set<string>();
      set.add(seat.id);
      cellMembers.set(domain, set);
    }
  }
  const domainCells: BureauDomainCell[] = [...cellMembers.entries()]
    .map(([domain, members]) => ({ domain, members: members.size }))
    .filter((c) => c.members >= 3)
    .sort((a, b) => a.domain.localeCompare(b.domain));

  return { tier: "named", counts, aggregates, rows, domainCells, gatesFired };
}

/**
 * The export path — Scope §6.1/§3.5: exports pass through the SAME
 * seam functions as screen reads (parity by construction; the Stage 1
 * harness verifies byte-identity). An export is the cohort read,
 * serialized — there is no second query path to drift.
 */
export function exportCohortRead(read: BureauCohortRead): string {
  return JSON.stringify(read);
}

/* ── member mirror (Scope §3.5) ───────────────────────────────────── */

/**
 * The member's own mirror row: the SAME projection function the
 * officer read uses (identical six fields), for the member's own seat.
 * The member's own data needs no consent join against themselves and
 * no cohort threshold — those gates bind OFFICER visibility. Returns
 * null when the seat is not the member's.
 */
export function readMemberMirrorRow(input: {
  userId: string;
  seat: BureauSeat;
  memberAttempts: AttemptRecord[];
  diagnosticRuns: TaggedRun[];
  period: BureauPeriod;
}): BureauNamedRow | null {
  const { seat } = input;
  if (seat.memberUserId !== input.userId) return null;
  const { seatTitleAttempts, seatDiagnosticRuns } = seatTaggedTitleActivity(
    seat,
    input.memberAttempts,
    input.diagnosticRuns,
  );
  // N-7: the mirror counts through the same strict counter the
  // cohort read uses — one definition of the seat-tagged-title set.
  const seatRunsInPeriod = seatRunsFor(seat, input.memberAttempts, input.diagnosticRuns, input.period);
  return projectNamedRow({
    seat,
    seatTitleAttempts,
    seatDiagnosticRuns,
    seatRunsInPeriod,
  });
}

/* ── benchmarking (§6.4) ──────────────────────────────────────────── */

/**
 * The peer-distribution operation. The eligible peer set is computed
 * FIRST; under 10 eligible departments the operation returns NO
 * distribution at all (silence, never a thin statistic). Period is a
 * required parameter and there is deliberately NO cross-period
 * pooling operation anywhere in this module.
 */
export function peerDistribution(input: {
  /** Departments eligible for THIS period (the caller's census:
   *  reporting-active, above their own gates). */
  eligibleOrgIds: string[];
  /** Per-org pace distributions for the period. */
  distributions: Map<string, Partial<Record<VerdictState, number>>>;
  period: BureauPeriod;
}): { distribution: Partial<Record<VerdictState, number>>; peers: number } | null {
  if (input.eligibleOrgIds.length < 10) return null;
  const total: Partial<Record<VerdictState, number>> = {};
  for (const orgId of input.eligibleOrgIds) {
    const dist = input.distributions.get(orgId);
    if (!dist) continue;
    for (const [verdict, count] of Object.entries(dist)) {
      const key = verdict as VerdictState;
      total[key] = (total[key] ?? 0) + (count ?? 0);
    }
  }
  return { distribution: total, peers: input.eligibleOrgIds.length };
}

/* ── officer membership (S0-3) ────────────────────────────────────── */

/** The active grant for (officer, org), or null. Membership is
 *  verified per request by the route calling this over a fresh
 *  snapshot — grants are objects with lifecycles, never session
 *  claims. */
export function activeOfficerGrant(
  snapshot: BureauSnapshot,
  officerUserId: string,
  orgId: string,
  now: Date = new Date(),
): BureauOfficerGrant | null {
  return (
    snapshot.officerGrants.find(
      (g) =>
        g.officerUserId === officerUserId &&
        g.orgId === orgId &&
        g.status === "active" &&
        (!g.expiresAt || new Date(g.expiresAt).getTime() > now.getTime()),
    ) ?? null
  );
}

/* ── Stage 2: title resolution · roster import · reconciliation ─── */

/** The six cert slugs, as a local const: this module deliberately
 *  does NOT import ./certs (the Stage 1 harness transpiles this
 *  file replacing only ./products and ./readiness.server; a new
 *  import would break that proven pattern for no gain — the cert
 *  set is closed and changes only by a catalog ruling). */
export const BUREAU_CERT_SLUGS: readonly CertSlug[] = ["fi1", "fi2", "cfi", "ff1", "ff2", "emt"];

/** Title resolution (S0-2 §2.2): a roster title resolves to a cert
 *  by matching the title against the cert's Exam System product
 *  name in the catalog (the name members buy under), with the
 *  " — Exam System" suffix optional. Exact-normalized match only:
 *  an unknown title resolves null, and a title matching MORE than
 *  one cert resolves null — never split, never guessed (the row
 *  is excluded with its reason, per the import contract). */
export function resolveTitleToCert(title: string): CertSlug | null {
  const norm = (t: string) =>
    t.trim().toLowerCase().replace(/\s+/g, " ").replace(/\s*—\s*exam system$/, "");
  const wanted = norm(title);
  if (!wanted) return null;
  const hits: CertSlug[] = [];
  for (const cert of BUREAU_CERT_SLUGS) {
    const product = PRODUCTS.find((pr) => pr.slug === `${cert}-system`);
    if (product && norm(product.name) === wanted) hits.push(cert);
  }
  // The CFI desk's product name carried the interim pre-rebase
  // label until the flip; since the naming conform (Nov 9, 2026)
  // the product name IS the credential's name of record ("NFPA
  // Certified Fire Inspector"), so a roster title in that name
  // resolves through the product match above — the alias the flip
  // retired stood here.
  return hits.length === 1 ? hits[0] : null;
}

export interface RosterImportRow {
  name?: string;
  email?: string;
  title?: string;
  rank?: string;
  shift?: string;
  station?: string;
}

export type RosterRowErrorCode =
  | "MISSING_NAME"
  | "BAD_EMAIL"
  | "UNKNOWN_TITLE"
  | "MULTI_TITLE"
  | "ALREADY_SEATED_THIS_TITLE"
  | "DUP_IN_FILE";

export interface RosterRowVerdict {
  /** 1-based line number in the source file (header = line 1). */
  line: number;
  ok: boolean;
  error: RosterRowErrorCode | null;
  /** Both line numbers for DUP_IN_FILE; the seat id for
   *  ALREADY_SEATED_THIS_TITLE. */
  detail: string | null;
  cert: CertSlug | null;
  rank: string | null;
  shift: string | null;
}

export interface RosterImportReport {
  /** sha256 of the canonical row set — the idempotence key: a
   *  byte-identical re-import reproduces this hash and the commit
   *  detects the no-op (S0-2 §2.3). */
  fileHash: string;
  totalRows: number;
  okRows: number;
  /** File-level refusal (the import does not commit at all). */
  fileError: "EXCEEDS_SEATS" | null;
  verdicts: RosterRowVerdict[];
  warnings: { line: number; code: "DUP_EMAIL_DIFF_TITLE"; detail: string }[];
  /** The station column is REPORTED, never silently dropped and
   *  never silently honored (S0-2 §2.2): names that resolved to a
   *  station of this org, and names that did not. */
  stationsUsed: string[];
  stationsUnused: string[];
}

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** The S0-2 import validation — PURE, and run identically for the
 *  dry run and the commit (the report the officer sees IS the
 *  report the commit acts on). Validation never creates anything:
 *  the commit is a separate act in lib/bureau.server.ts that
 *  takes this report's ok rows only, minus any rows the officer
 *  excludes by recorded act. */
export function validateRosterImport(input: {
  rows: RosterImportRow[];
  /** sha256 hex of the canonical row set, computed by the caller
   *  (storage faces own crypto; this function stays pure). */
  fileHash: string;
  seatsPurchased: number;
  /** Seats of this org already personed (any non-unassigned,
   *  non-refunded status), for ALREADY_SEATED_THIS_TITLE. */
  existingSeats: BureauSeat[];
  stations: BureauStation[];
}): RosterImportReport {
  const verdicts: RosterRowVerdict[] = [];
  const warnings: RosterImportReport["warnings"] = [];
  const seenEmailCert = new Map<string, number>();
  const seenEmail = new Map<string, { line: number; cert: CertSlug | null }>();
  const stationsUsed = new Set<string>();
  const stationsUnused = new Set<string>();

  input.rows.forEach((row, i) => {
    const line = i + 2; // header is line 1
    const name = (row.name ?? "").trim();
    const email = (row.email ?? "").trim().toLowerCase();
    const title = (row.title ?? "").trim();
    let error: RosterRowErrorCode | null = null;
    let detail: string | null = null;
    let cert: CertSlug | null = null;

    if (row.station && row.station.trim()) {
      const st = row.station.trim();
      if (input.stations.some((x) => x.name.trim().toLowerCase() === st.toLowerCase())) {
        stationsUsed.add(st);
      } else stationsUnused.add(st);
    }
    if (!name) error = "MISSING_NAME";
    else if (!EMAIL_RE.test(email)) error = "BAD_EMAIL";
    else if (!title) error = "UNKNOWN_TITLE";
    else if (title.includes(";") || title.includes("|")) {
      // A row naming more than one title is never split or guessed.
      error = "MULTI_TITLE";
    } else {
      cert = resolveTitleToCert(title);
      if (!cert) error = "UNKNOWN_TITLE";
    }
    if (!error && cert) {
      const key = `${email}|${cert}`;
      if (seenEmailCert.has(key)) {
        error = "DUP_IN_FILE";
        detail = `lines ${seenEmailCert.get(key)} and ${line}`;
      } else {
        seenEmailCert.set(key, line);
        const prior = seenEmail.get(email);
        if (prior && prior.cert !== cert) {
          warnings.push({ line, code: "DUP_EMAIL_DIFF_TITLE", detail: `also line ${prior.line}` });
        }
        if (!prior) seenEmail.set(email, { line, cert });
        const seated = input.existingSeats.find(
          (s) =>
            s.memberEmail?.toLowerCase() === email &&
            s.cert === cert &&
            s.status !== "unassigned" &&
            s.status !== "refunded",
        );
        if (seated) {
          error = "ALREADY_SEATED_THIS_TITLE";
          detail = seated.id;
        }
      }
    }
    verdicts.push({
      line,
      ok: !error,
      error,
      detail,
      cert: error ? null : cert,
      rank: row.rank?.trim() ? row.rank.trim() : null,
      shift: row.shift?.trim() ? row.shift.trim() : null,
    });
  });

  const okRows = verdicts.filter((v) => v.ok).length;
  return {
    fileHash: input.fileHash,
    totalRows: input.rows.length,
    okRows,
    fileError: okRows > input.seatsPurchased ? "EXCEEDS_SEATS" : null,
    verdicts,
    warnings,
    stationsUsed: [...stationsUsed].sort(),
    stationsUnused: [...stationsUnused].sort(),
  };
}

/** Ledger §F reconciliation — PURE over a snapshot + the
 *  entitlement list: for one order, the count of live admin
 *  entitlement rows keyed to the order (source "admin", orderId =
 *  the order ref, unexpired) held by ACTIVATED seats of the order
 *  must equal the order's activated-seat count, and every
 *  activated seat must hold exactly one such row. Both mismatch
 *  shapes are named; nothing is auto-repaired here — §F is a
 *  proof, and a mismatch is a Desk act to resolve. */
export interface ReconciliationResult {
  orderRef: string;
  activatedSeats: number;
  liveRows: number;
  ok: boolean;
  mismatches: { kind: "seat_without_row" | "row_without_seat"; detail: string }[];
}

export function reconcileOrder(input: {
  snapshot: BureauSnapshot;
  entitlements: Entitlement[];
  orderRef: string;
  now?: Date;
}): ReconciliationResult {
  const now = input.now ?? new Date();
  const seats = input.snapshot.seats.filter(
    (s) => s.orderRef === input.orderRef && s.status === "activated",
  );
  const mismatches: ReconciliationResult["mismatches"] = [];
  let liveRows = 0;
  const seatedUserIds = new Set(seats.map((s) => s.memberUserId).filter(Boolean) as string[]);
  for (const seat of seats) {
    const rows = input.entitlements.filter(
      (e) =>
        e.userId === seat.memberUserId &&
        e.source === "admin" &&
        e.orderId === input.orderRef &&
        isActiveRow(e, now),
    );
    liveRows += rows.length;
    if (rows.length !== 1) {
      mismatches.push({
        kind: "seat_without_row",
        detail: `seat ${seat.id} holds ${rows.length} live rows`,
      });
    }
  }
  for (const e of input.entitlements) {
    if (e.source !== "admin" || e.orderId !== input.orderRef || !isActiveRow(e, now)) continue;
    if (!seatedUserIds.has(e.userId)) {
      mismatches.push({ kind: "row_without_seat", detail: `row for user ${e.userId} has no activated seat` });
    }
  }
  return {
    orderRef: input.orderRef,
    activatedSeats: seats.length,
    liveRows,
    ok: mismatches.length === 0 && liveRows === seats.length,
    mismatches,
  };
}

/* ══ Stage 3 — cohort assignment + C-II-2 build + C-III-3 ═══════════
 * (Oct 27, 2026; Build Packet of record: files/Bureau Stage 3 -
 * Build Packet (Ready to Fire) - 2026-10-27.md.)
 *
 * FORK POSTURE, as built (the packet's §7 forks ride unresolved;
 * the build shapes around both branches):
 *  · F-A — ACTS, NO COHORT ENTITY. No cohort object exists in this
 *    section: a cohort is an order's seat set, constituted by the
 *    formation acts (stations · crews · placement) and read by
 *    readCohortFormation below. Groups are SPECS evaluated at
 *    assignment time (evaluateGroup) — never stored, never
 *    materialized (R-7's read-time discipline applied to groups).
 *  · F-B — the drill-session object + attendance are BUILT; the
 *    completion is CAPTURED against the session in the department's
 *    own record-keeping form (BureauSessionCompletion: who · what
 *    content · when — NO evaluator-judgment field of any kind,
 *    R-2). The completion record's final SHAPE waits on C-I-1's
 *    unfiled data-model design: completions here are keyed
 *    (org · session · seat) so the C-I-2 ledger landing (Stage 4)
 *    lifts them verbatim — the seam is the keying, nothing past it
 *    is built.
 *  · F-C — C-III-2's "content" limb is FORK-HELD (the exhausted-
 *    by-(i)+(ii) reading is the packet's lean, not a ruling): no
 *    function here assigns or delivers content to a group. What
 *    builds is the SOP/SOG + local-amendment ingestion / slotting /
 *    surfacing machinery (validateDocumentIngest ·
 *    projectMemberContent), which does not depend on that limb.
 *  · F-D — the amendment projection is SEAM-LEVEL machinery
 *    (projectMemberContent + its server read): exercised on the
 *    rig, rendered NOWHERE. Stage 4 renders; the READINESS HOLD
 *    stands regardless of this machinery's state.
 *
 * Standing fences honored in every shape below: no signoff /
 * evaluator / score / grade field (R-2) · no plan or assignment-
 * machinery field (R-3 — group assignment assigns SEATS to groups,
 * never plans to members; no function here writes a seat's
 * planLabel) · no credit field (D-9) · no drift computation (the
 * v3 driftBasisFor above remains the gate; nothing here calls it)
 * · FIELD_LIST_VERSION untouched (the F-1 flip is Stage 4's).
 */

/* ── group evaluation (C-III-2: assignment by dimension) ────────── */

/** A group definition in the department's own dimensions (C-III-2):
 *  rank · shift · station · crew — and named individuals. A spec is
 *  an ACT INPUT, evaluated at assignment time against the live
 *  roster (F-A: no group entity is stored). Dimension values are
 *  department vocabulary, matched trimmed + case-insensitively,
 *  exactly like adoptedEdition's family match. A seat fact that is
 *  null NEVER matches a named dimension value. */
export interface BureauGroupSpec {
  ranks?: string[];
  shifts?: string[];
  /** undefined = any placement; null = seats with no station. */
  stationId?: string | null;
  /** undefined = any crew; null = seats with no crew. */
  crewId?: string | null;
  /** Named individuals, UNIONED with the dimension-matched set. */
  seatIds?: string[];
}

const CLOSED_SEAT_STATUSES: readonly SeatStatus[] = ["revoked", "refunded"];

function normDim(v: string): string {
  return v.trim().toLowerCase();
}

/** The exact member set of a group spec over an org's roster —
 *  deterministic (seatNo, then id). Closed seats (revoked ·
 *  refunded) are never in a group: assignment operates on the live
 *  roster. Cross-org seats are excluded on the query itself. */
export function evaluateGroup(
  snapshot: BureauSnapshot,
  orgId: string,
  spec: BureauGroupSpec,
): BureauSeat[] {
  const rankSet = spec.ranks ? new Set(spec.ranks.map(normDim)) : null;
  const shiftSet = spec.shifts ? new Set(spec.shifts.map(normDim)) : null;
  const named = spec.seatIds ? new Set(spec.seatIds) : null;
  const matched = snapshot.seats.filter((s) => {
    if (s.orgId !== orgId) return false;
    if (CLOSED_SEAT_STATUSES.includes(s.status)) return false;
    if (named && named.has(s.id)) return true;
    if (rankSet && (s.rank === null || !rankSet.has(normDim(s.rank)))) return false;
    if (shiftSet && (s.shift === null || !shiftSet.has(normDim(s.shift)))) return false;
    if (spec.stationId !== undefined && s.stationId !== spec.stationId) return false;
    if (spec.crewId !== undefined && s.crewId !== spec.crewId) return false;
    return true;
  });
  return matched.sort((a, b) => a.seatNo - b.seatNo || (a.id < b.id ? -1 : 1));
}

/* ── cohort formation (the order's seat set, as constituted) ────── */

export interface BureauFormationNode {
  stationId: string | null;
  stationName: string | null;
  crewId: string | null;
  crewName: string | null;
  seatIds: string[];
  counts: {
    total: number;
    unassigned: number;
    assignedUnactivated: number;
    activated: number;
    closed: number;
  };
}

/** What formation IS under F-A: the constitution view of one
 *  order's seat set — seats grouped by their hierarchy placement
 *  with lifecycle counts. Structure only: NO member names, NO
 *  emails, NO activity — a formation read is roster administration
 *  (the class of Stage 2's import/assign acts), never a reporting
 *  read; the Stage 1 reporting law (readCohort + the consent join)
 *  is untouched and remains the only activity read. */
export interface BureauCohortFormation {
  orderRef: string;
  orgId: string;
  seatCount: number;
  nodes: BureauFormationNode[];
}

export function readCohortFormation(
  snapshot: BureauSnapshot,
  orderRef: string,
): BureauCohortFormation | null {
  const order = snapshot.orders.find((o) => o.orderRef === orderRef);
  if (!order) return null;
  // Org-scoped on the query itself (the Stage 2/3 discipline): a
  // seat naming this orderRef from another org is corrupt data
  // and does not exist to this read.
  const seats = snapshot.seats
    .filter((s) => s.orderRef === orderRef && s.orgId === order.orgId)
    .sort((a, b) => a.seatNo - b.seatNo || (a.id < b.id ? -1 : 1));
  const stationName = (id: string | null): string | null =>
    id === null ? null : (snapshot.stations.find((s) => s.id === id)?.name ?? null);
  const crewName = (id: string | null): string | null =>
    id === null ? null : (snapshot.crews.find((c) => c.id === id)?.name ?? null);
  const byNode = new Map<string, BureauFormationNode>();
  for (const seat of seats) {
    const key = `${seat.stationId ?? ""}|${seat.crewId ?? ""}`;
    let node = byNode.get(key);
    if (!node) {
      node = {
        stationId: seat.stationId,
        stationName: stationName(seat.stationId),
        crewId: seat.crewId,
        crewName: crewName(seat.crewId),
        seatIds: [],
        counts: { total: 0, unassigned: 0, assignedUnactivated: 0, activated: 0, closed: 0 },
      };
      byNode.set(key, node);
    }
    node.seatIds.push(seat.id);
    node.counts.total++;
    if (seat.status === "unassigned") node.counts.unassigned++;
    else if (seat.status === "assigned_unactivated") node.counts.assignedUnactivated++;
    else if (seat.status === "activated") node.counts.activated++;
    else node.counts.closed++;
  }
  const nodes = [...byNode.values()].sort((a, b) => {
    const ka = `${a.stationName ?? ""}|${a.crewName ?? ""}`;
    const kb = `${b.stationName ?? ""}|${b.crewName ?? ""}`;
    return ka < kb ? -1 : ka > kb ? 1 : 0;
  });
  return { orderRef, orgId: order.orgId, seatCount: seats.length, nodes };
}

/* ── Class Pass cohort variant (S0-2 §2.6 · S0-3) ───────────────── */

/** One Class Pass class-list entry. NOT a seat (S0-2 §2.6 imports a
 *  class list, not seats): no title (the title is the product), no
 *  consent record (no progress fields exist for Class Pass), no
 *  placement, no rank/shift. The only lifecycle fact is redemption,
 *  recorded by the redeeming member's own act. */
export interface BureauClassEntry {
  id: string;
  orgId: string;
  orderRef: string;
  memberName: string;
  memberEmail: string;
  redeemedByUserId: string | null;
  redeemedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** The instructor's ONLY read (S0-3): names + redeemed/not. The
 *  shape carries nothing else because nothing else exists to read —
 *  no progress fields exist for Class Pass. */
export interface BureauClassActivationEntry {
  memberName: string;
  redeemed: boolean;
  redeemedAt: string | null;
}

export interface BureauClassActivationList {
  orderRef: string;
  entries: BureauClassActivationEntry[];
  listed: number;
  redeemed: number;
  /** Paid headcount (the order's seatsPurchased) — the redemption
   *  control's denominator (Runbook Step 6.5): redeemed can never
   *  exceed it, enforced at intake (the list itself is capped). */
  headcount: number;
  remaining: number;
}

export function classActivationList(
  snapshot: BureauSnapshot,
  orderRef: string,
): BureauClassActivationList | null {
  const order = snapshot.orders.find((o) => o.orderRef === orderRef);
  if (!order || order.productFamily !== "class_pass") return null;
  const rows = snapshot.classEntries
    .filter((e) => e.orderRef === orderRef && e.orgId === order.orgId)
    .sort((a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : a.id < b.id ? -1 : 1));
  const redeemed = rows.filter((e) => e.redeemedAt !== null).length;
  return {
    orderRef,
    entries: rows.map((e) => ({
      memberName: e.memberName,
      redeemed: e.redeemedAt !== null,
      redeemedAt: e.redeemedAt,
    })),
    listed: rows.length,
    redeemed,
    headcount: order.seatsPurchased,
    remaining: order.seatsPurchased - redeemed,
  };
}

export type ClassListRowErrorCode =
  | "MISSING_NAME"
  | "BAD_EMAIL"
  | "DUP_IN_FILE"
  | "ALREADY_LISTED";

export interface ClassListRow {
  name: string;
  email: string;
}

export interface ClassListReport {
  rowsReceived: number;
  okRows: number;
  verdicts: { line: number; ok: boolean; error: ClassListRowErrorCode | null }[];
  /** File-level: the valid list would exceed the paid headcount
   *  (S0-2 §2.6's control — an import may never list a student
   *  nobody paid for). Commit is refused while this stands, until
   *  exclusions bring the commit within headcount. */
  exceedsHeadcount: boolean;
}

const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateClassList(input: {
  rows: ClassListRow[];
  existing: BureauClassEntry[];
  headcount: number;
}): ClassListReport {
  const existingEmails = new Set(input.existing.map((e) => e.memberEmail.trim().toLowerCase()));
  const seen = new Map<string, number>();
  const verdicts: ClassListReport["verdicts"] = [];
  let okRows = 0;
  input.rows.forEach((row, i) => {
    // Line numbers count the header row (S0-2's CSV form: the first
    // row is a header) — the first data row is line 2, exactly as
    // the roster import's verdicts number them.
    const line = i + 2;
    const name = (row.name ?? "").trim();
    const email = (row.email ?? "").trim();
    let error: ClassListRowErrorCode | null = null;
    if (!name) error = "MISSING_NAME";
    else if (!EMAIL_SHAPE.test(email)) error = "BAD_EMAIL";
    else if (seen.has(email.toLowerCase())) error = "DUP_IN_FILE";
    else if (existingEmails.has(email.toLowerCase())) error = "ALREADY_LISTED";
    if (!error) {
      okRows++;
      seen.set(email.toLowerCase(), line);
    }
    verdicts.push({ line, ok: !error, error });
  });
  return {
    rowsReceived: input.rows.length,
    okRows,
    verdicts,
    exceedsHeadcount: input.existing.length + okRows > input.headcount,
  };
}

/* ── C-II-2 build: document ingestion + Desk-content slotting ───── */

export type DocumentRowErrorCode =
  | "MISSING_TITLE"
  | "MISSING_BODY"
  | "BAD_KIND"
  | "DUP_IN_FILE";

export interface DocumentIngestRow {
  kind: string;
  title: string;
  body: string;
  appliesTo?: string | null;
}

export interface DocumentIngestReport {
  rowsReceived: number;
  okRows: number;
  verdicts: { line: number; ok: boolean; error: DocumentRowErrorCode | null }[];
}

/** Ingestion validation for the department's SOP/SOG set + local
 *  amendments (C-II-2's build limb, over Stage 2's registration
 *  home). Same two-phase discipline as the S0-2 roster contract:
 *  validate-all first, nothing writes, every failure named by
 *  line — never a silent drop. Ingested rows BECOME
 *  BureauAmendment records (the org-scoped home Stage 2 built);
 *  ingestion adds no second store. */
export function validateDocumentIngest(rows: DocumentIngestRow[]): DocumentIngestReport {
  const seen = new Set<string>();
  const verdicts: DocumentIngestReport["verdicts"] = [];
  let okRows = 0;
  rows.forEach((row, i) => {
    const line = i + 2; // header-inclusive, as the roster contract
    const kind = (row.kind ?? "").trim();
    const title = (row.title ?? "").trim();
    const body = (row.body ?? "").trim();
    let error: DocumentRowErrorCode | null = null;
    if (!title) error = "MISSING_TITLE";
    else if (!body) error = "MISSING_BODY";
    else if (kind !== "sop_sog_reference" && kind !== "local_amendment") error = "BAD_KIND";
    else if (seen.has(`${kind}|${title.toLowerCase()}`)) error = "DUP_IN_FILE";
    if (!error) {
      okRows++;
      seen.add(`${kind}|${title.toLowerCase()}`);
    }
    verdicts.push({ line, ok: !error, error });
  });
  return { rowsReceived: rows.length, okRows, verdicts };
}

/** A Desk content item AS DATA-IN (the Desk content lanes own the
 *  catalog; the console's machinery consumes descriptors — exactly
 *  as readCohort consumes attempt records). family + edition are
 *  the slotting keys: family is the code family the item keys to,
 *  edition the edition the item is written to. An item with
 *  edition null makes no edition claim and is not edition-keyed. */
export interface BureauContentItem {
  id: string;
  title: string;
  family: string;
  edition: string | null;
}

/** An amendment as it appears IN a projection: the department's own
 *  text, attributed to the department — attribution is DATA carried
 *  on the projection (G-11: the marking wording is a Stage 4
 *  surface decision; nothing here phrases it). */
export interface BureauSlottedAmendment {
  id: string;
  kind: BureauAmendment["kind"];
  title: string;
  body: string;
  attribution: "department";
  orgName: string;
}

export interface BureauContentProjection {
  orgId: string;
  orgName: string;
  /** National content that keys for this org, each item carrying
   *  the department's amendments that slot over it. */
  items: { item: BureauContentItem; amendments: BureauSlottedAmendment[] }[];
  /** The org's org-wide amendments (appliesTo null): they slot
   *  over the cohort's content generally, not one item. */
  orgAmendments: BureauSlottedAmendment[];
  /** Counts only — the officer-facing explanation of what the
   *  keying withheld (names/gates discipline, never the items). */
  withheld: { editionMismatch: number; unkeyedFamily: number };
}

/** The C-II-2/C-II-3 slotting core (F-D: seam machinery, rendered
 *  nowhere at Stage 3). Selection keys on the org's jurisdiction
 *  profile via adoptedEdition (C-II-3): an item surfaces IFF its
 *  edition equals the org's adopted edition for its family — an
 *  edition-mismatched item NEVER surfaces, and a family the org
 *  has not keyed surfaces nothing (null is "not keyed for this
 *  org", never a default). Cross-org amendments in the input are
 *  ignored on the function itself (org-scoping is a property of
 *  the projection, not of the caller's care). Retired amendments
 *  never surface. Firewall inheritance: this projection reads no
 *  member activity of any kind — personal-tagged activity moves
 *  nothing here. */
export function projectMemberContent(input: {
  org: BureauOrg;
  profile: BureauOrgProfile | null;
  amendments: BureauAmendment[];
  items: BureauContentItem[];
}): BureauContentProjection {
  const slot = (a: BureauAmendment): BureauSlottedAmendment => ({
    id: a.id,
    kind: a.kind,
    title: a.title,
    body: a.body,
    attribution: "department",
    orgName: input.org.name,
  });
  const own = input.amendments.filter((a) => a.orgId === input.org.id && a.status === "active");
  const orgAmendments = own
    .filter((a) => a.appliesTo === null)
    .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1))
    .map(slot);
  const withheld = { editionMismatch: 0, unkeyedFamily: 0 };
  const items: BureauContentProjection["items"] = [];
  const sorted = [...input.items].sort((a, b) => (a.id < b.id ? -1 : 1));
  for (const item of sorted) {
    if (item.edition !== null) {
      const adopted = adoptedEdition(input.profile, item.family);
      if (adopted === null) {
        withheld.unkeyedFamily++;
        continue;
      }
      if (adopted !== item.edition) {
        withheld.editionMismatch++;
        continue;
      }
    }
    const attached = own
      .filter(
        (a) =>
          a.appliesTo !== null &&
          a.appliesTo.trim().toLowerCase() === item.family.trim().toLowerCase(),
      )
      .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1))
      .map(slot);
    items.push({ item, amendments: attached });
  }
  return { orgId: input.org.id, orgName: input.org.name, items, orgAmendments, withheld };
}

/* ── C-III-3: drill-session machinery (capture is Stage 4's) ────── */

/** A drill-night SESSION (C-III-3's machinery half): the object a
 *  training night is recorded against. Content is REFERENCED,
 *  never authored (contentFamily + contentRef name an item in the
 *  content lane's families — Tailboard Talk · Company Drill); the
 *  group is the spec as evaluated at open (the evaluated seat set
 *  freezes onto the attendance rows at open — later roster churn
 *  never rewrites a held session's roster). */
export interface BureauDrillSession {
  id: string;
  orgId: string;
  orderRef: string | null;
  stationId: string | null;
  crewId: string | null;
  /** YYYY-MM-DD — the night the session is held. */
  scheduledFor: string;
  contentFamily: string;
  contentRef: string;
  groupSpec: BureauGroupSpec;
  status: "open" | "closed";
  openedBy: string;
  openedAt: string;
  closedBy: string | null;
  closedAt: string | null;
  createdAt: string;
}

/** One attendance fact: the member was on the session's roster;
 *  present is null until the night is recorded (an unrecorded
 *  roster is what blocks close — a session closes with a COMPLETE
 *  record or not at all). */
export interface BureauSessionAttendance {
  id: string;
  sessionId: string;
  orgId: string;
  seatId: string;
  present: boolean | null;
  recordedBy: string | null;
  recordedAt: string | null;
  createdAt: string;
}

/** F-B's seam, exactly as far as it builds: a completion CAPTURED
 *  against the session as the department's own record-keeping —
 *  who completed what content, when, recorded by whom. There is
 *  deliberately NO evaluator, signoff, score, or judgment field:
 *  the Desk records the department's acts, it never signs (R-2),
 *  and the record's final shape is C-I-1's unfiled design — the
 *  (org · session · seat) keying is what Stage 4's C-I-2 landing
 *  consumes. */
export interface BureauSessionCompletion {
  id: string;
  sessionId: string;
  orgId: string;
  seatId: string;
  contentRef: string;
  recordedBy: string;
  recordedAt: string;
  createdAt: string;
}

export interface BureauSessionCompleteness {
  rosterCount: number;
  markedCount: number;
  unmarkedSeatIds: string[];
  presentCount: number;
  absentCount: number;
  completionCount: number;
  /** Present members with no completion captured — a final,
   *  legitimate fact (attended, did not complete), surfaced on
   *  the record rather than hidden by it. */
  presentWithoutCompletion: string[];
  /** Completions captured for members marked absent — an
   *  inconsistency the record SURFACES (the console records
   *  facts; it does not adjudicate the department's night). */
  completionWithoutPresence: string[];
  /** Closable = every roster row carries an attendance fact. */
  closable: boolean;
}

export function sessionCompleteness(input: {
  session: BureauDrillSession;
  attendance: BureauSessionAttendance[];
  completions: BureauSessionCompletion[];
}): BureauSessionCompleteness {
  const att = input.attendance.filter((a) => a.sessionId === input.session.id);
  const comp = input.completions.filter((c) => c.sessionId === input.session.id);
  const unmarkedSeatIds = att.filter((a) => a.present === null).map((a) => a.seatId);
  const presentIds = new Set(att.filter((a) => a.present === true).map((a) => a.seatId));
  const absentIds = new Set(att.filter((a) => a.present === false).map((a) => a.seatId));
  const completedIds = new Set(comp.map((c) => c.seatId));
  return {
    rosterCount: att.length,
    markedCount: att.length - unmarkedSeatIds.length,
    unmarkedSeatIds,
    presentCount: presentIds.size,
    absentCount: absentIds.size,
    completionCount: comp.length,
    presentWithoutCompletion: [...presentIds].filter((id) => !completedIds.has(id)),
    completionWithoutPresence: [...completedIds].filter((id) => absentIds.has(id)),
    closable: input.session.status === "open" && unmarkedSeatIds.length === 0,
  };
}

/* ══ Stage 4 — rendering machinery (Oct 27, 2026) ═══════════════════
 *
 * The console's first rendered surfaces (app/bureau/*) consume the
 * seam reads of Stages 1–3. This section holds the pure decisions
 * those surfaces render: which rows lead the officer dashboard (D4:
 * actionable rows first), what the member's mirror must SAY about
 * their officer-visibility state (A-N8), and the Desk catalog as
 * content-projection descriptors (the Stage 3 wiring debt). No new
 * reporting fact is computed here — every number a Stage 4 surface
 * prints was computed by readCohort / readMemberMirrorRow /
 * projectMemberContent under their own gates.
 */

/** The D4 dashboard order (Business Case Assessment D4, via the
 *  Build Plan §3 Stage 4): actionable rows first. A row is
 *  actionable when the TO can still change its outcome:
 *    1. seats not yet activated (assigned — activation is the act);
 *    2. activated members with no measured run yet (Desk Check
 *       "No runs yet" — the measured round is the act);
 *    3. measured members, stalest activity first (the member who
 *       has been quiet longest leads), name as the tie-break.
 *  Pure and non-mutating: the input array is the seam's; the
 *  dashboard's order is a presentation decision, never a fact. */
export function orderDashboardRows(rows: BureauNamedRow[]): BureauNamedRow[] {
  const group = (r: BureauNamedRow): number => {
    if (r.activationStatus !== "activated") return 0;
    if (r.deskCheck === "No runs yet") return 1;
    return 2;
  };
  return [...rows].sort((a, b) => {
    const g = group(a) - group(b);
    if (g !== 0) return g;
    if (group(a) === 2) {
      const la = a.lastActiveDate ?? "";
      const lb = b.lastActiveDate ?? "";
      if (la !== lb) return la < lb ? -1 : 1;
    }
    return a.memberName.localeCompare(b.memberName);
  });
}

/** A-N8 (Stage 1 Panel condition, carried by Stages 2–3, CHARGED
 *  to Stage 4): the member's mirror must STATE the member's
 *  officer-visibility state — including the aggregate-only case —
 *  and, under v2+, which runs counted. This function decides the
 *  state from the same facts the seam's consent join reads, so the
 *  statement can never promise visibility the join does not grant:
 *    · "named" — an ACTIVE consent record at FIELD_LIST_VERSION
 *      stands for this seat and the org is not paused: the officer
 *      read carries this member's six-field row, and the runs that
 *      count toward it are THIS SEAT's seat-tagged runs on the
 *      title only (the v2 statement the condition requires).
 *    · "aggregate_only" — the seat is activated but no active
 *      consent at the current version stands (never accepted,
 *      left, or superseded): officers see cohort counts only; no
 *      named row exists for this member.
 *    · "paused" — the org's consent-incident pause stands: named
 *      reporting is halted regardless of consent; counts only.
 *    · "not_activated" — the seat is not activated yet; there is
 *      no row to see at any tier.
 *    · "closed" — the seat is revoked / refunded / left: closed
 *      seats project nothing.
 *  The state is a VISIBILITY fact about the officer read. The
 *  member's own mirror row is unaffected by it (the mirror is the
 *  member reading their own data — readMemberMirrorRow). */
export type MirrorVisibilityState =
  | "named"
  | "aggregate_only"
  | "paused"
  | "not_activated"
  | "closed";

export interface MirrorVisibility {
  state: MirrorVisibilityState;
  /** True exactly when the officer named-tier read can carry this
   *  member's row (state "named"). */
  officerSeesNamedRow: boolean;
  /** The run set that counts toward the row under fieldlist_v2 —
   *  stated so the mirror can say WHICH runs counted (A-N8's
   *  second limb). A constant of the version, not a per-member
   *  fact: this seat's seat-tagged runs on the seat's title. */
  countedRunsBasis: "seat_tagged_title_runs";
  /** The consent version the named state was joined at — null in
   *  every non-named state. */
  consentVersion: string | null;
}

export function mirrorVisibility(input: {
  seat: BureauSeat;
  consents: BureauConsentRecord[];
  org: BureauOrg;
}): MirrorVisibility {
  const base = {
    officerSeesNamedRow: false,
    countedRunsBasis: "seat_tagged_title_runs" as const,
    consentVersion: null as string | null,
  };
  const { seat, org } = input;
  if (seat.status === "revoked" || seat.status === "refunded") {
    return { ...base, state: "closed" };
  }
  if (org.paused) return { ...base, state: "paused" };
  if (seat.status !== "activated") return { ...base, state: "not_activated" };
  const active = input.consents.find(
    (c) =>
      c.seatId === seat.id &&
      c.memberUserId === seat.memberUserId &&
      c.status === "active" &&
      c.fieldListVersion === FIELD_LIST_VERSION,
  );
  if (!active) return { ...base, state: "aggregate_only" };
  return {
    state: "named",
    officerSeesNamedRow: true,
    countedRunsBasis: "seat_tagged_title_runs",
    consentVersion: active.fieldListVersion,
  };
}

/** The Desk catalog as content-projection descriptors (Stage 3
 *  audit NOT-TESTED-4: "real Desk catalog through the projection —
 *  Stage 4 wires it"). The content lanes own the catalog; this is
 *  the wiring: each cert's Study Guide and Exam System (the two
 *  content-bearing packet forms) become one descriptor, keyed by
 *  the cert's code basis of record — family + edition transcribed
 *  from the estate's standards (ICC FI-I/II: 2021 IFC · NFPA CFI:
 *  NFPA 1030 (2024) · FF-I/II: NFPA 1010 (2024)). The EMT desk
 *  carries edition null: the NREMT basis makes no code-edition
 *  claim, so its items are not edition-keyed (the projection's own
 *  semantics: edition null = no edition claim). Upgrade variants,
 *  bundles, and non-content products are offers, not slottable
 *  content, and never become descriptors. Deterministic order (the
 *  projection sorts again internally). */
export const CERT_CODE_BASIS: Record<CertSlug, { family: string; edition: string | null }> = {
  fi1: { family: "IFC", edition: "2021" },
  fi2: { family: "IFC", edition: "2021" },
  cfi: { family: "NFPA 1030", edition: "2024" },
  ff1: { family: "NFPA 1010", edition: "2024" },
  ff2: { family: "NFPA 1010", edition: "2024" },
  emt: { family: "NREMT", edition: null },
};

export function deskContentItems(): BureauContentItem[] {
  const items: BureauContentItem[] = [];
  for (const p of PRODUCTS) {
    if (!p.cert) continue;
    if (p.slug !== `${p.cert}-guide` && p.slug !== `${p.cert}-system`) continue;
    const basis = CERT_CODE_BASIS[p.cert];
    items.push({ id: p.slug, title: p.name, family: basis.family, edition: basis.edition });
  }
  return items.sort((a, b) => (a.id < b.id ? -1 : 1));
}
