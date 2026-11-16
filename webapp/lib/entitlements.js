"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TD_MEMBER_SEAT_DISCOUNT_RATE = exports.RETIRED_PLUS10_SCOPE_SLUGS = exports.LADDER_RUNGS = exports.TRAINING_DIVISION_MEMBERSHIP_SLUG = exports.FIELD_MODE_SLUG = exports.DIAGNOSTIC_SLUGS = exports.FF1_SYSTEM_DIRECT_SLUGS = exports.MEMBER_LABEL_TEXT = void 0;
exports.isActive = isActive;
exports.activeEntitlements = activeEntitlements;
exports.ownsProduct = ownsProduct;
exports.isPlusCarryingSlug = isPlusCarryingSlug;
exports.isPlus = isPlus;
exports.isPaidMember = isPaidMember;
exports.memberAccessClass = memberAccessClass;
exports.memberLabel = memberLabel;
exports.ownerCompSignatureSlugs = ownerCompSignatureSlugs;
exports.isOwnerCompRecord = isOwnerCompRecord;
exports.isSystemMembershipFenced = isSystemMembershipFenced;
exports.canAccessSystem = canAccessSystem;
exports.ownsFf1SystemDirect = ownsFf1SystemDirect;
exports.canAccessSim = canAccessSim;
exports.canAccessArchives = canAccessArchives;
exports.canFieldMode = canFieldMode;
exports.hasFieldModeSectionCarry = hasFieldModeSectionCarry;
exports.hasTrainingDivisionMembership = hasTrainingDivisionMembership;
exports.hasStudioConfiguratorGrandfather = hasStudioConfiguratorGrandfather;
exports.canAccessInspectionScenario = canAccessInspectionScenario;
exports.diagnosticSlugForEdition = diagnosticSlugForEdition;
exports.canAccessGauge = canAccessGauge;
exports.canAccessDiagnostic = canAccessDiagnostic;
exports.ladderRung = ladderRung;
exports.priceFor = priceFor;
exports.retiredPlus10TotalCents = retiredPlus10TotalCents;
exports.retiredPlus10Fence = retiredPlus10Fence;
exports.tdMemberSeatPriceCents = tdMemberSeatPriceCents;
exports.tdSeatPriceFor = tdSeatPriceFor;
exports.tdSeatDiscountFence = tdSeatDiscountFence;
const products_1 = require("./products");
/**
 * Pure entitlement logic — the same rules the Supabase RLS policies enforce in
 * production (see supabase/migrations/0001_init.sql). The label on an account
 * is ALWAYS computed from entitlements, never stored or hand-set.
 */
function isActive(e, now = new Date()) {
    const t = now.getTime();
    if (new Date(e.startsAt).getTime() > t)
        return false;
    if (e.expiresAt && new Date(e.expiresAt).getTime() <= t)
        return false;
    return true;
}
function activeEntitlements(list, now = new Date()) {
    return list.filter((e) => isActive(e, now));
}
function ownsProduct(list, slug, now = new Date()) {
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
function isPlusCarryingSlug(slug) {
    const p = (0, products_1.productBySlug)(slug);
    if (!p)
        return false;
    return p.kind === "plus_term" || p.kind === "td_membership";
}
/** PLUS member: an unexpired PLUS-carrying term entitlement (a PLUS
 *  term, or a Training Division membership — which contains PLUS). */
function isPlus(list, now = new Date()) {
    return list.some((e) => {
        if (!isActive(e, now))
            return false;
        return isPlusCarryingSlug(e.productSlug);
    });
}
/** The ACCESS predicate: the account holds any active entitlement at
 *  all. This is an access read, not the account label — AskTheDesk's
 *  study-scope mirror reads it because the server's study entitlement
 *  is "owners + PLUS" regardless of how the access arrived (a granted
 *  member studies exactly as a buyer does). The LABEL's truth-by-
 *  source rule is memberAccessClass below; do not "fix" this
 *  predicate into it, or granted members' faces would lock a scope
 *  the server admits them to. */
function isPaidMember(list, now = new Date()) {
    return activeEntitlements(list, now).length > 0;
}
function memberAccessClass(list, now = new Date(), opts = {}) {
    const active = activeEntitlements(list, now);
    if (active.length === 0)
        return "free";
    if (opts.ownerComp)
        return "owner";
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
exports.MEMBER_LABEL_TEXT = {
    owner: { status: "OWNER", badge: "Owner" },
    paid: { status: "PAID MEMBER", badge: "Paid Member" },
    granted: { status: "GRANTED MEMBER", badge: "Granted Member" },
    free: { status: "FREE MEMBER", badge: "Free Member" },
};
function memberLabel(list, now = new Date(), opts = {}) {
    return exports.MEMBER_LABEL_TEXT[memberAccessClass(list, now, opts)].status;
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
function ownerCompSignatureSlugs() {
    return [
        ...products_1.PRODUCTS.filter((p) => p.kind === "plus_term").map((p) => p.slug),
        "all-access",
    ];
}
function isOwnerCompRecord(rec) {
    if (rec.kind !== "owner-comp")
        return false;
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
function isSystemMembershipFenced(cert) {
    return false;
}
/** Paid Exam System access for a cert — the app-layer twin of the SQL policy:
 *  the cert's own system, the Systems Bundle (FI-I/FI-II, plus FF-I since
 *  the Nov 1, 2026 fence-frame widening documented at its clause below),
 *  All-Access, the Career Track (same scope), or an active PLUS membership
 *  (the paid practice layer). One deliberate divergence from the SQL text
 *  of record is documented at the Systems Bundle clause below. */
function canAccessSystem(list, cert, now = new Date()) {
    // The CFI fence's access limb stood here while the fence stood
    // (Review 002 Decision 1, Oct 26, 2026): neither unscoped clause
    // below opened the CFI Exam System pre-flip. It lifted at the
    // flip (Nov 9, 2026) with the fence whole — the two unscoped
    // guards read isSystemMembershipFenced, the fence's one
    // access-layer statement, defined directly above.
    if (!isSystemMembershipFenced(cert) && isPlus(list, now))
        return true;
    if (ownsProduct(list, `${cert}-system`, now))
        return true;
    // The Guide-Owner System Upgrade IS the cert's Exam System, bought at the
    // owner price — an upgrade entitlement opens the system exactly as the
    // system entitlement does (Hunt #4 H4-01, Oct 19, 2026: the webhook granted
    // the upgrade slug verbatim and this predicate — and the mirrored RLS
    // policy — refused it, stranding paid buyers at a locked door; migration
    // 0013 carries the matching RLS clause). Eligibility to RECEIVE an upgrade
    // grant is a separate question, enforced at grant time (the ladder fence
    // in lib/store.server.ts) — this predicate only states what an
    // entitlement in hand means.
    if (ownsProduct(list, `${cert}-system-upgrade`, now))
        return true;
    // The Gauge Owner Completion IS the cert's Exam System, bought at
    // the completion price (The Gauge, adopted Oct 29, 2026): a
    // gauge-upgrade entitlement opens the system exactly as the
    // system-upgrade entitlement above does. Eligibility to RECEIVE
    // the completion grant is the ladder fence's question
    // (LADDER_RUNGS below + lib/store.server.ts) — this predicate
    // only states what an entitlement in hand means. The mirrored
    // RLS clause is the sitting's scoping work, as with the clauses
    // above; this predicate is the governing seam meanwhile.
    if (ownsProduct(list, `${cert}-gauge-upgrade`, now))
        return true;
    // The Jump Bags and the EMT Voucher Bundle include their cert's Exam
    // System (Packet Integration catch, Oct 17, 2026: the profile already
    // handed those buyers an "Open the Exam System" link this predicate —
    // and the mirrored 0002 RLS policy — refused to honor).
    if (ownsProduct(list, `${cert}-exam-room-kit`, now))
        return true;
    // The EMT bundles that include the packet pair: the Voucher Bundle and
    // the material + shirt bundles (Option A, seat, Oct 22, 2026 — their
    // shirt leg is a component code and grants no content access itself).
    if (cert === "emt" &&
        (ownsProduct(list, "emt-voucher-bundle", now) ||
            ownsProduct(list, "emt-material-tee-bundle", now) ||
            ownsProduct(list, "emt-material-crew-bundle", now) ||
            ownsProduct(list, "emt-full-boat-bundle", now)))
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
    if ((cert === "fi1" || cert === "fi2" || cert === "ff1") && ownsProduct(list, "systems-bundle", now))
        return true;
    // All-Access confers the CFI system only from the re-base flip
    // (the CFI fence at this predicate's head).
    if (!isSystemMembershipFenced(cert) && ownsProduct(list, "all-access", now))
        return true;
    // The Career Track carries the same scope as the Systems Bundle
    // clause above: FI-I/FI-II as sold, plus FF-I on the Nov 1, 2026
    // fence-frame widening (the Track's owner stands in the trainers'
    // direct arm on the same basis).
    if ((cert === "fi1" || cert === "fi2" || cert === "ff1") && ownsProduct(list, "career-track", now))
        return true;
    // The packages (Eric's structure ruling, Nov 9, 2026): a package
    // confers its track's Exam System like the kit on its desk does
    // (the `${cert}-exam-room-kit` clause above) — the FF-I and EMT
    // packages on their own certs, the ICC package on both
    // inspector certs, its contents' own spread.
    if (ownsProduct(list, `${cert}-package`, now))
        return true;
    if ((cert === "fi1" || cert === "fi2") && ownsProduct(list, "icc-package", now))
        return true;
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
exports.FF1_SYSTEM_DIRECT_SLUGS = [
    "ff1-system",
    "ff1-system-upgrade",
    "ff1-gauge-upgrade",
    "ff1-exam-room-kit",
    "systems-bundle",
    "career-track",
];
function ownsFf1SystemDirect(list, now = new Date()) {
    return exports.FF1_SYSTEM_DIRECT_SLUGS.some((slug) => ownsProduct(list, slug, now));
}
/** The Timed Run is a PLUS feature (All-Access includes the practice layer). */
function canAccessSim(list, now = new Date()) {
    return isPlus(list, now) || ownsProduct(list, "all-access", now);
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
function canAccessArchives(list, now = new Date()) {
    return isPlus(list, now) || ownsProduct(list, "all-access", now);
}
exports.DIAGNOSTIC_SLUGS = {
    2021: "diagnostic-2021",
    2024: "diagnostic-2024",
};
/** Field Mode's grant slug (Run #5, Oct 27, 2026). Field Mode is a
 *  second, AHJ-facing product — the Diagnostic's navigation engine
 *  aimed at on-the-job code lookups — and it enrols the same way the
 *  Diagnostic does: issued grants only, never implied. Its catalog
 *  entry (kind "field-mode") exists so the entitlement FK can bind
 *  to it, exactly as the diagnostic entries do. */
exports.FIELD_MODE_SLUG = "field-mode";
/** Field Mode access (Run #5, Oct 27, 2026): an ACTIVE entitlement
 *  on the field-mode slug — and nothing else. No packet, bundle,
 *  PLUS term, Crew, or diagnostic grant implies it, and it implies
 *  none of them. */
function canFieldMode(list, now = new Date()) {
    return list.some((e) => e.productSlug === exports.FIELD_MODE_SLUG && isActive(e, now));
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
function hasFieldModeSectionCarry(list, now = new Date()) {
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
exports.TRAINING_DIVISION_MEMBERSHIP_SLUG = "training-division-membership";
function hasTrainingDivisionMembership(list, now = new Date()) {
    return list.some((e) => e.productSlug === exports.TRAINING_DIVISION_MEMBERSHIP_SLUG && isActive(e, now));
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
const FF1_GRANDFATHER_DIRECT_SLUGS = [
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
function hasStudioConfiguratorGrandfather(list, now = new Date()) {
    if (isPlus(list, now))
        return true;
    if (ownsProduct(list, "all-access", now))
        return true;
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
function canAccessInspectionScenario(list, tier, now = new Date()) {
    if (tier === "member")
        return true;
    if (isPlus(list, now))
        return true;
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
function diagnosticSlugForEdition(edition) {
    return exports.DIAGNOSTIC_SLUGS[edition];
}
/**
 * THE GAUGE (adopted Oct 29, 2026): the $29 self-serve diagnostic
 * door opens for the account that holds the track's Gauge — the
 * door entitlement itself, or the completion rung (a completer
 * keeps the run they proved themselves on). Nothing else implies
 * it: no bundle, PLUS term, or packet opens a Gauge, and a Gauge
 * opens no packet — the Exam System a completer reaches arrives
 * through canAccessSystem's gauge-upgrade clause, not this one.
 */
function canAccessGauge(list, cert, now = new Date()) {
    return (ownsProduct(list, `${cert}-gauge`, now) || ownsProduct(list, `${cert}-gauge-upgrade`, now));
}
function canAccessDiagnostic(list, edition, now = new Date()) {
    if (edition !== undefined)
        return ownsProduct(list, exports.DIAGNOSTIC_SLUGS[edition], now);
    return (ownsProduct(list, exports.DIAGNOSTIC_SLUGS[2021], now) || ownsProduct(list, exports.DIAGNOSTIC_SLUGS[2024], now));
}
exports.LADDER_RUNGS = {
    "ff1-system-upgrade": { prerequisite: "ff1-guide", delivers: "ff1-system" },
    "emt-system-upgrade": { prerequisite: "emt-guide", delivers: "emt-system" },
    "ff2-system-upgrade": { prerequisite: "ff2-guide", delivers: "ff2-system" },
    "fi1-system-upgrade": { prerequisite: "fi1-guide", delivers: "fi1-system" },
    "fi2-system-upgrade": { prerequisite: "fi2-guide", delivers: "fi2-system" },
    "cfi-system-upgrade": { prerequisite: "cfi-guide", delivers: "cfi-system" },
    "fi2-guide-upgrade": { prerequisite: "fi1-guide", delivers: "fi2-guide" },
    // The Gauge completions (adopted Oct 29, 2026): a Gauge owner
    // completes to the track's full Exam System at $70 — door +
    // completion is exactly the $99 shelf price; no discount is
    // claimed or given. The prerequisite is the track's Gauge itself.
    "ff1-gauge-upgrade": { prerequisite: "ff1-gauge", delivers: "ff1-system" },
    "emt-gauge-upgrade": { prerequisite: "emt-gauge", delivers: "emt-system" },
    "ff2-gauge-upgrade": { prerequisite: "ff2-gauge", delivers: "ff2-system" },
    "fi1-gauge-upgrade": { prerequisite: "fi1-gauge", delivers: "fi1-system" },
    "fi2-gauge-upgrade": { prerequisite: "fi2-gauge", delivers: "fi2-system" },
};
/** The ladder rung a slug is, or null when the slug is not a ladder SKU. */
function ladderRung(slug) {
    return exports.LADDER_RUNGS[slug] ?? null;
}
/** The shelf price — the only packet price in the estate. PLUS is
 *  the practice layer; it confers no packet price (the PLUS member
 *  packet price retired Oct 28, 2026 — Pricing Simplification
 *  Move 1). The signature keeps the entitlement list so callers
 *  written against the member-price era compile unchanged; the
 *  Training Division member seat price (tdSeatPriceFor below) is
 *  the estate's sole member price and composes beside this, never
 *  through it. */
function priceFor(product, _list, _now = new Date()) {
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
exports.RETIRED_PLUS10_SCOPE_SLUGS = new Set([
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
function retiredPlus10TotalCents(productSlug) {
    if (!exports.RETIRED_PLUS10_SCOPE_SLUGS.has(productSlug))
        return undefined;
    const p = (0, products_1.productBySlug)(productSlug);
    if (!p)
        return undefined;
    return Math.round(p.price * 100 * 0.9);
}
/** The retired-amount predicate at the old fence's call shape:
 *  ok for every order EXCEPT one paid at exactly the retired member
 *  total for an in-scope product. Membership is irrelevant now —
 *  the price itself no longer exists, so member and non-member
 *  alike are refused. */
function retiredPlus10Fence(productSlug, amountCents) {
    if (amountCents === null || amountCents === undefined)
        return { ok: true };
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
exports.TD_MEMBER_SEAT_DISCOUNT_RATE = 0.15;
/** The TD member price for a seat product, in cents: shelf less
 *  15%, rounded to the cent. Non-seat products carry no TD member
 *  price (undefined). */
function tdMemberSeatPriceCents(product) {
    if (product.kind !== "crew")
        return undefined;
    return Math.round(product.price * 100 * (1 - exports.TD_MEMBER_SEAT_DISCOUNT_RATE));
}
/** The price the purchasing account pays for a product, in whole
 *  dollars where the price is whole: the TD member seat price when
 *  the buyer actively holds the membership and the product is a
 *  department seat product; otherwise the shelf price
 *  (priceFor — every account pays shelf on everything else). */
function tdSeatPriceFor(product, list, now = new Date()) {
    if (product.kind === "crew" && hasTrainingDivisionMembership(list, now)) {
        const cents = tdMemberSeatPriceCents(product);
        if (cents !== undefined)
            return cents / 100;
    }
    return priceFor(product, list, now);
}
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
function tdSeatDiscountFence(entitlements, productSlug, amountCents, now = new Date()) {
    const product = (0, products_1.productBySlug)(productSlug);
    if (!product || product.kind !== "crew")
        return { ok: true };
    if (amountCents === null || amountCents === undefined)
        return { ok: true };
    if (amountCents === Math.round(product.price * 100))
        return { ok: true };
    const memberCents = tdMemberSeatPriceCents(product);
    if (memberCents !== undefined && amountCents === memberCents) {
        return hasTrainingDivisionMembership(entitlements, now)
            ? { ok: true }
            : { ok: false, reason: "not_td_member" };
    }
    return { ok: false, reason: "unrecognized_amount" };
}
