/**
 * INTRO 3, Stage 5 — Knowledge Games: the four games' data and
 * pure models (the estate's game discipline: authored data in,
 * derived verdicts out; the components render state and never
 * score in the render path). Every string is the draft's own
 * printed words, or — for the sequence deck's step whys — the
 * draft's printed sentences composed as Intros 1 + 2's decks
 * composed theirs (named in the build record).
 */

import { INTRO3_MISCONCEPTION_LEDGER } from "./intro3";

/* ------------------------------------------------------------------ */
/* The spine game — place the building on its type                    */
/* ------------------------------------------------------------------ */

export const SPINE_GAME_INTRO =
  "**The spine game — place the building on its type.** Five buildings, five types; the why is the gradient, not the name.";

export interface TypeGameEntry {
  building: string;
  /** A type id from TYPE_GAME_TYPES. */
  type: string;
  why: string;
}

export const TYPE_GAME: TypeGameEntry[] = [
  {
    building: "A protected high-rise frame — rated steel and concrete throughout",
    type: "t1",
    why: "the structure is protected against its own fire exposure; the gradient's anchored end.",
  },
  {
    building: "A big-box store — masonry walls, unprotected steel bar-joist roof",
    type: "t2",
    why: "the frame contributes no fuel — and no rating either; B1's warehouse.",
  },
  {
    building: "A brick warehouse with wood joists and floors",
    type: "t3",
    why: "masonry shell, combustible interior — the showroom of Stage 4.",
  },
  {
    building: "A post-and-beam lodge — massive timbers, heavy plank decking",
    type: "t4",
    why: "mass is the mechanism — char forms on the surface and the member keeps carrying.",
  },
  {
    building: "A wood-stud house, framing and finishes",
    type: "t5",
    why: "the structure is the fuel load's first item.",
  },
];

/** The placement choices — B1's five, in the gradient's order. */
export const TYPE_GAME_TYPES: { id: string; label: string }[] = [
  { id: "t1", label: "Type I — fire-resistive" },
  { id: "t2", label: "Type II — noncombustible" },
  { id: "t3", label: "Type III — ordinary" },
  { id: "t4", label: "Type IV — heavy timber" },
  { id: "t5", label: "Type V — wood frame" },
];

/* ------------------------------------------------------------------ */
/* Match the Mission — chain step ↔ the learner it is built for       */
/* ------------------------------------------------------------------ */

export const MATCH_THE_MISSION_INTRO =
  "**Match the Mission.** Chain step ↔ the learner it is built for:";

export const MATCH_THE_MISSION: { step: string; learner: string }[] = [
  {
    step: "Q0751",
    learner: "the beginner building the literacy (and every accepted R0390 student, as pre-course)",
  },
  {
    step: "Q0368",
    learner: "the same reader, for fire behavior in the dwelling that dominates the work",
  },
  {
    step: "the Desk's FI-I prep",
    learner: "the candidate facing exam 66's code basis",
  },
  { step: "Q0218", learner: "the R0391-bound inspector" },
  { step: "R0390", learner: "the inspector with six months in position" },
  { step: "R0391", learner: "the same, for the systems layer" },
];

/* ------------------------------------------------------------------ */
/* Build the Sequence — the chain, in the Academy's order             */
/* ------------------------------------------------------------------ */

export const BUILD_THE_SEQUENCE_FENCE =
  "*Fence printed on the game: the chain as the Academy sequences it, no invented steps.*";

export const BUILD_THE_SEQUENCE_INTRO = "Order the path from a shuffled deal:";

export const BUILD_THE_SEQUENCE_CLOSE =
  "A wrong order names which presupposition it breaks — each layer assumes the last.";

export interface SequenceStep {
  id: string;
  label: string;
  /** Why this step stands where it stands — the draft's
   *  printed sentences for this step of the chain. */
  why: string;
}

export interface SequenceDeck {
  id: string;
  title: string;
  steps: SequenceStep[];
}

/** The chain deck — the path itself, ordered. */
export const CHAIN_SEQUENCE_DECK: SequenceDeck = {
  id: "chain",
  title: "The chain — the Academy's order",
  steps: [
    {
      id: "ics-base",
      label: "Q0462/Q0463",
      why: "the base — the ICS-100-level and ICS-200-level self-study courses, free through NFA Online; for resident applications, a chief's signature attests them.",
    },
    {
      id: "self-study",
      label: "Q0751 + Q0368",
      why: "the prerequisites — the construction course and its fire-behavior companion; the self-study layer is where a beginner belongs.",
    },
    {
      id: "desk-layer",
      label: "the Desk's FI-I/CFI preparation",
      why: "the Desk's layer — the exam-keyed, specific-requirements layer the federal courses expressly do not teach.",
    },
    {
      id: "water-step",
      label: "Q0218",
      why: "the water step — the required pre-course for R0391, taken after the principles layer it serves.",
    },
    {
      id: "resident",
      label: "R0390/R0391",
      why: "the resident layer — a later step, for a working inspector: at least six months in the position is R0390's audience line.",
    },
  ],
};

/** Grade one dealt order against the deck: correct when the
 *  dealt ids stand in the deck's own order. Pure. */
export function sequenceIsOrdered(deck: SequenceDeck, dealtIds: string[]): boolean {
  return (
    dealtIds.length === deck.steps.length &&
    deck.steps.every((s, i) => dealtIds[i] === s.id)
  );
}

/* ------------------------------------------------------------------ */
/* Find the Misconception — Stage 3's ledger is the deck              */
/* ------------------------------------------------------------------ */

export const FIND_THE_MISCONCEPTION_INTRO =
  "**Find the Misconception.** Stage 3's ledger is the deck — call sound-or-ledger, and state the correction.";

/** The deck is the ledger itself — re-exported under the
 *  game's name so the face reads one module. */
export const MISCONCEPTION_DECK = INTRO3_MISCONCEPTION_LEDGER;

/* ------------------------------------------------------------------ */
/* Challenge Mode                                                     */
/* ------------------------------------------------------------------ */

export const CHALLENGE_MODE_LINE =
  "**Challenge Mode** carries all four, untimed as the standard form, timed on the learner's election.";
