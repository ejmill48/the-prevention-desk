/**
 * INTRO 4, Stage 4 — THE TWELVE-MONTH CLOCK: the branching
 * experience's pure graph + walker (Intro 1's scenario form,
 * Intros 2 + 3's later instances: the state machine lives
 * here as pure functions; the component renders state and
 * never scores in the render path).
 *
 * The standard (the draft's Stage 4 head): scene → pause →
 * decision → feedback → continue → debrief with sources →
 * teach-back; a wrong call replays from the decision point.
 * Captions, transcript, speed, and full text alternative
 * are standard.
 *
 * TEXT FENCE: the scene text, options, the B cards, and the
 * debrief are the draft's own printed words; the A/C branch
 * cards are composed from the draft's printed sentences
 * (its own branch descriptions, B3's printed doctrine, the
 * deck's printed trap) — the same fence Intros 1 + 2 + 3's
 * scenarios were built under. No new teaching text is
 * authored here.
 *
 * MEDIA NOTE: in the standard's full form the scene plays
 * as filmed segments. The Desk holds no such media (the
 * ruled media route: phone-shot + illustrated motion;
 * production scheduled with the classes; spend not
 * authorized), so the scene plays as drawn scene cards
 * carrying the draft's text, the commits, and the whys —
 * the player, the graph, and the replay are whole; the
 * filmed segments are the named media dependency.
 */

export type Intro4ScenarioNodeId = "scene" | "pp1" | "pp2" | "debrief";

export interface Intro4ScenarioCard {
  kind: "branch" | "lesson" | "narration" | "why";
  heading?: string;
  text: string;
}

export interface Intro4ScenarioState {
  node: Intro4ScenarioNodeId;
  /** The card showing after the last pick (branch play / why), if any. */
  card: Intro4ScenarioCard | null;
  /** Committed picks, in order — the debrief re-walks exactly these. */
  history: { node: Intro4ScenarioNodeId; pick: string }[];
  /** Wrong calls taken — each one replayed from its decision point. */
  replays: number;
  done: boolean;
}

export function intro4ScenarioStart(): Intro4ScenarioState {
  return { node: "scene", card: null, history: [], replays: 0, done: false };
}

export const SCENARIO_TITLE = "The Twelve-Month Clock";

export const SCENE_TEXT =
  "**Scene:** a newly hired inspector — diploma in hand, bureau job six weeks old — decides to pursue the CFI and opens the application the same afternoon.";

export const PP1_HEADING =
  "**Pause point 1 — before the application.** Her jurisdiction's job posting for her own position lists \"CFI-I or equivalent\" — and nobody has asked her bureau which credential the AHJ recognizes.";
export const PP1_QUESTION = "*Her first move?*";
export const PP1_OPTIONS: { id: string; label: string }[] = [
  { id: "a", label: "A: apply — the new CFI is the current credential, it must be the right one" },
  {
    id: "b",
    label:
      "B: ask first — NFPA's own page prints the caution: verify with the employer/AHJ whether the consolidated CFI or the existing CFI-I/II is appropriate, before the fee and the clock",
  },
  { id: "c", label: "C: wait a year to be safe" },
];

const PP1_B_CARD: Intro4ScenarioCard = {
  kind: "narration",
  heading: "B plays on",
  text: "The check costs a conversation and protects everything downstream — and it is asked before the fee and the clock.",
};
const PP1_A_CARD: Intro4ScenarioCard = {
  kind: "branch",
  heading: "The A branch — a fee and a clock on an uncounted credential",
  text: "Applying prices a $499 fee and a running clock spent on a credential her jurisdiction may not count — the new CFI is the current credential, and \"current\" is not the same question as \"recognized.\" The call returns to the decision point.",
};
const PP1_C_CARD: Intro4ScenarioCard = {
  kind: "branch",
  heading: "The C branch — what waiting buys",
  text: "Waiting buys nothing the check doesn't — and it costs a year of the recert cycle she isn't in. The check is a conversation, and it can happen this week. The call returns to the decision point.",
};

export const PP2_HEADING =
  "**Pause point 2 — month two.** Application approved; the clock is running. Her exam preparation is underway, but no one has discussed where her practicum's field activities will be performed, or who proctors them.";
export const PP2_QUESTION = "*The plan's next act?*";
export const PP2_OPTIONS: { id: string; label: string }[] = [
  { id: "a", label: "A: exam first, practicum after — sequential is simpler" },
  {
    id: "b",
    label:
      "B: plan the practicum now — its access and proctor are the long-lead items, and both halves share the one deadline",
  },
  { id: "c", label: "C: ask NFPA for an extension in advance, just in case" },
];

const PP2_B_CARD: Intro4ScenarioCard = {
  kind: "narration",
  heading: "B plays on",
  text: "B3's lesson as a calendar — the two currencies planned whole from approval day. The practicum's access and proctor arrangements are the long-lead items, and the two halves share the one clock.",
};
const PP2_A_CARD: Intro4ScenarioCard = {
  kind: "branch",
  heading: "The A branch — the month-nine arithmetic",
  text: "Run the arithmetic: a passed exam at month nine against an unstarted practicum — a passed exam with an unfinishable practicum inside the clock is not a credential. Replay from the decision point.",
};
const PP2_C_CARD: Intro4ScenarioCard = {
  kind: "branch",
  heading: "The C branch — what the documents promise",
  text: "The program documents promise a 12-month window — not an extension arranged in advance — and planning is what the window is for: the path is planned whole from application day. Replay from the decision point.",
};

export const DEBRIEF_INTRO =
  "**Debrief (with sources):** the decisions re-walked against NFPA's printed caution (the CFI page), the Overview's 12-month rule, and the practicum's 17-activity shape (4 · 2 · 8 · 3).";
export const DEBRIEF_TEACHBACK =
  "**Teach-back:** Stage 6 — state, in your own words, why the practicum is planned from application day and not after the exam.";

/**
 * One pick at the current node. Decision picks at pp1/pp2 walk
 * the graph (a wrong call shows its branch card and replays —
 * the state returns to the same decision point with `replays`
 * incremented); the scene advances on the "continue" pick; the
 * debrief closes on "continue". Pure: same inputs, same next
 * state.
 */
export function intro4ScenarioChoose(
  state: Intro4ScenarioState,
  pick: string,
): Intro4ScenarioState {
  const history = [...state.history, { node: state.node, pick }];
  switch (state.node) {
    case "scene":
      return { ...state, node: "pp1", card: null, history };
    case "pp1":
      if (pick === "b") return { ...state, node: "pp2", card: PP1_B_CARD, history };
      if (pick === "a")
        return { ...state, card: PP1_A_CARD, history, replays: state.replays + 1 };
      if (pick === "c")
        return { ...state, card: PP1_C_CARD, history, replays: state.replays + 1 };
      return state;
    case "pp2":
      if (pick === "b") return { ...state, node: "debrief", card: PP2_B_CARD, history };
      if (pick === "a")
        return { ...state, card: PP2_A_CARD, history, replays: state.replays + 1 };
      if (pick === "c")
        return { ...state, card: PP2_C_CARD, history, replays: state.replays + 1 };
      return state;
    case "debrief":
      return { ...state, card: null, history, done: true };
    default:
      return state;
  }
}

/* ------------------------------------------------------------------ */
/* Find It in the Set — the navigation exercise (Stage 4's second)    */
/* ------------------------------------------------------------------ */

export const NAV_EXERCISE_TITLE = "Find It in the Set — the navigation exercise";

export const NAV_EXERCISE_INTRO =
  "Three questions land on the candidate's desk. For each: **which book owns it, and what is your first move in that book?**";

export interface NavBook {
  id: string;
  label: string;
}

/** The set the exercise deals from — Stage 3's table plus the
 *  JPR source: the room set, FICE, and NFPA 1030 itself. */
export const NAV_BOOKS: NavBook[] = [
  { id: "1", label: "NFPA 1" },
  { id: "13", label: "NFPA 13" },
  { id: "25", label: "NFPA 25" },
  { id: "72", label: "NFPA 72" },
  { id: "101", label: "NFPA 101" },
  { id: "1030", label: "NFPA 1030, Ch. 7" },
  { id: "fice", label: "IFSTA FICE 9e" },
];

export interface NavRow {
  id: string;
  /** The draft's question, in its own words. */
  question: string;
  /** The books that own it — read off Stage 3's printed set
   *  (each book's printed job) and Stage 5's printed mission
   *  pairs, not invented. */
  books: string[];
  why: string;
}

export const NAV_EXERCISE_ROWS: NavRow[] = [
  {
    id: "intervals",
    question:
      "A warehouse's sprinkler system was installed to one standard and has been inspected and tested for a decade under another — which two books divide that labor, and which answers a question about the *testing intervals*?",
    books: ["13", "25"],
    why: "The labor divides exactly as the set prints it: NFPA 13 owns sprinkler installation, and NFPA 25 owns inspection, testing, and maintenance of water-based systems — so the testing intervals are NFPA 25's, and your first move is NFPA 25's geography, not your memory of the table.",
  },
  {
    id: "audibility",
    question: "A corridor's alarm audibility fails inspection — which book?",
    books: ["72"],
    why: "NFPA 72 — alarm and signaling: the book that owns audibility is the alarm book, and the set is small enough to know whole.",
  },
  {
    id: "egress",
    question:
      "A means-of-egress question on an existing occupancy — which book, and which umbrella code stands behind the field call?",
    books: ["101", "1"],
    why: "NFPA 101 — egress and life safety — answers the egress question; NFPA 1, the umbrella code of the field, stands behind the field call.",
  },
];

/** The exercise's why, as the draft prints it. */
export const NAV_EXERCISE_WHY =
  "The exercise's why is B2, practiced: the set is small enough to know whole, and knowing which book owns a question is the first half of answering it in two and a half minutes.";

/** Grade one navigation pick: correct when the picked set is
 *  exactly the row's owning set. Pure. */
export function navSetIsCorrect(row: NavRow, picked: string[]): boolean {
  return (
    picked.length === row.books.length && row.books.every((id) => picked.includes(id))
  );
}
