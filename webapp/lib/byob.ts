import { CERT_ORDER } from "./certs";
import { isCfiSaleFenced, productBySlug, PRODUCTS } from "./products";

/**
 * BUILD YOUR OWN BUNDLE — the pick's law (fulfillment/provisioning
 * design, Oct 27, 2026; Eric's ruling the same day: BYOB SELLS AT
 * LAUNCH, reading (a) — files/BYOB - Fulfillment and Provisioning
 * Design - 2026-10-27.md).
 *
 * A BYOB order buys a COUNT, not contents: the paid LS variant is the
 * sole authority for what was bought (tier byob-N + the flat price,
 * amount-verified in the webhook exactly like every other product —
 * the L1-01 discipline is untouched). WHICH N packets the flat price
 * lands on is the buyer's pick, named in the /products picker and
 * carried to the webhook as LS checkout custom data
 * (checkout[custom][byob_picks] → meta.custom_data.byob_picks). Like
 * the gift arm's recipient (lib/gifts.ts), custom data here can only
 * ever AIM a grant inside the purchased right — never expand it —
 * because every consumption point validates the pick against the
 * server-side law in this module before a single row is written:
 *
 *   - exactly N picks, N read from the VARIANT-derived slug, never
 *     from the custom data itself;
 *   - all distinct;
 *   - every pick in byobEligiblePicks() — the SAME derivation the
 *     picker renders from (app/products/page.tsx), so the surface
 *     and the grant can never drift apart. Eligibility is computed
 *     live: while the CFI sale fence stands (Review 002 Decision 1)
 *     the CFI pair is not eligible; the flip widens the set with no
 *     code change here.
 *
 * A pick that fails validation for any reason provisions NOTHING:
 * the order is recorded under BYOB_HELD_STATUS in the held family
 * shape (sticky per order, never in HEALABLE_STATUSES, so neither a
 * redelivery nor the A3 claim-heal can launder it) and reconciles by
 * a human — the buyer names the picks, the Desk grants by hand; or
 * the order refunds under the universal refund law. There is no
 * default pick, no first-N fallback, no guessed grant.
 *
 * A valid pick provisions as COMPONENT rows: one entitlement per
 * picked packet, source "purchase", all bound to the BYOB order id,
 * written by grantForOrder (lib/store.server.ts). No bare byob-N
 * entitlement is ever the fulfillment — the order row (product_slug
 * byob-N, amount, the validated picks recorded on it) is the
 * provenance, and the component rows are the grants: revocation
 * expires exactly them (revokeForOrder tier 1), and a partial
 * refund's kept set reads straight off them at catalog straight
 * prices under the universal formula (paid − straight of kept,
 * $0 floor, paid cap).
 *
 * This module is pure (no React, no store) so the picker, the
 * checkout builder, the webhook arm, the grant path, the claim-heal,
 * and the audit harnesses all decide pick questions from the same
 * code.
 */

/** The order status a BYOB order is recorded under when its pick
 *  cannot be read or fails validation. Held family convention:
 *  sticky, visible in every order listing, reconciled by a human —
 *  grant by hand once the buyer names the picks, or refund under
 *  the universal refund law. */
export const BYOB_HELD_STATUS = "held_byob_pick";

/** The LS checkout custom-data key the pick rides under
 *  (checkout[custom][byob_picks] at buy-link construction;
 *  meta.custom_data.byob_picks on the webhook payload). */
export const BYOB_PICKS_CUSTOM_KEY = "byob_picks";

/** Why a pick failed validation. "absent": no pick string at all.
 *  "malformed": a string that doesn't split into clean slugs.
 *  "count": the pick count disagrees with the paid tier.
 *  "duplicate": a slug named twice. "ineligible": a slug outside
 *  byobEligiblePicks() (unknown, non-packet, or sale-fenced). */
export type ByobPickFailure =
  | "absent"
  | "malformed"
  | "count"
  | "duplicate"
  | "ineligible";

export type ByobPickVerdict =
  | { ok: true; picks: string[] }
  | { ok: false; reason: ByobPickFailure; detail: string };

/** The pick count a BYOB slug sells (byob-2 → 2 … byob-6 → 6), or
 *  null for any other slug. Derived from the catalog, never from
 *  request data: the slug here always comes from the paid variant
 *  (webhook) or the catalog entry being rendered (buy surface). */
export function byobPickCount(productSlug: string): number | null {
  const product = productBySlug(productSlug);
  if (!product || product.kind !== "bundle") return null;
  const m = /^byob-([2-6])$/.exec(productSlug);
  return m ? Number(m[1]) : null;
}

export function isByobSlug(productSlug: string): boolean {
  return byobPickCount(productSlug) !== null;
}

/**
 * The pickable packets, derived EXACTLY as the /products picker
 * derives its list (app/products/page.tsx): for each cert in
 * CERT_ORDER, the cert's Study Guide + Exam System, sale-fenced
 * packets excluded. While the CFI fence stands that is 10 packets;
 * the re-base flip restores the CFI pair here and on the picker in
 * the same stroke, because both read this one derivation.
 */
export function byobEligiblePicks(): string[] {
  return CERT_ORDER.flatMap((cert) =>
    PRODUCTS.filter(
      (p) =>
        p.cert === cert &&
        (p.slug === `${cert}-guide` || p.slug === `${cert}-system`) &&
        !isCfiSaleFenced(p),
    ).map((p) => p.slug),
  );
}

/** The wire form of a pick: the slugs, comma-joined in eligibility
 *  order (deterministic, so the recorded pick reads the same no
 *  matter what order the buyer clicked). */
export function serializeByobPicks(picks: readonly string[]): string {
  const eligible = byobEligiblePicks();
  const rank = new Map(eligible.map((s, i) => [s, i]));
  return [...picks]
    .sort((a, b) => (rank.get(a) ?? 99) - (rank.get(b) ?? 99))
    .join(",");
}

function verdictForList(
  parts: string[],
  productSlug: string,
): ByobPickVerdict {
  const count = byobPickCount(productSlug);
  if (count === null) {
    return {
      ok: false,
      reason: "ineligible",
      detail: `${productSlug} is not a BYOB tier`,
    };
  }
  if (parts.some((s) => s === "")) {
    return {
      ok: false,
      reason: "malformed",
      detail: "the pick contains an empty segment",
    };
  }
  if (parts.length !== count) {
    return {
      ok: false,
      reason: "count",
      detail: `${productSlug} sells ${count} picks; the pick names ${parts.length}`,
    };
  }
  if (new Set(parts).size !== parts.length) {
    return {
      ok: false,
      reason: "duplicate",
      detail: "the pick names a packet twice",
    };
  }
  const eligible = new Set(byobEligiblePicks());
  const bad = parts.find((s) => !eligible.has(s));
  if (bad) {
    return {
      ok: false,
      reason: "ineligible",
      detail: `${bad} is not a BYOB-eligible packet (unknown, non-packet, or sale-fenced)`,
    };
  }
  return { ok: true, picks: serializeByobPicks(parts).split(",") };
}

/** Validate an already-split pick list against the tier's law. The
 *  grant path and the claim-heal re-run this on the recorded list —
 *  validation is pure, so re-proving costs nothing and no consumer
 *  ever trusts a list merely because it was stored. */
export function validateByobPicks(
  picks: readonly string[],
  productSlug: string,
): ByobPickVerdict {
  if (picks.length === 0) {
    return { ok: false, reason: "absent", detail: "no pick recorded" };
  }
  return verdictForList(
    picks.map((s) => (typeof s === "string" ? s.trim() : "")),
    productSlug,
  );
}

/** Parse + validate the webhook's custom-data pick string. This is
 *  the ONLY door through which custom data becomes a pick, and it
 *  can narrow the purchased right (which packets) but never widen
 *  it (the count is the variant's, the universe is the server's). */
export function parseByobPicks(
  raw: unknown,
  productSlug: string,
): ByobPickVerdict {
  if (typeof raw !== "string" || raw.trim() === "") {
    return {
      ok: false,
      reason: "absent",
      detail: "the order carries no byob_picks custom data",
    };
  }
  return validateByobPicks(
    raw.split(",").map((s) => s.trim()),
    productSlug,
  );
}
