"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { renderInlineText } from "@/lib/companion-render";
import {
  INTRO5_FLASHCARD_INTRO,
  INTRO5_FLASHCARD_SCHEDULING,
  INTRO5_FLASHCARDS,
} from "@/lib/intro5";
import {
  INTRO5_CARDS_LS_KEY,
  INTRO5_RATING_LABELS,
  intro5SessionQueue,
  rateIntro5Card,
  type Intro5CardStore,
  type Intro5Rating,
} from "@/lib/intro5-cards";

/**
 * I-5's flashcard set — the family's flashcard form (Intros
 * 1 + 2 + 3 + 4's sets are the pattern of record): the
 * draft's twenty typed cards (Recall · Comparison ·
 * Application · Recognition) — the vocabulary set itself —
 * in the engine of record: FSRS-6 over the member's
 * three-way rating, walked as a session queue (due-then-new),
 * the store device-local and never reported
 * (lib/intro5-cards.ts is the pure core; the intro5-cards
 * smoke proves its math).
 *
 * The store is an outside system the render mirrors, read
 * through useSyncExternalStore (empty on the server and
 * through hydration), applied at the post-hydration
 * re-render — the estate's T7 cure form. Own writes ride a
 * local override recognized by content.
 */

function subscribeNever(): () => void {
  return () => {};
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function Intro5Flashcards() {
  const raw = useSyncExternalStore(
    subscribeNever,
    () => window.localStorage.getItem(INTRO5_CARDS_LS_KEY),
    () => null,
  );
  const [local, setLocal] = useState<string | null>(null);
  const effective = local ?? raw;

  const store: Intro5CardStore = useMemo(() => {
    try {
      const parsed = JSON.parse(effective ?? "") as Intro5CardStore;
      if (parsed && typeof parsed === "object") return parsed;
    } catch {
      /* a fresh store */
    }
    return {};
  }, [effective]);

  const queue = useMemo(() => intro5SessionQueue(store, today()), [store]);
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const cardId = queue[pos];
  const card = INTRO5_FLASHCARDS.find((c) => c.id === cardId);
  const reviewed = Object.keys(store).length;

  function rate(rating: Intro5Rating) {
    if (!cardId) return;
    try {
      const next = rateIntro5Card(store, cardId, rating, today());
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(INTRO5_CARDS_LS_KEY, serialized);
      setLocal(serialized);
    } catch {
      /* the rating simply doesn't persist */
    }
    setFlipped(false);
    setPos((p) => p + 1);
  }

  return (
    <div>
      <p>{renderInlineText(INTRO5_FLASHCARD_INTRO, "fc5-intro")}</p>
      <p className="labnote">{renderInlineText(INTRO5_FLASHCARD_SCHEDULING, "fc5-sched")}</p>
      {card ? (
        <div className="labcard">
          <p className="labnote">
            {card.kind} · Card {pos + 1} of {queue.length} this session · {reviewed} of{" "}
            {INTRO5_FLASHCARDS.length} rated so far
          </p>
          <p>
            <strong>{renderInlineText(card.front, "fc5-front")}</strong>
          </p>
          {flipped ? (
            <>
              <p>{renderInlineText(card.back, "fc5-back")}</p>
              <div className="labchips" role="group" aria-label="Rate this card">
                {(Object.keys(INTRO5_RATING_LABELS) as Intro5Rating[]).map((r) => (
                  <button key={r} type="button" className="optbtn" onClick={() => rate(r)}>
                    {INTRO5_RATING_LABELS[r]}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <button type="button" className="gbtn" onClick={() => setFlipped(true)}>
              Turn the card
            </button>
          )}
        </div>
      ) : (
        <div className="labcard">
          <p role="status">
            <strong>Session complete.</strong> Every card due today has been walked; the engine
            spaces the next pass from your ratings. The deck waits here whenever you return.
          </p>
          <button
            type="button"
            className="gbtn ghost"
            onClick={() => {
              setPos(0);
              setFlipped(false);
            }}
          >
            Walk the queue again
          </button>
        </div>
      )}
    </div>
  );
}
