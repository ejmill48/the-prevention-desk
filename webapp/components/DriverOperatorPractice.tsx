"use client";

import Link from "next/link";
import type { DriverOperatorGradeResult, PublicQuestion } from "@/lib/types";
import QuizFlow, {
  QuizReviewDoor,
  QuizReviewRoom,
  QuizSectionRead,
  QuizStrengthsRoom,
  heldSections,
  rankMissed,
} from "@/components/QuizFlow";
import { whyLineOf } from "@/components/ReviewCarousel";

/**
 * Driver/Operator practice runner (D/O Served-Draw Cure, Nov 1,
 * 2026) — the desk face's run component for the loaded written bank,
 * in the HazMat practice runner's shape. The page serves the drawn
 * set in PublicQuestion shape (no keys cross); answers are graded on
 * the server (POST /api/grade, mode "driver-operator") and the review
 * comes back with the grade — keys exist only in the post-attempt
 * review, never in this component's props.
 *
 * THE QUIZ FORM (Doors, Not Scrolls conform, Nov 12, 2026 —
 * CD's Pattern Instrument Part II + Division's content
 * standard as conformed): the answering wall is retired into
 * the shared QuizFlow — a door, one question at a time, and
 * the end summary in the standard's five blocks: the
 * headline read (a practice set's plain score — no bands, no
 * mirror sentence; those are the pre-test's own) · Strengths
 * · What to review as per-topic doors to the desk's learn
 * room · the section read behind its expansion · the worked
 * review behind its own door, the exits after it. No
 * coverage line: this face carries the bank's question total,
 * not its section count. Grading, payload, and the review
 * are byte-identical.
 */
export default function DriverOperatorPractice(props: {
  questions: PublicQuestion[];
  bankTotal: number;
}) {
  const { questions, bankTotal } = props;

  async function grade(answers: Record<string, number>): Promise<DriverOperatorGradeResult> {
    const res = await fetch("/api/grade", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "driver-operator",
        answers: questions.map((q) => ({
          questionId: q.id,
          chosen: answers[q.id] ?? null,
        })),
      }),
    });
    if (!res.ok) throw new Error("Grading didn't go through. Your answers are still here — try submitting again.");
    return (await res.json()) as DriverOperatorGradeResult;
  }

  return (
    <QuizFlow<DriverOperatorGradeResult>
      status="Driver/Operator · Practice"
      doorLine={
        <>
          A {questions.length}-question draw from the desk&apos;s{" "}
          {bankTotal}-question bank. Nothing is graded until you submit, and
          the whole set is graded on the server when you do.
        </>
      }
      questions={questions}
      startLabel="Start the set"
      submitLabel="Submit for grading"
      grade={grade}
      renderDone={(result) => {
        const byId = new Map(questions.map((q) => [q.id, q]));
        const missed = rankMissed(result.domains);
        const leanIn = missed[0] ?? null;
        return (
          <div>
            <div className="card" style={{ marginTop: 16 }}>
              <span className="status">Driver/Operator · Practice result</span>
              <h3 style={{ marginTop: 8 }}>
                You scored {result.correct} of {result.total} — {result.pct}%
              </h3>
            </div>

            <QuizStrengthsRoom
              held={heldSections(result.domains)}
              label="Sections that held in this draw"
            />
            <QuizReviewRoom
              missed={missed}
              grain="in this draw"
              cleanLine="No misses in this set — every section you touched held."
              framing={
                leanIn ? (
                  <>
                    <b>Lean in first:</b> {leanIn.domain} — {leanIn.correct} of{" "}
                    {leanIn.total} in this draw. That is where the ground is softest,
                    and where the material on this desk starts paying back first.
                  </>
                ) : null
              }
              doorFor={() => "/cert/driver-operator#learn"}
            />
            <QuizSectionRead domains={result.domains} />
            <QuizReviewDoor
              items={result.review}
              isMissed={(item) => !item.correct}
              renderCard={(item, i) => {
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
                          {item.chosen === oi ? " — your pick" : ""}
                        </li>
                      ))}
                    </ul>
                    {item.chosen === null && <p style={{ marginTop: 8 }}>You left this one unanswered.</p>}
                    <p style={{ marginTop: 8 }}>{whyLineOf(item.explanation)}</p>
                  </article>
                );
              }}
              renderSource={(item) => (
                <>
                  <p>{item.explanation}</p>
                  {item.citation && (
                    <p className="cite" style={{ marginTop: 6 }}>
                      Reference: {item.citation}
                    </p>
                  )}
                </>
              )}
            />
            <p style={{ marginTop: 18 }}>
              <a className="btn" href="/cert/driver-operator/practice">
                Draw a new set
              </a>{" "}
              <Link className="btn alt" href="/cert/driver-operator">
                Back to the desk
              </Link>
            </p>
          </div>
        );
      }}
    />
  );
}
