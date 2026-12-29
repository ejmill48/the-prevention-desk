/**
 * INTRO 1 — Firefighter I Foundations: the unit's authored content,
 * as data. Every string in this module is Eric-passed text, lifted
 * VERBATIM from the rewrite of record (files/Intro 1 - Firefighter I
 * Foundations - REWRITE (Ruled Assessment + Conforms) - For Eric's
 * SME Pass - 2026-11-04.md; Eric's SME pass Nov 4, 2026; PLI's
 * re-check clean whole). Nothing here is re-drafted: a passage that
 * cannot build as written is named in the build record, never
 * smoothed in this file.
 *
 * The pattern (the loop, the I-1…I-9 standard): Understand →
 * Explore → Decide → Practice → Explain → Prove → Remember — and
 * this unit's eight stages walk it in order. Inline markers are
 * the estate's companion subset (**bold** · *italic*), rendered by
 * lib/companion-render at the face.
 */

export const INTRO1_UNIT_SLUG = "intro-1";
export const INTRO1_CERT = "ff1" as const;

export const INTRO1_TITLE = "Intro 1 — Firefighter I Foundations";

export const INTRO1_PATTERN_LINE =
  "The pattern (the loop, the I-1…I-9 standard): every unit runs **Understand → Explore → Decide → Practice → Explain → Prove → Remember** — named for what the learner does. This unit's stages walk it in order.";

export const INTRO1_TIME_LINE =
  "Time: a first session of about 30–40 minutes walks Stages 1–8 once. The deep-dive layer (Stage 3) is depth on demand, outside the session's clock.";

export interface Intro1Stage {
  n: number;
  name: string;
  /** The loop beat this stage walks, where the rewrite names one. */
  beat?: string;
}

export const INTRO1_STAGES: Intro1Stage[] = [
  { n: 1, name: "Welcome — and your baseline" },
  { n: 2, name: "Discover Fire Dynamics", beat: "Understand" },
  { n: 3, name: "Explore the Fireground", beat: "Explore" },
  { n: 4, name: "Scenario Lab", beat: "Decide" },
  { n: 5, name: "Knowledge Games", beat: "Practice" },
  { n: 6, name: "Study Notes", beat: "Explain" },
  { n: 7, name: "Knowledge Check", beat: "Prove" },
  { n: 8, name: "Your Next Step" },
];

/* Stage 1 — Welcome — and your baseline ------------------------------ */

export const STAGE1_WELCOME =
  "Welcome to Firefighter I. This track certifies you to **NFPA 1010 (2024), Chapter 6**, taught from IFSTA *Essentials of Fire Fighting*, 8th edition — and this first unit teaches the science the whole level stands on: how fire moves, grows, and can be read.";

export const STAGE1_GOAL_HEADING = "Your goal, in your own words";
export const STAGE1_GOAL_NOTE =
  "*(the unit's first notes entry — yours, never reported)*";
export const STAGE1_GOAL_PROMPT =
  "what do you want this certification to change for you? One or two sentences. You will read it again at Stage 8.";

export const STAGE1_BASELINE_INTRO =
  "**Baseline — four questions, no penalty.** This check exists so you can watch yourself move; it is not graded, it is not the Section Check, and nothing about it is reported. Answer from what you know today:";

export const STAGE1_BASELINE_QUESTIONS: string[] = [
  "Heat reaches a firefighter's face across a room before anything touches it. Which transfer is that?",
  "A room's contents ignite near-simultaneously. What is that event called — and is it a bigger fire, or a different kind of event?",
  "Air enters a fire compartment low and heat leaves high. What is the stream between them called, and why does your position in it matter?",
  "Washington certifies to NFPA 1010 (2024). Your skill-sheet packet prints a different standard and year. Which, and is the packet wrong?",
];

export const STAGE1_BASELINE_OUTRO =
  "*(The whys live in the lessons ahead; the baseline's answers are revisited at Stage 7, where you will grade your own movement. Your answers stay on this device, so Stage 7 belongs on this device too.)*";

/** The member form of the outro (Baseline Pair, Nov 14, 2026):
 *  the record follows the member — the same sentence with the
 *  account named where the device form names the device. */
export const STAGE1_BASELINE_OUTRO_MEMBER =
  "*(The whys live in the lessons ahead; the baseline's answers are revisited at Stage 7, where you will grade your own movement. Your answers live in your account, so Stage 7 meets you wherever you sign in.)*";

/* Stage 2 — the four lessons ------------------------------------------ */

export const STAGE2_WHY =
  "*Why this subject opens the track: every later unit — ventilation, attack, search — is applied fire dynamics. The research academy's model puts dynamics first (its prerequisite course for live-fire training opens there); this Desk teaches it here, in the product, on the same reasoning.*";

export interface Intro1Lesson {
  id: "b1" | "b2" | "b3" | "b4";
  heading: string;
  body: string[];
  check: { question: string; why: string };
  experience?: string;
}

export const INTRO1_LESSONS: Intro1Lesson[] = [
  {
    id: "b1",
    heading: "B1 · Heat moves three ways",
    body: [
      "Heat travels by **conduction** — through a solid, molecule to molecule, the way a steel beam carries heat into the next compartment (Essentials Ch. 5, pp. 147–148) — by **radiation** — as energy through space, the heat on your face across a room before anything touches you (pp. 149–150) — and by **convection** — carried by moving hot gases, which is why heat banks at the ceiling and the lowest layer is the coolest. **Coolest is not tenable:** the layer tells you where the heat is — it says nothing about the gases, the visibility, or the oxygen at the floor, and tenability is all of those at once. A firefighter who can name which way heat is moving can predict where the fire is going; a firefighter who cannot is only watching it arrive.",
    ],
    check: {
      question:
        "A closed steel door is hot at the top of the frame and cool at the bottom. Which transfer is doing most of that work, and what does the gradient itself tell you?",
      why: "Convection stratifies the hot gases high — the gradient is the layer, made touchable; conduction through the door is real but secondary. The why matters more than the label: read the door and you have read the room's layering.",
    },
    experience:
      "**Experience — the Heat Transfer Lab:** this lesson's interactive form. Set the variables (material · distance · gas movement — chosen from authored sets, as this estate's controls run) and watch the three transfers change state: which one reaches the target first, and what the layer does as the gases move. The lab is B1 with your hands on it.",
  },
  {
    id: "b2",
    heading: "B2 · How a compartment fire grows — and the moment it doesn't grow, it jumps",
    body: [
      "A compartment fire develops: ignition, growth, fully developed, decay. The event that ends the growth stage is **flashover** — the rapid transition when the compartment's exposed surfaces ignite near-simultaneously (Essentials Ch. 5, p. 166). Flashover is not a bigger fire; it is a change of state, from a fire *in* a room to a room *on* fire, and survival inside it is measured in seconds. Its precursors — rollover in the smoke layer, rapidly rising heat pushing you down — are readable, which is why this track teaches recognition before tactics. The mirror hazard is the **backdraft**: a ventilation-limited compartment, full of hot unburned gases, that ignites explosively when air is suddenly admitted. Same room, two failure modes: one from heat, one from oxygen. Which one you meet is set by the compartment — its fuel, its oxygen, its openings — and the door you are about to open is the one part of that equation in your hand.",
    ],
    check: {
      question:
        "Smoke is banked low, heat is high, and almost no flame is showing. Name the trap in opening the door wide, and the discipline that answers it.",
      why: "A ventilation-limited compartment: admitting air all at once feeds the accumulated gases — the backdraft setup. The discipline **at a ventilation-limited door** is door control: limit the opening, read, coordinate water and vent — taught here because this is the setup that punishes its absence, not as a script for every door. \"No smoke showing means nothing\" cuts the other way as well — the Academy's own lesson title on the point — absence of visible fire is not absence of a working compartment.",
    },
  },
  {
    id: "b3",
    heading: "B3 · The flow path — the track's central idea",
    body: [
      "Where air enters and where heat and smoke exit, a **flow path** forms (Essentials Ch. 5, pp. 174–175): the fire pulls intake air low and exhausts heat high, and everything in that path — including a firefighter — is in the exhaust stream. This single idea reorganizes tactics: every opening you make or close moves the path; a closed door is a flow-path control, which is why the research keeps finding survivability behind closed doors, and why ventilation is taught on this track as a *coordinated* act (§§6.3.11–6.3.12 with §6.3.10), never as a reflex. When you hear \"vent early, vent often\" from an older school, you now know the question to ask: *vent into what path, with water where, and who is standing in it?*",
    ],
    check: {
      question:
        "A crew ventilates a roof over a fire room while the attack line is still making the hallway, uncharged. Walk the flow path and name the failure.",
      why: "The new exhaust pulls heat and flame through the hallway — the attack crew is standing in the path the ventilation just created. Ventilation without coordination doesn't help the attack; it aims the fire at it.",
    },
  },
  {
    id: "b4",
    heading: "B4 · Modern fuels changed the clock — and smoke is the message",
    body: [
      "The research finding this track treats as settled: today's furnishings — synthetic, petroleum-based — burn faster and produce more toxic smoke than the legacy furnishings the older tactics were timed against (Kerber 2010 — the comparison as his legacy-vs-contemporary burns tested it; real rooms vary with fuel load, ventilation, and size, and the teaching takes the tested direction, not a guarantee for any single room). Fire development that once allowed a working window now runs on a shorter clock, which is why this track's tactics assume speed: faster water, tighter coordination, less time spent reading a room from inside it. And smoke itself is data — its volume, velocity, density, and color are the compartment's instruments — read together, in context, and never as certainties: smoke reports conditions; it does not name fuels (the Academy's vertical-ventilation course carries a standing tactical consideration on exactly this: *Observe Smoke Conditions*). A firefighter who reads smoke is doing §6.3.9 and §6.3.10 work before either begins.",
    ],
    check: {
      question:
        "Two comparable rooms — same size, same ventilation — one furnished in 1980, one furnished today. Which reaches flashover first, and what does that do to the search decision?",
      why: "Today's room, on the tested comparison — modern fuels shorten every timeline, so the search decision is made with less margin and more reliance on what can be read from the door: smoke, heat, sound. The science changed the tactics; the tactics in this track are the changed ones.",
    },
    experience:
      "**Experience — the Changing Fire Environment:** this lesson's interactive form. The same room, furnished two ways, run side by side on the tested comparison — and it ends where the science ends: two columns, **what can be concluded** (the tested direction, the shorter clock) and **what cannot** (any single real room's timeline, which fuel load, ventilation, and size will decide). Reading a finding with its limits is a fireground skill, not a footnote.",
  },
];

/* Stage 3 — Explore the Fireground ------------------------------------ */

export const STAGE3_FRAME_INTRO =
  "**The frame — the standard is NFPA 1010 (2024), Chapter 6 — Firefighter I.** Its fireground core is §6.3, twenty-one job performance requirements, §6.3.1 through §6.3.21. This is your spine — the whole Firefighter I track hangs on it, and this unit teaches you to read your own progress on it:";

export const INTRO1_JPRS: string[] = [
  "§6.3.1 SCBA use",
  "§6.3.2 respond on apparatus",
  "§6.3.3 work areas at emergency scenes",
  "§6.3.4 force entry into a structure",
  "§6.3.5 exit a hazardous area as a team",
  "§6.3.6 ground ladders",
  "§6.3.7 passenger vehicle fire",
  "§6.3.8 exterior Class A fires",
  "§6.3.9 search and rescue in a structure",
  "§6.3.10 interior structure fire attack",
  "§6.3.11 horizontal ventilation",
  "§6.3.12 vertical ventilation",
  "§6.3.13 overhaul",
  "§6.3.14 conserve property",
  "§6.3.15 connect a pumper to a water supply",
  "§6.3.16 incipient A/B/C fires (extinguisher)",
  "§6.3.17 scene lighting equipment",
  "§6.3.18 turn off building utilities",
  "§6.3.19 ground cover fire",
  "§6.3.20 tie a knot",
  "§6.3.21 air monitoring",
];

export const STAGE3_FRAME_OUTRO =
  "Communications (§6.2) and Preparedness and Maintenance (§6.5) stand beside them in the same chapter.";

export const STAGE3_TEXTBOOK =
  "**The textbook is IFSTA *Essentials of Fire Fighting*, 8th edition.** The chapters this track teaches from: 4 Building Construction · 5 Fire Dynamics · 6 PPE · 7 Portable Fire Extinguishers · 8 Ropes and Knots · 9 Ground Ladders · 10 Forcible Entry · 11 Structural Search and Rescue · 12 Tactical Ventilation · 13 Fire Hose, Hose Operations, and Hose Streams · 14 Fire Suppression · 15 Overhaul, Property Conservation, and Scene Preservation · 16 First Aid Provider — over the foundations of Chapters 1–3.";

export const STAGE3_WA_HEADING = "Washington candidates — learn this now, not at the test center.";
export const STAGE3_WA_BODY =
  "Washington's State Fire Marshal's Office certifies Firefighter I to NFPA 1010 (2024) with Essentials 8e — this frame exactly. But the skill-sheet packet (form 3000-420-076) still prints **NFPA 1001, 2019 Edition, Chapter 4** on every sheet. Both numbers are real: two editions of the same line of standard, and this Desk has mapped every Washington sheet to its 1010 home — **78 sheets across both firefighter levels: 60 direct, 15 application-level, 3 general** — and the grades ride with the claim wherever it prints: a mapping with application and general grades is a bridge, not interchangeability. When a sheet's number and this training's number disagree, the sheet is speaking 2019 and we are speaking 2024, and they mean the same fireground.";

export const STAGE3_ADDITIONS_HEADING = "Added information (the Desk's additions, beyond any one source):";

export const INTRO1_MISCONCEPTION_LEDGER: { claim: string; correction: string }[] = [
  {
    claim: "No smoke showing means a cold building",
    correction: "a sealed, ventilation-limited compartment shows little and holds the most",
  },
  {
    claim: "Ventilation always helps",
    correction:
      "it helps the path you intend and hurts on the path you create — and its condition rides with the line wherever it travels: vent into what path, with water where, and who is standing in it?",
  },
  {
    claim: "Flashover is just a big fire",
    correction: "it is a change of state; size is not the mechanism",
  },
  {
    claim: "The packet's 1001 numbers mean I'm studying the wrong book",
    correction: "the Washington lesson above — two editions, one fireground",
  },
];

export const STAGE3_EXAM_MIRROR =
  "**The exam mirror** — this unit's teaching is checked by our Firefighter I bank's dynamics block (Area 2, fourteen questions) and its flow-path/ventilation block (ff1-080 through ff1-091) — every question carrying its explanation and citation in place. The bank is not separate from the training; it is the training, asked back.";

export const STAGE3_STANDARD_WORDS =
  "**The standard's own words, kept** — some sentences should be memorized as written, and this track says which: §6.3.9 requires you to *\"conduct a search and rescue in a structure operating as a member of a team.\"* The team clause is part of the requirement.";

export const STAGE3_DEEPDIVE_HEADING = "The deep-dive layer (for the learner who wants the science):";
export const INTRO1_DEEP_DIVE: string[] = [
  "**Essentials Chapter 5, whole** — the loci above are this unit's pins; the chapter is the dive. **Chapter 12 (Tactical Ventilation), pp. 507–537**, is the dynamics dive's tactical half.",
  "**Kerber 2010** — *Impact of Ventilation on Fire Behavior in Legacy and Contemporary Residential Construction* (DOI 10.54206/102376/GIEQ2593): §6 (pp. 64–75) and Table 12 (p. 75) carry the legacy-vs-modern comparison behind B4, in the researcher's own numbers.",
  "**NFPA 1700** — *Guide for Structural Fire Fighting*: the guide the research academy's flagship course is built on; §10.6 is this estate's pinned locus for ventilation–suppression timing. The standard behind the science, for the learner who reads standards for pleasure.",
  "**The Academy as further study** — FSRI's Fire Safety Academy remains free and is named here as what it is: the research source this unit teaches from, whose full courses (Prerequisites for Live Fire Training Participants · Evidence-Based Structural Firefighting · the ventilation pair · the coordinated-attack set) a learner may take at the source, with this Desk's sequence recommendation standing: dynamics prerequisites first, the flagship as the spine, ventilation as its own doors, coordination at three scales, the safety cluster woven through.",
];

export const STAGE3_PROVENANCE =
  "*Provenance, printed as this Desk's rule requires: research findings and course structures attributed to the Fire Safety Research Institute and UL's Kerber 2010 are used as information and examples, cited at each use; the teaching text, the additions, the checks, and the testing are The Prevention Desk's own.*";

/* Stage 4 — Scenario Lab ---------------------------------------------- */

export const STAGE4_STANDARD =
  "*The interactive-video standard runs this stage: scene → pause → decision → feedback → continue → debrief with sources → teach-back. A wrong call replays from the decision point — the replay is the lesson. Scenarios are teaching fiction; the doctrine inside them is pinned. Captions, transcript, playback speed, and a full text alternative are standard on every unit, not accommodation.*";

/* Stage 5 — Knowledge Games -------------------------------------------- */

export interface SpineGameEntry {
  jpr: string;
  chapter: string;
  why: string;
}

export const SPINE_GAME: SpineGameEntry[] = [
  {
    jpr: "§6.3.9 — Search and rescue",
    chapter: "Chapter 11",
    why: "the chapter and the JPR share a name and a subject; §6.3.9's team clause is Ch. 11's operating assumption.",
  },
  {
    jpr: "§6.3.11 — Horizontal ventilation",
    chapter: "Chapter 12, Tactical Ventilation",
    why: "both ventilation JPRs live in the one tactics chapter — the pair is a chapter, split by axis.",
  },
  {
    jpr: "§6.3.4 — Force entry",
    chapter: "Chapter 10",
    why: "one generic JPR, however many doors it is practiced on.",
  },
  {
    jpr: "§6.3.6 — Ground ladders",
    chapter: "Chapter 9",
    why: "the ladder JPR and the ladder chapter, one to one.",
  },
  {
    jpr: "§6.3.20 — Tie a knot",
    chapter: "Chapter 8",
    why: "the oldest examined skill keeps its own chapter.",
  },
  {
    jpr: "§6.3.16 — Incipient A/B/C fires",
    chapter: "Chapter 7",
    why: "a judgment JPR — which fires are yours to stop.",
  },
  {
    jpr: "§6.3.10 — Interior attack",
    chapter: "Chapter 14",
    why: "attack is suppression's core act; the JPR's home is where the water is.",
  },
  {
    jpr: "§6.3.13 — Overhaul",
    chapter: "Chapter 15",
    why: "the chapter carries §6.3.13 and §6.3.14 together — overhaul and salvage are one post-fire discipline.",
  },
];

/** The spine game's chapter choices (the eight homes the deck deals). */
export const SPINE_GAME_CHAPTERS: string[] = [
  "Chapter 7",
  "Chapter 8",
  "Chapter 9",
  "Chapter 10",
  "Chapter 11",
  "Chapter 12, Tactical Ventilation",
  "Chapter 14",
  "Chapter 15",
];

export const MATCH_THE_MISSION: { jpr: string; task: string }[] = [
  { jpr: "§6.3.15", task: "connect a pumper to a water supply" },
  { jpr: "§6.3.18", task: "turn off building utilities" },
  { jpr: "§6.3.21", task: "air monitoring" },
  { jpr: "§6.3.17", task: "scene lighting" },
  { jpr: "§6.3.8", task: "exterior Class A fires" },
  { jpr: "§6.3.19", task: "ground cover fire" },
];

export const MATCH_THE_MISSION_INTRO =
  "**Match the Mission.** JPR ↔ the task it names, dealt from the verified map: §6.3.15 ↔ connect a pumper to a water supply · §6.3.18 ↔ turn off building utilities · §6.3.21 ↔ air monitoring · §6.3.17 ↔ scene lighting · §6.3.8 ↔ exterior Class A fires · §6.3.19 ↔ ground cover fire. A mismatch opens the why, in place.";

export const BUILD_THE_SEQUENCE_FENCE =
  "*Fence, printed on the game: validated procedures only — this game's sequences are the Washington skill-sheet procedures of record, no invented steps.*";

export const BUILD_THE_SEQUENCE_EXAMPLE =
  "Example deck: the SCBA donning-and-check sequence, ordered from its sheet; a wrong order names the step the sheet puts there and why the order is the safety.";

export const SCBA_SEQUENCE_TITLE = "The SCBA donning-and-check sequence";

/** One card of the SCBA sequence deck — one slot in Skill Sheet
 *  6-3's order. The label is the slot's primary text (the
 *  over-the-head method's, and every shared step's); steps 6–7
 *  — the only steps where the two methods differ — carry the
 *  coat method's text on the SAME card (`coat`), and the two
 *  methods converge again at step 8. Steps 13–14 are CORE by
 *  Eric's SME pass: the source's "if equipped" conditional is
 *  not carried. */
export interface SCBA_SEQUENCE_CARD {
  step: number;
  label: string;
  coat?: string;
  pinpoint: string;
  core?: boolean;
  note?: string;
}

/** THE SCBA DECK — Build the Sequence's dealt deck, from the
 *  deck sheet of record (the Division's SCBA deck sheet, Nov 4,
 *  2026) on Eric's SME pass the same day: the 16 steps of
 *  *Essentials of Fire Fighting*, 8th edition, Firefighter I
 *  volume, Chapter 6 — Skill Sheet 6-3, "Don SCBA" [NFPA 1010,
 *  6.3.1, 6.3.2], pp. 251–254 — each card pinpointed to its
 *  source step. Card labels are the sheet's own Desk-worded
 *  summaries, transcribed; both donning methods ride the one
 *  deck, on the one slot card where they differ. */
export const SCBA_SEQUENCE_DECK: SCBA_SEQUENCE_CARD[] = [
  { step: 1, label: "Check the cylinder — full", pinpoint: "Skill Sheet 6-3, Step 1 · p. 251" },
  {
    step: 2,
    label: "Position the pack — straps extended, untangled",
    pinpoint: "Skill Sheet 6-3, Step 2 · p. 251",
  },
  {
    step: 3,
    label: "Open the cylinder valve fully",
    pinpoint: "Skill Sheet 6-3, Step 3 · p. 251",
  },
  {
    step: 4,
    label: "Listen — PASS alarm, low-air alarm, leaks",
    pinpoint: "Skill Sheet 6-3, Step 4 (a–c) · p. 251",
  },
  {
    step: 5,
    label: "Compare gauges — cylinder vs regulator",
    pinpoint: "Skill Sheet 6-3, Step 5 · p. 251",
  },
  {
    step: 6,
    label: "Lift overhead — elbows into the strap loops",
    coat: "Coat method — grasp the shoulder straps and raise",
    pinpoint: "Skill Sheet 6-3, Step 6 · p. 252",
  },
  {
    step: 7,
    label: "Let the pack slide down your back",
    coat: "Coat method — guide elbows through one arm at a time and swing the pack around the shoulders",
    pinpoint: "Skill Sheet 6-3, Step 7 · p. 252",
  },
  {
    step: 8,
    label: "Straps — chest, waist, shoulders",
    pinpoint: "Skill Sheet 6-3, Step 8 · p. 252",
  },
  {
    step: 9,
    label: "Don the facepiece — tighten straps",
    pinpoint: "Skill Sheet 6-3, Step 9 · p. 253",
  },
  {
    step: 10,
    label: "Seal check — test seal + exhalation valve",
    pinpoint: "Skill Sheet 6-3, Step 10 · p. 253",
    note: "The sheet's NOTE: not all facepieces can be seal-checked without the regulator attached and activated.",
  },
  { step: 11, label: "Don the hood", pinpoint: "Skill Sheet 6-3, Step 11 · p. 253" },
  { step: 12, label: "Don the helmet", pinpoint: "Skill Sheet 6-3, Step 12 · p. 253" },
  {
    step: 13,
    label: "Activate PASS",
    pinpoint: "Skill Sheet 6-3, Step 13 · p. 253",
    core: true,
  },
  {
    step: 14,
    label: "HUD check — first breath, call the lights",
    pinpoint: "Skill Sheet 6-3, Step 14 · p. 253",
    core: true,
  },
  { step: 15, label: "Don gloves", pinpoint: "Skill Sheet 6-3, Step 15 · p. 253" },
  {
    step: 16,
    label: "Connect / activate air supply",
    pinpoint: "Skill Sheet 6-3, Step 16 · p. 253",
  },
];

/** Grade one dealt order against the deck: correct when the
 *  dealt step numbers stand in the sheet's own order. Pure. */
export function scbaSequenceIsOrdered(dealtSteps: number[]): boolean {
  return (
    dealtSteps.length === SCBA_SEQUENCE_DECK.length &&
    SCBA_SEQUENCE_DECK.every((c, i) => dealtSteps[i] === c.step)
  );
}

export const FIND_THE_MISCONCEPTION_INTRO =
  "**Find the Misconception.** Part C's ledger is the deck: a statement is dealt; call it — *sound, or the ledger?* — and if it is the ledger, state the correction. The four ledger lines are the first deck; the deck grows only from SME-passed units.";

export const CHALLENGE_MODE_LINE =
  "**Challenge Mode** carries all four games untimed (the standard form) or timed (the learner's election): matching · sequencing · sorting · misconception. Untimed is never the lesser mode; it is the practice form.";

/* Stage 6 — Study Notes ------------------------------------------------- */

export const STAGE6_FENCE =
  "*This unit's notes panel — the first surface of your Notebook: what you write here persists as yours across units and sessions, under the Notebook's fences — never reported — graded nowhere but your own teach-back check, on its concepts, in your session, on this device, its grade yours and reporting nowhere — and never merged with your miss journal, which is a different record under its own wall. The miss journal — Mistake-to-Mastery — is where bank misses collect: each miss written down with its cause named, so the retry starts from the misunderstanding; the Notebook is where your thinking lives. The two never copy each other.*";

export interface Intro1NotePrompt {
  key: string;
  label: string;
  kind: "text" | "draw";
}

export const INTRO1_NOTE_PROMPTS: Intro1NotePrompt[] = [
  {
    key: "b1-own-words",
    kind: "text",
    label:
      "**B1, in your own words:** heat is moving onto your crew's position right now — which way, and how do you know?",
  },
  {
    key: "b2-two-failures",
    kind: "text",
    label:
      "**B2:** flashover and backdraft are the same room failing two ways. Write the difference in one sentence each, without looking back.",
  },
  {
    key: "b3-flow-path-drawing",
    kind: "draw",
    label:
      "**B3:** draw the flow path of the last structure you were in — door, fire room, your position. Where were you standing in it? *(Draw/annotate is a Notebook form: the picture is a note.)*",
  },
  {
    key: "b4-smoke",
    kind: "text",
    label:
      "**B4:** what did the smoke tell you at your last working fire — or, if you have not had one yet, at a training burn, or the fire you know best — and what did you only understand afterward?",
  },
  {
    key: "washington-line",
    kind: "text",
    label:
      "**The Washington line:** write both numbers — the standard you certify to, and the edition your packet prints — and the sentence you would say to a candidate confused by them.",
  },
  {
    key: "one-misconception",
    kind: "text",
    label:
      "**One misconception** from the ledger that you have heard said out loud, and the correction you would give now.",
  },
  {
    key: "teach-back-door",
    kind: "text",
    label:
      "**Explain It in Your Own Words — the teach-back:** explain the Stage 4 door decision (Scene 1, pause point 1) as if to a new recruit. Feedback comes back on the **concept** — what the layer was, what the opening risked — never on your style. A teach-back that gets the doctrine right in rough words passes; one that sounds polished and gets the compartment wrong does not.",
  },
];

/* Stage 7 — Knowledge Check ---------------------------------------------- */

export const STAGE7_INTRO =
  "*Five ways of being asked, the authoring program's taxonomy — every answer with its why, in place. This check measures recall, understanding, and application; it reports your progress on this unit's map. It does not predict an exam, and it does not certify a skill: this product builds knowledge — the skill sheets and the drill ground build skill, and the two are never blurred on this face.*";

export interface Intro1CheckItem {
  id: string;
  kind: string;
  prompt: string;
  why: string;
  /** The stage a miss routes back to, in place. */
  routeStage: number;
}

export const INTRO1_CHECK_ITEMS: Intro1CheckItem[] = [
  {
    id: "explain-difference",
    kind: "Explain the difference",
    prompt: "Flashover and backdraft: the mechanism of each, in your own words.",
    why: "Heat-driven change of state in an oxygen-fed compartment vs ignition of accumulated gases on sudden air — the compartment's state decides; your door is the part of it you control.",
    routeStage: 2,
  },
  {
    id: "interpret-visual",
    kind: "Interpret the visual",
    prompt:
      "A described read: smoke is pushing black and fast from a single vent, nothing showing elsewhere. State what it is doing, how hard it is working — and one thing you cannot conclude from out here.",
    why: "Volume, velocity, density read together say a working, ventilation-limited fire; what cannot be concluded is the fuel — smoke reports conditions, it never names fuels.",
    routeStage: 2,
  },
  {
    id: "find-error",
    kind: "Find the error",
    prompt:
      "\"The crew went low, where the air was coolest, so the floor layer was tenable for the search.\"",
    why: "The error is the inference: coolest is not tenable — the layer locates the heat and says nothing about gases, visibility, or oxygen.",
    routeStage: 2,
  },
  {
    id: "apply-concept",
    kind: "Apply the concept",
    prompt:
      "Your crew is making the hallway; the roof team asks to open up over the fire room before your line is charged. Make the call and give the reason.",
    why: "Hold the vent: the new exhaust draws the flow path through the uncharged hallway — ventilation is coordinated with water ready and the crew out of the path, or it aims the fire.",
    routeStage: 2,
  },
];

export const STAGE7_ITEM5 =
  "**Teach it back.** Your Stage 6 teach-back stands as this item; if you skipped it, it is waiting there.";

export const STAGE7_BASELINE_HEADING = "Your baseline, revisited:";
export const STAGE7_BASELINE_BODY =
  "Stage 1's four questions are re-dealt. Where you moved, the unit says so; where you didn't, it names the lesson to re-walk.";

export const STAGE7_MISS_ROUTING =
  "**A miss is not an ending:** it routes — to the lesson, in place — and, in the bank, into Mistake-to-Mastery — your miss journal — where the retry (explain the misunderstanding → a different practice item → a scheduled review) lives inside your own wall.";

/* Stage 8 — Your Next Step ----------------------------------------------- */

export const INTRO1_NEXT_STEPS: string[] = [
  "**Read your goal again** (Stage 1). Still the sentence you would write? Edit it — it is yours.",
  "**The Daily Size-Up** — a new question every day, free, on the gate face's standing offer — is this unit's daily continuation; today's is waiting.",
  "**Your path from here:** this unit is Step 0 of the Firefighter I track on your cert tree — the frame (Stage 3) is your map of what the track holds, and the next unit opens where this one's spine points: the §6.3.1 door (SCBA use) stands behind the whole fireground, and the track builds it next. Your tree keeps your states as you go — completion, checks, and returns — shown to you, and to no one else.",
  "**Depth, when you want it:** Stage 3's deep-dive layer is the standing pointer — Essentials Ch. 5 whole, Kerber §6, the Academy at the source.",
  "**The systems-literacy Step 0 stands open beside this track:** Intro 5, the Sprinkler Vocabulary micro — the words printed on the hardware, the plan, the placard, and the report, taught first in one short sitting. It belongs to no track; it serves anyone whose work touches a sprinklered building, and it stands open on the shelf to every member.",
];

/* The flashcard set ------------------------------------------------------ */

export const INTRO1_FLASHCARD_INTRO =
  "**The flashcard set (18 cards — typed; self-rating: Know it / Almost / Need to review — one correct answer never equals mastery)**";

export const INTRO1_FLASHCARD_SCHEDULING =
  "*Scheduling: the set runs on the estate's FSRS-6 core (the fusion's flashcard half, under its audit); ratings move the return — Almost and Need to review come back sooner, and a mastered card is one answered right over spaced returns, not once.*";

export type Intro1CardKind = "Recall" | "Comparison" | "Application";

export interface Intro1Flashcard {
  id: string;
  kind: Intro1CardKind;
  front: string;
  back: string;
}

export const INTRO1_FLASHCARDS: Intro1Flashcard[] = [
  {
    id: "i1-c01",
    kind: "Recall",
    front: "§6.3.9, in the standard's own words",
    back: "\"Conduct a search and rescue in a structure operating as a member of a team.\" The team clause is part of the requirement.",
  },
  {
    id: "i1-c02",
    kind: "Recall",
    front: "Conduction",
    back: "Heat through a solid, molecule to molecule. (Ch. 5, pp. 147–148.)",
  },
  {
    id: "i1-c03",
    kind: "Recall",
    front: "Radiation",
    back: "Heat as energy through space — felt before it is touched. (Ch. 5, pp. 149–150.)",
  },
  {
    id: "i1-c04",
    kind: "Recall",
    front: "Convection",
    back: "Heat carried by moving hot gases — the reason heat banks high and the low layer stays coolest. Coolest is not the same as tenable.",
  },
  {
    id: "i1-c05",
    kind: "Recall",
    front: "Flashover",
    back: "The compartment's change of state: surfaces igniting near-simultaneously. Not a bigger fire — a different event. (Ch. 5, p. 166.)",
  },
  {
    id: "i1-c06",
    kind: "Recall",
    front: "Backdraft",
    back: "The other failure: a sealed, gas-rich compartment meeting sudden air. Your door is the part of it you control.",
  },
  {
    id: "i1-c07",
    kind: "Recall",
    front: "Flow path",
    back: "Intake low, exhaust high, everything between in the stream — including you. (Ch. 5, pp. 174–175.)",
  },
  {
    id: "i1-c08",
    kind: "Recall",
    front: "Modern fuels",
    back: "In tested comparisons, synthetics burn faster and dirtier than legacy furnishings — plan on the shorter clock. (Kerber 2010.)",
  },
  {
    id: "i1-c09",
    kind: "Recall",
    front: "§6.3.1",
    back: "SCBA use — §6.3's first JPR; protection rides every door.",
  },
  {
    id: "i1-c10",
    kind: "Recall",
    front: "§6.3.14",
    back: "Conserve property — salvage is an examined skill, not a courtesy.",
  },
  {
    id: "i1-c11",
    kind: "Recall",
    front: "§6.3.15",
    back: "Connect a pumper to a water supply — the attack begins at the water, not the nozzle.",
  },
  {
    id: "i1-c12",
    kind: "Recall",
    front: "§6.3.16",
    back: "Incipient A/B/C — know which fires are yours to stop.",
  },
  {
    id: "i1-c13",
    kind: "Recall",
    front: "§6.3.20",
    back: "Tie a knot. Still examined.",
  },
  {
    id: "i1-c14",
    kind: "Recall",
    front: "§6.3.21",
    back: "Air monitoring — read the atmosphere before you trust it.",
  },
  {
    id: "i1-c15",
    kind: "Recall",
    front: "The Washington card: 1010 or 1001?",
    back: "Both — certification to NFPA 1010 (2024); the packet prints NFPA 1001 (2019) Ch. 4. Every sheet is mapped across — 60 direct, 15 application-level, 3 general.",
  },
  {
    id: "i1-c16",
    kind: "Comparison",
    front: "§6.3.11 vs §6.3.12",
    back: "Horizontal vs vertical ventilation — one chapter (Ch. 12), two axes, two timing problems.",
  },
  {
    id: "i1-c17",
    kind: "Comparison",
    front: "Flashover vs backdraft",
    back: "Heat's failure vs oxygen's: one is a compartment changing state with air present; the other is stored gas meeting air suddenly. The compartment's state decides; your door is the part you control.",
  },
  {
    id: "i1-c18",
    kind: "Application",
    front: "The hallway call",
    back: "The roof team wants to vent over the fire room; your line is uncharged in the hall. Hold it — the vent draws the path through your crew. Coordinate: water ready, crew clear, then vent.",
  },
];

/* Audio walk-through ------------------------------------------------------ */

export const INTRO1_AUDIO_TITLE = "Audio walk-through (2:46 — the lesson, not the tour)";
export const INTRO1_AUDIO_DIRECTION = "*[Narration, one voice, unhurried.]*";

export const INTRO1_AUDIO_SCRIPT: string[] = [
  "This is Firefighter I, lesson one — and the whole lesson is one idea: fire moves, and your job is to know where it's going before it gets there.",
  "Heat moves three ways. Through solids — conduction, the beam carrying fire into the next room inside the wall. Through space — radiation, the heat on your face before anything touches you. And on moving gas — convection, hot air rising and banking at the ceiling, which is why a room can be unsurvivable standing up while the air at the floor is cooler — cooler, not safe: heat is only one of the things that decides whether a layer can be lived in. When you touch a door and it's hot at the top and cool at the bottom, you're not feeling the door. You're feeling the layers.",
  "A room fire grows in stages, but it doesn't always grow politely. At flashover, the whole compartment changes state at once — everything in it ignites. That's not a bigger fire; it's a different event, and inside it you have seconds. The other way a room kills is quieter: sealed up, starved of air, full of hot gas that never burned — and then somebody opens the door wide. Backdraft. Learn to fear both, and to read for both, because the door in your hand is the part of that equation you control.",
  "Between the air coming in and the heat going out, there's a river: the flow path. Everything in it gets the fire's exhaust. Every window you break, every door you prop, moves that river. This is why this course will never teach you to ventilate as a reflex. Ventilation is a coordinated act — with water ready, with the crew out of the path — or it is the fire, aimed.",
  "And the clock is shorter than it used to be. Modern furnishings, in the research burns, burn faster than the furniture your instructors' instructors trained on. The research on that is solid, it's cited in your deep-dive layer, and it means this: read the smoke from outside — its speed, its density, its color are the room's instruments, read together and never as certainties — commit early, and don't spend time you no longer have.",
  "Two things to carry out of this lesson. First, the frame: you are certifying to NFPA 1010, 2024 edition, Chapter 6 — and if your Washington packet says 1001, 2019, that's the same fireground in an older edition's numbers; we've mapped every sheet across, sixty direct, fifteen at application level, three general. Second, the sentence this whole level hangs on, the standard's own words for search and rescue: *conduct a search and rescue in a structure, operating as a member of a team.* Nobody on this path works alone. Now — open your notebook, and answer this lesson's prompts while it's fresh. That's what the notes are for.",
];

export const INTRO1_AUDIO_END = "*[End of script.]*";
