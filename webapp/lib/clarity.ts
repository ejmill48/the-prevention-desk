/**
 * Microsoft Clarity — session replay / heatmaps (Eric's adoption via
 * Main, Oct 29, 2026: "Take advantage of this!"). The privacy-policy
 * line naming Clarity rides the next policy touch alongside F-T1/F-T2;
 * no policy surface is edited by this integration.
 *
 * DORMANT until the project exists, exactly like the GoatCounter
 * loader (lib/analytics.ts): NEXT_PUBLIC_CLARITY_ID is unset, so the
 * loader component renders nothing and an unconfigured build emits no
 * Clarity code at all (NEXT_PUBLIC_* values inline at build time).
 * The real project ID is dashboard-issued (Eric's side) and is set in
 * the build env at the Launch Sitting / deploy gate; production
 * activates then, never from a tree change alone.
 *
 * UNDER-18 EXCLUSION, BY CONSTRUCTION: Microsoft's own Identify API
 * documentation states Clarity "shouldn't be used on any websites/apps
 * targeting users under the age of 18." Kids Corner and the Junior
 * Fire Academy are those surfaces here, so their route trees are
 * excluded in this module and the loader suppresses itself in render
 * code on them (the ChromeNav / AnalyticsLoader standard): the tag
 * can never be switched on inside them by configuration alone.
 */
export const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID ?? "";

/** Route trees Clarity must never load on: Kids Corner (children's
 *  program) and the Junior Fire Academy (junior program). Prefix
 *  match on a path boundary — the bare route and everything under it. */
export const CLARITY_EXCLUDED_PREFIXES = [
  "/kids-corner",
  "/junior-fire-academy",
] as const;

export function isClarityExcludedPath(pathname: string | null): boolean {
  if (!pathname) return false;
  return CLARITY_EXCLUDED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}
