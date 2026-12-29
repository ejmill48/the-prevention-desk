"use client";

import { useState } from "react";

/**
 * The Quick 10 window runner (B-1a pack-window build, Oct 31, 2026).
 * Pack-window form, not an instrument: the ten questions arrive as
 * props from sampleFor(cert, 10) — the first ten of the track's
 * fixed fifteen, in pack order. Pick an answer and the key opens:
 * the explanation, and the code section behind it. No account, no
 * email to play. Counts only: questions answered, never a grade,
 * never a readiness claim. The last five of the pack are never
 * passed to this component, so they cannot leak through it.
 *
 * THE QUIZ FORM (Doors, Not Scrolls conform, Nov 12, 2026):
 * the window's listed ten are retired into a door and a
 * one-at-a-time run — pick an answer and the key opens on
 * that question, exactly as it did in the list, then move
 * on. The set carries no section structure (its question
 * shape has no domain), so the close reports the whole, in
 * this face's own terms: counts only — questions answered,
 * never a grade. The closing line below is the window's
 * standing last word, unamended.
 */

export interface Quick10Question {
  stem: string;
  options: readonly string[];
  answerIndex: number;
  explanation: string;
  citation: string | null;
}

export default function Quick10Runner({
  questions,
  sampleTotal,
}: {
  questions: Quick10Question[];
  sampleTotal: number;
}) {
  const [picked, setPicked] = useState<(number | null)[]>(() =>
    questions.map(() => null),
  );
  const [phase, setPhase] = useState<"door" | "run" | "end">("door");
  const [idx, setIdx] = useState(0);
  const answered = picked.filter((p) => p !== null).length;
  const total = questions.length;
  const last = idx === total - 1;
  const q = questions[idx];
  const pick = picked[idx];
  const done = pick !== null;

  if (phase === "door") {
    return (
      <div className="card">
        <span className="status">Quick 10 · The pack window</span>
        <p style={{ marginTop: 8, maxWidth: 680 }}>
          Ten questions from the pack, one at a time. Pick an answer and the
          key opens — the explanation, and the code section behind it. No
          account, no email to play.
        </p>
        <p style={{ marginTop: 14 }}>
          <button type="button" className="btn" onClick={() => setPhase("run")}>
            Open the window
          </button>{" "}
          <span>{total} questions · one at a time</span>
        </p>
      </div>
    );
  }

  if (phase === "end") {
    return (
      <div>
        <p role="status" style={{ fontWeight: 700 }}>
          {answered} of {total} answered.
        </p>
        <p role="status" style={{ fontWeight: 700 }}>
          That&rsquo;s the window. The full {sampleTotal}-question sample — and the
          bank behind it — opens with the Station.
        </p>
        <p style={{ marginTop: 14 }}>
          <button
            type="button"
            className="btn alt"
            onClick={() => {
              setIdx(0);
              setPhase("run");
            }}
          >
            Look back over the ten
          </button>
        </p>
      </div>
    );
  }

  return (
    <div>
      <p role="status" style={{ fontWeight: 700 }}>
        Question {idx + 1} of {total} · {answered} of {total} answered.
      </p>
      <div
        role="progressbar"
        aria-label="Questions answered"
        aria-valuenow={answered}
        aria-valuemin={0}
        aria-valuemax={total}
        style={{ marginTop: 10, display: "flex", gap: 4 }}
      >
        {questions.map((seg, i) => (
          <span
            key={i}
            style={{
              height: 6,
              flex: 1,
              borderRadius: 3,
              background:
                picked[i] !== null
                  ? "var(--ember, #c8501e)"
                  : i === idx
                    ? "var(--slate, #68707a)"
                    : "var(--line)",
            }}
          />
        ))}
      </div>
      <div style={{ margin: "24px 0" }}>
        <p style={{ margin: "0 0 8px" }}>
          <b>
            Question {idx + 1} of {total}.
          </b>{" "}
          {q.stem}
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {q.options.map((o, oi) => (
            <button
              key={oi}
              type="button"
              disabled={done}
              onClick={() =>
                setPicked((prev) =>
                  prev.map((p, i) => (i === idx ? oi : p)),
                )
              }
              style={{
                textAlign: "left",
                padding: "10px 12px",
                cursor: done ? "default" : "pointer",
                fontWeight:
                  done && oi === q.answerIndex ? 700 : undefined,
              }}
            >
              {o}
              {done && oi === q.answerIndex ? " ✓" : ""}
            </button>
          ))}
        </div>
        {done && (
          <div role="status" style={{ marginTop: 8 }}>
            <p style={{ margin: "0 0 4px" }}>
              <b>Answer: {q.options[q.answerIndex]}.</b> {q.explanation}
            </p>
            <p style={{ margin: 0 }}>{q.citation}</p>
          </div>
        )}
      </div>
      <p style={{ marginTop: 18 }}>
        <button
          type="button"
          className="btn alt"
          onClick={() => setIdx((i) => Math.max(0, i - 1))}
          disabled={idx === 0}
        >
          ← Back
        </button>{" "}
        {last ? (
          <button
            type="button"
            className="btn"
            onClick={() => setPhase("end")}
          >
            Close the window
          </button>
        ) : (
          <button
            type="button"
            className="btn"
            onClick={() => setIdx((i) => Math.min(total - 1, i + 1))}
          >
            Next question →
          </button>
        )}
      </p>
    </div>
  );
}
