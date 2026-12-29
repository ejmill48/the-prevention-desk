"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import type { Flashcard, LessonExercise, PracticeItem, Scenario } from "@/lib/canonical";
import { practiceItemLayerLabel } from "@/lib/practice-item-label";
import { renderPracticeInline } from "@/lib/practice-inline";
import dynamic from "next/dynamic";

/* Increment 19 (performance): flashcards/scenarios/exercises sit
 * below the lesson body and practice section — not first paint —
 * so their code loads as lazy chunks rather than in the lesson
 * route's first-load JS. Same components, same props, same
 * server-rendered faces; only the chunk boundary moves. */
const CanonicalFlashcards = dynamic(
  () => import("@/components/CanonicalFlashcards"),
);
const CanonicalScenarios = dynamic(
  () => import("@/components/CanonicalScenarios"),
);
const CanonicalExercises = dynamic(
  () => import("@/components/CanonicalExercises"),
);
import {
  finalizePracticeAttempt,
  practiceSessionSummary,
  recordPracticeDetail,
  type FinalizeResult,
  type PracticeDetailResult,
} from "@/lib/practice-state";
import { MISS_JOURNAL_SESSION_CAP } from "@/lib/miss-journal";
import { remediationFocusHref } from "@/lib/remediation-loop";
import { displayIndexOf, displayPermutation, remapOptionLetters } from "@/lib/option-permutation";

/**
 * Canonical lesson reader — Website Construction increment 01 +
 * Batch 16 extension (Dec 19, 2026).
 *
 * Why this component exists: the site's only pre-existing component
 * named "LessonReader" (components/kids/LessonReader.tsx) is bound
 * to the Kids Corner data model (age bands, kids progress keys,
 * kids lesson type) and cannot carry academy lessons without
 * distorting both. No general academy lesson reader existed, so
 * this is the minimal reader for canonical lessons: it renders the
 * lesson body (passed in as children — a bound player frame or the
 * rendered markdown body) and, below it, the bound practice items
 * for the lesson's academy.
 *
 * Practice posture (the estate's own): tap-to-answer with the
 * rationale shown after answering. UNSCORED — no score is kept,
 * nothing is sent anywhere, nothing is server-verified, and no
 * credential rides on it. Items bind at academy level in the
 * integration registry; the reader says so on its face rather than
 * implying a per-lesson split that does not exist.
 *
 * Save posture (Increment 04): the finalize act goes through the
 * practice store's FinalizeResult contract. A failed device write
 * is shown as a visible alert with a retry — never as a silent
 * success — and a retry records the attempt exactly once, because
 * the failed write left the durable record untouched.
 *
 * Increment 18 (accessibility): each option group is described by
 * its question (the group label alone named only "Options for
 * item N"); the ✓/✗ marks are decorative for AT — the status line
 * already says Correct / Not quite in words; option buttons take
 * the card's full width as their tap target; and a successful
 * finalize moves focus to the confirmation it replaces the button
 * with, instead of dropping focus to the page body. The toggle-
 * button pattern for options stands (a radio-group pattern would
 * answer on arrow-key pass — filed for design ruling in the
 * Increment 18 report). Browser/screen-reader NOT TESTED.
 */
export default function CanonicalLessonReader({
  lessonId,
  trackId,
  trackLabel,
  items,
  flashcards = [],
  scenarios = [],
  exercises = [],
  bankTotals,
  contentVersion,
  children,
}: {
  lessonId: string;
  trackId: string;
  trackLabel: string;
  items: PracticeItem[];
  /** Increments 12/14: the academy's full bound flashcard deck
   *  (lib/canonical.ts flashcardsFor). Empty when no deck is bound. */
  flashcards?: Flashcard[];
  /** Increment 14: this face's rotating window of the academy's
   *  bound scenarios (lib/canonical.ts scenariosFor). */
  scenarios?: Scenario[];
  /** Increment 14: exercises bound to this lesson by the record's
   *  own lesson_code (lib/canonical.ts exercisesFor). */
  exercises?: LessonExercise[];
  bankTotals: Record<string, number> | null;
  /** Increment 09: the bound body's SHA-256 — the content version
   *  every practice event from this reader is bound to. */
  contentVersion?: string;
  children: ReactNode;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finalizeResult, setFinalizeResult] = useState<FinalizeResult | null>(null);
  const [detailResult, setDetailResult] = useState<PracticeDetailResult | null>(null);
  /* Increment 09 + Inc234 defect cure: one attempt identity per
   * genuine attempt. A retry after a failed save re-presents the
   * SAME attempt id, so the store's idempotency keeps the attempt
   * recorded exactly once. The id is minted fresh per reader
   * mount (crypto.randomUUID) and held in a ref for the mount's
   * life — never derived from useId, whose value is deterministic
   * by tree position and therefore identical after a reload,
   * which made a genuine second attempt collide with the first
   * attempt's stored detail (Passport replay defect, Eric's
   * verification Dec 26, 2026). The id is never rendered, so the
   * server/client mint difference cannot hydrate-mismatch. */
  const attemptIdRef = useRef<string | null>(null);
  const mintAttemptId = () => {
    if (attemptIdRef.current === null) {
      attemptIdRef.current = `att-${crypto.randomUUID()}`;
    }
    return attemptIdRef.current;
  };
  /* Increment 17: the session summary is a read-time count over
   * this face's own answers — no percentage, no score. Missed
   * items surface by registryId only, as Miss Journal candidates
   * up to the journal's ruled per-session cap; nothing is written
   * to the journal here (entries are the member's own words). */
  const summary = practiceSessionSummary(items, answers, MISS_JOURNAL_SESSION_CAP);
  /* Increment 18: the finalize confirmation is the focus landing
   * when the button unmounts on success. */
  const finalizeStatusRef = useRef<HTMLParagraphElement | null>(null);
  useEffect(() => {
    if (finalizeResult?.saved) finalizeStatusRef.current?.focus();
  }, [finalizeResult]);

  const finalizeAttempt = () => {
    const attemptId = mintAttemptId();
    const result = finalizePracticeAttempt(lessonId, trackId, { attemptId, contentVersion });
    setFinalizeResult(result);
    if (!result.saved) {
      setDetailResult(null);
      return;
    }
    /* Increment 10: record per-item correctness for the remediation
     * surface. Only answered items are recorded; unanswered items are
     * neither credited nor marked missed. The detail write is a
     * separate store write under the same attempt identity, so a
     * retry is idempotent and cannot duplicate the detail. */
    const detail = recordPracticeDetail({
      attemptId,
      lessonId,
      trackId,
      contentVersion,
      items: items.flatMap((item) => {
        const picked = answers[item.registryId];
        return picked === undefined
          ? []
          : [{ registryId: item.registryId, correct: picked === item.correctIndex }];
      }),
    });
    setDetailResult(detail);
  };

  return (
    <>
      {children}
      {items.length === 0 && (
        <section aria-label="Bound practice items" style={{ marginTop: "2rem" }}>
          <h2>Practice — none bound yet for this academy</h2>
          <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
            No servable practice bank is bound to the {trackLabel} academy
            in this build, so there are no practice items to serve —
            nothing is substituted from another academy, and no items are
            invented. The lesson body above stands on its own until a
            bank for this academy passes the ingestion gate and is bound
            in the canonical registry.
          </p>
        </section>
      )}
      {items.length > 0 && (
        <section aria-label="Bound practice items" style={{ marginTop: "2rem" }}>
          <h2>Practice — bound to this academy</h2>
          <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
            From the {trackLabel} bank bound in the integration registry
            {bankTotals
              ? ` (${bankTotals.questions ?? 0} questions · ${bankTotals.checks ?? 0} checks · ${bankTotals.flashcards ?? 0} flashcards · ${bankTotals.scenarios ?? 0} scenarios bound)`
              : ""}
            . Items bind at academy level — a per-lesson split does not exist
            in the binding — so this face seats a rotating window of the
            academy&apos;s bound bank for {lessonId}; across the
            academy&apos;s lessons, every bound item is seated. Practice
            only: unscored, not server-verified, answers stay on this
            device.
          </p>
          {items.map((item, i) => {
            const picked = answers[item.registryId];
            const answered = picked !== undefined;
            /* Increment 198: options render in a deterministic
             * per-item display permutation; the pick stays in
             * original bank index space (practice-state contract
             * unchanged), only order + key letter move. */
            const perm = displayPermutation(
              `${lessonId}:${item.registryId}`,
              item.options.length,
            );
            return (
              <article className="card" key={item.registryId} style={{ marginBottom: "1rem" }}>
                <span className="status">
                  {item.kind === "check" ? "Knowledge check" : "Practice question"} {i + 1} ·{" "}
                  {item.registryId}
                  {/* Increment 16: original-pool items carry their
                      lineage label on the face. Unreachable while
                      the seating gate is closed (no original item
                      can serve until Eric's bank-of-record ruling
                      is recorded in the layer manifest). */}
                  {item.layer === "original" ? <> · {practiceItemLayerLabel(item)}</> : null}
                </span>
                {item.title ? <h3>{renderPracticeInline(item.title)}</h3> : null}
                <p id={`practice-item-${i}-question`}>{renderPracticeInline(item.question)}</p>
                <div
                  role="group"
                  aria-label={`Options for item ${i + 1}`}
                  aria-describedby={`practice-item-${i}-question`}
                >
                  {perm.map((oi, di) => {
                    const opt = item.options[oi];
                    const isPicked = picked === oi;
                    const isCorrect = oi === item.correctIndex;
                    return (
                      <button
                        key={di}
                        type="button"
                        className={isPicked ? "btn" : "btn alt"}
                        aria-pressed={isPicked}
                        onClick={() =>
                          setAnswers((a) => ({ ...a, [item.registryId]: oi }))
                        }
                        style={{
                          display: "block",
                          width: "100%",
                          margin: "6px 0",
                          textAlign: "left",
                        }}
                      >
                        {"ABCD"[di]}. {renderPracticeInline(opt)}
                        {answered && isCorrect ? (
                          <span aria-hidden="true"> ✓</span>
                        ) : null}
                        {answered && isPicked && !isCorrect ? (
                          <span aria-hidden="true"> ✗</span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
                <div role="status">
                  {answered ? (
                    <>
                    <p>
                      <strong>
                        {picked === item.correctIndex
                          ? "Correct."
                          : `Not quite — the key is ${"ABCD"[displayIndexOf(perm, item.correctIndex)]}.`}
                      </strong>
                    </p>
                    {item.rationale ? <p>{renderPracticeInline(remapOptionLetters(item.rationale, perm))}</p> : null}
                    {item.citation ? (
                      <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
                        {renderPracticeInline(item.citation)}
                      </p>
                    ) : null}
                    </>
                  ) : null}
                </div>
              </article>
            );
          })}
        </section>
      )}
      <section style={items.length > 0 && summary.answered > 0 ? { marginTop: "2rem" } : undefined}>
        {items.length > 0 && summary.answered > 0 ? <h2>Practice session summary</h2> : null}
        <p role="status" style={items.length > 0 && summary.answered > 0 ? undefined : { margin: 0 }}>
          {items.length > 0 && summary.answered > 0 ? (
            <>
              {summary.answered} of {summary.total} items answered on this
              face: {summary.correct} matched the bound key,{" "}
              {summary.missedIds.length} missed
              {summary.unanswered > 0
                ? `, ${summary.unanswered} not yet answered (unanswered items are neither correct nor missed)`
                : ""}
              . Counts only — practice here is unscored and not
              server-verified.
            </>
          ) : (
            ""
          )}
        </p>
        {items.length > 0 && summary.answered > 0 && summary.missedIds.length > 0 && (
            <>
              <p>
                Missed items, by registry id:{" "}
                {summary.missedIds.map((id, i) => (
                  <span key={id}>
                    {i > 0 ? ", " : ""}
                    <Link
                      href={remediationFocusHref(id)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        minHeight: "44px",
                      }}
                    >
                      {id}
                    </Link>
                  </span>
                ))}
                . Each id opens that item&apos;s focused practice draw on
                the remediation surface (registry id only in the link).
                Their bound rationale and citation stand with each item
                above, and finalizing records them for the{" "}
                <Link href="/academies/remediation">Review &amp; remediation</Link>{" "}
                surface.
              </p>
              <p>
                Worth writing up while it is fresh? The{" "}
                <Link href="/profile/miss-journal">Miss Journal</Link> takes
                at most {MISS_JOURNAL_SESSION_CAP} short entries per
                practice session, in your own words — what you thought,
                where it went sideways, one thing you will do differently.
                {summary.missJournalCandidateIds.length > 0
                  ? ` Candidates from this session: ${summary.missJournalCandidateIds.join(", ")}.`
                  : ""}{" "}
                Nothing is written to the journal for you, and no question
                text is copied into it — an entry references the item by
                its id only.
              </p>
            </>
        )}
      </section>
      <CanonicalFlashcards
        trackId={trackId}
        trackLabel={trackLabel}
        lessonId={lessonId}
        cards={flashcards}
      />
      <CanonicalScenarios trackLabel={trackLabel} scenarios={scenarios} />
      <CanonicalExercises lessonId={lessonId} exercises={exercises} />
      <section aria-label="Finalize practice attempt" style={{ marginTop: "2rem" }}>
        <h2>Record this practice attempt</h2>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          Finalizing records the attempt in this device&apos;s Career
          Passport practice state. Practice XP is once-only per lesson
          under the candidate policy: the first finalized attempt
          carries the credit; replays record the attempt at zero
          additional credit. Nothing is server-verified and no
          credential rides on it.
        </p>
        {finalizeResult === null || !finalizeResult.saved ? (
          <button
            type="button"
            className="btn"
            onClick={finalizeAttempt}
          >
            {finalizeResult === null
              ? "Finalize practice attempt"
              : "Retry saving this attempt"}
          </button>
        ) : null}
        <p role="alert" style={finalizeResult !== null && !finalizeResult.saved ? { marginTop: "1rem" } : { margin: 0 }}>
          {finalizeResult !== null && !finalizeResult.saved ? (
            <strong>
              This attempt could not be saved on this device —{" "}
              {finalizeResult.saveError ?? "the save failed."} Nothing was
              recorded and no credit was granted; your answers above are
              unchanged. Free up this browser&apos;s site data or check its
              storage settings, then retry — a successful retry records the
              attempt exactly once.
            </strong>
          ) : (
            ""
          )}
        </p>
        <p role="status" ref={finalizeStatusRef} tabIndex={-1} style={finalizeResult?.saved ? undefined : { margin: 0 }}>
          {finalizeResult?.saved ? (
            <strong>
              Attempt finalized —{" "}
              {finalizeResult.credit > 0
                ? "1 practice XP credited (first finalized attempt)."
                : "recorded at 0 additional XP (this lesson was already finalized once; replays earn no duplicate credit)."}{" "}
              See it in the <Link href="/academies/passport">Career Passport</Link>.
            </strong>
          ) : (
            ""
          )}
        </p>
        <p role="status" style={finalizeResult?.saved && detailResult?.saved ? undefined : { margin: 0 }}>
          {finalizeResult?.saved && detailResult?.saved ? (
            <>
              Per-item practice detail was recorded for this attempt. Any
              answered item that missed its bound key is listed on the{" "}
              <Link href="/academies/remediation">Review &amp; remediation</Link>{" "}
              surface with that item&apos;s own rationale and citation.
            </>
          ) : (
            ""
          )}
        </p>
        <p role="alert" style={finalizeResult?.saved && detailResult && !detailResult.saved ? undefined : { margin: 0 }}>
          {finalizeResult?.saved && detailResult && !detailResult.saved ? (
            <strong>
              The attempt was finalized, but its per-item remediation
              detail could not be saved — {detailResult.saveError}{" "}
              The finalized practice record stands; no remediation entry
              was created from this attempt.
            </strong>
          ) : (
            ""
          )}
        </p>
      </section>
    </>
  );
}
