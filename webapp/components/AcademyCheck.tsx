"use client";

import type { AcademyGradeResult, PublicQuestion } from "@/lib/types";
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
 * AcademyCheck — the check room's runner for an Academy
 * module (Academy Seating Machinery build, Nov 12, 2026; the
 * design of record §4.2, room 4 — PackagePractice's form, on
 * the bank payload).
 *
 * The page serves the module's roster in PublicQuestion shape
 * — ids, stems, options; no keys cross. Answers grade on the
 * server (POST /api/grade, mode "academy") against the roster
 * fence, and the review comes back with the grade: the bank's
 * own explanations and citations, post-attempt only (the
 * exam-sets rule).
 *
 * SUBMITTING IS THE MODULE'S EXIT (D1): a completed run
 * records the module's completion on the member's Academy
 * record — any completed run records; the band reads the
 * score, it does not gate the record. The grade response
 * carries `recorded` for what the write did, and this face
 * prints "recorded" only on a true return (the completeness
 * rider's honesty rule): a run whose record write failed says
 * so, in words, with the remedy — submit again.
 *
 * THE QUIZ FORM (Doors, Not Scrolls conform, Nov 12, 2026 —
 * CD's Pattern Instrument Part II + Division's content
 * standard as conformed): the answering wall is retired into
 * the shared QuizFlow — a door, one question at a time, and
 * the end summary in the standard's five blocks. This is a
 * course check, not a pre-test: its headline read prints the
 * score against its band with its real stake (the recorded
 * exit), and the pre-test's bands of record and mirror
 * sentence do not travel here. What-to-review doors point at
 * the lesson on this same face (#lesson — the lesson above
 * is where each family is taught, as this face's own lean-in
 * copy has always said). Grading, payload, the recorded-write
 * honesty rule, and the review are byte-identical; "Work the
 * check again" rides the flow's rework (answers kept, back
 * to the first question) and stands after the review door.
 */
type AcademyGradeResponse = AcademyGradeResult & { recorded: boolean };

export default function AcademyCheck(props: {
  moduleId: string;
  moduleNumber: number;
  questions: PublicQuestion[];
}) {
  const { moduleId, moduleNumber, questions } = props;

  async function grade(answers: Record<string, number>): Promise<AcademyGradeResponse> {
    const res = await fetch("/api/grade", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "academy",
        moduleId,
        answers: questions.map((q) => ({
          questionId: q.id,
          chosen: answers[q.id] ?? null,
        })),
      }),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      throw new Error(
        data?.error ?? "Grading didn't go through. Your answers are still here — try submitting again.",
      );
    }
    return (await res.json()) as AcademyGradeResponse;
  }

  return (
    <QuizFlow<AcademyGradeResponse>
      status={`Module T-${moduleNumber} check`}
      doorLine={
        <>
          The module&apos;s check, drawn from the desk&apos;s question bank
          in the module&apos;s own order. Submitting is this module&apos;s
          exit — a completed run records Module T-{moduleNumber} complete
          on your Academy record, whatever the score; the band reads the
          run, it does not gate the record.
        </>
      }
      questions={questions}
      legendFor={(_q, i, total) => `Question ${i + 1} of ${total}`}
      startLabel="Start the check"
      submitLabel="Submit — grade and record"
      grade={grade}
      renderDone={(result, rework) => {
        const byId = new Map(questions.map((q) => [q.id, q]));
        const missed = rankMissed(result.domains);
        const leanIn = missed[0] ?? null;
        return (
          <div>
            <div className="card" style={{ marginTop: 16 }}>
              <span className="status">Module T-{moduleNumber} check · Graded</span>
              <h3 style={{ marginTop: 8 }}>
                Your run: {result.correct} of {result.total} — {result.pct}% · {result.band}
              </h3>
              {result.recorded ? (
                <p style={{ marginTop: 8, maxWidth: 680 }}>
                  <b>Recorded.</b> Module T-{moduleNumber} stands complete on your Academy
                  record with this run — score {result.pct}%, band {result.band}. Working
                  the check again updates the module&apos;s recorded outcome.
                </p>
              ) : (
                <p role="alert" style={{ marginTop: 8, maxWidth: 680 }}>
                  <b>Your grade stands — but this run did not record.</b> The completion
                  write did not land, so Module T-{moduleNumber} is not complete on your
                  Academy record yet. Submit the check again to record it.
                </p>
              )}
            </div>

            <QuizStrengthsRoom
              held={heldSections(result.domains)}
              label="Families that held in this run"
            />
            <QuizReviewRoom
              missed={missed}
              grain="in this run"
              cleanLine="No misses in this run — every family you touched held."
              framing={
                leanIn ? (
                  <>
                    <b>Lean in first:</b> {leanIn.domain} — {leanIn.correct} of{" "}
                    {leanIn.total} in this run. The lesson above is where that family is
                    taught.
                  </>
                ) : null
              }
              doorFor={() => "#lesson"}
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
                      {item.correct ? "✓ Correct" : "✗ Not this time"}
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
              <button type="button" className="btn" onClick={rework}>
                Work the check again
              </button>
            </p>
          </div>
        );
      }}
    />
  );
}
