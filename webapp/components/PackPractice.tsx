"use client";

import { useState } from "react";
import type { PackPracticeItem } from "@/lib/pack-lessons-data";

/**
 * Practice reader for Integration Pack draft lessons. Practice only —
 * scoredSimulationEligible: false; nothing here records a score.
 * Keys and rationales are the pack drafts' own, citations UNVERIFIED.
 */
export default function PackPractice({ items }: { items: PackPracticeItem[] }) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  if (items.length === 0) return <p>No practice items in this draft lesson.</p>;
  return (
    <ol>
      {items.map((item, i) => {
        const choice = picked[i];
        const answered = choice !== undefined;
        return (
          <li key={i}>
            {item.fenced && (
              <p
                style={{
                  display: "inline-block",
                  border: "1px solid currentColor",
                  borderRadius: 4,
                  padding: "2px 8px",
                  fontWeight: 700,
                  letterSpacing: "0.04em",
                }}
              >
                FENCED — body-only context item: shown labeled, outside the
                quiz count, not scored
              </p>
            )}
            <p>
              <strong>{item.stem}</strong>
            </p>
            <ul style={{ listStyle: "none", paddingLeft: 0 }}>
              {item.choices.map((c, j) => {
                const isKey = j === item.key;
                const isPicked = j === choice;
                return (
                  <li key={j}>
                    <button
                      type="button"
                      onClick={() => setPicked((p) => ({ ...p, [i]: j }))}
                      aria-pressed={isPicked}
                      style={{
                        fontWeight: isPicked ? 700 : 400,
                        borderColor: answered && isKey ? "green" : undefined,
                      }}
                    >
                      {"ABCD"[j]}. {c}
                      {answered && isKey ? " ✓" : ""}
                      {answered && isPicked && !isKey ? " ✗" : ""}
                    </button>
                  </li>
                );
              })}
            </ul>
            {answered && (
              <p>
                {choice === item.key ? "Correct. " : `Not quite — the key is ${"ABCD"[item.key]}. `}
                {item.rationale}
                {item.citation ? ` (Citation: ${item.citation})` : ""}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
