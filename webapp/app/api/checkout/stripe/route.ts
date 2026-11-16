import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { isCfiSaleFenced, productBySlug } from "@/lib/products";
import { authHref } from "@/lib/returnTo";
import { createStripeTestCheckout, stripeSeamArmed } from "@/lib/stripe.server";

/**
 * THE PURCHASE SEAM — TEST CHECKOUT ENTRY (Nov 6, 2026).
 *
 * A signed-in buyer's buy control (lib/checkout's buyAction,
 * the "stripe-test" kind) links here with ?slug=<product>.
 * The route re-verifies the seam's arming law server-side
 * (lib/stripe.server): unarmed — production included — it
 * answers 404 and creates nothing. Armed, it creates a
 * Stripe TEST-mode Checkout Session for the catalog product
 * at the catalog price and 303s the buyer to Stripe's hosted
 * page. Completion unlocks nothing by itself: the signed
 * webhook (app/api/webhooks/stripe) is the only grant path.
 *
 * A signed-out arrival bounces to the login with the buy
 * surface as the return — purchases attach to an account,
 * the same law the LS path keeps.
 */
export async function GET(request: Request) {
  if (!stripeSeamArmed()) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  const url = new URL(request.url);
  const slug = url.searchParams.get("slug") ?? "";
  const product = productBySlug(slug);
  if (!product || isCfiSaleFenced(product)) {
    return NextResponse.json({ error: "Unknown product." }, { status: 404 });
  }
  const access = await getServerAccess();
  const back = url.searchParams.get("return") ?? "/store";
  if (!access.user) {
    return NextResponse.redirect(new URL(authHref("/login", back), url.origin), 303);
  }
  try {
    const session = await createStripeTestCheckout({
      user: access.user,
      product,
      origin: url.origin,
      returnPath: back,
    });
    return NextResponse.redirect(session.url, 303);
  } catch {
    return NextResponse.json(
      { error: "Test checkout could not be created." },
      { status: 502 },
    );
  }
}
