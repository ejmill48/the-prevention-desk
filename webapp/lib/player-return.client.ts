"use client";

/**
 * The Lab Player Return (CD's design addendum, Nov 16, 2026) — made
 * honest in every entry context (Division's Spec 1 served re-read,
 * Nov 16, 2026). Close and Done first try to close the player window:
 * the script-opened case, where the door launched it. A window the
 * member reached any other way — a direct navigation to the player
 * route, a popup-blocked fallback tab — cannot be script-closed, and
 * a bare window.close() there silently strands the member on a dead
 * button. So: if the window is still open a beat after the close
 * attempt, the Return navigates to the surface's own page instead —
 * the deck page, the lab page, the room's page, which keeps the door.
 *
 * Inc226 recovery: restored verbatim from the same Nov 16, 2026
 * build source map as PlayerFrame (Catalog
 * 1sBcKOv4AyqPfy72g2wB9X1XzSmKjwvcQ).
 */
export function closePlayer(returnHref: string): void {
  window.close();
  window.setTimeout(() => {
    if (!window.closed) window.location.assign(returnHref);
  }, 150);
}
