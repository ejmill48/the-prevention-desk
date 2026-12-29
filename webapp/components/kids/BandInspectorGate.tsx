"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useKidsBand } from "@/components/kids/useKidsBand";

/**
 * Hard rule 2 of the age framework (design §2.2 + §7 Stage 1):
 * Junior Fire Inspector is a checklist-reading game built for
 * ages 6+, so on a device where a grown-up has selected Band A
 * (Little Explorers, 3–5) the game is not served — a plain
 * grown-up note stands in its place and points at an open
 * alternative, because learning is never gated: the youngest
 * explorers spot hazards with a grown-up in Spot the Fire Hazard
 * instead. With no band selected, or Band B/C, the game renders
 * exactly as built.
 *
 * The rule is device-local presentation, like everything in this
 * room: the band is a grown-up's choice stored only on this
 * device, and this component is its enforcement point.
 */
export default function BandInspectorGate({ children }: { children: ReactNode }) {
  const { band, loaded, storageError } = useKidsBand();
  const storageNote =
    loaded && storageError
      ? "Grown-ups: this device's band choice couldn't be read, so the youngest-band face shows until a grown-up re-chooses a band in Parents & Teachers. Junior Fire Inspector is served from Band B (ages 6–8) up, so its checklist stays in Ember's pocket for now."
      : "";

  /* CX Item4: one pre-existing alert region at a stable tree
     position in every face, so React preserves the DOM node across
     the loading / withheld / children face replacement and the
     storage-error note announces when it fills (initial load or
     mid-session flip). Announce-only; focus is never stolen. The
     visible note is this region — no duplicate copy in the card. */
  return (
    <>
      <p className={storageNote ? "kids-game-text" : undefined} role="alert">
        {storageNote}
      </p>
      {!loaded ? (
        /* Fail closed until the device choice is known: the ages-6+
           game is absent from first paint, the DOM, the accessibility
           tree and tab order while the band is still being read. The
           neutral face claims no band it has not read. */
        <div className="kids-game-card kids-band-gate" aria-busy="true">
          <p className="kids-game-text" role="status">
            Getting the room ready…
          </p>
        </div>
      ) : band === "A" || storageError ? (
        <div className="kids-game-card kids-band-gate">
          <p className="kids-game-emoji" aria-hidden="true">🔍</p>
          <h2>For ages 6 and up</h2>
          {!storageError && (
            <p className="kids-game-text">
              Junior Fire Inspector is Inspector Ember&apos;s checklist game —
              it asks its players to read a list and check off each find, so
              the Academy serves it from Band B (ages 6–8) up. On this
              device a grown-up has chosen Band A · Little Explorers
              (ages 3–5), so the checklist stays in Ember&apos;s pocket for
              now. A grown-up can choose an older band in the Parents &amp;
              Teachers area whenever they judge their explorer ready.
            </p>
          )}
          <p className="kids-game-text">
            Exploring is never locked: Rescue&apos;s hazard-spotting game
            is ready for Little Explorers with a grown-up right now.
          </p>
          <div className="kids-game-controls">
            <Link className="kids-btn" href="/kids-corner/games/spot-the-fire-hazard">
              🔎 Play Spot the Fire Hazard
            </Link>
            <Link className="kids-btn kids-btn-plain" href="/kids-corner/library">
              📚 Parents &amp; Teachers — choose a band
            </Link>
          </div>
        </div>
      ) : (
        children
      )}
    </>
  );
}
