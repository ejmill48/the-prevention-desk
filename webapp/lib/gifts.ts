import { isCfiSaleFenced, productBySlug } from "./products";

/**
 * GIFT PURCHASES — the narrow exception to the anti-sharing law
 * (Eric, ruled Oct 24, 2026, the seat: "gift = full price ·
 * recipient-named · access born in the recipient's own account · no
 * transfer after").
 *
 * The exception opens exactly ONE door: a purchase gifted into
 * another person's account AT BIRTH. Everything else about the law
 * stands untouched:
 *  - FULL PRICE, always. A gift never carries the PLUS member price,
 *    a discount code, or any other reduction — the webhook fence
 *    (held_gift_price) refuses a gift order paid at anything but the
 *    catalog price, and the gift checkout URL never attaches a code.
 *  - RECIPIENT-NAMED at purchase. Name + email are required before
 *    checkout exists; there are no anonymous gifts and no
 *    recipient-later gifts (held_gift_recipient).
 *  - BORN IN THE RECIPIENT'S ACCOUNT. The entitlement is granted to
 *    the recipient's account (resolved by the recipient's email —
 *    never by any id the checkout carries), or recorded as a pending
 *    gift under the recipient's email that the A3 claim-heal attaches
 *    when that account appears. The PURCHASER receives no access
 *    from a gift purchase, ever.
 *  - NO TRANSFER AFTER. A born gift entitlement is an ordinary
 *    entitlement: the estate has no transfer mechanism for any
 *    entitlement, and gifts add none.
 *
 * This module is pure (no React, no store) so the buy surface, the
 * checkout builder, the webhook arm, and the audit harnesses all
 * decide gift questions from the same code.
 */

/** Order statuses for gift orders the webhook deliberately refuses
 *  to grant — the held family convention (ladder / PLUS10 holds):
 *  the paid order is RECORDED under one of these, grants nothing,
 *  and reconciles by a human (grant by hand when the facts check
 *  out; otherwise refund under the universal refund law). */
export const GIFT_PRICE_HELD_STATUS = "held_gift_price";
export const GIFT_RECIPIENT_HELD_STATUS = "held_gift_recipient";
export const GIFT_PRODUCT_HELD_STATUS = "held_gift_product";

/**
 * The giftable catalog. Scope call under the narrow rule (build
 * record, Oct 24, 2026): every individual product is giftable —
 * packets, bundles, PLUS terms, the Sprint, tools. Two exclusions,
 * each structural rather than commercial:
 *  - kind "crew": department seat products. A crew purchase creates
 *    a department roster, not one person's access; "gifting" one
 *    names no single recipient account for access to be born in.
 *  - "gethired-run-pack": the consumable whose grant is a token
 *    ledger minted to the BUYER by the webhook's Run Pack arm
 *    (order-bound tokens, buyer-resolved). Its mechanics are
 *    buyer-bound by design; a gift variant is a different feature,
 *    not an inch of this exception.
 * Ladder rungs (the *-upgrade SKUs) stay giftable: the ladder fence
 * in the grant path judges the RECIPIENT's holdings at grant/claim
 * time, exactly as it judges a buyer's — a gift of an upgrade to
 * someone who doesn't hold the prerequisite holds like any other
 * ladder refusal.
 */
export function isGiftableProduct(slug: string): boolean {
  const product = productBySlug(slug);
  if (!product) return false;
  if (product.kind === "crew") return false;
  // The Diagnostic enrols ONLY through the pilot path (Diagnostic Code
  // Enforcement, Oct 26, 2026) — never giftable: a gift checkout would
  // be a purchasable public surface for a product that carries none.
  if (product.kind === "diagnostic") return false;
  // Field Mode enrols ONLY through issued grants (Run #5, Oct 27,
  // 2026) — never giftable, for the same reason: a gift checkout
  // would be a purchasable public surface for a product that
  // carries none.
  if (product.kind === "field-mode") return false;
  // The Retake Reset is an engagement against the BUYER'S OWN
  // entered result (U10 Rescue Door, Oct 27, 2026) — there is
  // nothing to gift: the recipient has no result on file in the
  // giver's act, and the price binds to the buyer's own verified
  // packet ownership. Never giftable.
  if (product.kind === "retake-reset") return false;
  // The CFI packets are non-orderable until the NFPA 1030 (2024)
  // re-base flip (Review 002 Decision 1, Oct 26, 2026) — a gift is a
  // sale into the recipient's account, so the bar reaches it exactly
  // as it reaches a direct purchase. All-Access stays giftable: its
  // CFI coverage is fenced where coverage is computed, so a gifted
  // pass confers no CFI before the flip either.
  if (isCfiSaleFenced(product)) return false;
  if (slug === "gethired-run-pack") return false;
  return true;
}

/** The one legitimate amount for a gift order, in cents: the
 *  catalog price. Never the PLUS price — a gift is not the
 *  purchaser's membership purchase, and the recipient's own PLUS
 *  status (if any) prices THEIR purchases, not gifts to them. */
export function giftPriceCents(slug: string): number | null {
  const product = productBySlug(slug);
  if (!product) return null;
  return Math.round(product.price * 100);
}

export interface GiftRecipient {
  name: string;
  email: string;
}

/**
 * Recipient validation — the recipient-named fence, applied at the
 * buy surface (no checkout URL is built without it) AND again in
 * the webhook (custom data is buyer-editable; the surface check is
 * convenience, this one is law). Rules: a real name (non-empty after
 * trim), a plausible email, and the recipient is NOT the purchaser —
 * a "gift" to your own account is a purchase wearing a costume, and
 * it would route around the ordinary grant path's buyer resolution.
 */
export function validateGiftRecipient(
  recipient: { name?: unknown; email?: unknown },
  purchaserEmail: string | null,
): { ok: true; recipient: GiftRecipient } | { ok: false; reason: string } {
  const name = typeof recipient.name === "string" ? recipient.name.trim() : "";
  const email =
    typeof recipient.email === "string" ? recipient.email.trim().toLowerCase() : "";
  if (name.length < 2) return { ok: false, reason: "recipient_name_missing" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, reason: "recipient_email_invalid" };
  }
  if (purchaserEmail && email === purchaserEmail.trim().toLowerCase()) {
    return { ok: false, reason: "recipient_is_purchaser" };
  }
  return { ok: true, recipient: { name, email } };
}

/**
 * Parse the gift intent out of checkout custom data (webhook side).
 * Returns:
 *  - null — not a gift order (the ordinary grant path decides);
 *  - { ok: true, recipient } — a gift order naming its recipient;
 *  - { ok: false, reason } — gift intent present (gift flag set) but
 *    the recipient data fails the fence: the webhook holds the order
 *    (held_gift_recipient) rather than granting it to anyone.
 * The purchaser's identity for the self-gift check is the order's
 * own buyer email (attrs.user_email — the checkout email LS reports),
 * never a custom-data field.
 */
export function parseGiftCustomData(
  customData:
    | { gift?: unknown; recipient_name?: unknown; recipient_email?: unknown }
    | undefined
    | null,
  purchaserEmail: string | null,
): { ok: true; recipient: GiftRecipient } | { ok: false; reason: string } | null {
  if (!customData || customData.gift !== "1") return null;
  return validateGiftRecipient(
    { name: customData.recipient_name, email: customData.recipient_email },
    purchaserEmail,
  );
}
