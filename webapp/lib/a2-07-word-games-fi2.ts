import setJson from "../data/audit-decks/a2-07-word-games-fi2.json";

/**
 * A2-07 (Audit Wave, Batch 1) — the Word Games FI-II SET: twelve
 * term cards for Fire Inspector II, extending the Nov 9 Word Games
 * stock (175 entries across seven bank sets) with the FI-II bank's
 * set, taken under the stock's extraction rule exactly as PLI
 * sustained it: a term enters only where a bank item's keyed
 * option or stem states the term's meaning. This set's clue form
 * is the battery's strongest — every card's clue IS its locus
 * item's explanation verbatim (q · w byte-equal to the item's
 * explanation, c byte-equal to its citation, reviewStatus
 * byte-equal to the item's own; PLI's check re-ran the battery
 * clean 12 of 12 over the live bank).
 *
 * CONTENT OF RECORD: the Division's staged artifact (files/Audit
 * Wave - A2-07 WORD GAMES FI-II SET (Staged) - 2026-11-10.json ·
 * 11,371 B · sha256 0549d23d…) is copied BYTE-IDENTICAL at
 * data/audit-decks/a2-07-word-games-fi2.json — ingested, never
 * re-authored. Game forms per the stock's rule: term-match +
 * definition-recall on all twelve; no term-construction (every
 * taken term is multi-word, so none qualifies for the fill form).
 *
 * THE NINE NO-LOCUS TERMS DO NOT SEAT: BACKFLOW · PREACTION ·
 * JOCKEY · DELUGE · SPANNER · DRYPIPE · WETPIPE · EMBER ·
 * FIREESCAPE take zero entries at exact-name grain — none is
 * keyed or defined anywhere in the FI-II bank. (Several serve in
 * the crossword / word-search glossary stock of
 * lib/word-games.server.ts; that served stock is a separate
 * record and is not disturbed by this seating.) One cross-set
 * retention is disclosed, not smoothed: Class IA flammable
 * liquid also stands in the stock's FI-I set (fi1-087) — the
 * sets are bank-keyed per track, and FI-II keys the term on its
 * own item (fi2-030) with its own explanation.
 *
 * STOCK TOTAL: with this set seated, the Word Games stock
 * stands at 187 entries across eight bank sets (the Nov 9
 * stock's 175 + these 12). The bank is unmoved by this seating
 * (fi2.json · 55,494 B · sha256 171d7aa0… · 56 items). State:
 * seated as the FI-II set of the Word Games stock behind PLI's
 * check; consumption by a face rides the pipeline's next
 * composition.
 */

export interface WordGamesFi2Card {
  d: string;
  q: string;
  a: string;
  w: string;
  c: string;
  sourceItem: string;
  reviewStatus: string;
}

export interface WordGamesFi2Set {
  /** The set's name — "Fire Inspector II", verbatim. */
  name: string;
  /** The set's color, verbatim. */
  color: string;
  cards: WordGamesFi2Card[];
}

export type WordGameForm = "term-match" | "definition-recall" | "term-construction";

const DATA = setJson as unknown as {
  fi2: WordGamesFi2Set;
  forms: { fi2: Record<string, WordGameForm[]> };
};

/** The FI-II set of the Word Games stock, as staged. */
export const FI2_WORD_GAMES_SET: WordGamesFi2Set = DATA.fi2;

/** The 12 term cards, flat, in artifact order. */
export const FI2_WORD_GAMES_CARDS: WordGamesFi2Card[] = DATA.fi2.cards;

/** The game forms per term — term-match + definition-recall on all twelve. */
export const FI2_WORD_GAMES_FORMS: Record<string, WordGameForm[]> = DATA.forms.fi2;

export function fi2WordGameCard(term: string): WordGamesFi2Card | undefined {
  return DATA.fi2.cards.find((card) => card.a === term);
}
