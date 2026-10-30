"use client";

import { useState } from "react";
import Link from "next/link";
import type { HazmatDesk, HazmatGradeResult, PublicQuestion } from "@/lib/types";

/**
 * HazMat practice runner (Q-4 corpus load, Oct 29, 2026) — the desk
 * faces' run component for the loaded HazMat banks. The page serves
 * the drawn set in PublicQuestion shape (no keys cross); answers are
 * graded on the server (POST /api/grade, mode "hazmat") and the
 * review comes back with the grade — keys exist only in the
 * post-attempt review, never in this component's props.
 */
export default function HazmatPractice(props: {
  desk: HazmatDesk;
  deskShort: string;
  questions: PublicQuestion[];
  bankTotal: number;
}) {
  const { desk, deskShort, questions, bankTotal } = props;
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [phase, setPhase] = useState<"answering" | "submitting" | "done">("answering");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<HazmatGradeResult | null>(null);

  const answered = Object.keys(answers).length;

  async function submit() {
    setPhase("submitting");
    setError(null);
    try {
      const res = await fetch("/api/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "hazmat",
          desk,
          answers: questions.map((q) => ({
            questionId: q.id,
            chosen: answers[q.id] ?? null,
          })),
        }),
      });
      if (!res.ok) throw new Error(`Grading failed (${res.status})`);
      const data = (await res.json()) as HazmatGradeResult;
      setResult(data);
      setPhase("done");
    } catch {
      setError("Grading didn't go through. Your answers are still here — try submitting again.");
      setPhase("answering");
    }
  }

  if (phase === "done" && result) {
    const byId = new Map(questions.map((q) => [q.id, q]));
    return (
      <div>
        <div className="card" style={{ marginTop: 16 }}>
          <span className="status">{deskShort} · Practice result</span>
          <h3 style={{ marginTop: 8 }}>
            You scored {result.correct} of {result.total} — {result.pct}%
          </h3>
          <ul style={{ margin: "10px 0 0", paddingLeft: 18 }}>
            {result.domains.map((d) => (
              <li key={d.domain}>
                {d.domain} — {d.correct}/{d.total} ({d.pct}%)
              </li>
            ))}
          </ul>
          <p style={{ marginTop: 14 }}>
            <a className="btn" href={`/cert/${desk}/practice`}>
              Draw a new set
            </a>{" "}
            <Link className="btn alt" href={`/cert/${desk}`}>
              Back to the desk
            </Link>
          </p>
        </div>

        <h3 style={{ marginTop: 26 }}>The review — every answer, worked</h3>
        {result.review.map((item, i) => {
          const q = byId.get(item.questionId);
          if (!q) return null;
          return (
            <article className="card" key={item.questionId} style={{ marginTop: 14 }}>
              <span className="status">
                {item.correct ? "✓ Correct" : "✗ Not this time"} · {q.domain}
              </span>
              <p style={{ marginTop: 8 }}>
                <b>
                  {i + 1}. {q.stem}
                </b>
              </p>
              <ul style={{ margin: "8px 0 0", paddingLeft: 18 }}>
                {q.options.map((opt, oi) => (
                  <li key={oi}>
                    {opt}
                    {oi === item.correctIndex ? " ✓" : ""}
                    {item.chosen === oi && oi !== item.correctIndex ? " — your pick" : ""}
                    {item.chosen === oi && oi === item.correctIndex ? " — your pick" : ""}
                  </li>
                ))}
              </ul>
              {item.chosen === null && <p style={{ marginTop: 8 }}>You left this one unanswered.</p>}
              <p style={{ marginTop: 8 }}>{item.explanation}</p>
              {item.citation && (
                <p className="cite" style={{ marginTop: 6 }}>
                  Reference: {item.citation}
                </p>
              )}
            </article>
          );
        })}
        <p style={{ marginTop: 18 }}>
          <a className="btn" href={`/cert/${desk}/practice`}>
            Draw a new set
          </a>
        </p>
      </div>
    );
  }

  return (
    <div>
      <p className="lede" style={{ maxWidth: 680 }}>
        A {questions.length}-question draw from the desk&apos;s {bankTotal}-question bank.
        Answer at your own pace — nothing is graded until you submit, and the whole set is
        graded on the server when you do.
      </p>
      {questions.map((q, i) => (
        <fieldset className="card" key={q.id} style={{ marginTop: 14 }}>
          <legend className="status" style={{ padding: "0 6px" }}>
            {q.domain}
          </legend>
          <p style={{ marginTop: 6 }}>
            <b>
              {i + 1}. {q.stem}
            </b>
          </p>
          {q.options.map((opt, oi) => (
            <label key={oi} style={{ display: "block", marginTop: 8, cursor: "pointer" }}>
              <input
                type="radio"
                name={q.id}
                value={oi}
                checked={answers[q.id] === oi}
                onChange={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
              />{" "}
              {opt}
            </label>
          ))}
        </fieldset>
      ))}
      {error && (
        <p role="alert" style={{ marginTop: 14 }}>
          {error}
        </p>
      )}
      <p style={{ marginTop: 18 }}>
        <button
          type="button"
          className="btn"
          onClick={submit}
          disabled={phase === "submitting"}
        >
          {phase === "submitting" ? "Grading…" : "Submit for grading"}
        </button>{" "}
        <span>
          {answered} of {questions.length} answered — unanswered questions grade as missed,
          so answer what you can.
        </span>
      </p>
    </div>
  );
}
