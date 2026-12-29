/**
 * Bundle refund math — the universal invariant, specialized to the
 * bundles that carry physical/third-party component legs.
 *
 * THE INVARIANT (Refund Integrity Fix E-INT-1; Refund Ops Runbook):
 *   refund = amount paid − the straight (direct) purchase price of what
 *   the buyer keeps, floored at $0, never above paid.
 * Bundles are WHOLE-ONLY: no keeping one leg and refunding the rest at
 * bundle prices — a kept leg is priced at its straight price, which is
 * exactly what the invariant charges for it.
 *
 * What counts as KEPT, per leg (Ruling Sheet — Material Plus Shirt
 * Bundle, Oct 21, 2026, §2; Option A adopted at the seat Oct 22, 2026):
 *   - The study packet: kept once ACCESSED. Unaccessed + inside the
 *     7-day window, the material portion follows the standard policy
 *     (full refund of what remains after the other kept legs).
 *   - The NREMT voucher ($104): kept once REVEALED — NREMT sells
 *     vouchers final and cannot replace a code, so a revealed code is
 *     consumed value the buyer holds (the trusted carve-out, unchanged).
 *   - The shirt leg: kept once REDEEMED (the Shopify order placed) —
 *     NOT at reveal. A Shopify code costs nothing to generate and the
 *     Desk can void an unredeemed one, so reveal alone keeps nothing;
 *     an unredeemed code is voided on refund. Kept at the garment's
 *     straight shelf price: tee $29.99 · crewneck $39.99.
 *
 * Outside the 7-day window the standard policy returns $0 (the printed
 * splits condition every figure on the window). This module computes the
 * Desk-side bundle refund only: any size step or shipping the buyer paid
 * at the Shopify checkout is store-side under the store's own policy and
 * never enters this math.
 *
 * Pure module (no imports) so the unit battery compiles it standalone.
 */

export const REFUND_WINDOW_DAYS = 7;

/** EMT Guide ($59) + Exam System ($109 — the companion-track
 *  shelf, Nov 8, 2026) at straight prices. */
export const EMT_PACKET_STRAIGHT_CENTS = 5900 + 10900;
/** The NREMT EMT exam voucher, a hard COGS floor once revealed. */
export const VOUCHER_STRAIGHT_CENTS = 10400;
/** Shirt legs at their straight shelf anchors (the code amounts). */
export const SHIRT_STRAIGHT_CENTS = { tee: 2999, crew: 3999 } as const;

export type ShirtForm = keyof typeof SHIRT_STRAIGHT_CENTS;

export interface BundleRefundInput {
  /** What the buyer actually paid for the bundle, in cents. */
  paidCents: number;
  /** The packet (guide/system content) was accessed. */
  packetAccessed: boolean;
  /** The bundle carries a voucher leg AND its code was revealed. */
  voucherRevealed: boolean;
  /** The bundle's shirt leg, when it carries one: its form, and whether
   *  the code was REDEEMED (the store order placed). Reveal alone is
   *  not redemption and keeps nothing. */
  shirt: { form: ShirtForm; redeemed: boolean } | null;
  /** Whole days since purchase (the order's age at refund time). */
  daysSincePurchase: number;
}

export interface BundleRefundQuote {
  refundCents: number;
  /** Straight-price total of the legs the buyer keeps. */
  keptCents: number;
  /** The kept legs, named for the ops record ("packet" | "voucher" |
   *  "shirt-tee" | "shirt-crew"). */
  keptLegs: string[];
  /** True when the 7-day window had closed — the standard policy
   *  returns $0 regardless of legs. */
  windowClosed: boolean;
}

export function bundleRefundQuote(input: BundleRefundInput): BundleRefundQuote {
  const keptLegs: string[] = [];
  let keptCents = 0;
  if (input.packetAccessed) {
    keptLegs.push("packet");
    keptCents += EMT_PACKET_STRAIGHT_CENTS;
  }
  if (input.voucherRevealed) {
    keptLegs.push("voucher");
    keptCents += VOUCHER_STRAIGHT_CENTS;
  }
  if (input.shirt?.redeemed) {
    keptLegs.push(`shirt-${input.shirt.form}`);
    keptCents += SHIRT_STRAIGHT_CENTS[input.shirt.form];
  }
  const windowClosed = input.daysSincePurchase > REFUND_WINDOW_DAYS;
  if (windowClosed) {
    return { refundCents: 0, keptCents, keptLegs, windowClosed };
  }
  const refundCents = Math.min(input.paidCents, Math.max(0, input.paidCents - keptCents));
  return { refundCents, keptCents, keptLegs, windowClosed };
}
