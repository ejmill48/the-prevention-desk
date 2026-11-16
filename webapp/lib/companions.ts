/**
 * THE COMPANIONS — sale-form machinery (Eric's ruling, Nov 8,
 * 2026; the companion sale forms, Forms 1–3).
 *
 * The companions are the funnel-head pair: Pre-Academy
 * (Recruit Foundation) on the Firefighter I track and Pre-EMT
 * School on the EMT track. Their catalog rows live in
 * lib/products.ts (kind "companion"); this module carries the
 * one rule that is not a price:
 *
 * FORM 3 ELIGIBILITY — $39 for both companions is a REGISTERED
 * FREE ACCOUNT's FIRST PURCHASE, ONCE PER ACCOUNT, enforced at
 * checkout. The predicate below is the rule as a pure function
 * of the account's checkout-time state; the pair's checkout
 * path (which mints the Form 3 checkout when the pair's
 * surfaces build) consumes it, and the generic checkout seam
 * refuses the companion kind by construction until then
 * (lib/checkout.ts). The three conditions, exactly:
 *  - registered free account: signed in, holding no paid
 *    membership (PLUS / Training Division) — the offer is the
 *    free tier's first step onto the shelf;
 *  - first purchase: the account has completed no prior order
 *    of any kind;
 *  - once per account: the account has never redeemed Form 3
 *    (a redeemed Form 3 IS a prior purchase, so the second
 *    condition already excludes a second redemption — the
 *    explicit flag stands so the rule reads whole even if the
 *    order history is ever pruned).
 * Form 1 (companions included in the FF-I / EMT Exam Systems
 * at $109) and Form 2 (standalone $29 each · $49 the pair,
 * owned, no expiry; PLUS does not confer) are price-and-data
 * forms — they live in the catalog and need no predicate.
 */

export interface Form3AccountState {
  /** The buyer is signed in (a registered account). */
  signedIn: boolean;
  /** The account holds a paid membership (PLUS or Training
   *  Division) — a member account is not a free account. */
  holdsPaidMembership: boolean;
  /** Orders the account has completed, of any kind. */
  completedOrders: number;
  /** The account has redeemed the Form 3 offer before. */
  form3Redeemed: boolean;
}

/** Form 3 eligibility, exactly as ruled: a registered free
 *  account's first purchase, once per account. */
export function form3Eligible(state: Form3AccountState): boolean {
  return (
    state.signedIn &&
    !state.holdsPaidMembership &&
    state.completedOrders === 0 &&
    !state.form3Redeemed
  );
}

/** The companion slugs, named once for every consumer. */
export const COMPANION_SLUGS = {
  preAcademy: "pre-academy",
  preEmtSchool: "pre-emt-school",
  pair: "companions-pair",
  firstPurchase: "companions-first",
} as const;
