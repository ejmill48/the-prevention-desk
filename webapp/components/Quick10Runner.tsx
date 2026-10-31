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
 */

export interface Quick10Question {
  stem: string;
  options: readonly string[];
  answerIndex: number;
  explanation: string;
  citation: string;
}

export default function Quick10Runner({
  questions,
}: {
  questions: Quick10Question[];
}) {
  const [picked, setPicked] = useState<(number | null)[]>(() =>
    questions.map(() => null),
  );
  const answered = picked.filter((p) => p !== null).length;

  return (
    <div>
      <p role="status" style={{ fontWeight: 700 }}>
        {answered} of {questions.length} answered.
      </p>
      {questions.map((q, qi) => {
        const pick = picked[qi];
        const done = pick !== null;
        return (
          <div key={qi} style={{ margin: "24px 0" }}>
            <p style={{ margin: "0 0 8px" }}>
              <b>
                Question {qi + 1} of {questions.length}.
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
                      prev.map((p, i) => (i === qi ? oi : p)),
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
        );
      })}
      {answered === questions.length && (
        <p role="status" style={{ fontWeight: 700 }}>
          That&rsquo;s the window. The full 15-question sample — and the
          bank behind it — opens with the Station.
        </p>
      )}
    </div>
  );
}
