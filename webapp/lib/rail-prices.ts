/**
 * Next-Rep Rail — per-pattern price resolution (Block 4).
 *
 * Prices NEVER live in pattern templates (R-9): they resolve here,
 * from the live catalogue (lib/products.ts), at payload-build time.
 *  - BASE   = the catalogue price of the target SKU.
 *  - LADDER = the ruled owner price where one exists in the catalogue
 *             (the *-system-upgrade SKUs at $69 · fi2-guide-upgrade at
 *             $39), else the composed price of the unowned remainder
 *             for bundle targets (Track / All-Access), else absent.
 *  - PLUS   = the catalogue plusPrice where the SKU carries one; the
 *             member-facing PLUS figures (discount % / window months)
 *             derive from the member's own PLUS state at payload time
 *             and are attached by the payload builder, not here.
 */
import { PRODUCTS } from "./products";

export type CatalogueProduct = (typeof PRODUCTS)[number];
export interface PriceFigure {
  totalCents: number;
  termLabel: string | null;
}

export interface ResolvedSkuPrice {
  base?: PriceFigure;
  ladder?: PriceFigure;
  plusUnitCents?: number;
}

const cents = (dollars: number) => Math.round(dollars * 100);
const bySlug = new Map<string, CatalogueProduct>(PRODUCTS.map((p) => [p.slug, p]));

export function productBySlug(slug: string): CatalogueProduct | undefined {
  return bySlug.get(slug);
}

/** The ruled owner (ladder) price for owning `ownedSku` toward a goal. */
const LADDER_PAIRS: Record<string, { ladderSku: string }> = {
  // owning a guide, the system upgrade is the ladder form of the system
  "fi1-guide": { ladderSku: "fi1-system-upgrade" },
  "fi2-guide": { ladderSku: "fi2-system-upgrade" },
  "cfi-guide": { ladderSku: "cfi-system-upgrade" },
  "emt-guide": { ladderSku: "emt-system-upgrade" },
  "ff1-guide": { ladderSku: "ff1-system-upgrade" },
  "ff2-guide": { ladderSku: "ff2-system-upgrade" },
};

/** Bundle compositions, by component packet SKUs (catalogue slugs). */
export const BUNDLE_COMPONENTS: Record<string, string[]> = {
  "fi2-track": ["fi2-guide", "fi2-system"],
  "career-track": ["fi1-guide", "fi1-system", "fi2-guide", "fi2-system"],
  "all-access": [
    "fi1-guide", "fi1-system", "fi2-guide", "fi2-system",
    "cfi-guide", "cfi-system", "emt-guide", "emt-system",
    "ff1-guide", "ff1-system", "ff2-guide", "ff2-system",
  ],
};

export function resolveSkuPrice(
  targetSku: string,
  ownershipSkus: string[],
): ResolvedSkuPrice {
  const out: ResolvedSkuPrice = {};
  const target = bySlug.get(targetSku);
  if (target) {
    out.base = { totalCents: cents(target.price), termLabel: null };
    if (typeof target.plusPrice === "number") out.plusUnitCents = cents(target.plusPrice);
  }
  // Ladder via a ruled upgrade SKU the member qualifies for by owning
  // the paired base.
  for (const owned of ownershipSkus) {
    const pair = LADDER_PAIRS[owned];
    if (!pair) continue;
    const ladderProduct = bySlug.get(pair.ladderSku);
    if (!ladderProduct) continue;
    // The upgrade SKU's goal: fi1-system-upgrade completes fi1-system.
    const goal = pair.ladderSku.replace(/-upgrade$/, "");
    if (goal === targetSku) {
      out.ladder = { totalCents: cents(ladderProduct.price), termLabel: null };
    }
  }
  // FI-I guide owners stepping to the FI-II guide (the $39 step-up).
  if (targetSku === "fi2-guide" && ownershipSkus.includes("fi1-guide")) {
    const step = bySlug.get("fi2-guide-upgrade");
    if (step) out.ladder = { totalCents: cents(step.price), termLabel: null };
  }
  // Bundle targets: the ladder price is the ruled bundle price itself
  // when the member owns a component (they pay the bundle, not the sum).
  const components = BUNDLE_COMPONENTS[targetSku];
  if (components && target && components.some((c) => ownershipSkus.includes(c))) {
    out.ladder = { totalCents: cents(target.price), termLabel: null };
  }
  return out;
}

/** "The three packets you don't own yet total $217 bought separately." */
export function bundleCompositionLine(
  targetSku: string,
  ownershipSkus: string[],
): string | null {
  const components = BUNDLE_COMPONENTS[targetSku];
  if (!components) return null;
  const unowned = components.filter((c) => !ownershipSkus.includes(c));
  if (unowned.length === 0 || unowned.length === components.length) return null;
  const sum = unowned.reduce((acc, c) => acc + (bySlug.get(c)?.price ?? 0), 0);
  if (sum <= 0) return null;
  const noun = unowned.length === 1 ? "packet" : "packets";
  return `The ${unowned.length} ${noun} you don't own yet total $${Math.round(sum)} bought separately.`;
}
