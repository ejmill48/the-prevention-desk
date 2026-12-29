"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import type { DomainScore } from "@/lib/types";
import { ReadoutBars } from "@/components/Readout";
import { ReviewDoors } from "@/components/ReviewCarousel";
import { displayPermutation } from "@/lib/option-permutation";

/**
 * THE QUIZ FLOW — the shared stepped runner behind the estate's quiz
 * doors (the Doors, Not Scrolls programme; Eric's direction, Nov 12,
 * 2026: "A quiz… should be a door and then go question by question and
 * end with a summary of strengths and weaknesses and how they did.").
 * Design of record: CD's Pattern Instrument Part II (the flow's shape)
 * + Division's Quiz Flow content standard as conformed (the content's
 * order and grain) + QA's Census Tranche 1 (the summary converges on
 * the estate's QuizEngine readout form).
 *
 * The form, once, for every server-graded runner of the estate's
 * standing shape (a PublicQuestion-shaped set, graded whole on the
 * server at submit, read back by section with a worked review):
 *
 *   DOOR — status · one line · one action, the count beside it. No
 *     question list, no rules essay; the draw's terms, where a face
 *     carries them, ride a quiet "How the draw works" expander
 *     (reference class, not door class — the conform rider).
 *   ONE AT A TIME — questions serve singly under a quiet progress
 *     rail: the position line ("Question {n} of {total}") and the
 *     estate's segmented bar (InspectionGame's idiom — a segment per
 *     question, filled as it is answered). The frame order is the
 *     standard's: progress line · section tag (the item's stored
 *     domain, printed as the bank stores it) · stem · options. Back
 *     is always available — the first question's Back returns to the
 *     door — and answers stay editable until submit. No running
 *     score, no mid-run reveals: the flow asks, the summary tells.
 *     The submit stands on the LAST question's frame, beside the
 *     standing caution in its existing words.
 *   END SUMMARY — the caller's five blocks, in the standard's fixed
 *     order: (1) the headline read, always open, scoped by face
 *     (the pre-test's bands and mirror sentence are the pre-test's
 *     own; a course check prints its score against its bar with its
 *     real stake) · (2) Strengths, open on the face, plain topic
 *     lines with the held grain · (3) What to review, open, the
 *     lean-in ranking as its single framing line and every missed
 *     section a DOOR to the room that teaches it · (4) the section
 *     read behind an expansion — ReadoutBars, exactly the
 *     mechanism's computed numbers, with the coverage-honesty line
 *     as the summary's foot line where a draw touched fewer
 *     sections than the bank holds · (5) the review behind its
 *     doors in the carousel species (CD's Review Carousel
 *     addendum on Eric's form ruling, Nov 12, 2026): the misses
 *     paged one per card behind "Review the misses", the whole
 *     run paged the same way behind "The review — every answer,
 *     worked" — the source check behind each card's own expander,
 *     never a printed list under the summary.
 *
 * Each face keeps its own grade call, payload, scoring, review data,
 * and summary wording — the grade function throws on failure and the
 * thrown message prints on the answering face, answers intact (the
 * old forms' semantics). Presentation only: nothing here grades,
 * scores, or renames a bank fact.
 */

export interface QuizFlowQuestion {
  id: string;
  stem: string;
  options: string[];
  domain?: string;
}

export default function QuizFlow<R>(props: {
  questions: QuizFlowQuestion[];
  status: string;
  doorLine: ReactNode;
  doorHow?: ReactNode;
  startLabel: string;
  submitLabel: string;
  legendFor?: (q: QuizFlowQuestion, i: number, total: number) => string;
  grade: (answers: Record<string, number>) => Promise<R>;
  renderDone: (result: R, rework: () => void) => ReactNode;
}) {
  const { questions } = props;
  const [phase, setPhase] = useState<"door" | "run" | "done">("door");
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<R | null>(null);

  const total = questions.length;
  const answered = questions.filter((q) => answers[q.id] !== undefined).length;
  const last = idx === total - 1;

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const r = await props.grade(answers);
      setResult(r);
      setPhase("done");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Grading didn't go through. Your answers are still here — try submitting again.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (phase === "done" && result) {
    return (
      <>
        {props.renderDone(result, () => {
          setResult(null);
          setIdx(0);
          setError(null);
          setPhase("run");
        })}
      </>
    );
  }

  if (phase === "door" || total === 0) {
    return (
      <div>
        <span className="status">{props.status}</span>
        <p style={{ marginTop: 8 }}>{props.doorLine}</p>
        <p style={{ marginTop: 12 }}>
          <button type="button" className="btn" onClick={() => setPhase("run")} disabled={total === 0}>
            {props.startLabel}
          </button>{" "}
          <span className="cite">
            {total} questions · one at a time
          </span>
        </p>
        {props.doorHow ? (
          <details style={{ marginTop: 12 }}>
            <summary style={{ cursor: "pointer" }}>How the draw works</summary>
            <p style={{ marginTop: 8 }}>{props.doorHow}</p>
          </details>
        ) : null}
      </div>
    );
  }

  const q = questions[idx];
  const picked = answers[q.id];
  const legend = props.legendFor
    ? props.legendFor(q, idx, total)
    : (q.domain ?? `Question ${idx + 1} of ${total}`);

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <span className="status">{props.status}</span>
        <span className="cite">
          Question {idx + 1} of {total}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Questions answered"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={answered}
        style={{ display: "flex", gap: 3, marginTop: 10 }}
      >
        {questions.map((qq, i) => (
          <span
            key={qq.id}
            style={{
              flex: 1,
              height: 6,
              borderRadius: 3,
              background:
                answers[qq.id] !== undefined
                  ? "var(--ember, #c8501e)"
                  : i === idx
                    ? "var(--slate, #68707a)"
                    : "var(--line)",
            }}
          />
        ))}
      </div>
      <fieldset
        style={{ border: "1px solid var(--line)", borderRadius: 10, padding: 16, marginTop: 14 }}
      >
        <legend style={{ padding: "0 6px", fontWeight: 700 }}>{legend}</legend>
        <p style={{ fontWeight: 600 }}>{q.stem}</p>
        <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
          {displayPermutation(`quiz-flow:${q.id}`, q.options.length).map((ci) => (
            <label
              key={ci}
              style={{
                display: "flex",
                gap: 10,
                alignItems: "flex-start",
                border: "1px solid var(--line)",
                borderRadius: 8,
                padding: "10px 12px",
                cursor: "pointer",
                background: picked === ci ? "#fdf3ec" : undefined,
              }}
            >
              <input
                type="radio"
                name={q.id}
                checked={picked === ci}
                onChange={() => setAnswers((a) => ({ ...a, [q.id]: ci }))}
                style={{ marginTop: 3 }}
              />
              <span>{q.options[ci]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p role="alert" style={{ color: "var(--ember, #c8501e)", marginTop: error ? 12 : 0 }}>
        {error}
      </p>
      <div
        style={{
          display: "flex",
          gap: 10,
          marginTop: 14,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <button type="button"
          className="btn alt"
          disabled={busy}
          aria-busy={busy}
          onClick={() => (idx === 0 ? setPhase("door") : setIdx(idx - 1))}
        >
          ← Back
        </button>
        {!last ? (
          <button type="button" className="btn" onClick={() => setIdx(idx + 1)}>
            Next →
          </button>
        ) : (
          <>
            <button type="button" className="btn" onClick={submit} disabled={busy} aria-busy={busy}>
              {busy ? "Grading…" : props.submitLabel}
            </button>
            <span role="status" className="sr-only">{busy ? "Grading…" : ""}</span>
            <span className="cite">
              {answered} of {total} answered — unanswered questions grade as missed, so
              answer what you can.
            </span>
          </>
        )}
      </div>
    </div>
  );
}

/** The mechanism's lean-in order: lowest section percentage first,
 * then most asked. Every summary room ranks by it. */
export function rankMissed(domains: DomainScore[]): DomainScore[] {
  return [...domains]
    .filter((d) => d.correct < d.total)
    .sort((a, b) => a.pct - b.pct || b.total - a.total);
}

/** The sections the draw touched where every asked question was
 * answered right — the Strengths room's grain. */
export function heldSections(domains: DomainScore[]): DomainScore[] {
  return domains.filter((d) => d.total > 0 && d.correct === d.total);
}

/**
 * Block 2 — STRENGTHS, open on the summary face under its plain
 * headline: the held sections named as plain topic lines with the
 * held grain ("Sections that held in this draw: …"). A section asked
 * once and answered right reads held in this draw — never mastery
 * language; the band carries the score's claim, the sections carry
 * the draw's.
 */
export function QuizStrengthsRoom(props: { held: DomainScore[]; label: string }) {
  return (
    <div style={{ marginTop: 22 }}>
      <h3>Strengths</h3>
      <p style={{ marginTop: 6 }}>
        {props.label}:{" "}
        {props.held.length > 0 ? props.held.map((d) => d.domain).join(" · ") : "none"}.
      </p>
    </div>
  );
}

/**
 * Block 3 — WHAT TO REVIEW, open on the summary face under its plain
 * headline: the lean-in framing line (the first-named section is the
 * start), then every missed section as a DOOR to the room that
 * teaches it — the Dashboard Principle inside the summary: the next
 * useful action is the most visible thing after the verdict. A clean
 * draw prints the face's standing clean line and no doors.
 */
export function QuizReviewRoom(props: {
  missed: DomainScore[];
  framing: ReactNode | null;
  cleanLine: string;
  grain: string;
  doorFor: (d: DomainScore) => string;
}) {
  if (props.missed.length === 0) {
    return (
      <div style={{ marginTop: 22 }}>
        <h3>What to review</h3>
        <p style={{ marginTop: 6 }}>{props.cleanLine}</p>
      </div>
    );
  }
  return (
    <div style={{ marginTop: 22 }}>
      <h3>What to review</h3>
      {props.framing ? <p style={{ marginTop: 6 }}>{props.framing}</p> : null}
      <div className="card" style={{ marginTop: 12 }}>
        {props.missed.map((d, i) => (
          <Link
            key={d.domain}
            href={props.doorFor(d)}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              gap: 12,
              padding: "10px 2px",
              borderTop: i > 0 ? "1px solid var(--line)" : undefined,
              textDecoration: "none",
            }}
          >
            <span>
              <b>{d.domain}</b> — {d.correct} of {d.total} {props.grain}
            </span>
            <span aria-hidden="true">→</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

/**
 * Block 4 — THE SECTION READ, behind an expansion ("Your section
 * read"): the estate's per-domain bars — ReadoutBars, the QuizEngine
 * readout form QA's census converges the summary on — printing
 * exactly the mechanism's computed numbers, no adjectives added. The
 * coverage-honesty line, where the draw touched fewer sections than
 * the bank holds, stands as the summary's foot line beneath it;
 * untouched sections are never reported as strengths or weaknesses.
 */
export function QuizSectionRead(props: {
  domains: DomainScore[];
  coverageLine?: string | null;
}) {
  return (
    <>
      <details style={{ marginTop: 20 }}>
        <summary style={{ cursor: "pointer", fontWeight: 700 }}>Your section read</summary>
        <div style={{ marginTop: 10 }}>
          <ReadoutBars domains={props.domains} />
        </div>
      </details>
      {props.coverageLine ? (
        <p className="cite" style={{ marginTop: 10 }}>
          {props.coverageLine}
        </p>
      ) : null}
    </>
  );
}

/**
 * Block 5 — THE REVIEW, in the carousel species (CD's Review
 * Carousel addendum, settling Part II §4's open form on Eric's
 * ruling): the summary head never carries per-question detail;
 * behind its doors the review pages IN PLACE, one question per
 * card — "Review the misses" opens the miss carousel, and "The
 * review — every answer, worked" pages the whole run in the same
 * form behind its own door (Division's standard block 5 as
 * conformed by Rider 2: the expanding list is struck; paged, one
 * at a time). Each card carries the stem, the member's answer
 * marked against the right one, and ONE LINE OF WHY — a faithful
 * extraction of the item's explanation (whyLineOf, Rider 3) —
 * under the position rail the carousel shares with the runner.
 * The SOURCE CHECK rides the card's own expander and never the
 * card face: the caller's renderSource carries the standing
 * explanation BYTE-WHOLE with its citation and links as stocked.
 * The caller renders each card in its face's standing form.
 */
export function QuizReviewDoor<T>(props: {
  items: T[];
  isMissed: (item: T) => boolean;
  renderCard: (item: T, i: number) => ReactNode;
  renderSource: (item: T, i: number) => ReactNode;
}) {
  return (
    <ReviewDoors
      items={props.items}
      isMissed={props.isMissed}
      renderCard={props.renderCard}
      renderSource={props.renderSource}
    />
  );
}
