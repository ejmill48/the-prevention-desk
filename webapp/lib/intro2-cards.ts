/**
 * INTRO 2 — the flashcard set's scheduling: the standing FSRS-6
 * core (lib/fsrs.ts) under the fusion posture (the FSRS × Miss
 * Deck Fusion's flashcard half — Research and Intelligence Spec,
 * Oct 26, 2026; §2.2's grade mapping), applied to THIS deck.
 * Intro 1's cards module is the pattern of record; this is the
 * second instance of the form, not a second invention.
 *
 * The deck does NOT run the old RD-2 ladder (lib/retention.ts):
 * every rating is an FSRS review event through reviewFsrs, the
 * same function the Miss Deck's events and Intro 1's deck run —
 * one memory model under every deck, and neither the Miss
 * Deck's nor Intro 1's store or scheduling is touched by
 * anything here (separate device-local key, separate records).
 *
 * THE RATING MAP: the draft's self-rating is three-way —
 * Know it / Almost / Need to review — and the model's grades
 * carry it directly: Know it → Good (3) · Almost → Hard (2) ·
 * Need to review → Again (1). Ratings move the return, exactly
 * as the draft prints: Almost and Need to review come back
 * sooner, and mastery is spaced repeat-correct, never
 * one-and-done.
 *
 * State is device-local (the deck family's house pattern), one
 * record per card: its FSRS state + the day it comes due. Due
 * is a whole local day — a member's due day is a promise, never
 * a dice roll (the core's own rule; fuzzing stays off).
 */

import {
  reviewFsrs,
  type FsrsRating,
  type FsrsState,
} from "./fsrs";
import { INTRO2_FLASHCARDS } from "./intro2";

export const INTRO2_CARDS_LS_KEY = "pd_intro2_cards_v1";

export type Intro2Rating = "know" | "almost" | "review";

export const INTRO2_RATING_LABELS: Record<Intro2Rating, string> = {
  know: "Know it",
  almost: "Almost",
  review: "Need to review",
};

export function fsrsRatingFor(rating: Intro2Rating): FsrsRating {
  switch (rating) {
    case "know":
      return 3;
    case "almost":
      return 2;
    case "review":
      return 1;
  }
}

export interface Intro2CardRecord {
  fsrs: FsrsState;
  /** Local day string ("YYYY-MM-DD") the card comes due. */
  due: string;
}

export type Intro2CardStore = Record<string, Intro2CardRecord>;

/** Add whole days to a local day string (the core's day math is
 *  UTC-anchored on the same strings — lib/fsrs.ts dayDiff). */
export function addDays(day: string, days: number): string {
  const [y, m, d] = day.split("-").map(Number);
  const t = new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1) + days * 86_400_000);
  const mm = String(t.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(t.getUTCDate()).padStart(2, "0");
  return `${t.getUTCFullYear()}-${mm}-${dd}`;
}

/** Apply one self-rating to one card: an FSRS review event,
 *  through the core, returning the card's new record. */
export function rateIntro2Card(
  store: Intro2CardStore,
  cardId: string,
  rating: Intro2Rating,
  today: string,
): Intro2CardStore {
  const prev = store[cardId]?.fsrs ?? null;
  const { state, intervalDays } = reviewFsrs(prev, fsrsRatingFor(rating), today);
  return {
    ...store,
    [cardId]: { fsrs: state, due: addDays(today, intervalDays) },
  };
}

/** Cards due today or earlier, in deck order. */
export function intro2DueCards(store: Intro2CardStore, today: string): string[] {
  return INTRO2_FLASHCARDS.filter((c) => {
    const r = store[c.id];
    return r !== undefined && r.due <= today;
  }).map((c) => c.id);
}

/** Cards never yet rated, in deck order. */
export function intro2NewCards(store: Intro2CardStore): string[] {
  return INTRO2_FLASHCARDS.filter((c) => store[c.id] === undefined).map((c) => c.id);
}

/**
 * The session queue: due cards lead (the standing deck
 * discipline — spaced returns come first), then the new cards
 * in deck order. A card rated today is not re-dealt today (its
 * interval is at least one whole day under the day-granular
 * projection) — reviews are served from due entries, which is
 * what keeps the F-3 grain ruling's bound intact.
 */
export function intro2SessionQueue(store: Intro2CardStore, today: string): string[] {
  return [...intro2DueCards(store, today), ...intro2NewCards(store)];
}
