import type { SessionUser } from "./types";
import { isGiftableProduct, validateGiftRecipient } from "./gifts";
import { isCfiSaleFenced, productBySlug } from "./products";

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
 * Until the store id + variant map exist, checkoutUrl() returns null and
 * every Buy button falls back to the honest "checkout opens at launch"
 * state.
 *
 * Unconfigured vs MALFORMED (Error Hunt F-W2, Oct 22, 2026): an absent or
 * empty variant env var is the deliberate unconfigured case above and
 * stays silent. A var that is PRESENT but does not parse to a JSON
 * object is a configuration error, not a launch state: the parse logs
 * loudly (console.error naming the var and the failure class — never
 * the raw value), the maps still read as {} so no consumer breaks, and
 * checkoutConfigProblem() makes the broken state programmatically
 * distinguishable from unconfigured so buy surfaces can show a distinct
 * misconfiguration state instead of the launch note. Because the webhook
 * route resolves orders through variantMap() server-side, the same
 * console.error reaches the server log on order deliveries — that is
 * the durable ops record (this module ships to client components, so
 * it cannot import server-only logging itself).
 */

export function lsStoreId(): string | null {
  return process.env.NEXT_PUBLIC_LS_STORE_ID || null;
}

type VariantEnvName =
  | "NEXT_PUBLIC_LS_VARIANTS"
  | "NEXT_PUBLIC_LS_VARIANT_UUIDS";

interface VariantEnvParse {
  map: Record<string, string>;
  /** Short problem description when the var is present-but-malformed;
   *  null when absent/empty (deliberate unconfigured) or valid. */
  problem: string | null;
}

/**
 * Parse one variant-map env var, F-W2 style. Results are cached per
 * (var, raw value): a changed value re-parses (callers and audits set
 * env at runtime), an unchanged value parses — and, on failure, logs —
 * exactly once per module load, so per-render calls never spam.
 *
 * `raw` is passed in by the caller from a DIRECT
 * `process.env.NEXT_PUBLIC_LS_*` access on purpose: Next inlines those
 * literal member expressions into the client bundle; a dynamic
 * `process.env[name]` lookup would silently read undefined in the
 * browser and re-create the masked-unconfigured defect.
 */
const variantEnvCache = new Map<
  VariantEnvName,
  { raw: string; parse: VariantEnvParse }
>();
const loggedVariantEnvProblems = new Set<string>();

function parseVariantEnv(
  envName: VariantEnvName,
  raw: string | undefined,
): VariantEnvParse {
  if (!raw) return { map: {}, problem: null };
  const cached = variantEnvCache.get(envName);
  if (cached && cached.raw === raw) return cached.parse;
  let parse: VariantEnvParse;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      !Array.isArray(parsed)
    ) {
      parse = { map: parsed as Record<string, string>, problem: null };
    } else {
      const shape = Array.isArray(parsed)
        ? "an array"
        : parsed === null
          ? "null"
          : typeof parsed;
      parse = {
        map: {},
        problem: `${envName} is set but did not parse to a JSON object (got ${shape}); treating checkout as unconfigured`,
      };
    }
  } catch (e) {
    parse = {
      map: {},
      problem: `${envName} is set but is not valid JSON (${e instanceof Error ? e.message : String(e)}); treating checkout as unconfigured`,
    };
  }
  variantEnvCache.set(envName, { raw, parse });
  if (parse.problem) {
    // Log once per distinct problem per module load. The problem string
    // names the var and the failure class (the JSON.parse message is
    // fine); it never carries the raw env value as a value.
    const logKey = `${envName}:${parse.problem}`;
    if (!loggedVariantEnvProblems.has(logKey)) {
      loggedVariantEnvProblems.add(logKey);
      console.error(`[checkout] CONFIGURATION PROBLEM: ${parse.problem}`);
    }
  }
  return parse;
}

/**
 * F-W2 fail-visible export: a short description of the checkout
 * configuration problem when NEXT_PUBLIC_LS_VARIANTS or
 * NEXT_PUBLIC_LS_VARIANT_UUIDS is PRESENT but malformed; null when the
 * checkout env is properly configured AND when it is deliberately
 * unconfigured. Buy surfaces use this to render a distinct
 * misconfiguration state instead of the launch note.
 */
export function checkoutConfigProblem(): string | null {
  const problems = [
    parseVariantEnv(
      "NEXT_PUBLIC_LS_VARIANTS",
      process.env.NEXT_PUBLIC_LS_VARIANTS,
    ).problem,
    parseVariantEnv(
      "NEXT_PUBLIC_LS_VARIANT_UUIDS",
      process.env.NEXT_PUBLIC_LS_VARIANT_UUIDS,
    ).problem,
  ].filter((p): p is string => p !== null);
  return problems.length > 0 ? problems.join("; ") : null;
}

export function variantMap(): Record<string, string> {
  return parseVariantEnv(
    "NEXT_PUBLIC_LS_VARIANTS",
    process.env.NEXT_PUBLIC_LS_VARIANTS,
  ).map;
}

/** The store's LS subdomain slug ("thepreventiondesk"), or null when the
 *  sitting hasn't configured it. Buy links live on this subdomain. */
export function lsStoreSlug(): string | null {
  return process.env.NEXT_PUBLIC_LS_STORE_SLUG || null;
}

/** Product slug -> LS variant UUID (the buy-link address of a variant). */
export function variantUuidMap(): Record<string, string> {
  return parseVariantEnv(
    "NEXT_PUBLIC_LS_VARIANT_UUIDS",
    process.env.NEXT_PUBLIC_LS_VARIANT_UUIDS,
  ).map;
}

export function isCheckoutConfigured(): boolean {
  return Boolean(lsStoreId()) && Object.keys(variantMap()).length > 0;
}

/** The LS discount code carrying the Training Division member seat
 *  price — 15% off department seat (crew) purchases for accounts
 *  holding an active membership (Commerce Wiring Batch, Oct 28,
 *  2026; the determination law is lib/entitlements.ts
 *  tdSeatDiscountFence / tdSeatPriceFor). The TD member price is proven at GRANT time
 *  against the buyer's own membership row, so a single configured
 *  code is safe to ride the URL — a non-member who somehow paid the
 *  member price is held at grant (held_td_seat_discount), never
 *  granted. The code itself is created in the LS dashboard as a
 *  launch-sitting act; until it is configured this returns null and
 *  the buy surface falls back to the shelf display (L1-05). */
export function tdMemberDiscountCode(): string | null {
  return (
    process.env.NEXT_PUBLIC_LEMONSQUEEZY_TD_MEMBER_CODE ||
    process.env.LEMONSQUEEZY_TD_MEMBER_CODE ||
    null
  );
}

/** Build the hosted checkout URL for a product, prefilled with the buyer's
 *  email and carrying the product slug + user id as custom data so the
 *  webhook can grant the right entitlement to the right account.
 *
 *  (Build Your Own Bundle RETIRED Oct 28, 2026 — Pricing
 *  Simplification Move 3: the byobPicks construction limb is gone
 *  with the picker; no checkout URL can carry a bundle pick. The
 *  webhook's pick-validation machinery in lib/byob.ts stands as
 *  record, inert.)
 *  opts.tdDiscount / opts.tdCode: the Training Division member seat
 *  price (Commerce Wiring Batch, Oct 28, 2026) — the buyer actively
 *  holds the membership and the item is a department seat (crew)
 *  product, so the configured TD member code (tdMemberDiscountCode)
 *  rides as checkout[discount_code] and LS charges the member price
 *  the surface displayed. The TD code is the ONLY code that can ride
 *  a checkout URL (the PLUS member packet price and its code retired
 *  Oct 28, 2026 — Pricing Simplification Move 1): LS carries ONE
 *  discount_code slot and this composition fills it or leaves it
 *  empty. The grant fence (tdSeatDiscountFence) is the backstop:
 *  a seat paid at any price but shelf or the member price is held. */
export function checkoutUrl(
  productSlug: string,
  user: SessionUser | null,
  opts?: {
    tdDiscount?: boolean;
    tdCode?: string | null;
  },
): string | null {
  if (!isCheckoutConfigured()) return null;
  // CFI SALE FENCE (Review 002 Decision 1, Oct 26, 2026): no checkout
  // URL is ever minted for a CFI packet before the re-base flip —
  // the buy surface falls back to the honest note state, and the
  // product card beside it carries the interim label saying why
  // (lib/certs.ts CFI_PRE_REBASE_LABEL). The grant path holds any
  // order that somehow completes anyway (lib/store.server.ts).
  const fencedProduct = productBySlug(productSlug);
  if (fencedProduct && isCfiSaleFenced(fencedProduct)) return null;
  // DIAGNOSTIC SALE FENCE (SF-1 cure, Grant-Gating V-3 audit, Oct 26,
  // 2026; QA-20): the Diagnostic enrols ONLY through the pilot path —
  // kind "diagnostic" is never LS-sellable. The gift builder
  // (lib/gifts.ts) and the reviewer-comp arm (lib/comp.server.ts)
  // already refuse by kind; this fence makes checkoutUrl refuse by
  // construction too, so no variant mapping — present, hypothetical,
  // or swept in by a future wholesale mapping pass — can mint a buy
  // URL for either route slug (diagnostic-2021 / diagnostic-2024).
  if (fencedProduct && fencedProduct.kind === "diagnostic") return null;
  // FIELD MODE FENCE (Run #5, Oct 27, 2026): kind "field-mode"
  // enrols ONLY through issued grants — it is never LS-sellable.
  // This line is the grant-gating audit's Carry C-2 discharged at
  // the kind's birth: every minting path inherits the refuse-by-kind
  // duty, so the new kind is fenced here in the same act that
  // creates it, exactly as the diagnostic kind is fenced above.
  if (fencedProduct && fencedProduct.kind === "field-mode") return null;
  // RETAKE RESET FENCE (U10 Rescue Door, Oct 27, 2026): kind
  // "retake-reset" is sold ONLY inside the member flow at
  // /second-attempt, against an entered result on file, at a price
  // the access layer computes from verified packet ownership ($59
  // standalone / $29 packet owner — lib/second-attempt.ts). A
  // generic checkout URL could neither require the result nor bind
  // the computed price, so checkoutUrl refuses by kind — Carry C-2
  // discharged at the kind's birth, the diagnostic/field-mode
  // reasoning exactly. The gifts and reviewer-comp fences carry the
  // same refusal (lib/gifts.ts, lib/comp.server.ts).
  if (fencedProduct && fencedProduct.kind === "retake-reset") return null;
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
  if (opts?.tdDiscount && opts.tdCode) {
    // TD member seat price: the member code takes the single
    // discount_code slot (see the opts note above — never stacked).
    url.searchParams.set("checkout[discount_code]", opts.tdCode);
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
  opts?: {
    tdDiscount?: boolean;
    tdCode?: string | null;
  },
): BuyAction {
  const url = checkoutUrl(productSlug, user, opts);
  if (!url) return { kind: "note" };
  if (!user) return { kind: "account" };
  return { kind: "checkout", url };
}

/**
 * GIFT CHECKOUT (the narrow gift exception — lib/gifts.ts carries
 * the law; Eric, Oct 24, 2026). Built beside checkoutUrl, NOT
 * through it, so the gift invariants are structural rather than
 * options a caller can forget:
 *  - the purchaser must be signed in (the same account-before-buy
 *    law as every purchase — a gift names its purchaser);
 *  - the product must be giftable (isGiftableProduct);
 *  - the recipient must pass validateGiftRecipient against the
 *    purchaser's own email — no URL exists for an unnamed,
 *    invalid, or self- recipient;
 *  - the URL NEVER carries a discount code: there is deliberately
 *    no discount option here. Gifts are full price; the
 *    webhook's held_gift_price fence is the backstop if a code is
 *    typed into the hosted checkout anyway.
 * The custom data names the purchaser as the buyer (user_id — the
 * order's buyer of record for refunds and reconciliation) and the
 * recipient as the gift target; the webhook's gift arm re-aims the
 * grant to the recipient and grants the purchaser nothing.
 */
export function giftCheckoutUrl(
  productSlug: string,
  purchaser: SessionUser | null,
  recipient: { name?: unknown; email?: unknown },
): string | null {
  if (!purchaser) return null;
  if (!isCheckoutConfigured()) return null;
  if (!isGiftableProduct(productSlug)) return null;
  const valid = validateGiftRecipient(recipient, purchaser.email);
  if (!valid.ok) return null;
  const storeSlug = lsStoreSlug();
  const variantUuid = variantUuidMap()[productSlug];
  if (!storeSlug || !variantUuid) return null;
  const url = new URL(
    `https://${storeSlug}.lemonsqueezy.com/checkout/buy/${variantUuid}`,
  );
  // The payer's email prefills (LS receipts the PURCHASER); the
  // grant target is the recipient in custom data, never this email.
  url.searchParams.set("checkout[email]", purchaser.email);
  url.searchParams.set("checkout[custom][product_slug]", productSlug);
  url.searchParams.set("checkout[custom][user_id]", purchaser.id);
  url.searchParams.set("checkout[custom][gift]", "1");
  url.searchParams.set("checkout[custom][recipient_name]", valid.recipient.name);
  url.searchParams.set("checkout[custom][recipient_email]", valid.recipient.email);
  return url.toString();
}

/** The gift surface's one decision, mirroring BuyAction's kinds and
 *  adding the recipient gate the gift law adds. */
export type GiftBuyAction =
  | { kind: "checkout"; url: string }
  | { kind: "account" }
  | { kind: "recipient"; reason: string }
  | { kind: "note" };

export function giftBuyAction(
  productSlug: string,
  purchaser: SessionUser | null,
  recipient: { name?: unknown; email?: unknown },
): GiftBuyAction {
  if (!isGiftableProduct(productSlug)) return { kind: "note" };
  if (!purchaser) {
    // Configured or not, a gift names its purchaser first — the
    // account gate precedes the recipient form, as with purchases.
    return isCheckoutConfigured() ? { kind: "account" } : { kind: "note" };
  }
  const valid = validateGiftRecipient(recipient, purchaser.email);
  if (!valid.ok) return { kind: "recipient", reason: valid.reason };
  const url = giftCheckoutUrl(productSlug, purchaser, recipient);
  if (!url) return { kind: "note" };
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
