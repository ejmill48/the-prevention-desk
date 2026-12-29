import type { CertSlug } from "./types";
import decksJson from "../data/subject-decks.json";

/**
 * Subject decks — flashcard deck loading (server side), on the IBC
 * Module decks' pattern (lib/ibc-flashcards-data.ts): a deck of
 * record seats VERBATIM from its staged file of record into
 * data/subject-decks.json (provenance: data/subject-decks-manifest.json
 * — the staged file's sha256 recorded at seating), in the estate
 * flashcard form (d · q · a · w · c) extended with the A2-05 fields
 * (sourceItem · subject · reviewStatus) that carry the seed proof's
 * grain at the seat. Each card is one bank item in the Desk's
 * review-card shape: the stem under its deck-label eyebrow; the back
 * is the correct option, the item's own explanation, and its citation.
 *
 * Server-side only, like lib/ibc-flashcards-data.ts: entitled
 * surfaces read a deck AFTER the canSystem gate passes, so an
 * unentitled response never serializes card data. A subject deck is
 * bank-seeded Exam System content, so it takes the cert's own system
 * gate — the IBC precedent's reasoning, not the starter decks'
 * member-free exception (that family is the free sample draw).
 */

export interface SubjectCard {
  d: string;
  q: string;
  a: string;
  w: string;
  c: string;
  sourceItem: string;
  subject: string;
  reviewStatus: string;
}

export interface SubjectDeck {
  name: string;
  color: string;
  cards: SubjectCard[];
}

/** The registry: deck slug → the (cert, subject) seat it answers to.
 *  A (cert, subject) pair with no entry has no deck — its face 404s,
 *  exactly as a non-IBC cert 404s at the module decks' face. */
export const SUBJECT_DECK_SEATS: Record<
  string,
  { cert: CertSlug; subject: string }
> = {
  "fi2-administration": { cert: "fi2", subject: "administration" },
};

const DECKS = decksJson as unknown as Record<string, SubjectDeck>;

/** The deck's pile-store slug in the shared flashcards store — keyed
 *  distinctly from the cert starter decks and the IBC module decks
 *  so subject piles never share a schedule with either family. */
export function subjectDeckPileSlug(slug: string): string {
  return `subject-${slug}`;
}

export function subjectDeck(slug: string): SubjectDeck | undefined {
  return DECKS[slug];
}

/** Resolve a (cert, subject) pair to its seated deck, if one stands. */
export function subjectDeckFor(
  cert: string,
  subject: string,
): { slug: string; deck: SubjectDeck } | undefined {
  for (const [slug, seat] of Object.entries(SUBJECT_DECK_SEATS)) {
    if (seat.cert === cert && seat.subject === subject) {
      const deck = DECKS[slug];
      if (deck) return { slug, deck };
    }
  }
  return undefined;
}
