import { isCfiSaleFenced, productBySlug } from "./products";
import { ladderRung } from "./entitlements";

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
 * REFUND LOCKOUT (Panel Skeptic Q3, Money-confirmed, built Nov 5,
 * 2026): a gift order that has been REFUNDED (or disputed — the
 * chargeback shape of the same unwinding) can never deliver. The
 * GF-1 terms always promised it in words — "an unredeemed gift is
 * refundable anytime before redemption" cuts both ways: once the
 * money goes back, the gift is dead — and this is the promise in
 * mechanism, stated as gift law in this module so the claim seam,
 * the claim-heal, and the entitlement read all decide it from the
 * same code.
 *
 * The order row's own status is the lockout's source of truth: the
 * webhook's revoke path (lib/store.server.ts revokeForOrder, both
 * backends) flips the stored order to "refunded" / "disputed" by
 * order id whether or not the gift was ever claimed, and expires
 * the order's born entitlements in the same act. The lockout below
 * is the gift seam's own fence on top of that state — deliberately
 * NOT a reliance on the generic healable-status gate, which is
 * payment-gate law shared by every order kind and could widen
 * without gift law ever being consulted:
 *  - CLAIM / HEAL: a gift row standing in a lockout status is
 *    refused BY NAME at the claim-heal (both backends) and at the
 *    grant path's re-resolve arm — it never heals, never attaches,
 *    and its refusal reads as what it is (refunded), never as a
 *    silent absence.
 *  - READ: a born gift entitlement whose order stands in a lockout
 *    status confers no access at the access seam — the second line
 *    behind the revoke's expiry, so a refund whose expiry ever
 *    missed its rows still cannot deliver at any later read.
 * A DISPUTED gift locks out identically: a dispute freezes the
 * money question open, and the estate never delivers against money
 * it may have to give back (the Run Pack dispute-freeze precedent).
 */
export const GIFT_LOCKOUT_STATUSES: ReadonlySet<string> = new Set([
  "refunded",
  "disputed",
]);

/** The refund-lockout question, asked of an order row's recorded
 *  status: true when the order stands refunded or disputed and a
 *  gift on it must not deliver, redeem, or confer access. */
export function giftRefundLockout(orderStatus: string | null | undefined): boolean {
  return typeof orderStatus === "string" && GIFT_LOCKOUT_STATUSES.has(orderStatus);
}

/** The claim seam's named refusal reason for a lockout refusal. */
export const GIFT_REFUND_LOCKOUT_REASON = "gift_refund_lockout";

/**
 * CLAIM WINDOW (GF-1 terms of record, Nov 4, 2026: "If a gift is
 * never redeemed, it expires 12 months from purchase"; the delivery
 * mail promises it in words — "Good to claim for 12 months from
 * purchase. Once you claim it, it's yours outright."): an UNREDEEMED
 * gift may be claimed only within 12 months of its purchase. The
 * window bounds the CLAIM, never the claimed access — a gift claimed
 * in-window is the recipient's outright, and no read-side gate ever
 * re-asks its age. Like the lockout above, the question is gift law
 * in this module, asked of the order row's own recorded purchase
 * instant (the Supabase row's created_at / the dev row's createdAt —
 * the estate's recording of the purchase), and it is the F-7 fence's
 * app-side half: the rail half is Eric's refund act, the register
 * half is Money's, and this is the heal half.
 *
 * Edge semantics, named (the terms state the window; they print no
 * arithmetic, so the readings below are the build's, taken strict
 * where the text is silent):
 *  - 12 CALENDAR months from the purchase instant, computed in UTC,
 *    the anniversary clamped to the target month's last day (a
 *    Feb 29 purchase's window closes Feb 28, never Mar 1).
 *  - The window CLOSES at the anniversary instant: a claim at or
 *    after it is refused — the 12 months have run.
 *  - A row whose purchase instant is missing or unparseable cannot
 *    prove its window open and is refused, never waved through.
 * The seats mirror the lockout's exactly: both claim arms refuse an
 * expired gift BY NAME ahead of the generic payment gate, and the
 * grant path's re-resolve arm never re-resolves one into a grant.
 */
export const GIFT_CLAIM_WINDOW_MONTHS = 12;

/** The claim seam's named refusal reason for a window refusal. */
export const GIFT_CLAIM_WINDOW_EXPIRED_REASON = "gift_claim_window_expired";

/** The claim-window question, asked of an order row's recorded
 *  purchase instant: true when the gift's 12-month claim window has
 *  closed (or cannot be shown open) and an unredeemed gift on it
 *  must not deliver. Pure; `now` is injectable for the harnesses. */
export function giftClaimWindowExpired(
  purchasedAt: string | null | undefined,
  now: Date = new Date(),
): boolean {
  if (typeof purchasedAt !== "string") return true;
  const startMs = Date.parse(purchasedAt);
  if (Number.isNaN(startMs)) return true;
  const start = new Date(startMs);
  const end = new Date(startMs);
  end.setUTCDate(1);
  end.setUTCMonth(end.getUTCMonth() + GIFT_CLAIM_WINDOW_MONTHS);
  const lastDay = new Date(
    Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0),
  ).getUTCDate();
  end.setUTCDate(Math.min(start.getUTCDate(), lastDay));
  return now.getTime() >= end.getTime();
}

/**
 * The giftable catalog — PACKETS + BUNDLES ONLY (Eric's ruling,
 * Nov 3, 2026, 09:33 PST: "packets + bundles govern WHOLE" — the
 * design and the built mechanics conform to the one set). This
 * supersedes the Oct 24, 2026 scope call under which every
 * individual product was giftable (PLUS terms, the Sprint, tools
 * included); those kinds are OUT now, by the kind gate below.
 *
 * IN — exactly two catalog kinds:
 *  - kind "packet": the per-cert packets — each cert’s guide and
 *    system (all template-generated as kind "packet"). The
 *    *-upgrade SKUs are packet-kind too, but rungs are OUT by
 *    the rung gate below.
 *    Ladder rungs (the *-upgrade SKUs) are OUT — Eric’s ruling,
 *    Nov 9, 2026 ("Rule Side B whole — packets + bundles giftable,
 *    rungs conform to the form, companions out"): the gift picker
 *    (components/GiftForm.tsx) offers only non-rung products, and
 *    the predicate conforms to the form, so no path — picker,
 *    checkout, or webhook — honors a rung gift the form never
 *    offered. Rung-ness is judged by lib/entitlements’ ladderRung,
 *    the same definition the form filters on.
 *  - kind "bundle": the bundle SKUs, MINUS the named exclusions.
 *
 * OUT by the kind gate (no per-kind code remains — the gate IS the
 * exclusion): PLUS terms (kind "plus_term") · the Sprint
 * ("sprint") · the Background Packet Builder ("tool") · Crew
 * ("crew" — department seat products; a crew purchase creates a
 * department roster, not one person's access) · the Training
 * Division membership ("td_membership") · the study modules
 * ("module") · standalone gauges ("gauge") · the Diagnostic
 * ("diagnostic" — enrols only through the pilot path) · Field Mode
 * ("field-mode" — enrols only through issued grants) · the Retake
 * Reset ("retake-reset" — an engagement against the BUYER'S OWN
 * entered result; there is nothing to gift).
 *
 * OUT by name inside the bundle kind (each structural):
 *  - "gethired-run-pack" (the Get Hired Run Pack): the consumable
 *    whose grant is a token ledger minted to the BUYER by the
 *    webhook's Run Pack arm (order-bound tokens, buyer-resolved).
 *    Its mechanics are buyer-bound by design; a gift variant is a
 *    different feature, not an inch of this exception.
 *  - "fi2-exam-room-kit" and "ff1-exam-room-kit" (the Exam Room
 *    Kits): department exam-room instruments, ruled out of the
 *    giftable set by name in the same Nov 3 ruling.
 *
 * The CFI sale fence still bars the CFI packets until the NFPA 1030
 * (2024) re-base flip (Review 002 Decision 1, Oct 26, 2026) — a
 * gift is a sale into the recipient's account, so the bar reaches
 * it exactly as it reaches a direct purchase. All-Access stays
 * giftable: its CFI coverage is fenced where coverage is computed,
 * so a gifted pass confers no CFI before the flip either.
 */
const NON_GIFTABLE_BUNDLES: ReadonlySet<string> = new Set([
  "gethired-run-pack",
  "fi2-exam-room-kit",
  "ff1-exam-room-kit",
]);

/** Price-slot rows (Eric's structure ruling, Nov 9, 2026): the ICC
 *  and HazMat packages stand in the catalog gated at price 0 until
 *  Eric's tap fills their price slots. A gift is a sale at the
 *  catalog price — at 0 the gift would grant the package free —
 *  so a gated row is never giftable, whatever its kind. The check
 *  is structural (any gated row), not a name list: the same fence
 *  that keeps a gated row off every shelf keeps it out of the
 *  gift picker. */
const PRICE_SLOT_GATED = (slug: string): boolean => !!productBySlug(slug)?.gated;

/** Eric's giftability ruling, Nov 10, 2026 (the seat): the two new
 *  packages are GIFTABLE on their own terms — the ICC Package ($249,
 *  ungated, admitted by the general rule below without help) and the
 *  FULL HazMat Package ($249). The HazMat row keeps its gate for
 *  every shelf purpose (no card, no direct checkout until the
 *  Technician packet seats), but its gate is a content-timing
 *  condition, not a price fence — the price slot stands filled — so
 *  the ruling admits this one row to the giftable set despite the
 *  gate: a HazMat gift confers Awareness + Operations now and
 *  Technician when it seats, per the package's printed terms, and
 *  the gift row prints that condition (giftRowCondition below). No
 *  other gated row is admitted — the shirt-bundle and pilot-path
 *  rows stay out whole. */
const GIFTABLE_DESPITE_GATE: ReadonlySet<string> = new Set(["hazmat-package"]);

/** The printed condition a gift row carries, in the package card's
 *  own words — read from the row's includes lines, never re-typed:
 *  the HazMat row's Technician line. Null for every other row. */
export function giftRowCondition(slug: string): string | null {
  if (!GIFTABLE_DESPITE_GATE.has(slug)) return null;
  const product = productBySlug(slug);
  if (!product) return null;
  return product.includes.find((line) => line.includes("joins the package when")) ?? null;
}

export function isGiftableProduct(slug: string): boolean {
  const product = productBySlug(slug);
  if (!product) return false;
  if (product.kind !== "packet" && product.kind !== "bundle") return false;
  // Rungs conform to the form (Eric, Nov 9, 2026): the picker never
  // offers a ladder rung, so the predicate refuses one too — the
  // webhook honors nothing the form does not offer.
  if (ladderRung(slug)) return false;
  if (product.kind === "bundle" && NON_GIFTABLE_BUNDLES.has(slug)) return false;
  if (PRICE_SLOT_GATED(slug) && !GIFTABLE_DESPITE_GATE.has(slug)) return false;
  if (isCfiSaleFenced(product)) return false;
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
 *  - { ok: true, recipient, giftMessage } — a gift order naming
 *    its recipient (giftMessage: the giver's capped note, or null);
 *  - { ok: false, reason } — gift intent present (gift flag set) but
 *    the recipient data fails the fence: the webhook holds the order
 *    (held_gift_recipient) rather than granting it to anyone.
 * The purchaser's identity for the self-gift check is the order's
 * own buyer email (attrs.user_email — the checkout email LS reports),
 * never a custom-data field.
 */
/** The giver's note cap — the note rides inside the delivery
 *  email (Eric's ruling, Nov 6, 2026); a note is a note, not a
 *  letter. Enforced at the form, at parse, and at the mail
 *  builder's trim — any one suffices, all three agree. */
export const GIFT_MESSAGE_MAX = 500;

function cappedNote(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t ? t.slice(0, GIFT_MESSAGE_MAX) : null;
}

export function parseGiftCustomData(
  customData:
    | {
        gift?: unknown;
        recipient_name?: unknown;
        recipient_email?: unknown;
        gift_message?: unknown;
      }
    | undefined
    | null,
  purchaserEmail: string | null,
):
  | { ok: true; recipient: GiftRecipient; giftMessage: string | null }
  | { ok: false; reason: string }
  | null {
  if (!customData || customData.gift !== "1") return null;
  const valid = validateGiftRecipient(
    { name: customData.recipient_name, email: customData.recipient_email },
    purchaserEmail,
  );
  if (!valid.ok) return valid;
  return {
    ok: true,
    recipient: valid.recipient,
    giftMessage: cappedNote(customData.gift_message),
  };
}
