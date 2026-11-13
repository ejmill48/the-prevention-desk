/**
 * Microsoft Clarity — session replay / heatmaps (Eric's adoption via
 * Main, Oct 29, 2026: "Take advantage of this!"). The privacy-policy
 * line naming Clarity rides the next policy touch alongside F-T1/F-T2;
 * no policy surface is edited by this integration.
 *
 * ENV-GATED, exactly like the GoatCounter loader (lib/analytics.ts):
 * the loader keys on NEXT_PUBLIC_CLARITY_ID (NEXT_PUBLIC_* values
 * inline at build time). Where the ID is unset, the loader component
 * renders nothing and the build emits no Clarity code at all. The
 * production build env CARRIES the ID — dashboard-issued, Eric's
 * side — so Clarity is live in production today: activation is an
 * env fact, never a tree change, and this module changes nothing
 * about it either way.
 *
 * UNDER-18 EXCLUSION, BY CONSTRUCTION: Microsoft's own Identify API
 * documentation states Clarity "shouldn't be used on any websites/apps
 * targeting users under the age of 18." Kids Corner and the Junior
 * Fire Academy are those surfaces here, so their route trees are
 * excluded in this module and the loader suppresses itself in render
 * code on them (the ChromeNav / AnalyticsLoader standard): the tag
 * can never be switched on inside them by configuration alone.
 */
import { JUNIOR_ROUTE_PREFIXES, isJuniorRoute } from "@/lib/junior-routes";

export const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID ?? "";

/** Route trees Clarity must never load on: the estate's junior
 *  routes — the ONE list of record lives in lib/junior-routes.ts and
 *  every analytics mount in the estate checks it. This module's
 *  matcher delegates to that list so the lists can never drift. */
export const CLARITY_EXCLUDED_PREFIXES = JUNIOR_ROUTE_PREFIXES;

export function isClarityExcludedPath(pathname: string | null): boolean {
  return isJuniorRoute(pathname);
}
