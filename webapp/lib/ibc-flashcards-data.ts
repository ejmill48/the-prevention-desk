import type { IbcCert } from "./ibc";
import decksJson from "../data/ibc-flashcards.json";

/**
 * IBC Module — flashcard deck loading (server side). The decks are
 * generated verbatim from the approved module pools by
 * scripts/build-ibc-flashcards-data.mjs (provenance:
 * data/ibc-flashcards-manifest.json — source sha256s verified against
 * data/questions/ibc-module-manifest.json at generation time). Each
 * card is one pool item in the Desk's review-card shape: the stem
 * under its subsection eyebrow; the back is the correct option, the
 * item's own explanation, and its citation.
 *
 * Server-side only, like lib/ibc-data.ts: entitled surfaces read a
 * deck AFTER the canSystem gate passes, so an unentitled response
 * never serializes card data.
 */

export interface IbcFlashDeck {
  name: string;
  color: string;
  cards: { d: string; q: string; a: string; w: string; c: string }[];
}

const DECKS = decksJson as unknown as Record<IbcCert, IbcFlashDeck>;

/** The deck's pile-store slug in the shared flashcards store — keyed
 *  distinctly from the six cert starter decks so module piles and
 *  starter piles never share a schedule. */
export function ibcDeckSlug(cert: IbcCert): string {
  return `ibc-${cert}`;
}

export function ibcFlashDeck(cert: IbcCert): IbcFlashDeck {
  return DECKS[cert];
}
