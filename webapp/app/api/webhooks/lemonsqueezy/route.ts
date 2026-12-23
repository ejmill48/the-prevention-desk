import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { productSlugForVariant } from "@/lib/checkout";
import { reservationBySlug, reservationSlugForVariant } from "@/lib/reservations";
import { productBySlug } from "@/lib/products";
import { isPlusCarryingSlug, retiredPlus10TotalCents, tdMemberSeatPriceCents } from "@/lib/entitlements";
import { freezeUnspentPackTokens, grantUnlocks, revokeRunPackOnRefund } from "@/lib/gethired.server";
import { entitlementForOrder, grantForOrder, orderStatusFor, profileDisplayName, recordByobHold, recordDiscountBindingHold, recordGiftHold, recordReservation, reservationStatusFor, resolveGrantBuyer, resolvePackBuyer, revokeForOrder, revokeReservationForOrder, userForOrder } from "@/lib/store.server";
import { buildGiftAccountMail, buildGiftSignupMail, giftDeliveryFailureDetail, sendGiftMail } from "@/lib/gift-mail.server";
import { BYOB_PICKS_CUSTOM_KEY, isByobSlug, parseByobPicks } from "@/lib/byob";
import { GIFT_PRICE_HELD_STATUS, GIFT_PRODUCT_HELD_STATUS, GIFT_RECIPIENT_HELD_STATUS, isGiftableProduct, parseGiftCustomData } from "@/lib/gifts";
import type { SessionUser } from "@/lib/types";
import { recordOpsError, recordWebhookEvent } from "@/lib/observability.server";
import { fetchOrderRedemption, lsApiConfigured } from "@/lib/lemonsqueezy.server";
import {
  appendReconciliationEvent,
  burnMismatch,
  burnRedeemed,
  codeByString,
  type DiscountCodeRow,
} from "@/lib/discount-codes.server";

/**
 * Lemon Squeezy webhook. LS is merchant of record; when an order completes,
 * this handler grants the buyer's entitlement — that grant is the ONLY way
 * purchases unlock content. Refunds and disputes run the same chain in
 * reverse: the entitlements the purchase granted are expired and the order
 * is marked, so a refunded buyer never keeps access.
 *
 * Security: when LEMONSQUEEZY_WEBHOOK_SECRET is set, the X-Signature header
 * must equal the hex HMAC-SHA256 of the RAW body, or the request is rejected
 * with 401. (LS does not sign with a timestamp — the raw body check is the
 * documented scheme.) The check runs before ANY event is dispatched, for
 * grants and revocations alike.
 *
 * PAYMENT GATE (Eric's directive, Oct 18): information unlocks only when
 * payment has fully gone through. A grant event whose order status is
 * anything other than a completed payment — "pending", "failed", or no
 * status at all — grants NOTHING: the event is acknowledged (200) so LS
 * stops retrying, the hold is logged for reconciliation, and nothing is
 * written to the store (a held row would trip the grant dedupe check if
 * the paid event follows). order_created grants only on status "paid";
 * subscription_created on "paid" or "active".
 *
 * PRODUCT DERIVATION (L1-01 cure, Oct 19, 2026): the granted product is
 * derived SOLELY from the variant actually paid for, via
 * productSlugForVariant(). meta.custom_data.product_slug is buyer-editable
 * checkout data (it rides the hosted checkout URL as a visible query
 * parameter), so it is NEVER used to decide a grant: a $59 variant paid
 * while claiming "all-access" grants the $59 product and nothing more.
 * A custom_data slug that disagrees with the variant-derived slug is
 * logged as a mismatch (advisory only) and the variant's product is
 * still the only one granted. Unknown variant id → no grant. The paid
 * amount is verified the same way: when attrs.total is present it must
 * equal the derived product's price (the catalog shelf price — and,
 * for a crew variant, the Training Division member seat price,
 * Commerce Wiring Batch, Oct 28, 2026 — the amounts LS can
 * legitimately charge for that variant), or nothing is granted and
 * nothing is written, matching the payment-gate hold convention.
 * The member seat price is additionally fenced in the grant path
 * (tdSeatDiscountFence): the amount check never sees membership.
 * Passing this amount check is NOT the whole grant decision: an
 * order paid at the RETIRED PLUS10 member price (90% of shelf —
 * Pricing Simplification Move 1, Oct 28, 2026) is refused BY NAME
 * at this check (reason "plus10_retired") and again in the grant
 * path (retiredPlus10Fence, recorded held_plus10_retired), because
 * that price no longer exists for any buyer; reconciliation is a
 * refund under the universal refund law.
 *
 * WEBHOOK RECORD + FAILURE SEMANTICS (S-1/S-2, Remediation,
 * Oct 22, 2026; rehearsed in the Sitting-Readiness design): EVERY
 * received event now leaves a durable webhook_events row through
 * lib/observability.server.ts — { eventId, eventType, orderRef,
 * outcome, reason }, payload SCRUBBED by the seam's shape (no raw
 * body, no buyer email, no signature can be stored). Response codes:
 *   - GRANTED / REVOKED / IGNORED → 200, as before.
 *   - DELIBERATE HOLDS → 200 (non-retryable; LS must stop), now WITH
 *     the durable row (outcome "held"): payment gate (reason
 *     "order_status"), missing email / unmapped variant ("unmapped"),
 *     unknown product ("unknown_product"), amount mismatch
 *     ("amount_mismatch"). Nothing is granted and nothing is written
 *     to the grant store for a hold — the webhook_events row is the
 *     reconciliation record, and it does not trip grant dedupe.
 *   - HANDLED GRANT / REVOKE FAILURES → 500 (retryable; LS retries):
 *     grantForOrder returning null (the buyer-unresolved,
 *     entitlement-insert-failure, and service-key-unset classes all
 *     surface this way) or grant/revoke throwing. The durable row
 *     (outcome "failed") is written BEFORE the 500 answers, so a
 *     failure LS will retry is never a failure we cannot see. Note
 *     the grant store's own deliberate refusals (PLUS10 fence,
 *     ladder fence) also return null from grantForOrder and so also
 *     answer 500 now: their held order rows remain the human
 *     reconciliation record, LS's retries re-hit the same fence, and
 *     no retry can ever grant past it — retryable is safe there,
 *     merely noisy, and it keeps "paid but not granted" uniformly
 *     visible instead of silently acknowledged.
 *   - BAD SIGNATURE → 401 and INVALID JSON → 400, as before, each
 *     ALSO rowed (eventType "bad-signature" / "unparseable", outcome
 *     "refused", no order ref — nothing in an unverified or
 *     unparseable body is trusted enough to record as an order ref).
 *   - MALFORMED BODY (Error Hunt F-1 cure, Oct 22, 2026): valid JSON
 *     is not necessarily an event — `null` parses cleanly and then
 *     crashed the handler on the first `.meta` read (500, retried by
 *     LS, repeatedly). After signature verification and parsing, the
 *     body SHAPE is validated before any property access (see
 *     shapeErrorOf): a non-object body (null / array / scalar), or
 *     an object missing the structures the handler dereferences
 *     (meta, meta.event_name, data, data.attributes — with
 *     meta.custom_data and attributes.first_order_item type-checked
 *     when present), is rowed eventType "malformed" (distinct from
 *     "unparseable": the JSON parsed, the event shape did not),
 *     outcome "refused", reason naming the shape-failure class, NO
 *     order ref and NO body content stored, and answered 400 —
 *     never 500. The guard sits AFTER signature verification, so an
 *     unsigned malformed body still fails signature first (401).
 * Recording never throws, so a failed record write can never change
 * an event's answer; the row is written before the response wherever
 * the semantics above call for one.
 *
 * Handled events:
 *   order_created              → grant the purchased product permanently
 *   subscription_created       → grant the PLUS term with its expiry
 *   order_refunded             → revoke the order's entitlements
 *   subscription_payment_refunded → revoke (invoice-shaped payload)
 *   order_disputed             → revoke + mark the order disputed
 * Everything else is acknowledged (200) and ignored, so LS stops retrying.
 *
 * GIFT ORDERS (the narrow gift exception — lib/gifts.ts; Eric,
 * Oct 24, 2026): an order whose custom data carries gift=1 grants
 * to the NAMED RECIPIENT, never the purchaser. The arm sits after
 * product derivation (the variant still decides WHAT was bought)
 * and applies three fences before the grant: the recipient must be
 * validly named and not the purchaser (held_gift_recipient), the
 * product must be giftable (held_gift_product), and the paid total
 * must equal the catalog price EXACTLY — for gifts every member
 * price leaves the legitimate set, and an absent total fails closed
 * (held_gift_price). A passing gift grants through grantForOrder
 * aimed at the recipient's email with userId null (the store's
 * id-first resolution must never see the purchaser's id); a
 * recipient with no account yet records the estate's ordinary
 * unmatched row under the recipient's email and heals through the
 * A3 claim-heal, fences re-run. Refunds of gift orders follow the
 * ordinary path: the stored order record names the recipient as
 * its buyer, so a refund revokes the recipient's access — the
 * purchaser never held any to keep.
 *
 * BYOB (Build Your Own Bundle — Eric's ruling, Oct 27, 2026: BYOB
 * SELLS AT LAUNCH; fulfillment/provisioning design, lib/byob.ts):
 * a byob-N order buys a COUNT at a flat price. The variant decides
 * the tier + price (amount-verified above, L1-01 untouched); the
 * buyer's pick — named in the /products picker — rides checkout
 * custom data (byob_picks) and can only AIM the grant inside the
 * purchased right, gift-recipient style: parseByobPicks proves
 * exactly N distinct packets from the server-side eligibility set
 * (the picker's own derivation; the CFI pair is ineligible while
 * the sale fence stands) before anything is written. A valid pick
 * provisions as COMPONENT entitlement rows — one per picked packet,
 * source "purchase", all bound to the order id — written by
 * grantForOrder (which re-validates at the write); no bare byob-N
 * row is ever the fulfillment, and the order row (byob-N slug,
 * amount, validated pick recorded) is the provenance. An unreadable
 * or invalid pick provisions NOTHING: the order records
 * held_byob_pick via recordByobHold, the event rows held, the
 * answer is the deliberate-hold 200, and a human reconciles (buyer
 * names the picks → grant by hand; otherwise refund under the
 * universal refund law). Refunds follow the ordinary path: revoke
 * tier 1 expires exactly the order's component rows. An unmatched
 * BYOB order (valid pick, no account yet) records its pick on the
 * unmatched row; the A3 claim-heal provisions the components from
 * it, re-validating at the heal.
 *
 * RUN PACK (wave 2c, Oct 19, 2026): the one consumable SKU,
 * gethired-run-pack ($29). Its grant is NOT the durable entitlement —
 * grantForOrder still runs (its order + entitlement rows are the
 * grants-by-order marker), and only a FRESH grant mints the ledger
 * tokens: grantUnlocks(buyer, 4, "run_pack") + grantUnlocks(buyer, 1,
 * "ai_review") — the review token is its own ledger source, never a
 * 5th loop token. A duplicate delivery finds the marker
 * (entitlementForOrder) and mints nothing twice. Derivation is the
 * cured discipline unchanged: the PAID VARIANT's mapped slug + the
 * amount actually paid vs the $29 shelf price (the pack carries no
 * member price, so $29.00 is the only legitimate total).
 *
 * ORDER GRAIN (RT-04/RT-10 re-attack, Oct 19, 2026): every minted
 * token is stamped with its order id (purchase_id), and refunds /
 * disputes act ONLY on the rows bound to their own order — the
 * account-wide revoke/freeze the re-attack proved (one order's
 * refund clawing back a second, undisputed purchase's tokens) is
 * gone. The refund rule lives in lib/gethired.server.ts
 * (revokeRunPackOnRefund, order-scoped): none of the order's loop
 * tokens consumed → the order's unspent rows are revoked; ≥1
 * consumed → nothing is revoked, the order's unspent rows are
 * FROZEN, and a human-reconciliation line is logged (the frozen
 * remainder is Eric's call — he unfreezes or revokes via admin;
 * nothing further is automated). A dispute freezes the disputed
 * order's rows the same way; legacy rows with no purchase binding
 * are never auto-touched by any order event.
 * PORT NOTE (Get Hired Entrance port, 2026-10-22): the Run Pack
 * token-grant engine below — the order_created Run Pack case, the
 * absent-total fail-closed arm, and the order_refunded /
 * order_disputed Run Pack arms — is ported from the gethired-build
 * branch's webhook under its real names (grantUnlocks /
 * freezeUnspentPackTokens / revokeRunPackOnRefund in
 * lib/gethired.server.ts; the grants-by-order marker reads
 * entitlementForOrder / userForOrder in lib/store.server.ts).
 * Canonical's cured behavior is preserved: the payment gate, the
 * L1-01 variant-only derivation, the amount check, and the
 * PLUS-fence grant path are canonical's, unchanged; non-Run-Pack
 * refunds/disputes follow canonical's revoke path exactly, and the
 * branch's Lane D single-order-resolution flow applies to Run Pack
 * ledger events only.
 *
 * FOUNDING RESERVATIONS (R-01 deposit test — Instrument Spec,
 * files/Deposit Test - Instrument Spec - 2026-10-25.md; intake
 * built Oct 28, 2026): reservation variants live in their OWN env
 * maps (lib/reservations.ts) and resolve ONLY there. On the grant
 * path, a reservation arm sits after the payment gate and before
 * the ordinary derivation: it verifies the paid total equals the
 * line's ruled deposit exactly, records the deposit as a
 * reservation (lib/store.server.ts recordReservation), and returns
 * — a reservation variant never reaches productSlugForVariant,
 * the gift/BYOB/Run Pack arms, the discount reconciliation, or
 * grantForOrder, and grants NOTHING. On the revoke path, an
 * intercept routes reservation orders (variant-resolved or
 * stored-row-resolved) to revokeReservationForOrder — a row flip
 * with zero grant-side effects and the F-5 classification capture
 * carried inside it; the generic revoke tiers below never see a
 * reservation order.
 */

const REVOKE_EVENTS: Record<string, "refunded" | "disputed"> = {
  order_refunded: "refunded",
  subscription_payment_refunded: "refunded",
  order_disputed: "disputed",
};

const RUN_PACK_SLUG = "gethired-run-pack";

interface LsPayload {
  meta?: {
    event_name?: string;
    webhook_id?: string | number;
    custom_data?: {
      product_slug?: string;
      user_id?: string;
      gift?: string;
      recipient_name?: string;
      recipient_email?: string;
      /** BYOB only (lib/byob.ts): the buyer's pick, comma-joined
       *  packet slugs named in the picker. Read ONLY through
       *  parseByobPicks — never trusted raw. */
      byob_picks?: string;
    };
  };
  data?: {
    id?: string | number;
    attributes?: {
      user_email?: string;
      identifier?: string;
      /** LS's buyer-facing order number (the № 5005412 form the
       *  receipt prints) — recorded on reservation rows as a claim
       *  key (keying conform, Nov 12, 2026). */
      order_number?: number | string;
      total?: number; // cents
      subtotal?: number; // cents — the tax-invariant line value (the reservation arm's amount key, Nov 12, 2026)
      tax?: number; // cents — LS's tax component of the total (SEC-DF-01)
      status?: string;
      renews_at?: string | null;
      ends_at?: string | null;
      first_order_item?: {
        product_id?: number;
        variant_id?: number;
        product_name?: string;
      };
      product_id?: number;
      variant_id?: number;
    };
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * SHAPE GUARD (Error Hunt F-1 cure, Oct 22, 2026). Runs on the parsed
 * body BEFORE any property is read off it. Every structure the
 * handler dereferences is checked here: the body itself must be a
 * plain object; meta must be a plain object carrying a non-empty
 * string event_name; meta.custom_data, when present, must be a plain
 * object whose product_slug / user_id, when present, are strings;
 * data must be a plain object; data.attributes must be a plain
 * object; attributes.first_order_item, when present, must be a plain
 * object. Returns the shape-failure class (stored as the row's
 * reason) or null when the shape is dispatchable. A failure degrades
 * to the rejected-body path (400 + refused row) instead of throwing
 * — `null` is valid JSON, so parsing alone can never prove shape.
 */
function shapeErrorOf(parsed: unknown): string | null {
  if (!isPlainObject(parsed)) return "non_object_body";
  if (parsed.meta === undefined || parsed.meta === null) return "missing_meta";
  if (!isPlainObject(parsed.meta)) return "invalid_meta";
  if (typeof parsed.meta.event_name !== "string" || parsed.meta.event_name.length === 0) {
    return "missing_event_name";
  }
  const customData = parsed.meta.custom_data;
  if (customData !== undefined && customData !== null) {
    if (!isPlainObject(customData)) return "invalid_custom_data";
    if (customData.product_slug != null && typeof customData.product_slug !== "string") {
      return "invalid_custom_data";
    }
    if (customData.user_id != null && typeof customData.user_id !== "string") {
      return "invalid_custom_data";
    }
    // Gift fields (Oct 24, 2026): when present, strings — the gift
    // arm reads them, and a non-string must fail shape here rather
    // than coerce downstream.
    for (const key of ["gift", "recipient_name", "recipient_email", "gift_message"] as const) {
      const v = (customData as Record<string, unknown>)[key];
      if (v != null && typeof v !== "string") return "invalid_custom_data";
    }
  }
  if (parsed.data === undefined || parsed.data === null) return "missing_data";
  if (!isPlainObject(parsed.data)) return "invalid_data";
  if (parsed.data.attributes === undefined || parsed.data.attributes === null) {
    return "missing_attributes";
  }
  if (!isPlainObject(parsed.data.attributes)) return "invalid_attributes";
  const firstOrderItem = parsed.data.attributes.first_order_item;
  if (firstOrderItem !== undefined && firstOrderItem !== null && !isPlainObject(firstOrderItem)) {
    return "invalid_first_order_item";
  }
  return null;
}

function verifySignature(rawBody: string, signature: string | null): boolean {
  const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET;
  if (!secret) {
    // Fail closed in real production (Supabase mode): an unsigned
    // order_created would grant paid products to anyone who can POST.
    // Unsigned acceptance remains for the local dev store only. (P7 audit.)
    if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
      console.error("[webhook] LEMONSQUEEZY_WEBHOOK_SECRET unset in production mode — rejecting unsigned event");
      return false;
    }
    console.warn("[webhook] LEMONSQUEEZY_WEBHOOK_SECRET unset — accepting unsigned event (dev only)");
    return true;
  }
  if (!signature) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

/** The order reference the route already uses for an event — the LS
 *  order identifier, falling back to the payload's data id. Empty
 *  becomes null (an unverified/unparseable body never reaches this). */
function orderRefOf(payload: LsPayload): string | null {
  const attrs = payload.data?.attributes ?? {};
  const ref = attrs.identifier ?? (payload.data?.id != null ? String(payload.data.id) : "");
  return ref ? String(ref) : null;
}

/** LS sends a webhook id in meta (not a per-delivery event id); it is
 *  the only event identifier available, so it is what the row carries. */
function eventIdOf(payload: LsPayload): string | null {
  const id = payload.meta?.webhook_id;
  return id != null && String(id) ? String(id) : null;
}

/** Resolve the buyer for a REVOCATION or DISPUTE (RT-04,
 *  Red Team fix, Oct 19, 2026): the STORED ORDER RECORD is the only
 *  authority — the account the verified purchase actually granted to
 *  (userForOrder in lib/store.server.ts). The payload's
 *  custom_data.user_id is buyer-editable checkout data: it may never
 *  be the sole authority here, and a hint naming a different account
 *  than the order record is logged for human reconciliation while
 *  the ORDER RECORD's buyer (or no one) is acted on. An unmatched
 *  order record (no buyer attached) resolves to null: nothing is
 *  revoked or frozen for it automatically.
 *
 *  Lane D (RT3-LOW-1, Oct 19, 2026): this resolution is now THE
 *  order resolution for the whole revoke path — the entitlement
 *  effect (revokeForOrder) and the Run Pack token effects both key
 *  off the SAME resolved order record, under the same payload key
 *  (attributes.identifier, falling back to the numeric data.id —
 *  the same key derivation the grant path records orders under).
 *  The pre-Lane-D handler let revokeForOrder's email+product
 *  fallback expire the marker entitlement under a key the token
 *  path could not resolve, so an identifier-less pack refund
 *  revoked the marker and left all 5 tokens spendable. A revoke
 *  event whose order record cannot be resolved now performs
 *  NEITHER effect and logs for human reconciliation. */
async function resolveOrderBuyer(
  orderId: string,
  userIdHint: string | null,
): Promise<SessionUser | null> {
  try {
    const buyer = await userForOrder(orderId);
    if (!buyer) {
      console.log(
        `[webhook] RT-04 — no stored order record with a buyer for order ${orderId}; ` +
          `no revocation or ledger action taken (reconcile by hand)`,
      );
      return null;
    }
    if (userIdHint && userIdHint !== buyer.id) {
      console.log(
        `[webhook] RT-04 mismatch — order ${orderId}: custom_data user_id names a different account ` +
          `than the stored order record; acting on the order record's buyer only`,
      );
    }
    return buyer;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-signature");

  if (!verifySignature(rawBody, signature)) {
    // S-1/S-2: rowed as a refusal with NOTHING extracted from the
    // unverified body — no event type, no order ref is trusted.
    await recordWebhookEvent({
      eventType: "bad-signature",
      outcome: "refused",
      reason: "invalid_signature",
    });
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    await recordWebhookEvent({
      eventType: "unparseable",
      outcome: "refused",
      reason: "invalid_json",
    });
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  // Shape guard (F-1): the parsed value is validated as a whole
  // before `payload.meta` or any other property is read — a signed
  // `null` (or array / scalar / structure-less object) used to crash
  // here with a 500 that LS retries. Rejected like unparseable JSON
  // (400 + refused row, no order ref, no body content), under the
  // distinct eventType "malformed".
  const shapeError = shapeErrorOf(parsed);
  if (shapeError) {
    await recordWebhookEvent({
      eventType: "malformed",
      outcome: "refused",
      reason: shapeError,
    });
    return NextResponse.json({ error: "Malformed event body." }, { status: 400 });
  }
  const payload = parsed as LsPayload;

  const event = payload.meta?.event_name ?? "";
  const eventId = eventIdOf(payload);
  const orderRef = orderRefOf(payload);

  // Refunds / disputes first: revoke whatever the original purchase granted.
  // These payloads are shaped differently (an order for order_refunded, a
  // subscription invoice for subscription_payment_refunded), so the store
  // layer matches on a fallback chain — order id, then buyer + product.
  const revokeStatus = REVOKE_EVENTS[event];
  if (revokeStatus) {
    const attrs = payload.data?.attributes ?? {};
    // FOUNDING RESERVATIONS (R-01, Oct 28, 2026): a refund /
    // dispute for a RESERVATION order flips the reservation row
    // and NOTHING else. Detection is two-legged: the event's
    // variant resolves in the RESERVATION map, or the stored order
    // row stands in a reservation status (the stored record is the
    // authority — RT-04 — and covers invoice-shaped events whose
    // payload carries no mappable variant). The generic revoke
    // below must never see a reservation order: with zero
    // entitlements revoked (always true for a deposit — none
    // exist) its fallback tiers would expire the buyer's
    // entitlement for the named product, or ALL their term
    // entitlements — and a deposit buyer may hold real purchases
    // this event has no business touching. A reservation order
    // also carries no Run Pack tokens and no discount-binding
    // hold, so nothing below this arm applies to it.
    // revokeReservationForOrder carries the F-5 classification
    // capture inside the act, exactly as the generic dispatcher
    // does. A flip that finds no reservation row (the order was
    // held at intake for an amount mismatch and never recorded)
    // is logged for human reconciliation — LS has refunded at
    // its side either way.
    {
      const reservationOrderId =
        attrs.identifier ?? String(payload.data?.id ?? "");
      const reservationVariantSlug = reservationSlugForVariant(
        attrs.first_order_item?.variant_id ?? attrs.variant_id,
      );
      if (
        reservationVariantSlug ||
        (await reservationStatusFor(reservationOrderId)) !== null
      ) {
        const flipped = await revokeReservationForOrder({
          orderId: reservationOrderId,
          status: revokeStatus,
          refundActRef: event,
        });
        if (!flipped) {
          console.log(
            `[webhook] ${event} for reservation order ${reservationOrderId} found no recorded ` +
              `reservation row to flip (held at intake, or already terminal) — reconciling by hand`,
          );
        }
        await recordWebhookEvent({
          eventId,
          eventType: event,
          orderRef,
          outcome: "revoked",
          reason: revokeStatus,
        });
        return NextResponse.json({
          received: true,
          revoked: 0,
          reserved: true,
        });
      }
    }
    // Run Pack ledger events (branch port): the refund's product is
    // derived from the PAID VARIANT, exactly as grants are (a
    // custom_data claim alone never triggers a ledger revoke; it is
    // only the fallback when the event carries no mappable variant,
    // e.g. an invoice-shaped payload). The decision rule itself
    // lives in revokeRunPackOnRefund — ORDER-scoped: zero use OF
    // THIS ORDER revokes this order's unspent tokens; any use of
    // this order freezes the rest.
    const variantSlug = productSlugForVariant(
      attrs.first_order_item?.variant_id ?? attrs.variant_id,
    );
    const isRunPackLedgerEvent =
      variantSlug === RUN_PACK_SLUG ||
      (variantSlug === null && payload.meta?.custom_data?.product_slug === RUN_PACK_SLUG);
    // Lane D / RT3-LOW-1 (branch), Run Pack events only: ONE order
    // resolution for BOTH effects. The order key is derived exactly
    // as the grant path records it (attributes.identifier, else the
    // numeric data.id), and the stored order record is resolved
    // BEFORE anything is revoked, frozen, or expired. An event that
    // cannot resolve its order record performs NEITHER effect and is
    // rowed as a hold for human reconciliation. Canonical's non-pack
    // revoke path below is untouched.
    let orderBuyer: SessionUser | null = null;
    if (isRunPackLedgerEvent) {
      const orderKey = attrs.identifier ?? String(payload.data?.id ?? "");
      orderBuyer = await resolveOrderBuyer(
        orderKey,
        payload.meta?.custom_data?.user_id ?? null,
      );
      if (!orderBuyer) {
        console.log(
          `[webhook] ${event} for order ${orderKey} — the order record does not resolve; ` +
            `NEITHER the entitlement nor any ledger token is touched (reconcile by hand)`,
        );
        await recordWebhookEvent({
          eventId,
          eventType: event,
          orderRef,
          outcome: "held",
          reason: "runpack_order_unresolved",
        });
        return NextResponse.json({ received: true, revoked: 0, runPack: null });
      }
    }
    let revoked: number;
    let runPackResult: { frozen: number } | Awaited<ReturnType<typeof revokeRunPackOnRefund>> | null = null;
    try {
      revoked = await revokeForOrder({
        orderId: attrs.identifier ?? String(payload.data?.id ?? ""),
        userEmail: attrs.user_email ?? null,
        userId: payload.meta?.custom_data?.user_id ?? null,
        productSlug:
          payload.meta?.custom_data?.product_slug ??
          productSlugForVariant(attrs.first_order_item?.variant_id ?? attrs.variant_id),
        status: revokeStatus,
        // F-5: the classification capture inside revokeForOrder
        // carries this event as its act reference.
        refundActRef: event,
      });
      if (isRunPackLedgerEvent && orderBuyer) {
        const orderKey = attrs.identifier ?? String(payload.data?.id ?? "");
        if (revokeStatus === "disputed") {
          // RT-10 (branch), order-scoped by RT-04: a chargeback
          // FREEZES the disputed order's unspent pack-sourced
          // tokens while the dispute is open. Unfreezing is a
          // human/admin act (Eric's), never automated in v1.
          const frozen = await freezeUnspentPackTokens(orderBuyer, orderKey);
          runPackResult = { frozen };
        } else {
          runPackResult = await revokeRunPackOnRefund(orderBuyer, orderKey);
        }
      }
    } catch (e) {
      console.error(
        `[webhook] revoke failed for ${event} (order ${orderRef ?? "(none)"}): ${e instanceof Error ? e.message : String(e)}`,
      );
      await recordWebhookEvent({
        eventId,
        eventType: event,
        orderRef,
        outcome: "failed",
        reason: "revoke_error",
      });
      // Retryable: a revoke that did not complete must be retried,
      // never acknowledged away (a refunded buyer keeping access is
      // the failure this path exists to prevent).
      return NextResponse.json({ received: false, error: "Revoke failed." }, { status: 500 });
    }
    await recordWebhookEvent({
      eventId,
      eventType: event,
      orderRef,
      outcome: "revoked",
      reason: revokeStatus,
    });
    // Discount-register hold closure by refund (design §3.3; audit
    // S-4 cure): when the refunded order was a held_discount_binding
    // order, the refund IS Eric's closure act — the register
    // appends its reconciled_refund event so the hold's paper trail
    // closes with the order row's flip above. Hold-gated and
    // idempotent inside the register (no held_binding event for
    // this order → nothing appended; a repeated refund delivery
    // appends nothing twice). Fail-soft: the revoke already landed;
    // a missing event is an ops gap, never a reason to 500 a
    // completed revoke into a redelivery loop.
    if (revokeStatus === "refunded") {
      try {
        await appendReconciliationEvent({
          orderId: attrs.identifier ?? String(payload.data?.id ?? ""),
          outcome: "refund",
          actor: "webhook",
        });
      } catch (e) {
        console.error(
          `[webhook] reconciled_refund append failed for order ${orderRef ?? "(none)"}: ${e instanceof Error ? e.message : String(e)} — the revoke stands; the register event reconciles from the ops closure act.`,
        );
      }
    }
    if (isRunPackLedgerEvent) {
      return NextResponse.json({ received: true, revoked, runPack: runPackResult });
    }
    return NextResponse.json({ received: true, revoked });
  }

  if (event !== "order_created" && event !== "subscription_created") {
    await recordWebhookEvent({
      eventId,
      eventType: event || "unknown",
      orderRef,
      outcome: "ignored",
    });
    return NextResponse.json({ received: true, ignored: event || "unknown" });
  }

  const attrs = payload.data?.attributes ?? {};

  // The payment gate itself — see the header comment. Runs before ANY
  // grant work, for packet orders and PLUS subscriptions alike.
  const orderStatus = attrs.status ?? null;
  const paidStatuses = event === "subscription_created" ? ["paid", "active"] : ["paid"];
  if (!orderStatus || !paidStatuses.includes(orderStatus)) {
    console.log(
      `[webhook] ${event} held — order status ${orderStatus ?? "(absent)"} is not a completed payment ` +
        `(order ${attrs.identifier ?? String(payload.data?.id ?? "")}); nothing granted`,
    );
    await recordWebhookEvent({
      eventId,
      eventType: event,
      orderRef,
      outcome: "held",
      reason: "order_status",
    });
    return NextResponse.json({
      received: true,
      granted: false,
      held: true,
      reason: "order_status",
      status: orderStatus,
    });
  }

  // FOUNDING RESERVATION ARM (R-01, Oct 28, 2026 — lib/reservations.ts
  // carries the catalog and the law; the Instrument Spec governs).
  // Runs after the payment gate and BEFORE the ordinary product
  // derivation: a variant that resolves in the RESERVATION map is a
  // deposit, and a deposit is recorded as a reservation and grants
  // NOTHING — it never reaches productSlugForVariant, the gift /
  // BYOB / Run Pack arms, the discount reconciliation, or
  // grantForOrder, on any path. Derivation is from the paid variant
  // SOLELY (L1-01): a custom_data product_slug naming a reservation
  // is advisory only, and one that disagrees is logged exactly like
  // the ordinary mismatch below. The amount law (CORRECTED
  // Nov 12, 2026 — seat ruling on the amount_mismatch hold of LS
  // order 10018662): the SUBTOTAL must equal the line's ruled
  // deposit exactly, with total and tax present as sanity bounds
  // (total ≥ subtotal, tax ≥ 0; all three present, integer
  // cents). LS reports this store's totals TAX-INCLUSIVE — on
  // the exhibit order, total 24950 == subtotal 24950 with tax
  // 2144 carried as the component INSIDE the total — so the
  // subtotal is the tax-invariant line value: the reservation
  // variant's price IS the deposit, and it stands in the
  // subtotal under both tax shapes LS reports (Rec 1, Oct 30,
  // 2026: subtotal 2950 · tax 277 · total 3227, tax added on
  // top). The SEC-DF-01 premise this arm was built on
  // (total − tax === deposit) is FALSIFIED by the exhibit: it
  // computed 22806 ≠ 24950 and held a legitimate paid deposit,
  // and it fails every tax-inclusive order the same way. The
  // widening is by the subtotal line ONLY — zero tolerance: a
  // mismatched subtotal, an absent or non-integer amount field,
  // a negative tax, or a total below the subtotal holds
  // (outcome "held", reason "amount_mismatch"), writes no store
  // row, and reconciles by hand. The recorded amount is the
  // deposit itself, never the taxed total. PLUS reservations arrive as subscription_created (a PLUS
  // term is a subscription product at LS; the deposit itself is a
  // one-time payment) — the subscription's later lifecycle events
  // carry their own names and fall to the ignored path above.
  const reservationVariantId =
    attrs.first_order_item?.variant_id ?? attrs.variant_id;
  const reservationSlug = reservationSlugForVariant(reservationVariantId);
  if (reservationSlug) {
    const reservationOrderId =
      attrs.identifier ?? String(payload.data?.id ?? "");
    const claimedReservation =
      payload.meta?.custom_data?.product_slug ?? null;
    if (claimedReservation && claimedReservation !== reservationSlug) {
      console.log(
        `[webhook] custom_data product_slug mismatch — reservation order ${reservationOrderId} claims ${claimedReservation} ` +
          `but paid variant ${reservationVariantId ?? "(absent)"} maps to ${reservationSlug}; ` +
          `recording the variant's reservation only`,
      );
    }
    const reservationLine = reservationBySlug(reservationSlug);
    if (!reservationLine) {
      // The env map names a slug the catalog does not carry — a
      // configuration error at the sitting, never a buyer's fault.
      // Fail closed like an unknown product: held, rowed, nothing
      // written.
      console.error(
        `[webhook] reservation variant ${reservationVariantId ?? "(absent)"} maps to ${reservationSlug}, ` +
          `which the reservation catalog does not carry (order ${reservationOrderId}); nothing recorded`,
      );
      await recordWebhookEvent({
        eventId,
        eventType: event,
        orderRef,
        outcome: "held",
        reason: "unknown_reservation",
      });
      return NextResponse.json({
        received: true,
        granted: false,
        reason: "unknown reservation",
      });
    }
    const reservationEmail = attrs.user_email;
    if (!reservationEmail) {
      console.log("[webhook] reservation event missing email", {
        event,
        variantId: reservationVariantId,
      });
      await recordWebhookEvent({
        eventId,
        eventType: event,
        orderRef,
        outcome: "held",
        reason: "unmapped",
      });
      return NextResponse.json({
        received: true,
        granted: false,
        reason: "unmapped",
      });
    }
    const paidSubtotal = attrs.subtotal;
    const paidTotal = attrs.total;
    const paidTax = attrs.tax;
    if (
      typeof paidSubtotal !== "number" ||
      !Number.isInteger(paidSubtotal) ||
      typeof paidTotal !== "number" ||
      !Number.isInteger(paidTotal) ||
      typeof paidTax !== "number" ||
      !Number.isInteger(paidTax) ||
      paidTax < 0 ||
      paidTotal < paidSubtotal ||
      paidSubtotal !== reservationLine.depositCents
    ) {
      console.log(
        `[webhook] ${event} held — reservation order ${reservationOrderId} (${reservationSlug}) paid ` +
          `subtotal ${typeof paidSubtotal === "number" ? paidSubtotal : "(absent subtotal)"} / ` +
          `total ${typeof paidTotal === "number" ? paidTotal : "(absent total)"} / ` +
          `tax ${typeof paidTax === "number" ? paidTax : "(absent tax)"} but the ruled deposit is ` +
          `${reservationLine.depositCents} cents; nothing recorded, nothing granted`,
      );
      await recordWebhookEvent({
        eventId,
        eventType: event,
        orderRef,
        outcome: "held",
        reason: "amount_mismatch",
      });
      return NextResponse.json({
        received: true,
        granted: false,
        reason: "amount_mismatch",
      });
    }
    // Buyer resolution is the grant path's own (resolveGrantBuyer —
    // id hint first, then email); it names the account for the
    // RECORD only. A null buyer is the expected shape for a
    // stranger reservation: the row records under the checkout
    // email and reconciles at gate-off by email (spec §4).
    const reservationBuyer = await resolveGrantBuyer({
      userEmail: reservationEmail,
      userIdHint: payload.meta?.custom_data?.user_id ?? null,
    });
    await recordReservation({
      orderId: reservationOrderId,
      // The buyer keys (keying conform, Nov 12, 2026): the numeric
      // LS id + the buyer-facing order number ride the record so
      // the (D) claim can resolve the row by any of the three
      // identifiers a buyer can hold. Absent-safe — recordReservation
      // omits a key the payload does not carry.
      lsOrderId: payload.data?.id != null ? String(payload.data.id) : null,
      orderNumber: attrs.order_number != null ? String(attrs.order_number) : null,
      reservationSlug,
      reservedProductSlug: reservationLine.reservedSlug,
      amountCents: reservationLine.depositCents,
      fullPriceCents: reservationLine.fullPriceCents,
      buyerEmail: reservationEmail,
      buyerUserId: reservationBuyer?.id ?? null,
    });
    console.log(
      `[webhook] ${event} reservation recorded — order ${reservationOrderId} (${reservationSlug}) ` +
        `deposit ${reservationLine.depositCents} cents from ${reservationEmail} ` +
        `(paid total ${attrs.total} cents incl. tax ${attrs.tax}); NO entitlement granted`,
    );
    await recordWebhookEvent({
      eventId,
      eventType: event,
      orderRef,
      outcome: "reserved",
    });
    return NextResponse.json({
      received: true,
      reserved: true,
      granted: false,
    });
  }

  const email = attrs.user_email;
  const orderId = attrs.identifier ?? String(payload.data?.id ?? "");
  const variantId = attrs.first_order_item?.variant_id ?? attrs.variant_id;
  // L1-01 cure: the grant derives SOLELY from the paid variant id.
  // custom_data.product_slug is buyer-editable and is never consulted
  // for the grant — it is only compared, for the mismatch log below.
  const productSlug = productSlugForVariant(variantId);
  const claimedSlug = payload.meta?.custom_data?.product_slug ?? null;
  if (claimedSlug && claimedSlug !== productSlug) {
    console.log(
      `[webhook] custom_data product_slug mismatch — order ${orderId} claims ${claimedSlug} ` +
        `but paid variant ${variantId ?? "(absent)"} maps to ${productSlug ?? "(unmapped)"}; ` +
        `granting the variant's product only`,
    );
  }

  if (!email || !productSlug) {
    console.log("[webhook] event missing email or product mapping", { event, email, variantId });
    await recordWebhookEvent({
      eventId,
      eventType: event,
      orderRef,
      outcome: "held",
      reason: "unmapped",
    });
    return NextResponse.json({ received: true, granted: false, reason: "unmapped" });
  }

  const product = productBySlug(productSlug);
  if (!product) {
    console.log(`[webhook] unknown product slug ${productSlug}`);
    await recordWebhookEvent({
      eventId,
      eventType: event,
      orderRef,
      outcome: "held",
      reason: "unknown_product",
    });
    return NextResponse.json({ received: true, granted: false, reason: "unknown product" });
  }

  // GIFT ARM (the narrow gift exception — lib/gifts.ts carries the
  // law; Eric, Oct 24, 2026). An order whose custom data carries
  // gift=1 is a purchase for SOMEONE ELSE: the grant, if any, is
  // born in the recipient's account and the purchaser receives
  // nothing. Recipient identity comes from custom data because
  // naming the recipient at purchase IS the ruled mechanic — and it
  // can only ever aim a full-price, amount-verified grant at the
  // person the purchaser named, so the buyer-editable surface buys
  // an attacker nothing the ordinary path doesn't already allow.
  // The fences fire BEFORE the grant path, in the held family's
  // shape: the paid order is recorded under its held status
  // (recordGiftHold), grants nothing, and reconciles by a human.
  const giftParse = parseGiftCustomData(payload.meta?.custom_data, email);
  const giftRecipient = giftParse && giftParse.ok ? giftParse.recipient : null;
  const holdGift = async (status: string, reason: string) => {
    await recordGiftHold({
      orderId,
      productSlug,
      amountCents: typeof attrs.total === "number" ? attrs.total : 0,
      status,
      recipientName:
        typeof payload.meta?.custom_data?.recipient_name === "string"
          ? payload.meta.custom_data.recipient_name
          : "",
      recipientEmail:
        typeof payload.meta?.custom_data?.recipient_email === "string"
          ? payload.meta.custom_data.recipient_email
          : "",
      purchaserEmail: email,
      purchaserUserId: payload.meta?.custom_data?.user_id ?? null,
    });
    console.log(
      `[webhook] ${event} gift held — order ${orderId} (${productSlug}) recorded ${status}: ${reason}`,
    );
    await recordWebhookEvent({
      eventId,
      eventType: event,
      orderRef,
      outcome: "held",
      reason,
    });
    return NextResponse.json({ received: true, granted: false, held: true, reason });
  };
  if (giftParse && !giftParse.ok) {
    return holdGift(GIFT_RECIPIENT_HELD_STATUS, "gift_recipient");
  }
  if (giftRecipient && !isGiftableProduct(productSlug)) {
    return holdGift(GIFT_PRODUCT_HELD_STATUS, "gift_product");
  }

  // Amount verification (L1-01 cure): a present total must equal the
  // derived product's price — the catalog shelf price, or the
  // Training Division member seat price on a crew variant (below).
  // A total equal to the RETIRED PLUS10 member price (90% of shelf,
  // in-scope slugs) is refused BY NAME (reason "plus10_retired") —
  // never folded into the generic mismatch (Move 1, Oct 28, 2026).
  // A mismatch grants NOTHING and writes NOTHING to the grant store
  // (the payment-gate hold convention: a written row would trip the
  // grant dedupe check if a corrected event follows); the hold is
  // logged for reconciliation — and, since S-1/S-2, durably rowed in
  // webhook_events (which is not the grant store and trips nothing).
  if (typeof attrs.total === "number") {
    // Gift orders (the arm above): the legitimate set is exactly
    // ONE amount — the catalog price. A gift paid at a member price
    // (a purchaser could type a code into the hosted checkout) is a discounted gift, which the
    // exception does not open: held_gift_price, recorded, granted
    // nothing, reconciled by a human.
    const expectedCents = [product.price].map((p) => Math.round(p * 100));
    // BOOKS CONFORM (Eric's ruling, Dec 22, 2026): the TD member
    // seat price is RETIRED with the membership record — it is no
    // longer a legitimate charge. A total at the retired member
    // price refuses BY NAME below (reason "td_seat_retired"),
    // beside the PLUS10 pattern; the arithmetic helper
    // (tdMemberSeatPriceCents) survives only as that signature.
    if (!expectedCents.includes(attrs.total)) {
      if (giftRecipient) return holdGift(GIFT_PRICE_HELD_STATUS, "gift_price");
      // RETIRED PLUS10 (Move 1, Oct 28, 2026): the retired code's
      // charge signature refuses by name — a leaked or replayed
      // PLUS10 checkout, or a stale LS-side discount. Same hold
      // convention as the mismatch (no grant, no grant-store row,
      // durably rowed in webhook_events), a distinct reason.
      // RETIRED TD SEAT PRICE (Books Conform, Dec 22, 2026): a
      // total at the cleared membership's 15%-off seat price
      // refuses by name — a stale checkout or a leaked code —
      // never granted, held for reconciliation like PLUS10's.
      const tdRetiredCents = tdMemberSeatPriceCents(product);
      if (tdRetiredCents !== undefined && attrs.total === tdRetiredCents) {
        console.log(
          `[webhook] ${event} held — paid amount ${attrs.total} is the RETIRED Training Division member seat price of ` +
            `${productSlug} (membership record cleared Dec 22, 2026; order ${orderId}); nothing granted`,
        );
        await recordWebhookEvent({
          eventId,
          eventType: event,
          orderRef,
          outcome: "held",
          reason: "td_seat_retired",
        });
        return NextResponse.json({ received: true, granted: false, reason: "td_seat_retired" });
      }
      const retiredTotal = retiredPlus10TotalCents(productSlug);
      if (retiredTotal !== undefined && attrs.total === retiredTotal) {
        console.log(
          `[webhook] ${event} held — paid amount ${attrs.total} is the RETIRED PLUS10 member price of ` +
            `${productSlug} (retired Oct 28, 2026, Pricing Simplification Move 1; order ${orderId}); nothing granted`,
        );
        await recordWebhookEvent({
          eventId,
          eventType: event,
          orderRef,
          outcome: "held",
          reason: "plus10_retired",
        });
        return NextResponse.json({ received: true, granted: false, reason: "plus10_retired" });
      }
      console.log(
        `[webhook] ${event} held — paid amount ${attrs.total} does not equal the price of ` +
          `${productSlug} (${expectedCents.join(" or ")} cents; order ${orderId}); nothing granted`,
      );
      await recordWebhookEvent({
        eventId,
        eventType: event,
        orderRef,
        outcome: "held",
        reason: "amount_mismatch",
      });
      return NextResponse.json({ received: true, granted: false, reason: "amount_mismatch" });
    }
  } else if (productSlug === RUN_PACK_SLUG || giftRecipient) {
    // RT-11 (branch, Oct 19, 2026): fail CLOSED for the Run Pack —
    // its grant requires the paid total PRESENT and equal to the
    // $29 shelf total. An absent total is held exactly like a wrong
    // amount: no grant, no tokens, no order row in the grant store.
    // Gift orders fail closed the same way (Oct 24, 2026): a gift
    // whose paid total is absent can never prove it paid full
    // price, so it holds as held_gift_price instead of granting on
    // the catalog fallback the generic path uses below.
    if (giftRecipient) return holdGift(GIFT_PRICE_HELD_STATUS, "gift_price");
    console.log(
      `[webhook] ${event} held — the Run Pack order ${orderId} carries NO paid total; ` +
        `a pack grant requires the total present and equal to the shelf price; nothing granted`,
    );
    await recordWebhookEvent({
      eventId,
      eventType: event,
      orderRef,
      outcome: "held",
      reason: "amount_mismatch",
    });
    return NextResponse.json({ received: true, granted: false, reason: "amount_mismatch" });
  }

  // BYOB PICK ARM (fulfillment/provisioning design, Oct 27, 2026 —
  // lib/byob.ts carries the pick law). A Build Your Own Bundle order
  // bought a COUNT: the variant above already decided the tier and
  // the amount check already proved the flat price. The pick —
  // WHICH packets the count lands on — arrives as checkout custom
  // data, and like the gift arm's recipient it can only AIM the
  // grant inside the purchased right: parseByobPicks proves exactly
  // N distinct eligible packets, N read from the variant-derived
  // slug, the universe read from the server's own catalog. A pick
  // that fails for any reason provisions NOTHING: the order is
  // recorded held_byob_pick (recordByobHold) with the raw claim on
  // the row, the event is rowed held, and the answer is the
  // deliberate-hold 200 — a human reconciles (the buyer names the
  // picks → grant by hand; otherwise refund). A redelivery re-parses
  // and re-answers the same hold; the grant path below is never
  // reached with a bad pick, and its own re-validation is the
  // backstop for every other caller. Gift BYOB orders run this same
  // arm aimed at the recipient (the grant target), exactly as their
  // grant below is aimed.
  let byobPicks: string[] | null = null;
  if (event === "order_created" && isByobSlug(productSlug)) {
    const byobRaw = payload.meta?.custom_data?.[BYOB_PICKS_CUSTOM_KEY];
    const parsed = parseByobPicks(byobRaw, productSlug);
    if (!parsed.ok) {
      const holdTarget = giftRecipient
        ? await resolveGrantBuyer({ userEmail: giftRecipient.email, userIdHint: null })
        : await resolveGrantBuyer({
            userEmail: email,
            userIdHint: payload.meta?.custom_data?.user_id ?? null,
          });
      await recordByobHold({
        orderId,
        productSlug,
        amountCents: typeof attrs.total === "number" ? attrs.total : product.price * 100,
        buyerEmail: giftRecipient ? giftRecipient.email : email,
        buyerUserId: holdTarget?.id ?? null,
        reason: parsed.reason,
        detail: parsed.detail,
        picksRaw: typeof byobRaw === "string" ? byobRaw : null,
        gift: giftRecipient
          ? { recipientName: giftRecipient.name, purchaserEmail: email }
          : null,
      });
      console.log(
        `[webhook] ${event} BYOB held — order ${orderId} (${productSlug}) recorded held_byob_pick: ` +
          `pick ${parsed.reason} — ${parsed.detail}; nothing granted`,
      );
      await recordWebhookEvent({
        eventId,
        eventType: event,
        orderRef,
        outcome: "held",
        reason: "byob_pick",
      });
      return NextResponse.json({ received: true, granted: false, held: true, reason: "byob_pick" });
    }
    byobPicks = parsed.picks;
  }

  // RUN PACK: the consumable grant (branch port). The amount check
  // above has already proven the paid total equals the $29 shelf
  // price (no member price exists for this slug), and the slug came
  // from the paid variant alone. grantForOrder writes the order row
  // + the marker entitlement; the unlock tokens mint ONLY when this
  // delivery is the fresh grant. Failure handling follows canonical's
  // S-1/S-2 semantics (a grant failure is rowed and answered 500 so
  // LS redelivers), not the branch's 200 "unmatched" answer — the
  // branch predates the remediation; canonical's cure wins.
  if (productSlug === RUN_PACK_SLUG && event === "order_created") {
    const prior = await entitlementForOrder(orderId);
    if (prior) {
      console.log(`[webhook] duplicate Run Pack order ${orderId} — marker present, minting nothing twice`);
      await recordWebhookEvent({
        eventId,
        eventType: event,
        orderRef,
        outcome: "granted",
      });
      return NextResponse.json({ received: true, granted: true, duplicate: true, unlocksGranted: 0 });
    }
    // RT-04 authority (branch): the buyer EMAIL's account governs; the
    // custom-data user id may only corroborate it. resolvePackBuyer
    // returns that account (or null); its id — never the raw hint — is
    // what the grant receives, so canonical grantForOrder's id-first
    // resolution lands on the authority account or records unmatched.
    const packBuyer = await resolvePackBuyer({
      userEmail: email,
      userIdHint: payload.meta?.custom_data?.user_id ?? null,
    });
    let marker: Awaited<ReturnType<typeof grantForOrder>>;
    try {
      marker = await grantForOrder({
        userEmail: email,
        userId: packBuyer?.id ?? null,
        productSlug,
        orderId,
        orderStatus,
        amountCents: typeof attrs.total === "number" ? attrs.total : product.price * 100,
        termDays: null,
      });
    } catch (e) {
      console.error(
        `[webhook] Run Pack grant threw for order ${orderId}: ${e instanceof Error ? e.message : String(e)}`,
      );
      await recordWebhookEvent({
        eventId,
        eventType: event,
        orderRef,
        outcome: "failed",
        reason: "grant_error",
      });
      return NextResponse.json(
        { received: true, granted: false, reason: "grant_failed" },
        { status: 500 },
      );
    }
    if (!marker) {
      if (!packBuyer) {
        // Unmatched buyer (branch semantics): grantForOrder recorded
        // the order UNMATCHED (userId null + buyer email) and NO
        // tokens mint — tokens exist only on an account that exists.
        // This is a final, healable state (the A3 claim-heal attaches
        // it, marker + tokens, when the account appears), so it is
        // answered 200 { granted: false, reason: "unmatched" } like
        // the branch — NOT a retryable failure.
        console.log(`[webhook] Run Pack order ${orderId} unmatched — recorded for claim-heal, no unlock tokens minted`);
        await recordWebhookEvent({
          eventId,
          eventType: event,
          orderRef,
          outcome: "held",
          reason: "unmatched_buyer",
        });
        return NextResponse.json({ received: true, granted: false, reason: "unmatched" });
      }
      // A resolved buyer but no marker: a held/refused grant — the
      // order row is recorded for reconciliation. Canonical S-1/S-2
      // answers this retryable (500), as every grantForOrder null.
      console.log(`[webhook] Run Pack order ${orderId} not granted (no marker) — no unlock tokens minted`);
      await recordWebhookEvent({
        eventId,
        eventType: event,
        orderRef,
        outcome: "failed",
        reason: "grant_failed",
      });
      return NextResponse.json(
        { received: true, granted: false, reason: "grant_failed" },
        { status: 500 },
      );
    }
    const buyer: SessionUser = { id: marker.userId, email };
    // ORDER-bound mint (RT-04 re-attack): both token types carry
    // this order's id, so its refund/dispute can act on exactly
    // these rows and no others.
    const loops = await grantUnlocks(buyer, 4, "run_pack", orderId);
    const review = await grantUnlocks(buyer, 1, "ai_review", orderId);
    console.log(
      `[webhook] Run Pack order ${orderId} granted to ${email}: ${loops.length} loop token(s) + ${review.length} ai_review token(s)`,
    );
    await recordWebhookEvent({
      eventId,
      eventType: event,
      orderRef,
      outcome: "granted",
    });
    return NextResponse.json({
      received: true,
      granted: true,
      unlocksGranted: loops.length + review.length,
    });
  }

  // Subscriptions carry their own expiry (renews_at / ends_at); packet orders
  // are permanent. PLUS-carrying terms bought as one-time orders use the
  // catalog term (plus_term, and the Training Division membership — which
  // contains PLUS — since the Commerce Wiring Batch, Oct 28, 2026).
  let termDays: number | null = isPlusCarryingSlug(product.slug) ? (product.termDays ?? null) : null;
  if (event === "subscription_created" && (attrs.ends_at || attrs.renews_at)) {
    const end = new Date(attrs.ends_at ?? attrs.renews_at!).getTime();
    termDays = Math.max(1, Math.ceil((end - Date.now()) / 86_400_000));
  }

  // Gift grant resolution: the recipient's account, by the
  // recipient's EMAIL alone (resolvePackBuyer with no id hint — the
  // RT-04 authority discipline). Resolved BEFORE the grant so the
  // null answer below can tell "recipient has no account yet" (a
  // final, healable state) apart from a fence refusal.
  const giftTarget = giftRecipient
    ? await resolvePackBuyer({ userEmail: giftRecipient.email, userIdHint: null })
    : null;

  // DISCOUNT RECONCILIATION (PLUS10 pool & binding register, design
  // §3.2 — Oct 26, 2026). The payload carries NO discount code (the
  // design's OI-1 gap), so the code this order actually redeemed is
  // learned from the LS API follow-up read: the Discount Redemption
  // object carries discount_code for the order (lib/lemonsqueezy
  // .server.ts). Ordinary orders only — gifts never carry a code
  // legitimately, and the Run Pack (handled above) is outside the
  // discount's scope. Outcomes:
  //   MATCH (code issued to the resolved buyer) → grant normally
  //     below; the burn runs after the grant decides (the §3.4
  //     rotation retired with PLUS10 — Move 1, Oct 28, 2026).
  //   MISMATCH (issued to another account, or still pooled — never
  //     issued) → the order is recorded held_discount_binding on
  //     the buyer's account, NOTHING is granted, and the code burns in
  //     the register (design §3.3; the holder re-issue retired with
  //     PLUS10 — Move 1, Oct 28, 2026). Answered 200 like every deliberate
  //     hold; there is no auto-grant or auto-refund past it.
  //   UNKNOWN (a string the register never minted) → today's
  //     amount/fence path decides; the string rides the grant input
  //     onto the order's reconciliation detail (design §3.2.3).
  //   READ UNAVAILABLE (no API key yet, or the read failed) → the
  //     pre-register behavior exactly: amount + fence decide, and a
  //     configured-but-failing read leaves an ops record.
  //   READ DRIFT (audit S-3 cure: a 200 whose payload fails the
  //     documented shape) → treated as unavailable, never as
  //     "none", and recorded LOUDLY under its own ops operation.
  //   READ, NONE at a retired-PLUS10 total → a recorded contradiction
  //     (ops finding); the fence path still decides the grant.
  // All register writes are idempotent under LS redelivery: a code
  // already redeemed against THIS order is a no-op read here, and
  // the grant below dedupes as it always has.
  let matchedCode: DiscountCodeRow | null = null;
  let unknownDiscount: { code: string; state: "unknown_code" } | null = null;
  const burnMatched = async () => {
    if (!matchedCode) return;
    try {
      await burnRedeemed({ code: matchedCode, orderId, actor: "webhook" });
    } catch (e) {
      console.error(
        `[webhook] discount burn failed for order ${orderId}: ${e instanceof Error ? e.message : String(e)} — the grant stands; the burn reconciles from the register + LS read-backs.`,
      );
      await recordOpsError({
        scope: "discount-codes",
        operation: "burn",
        detail: e instanceof Error ? e.message : String(e),
      });
    }
  };
  if (!giftRecipient && event === "order_created") {
    const lsNumericId = payload.data?.id != null ? String(payload.data.id) : "";
    const read = await fetchOrderRedemption(lsNumericId);
    if (read.state === "unavailable") {
      if (lsApiConfigured()) {
        console.error(
          `[webhook] discount redemption read unavailable for order ${orderId} (LS status ${read.status}) — proceeding on the amount/fence path; the redemption reconciles from LS read-backs.`,
        );
        await recordOpsError({
          scope: "discount-codes",
          operation: "redemption-read",
          detail: `LS discount-redemptions read failed (status ${read.status}) for order ${orderId}`,
        });
      }
    } else if (read.state === "drift") {
      // SHAPE DRIFT (audit S-3 cure): LS answered 200 but the
      // payload failed the documented Discount Redemption shape —
      // it must NOT be read as "no redemption" (the pre-cure defect
      // degraded this class SILENTLY). Treated exactly as
      // unavailable — the amount/fence path decides, no register
      // act is taken on an untrusted read — but recorded LOUDLY and
      // distinctly, so the sitting's first real discounted order
      // proves or refutes the documented shape with a signal.
      console.error(
        `[webhook] discount redemption read SHAPE DRIFT for order ${orderId} (LS status ${read.status}) — payload fails the documented discount-redemptions shape; treating as unavailable, proceeding on the amount/fence path.`,
      );
      await recordOpsError({
        scope: "discount-codes",
        operation: "redemption-read-drift",
        detail: `LS discount-redemptions payload failed the documented shape (status ${read.status}) for order ${orderId} — treated as unavailable; no register act taken`,
      });
    } else if (!read.redemption) {
      // READ, NONE — the payload validated and LS recorded no
      // redemption for this order. When the paid total is the
      // retired PLUS10 price, that pair is a CONTRADICTION (audit
      // S-3(a)): the buyer paid the discounted price but no
      // redemption read-backs — either the shape is subtly wrong
      // or LS recorded the redemption elsewhere. Recorded as an
      // ops finding; the fence path below decides the grant
      // exactly as before (the register takes no act on a none).
      const retiredTotal = retiredPlus10TotalCents(productSlug);
      if (
        retiredTotal !== undefined &&
        typeof attrs.total === "number" &&
        attrs.total === retiredTotal
      ) {
        console.error(
          `[webhook] discount CONTRADICTION for order ${orderId}: paid the retired PLUS10 price (${attrs.total}) for ${productSlug} but the LS redemption read found none — recorded for reconciliation; the fence path decides.`,
        );
        await recordOpsError({
          scope: "discount-codes",
          operation: "redemption-read-contradiction",
          detail: `order ${orderId} (${productSlug}) paid retired-PLUS10 total ${attrs.total} but LS recorded no redemption for it`,
        });
      }
    } else if (read.redemption) {
      const redeemedCode = read.redemption.code;
      const reg = await codeByString(redeemedCode);
      if (reg && reg.state === "redeemed" && reg.redeemedOrderId === orderId) {
        // Redelivery of an already-reconciled redemption: no second
        // burn. A MISMATCH burn's order sits
        // held_discount_binding and can never grant — the delivery
        // must answer AS the hold it is (audit N-1 cure): 200 held,
        // rowed held in webhook_events. Pre-cure it fell through to
        // the grant path, whose dedupe refuses held rows, and the
        // redelivery answered 500 grant_failed on every retry —
        // register-idempotent but response-false, and ops read a
        // held order as a string of failures. A CLEAN burn's order
        // is in its granted state, so it falls through to the
        // grant, which dedupes itself, exactly as before.
        const priorStatus = await orderStatusFor(orderId);
        if (priorStatus === "held_discount_binding") {
          console.log(
            `[webhook] ${event} redelivery — order ${orderId} already held (discount_binding) for code ${reg.code}; answering held, nothing re-fired`,
          );
          await recordWebhookEvent({
            eventId,
            eventType: event,
            orderRef,
            outcome: "held",
            reason: "discount_binding",
          });
          return NextResponse.json({
            received: true,
            granted: false,
            held: true,
            reason: "discount_binding",
            duplicate: true,
          });
        }
      } else if (reg && (reg.state === "issued" || reg.state === "pooled")) {
        const buyer = await resolveGrantBuyer({
          userEmail: email,
          userIdHint: payload.meta?.custom_data?.user_id ?? null,
        });
        if (reg.state === "issued" && buyer && reg.boundUserId === buyer.id) {
          matchedCode = reg;
        } else {
          // MISMATCH — bound to another account, or pooled and
          // never issued (design §3.3: any redemption of a pooled
          // code is by definition a mismatch). Hold + burn +
          // re-issue the legitimate holder, grant NOTHING.
          await recordDiscountBindingHold({
            orderId,
            productSlug,
            amountCents: typeof attrs.total === "number" ? attrs.total : product.price * 100,
            buyerUserId: buyer?.id ?? null,
            buyerEmail: email,
            code: reg.code,
            boundEmail: reg.boundEmail,
          });
          try {
            await burnMismatch({ code: reg, orderId, buyerEmail: email, actor: "webhook" });
          } catch (e) {
            console.error(
              `[webhook] mismatch burn failed for order ${orderId}: ${e instanceof Error ? e.message : String(e)} — the hold stands; the burn reconciles from the register + LS read-backs.`,
            );
            await recordOpsError({
              scope: "discount-codes",
              operation: "mismatch-burn",
              detail: e instanceof Error ? e.message : String(e),
            });
          }
          console.log(
            `[webhook] ${event} held — order ${orderId} redeemed discount code ${reg.code} ` +
              `bound to ${reg.boundEmail ?? "(no one — pooled)"}, buyer ${email}; recorded ${"held_discount_binding"}, nothing granted`,
          );
          await recordWebhookEvent({
            eventId,
            eventType: event,
            orderRef,
            outcome: "held",
            reason: "discount_binding",
          });
          return NextResponse.json({
            received: true,
            granted: false,
            held: true,
            reason: "discount_binding",
          });
        }
      } else {
        // UNKNOWN — not in the register (or in a terminal state LS
        // should never have accepted): the fence path decides, and
        // the string is recorded on the order's detail.
        unknownDiscount = { code: redeemedCode, state: "unknown_code" };
      }
    }
  }

  // GIFT DELIVERY (Eric's ruling, Nov 6, 2026 — delivery by
  // Desk email, at purchase): fired from the two gift exits
  // below — the granted tail (the recipient has an account;
  // the gift already stands in it) and the pending branch
  // (no account; the email tells them how to claim it). The
  // giver's note rides verbatim from the checkout's custom
  // data. Delivery NEVER fails the webhook: the grant is the
  // money fact; a mail outcome is recorded, not retried here.
  const deliverGiftMail = async (kind: "gift-account" | "gift-signup"): Promise<void> => {
    if (!giftRecipient) return;
    try {
      const giverName =
        (email ? await profileDisplayName(email).catch(() => null) : null) ??
        email ??
        "A Prevention Desk member";
      // The gift line's one-liner (CD swap pack, Nov 6, 2026):
      // the product's condensed card line from the product data
      // at send time — the catalog blurb's first sentence. No
      // blurb = the builder's fallback (the line ends at the
      // product name).
      const blurb = (product.blurb ?? "").trim();
      const productWhatItIs = blurb ? blurb.split(". ")[0].trim() || null : null;
      const input = {
        messageId: `gift-${orderId}`,
        to: giftRecipient.email,
        recipientName: giftRecipient.name,
        productName: product.name,
        productWhatItIs,
        giverName,
        giftMessage: giftParse && giftParse.ok ? giftParse.giftMessage : null,
        nowIso: new Date().toISOString(),
      };
      const message = kind === "gift-account" ? buildGiftAccountMail(input) : buildGiftSignupMail(input);
      const result = await sendGiftMail(message);
      if (!result.delivered) {
        await recordOpsError({
          scope: "gift-mail",
          operation: "delivery",
          detail: giftDeliveryFailureDetail(orderId, productSlug, result),
        }).catch(() => {});
      }
    } catch (e) {
      console.error(
        `[webhook] gift delivery for order ${orderId} threw: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
  };

  let entitlement: Awaited<ReturnType<typeof grantForOrder>>;
  try {
    entitlement = await grantForOrder(
      giftRecipient
        ? {
            // THE GIFT GRANT: born in the recipient's account. The
            // email is the recipient's; userId is deliberately null
            // — the store resolves id-first, and the only id this
            // checkout carries is the PURCHASER's, who must receive
            // nothing. The fences inside judge the recipient's own
            // holdings (ladder) exactly as a buyer's.
            userEmail: giftRecipient.email,
            userId: null,
            productSlug,
            orderId,
            orderStatus,
            amountCents: typeof attrs.total === "number" ? attrs.total : product.price * 100,
            termDays,
            gift: { recipientName: giftRecipient.name, purchaserEmail: email },
            byobPicks,
          }
        : {
            userEmail: email,
            userId: payload.meta?.custom_data?.user_id ?? null,
            productSlug,
            orderId,
            orderStatus,
            amountCents: typeof attrs.total === "number" ? attrs.total : product.price * 100,
            termDays,
            discount: unknownDiscount,
            byobPicks,
          },
    );
  } catch (e) {
    console.error(
      `[webhook] grant threw for order ${orderId} (${productSlug}): ${e instanceof Error ? e.message : String(e)}`,
    );
    await recordWebhookEvent({
      eventId,
      eventType: event,
      orderRef,
      outcome: "failed",
      reason: "grant_error",
    });
    return NextResponse.json(
      { received: true, granted: false, reason: "grant_failed" },
      { status: 500 },
    );
  }

  if (!entitlement) {
    // A MATCHED code is still spent even when the fence refused the
    // grant — burn it. (The §3.4 rotation that once restored the
    // holder's live position retired with PLUS10 — Move 1, Oct 28,
    // 2026: nothing issues, so there is no position to restore.)
    // Redelivery re-enters cleanly: the register read above already
    // shows the burn as reconciled.
    if (matchedCode) {
      await burnMatched();
    }
    if (giftRecipient && !giftTarget) {
      // The recipient has no account yet: grantForOrder recorded
      // the order UNMATCHED under the RECIPIENT's email (gift
      // metadata on the row), and the A3 claim-heal attaches it —
      // born in the recipient's account at their first access,
      // fences re-run there. A final, healable state (the Run Pack
      // unmatched-buyer precedent): answered 200, not retried.
      console.log(
        `[webhook] gift order ${orderId} (${productSlug}) pending — recipient ${giftRecipient.email} has no account yet; recorded for claim-heal`,
      );
      await recordWebhookEvent({
        eventId,
        eventType: event,
        orderRef,
        outcome: "held",
        reason: "gift_recipient_unmatched",
      });
      await deliverGiftMail("gift-signup");
      return NextResponse.json({
        received: true,
        granted: false,
        gift: true,
        reason: "gift_pending_recipient",
      });
    }
    // S-1/S-2: a handled grant failure — grantForOrder null covers
    // the buyer-unresolved, entitlement-insert-failure, and
    // service-key-unset classes. Row it durably, then answer
    // RETRYABLE (500) so LS redelivers instead of the paid order
    // being silently acknowledged away.
    await recordWebhookEvent({
      eventId,
      eventType: event,
      orderRef,
      outcome: "failed",
      reason: "grant_failed",
    });
    return NextResponse.json(
      { received: true, granted: false, reason: "grant_failed" },
      { status: 500 },
    );
  }

  // Matched redemption: burn the code now that the grant has landed.
  if (matchedCode) await burnMatched();
  if (giftRecipient) await deliverGiftMail("gift-account");
  await recordWebhookEvent({
    eventId,
    eventType: event,
    orderRef,
    outcome: "granted",
  });
  return NextResponse.json(
    giftRecipient
      ? { received: true, granted: true, gift: true, grantedTo: "recipient" }
      : { received: true, granted: true },
  );
}
