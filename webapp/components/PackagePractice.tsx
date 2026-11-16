"use client";

import type { PackageGradeResult } from "@/lib/types";
import type { PackagePublicQuestion } from "@/lib/package-types";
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
 * PackagePractice — Part 4 of a Training Library package, in
 * the estate's runner form (Package Machinery — Form 1 build,
 * Nov 11, 2026; the PreTest runner's shape, on the package
 * payload). The page serves the package's fifteen in
 * PackagePublicQuestion shape — no keys cross — answers grade
 * on the server (POST /api/grade, mode "package") and the
 * review comes back with the grade: keys exist only in the
 * post-attempt review, never in this component's props.
 *
 * The review teaches from the package's own stock: each
 * item's worked note is the package's keyed definition (or
 * its flashcard) for the item's proposition, and the citation
 * is Part 5's scoped line — the package's ERG fence rides the
 * grade seam too, so no bank explanation (and no lookup
 * output inside one) ever prints on a package face.
 *
 * THE QUIZ FORM (Doors, Not Scrolls conform, Nov 12, 2026 —
 * CD's Pattern Instrument Part II + Division's content
 * standard as conformed): the answering wall is retired into
 * the shared QuizFlow — a door, one question at a time, and
 * the end summary in the standard's five blocks. The package
 * shape carries no per-item section, so the answering legend
 * is the count (the standing form) and the summary's sections
 * are the grade's own family rows. What-to-review doors point
 * at the lesson on this same face (#lesson — Parts 1–3 above
 * are where each family is taught, as this face's own lean-in
 * copy has always said). Grading, payload, and the review
 * are byte-identical.
 */
export default function PackagePractice(props: {
  packageId: string;
  questions: PackagePublicQuestion[];
}) {
  const { packageId, questions } = props;

  async function grade(answers: Record<string, number>): Promise<PackageGradeResult> {
    const res = await fetch("/api/grade", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "package",
        packageId,
        answers: questions.map((q) => ({
          questionId: q.id,
          chosen: answers[q.id] ?? null,
        })),
      }),
    });
    if (!res.ok) throw new Error("Grading didn't go through. Your answers are still here — try submitting again.");
    return (await res.json()) as PackageGradeResult;
  }

  return (
    <QuizFlow<PackageGradeResult>
      status="Package practice · Part 4"
      doorLine={
        <>
          The package&apos;s fifteen, in the package&apos;s own order — the
          drill the accounting in Part 5 keeps the books for. Nothing is
          graded until you submit: no key crosses before the attempt.
        </>
      }
      questions={questions}
      legendFor={(_q, i, total) => `Question ${i + 1} of ${total}`}
      startLabel="Start the drill"
      submitLabel="Submit for grading"
      grade={grade}
      renderDone={(result) => {
        const byId = new Map(questions.map((q) => [q.id, q]));
        const missed = rankMissed(result.domains);
        const leanIn = missed[0] ?? null;
        return (
          <div>
            <div className="card" style={{ marginTop: 16 }}>
              <span className="status">Package practice · Worked</span>
              <h3 style={{ marginTop: 8 }}>
                Your run: {result.correct} of {result.total} — {result.pct}%
              </h3>
              <p style={{ marginTop: 8, maxWidth: 680 }}>
                Formative lesson work: graded against the package&apos;s own fifteen, read
                against the teaching above it — nothing here counts for standing.
              </p>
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
                    {leanIn.total} in this run. The keyed entries and the cards above are
                    where that family is taught.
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
          </div>
        );
      }}
    />
  );
}
