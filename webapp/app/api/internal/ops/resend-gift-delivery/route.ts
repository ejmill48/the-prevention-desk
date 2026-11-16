import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { productBySlug } from "@/lib/products";
import {
  GIFT_PRICE_HELD_STATUS,
  GIFT_PRODUCT_HELD_STATUS,
  GIFT_RECIPIENT_HELD_STATUS,
  giftRefundLockout,
} from "@/lib/gifts";
import { profileDisplayName, resolvePackBuyer } from "@/lib/store.server";
import { supabaseAdmin, supabaseAdminConfigured } from "@/lib/supabase.server";
import {
  buildGiftAccountMail,
  buildGiftSignupMail,
  giftDeliveryFailureDetail,
  giftMailFailureDiagnostic,
  sendGiftMail,
} from "@/lib/gift-mail.server";
import { recordOpsError } from "@/lib/observability.server";

/**
 * OPS RE-SEND — GIFT DELIVERY (the Part 9 ops route; seat ruling
 * Nov 12, 2026 folding it into the conformed (D) composition —
 * build record: files/Ops Re-send Route - BUILD RECORD (App) -
 * 2026-11-12.md).
 *
 * The webhook leg's gift delivery (app/api/webhooks/lemonsqueezy
 * /route.ts, deliverGiftMail) fires ONCE, at purchase: the grant
 * is the money fact, a mail outcome is recorded, never retried
 * there. When that one delivery does not go out, its failure
 * stands on the ops record (ops_errors, scope "gift-mail",
 * operation "delivery") and the standing wording of that record
 * names the cure: "the delivery is re-sendable from the ops
 * record". THIS route is that re-send — the operator's one
 * deliberate door back into the seam, built for the Part 4
 * delivery (ops_errors 3dedf4ba, order c05149d9…, the first
 * production refusal behind the instrumented seam).
 *
 * ARM: the route answers only while OPS_RESEND_SECRET stands in
 * the server env (set at the composition's fire, by the chair —
 * the value never travels through code, chat, or any filing).
 * Unset → 503 { error: "not_armed" }. The caller proves the arm
 * with the x-ops-secret header, compared in constant time;
 * anything else → 401 { error: "unauthorized" }. There is no
 * session, no surface, and no other method: POST is the only
 * export, so every other verb is the framework's 405.
 *
 * THE RE-SEND mirrors the webhook leg's delivery exactly — the
 * same row facts, the same decisions, the same inscription:
 *   - the order row (public.orders, read through the service
 *     role, the store's own access pattern): the row's
 *     product_slug column + its raw gift keys (gift /
 *     recipient_name / recipient_email / purchaser_email — the
 *     giftRawOf shape every gift row carries);
 *   - an id that names no RE-SENDABLE gift delivery answers
 *     404 { error: "order_not_found" } — unknown id, a non-gift
 *     row, a row missing its gift facts, a HELD gift (the
 *     held_gift_* family: the webhook refused it BEFORE any
 *     delivery was attempted, and a hold reconciles by a human,
 *     never by mail), and a REFUNDED/DISPUTED gift (gift law's
 *     refund lockout, lib/gifts.ts: a refunded gift never
 *     delivers) are the one closed answer;
 *   - the recipient-account decision is the leg's own:
 *     resolvePackBuyer on the recipient's email — resolved →
 *     the account variant (the gift already stands in their
 *     library), unresolved → the signup variant (the gift waits
 *     under the email);
 *   - the message is built by the seam's own builders from the
 *     leg's own inputs (recipient name from the row, the
 *     product's name + condensed one-liner from the catalog at
 *     send time, the giver line = the purchaser's profile
 *     display name, falling back to the purchaser email, then
 *     the leg's standing fallback) under the leg's own message
 *     id — `gift-<orderId>` — which rides as Resend's
 *     Idempotency-Key, so even a repeated re-send cannot deliver
 *     the same gift twice. The giver's note does NOT ride the
 *     order row (it lives only in the checkout's custom data,
 *     which the leg reads at purchase), so a re-sent delivery
 *     carries no note — the builders' fallback holds the
 *     grammar, exactly as a purchase without a note sends;
 *   - DELIVERED → the row records it (raw.gift_mail_delivery:
 *     state "delivered", the instant, the channel, the kind,
 *     via "ops-resend") and the answer is 200 { status:
 *     "sent" }. Success inscribes NOTHING to ops_errors — the
 *     leg's success is silent in ops, and so is this one's;
 *   - a row already carrying that delivered marker answers
 *     200 { status: "already_delivered" } WITHOUT sending —
 *     the recorded state is asked before the seam is touched;
 *   - NOT DELIVERED → the failure inscribes to ops_errors
 *     through recordOpsError with the leg's own scope /
 *     operation and the instrumented detail
 *     (giftDeliveryFailureDetail — the cause readable off the
 *     record, per the instrument build), and the answer is
 *     502 { status: "refused", detail: <the inscribed
 *     diagnostic tail> }.
 *
 * FAIL-CLOSED: the route attempts NO send on a partial read.
 * The service key unset, the order read erroring, the catalog
 * missing the row's product, or a recipient resolution that
 * throws all answer 500 { error: "store_unavailable" } before
 * the seam is reached. A malformed body answers 400
 * { error: "bad_request" }. Recording never fails the answer:
 * the ops inscription and the delivered-marker write are the
 * leg's own fail-soft posture (.catch(() => {}) on the record;
 * the marker write is logged, and Resend's idempotency on the
 * message id remains the backstop behind a missed marker).
 */

/** The held family (lib/gifts.ts): gift orders the webhook
 *  refused before the grant path — no delivery was ever
 *  attempted on them, so there is nothing to re-send. */
const HELD_GIFT_STATUSES: ReadonlySet<string> = new Set([
  GIFT_PRICE_HELD_STATUS,
  GIFT_PRODUCT_HELD_STATUS,
  GIFT_RECIPIENT_HELD_STATUS,
]);

/** The arm's proof: the presented secret against the env's, in
 *  constant time (the webhook's signature-check discipline).
 *  A length difference answers false without the compare. */
function secretMatches(provided: string | null, expected: string): boolean {
  if (!provided) return false;
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

function storeUnavailable(): NextResponse {
  return NextResponse.json({ error: "store_unavailable" }, { status: 500 });
}

function orderNotFound(): NextResponse {
  return NextResponse.json({ error: "order_not_found" }, { status: 404 });
}

export async function POST(request: Request) {
  // THE ARM — checked before the body is read: an unarmed route
  // and a wrong secret are answered without touching the store.
  const secret = process.env.OPS_RESEND_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "not_armed" }, { status: 503 });
  }
  if (!secretMatches(request.headers.get("x-ops-secret"), secret)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: { orderId?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const orderId = typeof body?.orderId === "string" ? body.orderId.trim() : "";
  if (!orderId) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  // THE ROW — the store's own access pattern (service role,
  // maybeSingle, the error discriminated, never masked): any
  // read failure is store_unavailable and NO send is attempted
  // on a partial read.
  if (!supabaseAdminConfigured()) return storeUnavailable();
  const admin = supabaseAdmin();
  const { data: row, error: readError } = await admin
    .from("orders")
    .select("id, product_slug, status, raw")
    .eq("id", orderId)
    .maybeSingle();
  if (readError) {
    console.error(
      `[ops-resend] gift order read failed for ${orderId}: ${readError.message} — re-send NOT attempted`,
    );
    return storeUnavailable();
  }
  if (!row) return orderNotFound();

  const raw =
    row.raw && typeof row.raw === "object" && !Array.isArray(row.raw)
      ? (row.raw as Record<string, unknown>)
      : {};
  const status = typeof row.status === "string" ? row.status : "";
  const productSlug = typeof row.product_slug === "string" ? row.product_slug : "";
  const recipientEmailRaw = typeof raw.recipient_email === "string" ? raw.recipient_email : "";
  const recipientName = typeof raw.recipient_name === "string" ? raw.recipient_name.trim() : "";
  const purchaserEmail = typeof raw.purchaser_email === "string" ? raw.purchaser_email : "";

  // THE ONE CLOSED 404: the id must name a gift delivery this
  // route may re-send — a gift row carrying its facts, standing
  // outside the held family and outside the refund lockout.
  if (
    raw.gift !== true ||
    !productSlug ||
    !recipientEmailRaw.trim() ||
    !recipientName ||
    HELD_GIFT_STATUSES.has(status) ||
    giftRefundLockout(status)
  ) {
    return orderNotFound();
  }
  const recipientEmail = recipientEmailRaw.trim().toLowerCase();

  // ALREADY DELIVERED — the recorded state is asked before the
  // seam is touched: a delivered re-send is never re-sent.
  const marker =
    raw.gift_mail_delivery &&
    typeof raw.gift_mail_delivery === "object" &&
    !Array.isArray(raw.gift_mail_delivery)
      ? (raw.gift_mail_delivery as { state?: unknown })
      : null;
  if (marker?.state === "delivered") {
    return NextResponse.json({ status: "already_delivered" });
  }

  // THE MESSAGE — the leg's own inputs, from the row + the
  // catalog at send time. A slug the catalog no longer carries
  // cannot build the leg's message: fail closed, no send.
  const product = productBySlug(productSlug);
  if (!product) {
    console.error(
      `[ops-resend] gift order ${orderId} names product ${productSlug}, absent from the catalog — re-send NOT attempted`,
    );
    return storeUnavailable();
  }

  // The leg's account decision (its giftTarget read): the
  // recipient's account, resolved by their email alone.
  let recipient: { id: string; email: string } | null;
  try {
    recipient = await resolvePackBuyer({ userEmail: recipientEmail, userIdHint: null });
  } catch (e) {
    console.error(
      `[ops-resend] recipient resolution threw for gift order ${orderId}: ${e instanceof Error ? e.message : String(e)} — re-send NOT attempted`,
    );
    return storeUnavailable();
  }
  const kind = recipient ? "gift-account" : "gift-signup";

  const giverName =
    (purchaserEmail ? await profileDisplayName(purchaserEmail).catch(() => null) : null) ??
    (purchaserEmail || "A Prevention Desk member");
  // The gift line's one-liner (CD swap pack, Nov 6, 2026): the
  // catalog blurb's first sentence, the leg's own derivation.
  const blurb = (product.blurb ?? "").trim();
  const productWhatItIs = blurb ? blurb.split(". ")[0].trim() || null : null;
  const input = {
    messageId: `gift-${orderId}`,
    to: recipientEmail,
    recipientName,
    productName: product.name,
    productWhatItIs,
    giverName,
    giftMessage: null,
    nowIso: new Date().toISOString(),
  };
  const message = kind === "gift-account" ? buildGiftAccountMail(input) : buildGiftSignupMail(input);
  const result = await sendGiftMail(message);

  if (!result.delivered) {
    // The leg's inscription, verbatim in shape: same seam, same
    // scope + operation, the instrumented detail — the next
    // refusal reads its cause off THIS record.
    await recordOpsError({
      scope: "gift-mail",
      operation: "delivery",
      detail: giftDeliveryFailureDetail(orderId, productSlug, result),
    }).catch(() => {});
    return NextResponse.json(
      { status: "refused", detail: giftMailFailureDiagnostic(result) },
      { status: 502 },
    );
  }

  // DELIVERED — the row records it (the marker the next re-send
  // reads), merged over the row's raw so no recorded fact moves.
  // Fail-soft, in the leg's posture: the send is the fact; a
  // missed marker is logged, and Resend's idempotency on the
  // message id backstops a repeat.
  const { error: writeError } = await admin
    .from("orders")
    .update({
      raw: {
        ...raw,
        gift_mail_delivery: {
          state: "delivered",
          at: new Date().toISOString(),
          channel: result.channel,
          kind,
          via: "ops-resend",
        },
      },
    })
    .eq("id", orderId);
  if (writeError) {
    console.error(
      `[ops-resend] gift delivery for order ${orderId} SENT (channel ${result.channel}) but its delivered marker failed to write: ${writeError.message}`,
    );
  }
  return NextResponse.json({ status: "sent" });
}
