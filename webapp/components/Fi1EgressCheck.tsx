"use client";

import type { Fi1EgressCheckGradeResult, PublicQuestion } from "@/lib/types";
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
 * Fi1EgressCheck — the "Measuring the Means of Egress"
 * lesson's closing check (Division's FI-I lesson spec §3,
 * built Nov 14, 2026). The ClassC1Pretest runner is its form
 * of record: the page serves the drawn set in PublicQuestion
 * shape (no keys cross); answers are graded on the server
 * (POST /api/grade, mode "fi1-egress-check") and the review
 * comes back with the grade — keys exist only in the
 * post-attempt review, never in this component's props.
 *
 * The instrument's own terms, printed on its face: the check
 * draws on the bank's egress cluster — the 17 means-of-egress
 * items of the FI-I bank's General Provisions domain — because
 * the lesson teaches what the bank examines, and says so. The
 * draw is 10 of the 17, reproducible from lib/questions.ts —
 * the same 10 for every member until a deliberate re-draw
 * re-pins its seed. Formative: a closing read on the lesson,
 * unscored for standing.
 */
export default function Fi1EgressCheck(props: {
  questions: PublicQuestion[];
  population: number;
}) {
  const { questions, population } = props;

  async function grade(answers: Record<string, number>): Promise<Fi1EgressCheckGradeResult> {
    const res = await fetch("/api/grade", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "fi1-egress-check",
        answers: questions.map((q) => ({
          questionId: q.id,
          chosen: answers[q.id] ?? null,
        })),
      }),
    });
    if (!res.ok) throw new Error("Grading didn't go through. Your answers are still here — try submitting again.");
    return (await res.json()) as Fi1EgressCheckGradeResult;
  }

  return (
    <QuizFlow<Fi1EgressCheckGradeResult>
      status="Measuring the Means of Egress · The check"
      doorLine={
        <>
          Ten questions from the bank&apos;s own egress cluster — the
          means-of-egress items this lesson teaches against, drawn from the
          same bank Exam 66 draws on.
        </>
      }
      doorHow={
        <>
          Drawn from {population} questions in the cluster — the FI-I
          bank&apos;s means-of-egress items in the General Provisions for
          Fire Safety domain — and the same ten stand for every member
          until a re-draw re-pins the seed. The lesson teaches what the
          bank examines; this is the bank, examining it back.
        </>
      }
      questions={questions}
      startLabel="Begin"
      submitLabel="Grade my check"
      grade={grade}
      renderDone={(result) => {
        const byId = new Map(questions.map((q) => [q.id, q]));
        const missed = rankMissed(result.domains);
        const leanIn = missed[0] ?? null;
        return (
          <div>
            <div className="card" style={{ marginTop: 16 }}>
              <span className="status">Measuring the Means of Egress · The check</span>
              <h3 style={{ marginTop: 8 }}>
                Your read: {result.correct} of {result.total} — {result.pct}%
              </h3>
              <p style={{ marginTop: 8, maxWidth: 680 }}>
                A closing read, not a gate: the misses below name the part of
                the egress walk to re-run — the widths, the distances, or the
                maintained half — and the lesson above is where each one is
                taught. Nothing here counts for standing.
              </p>
            </div>

            <QuizStrengthsRoom
              held={heldSections(result.domains)}
              label="Sections that held in this draw"
            />
            <QuizReviewRoom
              missed={missed}
              grain="in this draw"
              cleanLine="No misses in this draw — every section you touched held."
              framing={
                leanIn ? (
                  <>
                    <b>Lean in first:</b> {leanIn.domain} — {leanIn.correct} of{" "}
                    {leanIn.total} in this draw. That is where the ground is
                    softest, and where the lesson&apos;s tape work pays back
                    first.
                  </>
                ) : null
              }
              doorFor={() => "/cert/fi1/means-of-egress"}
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
          </div>
        );
      }}
    />
  );
}
