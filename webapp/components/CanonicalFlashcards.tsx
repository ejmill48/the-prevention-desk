"use client";
import { useState } from "react";
import type { Flashcard } from "@/lib/canonical";

/** Flashcard deck player — bound cards only, front/back flip. */
export default function CanonicalFlashcards({ deck }: { deck: Flashcard[] }) {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  if (!deck.length) {
    return (
      <p data-testid="flashcards-empty">
        No flashcards are bound to this lesson yet.
      </p>
    );
  }
  const card = deck[idx];
  return (
    <section aria-label="Flashcards">
      <div
        role="button"
        tabIndex={0}
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") setFlipped((f) => !f);
        }}
        style={{ border: "1px solid #ccc", borderRadius: 8, padding: 16, minHeight: 96, cursor: "pointer" }}
      >
        <p>{flipped ? card.back : card.front}</p>
        <small>{flipped ? "Answer — tap to flip back" : "Tap to reveal the answer"}</small>
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <button
          type="button"
          disabled={idx === 0}
          onClick={() => {
            setIdx((i) => Math.max(0, i - 1));
            setFlipped(false);
          }}
        >
          Previous
        </button>
        <span>
          Card {idx + 1} of {deck.length}
        </span>
        <button
          type="button"
          disabled={idx === deck.length - 1}
          onClick={() => {
            setIdx((i) => Math.min(deck.length - 1, i + 1));
            setFlipped(false);
          }}
        >
          Next
        </button>
      </div>
    </section>
  );
}
