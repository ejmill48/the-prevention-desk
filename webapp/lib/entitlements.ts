import { productBySlug } from "./products";
import type { CertSlug, Entitlement, ProductKind } from "./types";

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
  return p.kind === "plus_term" || p.kind === "td_membership";
}

/** PLUS member: an unexpired PLUS-carrying term entitlement (a PLUS
 *  term, or a Training Division membership — which contains PLUS). */
export function isPlus(list: Entitlement[], now: Date = new Date()): boolean {
  return list.some((e) => {
    if (!isActive(e, now)) return false;
    return isPlusCarryingSlug(e.productSlug);
  });
}

/** The account label: PAID MEMBER once the member owns anything paid
 *  (a PLUS term or any packet/bundle), otherwise FREE MEMBER. */
export function isPaidMember(list: Entitlement[], now: Date = new Date()): boolean {
  return activeEntitlements(list, now).length > 0;
}

export function memberLabel(list: Entitlement[], now: Date = new Date()): "FREE MEMBER" | "PAID MEMBER" {
  return isPaidMember(list, now) ? "PAID MEMBER" : "FREE MEMBER";
}

/**
 * CFI SALE FENCE — the access layer's ONE statement of which certs'
 * Exam Systems the unscoped conferral clauses (PLUS membership,
 * All-Access) do NOT open while the fence stands (Review 002
 * Decision 1 — NO CFI SALE BEFORE THE FLIP, Oct 26, 2026).
 * canAccessSystem consults this predicate at both clauses, and face
 * copy that describes who opens a system (the Exam System locknote,
 * app/practice/[cert]/system/page.tsx) reads the SAME predicate —
 * the copy and the refusal can never disagree (QA-41 F-1.1 cure,
 * Oct 27, 2026: the locknote named PLUS members as openers on the
 * CFI face while this fence refused them). The fence scopes ONLY
 * the two unscoped clauses: a cert's own system / upgrade
 * entitlement in hand still opens it (grants are not sales). The
 * flip removes this predicate in the same stroke as the clauses it
 * scopes and the label (lib/certs.ts CFI_PRE_REBASE_LABEL).
 */
export function isSystemMembershipFenced(cert: CertSlug): boolean {
  return cert === "cfi";
}

/** Paid Exam System access for a cert — the app-layer twin of the SQL policy:
 *  the cert's own system, the Systems Bundle (FI-I/FI-II), All-Access, the
 *  Career Track (FI-I/FI-II), or an active PLUS membership (the paid
 *  practice layer). One deliberate divergence from the SQL text of record
 *  is documented at the Systems Bundle clause below. */
export function canAccessSystem(list: Entitlement[], cert: CertSlug, now: Date = new Date()): boolean {
  // CFI SALE FENCE (Review 002 Decision 1 — NO CFI SALE BEFORE THE
  // FLIP, Oct 26, 2026): neither unscoped conferral clause below —
  // PLUS membership, All-Access — opens the CFI Exam System before
  // the NFPA 1030 (2024) re-base flip. Both are paid products, so
  // access through them would be CFI access sold pre-flip. A CFI
  // system entitlement in hand (the cert's own system / upgrade rows,
  // which reach an account only through an admin grant while the
  // fence stands — grants are not sales) still opens it, exactly as
  // the clauses below state. The flip restores both clauses in the
  // same stroke as the label (lib/certs.ts CFI_PRE_REBASE_LABEL).
  // The RLS mirror's matching clauses are named for the sitting's
  // §5a scoping set, with the divergences already documented below;
  // this predicate remains the narrower, governing seam meanwhile.
  // The two unscoped guards read isSystemMembershipFenced — the
  // fence's one access-layer statement, defined directly above.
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
  // The Systems Bundle covers FI-I + FI-II ONLY (lib/products.ts:
  // "Systems Bundle — Inspector I + II Exam Systems"; lib/library.ts
  // COVERS and lib/tutor/usage.ts BUNDLE_CERTS agree), so this clause is
  // cert-scoped exactly as the career-track clause below is. Seat ruling,
  // Oct 21, 2026, on the independent checker's finding (Entitlement
  // Integrity Audit — F-2/F-3 Fix Record, checker addendum): the clause
  // shipped unscoped and a bundle owner was SERVED every other cert's
  // System (EMT exercised) — over-service is a leak under the access law
  // (access = what was sold, server-checked).
  // DELIBERATE DIVERGENCE until the sitting: the RLS mirror (policy
  // "questions by access" on public.questions; text of record
  // supabase/migrations/0013_upgrade_access.sql, clause introduced in
  // 0002) still carries this clause UNSCOPED — and its career-track
  // clause unscoped as well, where the TS twin below scopes it. Both
  // are named for a scoping migration in the sitting's §5a set. This
  // predicate is the narrower, governing seam for every app surface in
  // the meantime — do not "align" it back to the SQL.
  if ((cert === "fi1" || cert === "fi2") && ownsProduct(list, "systems-bundle", now)) return true;
  // All-Access confers the CFI system only from the re-base flip
  // (the CFI fence at this predicate's head).
  if (!isSystemMembershipFenced(cert) && ownsProduct(list, "all-access", now)) return true;
  if ((cert === "fi1" || cert === "fi2") && ownsProduct(list, "career-track", now)) return true;
  return false;
}

/** The Timed Run is a PLUS feature (All-Access includes the practice layer). */
export function canAccessSim(list: Entitlement[], now: Date = new Date()): boolean {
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
 *  packet"). It is exactly canAccessSystem's ff1 read, whose clauses
 *  enumerate the classes in grant terms:
 *    (i)  an ACTIVE PLUS term — any plus_term product (plus-3mo ·
 *         plus-6mo · plus-1yr), via canAccessSystem's PLUS clause;
 *    (ii) Firefighter I Exam System ownership — an active row on
 *         ff1-system, ff1-system-upgrade, or ff1-exam-room-kit
 *         (the Jump Bag carries its cert's System), or all-access.
 *  The Systems Bundle and Career Track do NOT reach ff1 in
 *  canAccessSystem (their clauses are FI-I/FI-II-scoped), so they
 *  are not carrying classes. The predicate is a single read of the
 *  one ff1-System definition — never a second copy of its clauses,
 *  so the enumeration cannot drift from the definition. Expiry is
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
  return canAccessSystem(list, "ff1", now);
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
 * keeps the run they proved themselves on). Nothing else implies
 * it: no bundle, PLUS term, or packet opens a Gauge, and a Gauge
 * opens no packet — the Exam System a completer reaches arrives
 * through canAccessSystem's gauge-upgrade clause, not this one.
 */
export function canAccessGauge(list: Entitlement[], cert: CertSlug, now: Date = new Date()): boolean {
  return (
    ownsProduct(list, `${cert}-gauge`, now) || ownsProduct(list, `${cert}-gauge-upgrade`, now)
  );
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
export function ladderRung(slug: string): LadderRung | null {
  return LADDER_RUNGS[slug] ?? null;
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
