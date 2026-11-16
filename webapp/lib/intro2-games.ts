/**
 * INTRO 2, Stage 5 — Knowledge Games: the four games' data and
 * pure models (the estate's game discipline: authored data in,
 * derived verdicts out; the components render state and never
 * score in the render path). Every string is the draft's own
 * printed words.
 *
 * THE HONEST SQUARE: the spine game's eighth card (§7.3.3)
 * has NO chapter home — its correct placement is the no-door
 * square (NO_DOOR below). That is the pin pack's §7.3.3 rule
 * in game form: no Academy door, no invented door; the
 * textbook and the bank carry it.
 *
 * NAMED GAP — Build the Sequence's second deck: the draft
 * names the deck ("then order §7.5.5's world: the hose service
 * test's place in the maintenance year, from Ch. 6's frame")
 * but enumerates no step cards for it, and no validated step
 * list for the hose service test stands in the passed text.
 * The deck is therefore carried below as a NAMED deck with no
 * cards (HOSE_SEQUENCE_DECK) — it builds when a passed step
 * list exists; nothing is invented here to fill it.
 */

import { INTRO2_MISCONCEPTION_LEDGER } from "./intro2";

/* ------------------------------------------------------------------ */
/* The spine game — with the honest square                            */
/* ------------------------------------------------------------------ */

export const SPINE_GAME_INTRO =
  "**The spine game — with the honest square.** Place the Ch. 7 JPR on the FF-II chapter where this track teaches it — one card has no chapter door on this path, and placing it on the **no-door square** is the correct play.";

/** The no-door square's id — §7.3.3's correct placement. */
export const NO_DOOR = "no-door";
export const NO_DOOR_LABEL = "The no-door square";

export interface SpineGameEntry {
  jpr: string;
  /** A chapter id from SPINE_GAME_CHAPTERS, or NO_DOOR. */
  chapter: string;
  why: string;
}

export const SPINE_GAME: SpineGameEntry[] = [
  {
    jpr: "§7.3.2 — Coordinate an interior attack",
    chapter: "ch1",
    why: "coordination is the incident-scene craft; LCAN lives in this chapter (p. 39).",
  },
  {
    jpr: "§7.3.1 — Ignitable-liquid fire, with foam",
    chapter: "ch4",
    why: "the chapter's title is the JPR's family.",
  },
  {
    jpr: "§7.3.4 — Flammable-gas cylinder fire",
    chapter: "ch4",
    why: "the gas half of the same chapter.",
  },
  {
    jpr: "§7.3.5 — Protect evidence of origin and cause",
    chapter: "ch5",
    why: "protection is the fireground end of the origin discipline.",
  },
  {
    jpr: "§7.4.1 — Vehicle extrication",
    chapter: "ch3",
    why: "named in the chapter's title.",
  },
  {
    jpr: "§7.5.5 — Annual service test on fire hose",
    chapter: "ch6",
    why: "the testing trade's chapter.",
  },
  {
    jpr: "§7.5.1 — Fire safety survey",
    chapter: "ch7",
    why: "the survey is risk-reduction fieldwork.",
  },
  {
    jpr: "§7.3.3 — Operate a thermal imager",
    chapter: NO_DOOR,
    why: "no Academy course map claims it and no Washington sheet carries it — the textbook and the bank carry it whole, and the honest play is to say so.",
  },
];

/** The spine game's placement choices (the six chapter homes
 *  the deck deals, plus the no-door square). */
export const SPINE_GAME_CHAPTERS: { id: string; label: string }[] = [
  { id: "ch1", label: "Chapter 1, Incident Scene Operations" },
  { id: "ch3", label: "Chapter 3, Technical Rescue Support and Vehicle Extrication Operations" },
  { id: "ch4", label: "Chapter 4, Foam Fire Fighting, Liquid Fires, and Gas Fires" },
  { id: "ch5", label: "Chapter 5, Fire Origin and Cause Determination" },
  { id: "ch6", label: "Chapter 6, Maintenance and Testing Responsibilities" },
  { id: "ch7", label: "Chapter 7, Community Risk Reduction" },
  { id: NO_DOOR, label: NO_DOOR_LABEL },
];

/* ------------------------------------------------------------------ */
/* Match the Mission — JPR ↔ the bank Area that tests it              */
/* ------------------------------------------------------------------ */

export const MATCH_THE_MISSION_INTRO =
  "**Match the Mission.** JPR ↔ the bank Area that tests it: §7.3.4 → Area 2 · §7.3.1 → Area 3 · §7.4.1 → Area 4 · §7.3.5 → Area 6 · §7.5.5 → Area 7 · §7.5.1 → Area 8 · §7.2.1 → Area 10.";

export const MATCH_THE_MISSION: { jpr: string; area: number }[] = [
  { jpr: "§7.3.4", area: 2 },
  { jpr: "§7.3.1", area: 3 },
  { jpr: "§7.4.1", area: 4 },
  { jpr: "§7.3.5", area: 6 },
  { jpr: "§7.5.5", area: 7 },
  { jpr: "§7.5.1", area: 8 },
  { jpr: "§7.2.1", area: 10 },
];

/* ------------------------------------------------------------------ */
/* Build the Sequence — validated forms only                          */
/* ------------------------------------------------------------------ */

export const BUILD_THE_SEQUENCE_FENCE =
  "*Fence printed on the game: validated forms only.*";

export const BUILD_THE_SEQUENCE_INTRO =
  "The deck of record here is **LCAN itself** — order the report (Location · Conditions · Actions · Needs) from a shuffled deal, then order §7.5.5's world: the hose service test's place in the maintenance year, from Ch. 6's frame. A wrong order names what the form puts there, and why the order is the substance.";

export interface SequenceStep {
  id: string;
  label: string;
  /** Why this step stands where it stands in the order — read
   *  when a wrong order names what the form puts there. */
  why: string;
}

export interface SequenceDeck {
  id: string;
  title: string;
  steps: SequenceStep[];
}

/** The LCAN deck — the report itself, ordered. The position
 *  whys are B2's printed sentences. */
export const LCAN_SEQUENCE_DECK: SequenceDeck = {
  id: "lcan",
  title: "LCAN — the report, in order",
  steps: [
    {
      id: "location",
      label: "Location",
      why: "It leads with Location — where you are — because every later word is spent by someone who must first find you.",
    },
    {
      id: "conditions",
      label: "Conditions",
      why: "The conditions they face — second, because the receiver who knows where you are can now spend them.",
    },
    {
      id: "actions",
      label: "Actions",
      why: "The actions they are taking — what the crew is doing while the rescue forms.",
    },
    {
      id: "needs",
      label: "Needs",
      why: "The needs they are calling for — the ask the whole report was built to deliver.",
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

/**
 * The hose-test deck — NAMED, NOT BUILT (see the header): the
 * draft names this deck and its frame (Ch. 6) but the passed
 * text carries no validated step list for §7.5.5's service
 * test, so no cards stand here. The deck builds from a passed
 * step list when one exists; the LCAN deck above is Stage 5's
 * playable sequence deck.
 */
export const HOSE_SEQUENCE_DECK = {
  id: "hose-service-test",
  title: "§7.5.5 — the hose service test's place in the maintenance year (Ch. 6's frame)",
  steps: [] as SequenceStep[],
  built: false as const,
};

/* ------------------------------------------------------------------ */
/* Find the Misconception — Stage 3's ledger is the deck              */
/* ------------------------------------------------------------------ */

export const FIND_THE_MISCONCEPTION_INTRO =
  "**Find the Misconception.** Stage 3's ledger is the deck — call sound-or-ledger, and state the correction.";

/** The deck is the ledger itself — re-exported under the
 *  game's name so the face reads one module. */
export const MISCONCEPTION_DECK = INTRO2_MISCONCEPTION_LEDGER;

/* ------------------------------------------------------------------ */
/* Challenge Mode                                                     */
/* ------------------------------------------------------------------ */

export const CHALLENGE_MODE_LINE =
  "**Challenge Mode** carries all four, untimed as the standard form, timed on the learner's election.";
