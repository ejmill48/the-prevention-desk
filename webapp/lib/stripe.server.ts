import { createHmac, timingSafeEqual } from "crypto";
import { productBySlug } from "./products";
import type { Product, SessionUser } from "./types";

/**
 * THE PURCHASE SEAM — STRIPE TEST MODE (Eric's charge, Nov 6,
 * 2026: build the purchase seam in test mode and prove the
 * whole loop before launch — store shelf → test checkout →
 * entitlement row → the track opens → expiry/reversal closes
 * it).
 *
 * This module is the server half. Its arming law is the
 * "nothing sells" guarantee, in code:
 *
 *   The seam is ARMED only when ALL of these hold:
 *     PURCHASE_SEAM === "stripe-test"          (server flag)
 *     STRIPE_SECRET_KEY starts with "sk_test_" (a TEST key —
 *       a live key can never arm this seam, whatever the
 *       flags say)
 *     STRIPE_WEBHOOK_SECRET is set             (the webhook
 *       half cannot be half-armed)
 *
 *   Any other configuration — production's included — leaves
 *   every seam route answering 404 and the shelf drawing its
 *   standing launch posture. The seam rides to the Launch
 *   Sitting like everything else; launch configuration is a
 *   separate, later act that this module does not perform.
 *
 * The client half is one public flag
 * (NEXT_PUBLIC_PURCHASE_SEAM=stripe-test) read by
 * lib/checkout's buyAction to draw the seam's buy control.
 * The public flag alone arms nothing: the routes re-verify
 * the server law above on every request.
 *
 * No Stripe SDK: the estate is dependency-light, and the two
 * calls the seam needs (create a Checkout Session, verify a
 * webhook signature) are one form-encoded POST and one HMAC.
 */

export function stripeSeamArmed(): boolean {
  if (process.env.PURCHASE_SEAM !== "stripe-test") return false;
  const key = process.env.STRIPE_SECRET_KEY ?? "";
  if (!key.startsWith("sk_test_")) return false;
  if (!process.env.STRIPE_WEBHOOK_SECRET) return false;
  return true;
}

function stripeSecretKey(): string {
  return process.env.STRIPE_SECRET_KEY ?? "";
}

export interface StripeCheckoutResult {
  url: string;
  sessionId: string;
}

/**
 * Create a test-mode Checkout Session for one catalog
 * product. The price comes from the catalog of record
 * (lib/products) — never from the request — and the buyer's
 * identity rides in metadata the signed webhook reads back:
 * the session's metadata for the grant, the payment intent's
 * metadata for the refund/dispute arm (the grant's order id
 * is the payment intent, so a later charge event resolves
 * the same order without a lookup).
 */
export async function createStripeTestCheckout(input: {
  user: SessionUser;
  product: Product;
  origin: string;
  returnPath: string;
}): Promise<StripeCheckoutResult> {
  const { user, product, origin, returnPath } = input;
  const back = new URL(returnPath, origin).toString();
  const form = new URLSearchParams();
  form.set("mode", "payment");
  form.set("success_url", `${back}${back.includes("?") ? "&" : "?"}seam=complete`);
  form.set("cancel_url", back);
  form.set("client_reference_id", user.id);
  form.set("customer_email", user.email);
  form.set("line_items[0][quantity]", "1");
  form.set("line_items[0][price_data][currency]", "usd");
  form.set("line_items[0][price_data][unit_amount]", String(product.price * 100));
  form.set("line_items[0][price_data][product_data][name]", product.name);
  form.set("metadata[user_id]", user.id);
  form.set("metadata[product_slug]", product.slug);
  form.set("payment_intent_data[metadata][user_id]", user.id);
  form.set("payment_intent_data[metadata][product_slug]", product.slug);

  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      authorization: `Bearer ${stripeSecretKey()}`,
      "content-type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
  });
  const body = (await res.json().catch(() => null)) as
    | { id?: string; url?: string; error?: { message?: string } }
    | null;
  if (!res.ok || !body?.url || !body?.id) {
    throw new Error(
      `Stripe test checkout creation failed (${res.status}): ${body?.error?.message ?? "no detail"}`,
    );
  }
  return { url: body.url, sessionId: body.id };
}

/**
 * Verify a Stripe webhook signature header against the raw
 * body. Stripe's scheme: the header carries t=<unix> and one
 * or more v1=<hex hmac-sha256(secret, "<t>.<payload>")>;
 * verification recomputes and compares in constant time,
 * with a timestamp tolerance against replay.
 */
export function verifyStripeSignature(
  payload: string,
  signatureHeader: string | null,
  secret: string,
  toleranceSeconds = 300,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): boolean {
  if (!signatureHeader) return false;
  let timestamp: string | null = null;
  const signatures: string[] = [];
  for (const part of signatureHeader.split(",")) {
    const [k, v] = part.split("=", 2);
    if (k?.trim() === "t") timestamp = v?.trim() ?? null;
    if (k?.trim() === "v1" && v) signatures.push(v.trim());
  }
  if (!timestamp || signatures.length === 0) return false;
  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(nowSeconds - ts) > toleranceSeconds) return false;
  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.${payload}`, "utf8")
    .digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  return signatures.some((sig) => {
    const sigBuf = Buffer.from(sig, "utf8");
    return sigBuf.length === expectedBuf.length && timingSafeEqual(sigBuf, expectedBuf);
  });
}

/** The catalog product a seam event names, or null. */
export function seamProduct(slug: string | null | undefined): Product | null {
  if (!slug) return null;
  return productBySlug(slug) ?? null;
}
