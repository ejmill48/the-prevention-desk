/**
 * lib/class-c1-flow.ts — CLASS C-1, THE LESSON FLOW INSTRUMENTS
 * (Lesson Flow Template §8 build, Nov 9, 2026): the content the
 * C-1 face's flow steps carry, transcribed from the filings of
 * record — never re-authored in build.
 *
 * STEP 3 — VOCABULARY (charge G-C1-2): the gather filed at
 * `files/Lessons Completion - C-1 PILOT CHARGES (Formative Quiz
 * + Vocabulary, Template Slots) - AUTHORED DRAFT (For PLI
 * Check) - 2026-11-07.md` §3, SUSTAINED at PLI Nov 9, 2026:
 * 18 entries gathered from the passed set's own definitions
 * (17 from the set's teaching + pyrolysis from the class's
 * bank strand at its printed seam) · NOT HELD ×1 (tenability —
 * prints NO definition; its closing read is named) ·
 * named-not-gathered ×2 (flow path — C-2's term by the set's
 * own deferral · plume — a passing use). Order is the set's
 * own: lesson order, first definition first. Each entry
 * carries the filing's form: term · the set's definition ·
 * the term at work.
 *
 * STEP 5 — FORMATIVE OPEN-BOOK QUIZ (charge G-C1-4): the 16
 * items filed at the pilot charges §4, SUSTAINED at PLI
 * Nov 9, 2026 — two per lesson, in lesson order; form: stem ·
 * Where to look locus · four options · Key verbatim · Why ·
 * Provenance. Species line (R-1 · JC-C1-1): open-book lookup,
 * NOT the set's in-lesson Checks, NOT the Step 2 pre-test
 * draw, NOT the timed exam; no item is drawn from the bank.
 * Key balance of record: A×4 · B×5 · C×3 · D×4. Item 16 tests
 * Lesson 8's MED figure AS LABELED — the key is the label.
 *
 * STEP 6 — THE FOUR GAME HOOKS (charge G-C1-5, build grain —
 * "no new content authoring; the hooks' designs are the
 * lessons' own words"): the hooks as named in the passed set
 * (`files/Class C-1 - Fire Behavior and Dynamics Foundations -
 * LESSON SET (Calibration Build) - AUTHORED DRAFT (For Eric's
 * SME Pass) - 2026-11-05.md`, SME-PASSED WHOLE Nov 5, 2026):
 * Match the Mechanism (L2) · Find the Indicator (L5) · the
 * Indicator Set (L6) · Starving or Dying (L7). Every round's
 * material is the lessons' own Checks, Seeds, and Teaching,
 * carried at their pins. Find the Indicator's hook names
 * photograph sets; no photography for this class stands
 * supplied (Eric makes the photos — the standing arrangement),
 * so its frames seat as the lessons' own written frames — the
 * Check's and Teaching's sentences — and the face says so;
 * nothing is generated around the gap.
 */

export interface C1VocabEntry {
  term: string;
  lesson: string;
  definition: string;
  atWork: string;
}

export const C1_VOCABULARY: C1VocabEntry[] = [
  {
    term: "Smoke (as fuel)",
    lesson: "Lesson 1",
    definition:
      "Unburned fuel in transit — particles and gases that left the flame unconsumed because the fire could not finish its chemistry.",
    atWork:
      "the smoke layer overhead is a fuel layer, carrying both the poisons that incapacitate and the energy that will ignite when it finds air and a spark of temperature.",
  },
  {
    term: "The products of combustion",
    lesson: "Lesson 1",
    definition:
      "A fire's output that matters to the firefighter: heat, light, and the two that fill the building — smoke and fire gases.",
    atWork:
      "the atmosphere is the first enemy, and it is made of the fire's unfinished business — which is why the products lesson is taught before any tactics lesson in this class.",
  },
  {
    term: "Carbon monoxide",
    lesson: "Lesson 1",
    definition:
      "Chief among smoke's toxic products; it does its work invisibly — it binds the blood's oxygen carriers (hemoglobin) far more readily than oxygen itself.",
    atWork:
      "it rides the smoke layer with hydrogen cyanide and the irritant load; its invisibility is why the products are read before anything else.",
  },
  {
    term: "Conduction",
    lesson: "Lesson 2 (Essentials Ch. 5, pp. 147–148)",
    definition: "Heat traveling through a solid — slow, directional.",
    atWork:
      "the steel beam conducting the fire's heat to the far side of a wall, the metal door hot to a gloved hand; the reason exposures ignite without flame contact.",
  },
  {
    term: "Radiation",
    lesson: "Lesson 2 (pp. 149–150)",
    definition:
      "Heat traveling across space as electromagnetic energy; it needs no medium and no contact, only line of sight and intensity.",
    atWork:
      "the radiant flux that preheats the fuel package across the room and drives the march toward flashover; it sets the distance at which an exposure becomes involved.",
  },
  {
    term: "Convection",
    lesson: "Lesson 2 (chapter level — the set holds no page pin for it, and the gather asserts none)",
    definition:
      "Heat carried by moving fluid — the hot gases rising, spreading along the ceiling, and banking down; inside a compartment it is the dominant mover.",
    atWork:
      "the mechanism that builds the thermal layer (entry 9), and the reason the fire's products arrive at the top of the stairs before the flames do.",
  },
  {
    term: "Pressure differences",
    lesson: "Lesson 3 (pp. 142–143)",
    definition:
      "What actually moves smoke: the fire heats gases, hot gases expand and rise, and the resulting pressure pattern pushes products out at the top of an opening and draws air in at the bottom.",
    atWork:
      "smoke has no engine of its own — “the smoke wanted out” is the wrong sentence; the pressure pattern is the right one.",
  },
  {
    term: "Neutral plane",
    lesson: "Lesson 3 (p. 164)",
    definition:
      "The meeting of the hot layer and the cool layer in a compartment: above it, gases flow out; below it, air flows in.",
    atWork:
      "its height is a live instrument — high, with a clear lower layer, the compartment is still organized in the firefighter's favor; descending toward the floor, the tenable space is shrinking. It is readable from a doorway before entry.",
  },
  {
    term: "Thermal layering",
    lesson: "Lesson 3 (p. 163)",
    definition:
      "The stratification that makes the plane readable: heat sorts the compartment into bands, hottest at the ceiling.",
    atWork:
      "everything Lesson 4 says about development is written in how those bands form, deepen, and descend.",
  },
  {
    term: "The stages of compartment fire development",
    lesson: "Lesson 4 (pp. 159–165)",
    definition:
      "The fire's recognizable life, in order: ignition — a competent source meets a first fuel · growth — the fire enlarges on the fuel immediately available, the plume rises, the hot layer forms and begins to deepen · flashover — the hinge event (entry 13) · fully developed — every surface involved, the fire consuming at the rate its ventilation allows · decay — fuel consumed or oxygen starved, the fire diminishes.",
    atWork:
      "the stages are a map, and maps orient decisions — where on this timeline is the fire I am looking at, and what does the next stage ask of me if I am still here when it arrives?",
  },
  {
    term: "Fuel-controlled",
    lesson: "Lesson 4",
    definition:
      "The growth-stage regime: the fire burns what it can reach, with air to spare; its size is set by its fuel.",
    atWork:
      "the regime before the hinge — the state a fire is in while the layer is still forming above an enlarging fuel fire.",
  },
  {
    term: "Ventilation-controlled",
    lesson: "Lesson 4",
    definition:
      "The fully developed regime: the fire consumes at the rate its ventilation allows; its size is set by its air supply, not its fuel.",
    atWork:
      "a whole-room fire whose size rises and falls as a window fails and is covered is announcing this regime — the openings are setting its size.",
  },
  {
    term: "Flashover",
    lesson: "Lesson 5 (p. 166)",
    definition:
      "Not the fire “getting bigger” — the compartment changing state: as the hot layer deepens, its radiant heat pours onto every exposed fuel surface until those surfaces reach ignition together, and the room transitions, in seconds, from a fire in a room to a room on fire.",
    atWork:
      "its approach is the layer's confession — heat building at floor level, rollover (entry 14), the neutral plane's rapid descent; it is beaten on the clock, not in the moment.",
  },
  {
    term: "Rollover",
    lesson: "Lesson 5",
    definition:
      "Flames curling and running in the layer overhead, as the gases in the layer ignite.",
    atWork:
      "one of flashover's approach indicators — the layer announcing its own ignition while the room below has not yet transitioned.",
  },
  {
    term: "Backdraft",
    lesson: "Lesson 6 (pp. 169–170)",
    definition:
      "The decay stage's ambush: a fire that consumed its compartment's oxygen decays into smoldering incompleteness — the room stays hot, its fuels keep pyrolyzing, and the atmosphere fills with fuel-rich, oxygen-starved gases, a mixture too rich to burn; admit air and the mixture finds its ratio and its ignition, and the compartment exhales violently through the very opening that fed it.",
    atWork:
      "its indicator set, read together — smoke under pressure, pulsing at cracks and gaps · smoke-stained, rattling windows · little or no visible flame for the heat the building is showing · air drawing inward when an opening is made. No single sign convicts; the pattern is the read.",
  },
  {
    term: "Pyrolysis",
    lesson: "gathered from the bank strand (see the source note on the face)",
    definition:
      "The chemical decomposition of a fuel by heat, releasing the combustible gases that actually burn.",
    atWork:
      "Lesson 6's starved room — its fuels keep pyrolyzing in the heat, which is how a room with no visible flame fills with fuel-rich gases.",
  },
  {
    term: "Ventilation-limited",
    lesson: "Lesson 7 (Kerber 2014)",
    definition:
      "The modern compartment fire's usual state: sealed construction and synthetic fuel loads mean the fire consumes its oxygen early and then waits, under-ventilated, its growth governed by every opening made or found.",
    atWork:
      "in a ventilation-limited fire, every opening is an intervention — a door opened for entry is a vent the fire will use, on the fire's timeline.",
  },
  {
    term: "The tested comparison",
    lesson: "Lesson 8 (Kerber 2010, DOI 10.54206/102376/GIEQ2593; §6 pp. 64–75 · Table 12 p. 75)",
    definition:
      "The lesson's vocabulary of record: legacy furnishings (natural materials) against contemporary furnishings (synthetics), in matched tested rooms. The tested direction: the contemporary package drove faster fire growth and a markedly shorter time to flashover, with smoke of greater volume and toxicity.",
    atWork:
      "taught the way the estate carries it — the tested direction, never a guarantee for any single room; a related order-of-magnitude smoke figure travels at MED confidence, printed as labeled (the quiz tests exactly that discipline, Item 16).",
  },
];

/** §3.2 of the gather — a term the set uses but does not define
 *  at held grain. It prints NO definition; its closing read is
 *  named on the face. */
export const C1_VOCAB_NOT_HELD = {
  term: "Tenability",
  note: "Used in Lesson 3 (its Objectives: “use layering to judge tenability”; the Teaching: “the tenable space shrinking”), defined nowhere in the set, its pin pack, or the class's bank strand at held grain. NOT HELD — this gather prints no definition for it. Closing read: the Essentials Ch. 5 key-terms grain, or the term stays a used-but-ungathered word in this stock until that read lands.",
} as const;

/** §3.3 of the gather — the set's own deferrals, named not gathered. */
export const C1_VOCAB_NAMED_NOT_GATHERED: { term: string; note: string }[] = [
  {
    term: "Flow path",
    note: "Named once in the set, in Lesson 7, only to be deferred: the door-as-vent doctrine “which the flow-path class, C-2, develops into doctrine.” Not C-1's term of record; its home is C-2's stock.",
  },
  {
    term: "Plume",
    note: "A passing use inside Lesson 4's growth gloss (“the plume rises”), carried inside entry 10's own sentence; the set gives it no definitional sentence of its own, and the gather mints none.",
  },
];

export interface C1QuizItem {
  n: number;
  lesson: number;
  title: string;
  locus: string;
  stem: string;
  options: string[];
  /** Index into options of the keyed option; the filing's Key
   *  repeats the keyed option's text verbatim (16 of 16). */
  keyIndex: number;
  why: string;
  provenance: string;
}

export const C1_QUIZ: C1QuizItem[] = [
  {
    n: 1,
    lesson: 1,
    title: "The layer overhead",
    locus: "Essentials 8e Ch. 5, pp. 139–140 · Set Lesson 1",
    stem: "A crew advancing a hallway finds it charged with dark smoke banked to waist height. No flame is visible anywhere in the hallway, and the heat at knee level is still low. Open the text at the products account: the layer overhead is best described as —",
    options: [
      "Burned-out residue — what the fire has finished with, drifting toward the vents",
      "Unburned fuel in transit — particles and gases the fire could not finish consuming, carrying energy that will ignite when it finds air",
      "Mostly condensed water vapor, wrung out of the burning fuel's own moisture",
      "An inert blanket that smothers whatever it settles on",
    ],
    keyIndex: 1,
    why: "Lesson 1's reorganization: smoke is not burned-out residue; it left the flame unconsumed, and the layer overhead is a fuel layer — which is why “just smoke” is the error this class exists to correct.",
    provenance: "authored to Set Lesson 1 · pin Essentials Ch. 5, pp. 139–140",
  },
  {
    n: 2,
    lesson: 1,
    title: "The invisible product",
    locus: "Essentials 8e Ch. 5, pp. 139–140 · Set Lesson 1",
    stem: "The products account names a gas that does its work invisibly, because it binds the blood's oxygen carriers far more readily than oxygen itself. That gas is —",
    options: ["Hydrogen cyanide", "The irritant load", "Carbon dioxide", "Carbon monoxide"],
    keyIndex: 3,
    why: "Lesson 1 names carbon monoxide chief among the toxic products and gives it exactly this mechanism (the hemoglobin binding its Recognition seed also keys). Hydrogen cyanide and the irritant load ride in the same smoke — the binding mechanism is carbon monoxide's own.",
    provenance: "authored to Set Lesson 1 · pin Essentials Ch. 5, pp. 139–140",
  },
  {
    n: 3,
    lesson: 2,
    title: "Heat with nothing touching",
    locus: "Essentials 8e Ch. 5, pp. 149–150 · Set Lesson 2",
    stem: "From across the room, a firefighter feels heat building on the gear's exposed side before any flame or hot gas arrives — and the fuel package across the room is preheating the same way, with nothing touching it and no fluid carrying heat to it. The mode doing this work is —",
    options: [
      "Radiation — heat crossing space as electromagnetic energy, needing no medium and no contact, only line of sight and intensity",
      "Conduction — heat traveling through a solid from its hot side to its far side",
      "Convection — heat carried by moving fluid from the fire to the package",
      "Pyrolysis — the package decomposing under heat and releasing its gases",
    ],
    keyIndex: 0,
    why: "Lesson 2: radiation is the mode that needs no medium and no contact; it is what preheats the far fuel package and drives the march toward flashover. Conduction needs a solid path, convection a moving fluid — the stem excludes both, on purpose: the lookup is the discrimination.",
    provenance: "authored to Set Lesson 2 · pin Essentials Ch. 5, pp. 149–150",
  },
  {
    n: 4,
    lesson: 2,
    title: "The dominant mover",
    locus: "Essentials 8e Ch. 5, convection at chapter level · Set Lesson 2",
    stem: "The fire's products reach the top of the stairs before the flames do, and inside the compartment one mode builds the thermal layer the later lessons read. That mode is —",
    options: [
      "Conduction",
      "Radiation",
      "Convection — heat carried by moving fluid; inside a compartment, the dominant mover",
      "None of them — the three contribute equally inside a compartment, and the weighting never changes",
    ],
    keyIndex: 2,
    why: "Lesson 2: the three modes run simultaneously in every fire, and the craft is in the weighting — convection (hot gases rising, spreading at the ceiling, banking down) is the dominant mover inside a working compartment. (Locus grain, printed honestly: the set teaches convection at chapter level and holds no page pin for it — this item's locus is the chapter, as the set carries it.)",
    provenance: "authored to Set Lesson 2 · pin Essentials Ch. 5, chapter level (the set's own grain)",
  },
  {
    n: 5,
    lesson: 3,
    title: "What moves smoke",
    locus: "Essentials 8e Ch. 5, pp. 142–143 · Set Lesson 3",
    stem: "A recruit says, “the smoke wanted out of that room.” The text's correction — what actually moves smoke is —",
    options: [
      "The smoke's own chemical energy, spent as it travels toward the openings",
      "Wind, in every case — the building's openings merely aim what the weather drives",
      "The building's ventilation system, whenever one is running",
      "Pressure differences — the fire heats gases, they expand and rise, and the pressure pattern pushes products out at the top of an opening and draws air in at the bottom",
    ],
    keyIndex: 3,
    why: "Lesson 3 opens on it: smoke has no engine of its own. The pressure pattern the fire's heating creates is the mover; everything the doorway reads are read off it.",
    provenance: "authored to Set Lesson 3 · pin Essentials Ch. 5, pp. 142–143",
  },
  {
    n: 6,
    lesson: 3,
    title: "The descending plane",
    locus: "Essentials 8e Ch. 5, p. 164 (the neutral plane) · p. 163 (thermal layering) · Set Lesson 3",
    stem: "Reading a doorway for thirty seconds, you watch the boundary between the outflowing gas above and the inflowing air below descend steadily toward the floor. In the text's account, that descent reports —",
    options: [
      "The compartment organizing itself in the crew's favor — the layer is thinning from below",
      "The layer thickening and the tenable space shrinking — conditions going, on an instrument that reads before entry",
      "The fire entering decay and losing its grip on the opening",
      "A ventilation success — the opening is now exhausting the room clean",
    ],
    keyIndex: 1,
    why: "Lesson 3: a high neutral plane with a clear lower layer is a compartment still organized in the firefighter's favor; a plane descending toward the floor is the layer thickening and the tenable space shrinking — readable from the doorway, before anyone goes in.",
    provenance: "authored to Set Lesson 3 · pins Essentials Ch. 5, pp. 163–164",
  },
  {
    n: 7,
    lesson: 4,
    title: "The first regime",
    locus: "Essentials 8e Ch. 5, pp. 159–165 · Set Lesson 4",
    stem: "Early in a room's involvement, the fire is enlarging only on the fuel immediately available to it, with air to spare. The regime the development account names for this part of the fire's life is —",
    options: [
      "Fuel-controlled — it burns what it can reach, and its size is set by its fuel",
      "Ventilation-controlled — its size is set by its air supply",
      "Ventilation-limited — it has consumed its oxygen and waits on the next opening",
      "Decay — fuel or oxygen is running out and the fire is diminishing",
    ],
    keyIndex: 0,
    why: "Lesson 4: the growth regime is fuel-controlled; the flip to ventilation-controlled comes at flashover, when the compartment goes fully developed. Ventilation-limited is Lesson 7's state, a different claim about a different fire — the item tests that the learner keeps the set's two air-words apart, in the book.",
    provenance: "authored to Set Lesson 4 · pin Essentials Ch. 5, pp. 159–165",
  },
  {
    n: 8,
    lesson: 4,
    title: "The life, in order",
    locus: "Essentials 8e Ch. 5, pp. 159–165 · Set Lesson 4",
    stem: "Looked up in the development account, the sequence of a compartment fire's life runs —",
    options: [
      "Ignition → flashover → growth → fully developed → decay",
      "Growth → ignition → fully developed → flashover → decay",
      "Ignition → growth → flashover → fully developed → decay",
      "Ignition → growth → decay → flashover → fully developed",
    ],
    keyIndex: 2,
    why: "Lesson 4's timeline, with flashover as the hinge event between growth and the fully developed stage — the placement Lesson 4's own Objectives demand (“place the named events on the timeline”). Each wrong order moves the hinge or the ending; the lookup settles it from the account itself.",
    provenance: "authored to Set Lesson 4 · pin Essentials Ch. 5, pp. 159–165",
  },
  {
    n: 9,
    lesson: 5,
    title: "The layer's confession",
    locus: "Essentials 8e Ch. 5, p. 166 · Set Lesson 5",
    stem: "Mid-search, heat begins building at floor level where none was felt before, and flames start curling and running in the layer overhead. In the text's account, those signs are the confession of —",
    options: [
      "Backdraft assembling — the room is asking to breathe in",
      "Flashover approaching — the layer's radiant heat is bringing the room's exposed fuels toward ignition together",
      "A ventilation-limited fire starving quietly behind the crew",
      "Ordinary growth that a crew can outwork in place",
    ],
    keyIndex: 1,
    why: "Lesson 5 names its approach indicators as the layer's confession: heat building at floor level, rollover in the layer, the neutral plane's rapid descent. Backdraft's signs live in Lesson 6 and read differently (pressure, pulsing, stained windows, little flame) — the item makes the learner separate the two lessons' sign sets in the book, which is the discrimination the pair of lessons exists to teach.",
    provenance: "authored to Set Lesson 5 · pin Essentials Ch. 5, p. 166",
  },
  {
    n: 10,
    lesson: 5,
    title: "Seconds, measured against what",
    locus: "Essentials 8e Ch. 5, p. 166 · Set Lesson 5",
    stem: "The lesson prints its survival reality without varnish: a firefighter in full PPE caught in a flashing room has seconds, and the gear's protection is measured against —",
    options: [
      "Escape, not endurance — which is why flashover is beaten on the clock: read its approach early, cool the layer before it matures, and never let the timeline run unobserved while crews are committed inside its reach",
      "Endurance — the gear is rated to keep working inside a flashed room until the assignment is finished",
      "The partner's rescue — a second crew can be relied on to reach a caught firefighter in time",
      "The hoseline's reach — protection lasts exactly as long as the line in the room keeps flowing",
    ],
    keyIndex: 0,
    why: "Lesson 5's doctrine is temporal, stated as Eric's pass left it — plain (pass point (2), standing). The three wrong options each invent a protection the lesson never grants; the lookup is what refuses them.",
    provenance: "authored to Set Lesson 5 · pin Essentials Ch. 5, p. 166",
  },
  {
    n: 11,
    lesson: 6,
    title: "The missing ingredient",
    locus: "Essentials 8e Ch. 5, pp. 169–170 · Set Lesson 6",
    stem: "A decayed room sits hot, its fuels still pyrolyzing, its atmosphere filled with fuel-rich, oxygen-starved gases — a mixture too rich to burn. Per the text, the mixture is waiting for exactly one ingredient, and a firefighter usually supplies it. The ingredient is —",
    options: [
      "More fuel — the room's load is nearly spent and the mixture is too lean in fuel",
      "A hotter ignition source than the room can make for itself",
      "Time — given enough of it, the mixture ignites on its own schedule",
      "Air — admitted through an opened door or a failed window, it lets the mixture find its ratio and its ignition",
    ],
    keyIndex: 3,
    why: "Lesson 6: the room already holds heat and fuel-rich gases in excess; oxygen is the starved leg. Admit air and the compartment exhales violently through the very opening that fed it — Lesson 6's Teach-Back (“why a backdraft needs the firefighter's help”) in item form.",
    provenance: "authored to Set Lesson 6 · pin Essentials Ch. 5, pp. 169–170",
  },
  {
    n: 12,
    lesson: 6,
    title: "The defense",
    locus: "Essentials 8e Ch. 5, pp. 169–170 · Set Lesson 6",
    stem: "The defense this lesson assigns to backdraft is positional and procedural. Stated in the text's terms, it is —",
    options: [
      "Open the door fast and step aside — a quick opening vents the room before the mixture can organize",
      "Recognize the pattern from outside, control the air the room gets, and never stand in the exhaust path of a room asking to breathe",
      "Put water into the layer from the doorway until the smoke lightens, then make entry",
      "Break the largest window first, to give the gases somewhere harmless to go",
    ],
    keyIndex: 1,
    why: "Lesson 6: no single sign convicts; the pattern is the read, and the defense is recognition from outside + ventilation discipline + position. Options A and D each feed the mixture the air it waits for, through an opening someone is standing in — the precise act the lesson exists to prevent; option C spends the crew's position in the exhaust path before the pattern is read.",
    provenance: "authored to Set Lesson 6 · pin Essentials Ch. 5, pp. 169–170",
  },
  {
    n: 13,
    lesson: 7,
    title: "Easing smoke",
    locus: "Kerber 2014, “Bringing Science to the Street” (passages of record, RS Pin Supply) · Set Lesson 7",
    stem: "On arrival, smoke had been pushing from a tight modern house's gaps. Over the next minute, the pushing eases and the smoke thins at the eaves. The first of the lesson's three reads of record names what is happening —",
    options: [
      "The fire is dying on its own, and the building is going safe",
      "The fire has flipped to fuel-controlled and will stay small",
      "The fire has found a hidden vent and is exhausting itself clean",
      "The fire is starving — transitioning to the ventilation-limited state, where its behavior will be set by the next opening",
    ],
    keyIndex: 3,
    why: "Lesson 7's first read, verbatim in substance: a fire that was pushing smoke out and eases is not dying; it is starving. The item exists because the rookie instinct (option A) is the one the research inverts.",
    provenance: "authored to Set Lesson 7 · pin Kerber 2014 at the set's passages of record",
  },
  {
    n: 14,
    lesson: 7,
    title: "Nothing showing",
    locus: "Kerber 2014, “Bringing Science to the Street” (passages of record, RS Pin Supply) · Set Lesson 7",
    stem: "At another tight, modern house, nothing shows at all — no smoke at any opening, a clean exterior. The third read of record warns —",
    options: [
      "A clean exterior clears the building; the search can proceed unhurried",
      "The fire must still be incipient; a developed fire always shows smoke somewhere",
      "A fully developed, ventilation-limited fire can sit behind a clean exterior — no smoke showing does not mean no fire",
      "The call is likely a false alarm, and crews can stage down",
    ],
    keyIndex: 2,
    why: "Lesson 7's third read, stated as the rule that inverts the instinct. Options A, B, and D are the three forms of the same complacency the read exists to kill.",
    provenance: "authored to Set Lesson 7 · pin Kerber 2014 at the set's passages of record",
  },
  {
    n: 15,
    lesson: 8,
    title: "The tested direction",
    locus: "Kerber 2010, §6 pp. 64–75 · Table 12, p. 75 · Set Lesson 8",
    stem: "Kerber's 2010 tested comparison — legacy furnishings (natural materials) against contemporary furnishings (synthetics), in matched rooms — showed, in the tested rooms, the direction —",
    options: [
      "Contemporary rooms drove faster fire growth and a markedly shorter time to flashover, with smoke of greater volume and toxicity",
      "Contemporary rooms grew slower and allowed more time, because synthetics melt instead of burning",
      "The two fuel packages produced identical timelines; the furnishings made no tested difference",
      "Contemporary rooms grew faster but took longer to reach flashover, trading speed for time",
    ],
    keyIndex: 0,
    why: "Lesson 8's tested comparison, carried the way the estate carries it — the tested direction, never a guarantee for any single room (the qualification is the next item's neighbor and prints in the vocabulary gather, entry 18). The operational translation is a clock: Lesson 4's timeline compresses in a modern fuel load.",
    provenance: "authored to Set Lesson 8 · pin Kerber 2010 (DOI 10.54206/102376/GIEQ2593), §6 pp. 64–75 · Table 12 p. 75",
  },
  {
    n: 16,
    lesson: 8,
    title: "The labeled figure",
    locus: "Set Lesson 8 and the set's head fences · the estate's pin of record for the claim",
    stem: "A figure travels with this lesson — contemporary fuels producing on the order of ten times the smoke. In this class's record, that figure stands as —",
    options: [
      "A settled constant, read off Kerber 2010's Table 12",
      "A labeled estimate at MED confidence — standing in the estate's record from a secondary mapping, its canonical pin still open, printed as labeled",
      "A figure struck from the record until further notice",
      "NFPA 1010's own stated value for modern fuel loads",
    ],
    keyIndex: 1,
    why: "The set's fences print it so, and Eric's pass point (1) rules it prints as labeled (JC-C1-4 — the point rides untouched). A formative quiz on this class tests the qualification discipline as content, because carrying a labeled figure as a settled one is the exact error the label exists to prevent.",
    provenance: "authored to Set Lesson 8 · pin: the set's MED pin (UL New Science 2017 via the FT↔FSRI mapping), carried at its labeled grain",
  },
];

/* ── STEP 6 — THE FOUR GAME HOOKS (G-C1-5) ──────────────────
 * Designs are the lessons' own words: each round below is a
 * lesson's Check, a Flashcard Seed, or a Teaching sentence,
 * carried at its pin. The build authors the form only. */

export type C1Mode = "Conduction" | "Radiation" | "Convection";
export const C1_MODES: C1Mode[] = ["Conduction", "Radiation", "Convection"];

export interface C1MechanismRound {
  signature: string;
  key: C1Mode;
  why: string;
}

/** Match the Mechanism (Lesson 2) — signature to mode, on the
 *  hook's own form: "signature photographs to modes, timed
 *  untimed toggle." The signatures seat as written frames —
 *  the lesson's own Check and Seed sentences — because no
 *  photography for this class stands supplied. */
export const C1_MECHANISM_ROUNDS: C1MechanismRound[] = [
  {
    signature:
      "An uninvolved room across a hall shows heat damage high on the wall facing the fire room, worst in direct line of sight of the doorway, with the connecting surfaces cool.",
    key: "Radiation",
    why: "Lesson 2's Check: radiation needs no medium and no contact, only line of sight and intensity — it is the mode that writes a signature in direct line of sight while the connecting surfaces stay cool.",
  },
  {
    signature: "A hot steel column on the fire's far side — heat arrived through the solid itself.",
    key: "Conduction",
    why: "Lesson 2's Recognition seed: conduction is heat traveling through a solid — the steel beam conducting the fire's heat to the far side of a wall.",
  },
  {
    signature:
      "The fire's products reach the top of the stairs before the flames do — hot gases rising, spreading along the ceiling, and banking down.",
    key: "Convection",
    why: "Lesson 2's Teaching: convection is heat carried by moving fluid; inside a compartment it is the dominant mover, and the reason the products arrive at the top of the stairs first.",
  },
  {
    signature:
      "A metal door is hot to a gloved hand, and an exposure ignites without any flame contact — the heat crossed through the wall assembly.",
    key: "Conduction",
    why: "Lesson 2's Teaching: conduction is slow and directional — the metal door hot to a gloved hand is its signature, and the reason exposures ignite without flame contact.",
  },
  {
    signature:
      "The fuel package across the room preheats and the march toward flashover speeds up — flux crossing open space, preheating everything in line of sight.",
    key: "Radiation",
    why: "Lesson 2's Teaching: the radiant flux preheats the fuel package across the room and drives the march toward flashover; it sets the distance at which an exposure becomes involved.",
  },
  {
    signature:
      "Inside the working compartment, one mode builds the thermal layer the later lessons read — bands forming, deepening, and descending from the ceiling.",
    key: "Convection",
    why: "Lesson 2's Teaching: convection builds the thermal layer — hot gases rising, spreading along the ceiling, and banking down sort the compartment into the bands Lesson 3 reads.",
  },
];

export interface C1IndicatorRound {
  frames: string[];
  /** Index of the frame thirty seconds from flashover. */
  keyIndex: number;
  why: string;
}

/** Find the Indicator (Lesson 5) — "which frame is thirty
 *  seconds from flashover." Frames are the lessons' own
 *  written frames: Lesson 5's approach set against Lesson 6's
 *  backdraft set and Lesson 7's starving reads — the
 *  discrimination the lessons exist to teach. */
export const C1_INDICATOR_ROUNDS: C1IndicatorRound[] = [
  {
    frames: [
      "Heat building at floor level where none was felt before; flames curling and running in the layer overhead; the neutral plane descending fast.",
      "Smoke that was pushing from the gaps is easing; at the eaves it thins over a minute of watching.",
      "Smoke under pressure, pulsing at cracks; windows smoke-stained and rattling; little or no visible flame for the heat the building shows.",
    ],
    keyIndex: 0,
    why: "Lesson 5: heat at floor level, rollover in the layer, and the neutral plane's rapid descent are flashover's approach — the layer's confession. The easing smoke is Lesson 7's starving read; the pulsing, stained, flameless set is Lesson 6's backdraft pattern.",
  },
  {
    frames: [
      "A high neutral plane with a clear lower layer — the compartment still organized in the crew's favor.",
      "Rollover — flames running in the layer overhead as its gases ignite — while the heat at knee height climbs sharply.",
      "Air drawing inward at the one opening made; a hot room behind it with almost no flame showing.",
    ],
    keyIndex: 1,
    why: "Lesson 5 names rollover as the layer announcing its own ignition, with heat building low — the transition is seconds out. A high plane with a clear lower layer is the organized compartment; the inward draw is backdraft's trigger being supplied.",
  },
  {
    frames: [
      "Nothing showing at any opening of a tight, modern house — a clean exterior.",
      "Smoke-stained windows, smoke puffing rhythmically from the eaves' gaps, no flame anywhere.",
      "Every exposed fuel surface in the room approaching ignition together as the deepening layer pours radiant heat onto them — the room about to change state.",
    ],
    keyIndex: 2,
    why: "Lesson 5's mechanism at its hinge: the layer's radiant heat brings the room's exposed fuels to ignition together — flashover is the room changing state, in seconds. The clean exterior is Lesson 7's third read (no smoke showing does not mean no fire); the rhythmic puffing set is Lesson 6's.",
  },
];

/** The Indicator Set (Lesson 6) — "build the pattern from sign
 *  cards; partial sets scored as partial reads." The pattern
 *  is Lesson 6's indicator set, read together; the distractor
 *  cards are the neighboring lessons' signs, which convict a
 *  different event. */
export const C1_INDICATOR_SET_SIGNS: { sign: string; inPattern: boolean }[] = [
  { sign: "Smoke under pressure, pulsing at cracks and gaps as the room breathes", inPattern: true },
  { sign: "Smoke-stained, rattling windows", inPattern: true },
  { sign: "Little or no visible flame, for the heat the building is showing", inPattern: true },
  { sign: "Air drawing inward when an opening is made", inPattern: true },
  { sign: "Flames curling and running in the layer overhead", inPattern: false },
  { sign: "A high neutral plane with a clear lower layer", inPattern: false },
  { sign: "Smoke at the gaps easing off over a minute", inPattern: false },
];

export type C1StarvingCall = "starving" | "dying" | "neither";

export interface C1StarvingRound {
  scene: string;
  key: C1StarvingCall;
  why: string;
}

/** Starving or Dying (Lesson 7) — "the diminishing-smoke
 *  judgment, against the clock of a size-up." Each round runs
 *  on a twenty-second size-up clock: the call is made on
 *  arrival time, or it is not made. */
export const C1_STARVING_SECONDS = 20;
export const C1_STARVING_ROUNDS: C1StarvingRound[] = [
  {
    scene:
      "Smoke had been pushing from a tight modern house's gaps. Over the next minute, the pushing eases and the smoke thins at the eaves.",
    key: "starving",
    why: "Lesson 7's first read: a fire that was pushing smoke out and eases is not dying; it is starving — transitioning to the ventilation-limited state, where its behavior will be set by the next opening.",
  },
  {
    scene:
      "A modern house, nothing showing but a faint haze at one eave. The first report calls it “smells like a small one.”",
    key: "starving",
    why: "Lesson 7's Check: the nothing-showing read applies — a tight, modern building can hold a fully developed, ventilation-limited fire behind a clean exterior. It cannot be called dying on this evidence.",
  },
  {
    scene:
      "Flames showing at two windows and growing, smoke pushing hard and darkening at every gap, the layer inside visibly banking down.",
    key: "neither",
    why: "This fire has air and fuel and is using both — a growing, freely burning fire, not a starving one and not a dying one. Lesson 7's reads name the ventilation-limited state; this scene is not it.",
  },
  {
    scene:
      "At a tight, modern house, no smoke at any opening, a clean exterior — and a confirmed working fire inside from the occupant's account.",
    key: "starving",
    why: "Lesson 7's third read, stated as the rule that inverts the instinct: no smoke showing does not mean no fire — a fully developed, ventilation-limited fire can sit behind a clean exterior, waiting on its air.",
  },
];
