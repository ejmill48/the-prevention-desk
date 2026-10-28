"use client";

import { openDispatch } from "@/lib/dispatch-door";

/**
 * FORK-7 Dispatch door (Eric's ruling, Oct 21, 2026; build brief:
 * files/FORK-7 Dispatch Doors - Build Brief - 2026-10-21.md).
 *
 * A plain door, labeled with the feature's real name, that opens the
 * existing Talk to Dispatch drawer in place — the same shared
 * <AskTheDesk /> the HoverTutor tab opens, with the same routes,
 * caps, scope line, chips and edition ask. No second tutor, no new
 * state: the click only dispatches the event HoverTutor listens for.
 *
 * Doors are placed only where the brief names them (practice
 * sessions, results screens, Library item pages) — never on
 * /profile, where the full panel is embedded and the tab itself
 * renders as an in-page anchor, and never on the routes HoverTutor
 * stands down from (Corner, auth). The component therefore needs
 * no route awareness of its own.
 */
export default function DispatchDoor() {
  return (
    <p className="dispatch-door">
      <button type="button" className="gbtn" onClick={openDispatch}>
        🎓 Talk to Dispatch
      </button>
    </p>
  );
}
