"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { renderInlineText } from "@/lib/companion-render";
import {
  INTRO1_FLASHCARD_INTRO,
  INTRO1_FLASHCARD_SCHEDULING,
  INTRO1_FLASHCARDS,
} from "@/lib/intro1";
import {
  INTRO1_CARDS_LS_KEY,
  INTRO1_RATING_LABELS,
  intro1SessionQueue,
  rateIntro1Card,
  type Intro1CardStore,
  type Intro1Rating,
} from "@/lib/intro1-cards";

/**
 * INTRO 1's flashcard set — 18 typed cards, the rewrite's set
 * whole, scheduled by the standing FSRS-6 core (lib/fsrs.ts)
 * through lib/intro1-cards.ts: every rating is an FSRS review
 * event; due cards lead the session; Almost and Need to review
 * come back sooner; mastery is spaced returns, never one right
 * answer. NOT the old RD-2 ladder — FlashcardsPlayer and
 * lib/retention.ts are untouched, and the Miss Deck's own
 * scheduling is untouched.
 *
 * Device-local by the deck family's house pattern: the store
 * is this device's localStorage, never a server attempt.
 */

function localToday(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

function parseStore(raw: string | null): Intro1CardStore {
  try {
    const parsed = JSON.parse(raw ?? "{}") as Intro1CardStore;
    if (parsed && typeof parsed === "object") return parsed;
  } catch {
    /* a fresh deck */
  }
  return {};
}

/* The deck record is an outside system the render mirrors: its
   raw string is read through useSyncExternalStore (empty on
   the server and through hydration) and applied during the
   post-hydration re-render — the estate's T7 cure form, the
   same first paint the mount effects produced. Own writes are
   held in a local override and recognized by content. */
function subscribeNever(): () => void {
  return () => {};
}

export default function Intro1Flashcards() {
  const rawStore = useSyncExternalStore(
    subscribeNever,
    () => window.localStorage.getItem(INTRO1_CARDS_LS_KEY),
    () => null,
  );
  const [local, setLocal] = useState<Intro1CardStore | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [today] = useState(localToday);
  const store = local ?? parseStore(rawStore);

  function setStore(next: Intro1CardStore) {
    setLocal(next);
    try {
      window.localStorage.setItem(INTRO1_CARDS_LS_KEY, JSON.stringify(next));
    } catch {
      /* the deck simply doesn't persist */
    }
  }

  const queue = useMemo(() => intro1SessionQueue(store, today), [store, today]);
  const currentId = queue[0];
  const card = INTRO1_FLASHCARDS.find((c) => c.id === currentId);
  const reviewedCount = Object.keys(store).length;

  function rate(rating: Intro1Rating) {
    if (!currentId) return;
    setStore(rateIntro1Card(store, currentId, rating, today));
    setFlipped(false);
  }

  return (
    <div>
      <p>{renderInlineText(INTRO1_FLASHCARD_INTRO, "fc-intro")}</p>
      {card ? (
        <div className="labcard">
          <p className="labnote">
            {card.kind} · {reviewedCount} of {INTRO1_FLASHCARDS.length} cards in rotation ·{" "}
            {queue.length} in this session (due cards lead)
          </p>
          <div className="fc-card">
            <p className="fc-front">{renderInlineText(card.front, `fc-f-${card.id}`)}</p>
            {flipped ? (
              /* The back carries its own class (.fc-reveal), never the
                 shared .fc-back: that class is the FlashcardsPlayer
                 rig's counter-rotation, correct only inside its
                 flipped .fc-inner — borrowed bare, it mirrored this
                 deck's every back (QA pin, Nov 14, 2026). */
              <p className="fc-reveal">{renderInlineText(card.back, `fc-b-${card.id}`)}</p>
            ) : null}
          </div>
          {!flipped ? (
            <button type="button" className="gbtn" onClick={() => setFlipped(true)}>
              Turn the card
            </button>
          ) : (
            <div className="fc-actions" role="group" aria-label="Rate this card">
              {(Object.keys(INTRO1_RATING_LABELS) as Intro1Rating[]).map((r) => (
                <button key={r} type="button" className="gbtn" onClick={() => rate(r)}>
                  {INTRO1_RATING_LABELS[r]}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="labcard">
          <p>
            The set is fully dealt for today — every card rated, nothing due. Spaced returns are
            the schedule: a mastered card is one answered right over spaced returns, not once.
          </p>
        </div>
      )}
      <p className="labnote">{renderInlineText(INTRO1_FLASHCARD_SCHEDULING, "fc-sched")}</p>
    </div>
  );
}
