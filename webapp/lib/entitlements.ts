import { productBySlug } from "./products";
import type { CertSlug, Entitlement } from "./types";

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

/** PLUS member: an unexpired PLUS term entitlement. */
export function isPlus(list: Entitlement[], now: Date = new Date()): boolean {
  return list.some((e) => {
    if (!isActive(e, now)) return false;
    return productBySlug(e.productSlug)?.kind === "plus_term";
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
};

/** The ladder rung a slug is, or null when the slug is not a ladder SKU. */
export function ladderRung(slug: string): LadderRung | null {
  return LADDER_RUNGS[slug] ?? null;
}

/** PLUS price for a packet while PLUS is active; otherwise the shelf price.
 *  Ladder/bundle items carry no plusPrice, so they never stack. */
export function priceFor(
  product: { price: number; plusPrice?: number },
  list: Entitlement[],
  now: Date = new Date(),
): number {
  if (product.plusPrice !== undefined && isPlus(list, now)) return product.plusPrice;
  return product.price;
}

/**
 * The PLUS10 grant fence (Discount & Group-Seat Integrity Audit,
 * Oct 20, 2026). The PLUS discount code is a bearer string by design —
 * it ships in checkout URLs (lib/checkout.ts) — so the code itself can
 * never prove membership. Until this fence, the grant path's only price
 * control was the webhook's amount check, which accepts the catalog
 * PLUS-member price from ANY buyer: a non-member holding the leaked
 * code (or a lapsed member reusing it) was granted at the member price.
 * The fence states the two ruled conditions a PLUS-priced grant must
 * meet, checked against the buyer's own account at grant time:
 *
 *  1. MEMBERSHIP — the buyer actively holds a PLUS term. The PLUS
 *     price is a member price (Eric's scope ruling, Oct 16, 2026);
 *     nobody else may be granted at it.
 *  2. THE PER-TERM CAP — cumulative PLUS10 savings inside one term
 *     never exceed that term's price (Eric's adoption, Oct 20, 2026 —
 *     Pricing & Forecast Audit fix F-4). Savings are counted from the
 *     buyer's own granted discounted orders inside the term window.
 *
 * An order is "PLUS-priced" when its paid amount equals the product's
 * catalog plusPrice (and the product carries one). Full-price orders,
 * products without a plusPrice, and orders with no recorded amount
 * never trip the fence. Enforcement lives in the grant paths
 * (lib/store.server.ts — webhook grant + claim-heal, both stores),
 * mirroring the H4-02 ladder fence: a refused grant is recorded held
 * and reconciled by a human — grant by hand, or refund.
 */
export interface PlusDiscountOrder {
  productSlug: string | null;
  amountCents: number;
  status: string;
  createdAt: string; // ISO
}

/** Order statuses that represent a completed payment (the webhook's
 *  payment gate) — only these count toward the term's savings. */
const PLUS_SAVINGS_COUNTED_STATUSES = new Set(["paid", "active"]);

/** The PLUS10 savings a single order represents, in cents: the gap
 *  between shelf price and PLUS price when the order actually paid the
 *  PLUS price for an in-scope product; 0 for anything else. */
export function plusSavingsCents(productSlug: string | null, amountCents: number): number {
  if (!productSlug) return 0;
  const p = productBySlug(productSlug);
  if (!p || p.plusPrice === undefined) return 0;
  if (amountCents !== Math.round(p.plusPrice * 100)) return 0;
  return Math.round((p.price - p.plusPrice) * 100);
}

export type PlusDiscountFence =
  | { ok: true }
  | { ok: false; reason: "not_plus_member" }
  | { ok: false; reason: "cap_exceeded"; savedCents: number; capCents: number };

export function plusDiscountFence(
  entitlements: Entitlement[],
  orders: PlusDiscountOrder[],
  productSlug: string,
  amountCents: number | null | undefined,
  now: Date = new Date(),
): PlusDiscountFence {
  const product = productBySlug(productSlug);
  if (!product || product.plusPrice === undefined) return { ok: true };
  if (amountCents === null || amountCents === undefined) return { ok: true };
  const discount = plusSavingsCents(productSlug, amountCents);
  if (discount <= 0) return { ok: true }; // not a PLUS-priced order

  // The buyer's current PLUS term (the latest-started active one).
  const terms = activeEntitlements(entitlements, now)
    .filter((e) => productBySlug(e.productSlug)?.kind === "plus_term")
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const term = terms[terms.length - 1];
  if (!term) return { ok: false, reason: "not_plus_member" };

  const termProduct = productBySlug(term.productSlug);
  const capCents = Math.round((termProduct?.price ?? 0) * 100);
  let savedCents = 0;
  for (const o of orders) {
    if (!PLUS_SAVINGS_COUNTED_STATUSES.has(o.status)) continue;
    if (o.createdAt < term.startsAt) continue;
    if (term.expiresAt && o.createdAt >= term.expiresAt) continue;
    savedCents += plusSavingsCents(o.productSlug, o.amountCents);
  }
  if (savedCents + discount > capCents) {
    return { ok: false, reason: "cap_exceeded", savedCents, capCents };
  }
  return { ok: true };
}
