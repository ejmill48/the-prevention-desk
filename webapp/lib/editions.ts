import type { CertSlug, Entitlement } from "./types";

/**
 * THE YEAR-EDITION MODULE (Inspector Year-Pick rider — Eric's
 * ruling, Nov 7, 2026, ~17:09 PST: the ICC inspector products sell
 * as four year editions — FI1 2021 · FI1 2024 · FI2 2021 · FI2
 * 2024 — and whatever year a member purchases is the bank they
 * get). The edition is a property of the purchase: it lives in
 * the product slug (fi1-guide-2024), is recorded on the
 * entitlement at grant (migration 0069's edition_year, staged for
 * the Launch Sitting; until it applies the slug carries the
 * fact), and resolves here — server-side, from the member's
 * purchased edition per track. No member-facing year control
 * exists; the cookie pick and the segmented-pair control fell
 * with the rider's supersession.
 *
 * ACTIVATION BY DATA (the scoping's sustained discipline, now
 * per EDITION): a 2024 edition activates only when its bank
 * stands PLI-verified. Both 2024 banks stand verified (wave-1
 * verification + conform riders, accounts closed entire Nov 7,
 * 2026; bank pins fi1-2024 6e8a4f82 · fi2-2024 48a4b5db), so both
 * 2024 editions stand ACTIVE in this build. The Free Sample Pack
 * is year-less by Eric's standing law (Oct 23, 2026) and never
 * resolves here; flashcards carry no year form; CFI keys to NFPA
 * 1030 (2024) alone and carries no year form.
 */
export type EditionYear = 2021 | 2024;

/** The inspector certs that sell in year editions. */
export const INSPECTOR_CERTS: readonly CertSlug[] = ["fi1", "fi2"];

/** Inspector packet product slugs, by cert and year. */
export const EDITION_SLUGS: Record<"fi1" | "fi2", Record<EditionYear, readonly string[]>> = {
  fi1: {
    2021: ["fi1-guide", "fi1-system", "fi1-system-upgrade"],
    2024: ["fi1-guide-2024", "fi1-system-2024", "fi1-system-upgrade-2024"],
  },
  fi2: {
    2021: ["fi2-guide", "fi2-system", "fi2-system-upgrade", "fi2-guide-upgrade"],
    2024: ["fi2-guide-2024", "fi2-system-2024", "fi2-system-upgrade-2024", "fi2-guide-upgrade-2024"],
  },
};

/** Inspector bundle slugs (one purchase fixes ONE year for both
 *  tracks — the rider's item 4), by year. */
export const EDITION_BUNDLE_SLUGS: Record<EditionYear, readonly string[]> = {
  2021: ["guides-bundle", "systems-bundle", "career-track"],
  2024: ["guides-bundle-2024", "systems-bundle-2024", "career-track-2024"],
};

const ALL_YEAR_SLUGS: ReadonlySet<string> = new Set([
  ...Object.values(EDITION_SLUGS).flatMap((byYear) => Object.values(byYear).flat()),
  ...Object.values(EDITION_BUNDLE_SLUGS).flat(),
]);

/** The code year a product slug sells, or null when the product
 *  carries no year form. The bare (unsuffixed) inspector slugs
 *  ARE the 2021 editions — the ruling's own form: the 2021
 *  editions activate at wiring on the banks that already serve. */
export function editionYearOfSlug(slug: string): EditionYear | null {
  if (!ALL_YEAR_SLUGS.has(slug)) return null;
  return slug.endsWith("-2024") ? 2024 : 2021;
}

/** The inspector packet slugs a purchase confers, by slug and
 *  year: an edition packet confers itself; an edition bundle
 *  expands to that year's component packets (the bundle
 *  expansion's own rows, at the bundle's year). Non-edition
 *  slugs return null — their conferral is unchanged. */
export function editionComponentsOf(slug: string): readonly string[] | null {
  const year = editionYearOfSlug(slug);
  if (year === null) return null;
  const suffix = year === 2024 ? "-2024" : "";
  if (slug.startsWith("guides-bundle")) {
    return [`fi1-guide${suffix}`, `fi2-guide${suffix}`];
  }
  if (slug.startsWith("systems-bundle")) {
    return [`fi1-system${suffix}`, `fi2-system${suffix}`];
  }
  if (slug.startsWith("career-track")) {
    return [`fi1-guide${suffix}`, `fi1-system${suffix}`, `fi2-guide${suffix}`, `fi2-system${suffix}`];
  }
  return [slug];
}

/** The member's purchased code year for an inspector track: the
 *  year of their ACTIVE entitlement for that track — a direct
 *  edition packet, or an edition bundle's expansion row. No
 *  edition held = undefined, and every draw resolves to the
 *  standing (2021) bank: today's behavior, exactly.
 *
 *  Dual-edition ownership (a member who later buys the other
 *  year's packet of the same track) is NOT in the ruling's text
 *  and is NOT invented here: the most recently granted edition
 *  governs — the latest purchase is the member's current study
 *  target — until the seat rules otherwise. */
export function editionYearFor(
  entitlements: readonly Entitlement[],
  cert: CertSlug,
  now: Date = new Date(),
): EditionYear | undefined {
  if (cert !== "fi1" && cert !== "fi2") return undefined;
  let best: { year: EditionYear; startsAt: string } | null = null;
  for (const e of entitlements) {
    if (e.expiresAt !== null && new Date(e.expiresAt).getTime() <= now.getTime()) continue;
    // The SLUG's year is the row's year: the entitlement stamping
    // derives editionYear from the slug at grant (lib/editions.ts
    // editionYearOfSlug, both store paths), so the two agree by
    // construction; where a row's stamp were ever absent or
    // divergent, the slug governs and the stamp is a mirror.
    const year = editionYearOfSlug(e.productSlug);
    if (year === null) continue;
    const components = editionComponentsOf(e.productSlug) ?? [e.productSlug];
    const covers = components.some((slug) =>
      (EDITION_SLUGS[cert][year] as readonly string[]).includes(slug),
    );
    if (!covers) continue;
    if (best === null || e.startsAt > best.startsAt) best = { year, startsAt: e.startsAt };
  }
  return best?.year;
}
