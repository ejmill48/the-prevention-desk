/**
 * EMT INTRO (STEP 0) — The Assessment Mind: Reading the EMT
 * Path: the unit's authored content, as data. Every string
 * in this module is Eric-passed text, lifted VERBATIM from
 * the draft of record (files/EMT Intro (Step 0) - The
 * Assessment Mind - Reading the EMT Path - AUTHORED DRAFT
 * (For Eric's SME Pass) - 2026-11-05.md; PLI fact-check
 * discharged with one minor conform — §5's teach-back
 * sentence, executed in the draft as filed — and one build
 * observation (O-1, the journal pointer's printed name);
 * Eric's SME pass Nov 5, 2026 at the seat — no edits
 * returned). Nothing here is re-drafted: a passage that
 * cannot build as written is named in the build record,
 * never smoothed in this file.
 *
 * Form: a FULL intro in prose form (the draft's own
 * authoring record: the loop's limbs in intro form — the
 * order §1 · the exam frame early per this track's Pattern
 * Guidance §2 · the map §3 · added info and deep-dive §4 ·
 * practice interlock §5 · the Prove limb as a Notebook
 * self-check §6 · the next step §7). The face follows the
 * text: no baseline battery, no lessons-with-checks
 * apparatus, no scenario, no games, no flashcard deck, no
 * audio script — the draft authors none, and its §5
 * flashcard passage describes the LIBRARY's practice
 * stock, not a deck for this unit. The §6 self-check IS
 * the take-notes element (the I-8 precedent): its five
 * questions double as Notebook prompts, and §5's
 * teach-back stands as the sixth. Inline markers are the
 * estate's companion subset (**bold** · *italic*),
 * rendered by lib/companion-render at the face.
 *
 * Facts govern from the Source-Pin Pack — EMT Intro
 * (Nov 5, 2026): the NREMT EMT cognitive exam as a
 * computerized adaptive test (70–120 items · 2-hour
 * limit · exactly 10 unscored pilot items · 95%
 * confidence termination · no returning to answered
 * items · post-April-2025 item types) · the current
 * test plan (April 7, 2025, on the 2023 BLS Practice
 * Analysis: Primary Assessment 39–43% · Patient
 * Treatment & Transport 20–24% · Scene Size-Up &
 * Safety 15–19% · Operations 10–14% · Secondary
 * Assessment 5–9% · pediatrics integrated) · the bank
 * of record (150 items, five domain shelves) · the
 * corpus ruling (Brady Emergency Care 14e (Limmer) AND
 * AAOS Emergency Care and Transportation of the Sick
 * and Injured (Pollak), no AAOS edition asserted) under
 * the National EMS Education Standards / NREMT test
 * plan spine · the AHA posture by absence (no AHA
 * numeric figure asserted anywhere; C-12's AHA pin
 * pass stands sitting-gated).
 */

export const EMT_INTRO_UNIT_SLUG = "emt-intro";
export const EMT_INTRO_CERT = "emt" as const;

export const EMT_INTRO_TITLE =
  "EMT Intro (Step 0) — The Assessment Mind: Reading the EMT Path";

export const EMT_INTRO_HONEST_CENTER =
  "**The honest center of this intro, printed where you meet it:** the exam you are walking toward is unlike the others in this library. It is **adaptive** — it changes as you answer it, lengthening or shortening itself around your ability, hunting for the level where your knowledge actually ends. You cannot cram for a test like that, and you cannot outguess it. What you can do is build the one thing it is designed to detect: real, durable judgment across the whole map of EMT work. And the map has a center. **Nearly half the exam is one domain — Primary Assessment** — because nearly half of an EMT's value on the street is one act: arriving, seeing, and working the assessment in the order that keeps people alive. Learn that order until it is how you think, and the exam's center and the street's center turn out to be the same place. **A first session runs about 35 minutes.**";

export const EMT_INTRO_OUTCOMES_HEADING = "**What you will be able to say when it's done:**";

/** The outcomes paragraph, carried as its five printed
 *  clauses (the draft prints them as one run-in list). */
export const EMT_INTRO_OUTCOMES: string[] = [
  "an EMT's judgment runs in a fixed order — scene, primary assessment, secondary assessment, treatment and transport — and the order itself is the discipline",
  "the NREMT exam is a computerized adaptive test of 70 to 120 questions with no fixed length and no going back, and its behavior is a study instruction, not a mystery",
  "the exam's five domains carry known weights, and Primary Assessment outweighs the rest by design",
  "this Desk's EMT study is built on two textbooks and one national standards spine, and you know how to work from them",
  "everything you write in this program stays in your own Notebook, on your own device",
];

export interface EmtIntroSection {
  n: number;
  name: string;
}

export const EMT_INTRO_SECTIONS: EmtIntroSection[] = [
  { n: 1, name: "The EMT's order of thought" },
  { n: 2, name: "The exam that changes as you answer it" },
  { n: 3, name: "The map: five domains, honestly weighted" },
  { n: 4, name: "The two books and the one spine" },
  { n: 5, name: "How practice works here" },
  { n: 6, name: "The knowledge check" },
  { n: 7, name: "Your next step" },
];

/* §1 — The EMT's order of thought ------------------------------------ */

export const SECTION1_LEAD =
  "Strip away the equipment, the protocols, the radio traffic, and an EMT's competence is a *sequence* — the same sequence, worked the same way, on the chaotic call and the quiet one:";

/** The sequence itself — the draft's five numbered steps,
 *  each carried whole (its bold head and its text, as
 *  printed). The order is content; the array carries it
 *  exactly. */
export const EMT_INTRO_ORDER_STEPS: string[] = [
  "**Scene size-up and safety.** Before any patient contact: is the scene safe, what happened here, how many patients, what help is needed? The EMT who skips this becomes the second patient, or misses the mechanism that explains the first one.",
  "**Primary assessment.** The hunt for what kills first, in the order it kills: airway, breathing, circulation, and the immediate life threats found and treated *as found* — not noted for later. This is the exam's largest domain and the street's highest-stakes minutes, and that is not a coincidence.",
  "**Secondary assessment.** History and the fuller examination — what the primary didn't need to know yet: the SAMPLE history, the vitals, the head-to-toe or focused exam that turns \"stable for now\" into a picture.",
  "**Patient treatment and transport.** Interventions within the EMT scope, the transport decision, the destination decision, and reassessment on the way — because a patient is not a state, they are a trend.",
  "**Operations.** The machinery around the care: communications, documentation, transport operations, the legal and ethical frame the work sits in.",
];

export const SECTION1_CLOSE =
  "Notice what the order *is*: **the assessment comes before the treatment, and the life threats come before everything.** Most beginner error — in the classroom and on the street — is sequence error: treating what is visible instead of what is lethal, gathering history while an airway closes. The whole of your EMT education, this track included, is the long project of making the order automatic. When a study question confuses you, the first diagnostic is almost always the same: *which step of the sequence is this question standing in, and what does that step demand?* A remarkable share of the exam dissolves when you ask it.";

/* §2 — The exam that changes as you answer it ------------------------- */

export const SECTION2_LEAD =
  "The NREMT EMT cognitive exam is a **computerized adaptive test (CAT)**, delivered at Pearson VUE centers or by online proctoring, and its mechanics are unlike any fixed-form test in this library:";

/** The CAT mechanics — the draft's five bullets, each
 *  carried whole. */
export const EMT_INTRO_CAT_MECHANICS: string[] = [
  "**70 to 120 questions, inside a 2-hour limit — and the number is not set in advance.** Ten of the questions are unscored pilot items NREMT is field-testing; they are indistinguishable from scored ones, so every question gets your full effort.",
  "**Each answer steers the next question.** Answer well and the test offers harder material; miss and it steps down. The exam is continuously estimating your ability, and it continues until it is **95% confident** your ability sits above — or below — the passing standard. It may reach that confidence at 70 questions, or need all 120, or run out the clock.",
  "**There is no going back.** An answered question is gone. You cannot flag, skip, or revise — each item is a single, final decision, which is exactly the shape of a decision on the street.",
  "**It is not all four-option multiple choice anymore.** Since April 2025 the exam includes multiple-response items (select all that apply), build-list and drag-and-drop ordering items — questions that ask you to *sequence* a procedure or *assemble* a set, not merely recognize an answer. An exam that tests ordering is testing the thing §1 is about.",
  "**Passing is a standard, not a percentage.** There is no \"you must get 75%.\" Your performance is placed against the passing standard on NREMT's scale; two candidates can face different questions, different lengths, and different difficulty — and be measured fairly against the same bar.",
];

export const SECTION2_MYTHS_LEAD =
  "Now the part candidates most need to hear plainly, because the myths are expensive:";

export const SECTION2_MYTHS =
  "**A short exam does not mean you passed, and a long one does not mean you failed.** The test ends when it is *confident*, and it can become confident in either direction — or stay unsure for 120 questions about a candidate right at the line. **Rising difficulty does not prove you are passing, either** — it means your recent answers pushed the estimate up; the estimate moves both ways all the way through. Anyone selling you a way to read your result from the question counter is selling fiction. The only controllable variable is the one in front of you: *this* question, answered as well as you can, then released.";

export const SECTION2_CLOSE =
  "And the study consequence, which is this intro's central lesson: **an adaptive test cannot be crammed, because it probes until it finds the edge of what you know.** A fixed test can be beaten by memorizing its likely questions; a CAT simply walks past your memorized layer and keeps asking. What survives that walk is genuine, organized understanding — the assessment order held as a reflex, the domains understood as one connected practice. That is slower to build than a flashcard pile. It is also, not coincidentally, the exact thing that makes someone safe on an ambulance. The test's design and the job's demand point the same direction. Study like it.";

/* §3 — The map: five domains, honestly weighted ----------------------- */

export const SECTION3_LEAD =
  "The exam is built on NREMT's test plan (current form since April 7, 2025, from its 2023 practice analysis of what EMTs actually do). The weights are published, and they are a study plan written by the exam itself:";

/** The five domains — the draft's five bullets, each
 *  carried whole (name · weight · the gloss, as
 *  printed). The order is the draft's: weight order,
 *  not sequence order, and the array carries it
 *  exactly. */
export const EMT_INTRO_DOMAINS: string[] = [
  "**Primary Assessment — 39–43%.** The center of gravity, by a wide margin. Airway, breathing, circulation, life-threat recognition and immediate action.",
  "**Patient Treatment and Transport — 20–24%.** Interventions, pharmacology within scope, transport and destination decisions, reassessment.",
  "**Scene Size-Up and Safety — 15–19%.** The first step of the sequence, weighted like it matters — because the call is often decided here.",
  "**Operations — 10–14%.** Communications, documentation, EMS operations, legal and ethical foundations.",
  "**Secondary Assessment — 5–9%.** The smallest shelf — real, but the plan itself tells you where the marginal study hour earns the most.",
];

export const SECTION3_NOTES =
  "Two honest notes on the map. First, **pediatric care is woven through all five domains**, not shelved separately — children appear inside assessment, treatment, and operations questions, so pediatric study is not a chapter you finish; it is a lens you keep on. Second, the cognitive exam is only half the gate: certification also requires a **state-approved BLS skills (psychomotor) evaluation** — hands, not screens. This Desk's track prepares the cognitive half; your program runs the skills half, and neither substitutes for the other.";

export const SECTION3_BANK =
  "At this Desk, the practice stock mirrors the domain names: the EMT bank stands at **150 questions across the five domain shelves**. One candor, because this library deals in candor: the shelf counts are the stock's shape, not the exam's weights — the bank is where you *practice*, the test plan above is where you *aim*. Study planning follows the weights; practice draws from the shelves.";

/* §4 — The two books and the one spine -------------------------------- */

export const SECTION4_LEAD =
  "This Desk's EMT corpus stands on a ruling, and the ruling is *both* of the field's standard texts:";

/** The corpus pair — the draft's two bullets, each
 *  carried whole. No AAOS edition is asserted (none
 *  stands pinned in the record). */
export const EMT_INTRO_BOOKS: string[] = [
  "**Brady, *Emergency Care*, 14th edition (Limmer)** — the EMT text generations of programs have taught from.",
  "**AAOS, *Emergency Care and Transportation of the Sick and Injured* (Pollak)** — the other standard shelf text, from the orthopaedic academy's EMS program.",
];

export const SECTION4_PAIRING =
  "Two books, because a candidate who has only ever seen one author's phrasing has learned the phrasing, not the medicine — and the adaptive exam will phrase things in ways neither book used. Underneath both sits the spine they share: the **National EMS Education Standards**, which define what an EMT is educated to do, and the **NREMT test plan**, which defines what the exam samples. That pairing — standards beneath, test plan above — is the basis the whole track is keyed to.";

export const SECTION4_METHOD_LEAD =
  "How to study from a textbook for an adaptive exam (this is a method, and it transfers to every shelf in this library):";

/** The study method — the draft's four numbered steps,
 *  each carried whole. */
export const EMT_INTRO_STUDY_METHOD: string[] = [
  "**Read by the sequence, not by the chapter order.** When you study a condition, file it where it lives in §1's order: How does it announce itself at size-up? What does it do to airway, breathing, circulation? What does the secondary find? What do I do, and where do I take them? A fact you cannot place in the sequence is a fact you have not finished learning.",
  "**Turn every protocol into its decision.** Textbooks present procedures as steps; the exam presents *situations*. For each intervention, learn the trigger (what finding starts it), the stop, and the reassessment (what you check to know it worked).",
  "**Write the difference.** Where the two texts present a topic differently, that seam is a teacher: note both, in your Notebook, in your own words — the act of reconciling them is the deepest study rep there is, and it is precisely the kind a CAT cannot walk past.",
  "**Let the weights ration your time.** Primary Assessment first, deepest, and revisited — the exam's own arithmetic says so.",
];

export const SECTION4_STANDARDS =
  "A standards note, printed plainly: where resuscitation science governs, this track follows the **American Heart Association's Guidelines** as its standard of record, and the bank's citations say so where they ride on them. And a street note, equally plain: **on the truck, your own medical direction's protocols are your operating law.** The exam tests the national standards; your patients get your protocols. A good EMT holds both without confusing them, and so does this track.";

/* §5 — How practice works here ----------------------------------------- */

export const SECTION5_LEAD =
  "This intro is the training line. The proving happens on the test-study line, and the two are built to interlock:";

/** The practice interlock — the draft's four bullets.
 *  The fourth carries ONE build conform, named here and
 *  in the build record: PLI's build observation O-1
 *  (fact-check §4) — the journal pointer's copy carries
 *  the journal's printed name, Mistake-to-Mastery, in
 *  its head; every other character of the bullet is
 *  the draft's, verbatim. The §5 Notebook bullet's
 *  teach-back sentence stands in PLI's conformed form,
 *  executed in the draft as filed. */
export const EMT_INTRO_PRACTICE: string[] = [
  "**The bank** — 150 questions on the five domain shelves, every one with its reasoning written out. Work shelves in the weights' order; when a shelf stops surprising you, the CAT's version of it will too.",
  "**Flashcards, in the library's four types** — Recall (produce it), Recognition (spot it), Comparison (separate the pair that gets confused), Application (use it in a situation). EMT study lives disproportionately in Comparison — the presentations that mimic each other are the field's classic trap and the exam's favorite instrument.",
  "**Your Notebook** — the notes you take in this program live on **your device, and nowhere else**; the Desk holds no copy. The teach-back habit runs through it: *Explain it in your own words* — the primary assessment, start to finish, as if teaching a new partner. In this program the teach-back check grades your explanation on its concepts, right here on your device — never on style; if you cannot explain the order plainly, the order is not yet yours.",
  "**The miss journal (Mistake-to-Mastery)** — when practice questions beat you, the ones that matter get written down with their cause, inside your own wall, visible to no one else. On an adaptive-exam track, your misses are the map of where the CAT would have found your edge; studying them is studying the exact territory the test probes for.",
];

/* §6 — The knowledge check (the Prove limb) ---------------------------- */

/** The draft's own device-first fence, printed in §6's
 *  heading: the answers are the member's own Notebook
 *  entries — theirs, on their device, kept nowhere
 *  else. */
export const SECTION6_FENCE =
  "*(answer in your Notebook — yours, on your device, kept nowhere else)*";

/** The knowledge check's five questions, verbatim. They
 *  double as the unit's Notebook note prompts (the
 *  draft authors no separate prompt set; its
 *  instruction is to answer these, in the Notebook) —
 *  the self-check IS the take-notes element, on the
 *  I-8 precedent. No whys are authored and none are
 *  built: the check is the member's own, self-graded
 *  by the rereads its questions name. */
export const EMT_INTRO_SELF_CHECK_QUESTIONS: string[] = [
  "Recite the EMT's order of thought from §1, and say *why* the order is the order — what goes wrong, in one sentence, when treatment jumps ahead of assessment.",
  "The exam ends for one candidate at 74 questions and runs another to 120. What, exactly, can each candidate conclude from their exam's length? (If your answer claims either result, reread §2.)",
  "Which domain carries the exam's greatest weight, what share does it carry, and what does that do to your first month of study time?",
  "A question describes a patient whose breathing is inadequate, but offers an attractive answer about a detailed history. Which step of the sequence are you standing in, and what does the step demand first?",
  "In your own words: why can't an adaptive exam be crammed — and what kind of knowledge does it find instead?",
];

export interface EmtIntroNotePrompt {
  key: string;
  label: string;
  kind: "text" | "draw";
}

export const EMT_INTRO_NOTE_PROMPTS: EmtIntroNotePrompt[] = [
  { key: "self-check-1", kind: "text", label: EMT_INTRO_SELF_CHECK_QUESTIONS[0] },
  { key: "self-check-2", kind: "text", label: EMT_INTRO_SELF_CHECK_QUESTIONS[1] },
  { key: "self-check-3", kind: "text", label: EMT_INTRO_SELF_CHECK_QUESTIONS[2] },
  { key: "self-check-4", kind: "text", label: EMT_INTRO_SELF_CHECK_QUESTIONS[3] },
  { key: "self-check-5", kind: "text", label: EMT_INTRO_SELF_CHECK_QUESTIONS[4] },
  {
    key: "teach-back-primary-assessment",
    kind: "text",
    /** §5's teach-back passage, carried verbatim from
     *  "Explain it in your own words" to the bullet's
     *  end (its lead clause — "The teach-back habit
     *  runs through it:" — is the bullet's frame, and
     *  prints on the face inside §5 itself). */
    label:
      "*Explain it in your own words* — the primary assessment, start to finish, as if teaching a new partner. In this program the teach-back check grades your explanation on its concepts, right here on your device — never on style; if you cannot explain the order plainly, the order is not yet yours.",
  },
];

/* §7 — Your next step --------------------------------------------------- */

export const EMT_INTRO_NEXT_STEPS: string[] = [
  "**If you are new to EMS entirely:** reread §1 until the order is a reflex, then begin the bank's Scene Size-Up shelf — the sequence's first step is the gentlest door into the work.",
  "**If you are mid-program:** go straight at the center — the Primary Assessment shelf, worked in the open-book posture this library teaches, with every miss journaled.",
  "**If you are close to testing:** weight your remaining hours by §3's map, rehearse the CAT's terms (no going back, pilots invisible, length meaningless) until they cost you no anxiety, and let the Notebook's teach-backs tell you what is actually yours.",
];

export const SECTION7_CLOSE =
  "The thread continues into **C-12, EMT Understanding**, this library's class on this ground — and the domain shelves stand open whenever you are ready to be probed the way the exam will probe you: one honest question at a time, each one chosen by how the last one went.";

/* Provenance — the piece's closing note, printed on the face. --------- */

export const EMT_INTRO_PROVENANCE =
  "*Provenance: the exam mechanics, item types, domain weights, and test-plan date are NREMT's, from its published test plan and candidate materials as read in the estate's record (Oct 2026) and corroborated Nov 5, 2026 · the bank's shape is the Desk's own file, read first-hand Nov 5, 2026 · the corpus (both texts · the standards spine) and the AHA posture are Eric's rulings of record (Nov 4, 2026) · the teaching — the order of thought, the CAT study lesson, the study method — is The Prevention Desk's own.*";
