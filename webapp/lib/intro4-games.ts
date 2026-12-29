/**
 * INTRO 4, Stage 5 — Knowledge Games: the four games' data and
 * pure models (the estate's game discipline: authored data in,
 * derived verdicts out; the components render state and never
 * score in the render path). Every string is the draft's own
 * printed words, or — for the sequence deck's step whys — the
 * draft's printed sentences composed as Intros 1 + 2 + 3's
 * decks composed theirs (named in the build record).
 */

import { INTRO4_MISCONCEPTION_LEDGER } from "./intro4";

/* ------------------------------------------------------------------ */
/* The spine game — place the family                                  */
/* ------------------------------------------------------------------ */

export const SPINE_GAME_INTRO =
  "**The spine game — place the family.** Four families, their weights, and their practicum shares; the why is the credential's center of gravity.";

export interface FamilyGameEntry {
  family: string;
  /** The stats line's id from FAMILY_GAME_STATS. */
  stats: string;
  why: string;
}

/** The families in the draft's printed spine order — Field
 *  first, as the credential's center of gravity reads. */
export const FAMILY_GAME: FamilyGameEntry[] = [
  {
    family: "§7.4 Field Inspection",
    stats: "field",
    why: "the job in buildings leads every measure the program publishes.",
  },
  {
    family: "§7.2 Administration",
    stats: "admin",
    why: "the paperwork spine — second by weight, and what makes the field work defensible.",
  },
  {
    family: "§7.5 Plans Review",
    stats: "plans",
    why: "the job on paper — Intro 3's construction read, examined.",
  },
  {
    family: "§7.3 Legal",
    stats: "legal",
    why: "smallest by count, foundational by kind — the authority the other families stand on.",
  },
];

/** The stats lines the game deals — each family's JPR count,
 *  exam weight, and practicum share, as the draft prints them. */
export const FAMILY_GAME_STATS: { id: string; label: string }[] = [
  { id: "field", label: "16 JPRs · 55% of the exam · 8 of 17 practicum activities" },
  { id: "admin", label: "7 JPRs · 24% · 4 activities" },
  { id: "plans", label: "6 JPRs · 16% · 3 activities" },
  { id: "legal", label: "3 JPRs · 5% · 2 activities" },
];

/* ------------------------------------------------------------------ */
/* Match the Mission — question ↔ the book that owns it               */
/* ------------------------------------------------------------------ */

export const MATCH_THE_MISSION_INTRO =
  "**Match the Mission.** Question ↔ the book that owns it:";

export const MATCH_THE_MISSION: { question: string; book: string }[] = [
  { question: "a sprinkler installation detail", book: "NFPA 13" },
  { question: "that system's inspection and testing intervals", book: "NFPA 25 (2023, as keyed)" },
  { question: "alarm audibility and signaling", book: "NFPA 72" },
  { question: "egress in an existing occupancy", book: "NFPA 101" },
  { question: "the umbrella field call behind them", book: "NFPA 1" },
  { question: "the job requirement being examined", book: "NFPA 1030, Ch. 7" },
  { question: "the manual you study but may not carry in", book: "IFSTA FICE 9e" },
];

/* ------------------------------------------------------------------ */
/* Build the Sequence — the path, in the program's own order          */
/* ------------------------------------------------------------------ */

export const BUILD_THE_SEQUENCE_FENCE =
  "*Fence printed on the game: the program's own order, no invented steps.*";

export const BUILD_THE_SEQUENCE_INTRO = "Deal the path in order:";

export const BUILD_THE_SEQUENCE_CLOSE =
  "A wrong order names what it breaks — the AHJ card played after the application is the Stage 4 error, dealt as a game.";

export interface SequenceStep {
  id: string;
  label: string;
  /** Why this step stands where it stands — the draft's
   *  printed sentences for this step of the path. */
  why: string;
}

export interface SequenceDeck {
  id: string;
  title: string;
  steps: SequenceStep[];
}

/** The path deck — the candidate's walk, ordered. */
export const PATH_SEQUENCE_DECK: SequenceDeck = {
  id: "path",
  title: "The path — the program's own order",
  steps: [
    {
      id: "ahj-check",
      label: "verify the credential with your AHJ",
      why: "NFPA prints the caution itself: verify with your employer or your authority having jurisdiction whether this certification — or the existing CFI-I / CFI-II — is the appropriate one for you — and the check comes before the application.",
    },
    {
      id: "apply",
      label: "apply (the clock starts at approval)",
      why: "one clock: 12 months from application approval to pass the exam and complete the practicum.",
    },
    {
      id: "prepare",
      label: "prepare (the bank, the set, the navigation)",
      why: "the track's preparation — the cfi bank and the set, learned as one navigation skill.",
    },
    {
      id: "exam",
      label: "sit the exam",
      why: "72 multiple-choice questions, 3 hours, open book — the official printed versions of the listed codes and standards are the only references allowed in the room.",
    },
    {
      id: "practicum",
      label: "complete the practicum inside the same window",
      why: "17 activities on the same Chapter 7 JPRs — performed, documented in a practicum workbook, attested by a proctor, submitted through NFPA's portal, and reviewed by NFPA staff.",
    },
    {
      id: "certification",
      label: "certification",
      why: "the credential, its fee, and its verdict are NFPA's.",
    },
    {
      id: "cycle",
      label: "the 3-year, 60-point cycle",
      why: "the certification then maintains itself on a 3-year cycle, 60 points of documented professional development.",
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
export const MISCONCEPTION_DECK = INTRO4_MISCONCEPTION_LEDGER;

/* ------------------------------------------------------------------ */
/* Challenge Mode                                                     */
/* ------------------------------------------------------------------ */

export const CHALLENGE_MODE_LINE =
  "**Challenge Mode** carries all four, untimed as the standard form, timed on the learner's election.";
