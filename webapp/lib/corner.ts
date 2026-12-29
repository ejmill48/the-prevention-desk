/**
 * The no-commerce corners' route prefixes. Commerce chrome stands down
 * on Corner routes in RENDER CODE (the FC-08 standard — suppressed, not
 * merely CSS-hidden): the Corners' promise is zero commerce, and it must
 * hold in the served HTML, not only in the rendered view (Sweep #2
 * L6-01). Every chrome component that renders commerce checks this, and
 * the analytics loader stands down on the same routes.
 *
 * Two stand-down classes share this helper:
 *  - the Mental Health Briefing (`/profession/wellbeing`), and
 *  - the Kids Corner — canonical `/kids-corner` AND the legacy
 *    tracked tree `/start-here/kids-corner` (Inc357, Inc33
 *    child-fence cure: both spellings are child routes, so both
 *    stand down while the permanent redirect maps legacy →
 *    canonical; a guard that only knew the canonical spelling
 *    missed all 26 legacy templates).
 *
 * Matching is boundary-safe: the bare route and everything under
 * it, never a lookalike sibling (`/kids-corner-evil` is not a
 * corner).
 */
function matchesPrefix(
  pathname: string | null | undefined,
  prefix: string,
): boolean {
  const p = pathname ?? "";
  return p === prefix || p.startsWith(`${prefix}/`);
}

export function isCornerPath(pathname: string | null | undefined): boolean {
  return (
    matchesPrefix(pathname, "/profession/wellbeing") ||
    isKidsCornerPath(pathname)
  );
}

/** The Kids Corner route check, named for Kids-specific call sites.
 *  Covers the canonical root and the legacy tracked tree alike. */
export function isKidsCornerPath(pathname: string | null | undefined): boolean {
  return (
    matchesPrefix(pathname, "/kids-corner") ||
    matchesPrefix(pathname, "/start-here/kids-corner")
  );
}
