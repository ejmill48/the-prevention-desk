"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { renderInlineText } from "@/lib/companion-render";
import { persistVerified } from "@/lib/device-stores";
import { useHydrated } from "@/lib/use-hydrated";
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

/* CX3d D1: corrupt bytes name themselves and are never collapsed
   to a fresh deck or overwritten without an explicit reset. */
function parseStore(raw: string | null): {
  store: Intro1CardStore;
  readState: "ok" | "corrupt" | "blocked";
} {
  if (raw === "\u0000blocked") return { store: {}, readState: "blocked" };
  if (raw === null || raw === "") return { store: {}, readState: "ok" };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed))
      return { store: parsed as Intro1CardStore, readState: "ok" };
  } catch {
    /* falls to corrupt below */
  }
  return { store: {}, readState: "corrupt" };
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
  const hydrated = useHydrated();
  const rawStore = useSyncExternalStore(
    subscribeNever,
    () => {
      /* CX3d D1/D3: a blocked read is a named state, never a fresh deck. */
      try {
        return window.localStorage.getItem(INTRO1_CARDS_LS_KEY);
      } catch {
        return "\u0000blocked";
      }
    },
    () => null,
  );
  const [local, setLocal] = useState<Intro1CardStore | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [today] = useState(localToday);
  const parsed = parseStore(rawStore);
  const store = local ?? parsed.store;
  const readState = local ? "ok" : parsed.readState;
  const [announce, setAnnounce] = useState("");
  const [alert, setAlert] = useState("");

  function setStore(next: Intro1CardStore): boolean {
    /* CX3d D1: verified write only (exact-match readback, same key
       and shape); the session advances only when the rating is
       provably recorded, else the card stays up for retry. */
    const verdict = persistVerified(INTRO1_CARDS_LS_KEY, JSON.stringify(next));
    if (verdict !== "VERIFIED_SAVED") {
      setAlert(
        verdict === "UNKNOWN"
          ? "That rating could not be verified as saved on this device, so whether it is recorded is uncertain. Reload this page to see what is actually saved, then rate the card again."
          : "That rating was not saved on this device, so it is not recorded and no spaced return is scheduled from it. Check this browser's storage settings, then rate the card again.",
      );
      return false;
    }
    setAlert("");
    setLocal(next);
    return true;
  }

  function resetDeck() {
    /* CX3d D1: explicit reset choice for a corrupt record. */
    const verdict = persistVerified(INTRO1_CARDS_LS_KEY, "{}");
    if (verdict !== "VERIFIED_SAVED") {
      setAlert(
        "The unreadable deck record could not be cleared on this device, so it is still stored as it was. Check this browser's storage settings, then try again.",
      );
      return;
    }
    setAlert("");
    setLocal({});
    setFlipped(false);
    setAnnounce("Deck reset on this device. A fresh deck is ready.");
  }

  const queue = useMemo(() => intro1SessionQueue(store, today), [store, today]);
  const currentId = queue[0];
  const card = INTRO1_FLASHCARDS.find((c) => c.id === currentId);
  const reviewedCount = Object.keys(store).length;

  function rate(rating: Intro1Rating) {
    if (!currentId) return;
    const next = rateIntro1Card(store, currentId, rating, today);
    if (!setStore(next)) return;
    setFlipped(false);
    setAnnounce(
      intro1SessionQueue(next, today).length === 0
        ? "Rating saved on this device. The set is fully dealt for today."
        : "Rating saved on this device. Next card.",
    );
  }

  return (
    <div>
      <p>{renderInlineText(INTRO1_FLASHCARD_INTRO, "fc-intro")}</p>
      {/* CX3d D2/D4: pre-existing status + alert regions — flip,
          rating advance, dealt-for-today and save failures fill
          these; nothing mounts together with its message. */}
      <p className="sr-only" role="status">
        {announce ||
          (hydrated && readState === "ok" && !card
            ? "The set is fully dealt for today — every card rated, nothing due."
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
