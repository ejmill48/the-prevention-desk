/**
 * The no-commerce corners' route prefixes. Commerce chrome stands down
 * on Corner routes in RENDER CODE (the FC-08 standard — suppressed, not
 * merely CSS-hidden): the Corners' promise is zero commerce, and it must
 * hold in the served HTML, not only in the rendered view (Sweep #2
 * L6-01). Every chrome component that renders commerce checks this, and
 * the analytics loader stands down on the same routes.
 *
 * Two stand-down classes share this helper:
 *  - the Mental Health Briefing (`/profession/wellbeing*`), and
 *  - the Kids Corner (`/start-here/kids-corner`) — Phase 2 stocking,
 *    2026-10-20: the adopted BCJ fences (MVC-6 fence 3) require the
 *    MH-Corner-style analytics + commerce-chrome stand-down, coded, for
 *    the child-directed route before any child-directed page ships.
 */
export function isCornerPath(pathname: string | null | undefined): boolean {
  const p = pathname ?? "";
  return p.startsWith("/profession/wellbeing") || p.startsWith("/start-here/kids-corner");
}

/** The Kids Corner route check, named for Kids-specific call sites. */
export function isKidsCornerPath(pathname: string | null | undefined): boolean {
  return (pathname ?? "").startsWith("/start-here/kids-corner");
}
