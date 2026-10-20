/**
 * The Mental Health Corner's route prefix. Commerce chrome stands down
 * on Corner routes in RENDER CODE (the FC-08 standard — suppressed, not
 * merely CSS-hidden): the Corner's promise is zero commerce, and it must
 * hold in the served HTML, not only in the rendered view (Sweep #2
 * L6-01). Every chrome component that renders commerce checks this.
 */
export function isCornerPath(pathname: string | null | undefined): boolean {
  return (pathname ?? "").startsWith("/profession/wellbeing");
}
