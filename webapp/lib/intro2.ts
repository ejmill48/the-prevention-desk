/**
 * INTRO 2 — Firefighter II Foundations: the unit's authored
 * content, as data. Every string in this module is Eric-passed
 * text, lifted VERBATIM from the cured draft of record
 * (files/Intro 2 - Firefighter II Foundations - AUTHORED DRAFT
 * (For Eric's SME Pass) - 2026-11-04.md; PLI fact-check
 * discharged — the nine-count cure + Area 2's full name stand
 * on its face; Eric's SME pass Nov 4, 2026). Nothing here is
 * re-drafted: a passage that cannot build as written is named
 * in the build record, never smoothed in this file.
 *
 * The pattern (the loop, the I-1…I-9 standard): Understand →
 * Explore → Decide → Practice → Explain → Prove → Remember —
 * and this unit's eight stages walk it in order. Inline markers
 * are the estate's companion subset (**bold** · *italic*),
 * rendered by lib/companion-render at the face.
 *
 * Facts govern from the Source-Pin Pack — Intro 2 (Nov 4,
 * 2026): the Ch. 7 frame (14 JPRs) · course doors stated BY
 * JPR (§7.3.2's fourteen-course bench · course/100 partial for
 * §7.3.1 · course/161 for §§7.5.1–2 · §7.3.3 expressly NO
 * DOOR — the textbook + bank carry it; no door is invented for
 * it anywhere in this build) · the bank's ten Areas (99) ·
 * both WA numbers.
 */

export const INTRO2_UNIT_SLUG = "intro-2";
export const INTRO2_CERT = "ff2" as const;

export const INTRO2_TITLE = "Intro 2 — Firefighter II Foundations";

export const INTRO2_PATTERN_LINE =
  "**The pattern:** **Understand → Explore → Decide → Practice → Explain → Prove → Remember.** A first session runs about 30–40 minutes; the deep-dive layer is outside the clock.";

export const INTRO2_HONEST_CENTER =
  "**This unit's honest center, printed on its face:** Firefighter II's wells are uneven. The research academy's coverage concentrates on ONE requirement — the coordinated interior attack, §7.3.2, with a fourteen-course bench — while §7.3.3 (the thermal imager) has **no Academy door at all**, and nine further JPRs carry no Academy course map of record. This unit teaches deep where the evidence runs deep (coordination · the LCAN discipline), frames honestly where the textbook and the bank carry the breadth, and invents no doors. That honesty is itself an FF-II lesson: reading a path's real shape is what officers do.";

export interface Intro2Stage {
  n: number;
  name: string;
  /** The loop beat this stage walks, where the draft names one. */
  beat?: string;
}

export const INTRO2_STAGES: Intro2Stage[] = [
  { n: 1, name: "Welcome — and your baseline" },
  { n: 2, name: "Discover — the Coordinated Level", beat: "Understand" },
  { n: 3, name: "Explore the Fireground", beat: "Explore" },
  { n: 4, name: "Scenario Lab", beat: "Decide" },
  { n: 5, name: "Knowledge Games", beat: "Practice" },
  { n: 6, name: "Study Notes", beat: "Explain" },
  { n: 7, name: "Knowledge Check", beat: "Prove" },
  { n: 8, name: "Your Next Step" },
];

/* Stage 1 — Welcome — and your baseline ------------------------------ */

export const STAGE1_WELCOME =
  "Welcome to Firefighter II. If Firefighter I made you a member of a team, this level makes you responsible for the team's work: NFPA 1010 (2024), **Chapter 7**, taught from IFSTA *Essentials of Fire Fighting* 8e — the FF-II chapters. The leap of this level is not more water. It is coordination, communication, and judgment, examined.";

export const STAGE1_GOAL_HEADING = "Your goal, in your own words";
export const STAGE1_GOAL_NOTE =
  "*(a Notebook entry — yours, never reported)*";
export const STAGE1_GOAL_PROMPT =
  "what should this level make you able to do that Level I did not?";
/** The Notebook prompt key the goal note saves under (the Intro
 *  family's convention: unit slug + this key, on the platform
 *  Notebook's one seam — lib/notebook.ts). Stage 8
 *  re-reads and edits the same note. */
export const INTRO2_GOAL_PROMPT_KEY = "goal";

export const STAGE1_BASELINE_INTRO =
  "**Baseline — four questions, no penalty** *(not graded, not reported, not the Section Check — your own before-picture)*:";

export const STAGE1_BASELINE_QUESTIONS: string[] = [
  "§7.3.2 names which requirement — performing an interior attack, or coordinating one?",
  "In the LCAN report, what does the L stand for — and does it lead, or follow?",
  "The thermal-imager requirement, §7.3.3: does the research academy's path carry a course for it?",
  "Washington's FF-II skill packet prints which standard, edition, and chapter — and which form number carries it?",
];

/* Stage 2 — Discover — the Coordinated Level ------------------------- */

export interface Intro2Lesson {
  id: "b1" | "b2" | "b3";
  heading: string;
  body: string[];
  check: { question: string; why: string };
}

export const INTRO2_LESSONS: Intro2Lesson[] = [
  {
    id: "b1",
    heading: "B1 · §7.3.2 — coordinate an interior attack: the level in one requirement",
    body: [
      "Level I's §6.3.10 asked you to *perform* an interior attack, operating as a member of a team. Chapter 7's center of gravity asks you to **coordinate** one (§7.3.2): the attack as a single act across crews — water, ventilation, search, and the flow path they share — sequenced so the parts arrive together. Everything Intro 1 taught about the flow path returns here at crew scale: uncoordinated ventilation aims the fire; uncoordinated water pushes it; the coordinator's craft is timing the whole. That this requirement carries the research academy's deepest bench — **fourteen courses** map to it, from live-fire prerequisites (course/121) through the coordinated-attack set (Single-Family · Multi-Family · Strip Mall) and the ventilation pair — is the field's own verdict on where this level's weight sits.",
    ],
    check: {
      question:
        "Your ventilation crew is ready on the roof; the attack crew is still flaking line in the yard. As the coordinator, what is your call, and what requirement are you performing?",
      why: "Hold the vent. §7.3.2 is the coordination itself — the attack is one act, and its parts are timed to each other, water and crew position first. Performing your own part early is Level I instinct; holding it for the whole is the Level II requirement.",
    },
  },
  {
    id: "b2",
    heading: "B2 · LCAN — how this level talks",
    body: [
      "A coordinator's instrument is the report, and the standard report of record is **LCAN — Location · Conditions · Actions · Needs** (Essentials FF-II Ch. 1, p. 39). It leads with **Location** — where you are — because every later word is spent by someone who must first find you; a MAYDAY built on LCAN arrives whole: the location that places the crew, the conditions they face, the actions they are taking, the needs they are calling for. Chapter 7 examines the communications around it (§7.2: the incident report · communicating needs), and the discipline is the same at every scale: the report is a tool other people act on, and it is built for the receiver, not the sender.",
    ],
    check: {
      question:
        "A MAYDAY comes in: a firefighter, disoriented, gives his conditions and his needs at length — and his location never arrives clearly. What did the call cost, and what would LCAN have bought?",
      why: "Time and search area: without Location, the rescue starts from a building instead of a room. LCAN's order is not etiquette — Location first is what makes Conditions, Actions, and Needs spendable.",
    },
  },
  {
    id: "b3",
    heading: "B3 · The breadth — taught at the depth the evidence carries",
    body: [
      "Chapter 7's remaining fireground requirements are real, examined, and carried on this path chiefly by the textbook and the bank — this intro frames them; their classes teach them:",
      "**§7.3.1 · ignitable-liquid fires (foam)** and **§7.3.4 · flammable-gas cylinder fires** — Essentials **FF-II Ch. 4** (Foam Fire Fighting, Liquid Fires, and Gas Fires) is the doctrine of record; the Academy offers ONE partial door here (course/100, flammable refrigerants — the family, refrigerant-side), and the bank's Areas 2 + 3 carry the testing weight.",
      "**§7.3.5 · protect evidence of origin and cause** — **Ch. 5** (Fire Origin and Cause Determination); bank Area 6. The fireground habit this level examines: the scene is evidence until it is released.",
      "**§7.4 · vehicle extrication (7.4.1) · assist special rescue teams (7.4.2)** — **Ch. 3** (Technical Rescue Support and Vehicle Extrication Operations); bank Area 4.",
      "**§7.3.3 · operate a thermal imager** — **no Academy door, and no Washington skill sheet** (the one Ch. 7 JPR without one): the textbook and the bank carry it whole, and Stage 3's map marks it as what it is — an honest gap in the wells, not in the requirement.",
    ],
    check: {
      question:
        "A candidate asks why this intro spends its depth on coordination and only frames foam. Answer from the path's real shape.",
      why: "Because the evidence concentrates there: fourteen courses behind §7.3.2, one partial door behind the foam family. The intro teaches where the wells run deep and frames where the textbook and bank carry it — and says which is which, so the candidate's study time follows the same map.",
    },
  },
];

/* Stage 3 — Explore the Fireground ----------------------------------- */

export const STAGE3_FRAME =
  "**The frame — NFPA 1010 (2024), Chapter 7 — Firefighter II: fourteen JPRs.** §7.2 (2): incident report · communicate need · **§7.3 (5): ignitable-liquid fire with foam · coordinate an interior attack · operate a thermal imager · flammable-gas cylinder fire · protect evidence of origin and cause** · §7.4 (2): vehicle extrication · assist special rescue teams · §7.5 (5): fire safety survey · present fire safety information · preincident survey · maintain power plants, power tools, and lighting · annual service test on fire hose. Read the map's shape: §7.3 is the fireground heart, §7.5 is the level's second trade (the survey-and-service work of the firehouse week), and §7.2 is the paper that makes both defensible.";

/** The fourteen JPRs, labels verbatim from Crosswalk Stage 2
 *  as the pin pack pins them. NO door field exists on this
 *  type by design: doors are stated by JPR in the bench map
 *  below, and §7.3.3 has none — there is nothing here a face
 *  could render as a door for it. */
export const INTRO2_JPRS: string[] = [
  "§7.2.1 incident report",
  "§7.2.2 communicate need",
  "§7.3.1 ignitable-liquid fire with foam",
  "§7.3.2 coordinate an interior attack",
  "§7.3.3 operate a thermal imager",
  "§7.3.4 flammable-gas cylinder fire",
  "§7.3.5 protect evidence of origin and cause",
  "§7.4.1 vehicle extrication",
  "§7.4.2 assist special rescue teams",
  "§7.5.1 fire safety survey",
  "§7.5.2 present fire safety information",
  "§7.5.3 preincident survey",
  "§7.5.4 maintain power plants, power tools, and lighting",
  "§7.5.5 annual service test on fire hose",
];

export const STAGE3_TEXTBOOK =
  "**The textbook — Essentials 8e, the FF-II chapters:** 1 Incident Scene Operations · 2 Building Materials, Structural Collapse, and Effects of Fire Suppression · 3 Technical Rescue Support and Vehicle Extrication Operations · 4 Foam Fire Fighting, Liquid Fires, and Gas Fires · 5 Fire Origin and Cause Determination · 6 Maintenance and Testing Responsibilities · 7 Community Risk Reduction.";

export const STAGE3_BENCH_MAP =
  "**The bench map — the Academy's coverage, stated whole (added information, from this Desk's census of record):** §7.3.2: **fourteen courses** (course/121 · 103 · 102 · 101 · 148 · 149 · 88 · 83 · 94 · 75 · 82 · 80 · 95 · 106) · §7.3.1: one partial door (course/100, refrigerant-side) · §§7.5.1–7.5.2: one door (course/161, research-based public fire safety education) · §7.3.3: **no door** (one lesson touches the tool — course/88's consideration #16 — inside a course mapped elsewhere) · §§7.2.1–7.2.2 · 7.3.4 · 7.3.5 · 7.4.1–7.4.2 · 7.5.3 · 7.5.4 · 7.5.5: **no Academy course map of record.** The flagship's own enumerated 7.x rows are NOT separately pinned in the census — NOT KNOWN, and stated as such; its coordinated-attack lessons stand in the §7.3.2 family.";

export const STAGE3_WA =
  "**Washington candidates:** SFMO certifies FF-II to **NFPA 1010 (2024)** with Essentials 8e — this frame. The packet tells the older story: form **3000-420-077 (R 6/24)**, its sheets keyed to **NFPA 1001 (2019), Chapter 5**. This Desk's crosswalk bridges them — **19 sheets: 14 direct, 4 application-level, 1 general** — and the grades ride in the same breath as the claim, here and everywhere: a bridge, not interchangeability.";

export const STAGE3_ADDITIONS_HEADING = "**Added information:**";

export const INTRO2_MISCONCEPTION_LEDGER: { claim: string; correction: string }[] = [
  {
    claim: "FF-II is FF-I with more water",
    correction: "it is coordination, communication, and judgment — the water was Level I",
  },
  {
    claim: "The Academy path covers the whole level",
    correction:
      "one deep bench at §7.3.2; the textbook and the bank carry the breadth — read every path's shape before you trust it",
  },
  {
    claim: "A MAYDAY opens with your conditions",
    correction: "LCAN: Location leads — Ch. 1, p. 39",
  },
  {
    claim: "The packet's Chapter 5 numbers mean a different standard",
    correction: "the Washington bridge above: two editions of one line, 19 sheets mapped",
  },
];

export const STAGE3_EXAM_MIRROR =
  "**The exam mirror:** the ff2 bank — **99 questions, ten Areas** — is this level's breadth made testable: Area 1 Incident Management & Acting Officer Basics (9) · 2 Flammable Liquids & Gases Fire Control (10) · 3 Foam Operations (10) · 4 Vehicle Extrication & Technical Rescue Support (10) · 5 Pre-incident Planning & Surveys (10) · 6 Fire Cause & Origin Awareness (10) · 7 Hose Testing & Maintenance Records (10) · 8 Fire Safety Inspections & Public Education Support (10) · 9 Water Supply & Hydraulics Basics (10) · 10 Communications, Reports & Documentation (10). Where the Academy is narrow, the Areas are the map of what will actually be asked.";

export interface Intro2BankArea {
  n: number;
  name: string;
  count: number;
}

export const INTRO2_BANK_AREAS: Intro2BankArea[] = [
  { n: 1, name: "Incident Management & Acting Officer Basics", count: 9 },
  { n: 2, name: "Flammable Liquids & Gases Fire Control", count: 10 },
  { n: 3, name: "Foam Operations", count: 10 },
  { n: 4, name: "Vehicle Extrication & Technical Rescue Support", count: 10 },
  { n: 5, name: "Pre-incident Planning & Surveys", count: 10 },
  { n: 6, name: "Fire Cause & Origin Awareness", count: 10 },
  { n: 7, name: "Hose Testing & Maintenance Records", count: 10 },
  { n: 8, name: "Fire Safety Inspections & Public Education Support", count: 10 },
  { n: 9, name: "Water Supply & Hydraulics Basics", count: 10 },
  { n: 10, name: "Communications, Reports & Documentation", count: 10 },
];

export const STAGE3_STANDARD_CENTER =
  "**The standard's center, kept short:** §7.3.2's verb is the level's verb — *coordinate*. Level I's verbs were perform, conduct, operate. This level examines the verbs of responsibility.";

export const STAGE3_DEEP_DIVE =
  "**The deep-dive layer:** **Essentials FF-II Ch. 1** whole (the incident-scene frame LCAN lives in) · **Ch. 4** (the foam doctrine where the bench is partial) · the Academy's coordinated-attack set at the source, in the pack's sequence (121 → the attack set → the ventilation pair) · course/161 for the §7.5 teaching trade.";

export const STAGE3_PROVENANCE =
  "*Provenance: the bench census and course structures are the Fire Safety Research Institute's, from this Desk's Deep Harvest of record, cited as information; the teaching, additions, checks, and testing are The Prevention Desk's own.*";

/* Stage 4 — Scenario Lab ---------------------------------------------- */

export const STAGE4_STANDARD =
  "*The interactive-video standard: scene → pause → decision → feedback → continue → debrief with sources → teach-back; a wrong call replays from the decision point. Scenarios are teaching fiction; the doctrine is pinned. Captions, transcript, speed, and full text alternative are standard.*";

/* Stage 6 — Study Notes ------------------------------------------------- */

export const STAGE6_FENCE =
  "*This unit's notes panel — the first surface of your Notebook: what you write here persists as yours across units and sessions, under the Notebook's fences — never reported — graded nowhere but your own teach-back check, on its concepts, in your session, on this device, its grade yours and reporting nowhere — and never merged with your miss journal, which is a different record under its own wall. The miss journal is where bank misses collect; the Notebook is where your thinking lives. The two never copy each other.*";

export interface Intro2NotePrompt {
  key: string;
  label: string;
  kind: "text" | "draw";
}

export const INTRO2_NOTE_PROMPTS: Intro2NotePrompt[] = [
  {
    key: "b1-coordination",
    kind: "text",
    label:
      "**B1:** coordination failed or succeeded on a job you were on — or on a training evolution — which part arrived out of time, and what did it cost?",
  },
  {
    key: "b2-lcan-call",
    kind: "text",
    label:
      "**B2:** write a complete LCAN call for the room you are sitting in now, as if conditions were zero visibility. Read it back: could a crew find you from the first element alone?",
  },
  {
    key: "b3-framed-jpr",
    kind: "text",
    label:
      "**B3:** pick one framed JPR (§7.3.5 or §7.4.1). In your own words: what does this path actually offer you for it, and what will you do for the rest?",
  },
  {
    key: "washington-line",
    kind: "text",
    label:
      "**The Washington line:** both numbers for FF-II — the standard you certify to, the chapter your packet prints, the form number — and your sentence to a candidate who thinks the packet contradicts the training.",
  },
  {
    key: "honest-square",
    kind: "text",
    label:
      "**The honest square:** §7.3.3 in one sentence — the requirement, the gap, and what carries it.",
  },
  {
    key: "teach-back-lcan",
    kind: "text",
    label:
      "**Explain It in Your Own Words:** what does a complete LCAN call buy the coordinator? Feedback on the concept only — Location's primacy, the receiver's needs — never on style.",
  },
];

/* Stage 7 — Knowledge Check ---------------------------------------------- */

export const STAGE7_INTRO =
  "*Five ways of being asked; every why in place. This check measures recall, understanding, and application on this unit's map; it reports progress and predicts nothing — this product builds knowledge, the skill sheets and the drill ground build skill, and the two are never blurred on this face.*";

export interface Intro2CheckItem {
  id: string;
  kind: string;
  prompt: string;
  why: string;
  /** The stage a miss routes back to, in place. */
  routeStage: number;
}

export const INTRO2_CHECK_ITEMS: Intro2CheckItem[] = [
  {
    id: "explain-difference",
    kind: "Explain the difference",
    prompt: "§6.3.10 and §7.3.2: performing an interior attack vs coordinating one.",
    why: "Level I performs a part, as a team member; Level II times the parts into one act — the examined verb changes from perform to coordinate.",
    routeStage: 2,
  },
  {
    id: "interpret-visual",
    kind: "Interpret the visual",
    prompt:
      "A path map shows one JPR with fourteen courses, one with a single partial door, one with none. What does the shape tell a candidate about where to spend study time — and about the path itself?",
    why: "Depth where the wells run deep, textbook-plus-bank where they don't — and a path is trustworthy in proportion to whether it prints its own gaps, as this one does at §7.3.3.",
    routeStage: 3,
  },
  {
    id: "find-error",
    kind: "Find the error",
    prompt:
      "\"Transmitting my MAYDAY: I'll give conditions and needs first, then my location when they ask — it's more natural.\"",
    why: "Location leads — LCAN, Ch. 1 p. 39. A call that makes the receiver ask for the one element everything else hangs on has spent the rescue's first minutes.",
    routeStage: 2,
  },
  {
    id: "apply-concept",
    kind: "Apply the concept",
    prompt:
      "A refrigerant leak with fire impingement at a cold-storage warehouse. Which JPR family are you in, and what does this path actually hand you for it?",
    why: "§7.3.1's liquid/gas family — the Academy's one partial door is exactly this terrain (course/100, flammable refrigerants, refrigerant-side), with Ch. 4's doctrine and Areas 2–3 carrying the breadth. Knowing the door is partial is part of the correct answer.",
    routeStage: 2,
  },
];

export const STAGE7_ITEM5 =
  "**Teach it back.** Your Stage 6 teach-back stands as this item.";

export const STAGE7_BASELINE_HEADING = "Baseline revisited:";
export const STAGE7_BASELINE_BODY =
  "Stage 1's four, re-dealt and self-graded.";

export const STAGE7_MISS_ROUTING =
  "**A miss routes:** to the lesson in place, and in the bank to Mistake-to-Mastery, your miss journal — the miss written down with its cause named, and the retry lives inside your own wall.";

/* Stage 8 — Your Next Step ----------------------------------------------- */

export const INTRO2_NEXT_STEPS: string[] = [
  "**Your goal, re-read** (Stage 1) — edit it if the level looks different now.",
  "**The Daily Size-Up** is waiting — the daily continuation, free by the standing offer.",
  "**Your path:** this unit is Step 0 of the Firefighter II track on your cert tree. The deep bench (§7.3.2) is where the track's class authoring will spend its weight — C-6 (Evidence-Based Structural Firefighting) and C-8 (the FF-II half of search and rescue + live-fire safety) stand on the spine behind it — and the framed breadth rides its classes in spine order. Your tree keeps your states; they are yours alone.",
  "**Intro 1 stands behind you:** its dynamics are this level's physics — Stage 2 assumed them, and its unit stays open on your tree if a check sent you back.",
  "**The systems-literacy Step 0 stands open beside this track:** Intro 5, the Sprinkler Vocabulary micro — the language of water-based protection, taught first in one short sitting. It belongs to no track; it serves anyone whose work touches a sprinklered building, and it stands open on the shelf to every member.",
];

/* The flashcard set ------------------------------------------------------ */

export const INTRO2_FLASHCARD_INTRO =
  "**The flashcard set (16 cards — typed; Know it / Almost / Need to review — one correct answer never equals mastery)**";

export const INTRO2_FLASHCARD_SCHEDULING =
  "*Scheduling: the estate's FSRS-6 core, the fusion's flashcard half under its audit; mastery is spaced repeat-correct, never one-and-done.*";

export type Intro2CardKind = "Recall" | "Comparison" | "Application" | "Recognition";

export interface Intro2Flashcard {
  id: string;
  kind: Intro2CardKind;
  front: string;
  back: string;
}

export const INTRO2_FLASHCARDS: Intro2Flashcard[] = [
  {
    id: "i2-c01",
    kind: "Recall",
    front: "LCAN",
    back: "Location · Conditions · Actions · Needs (Essentials FF-II Ch. 1, p. 39). Location leads.",
  },
  {
    id: "i2-c02",
    kind: "Recall",
    front: "§7.3.2",
    back: "Coordinate an interior attack — the level's center, fourteen Academy courses deep.",
  },
  {
    id: "i2-c03",
    kind: "Recall",
    front: "§7.3.3",
    back: "Operate a thermal imager — no Academy door, no WA skill sheet; textbook + bank carry it.",
  },
  {
    id: "i2-c04",
    kind: "Recall",
    front: "§7.3.1",
    back: "Ignitable-liquid fire, with foam — Ch. 4's doctrine; one partial Academy door (course/100, refrigerants).",
  },
  {
    id: "i2-c05",
    kind: "Recall",
    front: "§7.5.5",
    back: "Annual service test on fire hose — Ch. 6; bank Area 7.",
  },
  {
    id: "i2-c06",
    kind: "Recall",
    front: "§7.3.5",
    back: "Protect evidence of origin and cause — Ch. 5; bank Area 6.",
  },
  {
    id: "i2-c07",
    kind: "Recall",
    front: "§7.2",
    back: "The report pair: incident report · communicate need.",
  },
  {
    id: "i2-c08",
    kind: "Recall",
    front: "Course/161",
    back: "The Academy's only 7.5.x door — §§7.5.1 + 7.5.2, public fire safety education.",
  },
  {
    id: "i2-c09",
    kind: "Recall",
    front: "The Washington card",
    back: "Certify to NFPA 1010 (2024); the packet (form 3000-420-077) prints NFPA 1001 (2019) Ch. 5; 19 sheets mapped — 14 direct, 4 application-level, 1 general.",
  },
  {
    id: "i2-c10",
    kind: "Comparison",
    front: "§6.3.10 vs §7.3.2",
    back: "Perform the attack (Level I, as a team member) vs coordinate the attack (Level II — the parts timed into one act).",
  },
  {
    id: "i2-c11",
    kind: "Comparison",
    front: "§7.3.2's bench vs §7.3.3's",
    back: "Fourteen courses vs none — the level's deepest well and its honest gap, one chapter apart in the same §7.3.",
  },
  {
    id: "i2-c12",
    kind: "Comparison",
    front: "FF-I packet vs FF-II packet",
    back: "1001 Ch. 4 on form 3000-420-076 vs 1001 Ch. 5 on form 3000-420-077 — both under 1010 (2024) certification; the crosswalk grades differ (78-sheet bridge at Level I's totals · 19 sheets, 14/4/1, at this level).",
  },
  {
    id: "i2-c13",
    kind: "Application",
    front: "The MAYDAY",
    back: "You are disoriented, second floor, Division B side, smoke banking, your crew is low on air and needs a ladder at the B window. Transmit: *Location* — second floor, B side — then Conditions, Actions, Needs, in that order, without being asked twice.",
  },
  {
    id: "i2-c14",
    kind: "Application",
    front: "The refrigerant call",
    back: "§7.3.1's family; the path hands you course/100 (partial, refrigerant-side) + Ch. 4 + Areas 2–3 — and the correct answer includes knowing the door is partial.",
  },
  {
    id: "i2-c15",
    kind: "Application",
    front: "The coordinator's hold",
    back: "Roof ready, line uncharged: hold the vent — §7.3.2 is the timing of the whole, not the speed of a part.",
  },
  {
    id: "i2-c16",
    kind: "Recognition",
    front: "Read the bench",
    back: "Shown three JPRs and three bench depths (14 · partial · none): match §7.3.2 → 14 · §7.3.1 → partial · §7.3.3 → none. Recognizing a path's shape is a study skill this level examines in everything but name.",
  },
];

/* Audio walk-through ------------------------------------------------------ */

export const INTRO2_AUDIO_TITLE = "Audio walk-through (2:24)";
export const INTRO2_AUDIO_DIRECTION = "*[Narration, one voice, unhurried.]*";

export const INTRO2_AUDIO_SCRIPT: string[] = [
  "Firefighter II, lesson one. Level I taught you to do the work as a member of a team. This level examines whether you can make the team's work arrive as one act — and whether you can say, clearly and in the right order, where you are and what you need.",
  "Start with the center: section 7.3.2, coordinate an interior attack. Not perform — coordinate. Water, ventilation, search, and the flow path they all share, timed to each other. It is the deepest-examined idea on this level by the field's own measure: the research academy hangs fourteen courses on it. When the roof is ready before the line is charged, the coordinator's whole craft is in one word: hold. A part performed early is not initiative. It is the attack, mistimed.",
  "Second, learn how this level talks. LCAN: Location, Conditions, Actions, Needs — Location, Conditions, Actions, Needs. It leads with where you are, because everything after it is spent by people who have to find you. A MAYDAY built on LCAN arrives whole. One that makes the receiver ask for the location has spent the rescue's first minutes before it starts.",
  "Third — and this unit will not pretend otherwise — know the shape of your own path. The academy behind this training is deep exactly where this lesson is deep, and thin where it is thin. The thermal imager requirement, 7.3.3, has no academy course at all, and no Washington skill sheet either. Foam has one partial door. Nine requirements have no course map. Your textbook and your question bank carry that breadth, and this training says so on its face, because a firefighter who cannot read a map's gaps will trust it in the wrong places.",
  "And the Washington line, once: you certify to NFPA 1010, 2024, Chapter 7. Your packet — form 3000-420-077 — prints NFPA 1001, 2019, Chapter 5. Nineteen sheets, mapped across: fourteen direct, four at application level, one general. Two editions of one line of standard. Carry both numbers and you will never be confused by either.",
  "Last, the verb. Level I's verbs were perform, conduct, operate. This level's verb is coordinate — and its second verb is protect: evidence, exposures, the crew's position in the path. Open your notebook. Write your LCAN for the room you're in. That's where this level starts: with you, findable, on the record.",
];

export const INTRO2_AUDIO_END = "*[End of script.]*";
