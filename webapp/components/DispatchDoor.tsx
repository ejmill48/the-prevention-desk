"use client";

import { openDispatch } from "@/lib/dispatch-door";

/**
 * FORK-7 Dispatch door (Eric's ruling, Oct 21, 2026; build brief:
 * files/FORK-7 Dispatch Doors - Build Brief - 2026-10-21.md).
 *
 * A plain door, labeled with the feature's real name, that opens the
 * Dispatch chat box in place (Nov 2, 2026 design of record — the
 * box succeeded the retired drawer) — the same shared
 * <AskTheDesk /> the box hosts, with the same routes,
 * caps, scope line, chips and edition ask. No second tutor, no new
 * state: the click only dispatches the event DispatchChatBox
 * listens for.
 *
 * Doors are placed only where the brief names them (practice
 * sessions, results screens, Library item pages) — never on
 * /profile, where the tutor is embedded as a page section, and
 * never on the routes the chat box stands down from (Corner,
 * auth). The component therefore needs no route awareness of
 * its own.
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
