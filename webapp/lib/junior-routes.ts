/**
 * The junior route trees — Kids Corner (children's program) and the
 * Junior Fire Academy (junior program) — are the estate's under-18
 * surfaces. EVERY analytics mount in the estate stands down on them
 * BY CONSTRUCTION (the K01 limb, seat decision Nov 1, 2026): the
 * exclusion lives in render code, so no configuration at any sitting
 * can switch measurement on inside them.
 *
 * This module is the ONE list of record for those route trees.
 * Consumers: lib/clarity.ts (Microsoft Clarity), components/
 * AnalyticsLoader.tsx (GoatCounter), components/VercelAnalytics.tsx
 * (Vercel Web Analytics + Speed Insights). A new analytics mount
 * checks this matcher before it renders anything.
 */

/** Prefix match on a path boundary — the bare route and everything
 *  under it. */
export const JUNIOR_ROUTE_PREFIXES = [
  "/kids-corner",
  // Legacy tracked Kids Corner tree (Inc357, Inc33 child-fence
  // cure): the permanent redirect maps it to /kids-corner, but
  // the templates still live at this spelling, so analytics
  // stands down on both spellings by construction.
  "/start-here/kids-corner",
  "/junior-fire-academy",
] as const;

export function isJuniorRoute(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return JUNIOR_ROUTE_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}
