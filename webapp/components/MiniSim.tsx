"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import type { GradeResult, PublicQuestion } from "@/lib/types";
import { ReviewDoors, whyLineOf } from "@/components/ReviewCarousel";

/**
 * The Timed Run taste (TASTE F-1 / SALES-01): 10 of the Sim's 50 FI-II
 * questions under Sim timing (24 minutes — the Sim's own 2.4 min/question
 * pace), graded on the server against the taste subset only, with the
 * scaled-75 readout. One sitting, no saved run: a taste is a rep, not a
 * record — the full Sim's resume/deadline machinery stays PLUS-only.
 * Answers are single-pick (the taste subset's items are single-answer;
 * the server grader enforces each item's own type regardless).
 *
 * THE RESULTS FORM (CD's Review Carousel addendum, Nov 12, 2026):
 * the result face is the summary head (the Tool Roll read + the
 * domain bars) + the review in the carousel species — the misses
 * paged one per card behind their door, the whole run paged the
 * same way behind its own door; each card carries one line of
 * why (a faithful extraction of the item's explanation) and the
 * source check — the full explanation byte-whole + its citation
 * — rides the card's own expander, never the card face.
 */
export default function MiniSim({ questions }: { questions: PublicQuestion[] }) {
  const [started, setStarted] = useState(false);
  const [idx, setIdx] = useState(0);
  const [picks, setPicks] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(24 * 60);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<GradeResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const submittedRef = useRef(false);

  async function submit() {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    try {
      const answers = questions.map((q) => ({
        questionId: q.id,
        chosen: picks[q.id] ?? null,
      }));
      const res = await fetch("/api/grade", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ cert: "fi2", mode: "simtaste", answers }),
      });
      const data = (await res.json().catch(() => ({}))) as GradeResult & { error?: string };
      if (!res.ok) {
        setError(data.error ?? "The taste couldn't be graded — try again.");
        submittedRef.current = false;
      } else {
        setResult(data);
      }
    } catch {
      setError("The taste couldn't be graded — try again.");
      submittedRef.current = false;
    } finally {
      setSubmitting(false);
    }
  }

  useEffect(() => {
    if (!started || result) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(t);
          void submit();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, result]);

  if (result) {
    const byId = new Map(questions.map((q) => [q.id, q]));
    return (
      <div>
        <div className="card" style={{ marginTop: 16 }}>
          <span className="status">SIM TASTE — RESULT</span>
          <h3 style={{ marginTop: 8 }}>
            Tool Roll — scaled score: <b>{result.scaledScore}</b> —{" "}
            {result.passed
              ? "at or above the scaled-75 pass line."
              : "below the scaled-75 pass line. The domain bars show where the points are."}
          </h3>
          <p>
            {result.correct} of {result.total} on the taste. This was{" "}
            <b>10 of the Sim&apos;s 50</b> — a taste of the instrument, at the Sim&apos;s own pace.
            The full 50-question Sim, with its saved runs and hard deadline, is PLUS.
          </p>
          <div className="domain-bars">
            {result.domains.map((d) => (
              <div key={d.domain} className="domain-row">
                <span className="domain-name">{d.domain}</span>
                <span className="domain-track">
                  <span className="domain-fill" style={{ width: `${d.pct}%` }} />
                </span>
                <span className="domain-pct">
                  {d.correct}/{d.total} · {d.pct}%
                </span>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 14 }}>
            <Link className="btn" href="/products">
              See PLUS — the full Timed Run
            </Link>{" "}
            <Link className="btn alt" href="/practice/fi2">
              Or keep it free: the FI-II sample
            </Link>
          </p>
        </div>
        <h4 className="review-h">Review</h4>
        <ReviewDoors
          items={result.review}
          isMissed={(r) => !r.correct}
          renderCard={(r, i) => {
            const q = byId.get(r.questionId);
            if (!q) return null;
            return (
              <div key={r.questionId} className={r.correct ? "rev right" : "rev wrong"}>
                <p className="rev-stem">
                  {i + 1}. {q.stem}
                </p>
                <p className="rev-answer">
                  {r.correct
                    ? `✓ Correct — ${q.options[r.correctIndex]}`
                    : `✗ You picked ${r.chosen !== null && r.chosen !== undefined ? q.options[r.chosen] : "(no answer)"} · Correct: ${q.options[r.correctIndex]}`}
                </p>
                <p className="rev-why">{whyLineOf(r.explanation)}</p>
              </div>
            );
          }}
          renderSource={(r) => (
            <>
              <p className="rev-why">{r.explanation}</p>
              {r.citation && <p className="cite">Reference: {r.citation}</p>}
            </>
          )}
        />
      </div>
    );
  }

  if (!started) {
    return (
      <div className="card" style={{ marginTop: 16 }}>
        <span className="status">FREE FOR MEMBERS</span>
        <h3 style={{ marginTop: 8 }}>10 of the Sim&apos;s 50 — at the Sim&apos;s pace</h3>
        <p>
          Ten FI-II questions drawn from the Timed Run&apos;s own timed bank, 24 minutes on the
          clock (the Sim&apos;s 2.4 minutes per question), graded on the server to a scaled
          score with 75 as the pass line. One sitting — when the clock runs out, the taste
          submits itself. Labeled for what it is: a taste, not the Sim.
        </p>
        <button type="button" className="btn" onClick={() => setStarted(true)}>
          Start the taste — 24:00 on the clock
        </button>
        {error && <p className="cite">{error}</p>}
      </div>
    );
  }

  const q = questions[idx];
  const mm = Math.floor(secondsLeft / 60);
  const ss = String(secondsLeft % 60).padStart(2, "0");
  return (
    <div style={{ marginTop: 16 }}>
      <p className="qotd-domain">
        Question {idx + 1} of {questions.length} · {q.domain} · ⏱ {mm}:{ss}
      </p>
      <p style={{ fontSize: "1.1rem", marginTop: 10 }}>{q.stem}</p>
      <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
        {q.options.map((opt, i) => (
          <button
            key={i}
            type="button"
            className={picks[q.id] === i ? "btn" : "btn alt"}
            style={{ textAlign: "left" }}
            onClick={() => setPicks((p) => ({ ...p, [q.id]: i }))}
          >
            {String.fromCharCode(65 + i)}. {opt}
          </button>
        ))}
      </div>
      <p style={{ marginTop: 16 }}>
        {idx > 0 && (
          <button type="button" className="btn alt" onClick={() => setIdx(idx - 1)}>
            ← Back
          </button>
        )}{" "}
        {idx < questions.length - 1 ? (
          <button type="button" className="btn" onClick={() => setIdx(idx + 1)}>
            Next →
          </button>
        ) : (
          <button type="button" className="btn" disabled={submitting} onClick={() => void submit()}>
            {submitting ? "Grading…" : "Submit the taste"}
          </button>
        )}
      </p>
      {error && <p className="cite">{error}</p>}
    </div>
  );
}
