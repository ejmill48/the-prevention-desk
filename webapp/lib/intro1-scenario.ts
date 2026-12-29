/**
 * INTRO 1, Stage 4 — WATCH THE FIRE DEVELOP: the branching
 * experience's pure graph + walker (the Mayday discipline: the
 * state machine lives here as pure functions; the component
 * renders state and never scores in the render path).
 *
 * The standard (the rewrite's Stage 4 head): scene → pause →
 * decision → feedback → continue → debrief with sources →
 * teach-back. A wrong call replays from the decision point —
 * the replay is the lesson. IV-1 "Read the Door" and IV-2
 * "Sixty Seconds of Smoke" are absorbed into this experience —
 * there is no second build of them.
 *
 * TEXT FENCE: the scene texts, options, and cards are the
 * rewrite's own printed words, or branch plays composed from
 * the rewrite's printed sentences (B2's and B3's check-whys
 * carry the two wrong-branch doctrines verbatim). No new
 * teaching text is authored here.
 *
 * MEDIA NOTE: Scene 2's segments are filmed clips in the
 * standard's full form. The Desk holds no such media (no
 * video-production route stands — the feasibility read of
 * record), so the segments play as drawn scene cards carrying
 * the rewrite's captions, the commit, and the why — the
 * player, the graph, and the replay are whole; the filmed
 * segments are the named media dependency.
 */

export type ScenarioNodeId =
  | "scene1"
  | "pp1"
  | "pp2"
  | "scene2"
  | "clip1"
  | "clip2"
  | "clip3"
  | "debrief";

export interface ScenarioCard {
  kind: "branch" | "lesson" | "narration" | "why";
  heading?: string;
  text: string;
}

export interface ScenarioState {
  node: ScenarioNodeId;
  /** The card showing after the last pick (branch play / why), if any. */
  card: ScenarioCard | null;
  /** Committed picks, in order — the debrief re-walks exactly these. */
  history: { node: ScenarioNodeId; pick: string }[];
  /** Wrong calls taken — each one replayed from its decision point. */
  replays: number;
  done: boolean;
}

export function scenarioStart(): ScenarioState {
  return { node: "scene1", card: null, history: [], replays: 0, done: false };
}

export const SCENE1_TEXT =
  "**Scene 1 — at the door.** A single-family residence, smoke pushing from the eaves, a closed front door, no visible flame. The crew is at the door.";

export const PP1_HEADING =
  "**Pause point 1 — the door is warm at the top, cool at the bottom, smoke stains at the frame.**";
export const PP1_QUESTION = "*Call it: what is the compartment telling you?*";
export const PP1_OPTIONS: { id: string; label: string }[] = [
  { id: "a", label: "A: nothing yet — knock and enter" },
  { id: "b", label: "B: a stratified, working compartment — heat and gases banked high" },
  { id: "c", label: "C: the fire is out" },
];

const PP1_A_CARD: ScenarioCard = {
  kind: "branch",
  heading: "The A branch — the door swings wide",
  text: "The door swings wide into a ventilation-limited compartment, full of hot unburned gases — and admitting air all at once feeds the accumulated gases: the backdraft setup. The frame freezes on the lesson card: *the opening is a tactical act* — then it replays from the decision point.",
};
const PP1_C_CARD: ScenarioCard = {
  kind: "branch",
  heading: "The C branch — what would \"out\" have to explain?",
  text: "The eave smoke replays. If the fire were out, the smoke pushing from the eaves, the heat banked at the top of the door, and the stains at the frame would each need another explanation — and \"no smoke showing means nothing\" cuts the other way as well: absence of visible fire is not absence of a working compartment. Replay from the decision point.",
};
const PP1_B_CARD: ScenarioCard = {
  kind: "narration",
  heading: "B plays on",
  text: "The narration walks the gradient — convection's layer, made touchable: heat carried by moving hot gases banks high, so the door reads hot at the top and cool at the bottom. And it names what banked smoke with high heat and little flame sets up: a ventilation-limited compartment, whose other failure mode is waiting on air.",
};

export const PP2_HEADING =
  "**Pause point 2 — the officer calls for the roof to be opened before the line is charged.**";
export const PP2_QUESTION = "*Call it: vent now, or hold?*";
export const PP2_OPTIONS: { id: string; label: string }[] = [
  { id: "vent", label: "Vent now — open the roof" },
  { id: "hold", label: "Hold — coordinate the vent with the water" },
];

const PP2_VENT_CARD: ScenarioCard = {
  kind: "branch",
  heading: "The vent-now branch — B3 plays whole",
  text: "The new exhaust pulls heat and flame through the hallway — the attack crew is standing in the path the ventilation just created. Ventilation without coordination doesn't help the attack; it aims the fire at it. The card lands the unit's sentence: *ventilation is a coordinated act, never a reflex.* Replay from the decision point.",
};
const PP2_HOLD_CARD: ScenarioCard = {
  kind: "narration",
  heading: "Hold plays on",
  text: "Hold-and-coordinate plays the timed version: the vent waits on the charged line and the crew's position, so when the opening is made, the path it creates is the path the crew chose — vent into what path, with water where, and who is standing in it, answered before the roof opens.",
};

export const SCENE2_TEXT =
  "**Scene 2 — sixty seconds of smoke.** Three short exterior clips in sequence — light lazy smoke from a vent · dense black smoke pushing under pressure · smoke that thins and lightens as water goes on.";

export const CLIP_QUESTION =
  "*What is it doing, how hard is it working, what changed — and what can't you tell from out here?*";

export const CLIP_CAPTIONS: Record<"clip1" | "clip2" | "clip3", string> = {
  clip1: "Clip 1 — light lazy smoke from a vent.",
  clip2: "Clip 2 — dense black smoke pushing under pressure.",
  clip3: "Clip 3 — smoke that thins and lightens as water goes on.",
};

/** The attributes the commit weighs — B4's instruments, verbatim. */
export const CLIP_ATTRIBUTES = ["volume", "velocity", "density", "color"] as const;

export const CLIP_WHY =
  "Volume, velocity, density, and color read together, in context, with the uncertainty stated: color suggests; it never names (the Academy's standing consideration — *Observe Smoke Conditions* — practiced here as a Desk exercise). Smoke reports conditions; it does not name fuels.";

export const CLIP2_CLOSING =
  "And the modern-fuels clock closes the clip: the second clip's speed is what synthetic furnishings did to the timeline **on the tested comparison** (Kerber 2010, cited on the card).";

export const DEBRIEF_INTRO =
  "**Debrief (with sources):** the decisions are re-walked against B2, B3, and B4 — each branch's doctrine named with its pin (Essentials Ch. 5 · Ch. 12 · Kerber 2010).";
export const DEBRIEF_LINES: string[] = [
  "**The door (B2):** a stratified, working compartment — convection's layer at the frame — and a ventilation-limited setup behind it, where the opening is a tactical act and the discipline at that door is door control: limit the opening, read, coordinate water and vent.",
  "**The vent (B3):** every opening moves the flow path; the uncoordinated vent aimed the fire at the crew in the hallway. Ventilation is a coordinated act, never a reflex.",
  "**The smoke (B4):** volume, velocity, density, and color are the compartment's instruments — read together, in context, and never as certainties. Smoke reports conditions; it does not name fuels.",
];
export const DEBRIEF_TEACHBACK =
  "**Teach-back:** in the Study Notes (Stage 6), explain the door decision in your own words.";

/**
 * One pick at the current node. Decision picks at pp1/pp2 walk
 * the graph (a wrong call shows its branch card and replays —
 * the state returns to the same decision point with `replays`
 * incremented); scene nodes advance on the "continue" pick;
 * clips advance on "commit" (the component collects the commit
 * first, then calls this). Pure: same inputs, same next state.
 */
export function scenarioChoose(state: ScenarioState, pick: string): ScenarioState {
  const history = [...state.history, { node: state.node, pick }];
  switch (state.node) {
    case "scene1":
      return { ...state, node: "pp1", card: null, history };
    case "pp1":
      if (pick === "b") return { ...state, node: "pp2", card: PP1_B_CARD, history };
      if (pick === "a")
        return { ...state, card: PP1_A_CARD, history, replays: state.replays + 1 };
      if (pick === "c")
        return { ...state, card: PP1_C_CARD, history, replays: state.replays + 1 };
      return state;
    case "pp2":
      if (pick === "hold") return { ...state, node: "scene2", card: PP2_HOLD_CARD, history };
      if (pick === "vent")
        return { ...state, card: PP2_VENT_CARD, history, replays: state.replays + 1 };
      return state;
    case "scene2":
      return { ...state, node: "clip1", card: null, history };
    case "clip1":
      return {
        ...state,
        node: "clip2",
        card: { kind: "why", heading: "The why — clip 1", text: CLIP_WHY },
        history,
      };
    case "clip2":
      return {
        ...state,
        node: "clip3",
        card: { kind: "why", heading: "The why — clip 2", text: `${CLIP_WHY} ${CLIP2_CLOSING}` },
        history,
      };
    case "clip3":
      return {
        ...state,
        node: "debrief",
        card: { kind: "why", heading: "The why — clip 3", text: CLIP_WHY },
        history,
      };
    case "debrief":
      return { ...state, card: null, history, done: true };
    default:
      return state;
  }
}
