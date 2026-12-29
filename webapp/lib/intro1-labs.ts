/**
 * INTRO 1 — the experiences' pure truth models (Stage 2's Heat
 * Transfer Lab + the Changing Fire Environment; Stage 4's Follow
 * the Flow). Pure functions of the learner's picks: authored
 * option sets in, derived state out — the Reading Smoke shape
 * (a truth record goes in, the renderer derives from it), with
 * the estate's discrete controls (no sliders exist in this tree).
 *
 * DOCTRINE FENCE: every derivation rule below is one of the
 * rewrite's own printed claims (B1 · B3 · B4 of Intro 1, Eric's
 * SME pass Nov 4, 2026), and every outcome screen names its why
 * in the rewrite's words. The models operationalize the lessons;
 * they add no physics the lessons do not state.
 */

/* ------------------------------------------------------------------ */
/* The Heat Transfer Lab (B1's interactive form)                        */
/* ------------------------------------------------------------------ */

export interface LabOptionSet {
  id: string;
  label: string;
  options: string[];
}

export const HEAT_LAB_FIELDS: LabOptionSet[] = [
  {
    id: "material",
    label: "Material (what the heat must cross)",
    options: ["Steel beam", "Wood stud wall", "Gypsum-lined wall"],
  },
  {
    id: "distance",
    label: "Distance (fire to target)",
    options: ["Across the room", "At the doorway", "In the next compartment"],
  },
  {
    id: "gas",
    label: "Gas movement",
    options: ["Still air", "Gases moving toward the target", "Gases moving away from the target"],
  },
];

export interface HeatLabState {
  /** The three transfers' states, in the order they reach the target. */
  order: { transfer: string; state: string; why: string }[];
  first: string;
  layer: string;
}

/**
 * B1, operationalized. Conduction runs through the solid (steel
 * carries it readily — the lesson's own example; wood and gypsum
 * carry it slower and the fire may never wait for them).
 * Radiation crosses space and is felt before anything touches —
 * strongest across an open room, spent when a compartment
 * boundary stands in the way. Convection rides the gases: toward
 * the target it delivers the heat there; away, it carries the
 * heat off; in still air it banks the heat high and the layer
 * forms — coolest at the floor, and coolest is not tenable.
 */
export function heatLabState(picks: Record<string, number>): HeatLabState {
  const material = picks.material ?? 0;
  const distance = picks.distance ?? 0;
  const gas = picks.gas ?? 0;

  const conductionReach = material === 0 ? 3 : material === 1 ? 1 : 2;
  const conductionState =
    material === 0
      ? "The steel carries it — molecule to molecule, into the next compartment, the way the lesson's beam does."
      : material === 1
        ? "The wood carries it slowly — conduction is real here, but it is not the fast road."
        : "The lining slows it — conduction works through the solid, on the solid's clock, not the fire's.";
  const radiationReach = distance === 0 ? 3 : distance === 1 ? 2 : 0;
  const radiationState =
    distance === 0
      ? "It crosses the open room as energy — on the target's face before anything touches it."
      : distance === 1
        ? "Still energy through space at the doorway — felt before it is touched, over a shorter throw."
        : "A compartment boundary stands in the way — radiation does not turn corners or cross walls.";
  const convectionReach = gas === 1 ? 3 : gas === 0 ? 1 : 0;
  const convectionState =
    gas === 1
      ? "The moving gases deliver it — convection is a carrier, and the carrier is headed at the target."
      : gas === 0
        ? "No carrier is moving — the hot gases rise and bank high instead of traveling."
        : "The carrier is headed the other way — convection takes the heat off with the gases.";

  const layer =
    gas === 0
      ? "The layer: heat banks at the ceiling and the lowest layer is the coolest — and coolest is not tenable: the layer says where the heat is, nothing about the gases, the visibility, or the oxygen at the floor."
      : gas === 1
        ? "The layer: the moving gases carry the layer with them — where the gases go, the heat goes, and the target is standing in the stream."
        : "The layer: heat banks high on the far side as the gases leave — the target's side stays the cooler side, and coolest is still not tenable.";

  const rows = [
    { transfer: "Conduction", reach: conductionReach, state: conductionState, why: "through a solid, molecule to molecule (Essentials Ch. 5, pp. 147–148)" },
    { transfer: "Radiation", reach: radiationReach, state: radiationState, why: "as energy through space (pp. 149–150)" },
    { transfer: "Convection", reach: convectionReach, state: convectionState, why: "carried by moving hot gases" },
  ];
  rows.sort((a, b) => b.reach - a.reach);
  return {
    order: rows.map(({ transfer, state, why }) => ({ transfer, state, why })),
    first: rows[0].transfer,
    layer,
  };
}

/* ------------------------------------------------------------------ */
/* The Changing Fire Environment (B4's interactive form)                */
/* ------------------------------------------------------------------ */

export const FUEL_FIELDS: LabOptionSet[] = [
  {
    id: "fuelload",
    label: "Fuel load in the real room",
    options: ["Light", "Typical", "Heavy"],
  },
  {
    id: "ventilation",
    label: "Ventilation in the real room",
    options: ["Tight", "Typical openings", "Wide open"],
  },
  {
    id: "size",
    label: "Room size",
    options: ["Small", "Typical", "Large"],
  },
];

export interface FuelRunState {
  legacy: string;
  modern: string;
  direction: string;
  canConclude: string[];
  cannotConclude: string[];
  /** The computed relative clock: where each tested room stands
   *  on the development sequence at the one shared moment. */
  clock: {
    /** The picks' combined development rate against the
     *  all-typical room (1). Relative only — never a timeline. */
    rate: number;
    legacy: RoomClock;
    modern: RoomClock;
  };
}

/**
 * B2's development sequence, with flashover seated as its own
 * phase — the event B2 names as ending the growth stage. A
 * room's relative clock is a position on this sequence: a phase
 * and a standing in it, never a number of minutes.
 */
export const FUEL_PHASES = [
  "Ignition",
  "Growth",
  "Flashover",
  "Fully developed",
  "Decay",
] as const;

/** The phase index at which flashover stands on the sequence. */
const FLASHOVER_INDEX = 2;

export interface RoomClock {
  /** Position on the sequence (phases elapsed, fractional).
   *  Relative only; it is never printed as a number. */
  position: number;
  phaseIndex: number;
  phase: string;
  /** How far into the phase the position stands, 0–1. */
  fraction: number;
  pastFlashover: boolean;
  /** The derived read, in the lesson's terms. */
  read: string;
}

/**
 * The three settings as development-rate scalings, each in its
 * physical direction: heavier fuel develops faster · wider
 * ventilation develops faster · a smaller room develops faster
 * (the same energy into less volume). The all-typical room is
 * the reference (1). The three scalings multiply — each setting
 * scales the rate independently of the others.
 */
const FUEL_LOAD_RATE = [0.8, 1, 1.25];
const VENTILATION_RATE = [0.75, 1, 1.3];
const ROOM_SIZE_RATE = [1.25, 1, 0.8];

/** The tested comparison as a rate: today's furnishings run the
 *  same room's clock faster than the 1980 furnishings (Kerber
 *  2010) — a fixed factor above 1, so today's room stands ahead
 *  of the 1980 room in every cell by construction. */
const MODERN_CLOCK_FACTOR = 1.35;

/** Where the all-typical 1980 room stands at the shared moment
 *  the two rooms are read at — a reference point on the relative
 *  sequence (in Growth), not a time. */
const SHARED_MOMENT = 1.4;

function rateFor(table: number[], idx: number | undefined): number {
  return table[idx ?? 1] ?? table[1];
}

function roomClock(position: number, room: string): RoomClock {
  const phaseIndex = Math.min(FUEL_PHASES.length - 1, Math.floor(position));
  const fraction = position - phaseIndex;
  const standing =
    fraction < 1 / 3 ? "early in" : fraction < 2 / 3 ? "well into" : "late in";
  const phase: string = FUEL_PHASES[phaseIndex];
  const tail =
    phaseIndex < FLASHOVER_INDEX
      ? "flashover still ahead of it"
      : phaseIndex === FLASHOVER_INDEX
        ? "the room is in the transition itself"
        : "past flashover";
  return {
    position,
    phaseIndex,
    phase,
    fraction,
    pastFlashover: position >= FLASHOVER_INDEX,
    read: `At the shared moment, ${room} stands ${standing} ${phase} — ${tail}.`,
  };
}

/**
 * B4, operationalized. The two tested rooms run on the tested
 * comparison — the modern room reaches flashover first, on the
 * shorter clock, whatever the learner sets: the settings are
 * what a REAL room would vary by, and the model's whole point
 * is that they move a real room's timeline without ever
 * licensing a stated one. The conclusion columns are the
 * rewrite's own, verbatim.
 *
 * The clock is that movement, computed: the settings scale the
 * development rate (above), both rooms are read at one shared
 * moment on the development sequence, and today's room runs the
 * same computed clock at the tested furnishing factor — ahead
 * in every cell, so the direction cannot move. What the learner
 * sees move is how far along the one path each room stands; no
 * absolute timeline is ever derived or printed.
 */
export function fuelRunState(picks: Record<string, number>): FuelRunState {
  const rate =
    rateFor(FUEL_LOAD_RATE, picks.fuelload) *
    rateFor(VENTILATION_RATE, picks.ventilation) *
    rateFor(ROOM_SIZE_RATE, picks.size);
  const legacyPosition = rate * SHARED_MOMENT;
  const modernPosition = legacyPosition * MODERN_CLOCK_FACTOR;
  return {
    legacy:
      "The 1980 room: legacy furnishings, the longer development the older tactics were timed against.",
    modern:
      "Today's room: synthetic, petroleum-based furnishings — it burns faster, produces more toxic smoke, and reaches flashover first.",
    direction:
      "On the tested comparison the direction does not move with your settings: today's room first, on the shorter clock (Kerber 2010).",
    canConclude: ["the tested direction, the shorter clock"],
    cannotConclude: [
      "any single real room's timeline, which fuel load, ventilation, and size will decide",
    ],
    clock: {
      rate,
      legacy: roomClock(legacyPosition, "the 1980 room"),
      modern: roomClock(modernPosition, "today's room"),
    },
  };
}

/* ------------------------------------------------------------------ */
/* Follow the Flow (Stage 4 — B3's interactive form)                    */
/* ------------------------------------------------------------------ */

export interface FlowState {
  doorOpen: boolean;
  windowOpen: boolean;
  roofOpen: boolean;
}

export interface FlowOutcome {
  intake: string;
  exhaust: string;
  hallwayInPath: boolean;
  verdict: string;
  why: string;
}

/**
 * B3, operationalized. Geometry of record: the crew enters at
 * the front door, the hallway runs to the fire room at the back;
 * the fire room has a window and a roof above it. Air enters
 * low, heat exhausts high, and everything between intake and
 * exhaust — including a firefighter — is in the stream.
 */
export function flowOutcome(s: FlowState): FlowOutcome {
  const exhausts: string[] = [];
  if (s.roofOpen) exhausts.push("the roof opening over the fire room");
  if (s.windowOpen) exhausts.push("the fire room's window");
  if (!s.doorOpen && !s.windowOpen && !s.roofOpen) {
    return {
      intake: "Nothing is open — no intake leg forms.",
      exhaust: "Nothing is open — the heat and smoke stay in the compartment.",
      hallwayInPath: false,
      verdict: "A sealed compartment: no path, and no read either.",
      why: "A closed door is a flow-path control — and a ventilation-limited compartment shows little and holds the most.",
    };
  }
  const intake = s.doorOpen
    ? "Air enters low at the front door and travels the hallway to the fire."
    : "Air finds its way in low — cracks and the window's low edge — on its own terms, not yours.";
  const exhaust = exhausts.length
    ? `Heat and smoke exhaust high through ${exhausts.join(" and ")}.`
    : "No high opening is made — the heat banks and the compartment keeps its gases.";
  const hallwayInPath = s.doorOpen && (s.roofOpen || s.windowOpen);
  return {
    intake,
    exhaust,
    hallwayInPath,
    verdict: hallwayInPath
      ? "The hallway is in the path — the crew is standing in the stream between intake and exhaust."
      : s.doorOpen
        ? "The hallway carries the intake air but no exhaust leg pulls through it yet."
        : "The path runs on the fire room's own openings; the hallway stands outside it.",
    why: "Where air enters and where heat and smoke exit, a flow path forms: the fire pulls intake air low and exhausts heat high, and everything in that path — including a firefighter — is in the exhaust stream.",
  };
}

export interface FlowChallenge {
  id: string;
  title: string;
  setup: string;
  initial: FlowState;
  /** What the learner may change: the openings, or the one fix. */
  mode: "openings" | "one-change" | "door-only";
  /** For "openings"/"door-only": the passing test over the state. */
  passes?: (s: FlowState) => boolean;
  passWhy: string;
  failWhy: string;
}

export const FLOW_CHALLENGES: FlowChallenge[] = [
  {
    id: "exhaust-away",
    title: "Challenge 1 — Put the exhaust where the crew isn't",
    setup:
      "The fire is in the back room; your crew is making the hallway. Arrange the openings so the path runs away from the hallway.",
    initial: { doorOpen: true, windowOpen: false, roofOpen: false },
    mode: "openings",
    passes: (s) => !s.doorOpen && (s.roofOpen || s.windowOpen),
    passWhy:
      "The exhaust leaves at the fire room and the front door stays shut — no intake leg runs the hallway, so no part of the path crosses the crew. Every opening you make or close moves the path; you just moved it off your crew.",
    failWhy:
      "Read it again: with the front door open, the hallway IS the intake leg — every exhaust you open pulls air, and then heat, down it, through the crew. Take the crew's door out of the path and give the fire its own way out, at the fire room.",
  },
  {
    id: "the-mistake",
    title: "Challenge 2 — The mistake",
    setup:
      "The scenario sets it for you: the roof is opened over the fire room with the line uncharged in the hall. Find the one change that fixes the path.",
    initial: { doorOpen: true, windowOpen: false, roofOpen: true },
    mode: "one-change",
    passWhy:
      "Held until the water is ready: ventilation is a coordinated act, never a reflex. The new exhaust would have pulled heat and flame through the hallway — the attack crew standing in the path the ventilation created.",
    failWhy:
      "That change leaves the vent uncoordinated — the exhaust still pulls through the uncharged hallway. The fix is the timing: water ready and the crew out of the path, then vent.",
  },
  {
    id: "hold-it",
    title: "Challenge 3 — Hold it",
    setup:
      "A closed door is the only control you get. Show what it does to the path and to the room behind it.",
    initial: { doorOpen: false, windowOpen: true, roofOpen: false },
    mode: "door-only",
    passes: (s) => !s.doorOpen,
    passWhy:
      "The door stays closed and the path is cut: the research keeps finding survivability behind closed doors, because a closed door is a flow-path control.",
    failWhy:
      "Opening it makes the opening — and every opening moves the path, this time through the crew's only protected room.",
  },
];

/** The one-change options Challenge 2 offers (structured ids — the
 *  estate's discipline: choices enter as ids, never free text). */
export const FLOW_FIX_OPTIONS: { id: string; label: string; fixes: boolean }[] = [
  { id: "hold-vent", label: "Hold the roof opening until the line is charged and the crew is clear", fixes: true },
  { id: "wider-door", label: "Prop the front door wider so more air can get in", fixes: false },
  { id: "window-too", label: "Open the fire room's window as well, for more exhaust", fixes: false },
];
