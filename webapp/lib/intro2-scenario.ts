/**
 * INTRO 2, Stage 4 — THE COORDINATED ATTACK — AND THE CALL YOU
 * HOPE NEVER COMES: the branching experience's pure graph +
 * walker (the Mayday discipline, and Intro 1's scenario form:
 * the state machine lives here as pure functions; the component
 * renders state and never scores in the render path).
 *
 * The standard (the draft's Stage 4 head): scene → pause →
 * decision → feedback → continue → debrief with sources →
 * teach-back; a wrong call replays from the decision point.
 * Captions, transcript, speed, and full text alternative are
 * standard.
 *
 * TEXT FENCE: the scene text, options, and debrief are the
 * draft's own printed words; the branch cards are composed
 * from the draft's printed sentences (its own branch
 * descriptions, B1's and B2's check-whys) — the same fence
 * Intro 1's scenario was built under. No new teaching text is
 * authored here.
 *
 * MEDIA NOTE: in the standard's full form the scene plays as
 * filmed segments. The Desk holds no such media (no
 * video-production route stands — the feasibility read of
 * record), so the scene plays as drawn scene cards carrying
 * the draft's text, the commits, and the whys — the player,
 * the graph, and the replay are whole; the filmed segments
 * are the named media dependency.
 */

export type Intro2ScenarioNodeId = "scene" | "pp1" | "pp2" | "debrief";

export interface Intro2ScenarioCard {
  kind: "branch" | "lesson" | "narration" | "why";
  heading?: string;
  text: string;
}

export interface Intro2ScenarioState {
  node: Intro2ScenarioNodeId;
  /** The card showing after the last pick (branch play / why), if any. */
  card: Intro2ScenarioCard | null;
  /** Committed picks, in order — the debrief re-walks exactly these. */
  history: { node: Intro2ScenarioNodeId; pick: string }[];
  /** Wrong calls taken — each one replayed from its decision point. */
  replays: number;
  done: boolean;
}

export function intro2ScenarioStart(): Intro2ScenarioState {
  return { node: "scene", card: null, history: [], replays: 0, done: false };
}

export const SCENARIO_TITLE = "The Coordinated Attack — and the call you hope never comes";

export const SCENE_TEXT =
  "**Scene:** a working fire in a single-family residence. You are the FF-II coordinating the attack: the engine crew is making the hallway, ventilation is standing by on the roof, a search crew is at the door.";

export const PP1_HEADING =
  "**Pause point 1 — the roof team calls ready; the line is not yet charged.**";
export const PP1_QUESTION = "*Your call?*";
export const PP1_OPTIONS: { id: string; label: string }[] = [
  { id: "a", label: "A: vent now — the fire needs the lift" },
  { id: "b", label: "B: hold the vent until water is ready and the crews' positions are known" },
  { id: "c", label: "C: vent the opposite end instead" },
];

const PP1_B_CARD: Intro2ScenarioCard = {
  kind: "narration",
  heading: "B plays on",
  text: "The sequence completes as one act — water, vent, search timed to each other (§7.3.2 performed as written).",
};
const PP1_A_CARD: Intro2ScenarioCard = {
  kind: "branch",
  heading: "The A branch — the vent goes early",
  text: "Intro 1's lesson replays at crew scale — the path drawn through the hallway crew. Performing your own part early is Level I instinct; holding it for the whole is the Level II requirement. The call returns to the decision point.",
};
const PP1_C_CARD: Intro2ScenarioCard = {
  kind: "branch",
  heading: "The C branch — the opposite end",
  text: "What does the opposite-end vent do to the path the attack is using? The opening is made on the vent crew's timing, not the attack's — and §7.3.2 is the coordination itself: the attack is one act, and its parts are timed to each other. Replay from the decision point.",
};

export const PP2_HEADING =
  "**Pause point 2 — mid-attack, a MAYDAY:** a search firefighter, disoriented, second floor. The transmission comes in hurried and partial: conditions, a need for a ladder — and no clear location.";
export const PP2_QUESTION = "*What does the coordinator do with a partial call?*";
export const PP2_OPTIONS: { id: string; label: string }[] = [
  { id: "a", label: "A: wait for a cleaner transmission" },
  {
    id: "b",
    label:
      "B: act on what the LCAN frame says is missing — call for the Location, dispatch the rescue to the last known area, keep the attack coordinated around the rescue",
  },
  { id: "c", label: "C: pull all crews out immediately" },
];

const PP2_B_CARD: Intro2ScenarioCard = {
  kind: "narration",
  heading: "B plays on",
  text: "The missing element is named, requested by name, and the incident reorganizes around the answer — the LCAN discipline working from the receiver's side.",
};
const PP2_A_CARD: Intro2ScenarioCard = {
  kind: "branch",
  heading: "The A branch — the price of the wait",
  text: "The wait is priced in the currency B2 taught: time and search area — without Location, the rescue starts from a building instead of a room. LCAN's order is not etiquette — Location first is what makes Conditions, Actions, and Needs spendable. Replay from the decision point.",
};
const PP2_C_CARD: Intro2ScenarioCard = {
  kind: "branch",
  heading: "The C branch — the uncoordinated withdrawal",
  text: "Walk what an uncoordinated withdrawal costs the trapped crew's air and the attack's position — and what a coordinated one looks like instead: the rescue dispatched, the attack kept coordinated around it, the missing element requested by name. Replay from the decision point.",
};

export const DEBRIEF_INTRO =
  "**Debrief (with sources):** the decisions re-walked against §7.3.2 (coordination as the examined act), LCAN (Essentials FF-II Ch. 1, p. 39 — Location leads), and the bench behind them (the coordinated-attack set, course/103's family, as further study).";
export const DEBRIEF_TEACHBACK =
  "**Teach-back:** Stage 6 — state, in your own words, what a complete LCAN call buys the coordinator.";

/**
 * One pick at the current node. Decision picks at pp1/pp2 walk
 * the graph (a wrong call shows its branch card and replays —
 * the state returns to the same decision point with `replays`
 * incremented); the scene advances on the "continue" pick; the
 * debrief closes on "continue". Pure: same inputs, same next
 * state.
 */
export function intro2ScenarioChoose(
  state: Intro2ScenarioState,
  pick: string,
): Intro2ScenarioState {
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
/* Read the Bench — the map exercise (Stage 4's second exercise)      */
/* ------------------------------------------------------------------ */

export const BENCH_EXERCISE_INTRO =
  "The Stage 3 bench map, dealt as a working problem: three study plans for this level are proposed — one spends the month inside the Academy's courses, one inside the textbook, one inside the bank.";

export const BENCH_EXERCISE_QUESTION =
  "*For each of §7.3.2, §7.3.3, and §7.3.5, which plan serves it — and which JPR does the Academy-only plan leave unserved entirely?*";

export type BenchPlan = "academy" | "textbook" | "bank";

export interface BenchExerciseRow {
  jpr: string;
  /** The plans that serve this JPR, per the bench map of record. */
  servedBy: BenchPlan[];
  why: string;
}

export const BENCH_EXERCISE_ROWS: BenchExerciseRow[] = [
  {
    jpr: "§7.3.2",
    servedBy: ["academy", "textbook", "bank"],
    why: "fourteen courses map to it — the Academy plan serves it deepest; the level's center is carried everywhere.",
  },
  {
    jpr: "§7.3.3",
    servedBy: ["textbook", "bank"],
    why: "no Academy door, and no Washington skill sheet: the textbook and the bank carry it whole.",
  },
  {
    jpr: "§7.3.5",
    servedBy: ["textbook", "bank"],
    why: "no Academy course map of record — Ch. 5 is its doctrine and bank Area 6 its testing weight.",
  },
];

/** The capstone, as the draft names it: the JPR the
 *  Academy-only plan leaves unserved entirely — the unit's
 *  honest center, practiced. */
export const BENCH_EXERCISE_CAPSTONE_JPR = "§7.3.3";
export const BENCH_EXERCISE_WHY =
  "The exercise's why is the unit's honest center, practiced: a plan that doesn't know its wells' shape fails silently at §7.3.3.";
