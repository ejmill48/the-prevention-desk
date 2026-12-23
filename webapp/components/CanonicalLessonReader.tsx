"use client";

import { useId, useState, type ReactNode } from "react";
import Link from "next/link";
import type { Flashcard, PracticeItem } from "@/lib/canonical";
import CanonicalFlashcards from "@/components/CanonicalFlashcards";
import {
  finalizePracticeAttempt,
  recordPracticeDetail,
  type FinalizeResult,
  type PracticeDetailResult,
} from "@/lib/practice-state";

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
 */
export default function CanonicalLessonReader({
  lessonId,
  trackId,
  trackLabel,
  items,
  flashcards = [],
  bankTotals,
  contentVersion,
  children,
}: {
  lessonId: string;
  trackId: string;
  trackLabel: string;
  items: PracticeItem[];
  /** Increment 12: the academy's bound flashcard deck sample
   *  (lib/canonical.ts flashcardsFor). Empty when no deck is bound. */
  flashcards?: Flashcard[];
  bankTotals: Record<string, number> | null;
  /** Increment 09: the bound body's SHA-256 — the content version
   *  every practice event from this reader is bound to. */
  contentVersion?: string;
  children: ReactNode;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finalizeResult, setFinalizeResult] = useState<FinalizeResult | null>(null);
  const [detailResult, setDetailResult] = useState<PracticeDetailResult | null>(null);
  /* Increment 09: one attempt identity per reader mount. A retry
   * after a failed save re-presents the SAME attempt id, so the
   * store's idempotency keeps the attempt recorded exactly once.
   * Derived from React's useId (prerender-safe, unique per mount). */
  const attemptId = `att-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  const finalizeAttempt = () => {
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
            in the binding — so this set is the academy&apos;s bound sample for{" "}
            {lessonId}. Practice only: unscored, not server-verified, answers
            stay on this device.
          </p>
          {items.map((item, i) => {
            const picked = answers[item.registryId];
            const answered = picked !== undefined;
            return (
              <article className="card" key={item.registryId} style={{ marginBottom: "1rem" }}>
                <span className="status">
                  {item.kind === "check" ? "Knowledge check" : "Practice question"} {i + 1} ·{" "}
                  {item.registryId}
                </span>
                {item.title ? <h3>{item.title}</h3> : null}
                <p>{item.question}</p>
                <div role="group" aria-label={`Options for item ${i + 1}`}>
                  {item.options.map((opt, oi) => {
                    const isPicked = picked === oi;
                    const isCorrect = oi === item.correctIndex;
                    return (
                      <button
                        key={oi}
                        type="button"
                        className={isPicked ? "btn" : "btn alt"}
                        aria-pressed={isPicked}
                        onClick={() =>
                          setAnswers((a) => ({ ...a, [item.registryId]: oi }))
                        }
                        style={{ display: "block", margin: "6px 0", textAlign: "left" }}
                      >
                        {"ABCD"[oi]}. {opt}
                        {answered && isCorrect ? " ✓" : ""}
                        {answered && isPicked && !isCorrect ? " ✗" : ""}
                      </button>
                    );
                  })}
                </div>
                {answered && (
                  <div role="status">
                    <p>
                      <strong>
                        {picked === item.correctIndex
                          ? "Correct."
                          : `Not quite — the key is ${"ABCD"[item.correctIndex]}.`}
                      </strong>
                    </p>
                    {item.rationale ? <p>{item.rationale}</p> : null}
                    {item.citation ? (
                      <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
                        {item.citation}
                      </p>
                    ) : null}
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}
      <CanonicalFlashcards trackLabel={trackLabel} cards={flashcards} />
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
          <>
            <button
              type="button"
              className="btn"
              onClick={finalizeAttempt}
            >
              {finalizeResult === null
                ? "Finalize practice attempt"
                : "Retry saving this attempt"}
            </button>
            {finalizeResult !== null && !finalizeResult.saved && (
              <p role="alert" style={{ marginTop: "1rem" }}>
                <strong>
                  This attempt could not be saved on this device —{" "}
                  {finalizeResult.saveError ?? "the save failed."} Nothing was
                  recorded and no credit was granted; your answers above are
                  unchanged. Free up this browser&apos;s site data or check its
                  storage settings, then retry — a successful retry records the
                  attempt exactly once.
                </strong>
              </p>
            )}
          </>
        ) : (
          <>
            <p role="status">
              <strong>
                Attempt finalized —{" "}
                {finalizeResult.credit > 0
                  ? "1 practice XP credited (first finalized attempt)."
                  : "recorded at 0 additional XP (this lesson was already finalized once; replays earn no duplicate credit)."}{" "}
                See it in the <Link href="/academies/passport">Career Passport</Link>.
              </strong>
            </p>
            {detailResult?.saved ? (
              <p role="status">
                Per-item practice detail was recorded for this attempt. Any
                answered item that missed its bound key is listed on the{" "}
                <Link href="/academies/remediation">Review &amp; remediation</Link>{" "}
                surface with that item&apos;s own rationale and citation.
              </p>
            ) : detailResult ? (
              <p role="alert">
                <strong>
                  The attempt was finalized, but its per-item remediation
                  detail could not be saved — {detailResult.saveError}{" "}
                  The finalized practice record stands; no remediation entry
                  was created from this attempt.
                </strong>
              </p>
            ) : null}
          </>
        )}
      </section>
    </>
  );
}
