/**
 * Order-record shapers for the grant path (extracted from
 * lib/store.server.ts, CodeScene cleanup step 2, Dec 23, 2026 —
 * verbatim move; behavior unchanged). The family is pure: every
 * member is a function of GrantInput alone, with the BYOB pick
 * validation read from lib/byob.ts and the record shape typed by
 * lib/types.ts OrderRecord.
 */
import { isByobSlug, validateByobPicks, type ByobPickVerdict } from "./byob";
import type { OrderRecord } from "./types";

export interface GrantInput {
  userEmail: string;
  /** Checkout custom-data user id, when the buyer was signed in. Preferred
   *  over the email match — emails get typed wrong; ids don't. */
  userId?: string | null;
  productSlug: string;
  orderId: string;
  /** The event's own order status, recorded on the order row as-is. The
   *  webhook's payment gate only lets completed payments reach this
   *  function ("paid", or "paid"/"active" for subscriptions), so this is
   *  never a pending/failed state. Defaults to "paid" for internal calls. */
  orderStatus?: string | null;
  amountCents?: number;
  termDays?: number | null;
  /** Gift purchases (lib/gifts.ts): when present, userEmail names
   *  the RECIPIENT — the account the entitlement is born in — and
   *  this carries the purchaser + the recipient's name for the
   *  order record. The grant machinery treats the call exactly like
   *  any other (the fences judge the recipient's own holdings);
   *  only the order row's bookkeeping differs. */
  gift?: { recipientName: string; purchaserEmail: string } | null;
  /** Discount-register reconciliation (Oct 26, 2026): when the
   *  webhook's follow-up read found this order redeemed a code the
   *  register never minted, the string rides here so the order row
   *  is its reconciliation record (design §3.2.3 — the fence path
   *  still decides the grant). Mismatch holds do NOT travel through
   *  the grant path at all — they are recorded by
   *  recordDiscountBindingHold below, granting nothing. */
  discount?: { code: string; state: "unknown_code" } | null;
  /** BYOB provisioning (lib/byob.ts, Oct 27, 2026): the buyer's
   *  pick for a Build Your Own Bundle order, parsed from the
   *  checkout's custom data by the webhook (parseByobPicks). The
   *  grant path RE-VALIDATES it before writing anything — a caller
   *  can never widen a pick by handing this function a list it
   *  didn't check. A BYOB slug with no valid pick grants NOTHING:
   *  the order records held_byob_pick and reconciles by hand. */
  byobPicks?: readonly string[] | null;
  /** The pick string EXACTLY as the checkout carried it (evidence
   *  for the held record — what the buyer/bookmark actually claimed,
   *  so the human reconciliation works from the claim, not a
   *  reconstruction). Recorded only on held rows. */
  byobPicksRaw?: string | null;
}

/** The OrderRecord gift object for a grant call, or undefined for
 *  an ordinary purchase (the field stays absent, never null, on
 *  non-gift rows). */
export function giftRecordOf(input: GrantInput): OrderRecord["gift"] {
  if (!input.gift) return undefined;
  return {
    recipientName: input.gift.recipientName,
    recipientEmail: input.userEmail.trim().toLowerCase(),
    purchaserEmail: input.gift.purchaserEmail,
  };
}

/** The Supabase raw gift keys for a grant call (merged into the
 *  order row's raw beside the via/user_email keys). */
export function giftRawOf(input: GrantInput): Record<string, unknown> {
  if (!input.gift) return {};
  return {
    gift: true,
    recipient_name: input.gift.recipientName,
    recipient_email: input.userEmail.trim().toLowerCase(),
    purchaser_email: input.gift.purchaserEmail,
  };
}

/** The OrderRecord discount object for a grant call, or undefined
 *  when the order's redemption was not an unknown code (the field
 *  stays absent on ordinary rows). */
export function discountRecordOf(input: GrantInput): OrderRecord["discount"] {
  if (!input.discount) return undefined;
  return { code: input.discount.code, boundEmail: null, state: "unknown_code" };
}

/** The Supabase raw discount keys for a grant call. */
export function discountRawOf(input: GrantInput): Record<string, unknown> {
  if (!input.discount) return {};
  return { discount_code: input.discount.code, discount_state: "unknown_code" };
}

/** The BYOB verdict for a grant call: non-null only when the
 *  purchased product is a BYOB tier. The grant faces branch on it —
 *  ok → provision the components; not ok → hold the order. Re-run
 *  at every write point (validation is pure; a stored or handed-in
 *  list is never trusted on its own say-so). */
export function byobVerdictOf(input: GrantInput): ByobPickVerdict | null {
  if (!isByobSlug(input.productSlug)) return null;
  return validateByobPicks(input.byobPicks ?? [], input.productSlug);
}

/** The OrderRecord BYOB object for a grant call, or undefined when
 *  the order is not BYOB or its pick did not validate (the field
 *  stays absent on held rows — an unvalidated pick is recorded as
 *  the raw claim in raw / the hold log, never in this shape). */
export function byobRecordOf(input: GrantInput): OrderRecord["byob"] {
  const verdict = byobVerdictOf(input);
  if (!verdict || !verdict.ok) return undefined;
  return { picks: verdict.picks };
}

/** The OrderRecord BYOB-held claim for a grant call, or undefined
 *  when the order is not BYOB or its pick validated (the field
 *  stays absent on ordinary and granted rows). The dev-face twin of
 *  byobRawOf's held branch: the failure class + detail + the raw
 *  pick string ride the row, so a dev reconciliation reads the same
 *  claim the Supabase raw carries (provisioning verify F-1 — the
 *  dev held rows originally recorded none of it). */
export function byobHeldRecordOf(input: GrantInput): OrderRecord["byobHeld"] {
  const verdict = byobVerdictOf(input);
  if (!verdict || verdict.ok) return undefined;
  return {
    reason: verdict.reason,
    detail: verdict.detail,
    picksRaw: input.byobPicksRaw ?? null,
  };
}

/** The Supabase raw BYOB keys for a grant call: the validated pick
 *  list on granted/unmatched rows (the claim-heal reads it back);
 *  on held rows the reason + the raw claim instead. */
export function byobRawOf(input: GrantInput): Record<string, unknown> {
  const verdict = byobVerdictOf(input);
  if (!verdict) return {};
  if (verdict.ok) return { byob_picks: verdict.picks };
  return {
    byob_held: verdict.reason,
    byob_picks_raw: input.byobPicksRaw ?? null,
  };
}
