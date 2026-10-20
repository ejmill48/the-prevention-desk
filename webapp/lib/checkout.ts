import type { SessionUser } from "./types";

/**
 * Lemon Squeezy checkout wiring. LS is merchant of record (collects payment,
 * remits sales tax); a completed order fires the webhook in
 * app/api/webhooks/lemonsqueezy, which grants the entitlement.
 *
 * Configuration (set at the launch sitting):
 *   NEXT_PUBLIC_LS_STORE_ID   — the LS store id (informational; gates
 *                               "configured" with the variant map below)
 *   NEXT_PUBLIC_LS_STORE_SLUG — the store's LS subdomain slug (e.g.
 *                               "thepreventiondesk"); hosted buy links live
 *                               on https://<slug>.lemonsqueezy.com
 *   NEXT_PUBLIC_LS_VARIANTS   — JSON map of product slug -> LS variant id
 *                               (the NUMERIC api id), e.g.
 *                               {"fi2-guide":"123456","plus-1yr":"234567"}.
 *                               The webhook resolves orders against this
 *                               map (order events carry the numeric id).
 *   NEXT_PUBLIC_LS_VARIANT_UUIDS — JSON map of product slug -> LS variant
 *                               UUID (the variant record's `slug` field).
 *                               Hosted checkout URLs address a variant by
 *                               UUID, never by numeric id (Sweep #2 L5-01:
 *                               numeric-id buy URLs 404 at LS).
 *   NEXT_PUBLIC_LEMONSQUEEZY_PLUS_DISCOUNT_CODE — the LS discount code that
 *                               carries the PLUS 10% packet price (created
 *                               in the LS dashboard at the sitting). A
 *                               discount code is public by design — it ships
 *                               in checkout URLs — so the NEXT_PUBLIC_ form
 *                               is the operative one; the unprefixed
 *                               LEMONSQUEEZY_PLUS_DISCOUNT_CODE is honored
 *                               as a fallback where the environment allows.
 * Until the store id + variant map exist, checkoutUrl() returns null and
 * every Buy button falls back to the honest "checkout opens at launch"
 * state.
 */

export function lsStoreId(): string | null {
  return process.env.NEXT_PUBLIC_LS_STORE_ID || null;
}

export function variantMap(): Record<string, string> {
  const raw = process.env.NEXT_PUBLIC_LS_VARIANTS;
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, string>;
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

/** The store's LS subdomain slug ("thepreventiondesk"), or null when the
 *  sitting hasn't configured it. Buy links live on this subdomain. */
export function lsStoreSlug(): string | null {
  return process.env.NEXT_PUBLIC_LS_STORE_SLUG || null;
}

/** Product slug -> LS variant UUID (the buy-link address of a variant). */
export function variantUuidMap(): Record<string, string> {
  const raw = process.env.NEXT_PUBLIC_LS_VARIANT_UUIDS;
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, string>;
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function isCheckoutConfigured(): boolean {
  return Boolean(lsStoreId()) && Object.keys(variantMap()).length > 0;
}

/** The LS discount code that carries the PLUS members' 10% packet price,
 *  or null when the sitting hasn't created/configured it yet. */
export function plusDiscountCode(): string | null {
  return (
    process.env.NEXT_PUBLIC_LEMONSQUEEZY_PLUS_DISCOUNT_CODE ||
    process.env.LEMONSQUEEZY_PLUS_DISCOUNT_CODE ||
    null
  );
}

/** Build the hosted checkout URL for a product, prefilled with the buyer's
 *  email and carrying the product slug + user id as custom data so the
 *  webhook can grant the right entitlement to the right account.
 *
 *  opts.plusDiscount: the buyer is PLUS and the item is in PLUS scope
 *  (callers derive this from priceFor — the displayed PLUS price). When set
 *  AND a discount code is configured, the code rides the URL as
 *  checkout[discount_code] so LS charges the displayed price, not the shelf
 *  price. Unconfigured code → bare URL, and BuyButton falls back to
 *  displaying the shelf price for that render (L1-05), so the displayed
 *  price and the charged price can never diverge. */
export function checkoutUrl(
  productSlug: string,
  user: SessionUser | null,
  opts?: { plusDiscount?: boolean },
): string | null {
  if (!isCheckoutConfigured()) return null;
  const storeSlug = lsStoreSlug();
  const variantUuid = variantUuidMap()[productSlug];
  // A buy link needs the store subdomain AND the variant's UUID. Without
  // both, return null (the honest "note" state) — never a dead URL: the
  // numeric-id form this replaced 404'd for every buyer (Sweep #2 L5-01).
  if (!storeSlug || !variantUuid) return null;
  const url = new URL(
    `https://${storeSlug}.lemonsqueezy.com/checkout/buy/${variantUuid}`,
  );
  if (user?.email) url.searchParams.set("checkout[email]", user.email);
  url.searchParams.set("checkout[custom][product_slug]", productSlug);
  if (user?.id) url.searchParams.set("checkout[custom][user_id]", user.id);
  if (opts?.plusDiscount) {
    const code = plusDiscountCode();
    if (code) url.searchParams.set("checkout[discount_code]", code);
  }
  return url.toString();
}

/**
 * The ONE decision every buy surface renders (Tier Funnel Check A1,
 * Eric's account-before-buy directive, Oct 18, 2026):
 *  - "checkout" — configured AND signed in: the live LS anchor may render.
 *  - "account"  — configured but signed OUT: no checkout URL is ever
 *    exposed; the surface renders account CTAs carrying return-to-buy.
 *    A guest who somehow paid anyway would match no account and the
 *    webhook would record the order unmatched and grant nothing — the
 *    exact outcome the directive exists to prevent, so the gate lives
 *    here, at the single URL construction point, not in each page.
 *  - "note"     — unconfigured or unmapped: the honest launch state.
 * Kept pure (no React, no DOM) so the audit can prove the full matrix.
 */
export type BuyAction =
  | { kind: "checkout"; url: string }
  | { kind: "account" }
  | { kind: "note" };

export function buyAction(
  productSlug: string,
  user: SessionUser | null,
  opts?: { plusDiscount?: boolean },
): BuyAction {
  const url = checkoutUrl(productSlug, user, opts);
  if (!url) return { kind: "note" };
  if (!user) return { kind: "account" };
  return { kind: "checkout", url };
}

/** Reverse lookup for the webhook: LS variant id -> our product slug. */
export function productSlugForVariant(variantId: string | number | undefined): string | null {
  if (variantId === undefined) return null;
  const target = String(variantId);
  for (const [slug, id] of Object.entries(variantMap())) {
    if (id === target) return slug;
  }
  return null;
}
