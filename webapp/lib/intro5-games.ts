/**
 * I-5 (MICRO), Stage 5 — Word Games: the four games' data and
 * pure models (the estate's game discipline: authored data
 * in, derived verdicts out; the components render state and
 * never score in the render path). Every string is the
 * draft's own printed words, or — for the name-that-part
 * whys and the water-path step whys — the draft's printed
 * sentences and fragments, composed as Intros 1 + 2 + 3 + 4's
 * decks composed theirs (named in the build record). The
 * micro's Stage 5 prints four games and no Challenge Mode
 * line — the face follows the text.
 */

import { INTRO5_MISCONCEPTION_LEDGER } from "./intro5";

/* ------------------------------------------------------------------ */
/* Name That Part — the riser-room walk dealt as cards                */
/* ------------------------------------------------------------------ */

export const NAME_THAT_PART_INTRO =
  "**Name That Part.** The riser-room walk dealt as cards: the description reads, you name the part —";

export interface NameThatPartEntry {
  /** The description, as the draft deals it. */
  description: string;
  /** The part, as the draft answers it. */
  part: string;
  /** The part's job, in the draft's printed words (V1/V3). */
  why: string;
}

export const NAME_THAT_PART: NameThatPartEntry[] = [
  {
    description: "the inlet the engine company pumps into",
    part: "FDC",
    why: "the inlet where the engine company pumps *in* to support the system",
  },
  {
    description: "the small pump that holds pressure so the big one sleeps",
    part: "jockey pump",
    why: "holding pressure against minor leaks so the big pump doesn't start for nothing",
  },
  {
    description: "the test orifice that pretends to be one sprinkler",
    part: "inspector's test connection",
    why: "a small test orifice that simulates one sprinkler flowing, to prove the alarm side works",
  },
  {
    description: "the trim ring at the ceiling",
    part: "escutcheon",
    why: "the trim ring where it passes through a ceiling",
  },
  {
    description: "the disc that shapes the spray",
    part: "deflector",
    why: "the disc that shapes the spray",
  },
];

/* ------------------------------------------------------------------ */
/* Wet or Dry? — scene calls                                          */
/* ------------------------------------------------------------------ */

export const WET_OR_DRY_INTRO = "**Wet or Dry?** Scene calls:";

export interface SystemTypeOption {
  id: string;
  label: string;
}

/** The four answers the game deals — V2's printed type names. */
export const SYSTEM_TYPES: SystemTypeOption[] = [
  { id: "wet", label: "Wet pipe" },
  { id: "dry", label: "Dry pipe" },
  { id: "preaction", label: "Preaction" },
  { id: "deluge", label: "Deluge" },
];

export interface WetOrDryEntry {
  scene: string;
  /** The answering type's id from SYSTEM_TYPES. */
  answer: string;
  /** The draft's printed gloss on the answer. */
  note: string;
}

export const WET_OR_DRY: WetOrDryEntry[] = [
  {
    scene: "an unheated parking garage in a cold state",
    answer: "dry",
    note: "air in the pipes, freeze bought off with delay",
  },
  {
    scene: "a data center where one accidental discharge is a disaster",
    answer: "preaction",
    note: "detection must agree",
  },
  {
    scene: "a paint-spray hazard where fire outruns single heads",
    answer: "deluge",
    note: "open heads, all at once",
  },
  {
    scene: "an ordinary office",
    answer: "wet",
    note: "water waiting, the common case",
  },
];

/* ------------------------------------------------------------------ */
/* Build the Water Path — the path, in the water's own order          */
/* ------------------------------------------------------------------ */

export const BUILD_THE_WATER_PATH_INTRO = "**Build the Water Path.** Deal the path in order:";

export const BUILD_THE_WATER_PATH_CLOSE =
  "A wrong order names where the water would actually stop.";

export interface SequenceStep {
  id: string;
  label: string;
  /** Why this step stands where it stands — the draft's
   *  printed words for this part of the path (V3 · the walk). */
  why: string;
}

export interface SequenceDeck {
  id: string;
  title: string;
  steps: SequenceStep[];
}

/** The water-path deck — Stage 3's walk, ordered. */
export const WATER_PATH_DECK: SequenceDeck = {
  id: "water-path",
  title: "The water path",
  steps: [
    {
      id: "supply",
      label: "supply",
      why: "the supply, at rest, is a static pressure on a gauge",
    },
    {
      id: "fire-pump",
      label: "fire pump",
      why: "the supply meets it when pressure needs help",
    },
    {
      id: "riser",
      label: "riser",
      why: "the vertical assembly where the system begins",
    },
    {
      id: "control-valve",
      label: "control valve",
      why: "the valve that can shut the system down — its position is supervised, because a closed control valve is the classic silent impairment",
    },
    {
      id: "alarm-valve",
      label: "alarm valve",
      why: "keeps water one-directional and reports flow",
    },
    {
      id: "branch-lines",
      label: "branch lines",
      why: "Out through the branch lines to the sprinklers",
    },
    {
      id: "sprinkler",
      label: "sprinkler",
      why: "waiting for one heat-responsive element to do the only moving the system ever asks of it",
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
export const MISCONCEPTION_DECK = INTRO5_MISCONCEPTION_LEDGER;
