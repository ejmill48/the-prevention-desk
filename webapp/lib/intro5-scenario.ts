/**
 * I-5 (MICRO), Stage 4 — THE RISER ROOM: the branching
 * experience's pure graph + walker, micro-scaled (Intro 1's
 * scenario form, Intros 2 + 3 + 4's later instances: the
 * state machine lives here as pure functions; the component
 * renders state and never scores in the render path).
 *
 * The standard (the draft's Stage 4 head): scene → pause →
 * decision → feedback → continue → teach-back; a wrong call
 * replays from the decision point. Captions, transcript,
 * and full text alternative are standard. The micro's scene
 * carries TWO pause points and no second exercise — the
 * draft's shape, not the full units' bulk.
 *
 * TEXT FENCE: the scene text, options, the B cards, and the
 * teach-back line are the draft's own printed words; the
 * A/C branch cards are composed from the draft's printed
 * sentences and branch descriptions (PP1's pair doctrine ·
 * PP2's printed first move and its three questions · V4's
 * impairment definition) — the same fence Intros 1 + 2 + 3 +
 * 4's scenarios were built under. Pause point 2's A branch
 * carries no printed branch description in the draft; its
 * card is composed wholly from printed doctrine and is
 * named as such in the build record. No new teaching text
 * is authored here.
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

export type Intro5ScenarioNodeId = "scene" | "pp1" | "pp2" | "debrief";

export interface Intro5ScenarioCard {
  kind: "branch" | "lesson" | "narration" | "why";
  heading?: string;
  text: string;
}

export interface Intro5ScenarioState {
  node: Intro5ScenarioNodeId;
  /** The card showing after the last pick (branch play / why), if any. */
  card: Intro5ScenarioCard | null;
  /** Committed picks, in order — the debrief re-walks exactly these. */
  history: { node: Intro5ScenarioNodeId; pick: string }[];
  /** Wrong calls taken — each one replayed from its decision point. */
  replays: number;
  done: boolean;
}

export function intro5ScenarioStart(): Intro5ScenarioState {
  return { node: "scene", card: null, history: [], replays: 0, done: false };
}

export const SCENARIO_TITLE = "The Riser Room";

export const SCENE_TEXT =
  "**Scene:** a strip-mall riser room, January. You are reading the system for the first time, clipboard in hand.";

export const PP1_HEADING =
  "**Pause point 1 — the gauge pair.** The supply gauge reads a healthy static pressure; the residual reading from last quarter's main-drain test fell hard.";
export const PP1_QUESTION = "*What is the vocabulary telling you?*";
export const PP1_OPTIONS: { id: string; label: string }[] = [
  { id: "a", label: "A: the system is fine — the static number is strong" },
  {
    id: "b",
    label:
      "B: the supply weakens under flow — static is the at-rest promise, residual is the truth under demand; a hard fall is a supply story to run down",
  },
  { id: "c", label: "C: the gauge is broken" },
];

const PP1_B_CARD: Intro5ScenarioCard = {
  kind: "narration",
  heading: "B plays on",
  text: "static vs residual is the pair that describes a water supply honestly — one number at rest proves nothing about the fire.",
};
const PP1_A_CARD: Intro5ScenarioCard = {
  kind: "branch",
  heading: "The A branch — the error, priced",
  text: "A strong static number is the supply at rest — and one number at rest proves nothing about the fire. The residual fell hard under flow; that fall is the supply story, and calling the system fine spends it. The call returns to the decision point.",
};
const PP1_C_CARD: Intro5ScenarioCard = {
  kind: "branch",
  heading: "The C branch — the first move",
  text: "The first move is named, not skipped: verify the instrument, then believe the pair. A gauge earns doubt by being checked — until then, the pair is the reading. The call returns to the decision point.",
};

export const PP2_HEADING =
  "**Pause point 2 — the valve.** The control valve is open and supervised — but beside it, a second valve on a branch is closed, tagged with a contractor's impairment tag, dated, with notice logged.";
export const PP2_QUESTION = "*Call it.*";
export const PP2_OPTIONS: { id: string; label: string }[] = [
  { id: "a", label: "A: a violation — a closed valve is a closed valve" },
  {
    id: "b",
    label:
      "B: a managed impairment — the discipline is present (tag, notice, a system otherwise supervised), and the vocabulary distinguishes it from the silent kind",
  },
  { id: "c", label: "C: not your concern — it's tagged" },
];

const PP2_B_CARD: Intro5ScenarioCard = {
  kind: "narration",
  heading: "B plays on",
  text: "impairment is a *state with a discipline*, not an automatic verdict; V3's silent failure is the one with no tag and no notice.",
};
const PP2_A_CARD: Intro5ScenarioCard = {
  kind: "branch",
  heading: "The A branch — the verdict the vocabulary refuses",
  text: "A closed valve is an impairment — and impairment is a state with a discipline, not an automatic verdict. This one stands with notice and tags: the managed kind, distinguished in this unit's vocabulary from the silent kind by exactly that discipline. The call returns to the decision point.",
};
const PP2_C_CARD: Intro5ScenarioCard = {
  kind: "branch",
  heading: "The C branch — what \"tagged\" still asks",
  text: "Tagged is the beginning of the reader's work, not the end of it — the tag still asks: who knows, how long, what compensates. A managed impairment stays managed only while someone keeps asking those three. The call returns to the decision point.",
};

/** The debrief's whole content, as the draft prints it: the
 *  micro's Stage 4 closes on its teach-back pointer (the
 *  draft prints no debrief-with-sources block at micro
 *  scale — the face follows the text). */
export const DEBRIEF_TEACHBACK =
  "**Teach-back:** Stage 6 — explain, in your own words, the difference between the two closed valves this unit has shown you.";

/**
 * One pick at the current node. Decision picks at pp1/pp2 walk
 * the graph (a wrong call shows its branch card and replays —
 * the state returns to the same decision point with `replays`
 * incremented); the scene advances on the "continue" pick; the
 * debrief closes on "continue". Pure: same inputs, same next
 * state.
 */
export function intro5ScenarioChoose(
  state: Intro5ScenarioState,
  pick: string,
): Intro5ScenarioState {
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
