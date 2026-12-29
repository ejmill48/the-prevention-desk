/**
 * INTRO 1 — the flashcard set's scheduling: the standing FSRS-6
 * core (lib/fsrs.ts) under the fusion posture (the FSRS × Miss
 * Deck Fusion's flashcard half — Research and Intelligence Spec,
 * Oct 26, 2026; §2.2's grade mapping), applied to THIS deck.
 *
 * The deck does NOT run the old RD-2 ladder (lib/retention.ts):
 * every rating is an FSRS review event through reviewFsrs, the
 * same function the Miss Deck's events run — one memory model
 * under both decks, and the Miss Deck's own store and scheduling
 * are untouched by anything here.
 *
 * THE RATING MAP: the rewrite's self-rating is three-way —
 * Know it / Almost / Need to review — and the model's grades
 * carry it directly: Know it → Good (3) · Almost → Hard (2) ·
 * Need to review → Again (1). (The fusion's §2.2 mapped the old
 * player's binary sort onto Good/Again; the middle grade is the
 * model's own Hard, which is what "Almost" says.) Ratings move
 * the return, exactly as the rewrite prints: Almost and Need to
 * review come back sooner, and a mastered card is one answered
 * right over spaced returns, not once.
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
import { INTRO1_FLASHCARDS } from "./intro1";

export const INTRO1_CARDS_LS_KEY = "pd_intro1_cards_v1";

export type Intro1Rating = "know" | "almost" | "review";

export const INTRO1_RATING_LABELS: Record<Intro1Rating, string> = {
  know: "Know it",
  almost: "Almost",
  review: "Need to review",
};

export function fsrsRatingFor(rating: Intro1Rating): FsrsRating {
  switch (rating) {
    case "know":
      return 3;
    case "almost":
      return 2;
    case "review":
      return 1;
  }
}

export interface Intro1CardRecord {
  fsrs: FsrsState;
  /** Local day string ("YYYY-MM-DD") the card comes due. */
  due: string;
}

export type Intro1CardStore = Record<string, Intro1CardRecord>;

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
export function rateIntro1Card(
  store: Intro1CardStore,
  cardId: string,
  rating: Intro1Rating,
  today: string,
): Intro1CardStore {
  const prev = store[cardId]?.fsrs ?? null;
  const { state, intervalDays } = reviewFsrs(prev, fsrsRatingFor(rating), today);
  return {
    ...store,
    [cardId]: { fsrs: state, due: addDays(today, intervalDays) },
  };
}

/** Cards due today or earlier, in deck order. */
export function intro1DueCards(store: Intro1CardStore, today: string): string[] {
  return INTRO1_FLASHCARDS.filter((c) => {
    const r = store[c.id];
    return r !== undefined && r.due <= today;
  }).map((c) => c.id);
}

/** Cards never yet rated, in deck order. */
export function intro1NewCards(store: Intro1CardStore): string[] {
  return INTRO1_FLASHCARDS.filter((c) => store[c.id] === undefined).map((c) => c.id);
}

/**
 * The session queue: due cards lead (the standing deck
 * discipline — spaced returns come first), then the new cards
 * in deck order. A card rated today is not re-dealt today (its
 * interval is at least one whole day under the day-granular
 * projection) — reviews are served from due entries, which is
 * what keeps the F-3 grain ruling's bound intact.
 */
export function intro1SessionQueue(store: Intro1CardStore, today: string): string[] {
  return [...intro1DueCards(store, today), ...intro1NewCards(store)];
}
