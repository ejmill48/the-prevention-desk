import { NextResponse } from "next/server";
import { isPlusCarryingSlug } from "@/lib/entitlements";
import { recordOpsError } from "@/lib/observability.server";
import { grantForOrder, resolveGrantBuyer, revokeForOrder } from "@/lib/store.server";
import { seamProduct, stripeSeamArmed, verifyStripeSignature } from "@/lib/stripe.server";

/**
 * THE PURCHASE SEAM — STRIPE TEST WEBHOOK (Nov 6, 2026).
 *
 * The seam's only grant path. Armed only under the test-mode
 * law (lib/stripe.server); unarmed it answers 404 and writes
 * nothing. Every event arrives HMAC-signed; an unverifiable
 * delivery is refused 401, a malformed one 400 — the LS
 * webhook's status discipline, mirrored.
 *
 * The loop the charge proves:
 *   checkout.session.completed (paid) → grantForOrder writes
 *     the entitlement row (order id "stripe:<payment_intent>",
 *     the buyer resolved from the session's metadata hint +
 *     customer email, the term derived the LS way: PLUS-
 *     carrying slugs take the product's termDays, all others
 *     none).
 *   charge.refunded → revokeForOrder expires the rows the
 *     payment granted and marks the order refunded.
 *   charge.dispute.created → the same revocation, disputed.
 * The charge events resolve their order from the payment
 * intent's own metadata (set at session creation) + the
 * intent id — the same key the grant wrote under.
 *
 * Idempotency: grantForOrder/revokeForOrder are the estate's
 * idempotent cores (the LS path's), so Stripe's retries and
 * duplicate deliveries converge instead of stacking.
 */

interface StripeEvent {
  id?: string;
  type?: string;
  data?: { object?: Record<string, unknown> };
}

function str(obj: Record<string, unknown>, key: string): string | null {
  const v = obj[key];
  return typeof v === "string" && v ? v : null;
}

function metadata(obj: Record<string, unknown>): Record<string, string> {
  const md = obj["metadata"];
  if (md && typeof md === "object") {
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(md as Record<string, unknown>)) {
      if (typeof v === "string") out[k] = v;
    }
    return out;
  }
  return {};
}

export async function POST(request: Request) {
  if (!stripeSeamArmed()) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  const secret = process.env.STRIPE_WEBHOOK_SECRET ?? "";
  const payload = await request.text();
  if (!verifyStripeSignature(payload, request.headers.get("stripe-signature"), secret)) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }
  let event: StripeEvent;
  try {
    event = JSON.parse(payload) as StripeEvent;
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const obj = event.data?.object ?? {};

  try {
    if (event.type === "checkout.session.completed") {
      if (str(obj, "payment_status") !== "paid") {
        return NextResponse.json({ received: true, granted: false });
      }
      const md = metadata(obj);
      const product = seamProduct(md["product_slug"]);
      const paymentIntent = str(obj, "payment_intent");
      if (!product || !paymentIntent) {
        return NextResponse.json({ error: "Malformed event body." }, { status: 400 });
      }
      const email =
        str(obj, "customer_email") ??
        (obj["customer_details"] && typeof obj["customer_details"] === "object"
          ? str(obj["customer_details"] as Record<string, unknown>, "email")
          : null) ??
        "";
      const buyer = await resolveGrantBuyer({
        userEmail: email,
        userIdHint: md["user_id"] ?? null,
      });
      if (!buyer) {
        await recordOpsError({
          scope: "stripe-webhook",
          operation: "grant-unmatched",
          detail: `checkout.session.completed with no resolvable buyer (event ${event.id ?? "?"}); grant held unmatched`,
        }).catch(() => {});
        return NextResponse.json({ received: true, granted: false, unmatched: true });
      }
      const termDays = isPlusCarryingSlug(product.slug)
        ? (product.termDays ?? null)
        : null;
      const amount = obj["amount_total"];
      const granted = await grantForOrder({
        userEmail: buyer.email,
        userId: buyer.id,
        productSlug: product.slug,
        orderId: `stripe:${paymentIntent}`,
        orderStatus: "paid",
        amountCents: typeof amount === "number" ? amount : product.price * 100,
        termDays,
      });
      return NextResponse.json({ received: true, granted: !!granted });
    }

    if (event.type === "charge.refunded" || event.type === "charge.dispute.created") {
      const paymentIntent = str(obj, "payment_intent");
      if (!paymentIntent) {
        return NextResponse.json({ received: true, revoked: 0 });
      }
      const md = metadata(obj);
      const revoked = await revokeForOrder({
        orderId: `stripe:${paymentIntent}`,
        userId: md["user_id"] ?? null,
        productSlug: md["product_slug"] ?? null,
        status: event.type === "charge.refunded" ? "refunded" : "disputed",
        refundActRef: event.type,
      });
      return NextResponse.json({ received: true, revoked });
    }

    return NextResponse.json({ received: true, ignored: event.type ?? null });
  } catch {
    return NextResponse.json(
      { received: false, error: "Processing failed." },
      { status: 500 },
    );
  }
}
