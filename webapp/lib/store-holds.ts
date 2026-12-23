/**
 * The held-order family + the ladder fence read — extracted from
 * lib/store.server.ts (CodeScene cleanup step 1, Dec 23, 2026) at the
 * dependency boundary the audit found: these declarations are pure
 * (constants + one pure predicate over entitlements/library leaves)
 * with no store, filesystem, or Supabase coupling. The teen fence's
 * async reads stay in store.server.ts — they couple to Supabase and
 * the teen mailer and are a separate seam. store.server.ts re-exports
 * every name below, so the module surface is unchanged.
 */
import type { Entitlement } from "./types";
import { activeEntitlements, ladderRung } from "./entitlements";
import { coveringSlug } from "./library";

/**
 * Hunt #4 H4-02 — the grant path's ladder fence (the backstop behind the
 * buy surface's purchaseGate). Seven SKUs are priced for guide owners
 * (lib/entitlements.ts LADDER_RUNGS); a purchase grant for one of them is
 * honored ONLY when the buyer's account actively holds the prerequisite,
 * directly or through a covering bundle. A refused grant writes NOTHING
 * to entitlements and records the paid order on the buyer's own account
 * with this status — deliberately NOT the unmatched shape, so the A3
 * claim-heal can never launder it into a grant later, and deliberately
 * sticky per order: an LS redelivery changes nothing. Reconciliation is
 * a human act with a paper trail: verify the buyer completed the ladder,
 * then grant by hand — or refund under the Refund Ops Runbook.
 */
export const LADDER_HELD_STATUS = "held_ladder_prerequisite";

/**
 * The PLUS10 fence's held statuses (Discount & Group-Seat Integrity
 * Audit, Oct 20, 2026 — plusDiscountFence, lib/entitlements.ts). A
 * PLUS-priced order is recorded under one of these and grants NOTHING
 * when the buyer doesn't actively hold PLUS (the member price paid by
 * a non-member — the discount code is a public bearer string), or when
 * the discount would push the term's cumulative PLUS10 savings past
 * the term price (the adopted per-term cap). Same convention as the
 * ladder hold: sticky, visible in every order listing, reconciled by
 * a human — grant by hand or refund. Distinct statuses so the hold
 * reasons never blur in the ledger. (The fence itself retired with
 * PLUS10 — Move 1, Oct 28, 2026; these two statuses remain the
 * ledger's vocabulary for any row recorded under them, and new
 * retired-price refusals record under PLUS10_RETIRED_HELD_STATUS
 * below.)
 */
export const PLUS_HELD_STATUS = "held_plus_membership";
export const PLUS_CAP_HELD_STATUS = "held_plus_savings_cap";

/**
 * The RETIRED PLUS10 fence's held status (Pricing Simplification
 * Move 1, Oct 28, 2026 — retiredPlus10Fence, lib/entitlements.ts).
 * An order paid at exactly the retired member price (90% of shelf)
 * for a formerly in-scope product is recorded under this status and
 * grants NOTHING — the price no longer exists, so there is nothing
 * to verify or grant by hand at it; reconciliation is a REFUND
 * under the universal refund law. Same held-family convention:
 * sticky, visible in every order listing, deliberately NOT in
 * HEALABLE_STATUSES. The two statuses above stay as historical
 * vocabulary: rows recorded under them before the retirement keep
 * their meaning in the ledger.
 */
export const PLUS10_RETIRED_HELD_STATUS = "held_plus10_retired";

/**
 * The TD member seat-discount fence's held status (Commerce Wiring
 * Batch, Oct 28, 2026 — tdSeatDiscountFence, lib/entitlements.ts). A
 * seat (crew) order paid at the Training Division member price by an
 * account that does NOT actively hold the membership — or at any
 * amount that is neither shelf nor the member price (no other seat
 * discount exists in the estate) —
 * is recorded under this status and grants NOTHING. Same held-family
 * convention: sticky per order, visible in every order listing,
 * deliberately NOT in HEALABLE_STATUSES, reconciled by a human —
 * verify membership → grant by hand; otherwise refund under the
 * universal refund law.
 */
export const TD_SEAT_HELD_STATUS = "held_td_seat_discount";

/**
 * The discount-binding hold (PLUS10 pool & binding register design
 * §3.3, Oct 26, 2026): an order that redeemed a discount code bound
 * to a DIFFERENT account — or a pooled code that was never issued to
 * anyone — is recorded under this status on the buyer's account and
 * grants NOTHING. Lemon Squeezy cannot reject an unbound-but-valid
 * code, so this hold is the enforcement: the code is burned in the
 * register (lib/discount-codes.server.ts) and the order sits for
 * the human act
 * (grant by hand, or refund under the universal refund law) — no
 * auto-grant, no auto-refund, no timeout release, exactly like the
 * ladder and PLUS10 holds. The status is deliberately NOT in
 * HEALABLE_STATUSES, so the claim-heal can never launder it.
 */
export const DISCOUNT_BINDING_HELD_STATUS = "held_discount_binding";

/**
 * The CFI pre-re-base hold (Review 002 Decision 1 — NO CFI SALE
 * BEFORE THE FLIP, Oct 26, 2026). A paid order for a CFI packet can
 * only arrive if a checkout link escaped the tree's fences (the buy
 * surface mints none — lib/checkout.ts; gifts refuse the packets —
 * lib/gifts.ts): it is recorded under this status and grants
 * NOTHING, in the held family convention — sticky per order, never
 * in HEALABLE_STATUSES, so neither a redelivery nor the A3
 * claim-heal can launder it into a grant. Reconciliation differs
 * from the other holds in one ruled way: before the flip the facts
 * can never check out (the sale itself is barred), so the human act
 * is a REFUND under the universal refund law; only after the flip
 * may a held order be granted by hand instead.
 */
export const CFI_HELD_STATUS = "held_cfi_prerebase";

/**
 * The teen purchase fence's held status (Teen Account Model,
 * Nov 1, 2026; spec §5 — the entitlement fence is an invariant):
 * an order whose BUYER resolves to a teen-kind account (teen ·
 * suspended) is held, never granted — a teen account
 * cannot buy, and an order under its email attaches NOTHING. In
 * the held family convention: sticky per order, never in
 * HEALABLE_STATUSES, so neither a redelivery nor the A3
 * claim-heal can launder it. Reconciliation is the refund/review
 * queue's: refund under the universal law, or — when an adult
 * placed the order intending the teen as beneficiary — the Desk
 * attaches it by hand as the adult's grant (the invariant's one
 * admitted path, §11 Q4 as ruled). The parent of record is
 * notified at the fence (QA §10(ii)).
 */
export const TEEN_HELD_STATUS = "held_teen_account";

/**
 * The founding-reservation statuses (R-01 deposit test — Instrument
 * Spec, files/Deposit Test - Instrument Spec - 2026-10-25.md; ruled
 * AS BUILT Oct 26, 2026; intake built Oct 28, 2026). A reservation
 * is a paid, refundable 50% deposit on a catalog product: NOT a
 * sale, NOT revenue (spec §1 — the deposit is a liability line,
 * "Founding deposits held, refundable"), and it grants NOTHING
 * before gate-off. The status family is built, deliberately, to be
 * invisible to every computation that reads orders as sales:
 *  - NOT "paid"/"active" → outside HEALABLE_STATUSES (the A3
 *    claim-heal can never launder a deposit into a grant — gate-off
 *    conversion is the spec §4 balance-code act, reconciled 1:1
 *    against Money's tracker, never an automatic heal);
 *  - NOT in refund-class.ts's UNIT_STATUSES ("paid"/"refunded") →
 *    a deposit never counts as a sold unit, and a refunded deposit
 *    (status reservation_refunded, NOT bare "refunded") never
 *    enters the refund panel's unit denominators — the panel names
 *    these rows on its excluded-statuses line instead, and Money's
 *    tally reads the instrument from its own tracker;
 *  - NOT counted by the paid/active readers (the PLUS-savings
 *    fence inputs, the discount register's rotation math) that
 *    treat "paid"/"active" as completed purchases.
 * The row itself carries the reserved CATALOG slug in product_slug
 * (the orders.product_slug FK target — a reserve-* slug there
 * would violate the FK on the Supabase face) and the reservation's
 * own identity in raw / the dev row's `reservation` field.
 * Lifecycle: reservation_deposit → reservation_refunded |
 * reservation_disputed (the webhook's reservation revoke flip —
 * revokeReservationForOrder below; the generic revoke tiers never
 * touch a reservation row). At gate-off the balance act converts
 * the reservation against a NEW ordinary order; this row's terminal
 * state stays as its audit.
 */
export const RESERVATION_STATUS = "reservation_deposit";
export const RESERVATION_REFUNDED_STATUS = "reservation_refunded";
export const RESERVATION_DISPUTED_STATUS = "reservation_disputed";

/** True when `productSlug` may be granted to an account holding these
 *  entitlements: always for non-ladder products; for a ladder rung, only
 *  when the prerequisite is actively held (directly or via a cover). */
export function ladderPrerequisiteHeld(entitlements: Entitlement[], productSlug: string): boolean {
  const rung = ladderRung(productSlug);
  if (!rung) return true;
  const owned = new Set(activeEntitlements(entitlements).map((e) => e.productSlug));
  return coveringSlug(rung.prerequisite, owned) !== null;
}
