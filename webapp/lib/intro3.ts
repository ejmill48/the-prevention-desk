/**
 * INTRO 3 — Reading Buildings: Construction Foundations for
 * the Inspector Track: the unit's authored content, as data.
 * Every string in this module is Eric-passed text, lifted
 * VERBATIM from the draft of record (files/Intro 3 - Reading
 * Buildings - Construction Foundations (NFA Construction
 * Intro) - AUTHORED DRAFT (For Eric's SME Pass) - 2026-11-05.md;
 * PLI fact-check discharged with no corrections; Eric's SME
 * pass Nov 5, 2026 — no edits returned). Nothing here is
 * re-drafted: a passage that cannot build as written is named
 * in the build record, never smoothed in this file.
 *
 * The pattern (the loop, the I-1…I-9 standard): Understand →
 * Explore → Decide → Practice → Explain → Prove → Remember —
 * and this unit's eight stages walk it in order. Inline markers
 * are the estate's companion subset (**bold** · *italic*),
 * rendered by lib/companion-render at the face.
 *
 * Facts govern from the Source-Pin Pack — Intro 3 (Nov 4,
 * 2026), as conformed at assembly (Nov 5, 2026): the Desk
 * spine (Essentials 8e Ch. 4, Building Construction, on the
 * settled FI chapter map) · the federal chain whole (Q0462 +
 * Q0463 → Q0751 + Q0368 → the Desk's FI-I/CFI layer → Q0218 →
 * R0390/R0391), re-verified at assembly with the R0390 delivery
 * correction carried · FI-I exam 66 of record (60 Q · 2 hrs ·
 * open book · 2021 IBC + IFC) · the CFI frame (NFPA 1030
 * (2024) Ch. 7; §§7.4/7.5 the construction-spending families) ·
 * the bank doors (FI-I 139 · CFI 50 with 42/50 Ch. 7; the
 * construction-only FI-I census NOT KNOWN, stated in the unit
 * and not asserted).
 */

export const INTRO3_UNIT_SLUG = "intro-3";
export const INTRO3_CERT = "fi1" as const;

export const INTRO3_TITLE =
  "Intro 3 — Reading Buildings: Construction Foundations for the Inspector Track";

export const INTRO3_PATTERN_LINE =
  "**The pattern:** **Understand → Explore → Decide → Practice → Explain → Prove → Remember.** A first session runs about 30–40 minutes; the deep-dive layer is outside the clock.";

export const INTRO3_HONEST_CENTER =
  "**This unit's honest center, printed on its face:** the inspector tracks presuppose a literacy nobody examines directly at the door: reading buildings. The federal anchor is ONE free self-study course — Q0751 — inside a National Fire Academy chain whose resident courses are built for inspectors already in position, not for beginners. This unit teaches the literacy itself, on the Desk's spine (Essentials Ch. 4 — construction types, the carrying system, and what fire does to each), and prints the chain honestly around it: the self-study layer is where a beginner belongs; the resident layer is a later step your department sends you to; and the federal courses teach *methodology for applying* codes — expressly not specific requirements — which is exactly the layer this Desk exists to teach. Complements, never substitutes, never a link-out in place of training.";

export interface Intro3Stage {
  n: number;
  name: string;
  /** The loop beat this stage walks, where the draft names one. */
  beat?: string;
}

export const INTRO3_STAGES: Intro3Stage[] = [
  { n: 1, name: "Welcome — and your baseline" },
  { n: 2, name: "Discover — How Buildings Are Built, and What Fire Does to Them", beat: "Understand" },
  { n: 3, name: "Explore the Path", beat: "Explore" },
  { n: 4, name: "Scenario Lab", beat: "Decide" },
  { n: 5, name: "Knowledge Games", beat: "Practice" },
  { n: 6, name: "Study Notes", beat: "Explain" },
  { n: 7, name: "Knowledge Check", beat: "Prove" },
  { n: 8, name: "Your Next Step" },
];

/* Stage 1 — Welcome — and your baseline ------------------------------ */

export const STAGE1_WELCOME =
  "Welcome to the inspector direction. Firefighter I and II taught you to work in buildings; this track examines whether you can *read* them — what a building is made of, how it carries itself, and what fire will do to it — before you ever open a code book on it. The frame is IFSTA *Essentials of Fire Fighting* 8e, **Chapter 4 — Building Construction**: the first subject chapter on the inspector-side map, because every inspection, plan read, and code call downstream is construction read at speed.";

export const STAGE1_GOAL_HEADING = "Your goal, in your own words";
export const STAGE1_GOAL_NOTE =
  "*(this first entry starts your Notebook. It is kept on this device, in this unit, for you alone — if it can't be kept yet, write it where you keep your study notes and bring it back; nothing about it is sent anywhere)*";
export const STAGE1_GOAL_PROMPT =
  "what should being able to read a building make you able to do?";
/** The Notebook prompt key the goal note saves under (the Intro
 *  family's convention: unit slug + this key, on the platform
 *  Notebook's one seam — the device store, lib/notebook.ts).
 *  Stage 8 re-reads and edits the same note. */
export const INTRO3_GOAL_PROMPT_KEY = "goal";

export const STAGE1_BASELINE_INTRO =
  "**Baseline — four questions, no penalty** *(not graded, not reported, not the Section Check — your own before-picture)*:";

export const STAGE1_BASELINE_QUESTIONS: string[] = [
  "On the inspector-side map of Essentials 8e, which chapter carries building construction?",
  "The federal construction course, Q0751, estimates its own length at about how long?",
  "Ordinary construction — Type III — pairs what kind of exterior walls with what kind of interior structure?",
  "The Academy's resident inspection course, R0390, is designed for beginners starting out — true or false?",
];

/* Stage 2 — Discover — How Buildings Are Built, and What Fire
 * Does to Them (Understand) ------------------------------------------- */

export interface Intro3Lesson {
  id: "b1" | "b2" | "b3";
  heading: string;
  body: string[];
  check: { question: string; why: string };
}

export const INTRO3_LESSONS: Intro3Lesson[] = [
  {
    id: "b1",
    heading: "B1 · The five types — one gradient, read as a prediction",
    body: [
      "Construction classification runs **Type I (fire-resistive) · Type II (noncombustible) · Type III (ordinary) · Type IV (heavy timber) · Type V (wood frame)** — Essentials Ch. 4's frame, and the order is the lesson: it is a gradient of **what the structure itself contributes to a fire**. At the Type I end, the structure is protected against the fire it may hold; at the Type V end, the structure *is* fuel. Between them: Type II's unprotected noncombustible members (the building won't burn; its steel can still fail in heat) · Type III's masonry walls around a wood interior (the fire lives inside a shell that outlasts it) · Type IV's heavy timber (massive wood members that char predictably and hold). The federal course walks the same terrain in its own families — Q0751's stated objectives include anticipating fire behavior based on structural elements and thermal effects in **protected noncombustible · unprotected noncombustible · masonry · heavy timber · wood-frame** construction. So a type is never a label to memorize: **it is a prediction you make before entry, before inspection, before the plan leaves your desk** — what will burn, what will hold, and for how long.",
    ],
    check: {
      question:
        "A warehouse: concrete walls, an unprotected steel bar-joist roof, combustible stock inside. Which end of the gradient is the *structure* on — and what does that predict?",
      why: "The structure sits toward the noncombustible end — the walls and frame contribute little fuel — but \"unprotected\" is the operative word: the contents will burn, and the heat they make attacks steel that has no rating to spend. The prediction: the fire is a contents fire that becomes a structure fire by heat, not by ignition of the frame.",
    },
  },
  {
    id: "b2",
    heading: "B2 · The carrying system — what fire is actually attacking",
    body: [
      "Above the types sits the system that makes any of them stand: **columns · beams and girders · joists · trusses · load-bearing walls · floors · the roof assembly** — each member carrying load in its way (compression down a column, bending across a beam, a truss turning span into triangles) and handing it to the next. Fire does not attack \"the building\"; it attacks members — heating steel until it softens and stretches, burning wood members down through their cross-section, spalling concrete's cover off its reinforcement — and **collapse is the carrying system failing in sequence, not an event**. The inspector reads this system twice: on a plan, where the members are symbols and schedules, and in the field, where they are what you see above a ceiling and behind a wall — and the two reads must agree. That is why construction sits first on this track: the code's questions (how long must this hold? what may pass through it?) are all asked *of members*.",
    ],
    check: {
      question:
        "A plan shows long clear spans in a new assembly space, and the field visit shows lightweight trusses where you expected beams. Why does the difference matter to an inspector, in one sentence?",
      why: "The carrying system you are rating and protecting is the one that is actually there — span members decide how the floor and roof behave in fire, and a plan that doesn't match the building is a finding, not a detail.",
    },
  },
  {
    id: "b3",
    heading: "B3 · The inspector's read — construction, occupancy, protection",
    body: [
      "Field Inspection and Plans Review — NFPA 1030 (2024) Ch. 7's **§7.4 and §7.5** families, where the CFI frame spends construction knowledge — ask three questions in a fixed order. **First, construction:** what is it made of, and what does the type predict (B1, B2)? **Second, occupancy:** who is in it and what do they do there — the use that fills the frame with fuel, people, and risk. **Third, protection:** what is installed to detect, notify, control, and suppress — the systems layer the next federal step (R0391) takes as its whole subject. And across all three runs the currency everything is priced in: **fire resistance is time** — assemblies rated in hours — and time is *spent* by every opening, penetration, and concealed void that lets fire and smoke bypass the rated line. An inspection that starts with the systems and never reads the frame has the order backwards; the frame decides what the systems are protecting.",
    ],
    check: {
      question:
        "A rated corridor's wall is intact — except a row of unsealed penetrations above the ceiling where new cable was pulled. In this unit's terms, what happened to the rating?",
      why: "The time was spent at the openings: the assembly's hours are only real where the line is continuous, and an unsealed penetration is a hole in the rating exactly where fire travels unseen — above the ceiling.",
    },
  },
];

/* Stage 3 — Explore the Path (Explore) ------------------------------- */

export const STAGE3_SPINE =
  "**The Desk's spine — Essentials 8e, Chapter 4, Building Construction**, first subject chapter on the inspector-side chapter map of record (the FI list: Ch. 4 Building Construction · Ch. 5 Fire Dynamics · Ch. 6 PPE · Ch. 11 Search and Rescue · Ch. 12 Tactical Ventilation · Ch. 13 hose work · Ch. 14 Suppression · Ch. 15 Overhaul · Ch. 16 First Aid). This unit teaches from Ch. 4's frame at chapter level and says so — the class authoring behind it carries the pinpoint layer.";

export const STAGE3_CHAIN_HEADING =
  "**The federal chain, whole** *(verified against the National Fire Academy catalog Nov 3, 2026; re-verified at this unit's assembly, Nov 5, 2026 — a stale prerequisite printed on a Desk surface would be a Desk error, so the verification is dated on the face)*:";

/** The chain's steps, in the draft's printed order — each entry
 *  is the draft's bullet, verbatim. */
export const STAGE3_CHAIN: string[] = [
  "**The base — Q0462 + Q0463**, the ICS-100-level and ICS-200-level self-study courses, free through NFA Online; for resident applications, a chief's signature attests them.",
  "**The prerequisites — Q0751, Principles of Building Construction** (online self-study · **0.6 CEUs** · the Academy's own estimate: **about 6 hours** · fundamental level; completion records on your NFA transcript with a certificate; a FEMA SID is required) **+ Q0368, Introduction to Fire Behavior in a Single-Family Dwelling** (online self-study · **0.3 CEUs** · fundamental; the fire-behavior companion this construction unit assumes the way Intro 1 taught it).",
  "**This Desk's layer** — the FI-I preparation (ICC exam 66 of record: 60 questions · 2 hours · open book · 2021 IBC + IFC) and the CFI frame (NFPA 1030 Ch. 7) — the exam-keyed, specific-requirements layer.",
  "**The water step — Q0218, Testing and Evaluation of Water Supplies for Fire Protection** (online self-study; the required pre-course for R0391: testing and evaluating supplies for systems, on-site storage, and unserved rural areas, and determining available fire flow).",
  "**The resident layer — R0390, Fire Inspection Principles I** (6 days, delivered on-campus at Emmitsburg and off-campus through state partners by offering · **3.8 CEUs** · ACE recommendation 3 semester hours, lower-division, Fire Inspection) **and R0391, Fire Inspection Principles 2: Structures and Systems** (6 days, off-campus · ACE recommendation 3 semester hours, lower-division, Fire Prevention) — for code-enforcement inspectors and officers **with at least six months in the position**, department instructors and mentors, suppression company officers doing in-service enforcement, and fire-investigation personnel in post-fire code studies. A later step, for a working inspector — presented here as exactly that.",
  "**The posture, in the Academy's own substance:** the resident courses teach the *methodology for applying* fire and life safety codes and standards; it is expressly **not their intent to present specific code requirements**. The complementarity is the honest pitch: methodology there, the specific-requirements exam layer here — and the self-study prerequisites are free either way.",
];

export const STAGE3_ADDITIONS_HEADING = "**Added information:**";

/** The misconception ledger — the draft prints each entry as
 *  an italic claim followed by its correction in parentheses;
 *  claim and correction are the entry's two halves, verbatim. */
export const INTRO3_MISCONCEPTION_LEDGER: { claim: string; correction: string }[] = [
  {
    claim: "Noncombustible means it can't be involved in fire",
    correction: "the contents burn, and unprotected steel fails in their heat — B1's warehouse",
  },
  {
    claim: "Fire-resistive means fireproof",
    correction: "a rating is hours, not immunity — B3's spent time",
  },
  {
    claim: "The resident course is where you start",
    correction: "six months in position is its audience line; the self-study layer is the start",
  },
  {
    claim: "Construction is the firefighters' subject",
    correction: "it is the first chapter on the inspector's map — the firefighters borrowed it from the same book",
  },
  {
    claim: "If the plan says it, the building has it",
    correction: "B2's trusses: the field read governs",
  },
];

export const STAGE3_EXAM_MIRROR =
  "**The exam mirror:** the **FI-I bank — 139 questions** across its four-domain blueprint on the 2021 IFC + IBC basis — is where this literacy gets examined on the code side; the **CFI bank — 50 questions, 42 carrying a Ch. 7 JPR** — is where it gets spent, with §§7.4/7.5 the families this unit feeds. *The construction-only item count inside FI-I is not asserted — no such census is of record, and this unit does not invent one.*";

export const STAGE3_SEQUENCE =
  "**The sequence is the safety feature:** the chain's order exists because each layer presupposes the last — construction before methodology, methodology in position, systems (R0391) after principles (R0390). Misrouting a beginner to the resident layer is the named failure the sequence prevents.";

export const STAGE3_DEEP_DIVE =
  "**The deep-dive layer:** **Essentials Ch. 4** whole (the spine at full depth) · **Q0751 at the source** — the federal treatment of this unit's exact subject, free, in the Academy's own sequence · **Q0368** for the fire-behavior half the construction read assumes · the **R0390 syllabus** as further reading for the in-position reader (named as what it is: the later step's own map).";

export const STAGE3_PROVENANCE =
  "*Provenance: the chain facts and course figures are the National Fire Academy's, from its public catalog, cited as information and dated at the head of this stage; the teaching, additions, checks, and testing are The Prevention Desk's own.*";

/* Stage 4 — Scenario Lab ---------------------------------------------- */

export const STAGE4_STANDARD =
  "*The interactive-video standard: scene → pause → decision → feedback → continue → debrief with sources → teach-back; a wrong call replays from the decision point. Scenarios are teaching fiction; the doctrine is pinned. Captions, transcript, speed, and full text alternative are standard.*";

/* Stage 6 — Study Notes ------------------------------------------------- */

export const STAGE6_FENCE =
  "*Your Notebook — kept on your device, yours, never reported, never merged with your miss journal. Its facts sit here, at the prompts, where they belong: what you write lives on this device only, and the teach-back below is graded in-session on concepts — the grade itself is kept nowhere.*";

/** This unit's teach-back concept list — the grade's whole
 *  basis at Stage 6, verbatim from the draft's head (the
 *  tutor grades in-session on these concepts, never on
 *  style; no grade persists anywhere). */
export const INTRO3_TEACHBACK_CONCEPTS: string[] = [
  "a construction type is a fire-behavior prediction, not a label",
  "the five types form one gradient of what the structure itself contributes to a fire",
  "fire attacks the carrying system, and the carrying system decides collapse",
  "fire resistance is time, and openings and voids spend it",
  "the inspector's three questions — construction, occupancy, protection — in that order",
  "methodology (the federal layer) vs specific requirements (the exam layer) are complements",
  "the resident courses are a later, in-position step — the self-study layer is the beginner's",
];

export interface Intro3NotePrompt {
  key: string;
  label: string;
  kind: "text" | "draw";
}

export const INTRO3_NOTE_PROMPTS: Intro3NotePrompt[] = [
  {
    key: "b1-gradient",
    kind: "text",
    label:
      "**B1:** walk the building you know best through the gradient — *(if you have inspected or worked in one, use it; if not, use your home or your station)*: call its type, and write the prediction the type makes in one sentence.",
  },
  {
    key: "b2-carrying-system",
    kind: "text",
    label:
      "**B2:** sketch its carrying system from memory — the members, in the order the load travels. Where are you unsure? That unsure place is your next field read.",
  },
  {
    key: "b3-three-questions",
    kind: "text",
    label:
      "**B3:** run the three questions on it — construction, occupancy, protection — in order, and write where the rated time is being spent: the openings, the penetrations, the voids you know about.",
  },
  {
    key: "the-chain",
    kind: "text",
    label:
      "**The chain, in your own words:** the path from a beginner's first self-study to a resident seat in Emmitsburg or a state-delivered offering — and which step is yours next, and why that one.",
  },
  {
    key: "teach-back-prediction",
    kind: "text",
    label:
      "**Explain It in Your Own Words (the teach-back):** *a construction type is a prediction, not a label.* Explain it so a new candidate could use it on their first walk-through. **The tutor grades the explanation in-session against this unit's concept list** — type-as-prediction · the gradient · the carrying system · rated time spent at openings · the three questions in order · methodology vs specific requirements · the resident layer as a later step — **concepts only, never style**; the grade is spoken here and kept nowhere.",
  },
];

/* Stage 7 — Knowledge Check ---------------------------------------------- */

export const STAGE7_INTRO =
  "*Five ways of being asked; every why in place. This check measures recall, understanding, and application on this unit's map; it reports progress and predicts nothing — this product builds knowledge, the skill sheets and the drill ground build skill, and the two are never blurred on this face.*";

export interface Intro3CheckItem {
  id: string;
  kind: string;
  prompt: string;
  why: string;
  /** The stage a miss routes back to, in place. */
  routeStage: number;
}

export const INTRO3_CHECK_ITEMS: Intro3CheckItem[] = [
  {
    id: "explain-difference",
    kind: "Explain the difference",
    prompt: "Type II and Type III construction.",
    why: "Type II: the structure itself is noncombustible — it contributes no fuel, though unprotected members still fail in heat. Type III: noncombustible masonry exterior walls around a combustible wood interior — the fire's fuel is inside a shell that outlasts it. The gradient question is always: what does the structure contribute?",
    routeStage: 2,
  },
  {
    id: "interpret-visual",
    kind: "Interpret the visual",
    prompt:
      "A section drawing shows a rated wall drawn as a heavy continuous line — broken, above the ceiling, by a cluster of small circles where services pass. Read it as an inspector.",
    why: "The rating is only as real as its continuity: the penetrations spend the wall's time exactly where fire travels unseen. The drawing's break in the line is the finding, drawn honestly.",
    routeStage: 2,
  },
  {
    id: "find-error",
    kind: "Find the error",
    prompt:
      "\"She's a strong candidate — let's skip the self-study and put her straight into the resident inspection course; it's the flagship.\"",
    why: "Two errors: R0390's audience is inspectors with at least six months in position — the course presupposes the job — and its own sequence requires Q0751 + Q0368 completed before attending. Skipping the base doesn't accelerate the path; it breaks the presupposition the course is built on.",
    routeStage: 3,
  },
  {
    id: "apply-concept",
    kind: "Apply the concept",
    prompt:
      "A plan set for a new Type V apartment building reaches your desk for a first construction read. Give your first three moves, in this unit's order.",
    why: "Construction first: confirm the type from the members and assemblies shown — wood frame, with what protection, if any. Occupancy second: residential — who sleeps there, and how they get out. Protection third: what is installed to detect, notify, and suppress. Frame, use, systems — and the rated-time question asked of every assembly the first two answers depend on.",
    routeStage: 2,
  },
];

export const STAGE7_ITEM5 =
  "**Teach it back.** Your Stage 6 teach-back stands as this item.";

export const STAGE7_BASELINE_HEADING = "Baseline revisited:";
export const STAGE7_BASELINE_BODY =
  "Stage 1's four, re-dealt and self-graded.";

export const STAGE7_MISS_ROUTING =
  "**A miss routes:** to the lesson in place, and in the bank to your miss journal — where the Mistake-to-Mastery return lives inside your own wall.";

/* Stage 8 — Your Next Step ----------------------------------------------- */

export const INTRO3_NEXT_STEPS: string[] = [
  "**Your goal, re-read** (Stage 1) — edit it if the inspector direction looks different now.",
  "**The Daily Size-Up** is waiting — the daily continuation, free by the standing offer.",
  "**Your path:** this unit is Step 0 of the inspector direction on your cert tree — the FI-I track stands behind it, the CFI frame behind that — and the free federal companion at this step is Q0751 itself, taken at the Academy in its own sequence when you're ready. Your tree keeps your states; they are yours alone.",
  "**Intros 1 and 2 stand beside this one:** their fire dynamics are this unit's assumed physics — Q0368 walks the same ground from the federal side — and both units stay open on your tree if a check sent you back.",
  "**The systems-literacy Step 0 stands open beside this direction:** Intro 5, the Sprinkler Vocabulary micro — the vocabulary the inspection report is written in, taught first in one short sitting. It belongs to no track; it serves anyone whose work touches a sprinklered building, and it stands open on the shelf to every member.",
];

/* The flashcard set ------------------------------------------------------ */

export const INTRO3_FLASHCARD_INTRO =
  "**The flashcard set (16 cards — typed; Know it / Almost / Need to review — one correct answer never equals mastery)**";

export const INTRO3_FLASHCARD_SCHEDULING =
  "*Scheduling: the estate's FSRS-6 core, the fusion's flashcard half under its audit; mastery is spaced repeat-correct, never one-and-done.*";

export type Intro3CardKind = "Recall" | "Comparison" | "Application" | "Recognition";

export interface Intro3Flashcard {
  id: string;
  kind: Intro3CardKind;
  front: string;
  back: string;
}

export const INTRO3_FLASHCARDS: Intro3Flashcard[] = [
  {
    id: "i3-c01",
    kind: "Recall",
    front: "The five types",
    back: "I fire-resistive · II noncombustible · III ordinary · IV heavy timber · V wood frame (Essentials Ch. 4) — one gradient: what the structure contributes to its fire.",
  },
  {
    id: "i3-c02",
    kind: "Recall",
    front: "Type III",
    back: "Ordinary: masonry exterior walls, wood interior structure.",
  },
  {
    id: "i3-c03",
    kind: "Recall",
    front: "Type IV's mechanism",
    back: "Mass — heavy members char at the surface and keep carrying.",
  },
  {
    id: "i3-c04",
    kind: "Recall",
    front: "Q0751",
    back: "Principles of Building Construction — NFA Online self-study · 0.6 CEUs · about 6 hours by the Academy's estimate · R0390's required pre-course.",
  },
  {
    id: "i3-c05",
    kind: "Recall",
    front: "Q0368",
    back: "Introduction to Fire Behavior in a Single-Family Dwelling — 0.3 CEUs; the chain's fire-behavior prerequisite.",
  },
  {
    id: "i3-c06",
    kind: "Recall",
    front: "R0390's audience",
    back: "Code-enforcement inspectors/officers with at least six months in position (+ instructors/mentors · company officers in enforcement · investigation personnel).",
  },
  {
    id: "i3-c07",
    kind: "Recall",
    front: "Fire resistance",
    back: "Time — assemblies rated in hours, spent at openings, penetrations, and voids.",
  },
  {
    id: "i3-c08",
    kind: "Recall",
    front: "The three questions",
    back: "Construction · Occupancy · Protection — in that order, every inspection and plan read.",
  },
  {
    id: "i3-c09",
    kind: "Recall",
    front: "The methodology line",
    back: "The resident courses teach methodology for applying codes — expressly not specific code requirements; the exam layer is the Desk's.",
  },
  {
    id: "i3-c10",
    kind: "Comparison",
    front: "Type I vs Type V",
    back: "The protected end vs the fuel end: in Type I the structure resists the fire; in Type V the structure is part of the fire load.",
  },
  {
    id: "i3-c11",
    kind: "Comparison",
    front: "Q0751 vs R0390",
    back: "Self-study vs resident · beginner's layer vs in-position layer · 0.6 CEUs and your own pace vs 6 days and 3.8 CEUs — one chain, two altitudes.",
  },
  {
    id: "i3-c12",
    kind: "Comparison",
    front: "Plan read vs field read",
    back: "The members as drawn vs the members as built — and the field read governs (Stage 4's mezzanine).",
  },
  {
    id: "i3-c13",
    kind: "Application",
    front: "The showroom call",
    back: "Brick walls, wood joists, a furniture occupancy moving in: Type III — and the prediction is an interior-fuel fire inside a shell that outlasts it, with the mezzanine's real members to verify in the field.",
  },
  {
    id: "i3-c14",
    kind: "Application",
    front: "The unsealed penetrations",
    back: "Rated time, spent: write the continuity finding first — it outranks the framing question.",
  },
  {
    id: "i3-c15",
    kind: "Application",
    front: "The routing call",
    back: "A candidate with no position asks for the resident course: route them to the self-study layer (Q0751 + Q0368 on the ICS base) and the Desk's FI-I prep — the resident seat is a later step, and saying so is the honest answer.",
  },
  {
    id: "i3-c16",
    kind: "Recognition",
    front: "Read the chain",
    back: "Shown the five steps shuffled (ICS base · construction + behavior self-study · the Desk's exam layer · the water step · the resident layer): deal them in the Academy's order, and name the presupposition each step hands the next.",
  },
];

/* Audio walk-through ------------------------------------------------------ */

export const INTRO3_AUDIO_TITLE = "Audio walk-through (2:11)";
export const INTRO3_AUDIO_DIRECTION = "*[Narration, one voice, unhurried.]*";

export const INTRO3_AUDIO_SCRIPT: string[] = [
  "Reading buildings. Lesson one. Before an inspector opens a code book on a building, they have already read it — what it's made of, how it carries itself, what a fire will do inside it. This lesson teaches that read.",
  "Start with the gradient. Construction runs in five types, from fire-resistive to wood frame, and the order is a prediction. At one end, the structure is protected against the fire it may hold. At the other, the structure is fuel. In between: the noncombustible frame that won't burn but can fail in heat; the masonry shell around a wood interior; the heavy timbers that char and hold. When you name a type, you are not filing a label. You are saying, in advance, what will burn, what will hold, and for how long.",
  "Second, the carrying system — because fire doesn't attack \"a building.\" It attacks members. Columns, beams, trusses, walls, floors. It heats steel until it stretches. It burns wood down through its section. Collapse is that system failing in sequence. So the inspector reads members twice — on the plan, and in the building — and when the two reads disagree, the building wins. The members that are there are the ones that will be tested.",
  "Third, the order of the work. Construction first. Occupancy second — who is in it, what they do there. Protection third — the systems. And priced across all of it, one currency: time. A rating is hours. Every unsealed hole above a ceiling spends them where no one can see the spending.",
  "Now the honest map of the road you're on. The National Fire Academy's own construction course — Q0751 — is free, self-study, about six hours, and it is the prerequisite the Academy itself sets before its resident inspection courses. Those resident courses are six days, and they are built for inspectors with at least six months in the position — a later step, and a good one. They teach methodology: how to apply the codes. The specific requirements your exams test are this Desk's layer. Neither replaces the other; that's what a chain is.",
  "Open your notebook. Take the building you know best. Call its type, and write the prediction. That's where this track starts: with a building, read.",
];

export const INTRO3_AUDIO_END = "*[End of script.]*";
