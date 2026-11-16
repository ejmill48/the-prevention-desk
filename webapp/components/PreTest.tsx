"use client";

import Link from "next/link";
import type { PretestGradeResult, PretestTrack, PublicQuestion } from "@/lib/types";
import { pretestBandFor } from "@/lib/pretest-core";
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
 * PreTest — the cert-door pre-test runner (Pre-Test Step
 * build, Nov 11, 2026; the Class C-1 pre-test runner's form,
 * generalized estate-wide). The page serves the drawn set in
 * PublicQuestion shape (no keys cross); answers are graded on
 * the server (POST /api/grade, mode "pretest") and the review
 * comes back with the grade — keys exist only in the
 * post-attempt review, never in this component's props.
 *
 * The instrument's own terms, printed on its face: a baseline,
 * taken cold — formative and unscored for standing, a mirror,
 * not a gate. The draw is the track's own (lib/pretest.ts:
 * ten questions, domain-stratified out of the track's bank,
 * the same ten for every member until a deliberate re-draw
 * re-pins its seed). The result reads the score against the
 * Training Library specification's four bands, names the
 * section to lean into first, and doors onward into the
 * desk's pathway — the next step on the door's path.
 *
 * THE QUIZ FORM (Doors, Not Scrolls conform, Nov 12, 2026 —
 * CD's Pattern Instrument Part II + Division's content
 * standard as conformed): the answering wall — all ten
 * questions listed on one scrolling page, Eric's exhibit —
 * is retired into the shared QuizFlow: a door (one line, one
 * action; the draw's terms behind the "How the draw works"
 * expander), one question at a time under the progress rail,
 * and the end summary in the standard's five blocks — the
 * headline read with the bands of record and the mirror
 * sentence (the pre-test's own) · Strengths open on the face
 * · What to review as per-topic doors to the desk's learn
 * room · the section read behind its expansion, with the
 * coverage line where the draw sampled fewer sections than
 * the bank holds · the worked review behind its own door.
 * Grading, payload, and the review are byte-identical; only
 * the presentation form moved.
 */
export default function PreTest(props: {
  track: PretestTrack;
  certShort: string;
  questions: PublicQuestion[];
  population: number;
  bankSize: number;
  domainCount: number;
  nextHref: string;
  nextLabel: string;
}) {
  const { track, certShort, questions, population, bankSize, domainCount, nextHref, nextLabel } =
    props;

  // The room that teaches every section of this bank: the track's own
  // desk, at its learn room where the desk carries one (the FO-I desk
  // is reserved and carries no #learn anchor — its door is the desk).
  const deskHref = track === "fo1" ? "/cert/fire-officer-1" : `/cert/${track}`;
  const reviewDoorHref = track === "fo1" ? deskHref : `${deskHref}#learn`;

  async function grade(answers: Record<string, number>): Promise<PretestGradeResult> {
    const res = await fetch("/api/grade", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "pretest",
        track,
        answers: questions.map((q) => ({
          questionId: q.id,
          chosen: answers[q.id] ?? null,
        })),
      }),
    });
    if (!res.ok) throw new Error("Grading didn't go through. Your answers are still here — try submitting again.");
    return (await res.json()) as PretestGradeResult;
  }

  return (
    <QuizFlow<PretestGradeResult>
      status={`${certShort} pre-test · Baseline`}
      doorLine={
        <>
          Ten questions drawn across the whole bank, taken cold. A mirror, not a
          gate — nothing here counts for standing.
        </>
      }
      doorHow={
        <>
          Drawn from {population} questions over {domainCount} sections — the
          same ten for every member. The bank holds {bankSize}.
        </>
      }
      questions={questions}
      startLabel="Begin"
      submitLabel="Grade my pre-test"
      grade={grade}
      renderDone={(result) => {
        const byId = new Map(questions.map((q) => [q.id, q]));
        const band = pretestBandFor(result.pct);
        const missed = rankMissed(result.domains);
        const leanIn = missed[0] ?? null;
        const touched = result.domains.length;
        return (
          <div>
            <div className="card" style={{ marginTop: 16 }}>
              <span className="status">{certShort} pre-test · Baseline</span>
              <h3 style={{ marginTop: 8 }}>
                Your starting point: {result.correct} of {result.total} — {result.pct}%
              </h3>
              <p style={{ marginTop: 8, maxWidth: 680 }}>
                <b>Band: {band.label}.</b> {band.line}
              </p>
              <p style={{ marginTop: 8, maxWidth: 680 }}>
                A mirror, not a gate: this baseline is read against the material on
                this desk, and nothing here counts for standing.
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
                    and where the material on this desk starts paying back first.
                  </>
                ) : null
              }
              doorFor={() => reviewDoorHref}
            />
            <QuizSectionRead
              domains={result.domains}
              coverageLine={
                touched < domainCount
                  ? `This draw sampled ${touched} of the bank's ${domainCount} sections — the largest first. The rest wait in the pathway.`
                  : null
              }
            />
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
              <Link className="btn" href={nextHref}>
                {nextLabel} →
              </Link>
            </p>
          </div>
        );
      }}
    />
  );
}
