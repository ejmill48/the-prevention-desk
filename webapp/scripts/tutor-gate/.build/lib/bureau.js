import { PRODUCTS, productBySlug } from "./products.js";
import { readinessForCert } from "./readiness.server.js";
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
export const FIELD_LISTS = {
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
export function officerVisibleTestDate(input) {
    if (!input.consent || input.consent.status !== "active")
        return null;
    if (input.consent.fieldListVersion !== "fieldlist_v3")
        return null;
    return input.memberTestDate;
}
/** The R-5 consent gate: the set of members an aggregate may be
 *  computed over — active consent at fieldlist_v3, this org, no
 *  one else. Prior-version members are absent from the set, so
 *  neither new v3 datum (test date · module aggregate) exists for
 *  them at any grain. */
export function v3ConsentedMemberIds(consents, orgId) {
    return new Set(consents
        .filter((c) => c.orgId === orgId && c.status === "active" && c.fieldListVersion === "fieldlist_v3")
        .map((c) => c.memberUserId));
}
/** Whether a recorded aggregate is LAWFUL under R-5: computed over
 *  at least one v3-consented member (an aggregate over zero
 *  consented members is not a zero — the datum does not exist),
 *  and completed never exceeds consented. */
export function moduleAggregateLawful(a) {
    return a.consentedMembers > 0 && a.completedMembers >= 0 && a.completedMembers <= a.consentedMembers;
}
/** The R-6 gate: the plan-framing key for an officer's read — the
 *  seat's plan identity, returned ONLY when the member's ACTIVE
 *  consent record carries fieldlist_v3. Under any other version
 *  the framing basis does not exist (null), even if the seat
 *  carries a plan label: prior-version records stand as written
 *  and are never silently upgraded into a framed rendering. */
export function planFramingKey(input) {
    if (!input.consent || input.consent.status !== "active")
        return null;
    if (input.consent.fieldListVersion !== "fieldlist_v3")
        return null;
    return input.seat.planLabel;
}
/** The 3b consent gate: a completion state/percentage EXISTS only
 *  where the member's ACTIVE consent record carries fieldlist_v3.
 *  Prior-version members have no completion state at any surface,
 *  and this gate derives none for them by default. */
export function planCompletionFor(input) {
    if (!input.consent || input.consent.status !== "active")
        return null;
    if (input.consent.fieldListVersion !== "fieldlist_v3")
        return null;
    return input.completion;
}
export function assignmentCompletionFor(input) {
    if (!input.consent || input.consent.status !== "active")
        return null;
    if (input.consent.fieldListVersion !== "fieldlist_v3")
        return null;
    return input.completion;
}
export function sectionCompletionFor(input) {
    if (!input.consent || input.consent.status !== "active")
        return null;
    if (input.consent.fieldListVersion !== "fieldlist_v3")
        return null;
    return input.completion;
}
/** STOP-3e's data basis (R-6, signed Oct 27, 2026): drift is
 *  computable from exactly three v3-consented facts — the plan
 *  identity (3a), the plan completion state (3b), and the
 *  consented test date (STOP-1) — measured against "now" by
 *  whichever stage owns the alerting surface (Stage 6 step 3).
 *  This gate assembles the basis for v3 members only; it computes
 *  no drift and fires no alert at Stage 2. */
export function driftBasisFor(input) {
    const planLabel = planFramingKey({ consent: input.consent, seat: input.seat });
    if (!planLabel)
        return null;
    const completion = planCompletionFor({ consent: input.consent, completion: input.completion });
    if (!completion)
        return null;
    const testDate = officerVisibleTestDate({ consent: input.consent, memberTestDate: input.memberTestDate });
    if (!testDate)
        return null;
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
];
/** The keying function (C-II-3's closing test, at data depth):
 *  the edition THIS org adopted for a code family, or null — an
 *  org with no stated edition for the family has no edition to
 *  key against, and a later stage must treat null as "not keyed
 *  for this org", never as a default edition. */
export function adoptedEdition(profile, family) {
    if (!profile)
        return null;
    const hit = profile.adoptedCodes.find((c) => c.family.trim().toLowerCase() === family.trim().toLowerCase());
    return hit ? hit.edition : null;
}
export function emptySnapshot() {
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
export function rowCoversMode(slug, mode, cert) {
    if (mode === "sample" || mode === "simtaste")
        return false;
    if (mode === "sim" || mode === "cite") {
        return slug === "all-access" || productBySlug(slug)?.kind === "plus_term";
    }
    // mode === "system"
    if (slug === `${cert}-system` || slug === `${cert}-system-upgrade`)
        return true;
    if (slug === `${cert}-exam-room-kit`)
        return true;
    if (slug === "all-access")
        return true;
    if (productBySlug(slug)?.kind === "plus_term")
        return true;
    if ((cert === "fi1" || cert === "fi2") && (slug === "systems-bundle" || slug === "career-track")) {
        return true;
    }
    if (cert === "emt" &&
        (slug === "emt-voucher-bundle" ||
            slug === "emt-material-tee-bundle" ||
            slug === "emt-material-crew-bundle" ||
            slug === "emt-full-boat-bundle")) {
        return true;
    }
    return false;
}
function isActiveRow(e, now) {
    const t = now.getTime();
    if (new Date(e.startsAt).getTime() > t)
        return false;
    if (e.expiresAt && new Date(e.expiresAt).getTime() <= t)
        return false;
    return true;
}
/** A seat covers a run only in its one title's System mode: crew seats
 *  ARE Exam System grants (reconciliation §F), so a seat row never
 *  covers sim/cite — a PLUS-bought Timed Run is personal even for a
 *  seat holder (F-1 rule 3). */
function seatCoversMode(seat, mode, cert) {
    return mode === "system" && seat.cert === cert && seat.status === "activated";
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
export function resolveAttemptTag(input) {
    const now = input.now ?? new Date();
    const covering = input.entitlements.filter((e) => isActiveRow(e, now) && rowCoversMode(e.productSlug, input.mode, input.cert));
    let seat = null;
    for (const row of covering) {
        if (row.source !== "admin" || !row.orderId)
            continue;
        const found = input.seats.find((s) => s.orderRef === row.orderId &&
            s.memberUserId === input.userId &&
            seatCoversMode(s, input.mode, input.cert));
        if (found) {
            seat = found;
            break;
        }
    }
    const seatRowIds = new Set(seat
        ? covering
            .filter((r) => r.source === "admin" && r.orderId === seat.orderRef)
            .map((r) => r.id)
        : []);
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
export function resolveDiagnosticTag(input) {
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
function inPeriod(iso, period) {
    return iso >= period.start && iso < period.end;
}
function dateOf(iso) {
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
export function seatTaggedTitleActivity(seat, attempts, diagnosticRuns) {
    const seatTitleAttempts = attempts.filter((a) => a.userId === seat.memberUserId &&
        a.entitlementSource === "seat" &&
        a.seatId === seat.id &&
        a.cert === seat.cert);
    const seatDiagnosticRuns = diagnosticRuns.filter((d) => d.userId === seat.memberUserId &&
        d.entitlementSource === "seat" &&
        d.seatId === seat.id &&
        d.cert === seat.cert);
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
export function projectNamedRow(input) {
    const seatReadiness = input.seat.cert
        ? readinessForCert(input.seatTitleAttempts, input.seat.cert)
        : null;
    let lastActiveAt = null;
    for (const a of input.seatTitleAttempts) {
        if (!lastActiveAt || a.createdAt > lastActiveAt)
            lastActiveAt = a.createdAt;
    }
    for (const d of input.seatDiagnosticRuns) {
        if (!lastActiveAt || d.createdAt > lastActiveAt)
            lastActiveAt = d.createdAt;
    }
    return {
        memberName: input.seat.memberName ?? "",
        title: input.seat.title ?? "",
        activationStatus: input.seat.status,
        activationDate: input.seat.activationAt ? dateOf(input.seat.activationAt) : null,
        measuredRuns: input.seatRunsInPeriod,
        lastActiveDate: lastActiveAt ? dateOf(lastActiveAt) : null,
        deskCheck: seatReadiness ? seatReadiness.verdict : "No runs yet",
        weakestDomain: seatReadiness && seatReadiness.measuredRuns > 0
            ? (seatReadiness.weakest?.domain ?? null)
            : null,
    };
}
function seatRunsFor(seat, attempts, diagnosticRuns, period) {
    // N-7 alignment (Build Plan G-1 addendum, decided in Stage 2's
    // read-path pass, Oct 27, 2026): the seat-tagged-title set is
    // STRICT everywhere it is counted — seatId match AND the run's
    // member is THIS seat's member AND the run's cert is the seat's
    // title. Earlier counters trusted the seatId alone; a hand-fed
    // row carrying this seat's id under another member or another
    // cert counted here and nowhere else. One definition now:
    // seatTaggedTitleActivity's set, counted in the period.
    const { seatTitleAttempts, seatDiagnosticRuns } = seatTaggedTitleActivity(seat, attempts, diagnosticRuns);
    let n = 0;
    for (const a of seatTitleAttempts)
        if (inPeriod(a.createdAt, period))
            n++;
    for (const d of seatDiagnosticRuns)
        if (inPeriod(d.createdAt, period))
            n++;
    return n;
}
function activatedIn(seat, period) {
    // Roster membership for a period: activated at or before period end
    // and not revoked/refunded before period end. (Leave/revocation
    // mid-period removes the member from NAMED rows forward via the
    // consent join; the roster count here is the §6.1 "activated
    // members in cohort for period".)
    if (!seat.activationAt)
        return false;
    if (seat.activationAt >= period.end)
        return false;
    if (seat.revokedAt && seat.revokedAt < period.end)
        return false;
    return true;
}
export function readCohort(input) {
    const { org, seats, consents, attempts, diagnosticRuns, period } = input;
    const gatesFired = [];
    const counts = {
        seatsPurchased: seats.length,
        seatsAssigned: seats.filter((s) => s.status !== "unassigned" && s.status !== "refunded").length,
        seatsActivated: seats.filter((s) => s.status === "activated").length,
    };
    const roster = seats.filter((s) => activatedIn(s, period));
    const n = roster.length;
    const memberIds = new Set(roster.map((s) => s.memberUserId).filter(Boolean));
    // Consent join FIRST (Scope §6.1): a member is in the named
    // relation only with an ACTIVE consent record at the current field
    // list version for their seat. Absent from the relation — never
    // filtered at render.
    const consentedSeatIds = new Set(consents
        .filter((c) => c.status === "active" && c.fieldListVersion === FIELD_LIST_VERSION)
        .map((c) => c.seatId));
    const namedSeats = roster.filter((s) => consentedSeatIds.has(s.id));
    // Churn: roster change vs the comparison period (§6.1).
    let churn = null;
    if (input.comparisonPeriod) {
        const before = new Set(seats
            .filter((s) => activatedIn(s, input.comparisonPeriod))
            .map((s) => s.memberUserId)
            .filter(Boolean));
        const nowSet = new Set(roster.map((s) => s.memberUserId).filter(Boolean));
        churn = 0;
        for (const id of nowSet)
            if (!before.has(id))
                churn++;
        for (const id of before)
            if (!nowSet.has(id))
                churn++;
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
    const strictSeatRuns = new Set();
    for (const seat of roster) {
        const { seatTitleAttempts, seatDiagnosticRuns } = seatTaggedTitleActivity(seat, attempts, diagnosticRuns);
        for (const a of seatTitleAttempts)
            strictSeatRuns.add(a);
        for (const d of seatDiagnosticRuns)
            strictSeatRuns.add(d);
    }
    const countRuns = (p) => {
        let m = 0;
        let amb = 0;
        let unt = 0;
        for (const a of attempts) {
            if (!a.userId || !memberIds.has(a.userId) || !inPeriod(a.createdAt, p))
                continue;
            if (a.entitlementSource === "seat") {
                if (strictSeatRuns.has(a))
                    m++;
            }
            else if (a.entitlementSource === "ambiguous")
                amb++;
            else if (a.entitlementSource == null)
                unt++;
        }
        for (const d of diagnosticRuns) {
            if (!memberIds.has(d.userId) || !inPeriod(d.createdAt, p))
                continue;
            if (d.entitlementSource === "seat") {
                if (strictSeatRuns.has(d))
                    m++;
            }
            else if (d.entitlementSource === "ambiguous")
                amb++;
            else if (d.entitlementSource == null)
                unt++;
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
    const paceDistribution = {};
    for (const seat of namedSeats) {
        if (!seat.cert)
            continue;
        const { seatTitleAttempts } = seatTaggedTitleActivity(seat, attempts, diagnosticRuns);
        const verdict = readinessForCert(seatTitleAttempts, seat.cert).verdict;
        paceDistribution[verdict] = (paceDistribution[verdict] ?? 0) + 1;
    }
    let deltaMeasuredRuns = null;
    if (input.comparisonPeriod) {
        const prev = countRuns(input.comparisonPeriod);
        deltaMeasuredRuns = measuredRuns - prev.m;
        if (churn !== null && churn < 3) {
            // Levels only — the delta is nulled at the seam (§6.1).
            deltaMeasuredRuns = null;
            gatesFired.push({ gate: "churn_lt_3_delta_nulled", count: churn });
        }
    }
    const aggregates = {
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
        if (n < 5)
            gatesFired.push({ gate: "threshold_n_lt_5", count: n });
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
    const rows = namedSeats.map((seat) => {
        const { seatTitleAttempts, seatDiagnosticRuns } = seatTaggedTitleActivity(seat, attempts, diagnosticRuns);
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
    const cellMembers = new Map();
    for (const seat of namedSeats) {
        const domains = new Set();
        // N-7: domain cells group the STRICT seat-tagged-title set —
        // the same attempts seatTaggedTitleActivity admits for this
        // seat (member + cert verified), never seatId alone.
        const { seatTitleAttempts } = seatTaggedTitleActivity(seat, attempts, diagnosticRuns);
        for (const a of seatTitleAttempts) {
            if (inPeriod(a.createdAt, period)) {
                for (const d of a.domainScores)
                    domains.add(d.domain);
            }
        }
        for (const domain of domains) {
            const set = cellMembers.get(domain) ?? new Set();
            set.add(seat.id);
            cellMembers.set(domain, set);
        }
    }
    const domainCells = [...cellMembers.entries()]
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
export function exportCohortRead(read) {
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
export function readMemberMirrorRow(input) {
    const { seat } = input;
    if (seat.memberUserId !== input.userId)
        return null;
    const { seatTitleAttempts, seatDiagnosticRuns } = seatTaggedTitleActivity(seat, input.memberAttempts, input.diagnosticRuns);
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
export function peerDistribution(input) {
    if (input.eligibleOrgIds.length < 10)
        return null;
    const total = {};
    for (const orgId of input.eligibleOrgIds) {
        const dist = input.distributions.get(orgId);
        if (!dist)
            continue;
        for (const [verdict, count] of Object.entries(dist)) {
            const key = verdict;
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
export function activeOfficerGrant(snapshot, officerUserId, orgId, now = new Date()) {
    return (snapshot.officerGrants.find((g) => g.officerUserId === officerUserId &&
        g.orgId === orgId &&
        g.status === "active" &&
        (!g.expiresAt || new Date(g.expiresAt).getTime() > now.getTime())) ?? null);
}
/* ── Stage 2: title resolution · roster import · reconciliation ─── */
/** The six cert slugs, as a local const: this module deliberately
 *  does NOT import ./certs (the Stage 1 harness transpiles this
 *  file replacing only ./products and ./readiness.server; a new
 *  import would break that proven pattern for no gain — the cert
 *  set is closed and changes only by a catalog ruling). */
export const BUREAU_CERT_SLUGS = ["fi1", "fi2", "cfi", "ff1", "ff2", "emt"];
/** Title resolution (S0-2 §2.2): a roster title resolves to a cert
 *  by matching the title against the cert's Exam System product
 *  name in the catalog (the name members buy under), with the
 *  " — Exam System" suffix optional. Exact-normalized match only:
 *  an unknown title resolves null, and a title matching MORE than
 *  one cert resolves null — never split, never guessed (the row
 *  is excluded with its reason, per the import contract). */
export function resolveTitleToCert(title) {
    const norm = (t) => t.trim().toLowerCase().replace(/\s+/g, " ").replace(/\s*—\s*exam system$/, "");
    const wanted = norm(title);
    if (!wanted)
        return null;
    const hits = [];
    for (const cert of BUREAU_CERT_SLUGS) {
        const product = PRODUCTS.find((pr) => pr.slug === `${cert}-system`);
        if (product && norm(product.name) === wanted)
            hits.push(cert);
    }
    // The CFI desk's product name is the pre-rebase label ("NFPA
    // CFI-I — Exam System", lib/certs.ts CFI_PRE_REBASE_LABEL era)
    // while the credential's name of record — the title a roster
    // carries — is "NFPA Certified Fire Inspector". Both resolve;
    // the alias dies with the re-base flip that renames the desk.
    if (wanted === "nfpa certified fire inspector" && !hits.includes("cfi")) {
        hits.push("cfi");
    }
    return hits.length === 1 ? hits[0] : null;
}
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
/** The S0-2 import validation — PURE, and run identically for the
 *  dry run and the commit (the report the officer sees IS the
 *  report the commit acts on). Validation never creates anything:
 *  the commit is a separate act in lib/bureau.server.ts that
 *  takes this report's ok rows only, minus any rows the officer
 *  excludes by recorded act. */
export function validateRosterImport(input) {
    const verdicts = [];
    const warnings = [];
    const seenEmailCert = new Map();
    const seenEmail = new Map();
    const stationsUsed = new Set();
    const stationsUnused = new Set();
    input.rows.forEach((row, i) => {
        const line = i + 2; // header is line 1
        const name = (row.name ?? "").trim();
        const email = (row.email ?? "").trim().toLowerCase();
        const title = (row.title ?? "").trim();
        let error = null;
        let detail = null;
        let cert = null;
        if (row.station && row.station.trim()) {
            const st = row.station.trim();
            if (input.stations.some((x) => x.name.trim().toLowerCase() === st.toLowerCase())) {
                stationsUsed.add(st);
            }
            else
                stationsUnused.add(st);
        }
        if (!name)
            error = "MISSING_NAME";
        else if (!EMAIL_RE.test(email))
            error = "BAD_EMAIL";
        else if (!title)
            error = "UNKNOWN_TITLE";
        else if (title.includes(";") || title.includes("|")) {
            // A row naming more than one title is never split or guessed.
            error = "MULTI_TITLE";
        }
        else {
            cert = resolveTitleToCert(title);
            if (!cert)
                error = "UNKNOWN_TITLE";
        }
        if (!error && cert) {
            const key = `${email}|${cert}`;
            if (seenEmailCert.has(key)) {
                error = "DUP_IN_FILE";
                detail = `lines ${seenEmailCert.get(key)} and ${line}`;
            }
            else {
                seenEmailCert.set(key, line);
                const prior = seenEmail.get(email);
                if (prior && prior.cert !== cert) {
                    warnings.push({ line, code: "DUP_EMAIL_DIFF_TITLE", detail: `also line ${prior.line}` });
                }
                if (!prior)
                    seenEmail.set(email, { line, cert });
                const seated = input.existingSeats.find((s) => s.memberEmail?.toLowerCase() === email &&
                    s.cert === cert &&
                    s.status !== "unassigned" &&
                    s.status !== "refunded");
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
export function reconcileOrder(input) {
    const now = input.now ?? new Date();
    const seats = input.snapshot.seats.filter((s) => s.orderRef === input.orderRef && s.status === "activated");
    const mismatches = [];
    let liveRows = 0;
    const seatedUserIds = new Set(seats.map((s) => s.memberUserId).filter(Boolean));
    for (const seat of seats) {
        const rows = input.entitlements.filter((e) => e.userId === seat.memberUserId &&
            e.source === "admin" &&
            e.orderId === input.orderRef &&
            isActiveRow(e, now));
        liveRows += rows.length;
        if (rows.length !== 1) {
            mismatches.push({
                kind: "seat_without_row",
                detail: `seat ${seat.id} holds ${rows.length} live rows`,
            });
        }
    }
    for (const e of input.entitlements) {
        if (e.source !== "admin" || e.orderId !== input.orderRef || !isActiveRow(e, now))
            continue;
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
const CLOSED_SEAT_STATUSES = ["revoked", "refunded"];
function normDim(v) {
    return v.trim().toLowerCase();
}
/** The exact member set of a group spec over an org's roster —
 *  deterministic (seatNo, then id). Closed seats (revoked ·
 *  refunded) are never in a group: assignment operates on the live
 *  roster. Cross-org seats are excluded on the query itself. */
export function evaluateGroup(snapshot, orgId, spec) {
    const rankSet = spec.ranks ? new Set(spec.ranks.map(normDim)) : null;
    const shiftSet = spec.shifts ? new Set(spec.shifts.map(normDim)) : null;
    const named = spec.seatIds ? new Set(spec.seatIds) : null;
    const matched = snapshot.seats.filter((s) => {
        if (s.orgId !== orgId)
            return false;
        if (CLOSED_SEAT_STATUSES.includes(s.status))
            return false;
        if (named && named.has(s.id))
            return true;
        if (rankSet && (s.rank === null || !rankSet.has(normDim(s.rank))))
            return false;
        if (shiftSet && (s.shift === null || !shiftSet.has(normDim(s.shift))))
            return false;
        if (spec.stationId !== undefined && s.stationId !== spec.stationId)
            return false;
        if (spec.crewId !== undefined && s.crewId !== spec.crewId)
            return false;
        return true;
    });
    return matched.sort((a, b) => a.seatNo - b.seatNo || (a.id < b.id ? -1 : 1));
}
export function readCohortFormation(snapshot, orderRef) {
    const order = snapshot.orders.find((o) => o.orderRef === orderRef);
    if (!order)
        return null;
    // Org-scoped on the query itself (the Stage 2/3 discipline): a
    // seat naming this orderRef from another org is corrupt data
    // and does not exist to this read.
    const seats = snapshot.seats
        .filter((s) => s.orderRef === orderRef && s.orgId === order.orgId)
        .sort((a, b) => a.seatNo - b.seatNo || (a.id < b.id ? -1 : 1));
    const stationName = (id) => id === null ? null : (snapshot.stations.find((s) => s.id === id)?.name ?? null);
    const crewName = (id) => id === null ? null : (snapshot.crews.find((c) => c.id === id)?.name ?? null);
    const byNode = new Map();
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
        if (seat.status === "unassigned")
            node.counts.unassigned++;
        else if (seat.status === "assigned_unactivated")
            node.counts.assignedUnactivated++;
        else if (seat.status === "activated")
            node.counts.activated++;
        else
            node.counts.closed++;
    }
    const nodes = [...byNode.values()].sort((a, b) => {
        const ka = `${a.stationName ?? ""}|${a.crewName ?? ""}`;
        const kb = `${b.stationName ?? ""}|${b.crewName ?? ""}`;
        return ka < kb ? -1 : ka > kb ? 1 : 0;
    });
    return { orderRef, orgId: order.orgId, seatCount: seats.length, nodes };
}
export function classActivationList(snapshot, orderRef) {
    const order = snapshot.orders.find((o) => o.orderRef === orderRef);
    if (!order || order.productFamily !== "class_pass")
        return null;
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
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export function validateClassList(input) {
    const existingEmails = new Set(input.existing.map((e) => e.memberEmail.trim().toLowerCase()));
    const seen = new Map();
    const verdicts = [];
    let okRows = 0;
    input.rows.forEach((row, i) => {
        // Line numbers count the header row (S0-2's CSV form: the first
        // row is a header) — the first data row is line 2, exactly as
        // the roster import's verdicts number them.
        const line = i + 2;
        const name = (row.name ?? "").trim();
        const email = (row.email ?? "").trim();
        let error = null;
        if (!name)
            error = "MISSING_NAME";
        else if (!EMAIL_SHAPE.test(email))
            error = "BAD_EMAIL";
        else if (seen.has(email.toLowerCase()))
            error = "DUP_IN_FILE";
        else if (existingEmails.has(email.toLowerCase()))
            error = "ALREADY_LISTED";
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
/** Ingestion validation for the department's SOP/SOG set + local
 *  amendments (C-II-2's build limb, over Stage 2's registration
 *  home). Same two-phase discipline as the S0-2 roster contract:
 *  validate-all first, nothing writes, every failure named by
 *  line — never a silent drop. Ingested rows BECOME
 *  BureauAmendment records (the org-scoped home Stage 2 built);
 *  ingestion adds no second store. */
export function validateDocumentIngest(rows) {
    const seen = new Set();
    const verdicts = [];
    let okRows = 0;
    rows.forEach((row, i) => {
        const line = i + 2; // header-inclusive, as the roster contract
        const kind = (row.kind ?? "").trim();
        const title = (row.title ?? "").trim();
        const body = (row.body ?? "").trim();
        let error = null;
        if (!title)
            error = "MISSING_TITLE";
        else if (!body)
            error = "MISSING_BODY";
        else if (kind !== "sop_sog_reference" && kind !== "local_amendment")
            error = "BAD_KIND";
        else if (seen.has(`${kind}|${title.toLowerCase()}`))
            error = "DUP_IN_FILE";
        if (!error) {
            okRows++;
            seen.add(`${kind}|${title.toLowerCase()}`);
        }
        verdicts.push({ line, ok: !error, error });
    });
    return { rowsReceived: rows.length, okRows, verdicts };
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
export function projectMemberContent(input) {
    const slot = (a) => ({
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
    const items = [];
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
            .filter((a) => a.appliesTo !== null &&
            a.appliesTo.trim().toLowerCase() === item.family.trim().toLowerCase())
            .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1))
            .map(slot);
        items.push({ item, amendments: attached });
    }
    return { orgId: input.org.id, orgName: input.org.name, items, orgAmendments, withheld };
}
export function sessionCompleteness(input) {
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
