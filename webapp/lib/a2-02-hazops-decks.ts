import decksJson from "../data/audit-decks/a2-02-hazmat-operations.json";

/**
 * A2-02 (Audit Wave, Batch 1) — the HazMat Operations SUBJECT
 * DECKS: seven decks partitioning the Operations bank's original
 * 50 items (hazops-001…050) by the NFPA 470 taxonomy's subjects,
 * so the Operations learner can drill by subject — the study move
 * every other track supports (Part 1 G-25 / R3-M3: the subjects
 * existed only at subsection grain, in 13 orthographic variants,
 * and no subject deck could be formed from the field as it stood).
 *
 * CONTENT OF RECORD: the Division's staged artifact (files/Audit
 * Wave - A2-02 HAZMAT OPERATIONS SUBJECT DECKS (Staged) -
 * 2026-11-10.json · 47,605 B · sha256 1e25f625…) is copied
 * BYTE-IDENTICAL at data/audit-decks/a2-02-hazmat-operations.json
 * — ingested, never re-authored. Every card is a verbatim seed of
 * its bank item: q · a · w · c equal the item's stem · keyed
 * option · explanation · citation, and each card's `subject`
 * equals the item's bank `subsection` string exactly. The deck
 * partition derives from the cards' `d` labels in artifact order
 * (§7.2 ×8 · §7.3 ×9 · §7.4 ×9 · §7.5 ×8 · §7.6 ×6 · §9.2 ×6 ·
 * §9.6 ×4 = 50); deck slugs key on the NFPA section.
 *
 * PLI's CHECK AND RULINGS (Nov 10, 2026) sustain the decks whole
 * at seven (seed proof 50 of 50) and rule the two carriage
 * questions this seating executes:
 *  - THE ERG FENCE does not bind verbatim seeds of passed bank
 *    stock: hazops-001 · 002 · 004 seed as passed, and the decks
 *    print 50 cards, not 47. hazops-011 seeds as passed stock;
 *    its stale-note conform rides the next-touch register on its
 *    own line, neither re-opened nor discharged here.
 *  - NO NORMALIZATION AT THIS BUILD: the bank's 13 subsection
 *    orthographic variants seat exactly as audited. PLI ruled
 *    normalization to the majority forms ("(ERG performance)"
 *    parenthetical · "Mission-specific") at the next Operations
 *    field touch, as a string conform with no content byte
 *    moving; the decks copy the bank, never the reverse, and
 *    follow it at that touch.
 *
 * The bank is unmoved by this seating (hazmat-operations.json ·
 * 237,476 B · sha256 85fa939f… · 150 items). State: seated as the
 * track's deck data of record behind PLI's check; consumption by
 * a face rides the pipeline's next composition.
 */

export interface HazopsSubjectCard {
  d: string;
  q: string;
  a: string;
  w: string;
  c: string;
  sourceItem: string;
  subject: string;
  reviewStatus: string;
}

export interface HazopsSubjectDeck {
  /** The deck's slug, keyed on its NFPA 470 section (e.g. "hazops-7-2"). */
  slug: string;
  /** The deck's name — the cards' `d` label, verbatim. */
  name: string;
  cards: HazopsSubjectCard[];
}

const CARDS = decksJson as unknown as HazopsSubjectCard[];

/** The 50 seeded cards, flat, in artifact order. */
export const HAZOPS_SUBJECT_CARDS: HazopsSubjectCard[] = CARDS;

function slugFor(deckName: string): string {
  const m = /§(\d+)\.(\d+)/.exec(deckName);
  if (m) return `hazops-${m[1]}-${m[2]}`;
  return `hazops-${deckName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

function partition(cards: HazopsSubjectCard[]): HazopsSubjectDeck[] {
  const decks: HazopsSubjectDeck[] = [];
  const byName = new Map<string, HazopsSubjectDeck>();
  for (const card of cards) {
    let deck = byName.get(card.d);
    if (!deck) {
      deck = { slug: slugFor(card.d), name: card.d, cards: [] };
      byName.set(card.d, deck);
      decks.push(deck);
    }
    deck.cards.push(card);
  }
  return decks;
}

/** The seven subject decks, in artifact (taxonomy) order. */
export const HAZOPS_SUBJECT_DECKS: HazopsSubjectDeck[] = partition(CARDS);

export function hazopsSubjectDeck(slug: string): HazopsSubjectDeck | undefined {
  return HAZOPS_SUBJECT_DECKS.find((deck) => deck.slug === slug);
}
