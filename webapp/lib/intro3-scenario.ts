/**
 * INTRO 3, Stage 4 — THE WAREHOUSE CONVERSION: the branching
 * experience's pure graph + walker (Intro 1's scenario form,
 * Intro 2's second instance: the state machine lives here as
 * pure functions; the component renders state and never
 * scores in the render path).
 *
 * The standard (the draft's Stage 4 head): scene → pause →
 * decision → feedback → continue → debrief with sources →
 * teach-back; a wrong call replays from the decision point.
 * Captions, transcript, speed, and full text alternative are
 * standard.
 *
 * TEXT FENCE: the scene text, options, the B cards, and the
 * debrief are the draft's own printed words; the A/C branch
 * cards are composed from the draft's printed sentences (its
 * own branch descriptions, B1's and B2's printed doctrine,
 * the deck's printed routing call) — the same fence Intros
 * 1 + 2's scenarios were built under. No new teaching text
 * is authored here.
 *
 * MEDIA NOTE: in the standard's full form the scene plays as
 * filmed segments. The Desk holds no such media (the ruled
 * media route: phone-shot + illustrated motion; production
 * scheduled with the classes; spend not authorized), so the
 * scene plays as drawn scene cards carrying the draft's
 * text, the commits, and the whys — the player, the graph,
 * and the replay are whole; the filmed segments are the
 * named media dependency.
 */

export type Intro3ScenarioNodeId = "scene" | "pp1" | "pp2" | "debrief";

export interface Intro3ScenarioCard {
  kind: "branch" | "lesson" | "narration" | "why";
  heading?: string;
  text: string;
}

export interface Intro3ScenarioState {
  node: Intro3ScenarioNodeId;
  /** The card showing after the last pick (branch play / why), if any. */
  card: Intro3ScenarioCard | null;
  /** Committed picks, in order — the debrief re-walks exactly these. */
  history: { node: Intro3ScenarioNodeId; pick: string }[];
  /** Wrong calls taken — each one replayed from its decision point. */
  replays: number;
  done: boolean;
}

export function intro3ScenarioStart(): Intro3ScenarioState {
  return { node: "scene", card: null, history: [], replays: 0, done: false };
}

export const SCENARIO_TITLE = "The Warehouse Conversion";

export const SCENE_TEXT =
  "**Scene:** a change of occupancy: a Type III warehouse — masonry walls, wood-joist interior — becoming a furniture showroom with a storage mezzanine. You are the inspector-track learner walking it with the plan in hand.";

export const PP1_HEADING =
  "**Pause point 1 — the shell.** From the street you read brick walls and a parapet; inside, wood joists and a wood floor system.";
export const PP1_QUESTION = "*Call the construction.*";
export const PP1_OPTIONS: { id: string; label: string }[] = [
  { id: "a", label: "A: Type II — the masonry makes it noncombustible" },
  { id: "b", label: "B: Type III, ordinary — masonry exterior walls, combustible interior structure" },
  { id: "c", label: "C: Type V — it's wood inside" },
];

const PP1_B_CARD: Intro3ScenarioCard = {
  kind: "narration",
  heading: "B plays on",
  text: "the walls are the shell; the interior structure is the building's contribution to its own fire — ordinary construction, with the prediction B1 taught.",
};
const PP1_A_CARD: Intro3ScenarioCard = {
  kind: "branch",
  heading: "The A branch — replay the gradient",
  text: "What would \"noncombustible\" have required of the interior members? The walls are the shell — but the interior structure here is wood, and the fire lives inside a shell that outlasts it. The call returns to the decision point.",
};
const PP1_C_CARD: Intro3ScenarioCard = {
  kind: "branch",
  heading: "The C branch — what Type V would need",
  text: "What would Type V need the exterior walls to be? Wood — the frame's own material, the structure as fuel. These walls are masonry; the type is read from the shell and the interior together. The call returns to the decision point.",
};

export const PP2_HEADING =
  "**Pause point 2 — the plan disagrees.** The plan set shows steel beams at the mezzanine; the field shows laminated wood beams, and a row of fresh, unsealed penetrations through the rated corridor wall above the ceiling.";
export const PP2_QUESTION = "*What governs, and what do you write first?*";
export const PP2_OPTIONS: { id: string; label: string }[] = [
  { id: "a", label: "A: the plan — write the mezzanine as drawn" },
  {
    id: "b",
    label:
      "B: the building — the members that are there govern the read, and the penetrations are the first finding: rated time, spent at the openings",
  },
  { id: "c", label: "C: neither until the architect confirms" },
];

const PP2_B_CARD: Intro3ScenarioCard = {
  kind: "narration",
  heading: "B plays on",
  text: "B2's and B3's lessons in one act — the field read governs, and the rating's continuity outranks the framing question.",
};
const PP2_A_CARD: Intro3ScenarioCard = {
  kind: "branch",
  heading: "The A branch — a file for a building that doesn't exist",
  text: "The plan, written as drawn, prices out as a file that describes a building that doesn't exist — the carrying system you are rating and protecting is the one that is actually there. Replay from the decision point.",
};
const PP2_C_CARD: Intro3ScenarioCard = {
  kind: "branch",
  heading: "The C branch — the inspector's own observation",
  text: "Confirmation has its place — but the field read runs on the inspector's own observation: the members that are there govern, and the unsealed penetrations are the first finding, written from what you saw. Replay from the decision point.",
};

export const DEBRIEF_INTRO =
  "**Debrief (with sources):** the decisions re-walked against B1's gradient and B3's three questions (Essentials Ch. 4's frame), §7.4's field-inspection family (the read in the field), and §7.5's plans-review family (the read on paper) — the two reads, agreeing, are the job.";
export const DEBRIEF_TEACHBACK =
  "**Teach-back:** Stage 6 — state, in your own words, why a construction type is a prediction and not a label.";

/**
 * One pick at the current node. Decision picks at pp1/pp2 walk
 * the graph (a wrong call shows its branch card and replays —
 * the state returns to the same decision point with `replays`
 * incremented); the scene advances on the "continue" pick; the
 * debrief closes on "continue". Pure: same inputs, same next
 * state.
 */
export function intro3ScenarioChoose(
  state: Intro3ScenarioState,
  pick: string,
): Intro3ScenarioState {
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
/* Read the Chain — the routing exercise (Stage 4's second exercise)  */
/* ------------------------------------------------------------------ */

export const CHAIN_EXERCISE_INTRO = "Three learners, one chain.";

export interface ChainLearner {
  id: "a" | "b" | "c";
  label: string;
}

/** The three learners, as the draft prints them. */
export const CHAIN_LEARNERS: ChainLearner[] = [
  {
    id: "a",
    label: "A brand-new candidate, no position yet, deciding whether the inspector direction is for them.",
  },
  {
    id: "b",
    label: "An inspector seven months into a prevention bureau, invited to apply for the next resident offering.",
  },
  {
    id: "c",
    label: "A company officer who does in-service inspections on shift.",
  },
];

export interface ChainRouteRow {
  id: string;
  /** The draft's routing question, in its own words. */
  question: string;
  /** The learners the question routes to — read off Stage 3's
   *  printed chain (its audience line, its layer lines) and
   *  the deck's printed routing call. */
  correct: ("a" | "b" | "c")[];
  why: string;
}

export const CHAIN_EXERCISE_ROWS: ChainRouteRow[] = [
  {
    id: "self-study",
    question: "Who starts at the self-study layer — and at which course?",
    correct: ["a"],
    why: "The self-study layer is where a beginner belongs: Q0751 + Q0368 on the ICS base — the routing call the deck prints for a candidate with no position.",
  },
  {
    id: "audience",
    question: "Who is R0390's audience, exactly as its page prints it?",
    correct: ["b", "c"],
    why: "The printed audience names both: code-enforcement inspectors and officers with at least six months in the position (seven months stands inside it), and suppression company officers doing in-service enforcement.",
  },
  {
    id: "desk-step",
    question: "Whose next Desk step is the FI-I preparation?",
    correct: ["a"],
    why: "The candidate's — the Desk's layer is the exam-keyed, specific-requirements layer (exam 66's code basis), taken beside the self-study; the resident seat is the later step.",
  },
];

/** The exercise's why, as the draft prints it. */
export const CHAIN_EXERCISE_WHY =
  "The exercise's why is the unit's honest center, practiced: the chain only works if each learner is sent to the step built for them.";

/** Grade one routing: correct when the picked set is exactly
 *  the row's routed set. Pure. */
export function chainRouteIsCorrect(row: ChainRouteRow, picked: string[]): boolean {
  return (
    picked.length === row.correct.length &&
    row.correct.every((id) => picked.includes(id))
  );
}
