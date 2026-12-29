/**
 * I-5 (MICRO) — Sprinkler Vocabulary: Speaking Water-Based
 * Protection: the micro's authored content, as data. Every
 * string in this module is Eric-passed text, lifted VERBATIM
 * from the draft of record (files/Intro 5 (Micro) - Sprinkler
 * Vocabulary - Speaking Water-Based Protection - AUTHORED
 * DRAFT (For Eric's SME Pass) - 2026-11-05.md; PLI fact-check
 * discharged, no corrections; Eric's SME pass Nov 5, 2026 —
 * no edits returned). Nothing here is re-drafted: a passage
 * that cannot build as written is named in the build record,
 * never smoothed in this file.
 *
 * The pattern (the loop, the I-1…I-9 standard as it applies
 * to the micro form): Understand → Explore → Decide →
 * Practice → Explain → Prove → Remember — and this micro's
 * eight stages walk it in order, compressed to a ~20-minute
 * single sitting, as the draft prices openly on its face.
 * Inline markers are the estate's companion subset (**bold**
 * · *italic*), rendered by lib/companion-render at the face.
 *
 * Facts govern from the Source-Pin Pack — Intro 5 (Nov 5,
 * 2026): NFSA's identity and course facts from its public
 * catalog read Nov 5, 2026 (INT 7 contact hours, in-person ·
 * 13E 4 hours · the free 3-hour industry orientation · the
 * 1-hour residential course) · the vocabulary framed on
 * NFPA 13 (2022), which builds the system, and NFPA 25
 * (2023), which keeps it · the cfi bank's systems domain at
 * 15 of 50, its largest family, named as the testing layer
 * beside this training. Definitions are Desk-authored
 * plain-language teaching — no standard's verbatim text, no
 * section numbers asserted for definitions.
 *
 * PLACEMENT NOTE: the draft names no cert track for this
 * micro — it stands on "the inspector-and-firefighter shelf"
 * and fronts NFSA's ladder — so this module carries NO cert
 * constant: the unit slug is the only key the content,
 * Notebook, and deck stores bind to. The route/door limb is
 * held for the Division's placement ruling (build record §1).
 */

export const INTRO5_UNIT_SLUG = "intro-5";

export const INTRO5_TITLE =
  "I-5 (Micro) — Sprinkler Vocabulary: Speaking Water-Based Protection";

/** The D-2 fence line, printed on the face (the seat's charge
 *  names it a load-bearing element of this unit): the draft's
 *  own header words, verbatim. It renders on the unit face in
 *  components/Intro5Unit.tsx, directly under the honest
 *  center. */
export const INTRO5_D2_LINE =
  "**This is a Prevention Desk micro. It is not an NFSA product, and no endorsement is implied** — NFSA's public catalog is cited as provenance for the course facts, the way a syllabus cites its sources.";

export const INTRO5_PATTERN_LINE =
  "**The pattern:** **Understand → Explore → Decide → Practice → Explain → Prove → Remember.**";

export const INTRO5_HONEST_CENTER =
  "**This micro's honest center, printed on its face:** sprinkler work runs on a vocabulary before it runs on tools. The words are printed on the hardware, the plan, the hydraulic placard, and the inspection report — and the industry's own ladder presumes them early: the National Fire Sprinkler Association's introductory course spends part of its seven hours on \"terms and basic definitions,\" and its hydraulics course simply *assumes* you already know them. This micro teaches the language first, in one sitting, so the courses that use it can teach systems instead of spelling. **A session runs about 20 minutes.**";

export interface Intro5Stage {
  n: number;
  name: string;
  /** The loop beat this stage walks, where the draft names one. */
  beat?: string;
}

export const INTRO5_STAGES: Intro5Stage[] = [
  { n: 1, name: "Welcome — and your baseline" },
  { n: 2, name: "Discover — The Four Word-Families", beat: "Understand" },
  { n: 3, name: "Explore — Follow the Water", beat: "Explore" },
  { n: 4, name: "The Riser Room", beat: "Decide" },
  { n: 5, name: "Word Games", beat: "Practice" },
  { n: 6, name: "Study Notes", beat: "Explain" },
  { n: 7, name: "Knowledge Check", beat: "Prove" },
  { n: 8, name: "Your Next Step" },
];

/* Stage 1 — Welcome — and your baseline ------------------------------ */

export const STAGE1_WELCOME =
  "Welcome to the smallest unit on the inspector-and-firefighter shelf, and the one the others quietly presume. If you have ever read an inspection report and translated half the nouns by context — *riser, pendent, impairment, density* — this micro is the translation, done properly once. It fronts NFSA's introductory training (their INT course: seven hours on sprinklers, pumps, and standpipes), and it serves anyone whose work touches a sprinklered building: the inspector reading a system, the firefighter standing under one, the candidate meeting the systems domain of an exam.";

export const STAGE1_GOAL_HEADING = "Your goal, in your own words";
export const STAGE1_GOAL_NOTE =
  "*(this first entry starts your Notebook. It is kept on this device, in this unit, for you alone — if it can't be kept yet, write it where you keep your study notes and bring it back; nothing about it is sent anywhere)*";
export const STAGE1_GOAL_PROMPT =
  "name one document — a report, a plan, a placard — you want to read fluently when this micro is done.";
/** The Notebook prompt key the goal note saves under (the Intro
 *  family's convention: unit slug + this key, on the platform
 *  Notebook's one seam — the device store, lib/notebook.ts).
 *  Stage 8 re-reads and edits the same note. */
export const INTRO5_GOAL_PROMPT_KEY = "goal";

export const STAGE1_BASELINE_INTRO =
  "**Baseline — three questions, no penalty** *(not graded, not reported — your own before-picture)*:";

export const STAGE1_BASELINE_QUESTIONS: string[] = [
  "A sprinkler marked \"quick response\" differs from a standard-response sprinkler in what, exactly?",
  "In a dry pipe system, what is inside the piping before the valve trips — and what has to happen before water reaches a sprinkler?",
  "An inspector writes \"the system is impaired.\" What has the system lost?",
];

/* Stage 2 — Discover — The Four Word-Families (Understand) ------------ */

export interface Intro5Lesson {
  id: "v1" | "v2" | "v3" | "v4";
  heading: string;
  body: string[];
  check: { question: string; why: string };
}

export const INTRO5_LESSONS: Intro5Lesson[] = [
  {
    id: "v1",
    heading: "V1 · The sprinkler itself",
    body: [
      "A **sprinkler** is an automatic, heat-operated valve that lives at the end of the pipe, one per protected spot, each working alone. Read one the way the field reads it — by its four facts. **Orientation:** **upright** (sits on top of the pipe, throws water up against its deflector) · **pendent** (hangs below the pipe, throws water down) · **sidewall** (mounted on a wall, throws water out into the room) · **concealed** (hidden behind a cover plate that drops away first). **The heat-responsive element** is what heat breaks or melts to open it — a **frangible bulb** (glass, liquid-filled, color-coded) or a **fusible link** (soldered metal). **Response:** **standard response** vs **quick response** — how fast the element reacts, indexed by its RTI; quick is not a marketing word, it is a measured speed. **Temperature rating:** the heat level the element is built to operate at, color-coded so it can be read at a glance. And the **K-factor**: the size of the sprinkler's **orifice**, stated as the number that turns pressure into flow — the bigger the K, the more water at the same pressure. Around the sprinkler sit its **frame** (the body), its **deflector** (the disc that shapes the spray), and the **escutcheon** (the trim ring where it passes through a ceiling).",
    ],
    check: {
      question:
        "Two pendent sprinklers hang in one ceiling; one is quick response, one standard. Same fire, same heat — what differs, and what does *not*?",
      why: "The operating speed of the element — the quick-response sprinkler opens sooner under the same heat. The orientation, the water supply, and the fire do not change; response is a property of the sprinkler, not of the system.",
    },
  },
  {
    id: "v2",
    heading: "V2 · The system types — one question, four answers",
    body: [
      "Every sprinkler system answers the same question: **what fills the pipe right now, and what event lets water move?** **Wet pipe:** the pipe is full of water under pressure, always; heat opens a sprinkler and water flows *now* — the simplest system, and the most common. **Dry pipe:** the pipe holds pressurized air or nitrogen; heat opens a sprinkler, the air escapes, pressure falls, the dry valve trips, and *then* water travels — a deliberate delay bought to protect pipes from freezing. **Preaction:** the pipe holds air (supervised, sometimes pressurized); a separate *detection* event must agree before the valve admits water — built for places where an accidental discharge is its own disaster. **Deluge:** the sprinklers are open — no heat elements at all; detection trips the valve and water pours from *every* head at once, for hazards where fire outruns one-sprinkler-at-a-time. The residential family stands beside the four as contexts, not types: **NFPA 13** (the full standard), **13R** (residential occupancies up to and including four stories), **13D** (one- and two-family dwellings).",
    ],
    check: {
      question:
        "A warehouse in a cold climate keeps burst pipes impossible and accepts a short delay before water arrives. Which type is it describing, and what fills its pipes tonight?",
      why: "Dry pipe — pressurized air or nitrogen fills the piping; the delay is the air leaving and the valve tripping, and it is the price of freeze protection.",
    },
  },
  {
    id: "v3",
    heading: "V3 · The water path and its hardware",
    body: [
      "Read any system by following the water. **Supply** — city main, tank, or reservoir — meets the **fire pump** when pressure needs help (with its small partner, the **jockey pump**, holding pressure against minor leaks so the big pump doesn't start for nothing). Water rises through the **riser** — the vertical assembly where the system begins — past the **control valve** (the valve that can shut the system down; its position is *supervised*, commonly by a tamper switch, because a closed control valve is the classic silent impairment) and the **alarm/check valve** that keeps water one-directional and reports flow. Out through the **branch lines** to the sprinklers. Named on the path: the **fire department connection (FDC)** — the inlet where the engine company pumps *in* to support the system · **standpipes** — the building's own hose outlets, classed by who they're for (**Class I** fire department · **Class II** occupant hoses · **Class III** both) · the **main drain** — the valve that proves what the supply can do and drains the system for work · the **inspector's test connection** — a small test orifice that simulates one sprinkler flowing, to prove the alarm side works · **waterflow and pressure switches** — the system's voice to the alarm panel. And the two pressures every report names: **static** (the supply at rest) and **residual** (the supply while flowing) — the pair that describes what the water can actually do.",
    ],
    check: {
      question:
        "An inspector finds a control valve closed and chained, no tag, no notice. In this unit's vocabulary, what is the system — and what kind of failure is it?",
      why: "Impaired — shut down without the impairment discipline around it. It is the field's classic silent failure: the hardware is intact, the protection is gone, and only the vocabulary — and the supervision — makes it visible.",
    },
  },
  {
    id: "v4",
    heading: "V4 · The working words — demand, math, and verbs",
    body: [
      "**Density:** how much water a design promises each square foot of floor — the demand stated as a rate. **Design area** (the remote area): the patch of floor the design assumes is actually burning and flowing — density times design area is the system's promised flow. **Hydraulically calculated:** the pipe sized by math, demand-first — against the older **pipe schedule** method, pipe sized by a table counting sprinklers. **Hazen-Williams:** the industry's friction-loss formula — the equation that prices every foot of pipe in pressure (NFSA's hydraulics course assumes you know its name and job; the formula itself is that course's work, not this micro's). **Demand vs supply:** the system's promise against the water's ability — protection is where the two curves cross. **Impairment:** any state where the system cannot do its job — planned (for work, with notice and tags) or emergency (a failure, with the same discipline faster). **Listed:** tested and certified by a recognized laboratory for the use — the word that separates equipment from hardware-store resemblance. And the verb discipline the whole trade runs on, NFPA 25's: **inspect** (look — visual, on a schedule) ≠ **test** (operate — prove it works) ≠ **maintain** (repair and keep — restore it). A report that blurs the verbs blurs the evidence.",
    ],
    check: {
      question:
        "A report reads \"system inspected\" for a visit where the main drain was opened and flow readings taken. What is wrong with the sentence?",
      why: "The verb: opening the drain and taking readings is a test, not an inspection. The sentence understates — and mis-records — the evidence the visit actually produced.",
    },
  },
];

/* Stage 3 — Explore — Follow the Water (Explore) ---------------------- */

export const STAGE3_WALK =
  "**The whole unit in one walk.** Start at the street: the supply, at rest, is a **static** pressure on a gauge. Through the backflow preventer into the riser room: the **jockey pump** holds the line; the **fire pump** waits. Up the **riser**, past the supervised **control valve** and the **alarm valve**, the water (in a **wet** system) is already everywhere — sitting in every branch line, behind every **pendent** and **upright** sprinkler, at its rated temperature, at its **K-factor**, waiting for one heat-responsive element to do the only moving the system ever asks of it. Fire opens one sprinkler — never all of them, outside a deluge system — water moves, pressure falls, the **waterflow switch** speaks, the pump answers if the supply can't, and the **FDC** outside waits for the engine company to add its weight. Every noun in this micro lives somewhere on that walk. If you can walk it, you can read the report of it.";

export const STAGE3_READING_FRAME =
  "**The reading frame (the testing layer, named as beside this training, in its standing home):** two books divide this vocabulary's working life — **NFPA 13, which builds the system**, and **NFPA 25, which keeps it** — and the exam layer tests the split directly (the CFI bank's largest domain is its systems family, 15 of 50). This micro is the training line; the bank is where the words get examined.";

export const STAGE3_LEDGER_HEADING = "**The misconception ledger (this unit's):**";

/** The misconception ledger — the draft prints each entry as
 *  an italic claim followed by its correction in parentheses;
 *  claim and correction are the entry's two halves, verbatim. */
export const INTRO5_MISCONCEPTION_LEDGER: { claim: string; correction: string }[] = [
  {
    claim: "All the sprinklers go off together",
    correction:
      "only deluge systems work that way; in wet/dry/preaction, heat opens sprinklers one at a time, where the fire is",
  },
  {
    claim: "Quick response means more water",
    correction: "response is speed of the element; flow is the K-factor and the pressure",
  },
  {
    claim: "A closed valve is a maintenance note",
    correction: "it is an impairment — the system's defining emergency, silent by nature",
  },
  {
    claim: "Inspected means tested",
    correction:
      "V4's verbs: looking, operating, and repairing are three evidences, not synonyms",
  },
  {
    claim: "13D and 13R are smaller versions of the same thing",
    correction:
      "different occupancies, different standards, different design intents — the number after 13 is a scope, not a size",
  },
];

export const STAGE3_NFSA_LADDER =
  "**NFSA's ladder, as this micro fronts it** *(catalog facts, Nov 5, 2026)*: **INT** — Introduction to Fire Sprinklers, Fire Pumps, and Standpipe Systems, 7 contact hours, in-person — the all-systems front door · **13E** — the fire-service operations intro (NFPA 13E), 4 hours · **Introduction to the Fire Sprinkler Industry** — free, 3 hours, on-demand, for the simply curious · **Introduction to Residential Sprinkler Systems** — 1 hour, on-demand, for the 13D/13R reader.";

export const STAGE3_DEEP_DIVE =
  "**The deep-dive layer:** the standards the words live in (NFPA 13 · 25 · 14 · 20 at their exam-basis editions) · NFSA's catalog whole, for the ladder beyond the intros · the riser room of the next sprinklered building you enter, read with Stage 3's walk in hand.";

export const STAGE3_PROVENANCE =
  "*Provenance: NFSA's identity and course facts are NFSA's, from its public catalog read Nov 5, 2026; the vocabulary teaching, additions, checks, and testing are The Prevention Desk's own. Definitions are plain-language teaching framed on the standards named, not any standard's verbatim text.*";

/* Stage 4 — The Riser Room -------------------------------------------- */

export const STAGE4_STANDARD =
  "*The interactive standard, micro-scaled: scene → pause → decision → feedback → continue → teach-back; a wrong call replays from the decision point. Captions, transcript, and full text alternative are standard.*";

/* Stage 6 — Study Notes ------------------------------------------------- */

export const STAGE6_FENCE =
  "*Your Notebook — kept on your device, yours, never reported, never merged with your miss journal. Its facts sit here, at the prompts: what you write lives on this device only, and the teach-back below is graded in-session on concepts — the grade itself is kept nowhere.*";

/** This micro's teach-back concept list — the grade's whole
 *  basis at Stage 6, verbatim from the draft's head (the
 *  tutor grades in-session on these concepts, never on
 *  style; no grade persists anywhere). */
export const INTRO5_TEACHBACK_CONCEPTS: string[] = [
  "a sprinkler is a heat-operated valve described by four facts — orientation · response · temperature rating · K-factor",
  "the four system types are one question: what fills the pipe, and what event lets water move",
  "the water path reads in one direction — supply → pump → riser → control valve → piping → sprinkler — and every named part lives somewhere on it",
  "density and design area are the demand language: how much water, over how much floor, decided before the pipe is sized",
  "inspect, test, and maintain are three different verbs with three different evidences — NFPA 25's discipline, and the field's",
];

export interface Intro5NotePrompt {
  key: string;
  label: string;
  kind: "text" | "draw";
}

export const INTRO5_NOTE_PROMPTS: Intro5NotePrompt[] = [
  {
    key: "v1-four-facts",
    kind: "text",
    label:
      "**V1:** draw one sprinkler from memory and label its four facts. *(If you have never held one, label the four facts on any sprinkler you can see this week — most ceilings have one.)*",
  },
  {
    key: "v2-building-stock",
    kind: "text",
    label:
      "**V2:** your building stock: name one building you know on each system type — or write the type you have never knowingly stood under, and where you'd go to see one.",
  },
  {
    key: "v3-silent-failure",
    kind: "text",
    label:
      "**V3:** the silent failure: in one sentence, why is the unsupervised closed valve worse than a broken pipe?",
  },
  {
    key: "v4-the-verbs",
    kind: "text",
    label:
      "**V4:** the verbs: write one real sentence each for inspect, test, maintain, about the same system — three different evidences.",
  },
  {
    key: "teach-back-two-valves",
    kind: "text",
    label:
      "**Explain It in Your Own Words (the teach-back):** *the two closed valves.* Explain the difference between the tagged impairment and the silent one to a new hire. **The tutor grades the explanation in-session against this micro's concept list** — the sprinkler's four facts · the system types as one question · the water path in one direction · density and design area as the demand language · the three verbs as three evidences — **concepts only, never style**; the grade is spoken here and kept nowhere.",
  },
];

/* Stage 7 — Knowledge Check ---------------------------------------------- */

export const STAGE7_INTRO =
  "*Every why in place. This check measures this micro's vocabulary; it reports progress and predicts nothing.*";

export interface Intro5CheckItem {
  id: string;
  kind: string;
  prompt: string;
  why: string;
  /** The stage a miss routes back to, in place. */
  routeStage: number;
}

export const INTRO5_CHECK_ITEMS: Intro5CheckItem[] = [
  {
    id: "explain-difference",
    kind: "Explain the difference",
    prompt: "Static vs residual pressure.",
    why: "The supply at rest vs the supply while flowing — the pair that describes a water supply honestly; a strong static with a collapsed residual is a supply that promises more than it delivers.",
    routeStage: 2,
  },
  {
    id: "interpret-visual",
    kind: "Interpret the visual",
    prompt:
      "A hydraulic placard reads a density over a design area. In one sentence: what promise is the placard making?",
    why: "That over that stated area, the system will deliver at least that rate of water per square foot — the demand the system was built to meet, printed where the system begins.",
    routeStage: 2,
  },
  {
    id: "find-error",
    kind: "Find the error",
    prompt:
      "\"The pendent sprinkler's quick response gives it a higher K-factor, so it flows more water.\"",
    why: "Two properties fused: response is the element's speed; K-factor is the orifice's size. A quick-response sprinkler flows what its K and the pressure give it — no more for being quick.",
    routeStage: 2,
  },
  {
    id: "apply-concept",
    kind: "Apply the concept",
    prompt:
      "A freezing loading dock needs sprinklers; the owner objects that \"sprinklers are too slow.\" Name the type that answers the freeze, and correct the slowness claim with the vocabulary.",
    why: "Dry pipe for the freeze — air in the piping, the valve trips when air escapes. And the delay is the air's exit, a designed seconds-long cost — the sprinkler itself still opens on heat alone, one at a time, at the fire.",
    routeStage: 2,
  },
];

export const STAGE7_ITEM5 =
  "**Teach it back.** Your Stage 6 teach-back stands as this item.";

export const STAGE7_BASELINE_HEADING = "Baseline revisited:";
export const STAGE7_BASELINE_BODY =
  "Stage 1's three, re-dealt and self-graded.";

export const STAGE7_MISS_ROUTING =
  "**A miss routes:** to the word-family in place, and in the bank to your miss journal — where the Mistake-to-Mastery return lives inside your own wall.";

/* Stage 8 — Your Next Step ----------------------------------------------- */

export const INTRO5_NEXT_STEPS: string[] = [
  "**Your goal, re-read** (Stage 1) — the document you named should read differently now; take it with you.",
  "**The Daily Size-Up** is waiting — the daily continuation, free by the standing offer.",
  "**Your path:** ahead stand NFSA's own doors, by reader — **INT** for the all-systems day · **13E** for the operations side · the free industry orientation for the curious · the residential hour for the 13D/13R reader. Behind this micro, the Desk's systems literacy deepens in the CFI track (Intro 4) and the inspector intros (Intros 3 · 2 · 1). Your tree keeps your states; they are yours alone.",
];

/* The flashcard set ------------------------------------------------------ */

export const INTRO5_FLASHCARD_INTRO =
  "**The flashcard set (20 cards — the vocabulary itself; Know it / Almost / Need to review — one correct answer never equals mastery)**";

export const INTRO5_FLASHCARD_SCHEDULING =
  "*Scheduling: the estate's FSRS-6 core; mastery is spaced repeat-correct, never one-and-done.*";

export type Intro5CardKind = "Recall" | "Comparison" | "Application" | "Recognition";

export interface Intro5Flashcard {
  id: string;
  kind: Intro5CardKind;
  front: string;
  back: string;
}

export const INTRO5_FLASHCARDS: Intro5Flashcard[] = [
  {
    id: "i5-c01",
    kind: "Recall",
    front: "Pendent",
    back: "Hangs below the pipe, throws water down — the common ceiling sprinkler.",
  },
  {
    id: "i5-c02",
    kind: "Recall",
    front: "K-factor",
    back: "The orifice's size as a number: pressure in, flow out; bigger K, more water at the same pressure.",
  },
  {
    id: "i5-c03",
    kind: "Recall",
    front: "Quick response",
    back: "A faster heat-responsive element (a measured RTI class) — speed, not flow.",
  },
  {
    id: "i5-c04",
    kind: "Recall",
    front: "Dry pipe",
    back: "Air or nitrogen in the pipes; heat opens a sprinkler, air escapes, the valve trips, water follows — freeze protection at the price of delay.",
  },
  {
    id: "i5-c05",
    kind: "Recall",
    front: "Control valve",
    back: "The valve that can shut the system down — supervised, because closed-and-silent is the classic impairment.",
  },
  {
    id: "i5-c06",
    kind: "Recall",
    front: "FDC",
    back: "Fire department connection: where the engine company pumps in to support the system.",
  },
  {
    id: "i5-c07",
    kind: "Recall",
    front: "Design area",
    back: "The patch of floor the design assumes is flowing; density × design area = the promised flow.",
  },
  {
    id: "i5-c08",
    kind: "Recall",
    front: "Impairment",
    back: "Any state where the system cannot do its job — managed with tags and notice, or silent and dangerous.",
  },
  {
    id: "i5-c09",
    kind: "Recall",
    front: "Inspector's test connection",
    back: "A test orifice simulating one flowing sprinkler, proving the alarm side.",
  },
  {
    id: "i5-c10",
    kind: "Recall",
    front: "Static / residual",
    back: "The supply at rest / the supply while flowing — the honest pair.",
  },
  {
    id: "i5-c11",
    kind: "Comparison",
    front: "Inspect vs test vs maintain",
    back: "Look · operate · restore — three verbs, three evidences (NFPA 25).",
  },
  {
    id: "i5-c12",
    kind: "Comparison",
    front: "Preaction vs deluge",
    back: "Closed sprinklers + detection's agreement vs open sprinklers + detection's command.",
  },
  {
    id: "i5-c13",
    kind: "Comparison",
    front: "Wet vs dry",
    back: "Water waiting vs air waiting — immediacy vs freeze protection.",
  },
  {
    id: "i5-c14",
    kind: "Comparison",
    front: "13 vs 13R vs 13D",
    back: "The full standard · residential to four stories · one- and two-family dwellings — scope, not size.",
  },
  {
    id: "i5-c15",
    kind: "Application",
    front: "The chained valve",
    back: "A control valve found closed, chained, untagged: an unmanaged impairment — the protection is gone and nobody was told.",
  },
  {
    id: "i5-c16",
    kind: "Application",
    front: "The placard's promise",
    back: "Density over design area, read at the riser: the flow the building was promised, in two numbers.",
  },
  {
    id: "i5-c17",
    kind: "Application",
    front: "The data center",
    back: "Accidental discharge is the disaster: preaction — detection must agree before water is admitted.",
  },
  {
    id: "i5-c18",
    kind: "Recognition",
    front: "Read the sprinkler",
    back: "Bulb color + orientation + a QR marking: state its four facts — orientation, response, temperature rating, K.",
  },
  {
    id: "i5-c19",
    kind: "Recognition",
    front: "Name the class",
    back: "A standpipe outlet with a fire-department thread and no hose: Class I — the firefighters' class.",
  },
  {
    id: "i5-c20",
    kind: "Recognition",
    front: "Spot the voice",
    back: "A pressure switch signals the panel as water begins to move: the system reporting flow — the alarm side, proven at the test connection.",
  },
];

/* Audio walk-through ------------------------------------------------------ */

export const INTRO5_AUDIO_TITLE = "Audio walk-through (1:21)";
export const INTRO5_AUDIO_DIRECTION = "*[Narration, one voice, unhurried.]*";

export const INTRO5_AUDIO_SCRIPT: string[] = [
  "Speaking sprinklers. Lesson one — the language itself, in four families.",
  "First, the sprinkler. It is a heat-operated valve that works alone, and you read it by four facts: which way it points, how fast its element reacts, what temperature it is rated for, and how big its orifice is — the K-factor. Everything else about it is commentary.",
  "Second, the systems. One question divides them: what fills the pipe, and what lets the water move? Wet — water, waiting. Dry — air, holding back a valve, so pipes can live where water would freeze. Preaction — detection must agree first. Deluge — no elements at all; when it goes, everything goes.",
  "Third, the path. Follow the water: supply, pump, riser, control valve, out to the sprinklers. Learn where the fire department connection waits outside, why the control valve is supervised, and why the two pressures — static, at rest; residual, flowing — are always read as a pair.",
  "And fourth, the words that do the work: density — how much water per square foot. Design area — how much floor the design assumes is burning. Impairment — the system unable, whether anyone knows it or not. And the three verbs that must never blur: inspect — look. Test — operate. Maintain — restore.",
  "Twenty minutes from now, a riser room will read like a sentence. Open your notebook, and name the document you want it to be.",
];

export const INTRO5_AUDIO_END = "*[End of script.]*";
