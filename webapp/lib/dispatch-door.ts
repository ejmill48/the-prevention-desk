/**
 * FORK-7 (Oct 21, 2026): the Dispatch door event. A door anywhere in
 * the app dispatches this window event; HoverTutor — the layout-level
 * owner of the Talk to Dispatch drawer — listens and does exactly
 * what its own tab does (mount the shared panel, open the drawer).
 * One event, one tutor: the door carries no state, no cert, no draft.
 */
export const OPEN_DISPATCH_EVENT = "pd:open-dispatch";

export function openDispatch(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(OPEN_DISPATCH_EVENT));
}
