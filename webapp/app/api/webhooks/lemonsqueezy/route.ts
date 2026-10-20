import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { productSlugForVariant } from "@/lib/checkout";
import { productBySlug } from "@/lib/products";
import { grantForOrder, revokeForOrder } from "@/lib/store.server";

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
 * equal the derived product's price (catalog price, or the catalog
 * PLUS-member price where one exists — the only two amounts LS can
 * legitimately charge for that variant), or nothing is granted and
 * nothing is written, matching the payment-gate hold convention.
 *
 * Handled events:
 *   order_created              → grant the purchased product permanently
 *   subscription_created       → grant the PLUS term with its expiry
 *   order_refunded             → revoke the order's entitlements
 *   subscription_payment_refunded → revoke (invoice-shaped payload)
 *   order_disputed             → revoke + mark the order disputed
 * Everything else is acknowledged (200) and ignored, so LS stops retrying.
 */

const REVOKE_EVENTS: Record<string, "refunded" | "disputed"> = {
  order_refunded: "refunded",
  subscription_payment_refunded: "refunded",
  order_disputed: "disputed",
};

interface LsPayload {
  meta?: {
    event_name?: string;
    custom_data?: { product_slug?: string; user_id?: string };
  };
  data?: {
    id?: string | number;
    attributes?: {
      user_email?: string;
      identifier?: string;
      total?: number; // cents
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

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-signature");

  if (!verifySignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  let payload: LsPayload;
  try {
    payload = JSON.parse(rawBody) as LsPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const event = payload.meta?.event_name ?? "";

  // Refunds / disputes first: revoke whatever the original purchase granted.
  // These payloads are shaped differently (an order for order_refunded, a
  // subscription invoice for subscription_payment_refunded), so the store
  // layer matches on a fallback chain — order id, then buyer + product.
  const revokeStatus = REVOKE_EVENTS[event];
  if (revokeStatus) {
    const attrs = payload.data?.attributes ?? {};
    const revoked = await revokeForOrder({
      orderId: attrs.identifier ?? String(payload.data?.id ?? ""),
      userEmail: attrs.user_email ?? null,
      userId: payload.meta?.custom_data?.user_id ?? null,
      productSlug:
        payload.meta?.custom_data?.product_slug ??
        productSlugForVariant(attrs.first_order_item?.variant_id ?? attrs.variant_id),
      status: revokeStatus,
    });
    return NextResponse.json({ received: true, revoked });
  }

  if (event !== "order_created" && event !== "subscription_created") {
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
    return NextResponse.json({
      received: true,
      granted: false,
      held: true,
      reason: "order_status",
      status: orderStatus,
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
    return NextResponse.json({ received: true, granted: false, reason: "unmapped" });
  }

  const product = productBySlug(productSlug);
  if (!product) {
    console.log(`[webhook] unknown product slug ${productSlug}`);
    return NextResponse.json({ received: true, granted: false, reason: "unknown product" });
  }

  // Amount verification (L1-01 cure): a present total must equal the
  // derived product's price — the catalog price, or the catalog
  // PLUS-member price where the product carries one (the PLUS discount
  // code is the only legitimate way LS charges less for this variant).
  // A mismatch grants NOTHING and writes NOTHING (the payment-gate hold
  // convention: a written row would trip the grant dedupe check if a
  // corrected event follows); the hold is logged for reconciliation.
  if (typeof attrs.total === "number") {
    const expectedCents = [product.price, ...(product.plusPrice ? [product.plusPrice] : [])].map(
      (p) => Math.round(p * 100),
    );
    if (!expectedCents.includes(attrs.total)) {
      console.log(
        `[webhook] ${event} held — paid amount ${attrs.total} does not equal the price of ` +
          `${productSlug} (${expectedCents.join(" or ")} cents; order ${orderId}); nothing granted`,
      );
      return NextResponse.json({ received: true, granted: false, reason: "amount_mismatch" });
    }
  }

  // Subscriptions carry their own expiry (renews_at / ends_at); packet orders
  // are permanent. PLUS terms bought as one-time orders use the catalog term.
  let termDays: number | null = product.kind === "plus_term" ? (product.termDays ?? null) : null;
  if (event === "subscription_created" && (attrs.ends_at || attrs.renews_at)) {
    const end = new Date(attrs.ends_at ?? attrs.renews_at!).getTime();
    termDays = Math.max(1, Math.ceil((end - Date.now()) / 86_400_000));
  }

  const entitlement = await grantForOrder({
    userEmail: email,
    userId: payload.meta?.custom_data?.user_id ?? null,
    productSlug,
    orderId,
    orderStatus,
    amountCents: typeof attrs.total === "number" ? attrs.total : product.price * 100,
    termDays,
  });

  return NextResponse.json({ received: true, granted: entitlement !== null });
}
