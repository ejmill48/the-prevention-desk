"use client";

import { useState } from "react";
import type { Flashcard } from "@/lib/canonical";

/**
 * Canonical flashcard deck — Increment 12.
 *
 * The recovered banks bind a flashcard deck per academy
 * (lib/canonical.ts: flashcardsFor — verbatim front/back pairs,
 * quarantined cards excluded), but until this increment no surface
 * presented them: the lesson page could only quote the deck's size
 * from the bank totals. This is the minimal deck player: one card
 * at a time, tap to flip, step through the served sample. Cards are
 * the bank's own bytes — nothing is authored here. Practice only:
 * unscored, not server-verified, no credit rides on a card.
 */
export default function CanonicalFlashcards({
  trackLabel,
  cards,
}: {
  trackLabel: string;
  cards: Flashcard[];
}) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  if (cards.length === 0) return null;
  const card = cards[Math.min(index, cards.length - 1)];
  const go = (next: number) => {
    setIndex(Math.max(0, Math.min(cards.length - 1, next)));
    setFlipped(false);
  };
  return (
    <section aria-label="Bound flashcards" style={{ marginTop: "2rem" }}>
      <h2>Flashcards — bound to this academy</h2>
      <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
        From the {trackLabel} bank bound in the integration registry. Cards bind
        at academy level, like the practice items. Practice only: unscored, not
        server-verified.
      </p>
      <article className="card" style={{ marginBottom: "1rem" }}>
        <span className="status">
          Card {index + 1} of {cards.length} · {card.registryId} ·{" "}
          {flipped ? "Back" : "Front"}
        </span>
        <p style={{ fontSize: "1.05rem", marginTop: "1rem" }}>
          {flipped ? card.back : card.front}
        </p>
        {flipped && card.citation ? (
          <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>{card.citation}</p>
        ) : null}
        <div style={{ marginTop: "1rem" }}>
          <button type="button" className="btn" onClick={() => setFlipped((f) => !f)}>
            {flipped ? "Show front" : "Flip card"}
          </button>{" "}
          <button
            type="button"
            className="btn alt"
            onClick={() => go(index - 1)}
            disabled={index === 0}
          >
            Previous
          </button>{" "}
          <button
            type="button"
            className="btn alt"
            onClick={() => go(index + 1)}
            disabled={index >= cards.length - 1}
          >
            Next
          </button>
        </div>
      </article>
    </section>
  );
}
