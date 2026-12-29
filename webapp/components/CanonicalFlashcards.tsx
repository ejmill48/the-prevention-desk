"use client";

import { useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Flashcard } from "@/lib/canonical";
import { deletterOptionReferences } from "@/lib/option-permutation";
import {
  PRACTICE_STATE_KEY,
  currentFlashcardMarks,
  flashcardSessionSummary,
  recordFlashcardMark,
  shuffledFlashcardOrder,
  type FlashcardMarkValue,
} from "@/lib/practice-state";

/**
 * Canonical flashcard deck — Increments 12/14, study session
 * Increment 17.
 *
 * The recovered banks bind a flashcard deck per academy
 * (lib/canonical.ts: flashcardsFor — verbatim front/back pairs,
 * quarantined cards excluded). Increment 14 seats the full bound
 * deck on every lesson face. Increment 17 makes it a study
 * session: shuffle (and reset to bound order), mark each card
 * known / still learning after flipping it, review only the
 * still-learning cards, and see the session counts. Marks are
 * the learner's self-report, recorded in the existing
 * practice-state store on this device (lib/practice-state.ts:
 * recordFlashcardMark) — no credit, no score, nothing
 * server-verified. Cards are the bank's own bytes — nothing is
 * authored here.
 *
 * Increment 18 (accessibility): the card face is a polite live
 * region, so flipping, advancing, shuffling, or marking announces
 * the card now showing (before, a keyboard/AT learner heard only
 * the counts); the disabled mark buttons describe themselves by
 * the flip-first hint; and focus is never dropped to the page
 * body when the control just used disables or unmounts itself
 * (mark → Flip, Previous/Next landing on a bound → Flip, reset →
 * Flip, empty-review recovery → Flip). Control rows carry real
 * gaps instead of text spaces. Browser/screen-reader behavior
 * NOT TESTED — headless source checks only.
 */
export default function CanonicalFlashcards({
  trackId,
  trackLabel,
  lessonId,
  cards,
}: {
  trackId: string;
  trackLabel: string;
  lessonId?: string;
  cards: Flashcard[];
}) {
  const [order, setOrder] = useState<Flashcard[]>(cards);
  const [shuffled, setShuffled] = useState(false);
  const [reviewUnknownOnly, setReviewUnknownOnly] = useState(false);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [markError, setMarkError] = useState<string | null>(null);
  /* Inc355: UNKNOWN durable verdict — the card may or may not
   * be recorded; never promise it is unchanged. */
  const [markUnknown, setMarkUnknown] = useState(false);
  /* Increment 18: focus targets for the self-disabling /
   * self-unmounting controls, and the flip-first hint's id so the
   * disabled mark buttons can describe themselves by it. */
  const flipButtonRef = useRef<HTMLButtonElement | null>(null);
  const reviewButtonRef = useRef<HTMLButtonElement | null>(null);
  const hintId = useId();
  const focusFlip = () => {
    requestAnimationFrame(() => {
      /* Flip unmounts with the card when the last still-learning
       * card leaves review mode; the review toggle is the
       * recovery control then, and it stays enabled. */
      (flipButtonRef.current ?? reviewButtonRef.current)?.focus();
    });
  };
  /* Marks read through useSyncExternalStore, the Passport panels'
   * pattern: the prerendered face carries no device state, and a
   * mark written here (persistEnvelope dispatches pd-practice-state)
   * or in another tab re-renders this deck. */
  const marks = useSyncExternalStore(subscribeMarks, getMarksSnapshot, getServerMarksSnapshot);

  const summary = useMemo(
    () => flashcardSessionSummary(cards.map((c) => c.registryId), marks),
    [cards, marks],
  );
  const visible = reviewUnknownOnly
    ? order.filter((c) => marks.get(c.registryId) === "unknown")
    : order;

  /* Increment 36 (journey-audit F4): words-first empty state, like
   * practice — never a silent absence. Latent today (every academy
   * bank binds a deck); the state stands for any future unbound one. */
  if (cards.length === 0) {
    return (
      <section style={{ marginTop: "2rem" }}>
        <h2>Flashcards — none bound yet for this academy</h2>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          No flashcard deck is bound to the {trackLabel} academy in this
          build, so there are no cards to study — nothing is substituted
          from another academy, and no cards are invented.
        </p>
      </section>
    );
  }

  const card =
    visible.length > 0 ? visible[Math.min(index, visible.length - 1)] : null;
  const go = (next: number) => {
    const landed = Math.max(0, Math.min(visible.length - 1, next));
    setIndex(landed);
    setFlipped(false);
    /* Increment 18: landing on a bound disables the Previous/Next
     * button just used, which would drop focus to the page body;
     * move it to Flip, the next card's primary action. */
    if (landed === 0 || landed === visible.length - 1) focusFlip();
  };
  const shuffle = () => {
    setOrder(shuffledFlashcardOrder(cards, Math.floor(Math.random() * 2 ** 31)));
    setShuffled(true);
    setIndex(0);
    setFlipped(false);
  };
  const resetOrder = () => {
    setOrder(cards);
    setShuffled(false);
    setReviewUnknownOnly(false);
    setIndex(0);
    setFlipped(false);
    /* Increment 18: Reset disables itself once the bound order is
     * restored; keep the learner's place on Flip. */
    focusFlip();
  };
  const mark = (value: FlashcardMarkValue) => {
    if (!card) return;
    const result = recordFlashcardMark({
      registryId: card.registryId,
      trackId,
      lessonId,
      mark: value,
    });
    if (!result.saved) {
      setMarkUnknown(result.verdict === "UNKNOWN");
      setMarkError(result.saveError ?? "The mark could not be saved on this device.");
      return;
    }
    setMarkUnknown(false);
    setMarkError(null);
    if (index < visible.length - 1) go(index + 1);
    else setFlipped(false);
    /* Increment 18: marking unflips (or advances to) the next
     * card, disabling the mark button just used; focus moves to
     * Flip so keyboard study continues without restarting tab
     * order (focusFlip falls back to the review toggle when the
     * card itself unmounts). */
    focusFlip();
  };

  return (
    <section style={{ marginTop: "2rem" }}>
      <h2>Flashcards — bound to this academy</h2>
      <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
        The full deck from the {trackLabel} bank bound in the integration
        registry. Cards bind at academy level, like the practice items.
        Study session: flip a card, then mark it known or still learning —
        marks are your own record on this device, kept in the Career
        Passport practice state. Practice only: unscored, not
        server-verified, no credit rides on a card.
      </p>
      <p role="status" style={{ fontSize: ".9rem" }}>
        {summary.known} known · {summary.unknown} still learning ·{" "}
        {summary.unmarked} unmarked, of {summary.total} cards
        {shuffled ? " · shuffled order" : " · bound order"}
        {reviewUnknownOnly ? " · reviewing still-learning cards only" : ""}
      </p>
      <div
        style={{
          marginBottom: "1rem",
          display: "flex",
          flexWrap: "wrap",
          gap: "0.5rem",
        }}
      >
        <button type="button" className="btn alt" onClick={shuffle}>
          Shuffle deck
        </button>
        <button
          type="button"
          className="btn alt"
          onClick={resetOrder}
          disabled={!shuffled && !reviewUnknownOnly}
        >
          Reset to bound order
        </button>
        <button
          type="button"
          className="btn alt"
          ref={reviewButtonRef}
          aria-pressed={reviewUnknownOnly}
          onClick={() => {
            setReviewUnknownOnly((v) => !v);
            setIndex(0);
            setFlipped(false);
          }}
          disabled={summary.unknown === 0 && !reviewUnknownOnly}
        >
          {reviewUnknownOnly
            ? "Show the whole deck"
            : `Review still-learning cards (${summary.unknown})`}
        </button>
      </div>
      <p role="alert" style={markError !== null ? { marginBottom: "1rem" } : { margin: 0 }}>
        {markError !== null ? (
          <strong>
            {markUnknown
              ? "That mark could not be verified on this device — "
              : "That mark could not be saved on this device — "}
            {markError}{" "}
            {markUnknown
              ? "The card has not advanced."
              : "The card itself is unchanged; check this browser's storage settings, then mark it again."}
          </strong>
        ) : (
          ""
        )}
      </p>
      <p role="status" style={card === null ? undefined : { margin: 0 }}>
        {card === null ? (
          <>
            No cards are marked still learning in this deck right now.{" "}
            <button
              type="button"
              className="btn alt"
              onClick={() => {
                setReviewUnknownOnly(false);
                /* Increment 18: this button unmounts with the empty
                 * state; land on the restored card's Flip. */
                focusFlip();
              }}
            >
              Show the whole deck
            </button>
          </>
        ) : (
          ""
        )}
      </p>
      {card === null ? null : (
        <article className="card" style={{ marginBottom: "1rem" }}>
          {/* Increment 18: polite live region — the card now showing
              is announced on flip / advance / shuffle / mark. */}
          <div aria-live="polite" aria-atomic="true">
            <span className="status">
              Card {Math.min(index, visible.length - 1) + 1} of {visible.length}{" "}
              · {card.registryId} · {flipped ? "Back" : "Front"}
              {marks.get(card.registryId) === "known"
                ? " · marked known"
                : marks.get(card.registryId) === "unknown"
                  ? " · marked still learning"
                  : ""}
            </span>
            <p style={{ fontSize: "1.05rem", marginTop: "1rem" }}>
              {flipped ? deletterOptionReferences(card.back) : card.front}
            </p>
            {flipped && card.citation ? (
              <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>{card.citation}</p>
            ) : null}
          </div>
          <div
            style={{
              marginTop: "1rem",
              display: "flex",
              flexWrap: "wrap",
              gap: "0.5rem",
            }}
          >
            <button
              type="button"
              className="btn"
              ref={flipButtonRef}
              aria-pressed={flipped}
              onClick={() => setFlipped((f) => !f)}
            >
              {flipped ? "Show front" : "Flip card"}
            </button>
            <button
              type="button"
              className="btn alt"
              onClick={() => go(index - 1)}
              disabled={index === 0}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn alt"
              onClick={() => go(index + 1)}
              disabled={index >= visible.length - 1}
            >
              Next
            </button>
          </div>
          <div
            style={{
              marginTop: "1rem",
              display: "flex",
              flexWrap: "wrap",
              gap: "0.5rem",
              alignItems: "center",
            }}
          >
            <button
              type="button"
              className="btn"
              onClick={() => mark("known")}
              disabled={!flipped}
              aria-describedby={!flipped ? hintId : undefined}
            >
              I know this
            </button>
            <button
              type="button"
              className="btn alt"
              onClick={() => mark("unknown")}
              disabled={!flipped}
              aria-describedby={!flipped ? hintId : undefined}
            >
              Still learning
            </button>
            {!flipped && (
              <span
                id={hintId}
                style={{ color: "var(--slate)", fontSize: ".9rem" }}
              >
                Flip the card first, then mark it honestly.
              </span>
            )}
          </div>
        </article>
      )}
      <p role="status" style={summary.unmarked === 0 && summary.total > 0 ? undefined : { margin: 0 }}>
        {summary.unmarked === 0 && summary.total > 0 ? (
          <>
            Every card in this deck carries a mark on this device —{" "}
            {summary.known} known, {summary.unknown} still learning. Shuffle
            and run it again, or review the still-learning cards; marks update
            in place and never earn credit.
          </>
        ) : (
          ""
        )}
      </p>
    </section>
  );
}

/* Marks snapshot, cached by the store's raw envelope so the
 * snapshot identity is stable between writes. */
const EMPTY_MARKS: Map<string, FlashcardMarkValue> = new Map();
let cachedMarksRaw: string | undefined = undefined;
let cachedMarks: Map<string, FlashcardMarkValue> = EMPTY_MARKS;

function subscribeMarks(onChange: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === PRACTICE_STATE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("pd-practice-state", onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("pd-practice-state", onChange);
  };
}

function getMarksSnapshot(): Map<string, FlashcardMarkValue> {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(PRACTICE_STATE_KEY);
  } catch {
    raw = null;
  }
  if ((raw ?? "") !== cachedMarksRaw) {
    cachedMarksRaw = raw ?? "";
    cachedMarks = currentFlashcardMarks();
  }
  return cachedMarks;
}

function getServerMarksSnapshot(): Map<string, FlashcardMarkValue> {
  return EMPTY_MARKS;
}
