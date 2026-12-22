"use client";
import { useState } from "react";
import type { CanonicalItem, Flashcard } from "@/lib/canonical";
import CanonicalFlashcards from "@/components/CanonicalFlashcards";

/**
 * Canonical lesson reader: body + practice sample + flashcard deck.
 * Honest empty state (Report 12): when a lesson has no valid practice
 * items, the reader says so plainly instead of rendering a shrunken
 * or mis-keyed sample.
 */
export default function CanonicalLessonReader({
  title,
  body,
  items,
  deck,
  practiceHeld = false,
}: {
  title: string;
  body: string | null;
  items: CanonicalItem[];
  deck: Flashcard[];
  practiceHeld?: boolean;
}) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  return (
    <article>
      <h1>{title}</h1>
      {body ? (
        <div style={{ whiteSpace: "pre-wrap" }}>{body}</div>
      ) : (
        <p data-testid="body-pending">
          This lesson&apos;s body is not seated yet. It is named in the
          canonical registry as a gap, not silently skipped.
        </p>
      )}
      <h2>Practice</h2>
      {practiceHeld ? (
        <p data-testid="practice-held">
          Practice for this track is held (development-only) and is not
          served here.
        </p>
      ) : items.length === 0 ? (
        <p data-testid="practice-empty">
          No practice questions are available for this lesson yet. The
          sample is empty rather than padded — check back after the next
          content seating.
        </p>
      ) : (
        <ol>
          {items.map((item, qi) => (
            <li key={item.id || qi}>
              <p>{item.stem}</p>
              {item.options.map((opt, oi) => (
                <label key={oi} style={{ display: "block" }}>
                  <input
                    type="radio"
                    name={`q-${qi}`}
                    checked={picked[qi] === oi}
                    onChange={() => setPicked((p) => ({ ...p, [qi]: oi }))}
                  />{" "}
                  {opt}
                  {checked && oi === item.keyIndex ? " ✓" : ""}
                </label>
              ))}
              {checked && picked[qi] !== undefined && picked[qi] !== item.keyIndex && (
                <small>Correct answer: {item.options[item.keyIndex]}</small>
              )}
            </li>
          ))}
        </ol>
      )}
      {!practiceHeld && items.length > 0 && (
        <button type="button" onClick={() => setChecked(true)}>
          Check answers
        </button>
      )}
      <h2>Flashcards</h2>
      <CanonicalFlashcards deck={deck} />
    </article>
  );
}
