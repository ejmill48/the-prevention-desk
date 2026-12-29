"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { renderInlineText } from "@/lib/companion-render";
import { persistVerified } from "@/lib/device-stores";
import { useHydrated } from "@/lib/use-hydrated";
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
  const hydrated = useHydrated();
  const raw = useSyncExternalStore(
    subscribeNever,
    () => {
      /* CX3d D1/D3: a blocked read is a named state, never a fresh
         deck; the sentinel keeps it distinct from no record. */
      try {
        return window.localStorage.getItem(INTRO5_CARDS_LS_KEY);
      } catch {
        return "\u0000blocked";
      }
    },
    () => null,
  );
  const [local, setLocal] = useState<string | null>(null);
  const effective = local ?? raw;

  /* CX3d D1: corrupt bytes name themselves and are never collapsed
     to a fresh deck or overwritten without an explicit reset. */
  const readState: "ok" | "corrupt" | "blocked" =
    effective === "\u0000blocked"
      ? "blocked"
      : effective === null || effective === ""
        ? "ok"
        : (() => {
            try {
              const parsed: unknown = JSON.parse(effective);
              return parsed && typeof parsed === "object" && !Array.isArray(parsed)
                ? "ok"
                : "corrupt";
            } catch {
              return "corrupt";
            }
          })();
  const store: Intro5CardStore = useMemo(() => {
    if (readState !== "ok" || !effective) return {};
    return JSON.parse(effective) as Intro5CardStore;
  }, [effective, readState]);
  const [announce, setAnnounce] = useState("");
  const [alert, setAlert] = useState("");

  const queue = useMemo(() => intro5SessionQueue(store, today()), [store]);
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const cardId = queue[pos];
  const card = INTRO5_FLASHCARDS.find((c) => c.id === cardId);
  const reviewed = Object.keys(store).length;

  function rate(rating: Intro5Rating) {
    if (!cardId) return;
    /* CX3d D1: the rating advances the session only on a verified
       write (exact-match readback, same key and shape as before);
       a failed write keeps this card up for retry and withdraws
       the spaced-return claim in a pre-existing alert. */
    const next = rateIntro5Card(store, cardId, rating, today());
    const serialized = JSON.stringify(next);
    const verdict = persistVerified(INTRO5_CARDS_LS_KEY, serialized);
    if (verdict !== "VERIFIED_SAVED") {
      setAlert(
        verdict === "UNKNOWN"
          ? "That rating could not be verified as saved on this device, so whether it is recorded is uncertain. Reload this page to see what is actually saved, then rate the card again."
          : "That rating was not saved on this device, so it is not recorded and no spaced return is scheduled from it. Check this browser's storage settings, then rate the card again.",
      );
      return;
    }
    setAlert("");
    setLocal(serialized);
    setFlipped(false);
    setPos((p) => p + 1);
    setAnnounce(
      pos + 1 >= queue.length
        ? "Rating saved on this device. Session complete — every card due today has been walked."
        : "Rating saved on this device. Next card.",
    );
  }

  function resetDeck() {
    /* CX3d D1: explicit reset choice for a corrupt record — the
       only path that overwrites it, and only on this tap. */
    const verdict = persistVerified(INTRO5_CARDS_LS_KEY, "{}");
    if (verdict !== "VERIFIED_SAVED") {
      setAlert(
        "The unreadable deck record could not be cleared on this device, so it is still stored as it was. Check this browser's storage settings, then try again.",
      );
      return;
    }
    setAlert("");
    setLocal("{}");
    setPos(0);
    setFlipped(false);
    setAnnounce("Deck reset on this device. A fresh deck is ready.");
  }

  return (
    <div>
      <p>{renderInlineText(INTRO5_FLASHCARD_INTRO, "fc5-intro")}</p>
      <p className="labnote">{renderInlineText(INTRO5_FLASHCARD_SCHEDULING, "fc5-sched")}</p>
      {/* CX3d D2/D4: pre-existing status + alert regions — flip,
          rating advance, dealt-for-today and save failures fill
          these; nothing mounts together with its message. */}
      <p className="sr-only" role="status">
        {announce ||
          (hydrated && readState === "ok" && !card
            ? "Session complete. Every card due today has been walked."
            : "")}
      </p>
      <p role="alert" className="labnote">
        {alert}
      </p>
      {!hydrated ? (
        <div className="labcard" aria-busy="true">
          <p>Loading your saved deck from this device…</p>
        </div>
      ) : readState === "blocked" ? (
        <div className="labcard">
          <p>
            This browser would not let the deck read its saved ratings, so your saved deck was
            not touched and no fresh deck is shown in its place. Check this browser&apos;s storage
            settings, then reload this page.
          </p>
          <button type="button" className="gbtn" onClick={() => window.location.reload()}>
            Reload this page
          </button>
        </div>
      ) : readState === "corrupt" ? (
        <div className="labcard">
          <p>
            The saved deck record on this device could not be read, so it has not been changed
            or overwritten. Resetting clears that record and starts a fresh deck; nothing else
            on this device is touched.
          </p>
          <button type="button" className="gbtn" onClick={resetDeck}>
            Reset this deck and start fresh
          </button>
        </div>
      ) : card ? (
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
            <button
              type="button"
              className="gbtn"
              onClick={() => {
                setFlipped(true);
                setAnnounce("Answer shown. Rate this card.");
              }}
            >
              Turn the card
            </button>
          )}
        </div>
      ) : (
        <div className="labcard">
          <p>
            <strong>Session complete.</strong> Every card due today has been walked; the engine
            spaces the next pass from your ratings. The deck waits here whenever you return.
          </p>
          <button
            type="button"
            className="gbtn ghost"
            onClick={() => {
              setPos(0);
              setFlipped(false);
              setAnnounce("Walking the queue again. First card.");
            }}
          >
            Walk the queue again
          </button>
        </div>
      )}
    </div>
  );
}
