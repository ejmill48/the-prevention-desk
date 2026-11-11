import deckJson from "../data/audit-decks/a2-04-hazmat-technician-tranche-1.json";

/**
 * A2-04 (Audit Wave, Batch 2) — the HazMat Technician TRANCHE 1
 * DECK: the track's first study form, 40 cards seeded mechanically
 * from the PLI-verified Tranche 1 stock in the estate's flashcard
 * shape (d = the item's subsection string exactly · q = stem ·
 * a = the keyed option · w = explanation · c = citation), in bank
 * order.
 *
 * CONTENT OF RECORD: the Division's staged artifact (files/Audit
 * Wave - A2-04 HAZMAT TECHNICIAN TRANCHE 1 DECK (Staged) -
 * 2026-11-10.json · 27,766 B · sha256 9d65a3d4…) is copied
 * BYTE-IDENTICAL at data/audit-decks/a2-04-hazmat-technician-
 * tranche-1.json — ingested, never re-authored. Authoring record:
 * Division, Nov 10, 2026 (joint A2-04 + A2-16 record, af4f602e…).
 *
 * VERIFICATION CHAIN: the tranche verified at the Gate T-1 grain
 * 40 of 40 (PLI's G-28 filing, f41a9ff5…); the deck sustained
 * whole at PLI's check (seed proof reproduced 40 of 40 at PLI);
 * the tranche then BANKED at App (hazmat-technician.json ·
 * 44,238 B · sha256 5b6e2894…) and PLI's re-verification of the
 * banking landing (carriage 40 of 40, confinement exact, the tell
 * account true on the landed bytes) RELEASED this seating. The
 * seed proof re-runs against the BANKED bytes at this seating:
 * the banking moved exactly the 40 reviewStatus fields (staged →
 * eric-approved) and no content field, so every card stands
 * byte-equal to its banked item on all five carried fields —
 * proven by this seating's harness, not assumed from the staged
 * proof.
 *
 * The deck carries no status of its own and moves none: it is a
 * seeding of banked, verified stock. The bank is unmoved by this
 * seating (5b6e2894…). State: seated as the track's deck data of
 * record behind the released chain; consumption by a face rides
 * the pipeline's next composition.
 */

export interface HaztechCard {
  d: string;
  q: string;
  a: string;
  w: string;
  c: string;
}

export interface HaztechDeck {
  deckId: string;
  cert: string;
  title: string;
  seedRule: string;
  sourceBank: string;
  sourceBankPin: string;
  cards: HaztechCard[];
}

const DECK = deckJson as unknown as HaztechDeck;

/** The Tranche 1 deck of record, whole as staged. */
export const HAZTECH_TRANCHE1_DECK: HaztechDeck = DECK;

/** The 40 seeded cards, flat, in bank order. */
export const HAZTECH_TRANCHE1_CARDS: HaztechCard[] = DECK.cards;
