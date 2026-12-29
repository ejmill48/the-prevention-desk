"use client";

import type { ClassC1PretestGradeResult, PublicQuestion } from "@/lib/types";
import QuizFlow, {
  QuizReviewDoor,
  QuizReviewRoom,
  QuizSectionRead,
  QuizStrengthsRoom,
  heldSections,
  rankMissed,
} from "@/components/QuizFlow";
import { whyLineOf } from "@/components/ReviewCarousel";
import { displayPermutation, remapOptionLetters } from "@/lib/option-permutation";

/**
 * ClassC1Pretest — STEP 2's runner (Lesson Flow Template §8,
 * rule F-8; built Nov 9, 2026). The page serves the drawn set
 * in PublicQuestion shape (no keys cross); answers are graded
 * on the server (POST /api/grade, mode "class-c1-pretest")
 * and the review comes back with the grade — keys exist only
 * in the post-attempt review, never in this component's
 * props. The HazmatPractice runner is the form's precedent.
 *
 * The instrument's own terms, printed on its face: a
 * baseline, taken cold — formative and unscored for standing,
 * a mirror, not a gate. The draw is the class's own (15 of
 * the ff1 bank's Area 2 + Area 13 population of 21, the Free
 * Sample Pack exhibit excluded at draw time), reproducible
 * from lib/questions.ts — the same 15 for every member until
 * a deliberate re-draw re-pins its seed.
 *
 * THE QUIZ FORM (Doors, Not Scrolls conform, Nov 12, 2026 —
 * CD's Pattern Instrument Part II + Division's content
 * standard as conformed): the answering wall is retired into
 * the shared QuizFlow — a door (the draw's facts behind the
 * "How the draw works" expander), one question at a time,
 * and the end summary in the standard's five blocks: the
 * headline read with the mirror sentence (a pre-test's own)
 * · Strengths · What to review as per-topic doors to the
 * class room that teaches Areas 2 and 13 · the section read
 * behind its expansion · the worked review behind its own
 * door. No coverage line: the draw's universe is the class's
 * own population (Areas 2 + 13), not the bank's thirteen.
 * Grading, payload, and the review are byte-identical.
 */
export default function ClassC1Pretest(props: {
  questions: PublicQuestion[];
  population: number;
}) {
  const { questions, population } = props;

  async function grade(answers: Record<string, number>): Promise<ClassC1PretestGradeResult> {
    const res = await fetch("/api/grade", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "class-c1-pretest",
        answers: questions.map((q) => ({
          questionId: q.id,
          chosen: answers[q.id] ?? null,
        })),
      }),
    });
    if (!res.ok) throw new Error("Grading didn't go through. Your answers are still here — try submitting again.");
    return (await res.json()) as ClassC1PretestGradeResult;
  }

  return (
    <QuizFlow<ClassC1PretestGradeResult>
      status="Class C-1 · Pre-test baseline"
      doorLine={
        <>
          Fifteen questions from this class&apos;s bank shelves — Areas 2 and
          13 — taken cold, before the teaching: the point is the starting
          point.
        </>
      }
      doorHow={
        <>
          Drawn from {population} questions in the population — the Free Sample
          Pack&apos;s printed exhibit is excluded from the draw, and the same
          fifteen stand for every member until a re-draw re-pins the seed.
        </>
      }
      questions={questions}
      startLabel="Begin"
      submitLabel="Grade my pre-test"
      grade={grade}
      renderDone={(result) => {
        const byId = new Map(questions.map((q) => [q.id, q]));
        const missed = rankMissed(result.domains);
        const leanIn = missed[0] ?? null;
        return (
          <div>
            <div className="card" style={{ marginTop: 16 }}>
              <span className="status">Class C-1 · Pre-test baseline</span>
              <h3 style={{ marginTop: 8 }}>
                Your starting point: {result.correct} of {result.total} — {result.pct}%
              </h3>
              <p style={{ marginTop: 8, maxWidth: 680 }}>
                A mirror, not a gate: this baseline is read against the teaching that
                follows, and the closing timed exam at Step 9 is where the same shelves
                are proven. Nothing here counts for standing.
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
                    {leanIn.total} in this draw. That is where the ground is softest,
                    and where the teaching that follows starts paying back first.
                  </>
                ) : null
              }
              doorFor={() => "/bureau/training-officer/class-c-1"}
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
                      {displayPermutation(`quiz-flow:${q.id}`, q.options.length).map((oi) => (
                        <li key={oi}>
                          {q.options[oi]}
                          {oi === item.correctIndex ? " ✓" : ""}
                          {item.chosen === oi ? " — your pick" : ""}
                        </li>
                      ))}
                    </ul>
                    {item.chosen === null && <p style={{ marginTop: 8 }}>You left this one unanswered.</p>}
                    <p style={{ marginTop: 8 }}>
                      {whyLineOf(
                        remapOptionLetters(
                          item.explanation,
                          displayPermutation(`quiz-flow:${q.id}`, q.options.length),
                        ),
                      )}
                    </p>
                  </article>
                );
              }}
              renderSource={(item) => (
                <>
                  <p>
                    {remapOptionLetters(
                      item.explanation,
                      displayPermutation(
                        `quiz-flow:${item.questionId}`,
                        byId.get(item.questionId)?.options.length ?? 4,
                      ),
                    )}
                  </p>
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
