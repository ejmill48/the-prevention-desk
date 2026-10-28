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
  const { band, loaded } = useKidsBand();

  if (loaded && band === "A") {
    return (
      <div className="kids-game-card kids-band-gate">
        <p className="kids-game-emoji" aria-hidden="true">🔍</p>
        <h2>For ages 6 and up</h2>
        <p className="kids-game-text">
          Junior Fire Inspector is Inspector Ember&apos;s checklist game —
          it asks its players to read a list and check off each find, so
          the Academy serves it from Band B (ages 6–8) up. On this
          device a grown-up has chosen Band A · Little Explorers
          (ages 3–5), so the checklist stays in Ember&apos;s pocket for
          now. A grown-up can choose an older band in the Parents &amp;
          Teachers area whenever they judge their explorer ready.
        </p>
        <p className="kids-game-text">
          Exploring is never locked: Rescue&apos;s hazard-spotting game
          is ready for Little Explorers with a grown-up right now.
        </p>
        <div className="kids-game-controls">
          <Link className="kids-btn" href="/start-here/kids-corner/games/spot-the-fire-hazard">
            🔎 Play Spot the Fire Hazard
          </Link>
          <Link className="kids-btn kids-btn-plain" href="/start-here/kids-corner/library">
            📚 Parents &amp; Teachers — choose a band
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
