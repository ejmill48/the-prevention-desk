/**
 * INTRO 4 — The Certified Fire Inspector: Reading the CFI
 * Path: the unit's authored content, as data. Every string
 * in this module is Eric-passed text, lifted VERBATIM from
 * the draft of record (files/Intro 4 - The Certified Fire
 * Inspector - Reading the CFI Path - AUTHORED DRAFT (For
 * Eric's SME Pass) - 2026-11-05.md; PLI fact-check
 * discharged with no corrections; Eric's SME pass Nov 5,
 * 2026 — no edits returned). Nothing here is re-drafted: a
 * passage that cannot build as written is named in the
 * build record, never smoothed in this file.
 *
 * The pattern (the loop, the I-1…I-9 standard): Understand →
 * Explore → Decide → Practice → Explain → Prove → Remember —
 * and this unit's eight stages walk it in order. Inline
 * markers are the estate's companion subset (**bold** ·
 * *italic*), rendered by lib/companion-render at the face.
 *
 * Facts govern from the Source-Pin Pack — Intro 4 (Nov 5,
 * 2026): the CFI as NFPA 1030 (2024) Chapter 7's credential
 * (32 JPRs — §7.2 Administration 7 · §7.3 Legal 3 · §7.4
 * Field Inspection 16 · §7.5 Plans Review 6; weighting
 * 24/5/55/16) · the closed five-code room set with editions
 * exactly as keyed (NFPA 25 (2023) = the exam basis) · FICE
 * 9e preparation-only (content basis is not room
 * permission) · 72 MCQ · 3 hrs · open book, printed
 * references only · the practicum's 17 activities (4 · 2 ·
 * 8 · 3) inside the same 12-month clock · the $499 fee,
 * NFPA's, dated to its CFI page (Nov 5, 2026) · NFPA's AHJ
 * caution carried at the path's head · the bank doors (cfi
 * 50 with 42/50 Ch. 7 · FI-I 139 beneath).
 */

export const INTRO4_UNIT_SLUG = "intro-4";
export const INTRO4_CERT = "cfi" as const;

export const INTRO4_TITLE =
  "Intro 4 — The Certified Fire Inspector: Reading the CFI Path";

export const INTRO4_PATTERN_LINE =
  "**The pattern:** **Understand → Explore → Decide → Practice → Explain → Prove → Remember.** A first session runs about 30–40 minutes; the deep-dive layer is outside the clock.";

export const INTRO4_HONEST_CENTER =
  "**This unit's honest center, printed on its face:** the CFI is not a longer quiz. It is NFPA's consolidated professional certification for the fire inspector — the three inspector levels that lived in NFPA 1031, carried into a single credential on Chapter 7 of NFPA 1030 (2024) — and it is earned in two currencies at once: a proctored, open-book exam **and** a proctored practicum, inside one twelve-month clock. Open book changes what preparation means: the examined skill is finding the answer in five printed codes, fast and right — navigation, not memorization. And NFPA prints a caution on its own page that this unit carries at the head of the path, where it belongs: **before you apply, verify with your employer or your authority having jurisdiction whether this certification — or the existing CFI-I / CFI-II — is the appropriate one for you.** The Desk sells preparation. The credential, its fee, and its verdict are NFPA's.";

export interface Intro4Stage {
  n: number;
  name: string;
  /** The loop beat this stage walks, where the draft names one. */
  beat?: string;
}

export const INTRO4_STAGES: Intro4Stage[] = [
  { n: 1, name: "Welcome — and your baseline" },
  { n: 2, name: "Discover — The Credential, the Open Book, and the Clock", beat: "Understand" },
  { n: 3, name: "Explore the Path", beat: "Explore" },
  { n: 4, name: "Scenario Lab", beat: "Decide" },
  { n: 5, name: "Knowledge Games", beat: "Practice" },
  { n: 6, name: "Study Notes", beat: "Explain" },
  { n: 7, name: "Knowledge Check", beat: "Prove" },
  { n: 8, name: "Your Next Step" },
];

/* Stage 1 — Welcome — and your baseline ------------------------------ */

export const STAGE1_WELCOME =
  "Welcome to the CFI track. The inspector direction's earlier steps built the literacy — construction (Intro 3), the code basis (the FI-I layer) — this credential is where NFPA examines the *job*: the job performance requirements for the fire inspector position, Chapter 7 of NFPA 1030 (2024). It is also where this track's shape changes: not a course to finish, but a certification to plan — an application, a clock, an exam, and a practicum. This unit is Step 0: the whole path, read honestly, before you spend a dollar or a month on it.";

export const STAGE1_GOAL_HEADING = "Your goal, in your own words";
export const STAGE1_GOAL_NOTE =
  "*(this first entry starts your Notebook. It is kept on this device, in this unit, for you alone — if it can't be kept yet, write it where you keep your study notes and bring it back; nothing about it is sent anywhere)*";
export const STAGE1_GOAL_PROMPT =
  "what should holding this credential make you able to do — and for whom?";
/** The Notebook prompt key the goal note saves under (the Intro
 *  family's convention: unit slug + this key, on the platform
 *  Notebook's one seam — the device store, lib/notebook.ts).
 *  Stage 8 re-reads and edits the same note. */
export const INTRO4_GOAL_PROMPT_KEY = "goal";

export const STAGE1_BASELINE_INTRO =
  "**Baseline — four questions, no penalty** *(not graded, not reported, not the Section Check — your own before-picture)*:";

export const STAGE1_BASELINE_QUESTIONS: string[] = [
  "The CFI's job performance requirements live in which chapter of NFPA 1030 (2024)?",
  "The exam: how many questions, how much time — and what may you bring into the room?",
  "Is the IFSTA Fire Inspection and Code Enforcement manual allowed during the exam?",
  "Besides the exam, what else must be completed inside the same twelve months?",
];

/* Stage 2 — Discover — The Credential, the Open Book, and
 * the Clock (Understand) ---------------------------------------------- */

export interface Intro4Lesson {
  id: "b1" | "b2" | "b3";
  heading: string;
  body: string[];
  check: { question: string; why: string };
}

export const INTRO4_LESSONS: Intro4Lesson[] = [
  {
    id: "b1",
    heading: "B1 · The credential — Chapter 7, weighted Field-first",
    body: [
      "NFPA 1030 (2024), **Chapter 7 — Fire Inspector: 32 JPRs in four families**: **§7.2 Administration (7)** — the program's paperwork spine · **§7.3 Legal (3)** — the authority and process the work stands on · **§7.4 Field Inspection (16)** — the job in buildings · **§7.5 Plans Review (6)** — the job on paper. The exam's weighting tells you where its center of gravity sits: **Field Inspection 55%** · Administrative 24% · Plans Review 16% · Legal 5%. Read that as the credential's own study advice: more than half the examination is the field — the walk, the read, the call — and the families around it are what make the field work defensible (the report, the authority, the plan). Eligibility is a high school diploma or equivalent; the certification then maintains itself on a **3-year cycle, 60 points** of documented professional development.",
    ],
    check: {
      question:
        "A candidate plans to study the four families evenly, a quarter of their time each. What does the blueprint say to that plan?",
      why: "The exam itself doesn't weight them evenly — Field Inspection alone is 55%, more than the other three's examination share combined except Administration. Even time is a plan for a different exam; study time follows the weighting, and the field family leads.",
    },
  },
  {
    id: "b2",
    heading: "B2 · Open book, honestly — navigation is the examined skill",
    body: [
      "The exam is **open book**: 72 multiple-choice questions, 3 hours, proctored at a testing center — and **the official printed versions of the listed codes and standards are the only references allowed in the room**. The body of knowledge is a **closed set of five**: **NFPA 1 (2024)** — the fire code, the field's umbrella · **NFPA 13 (2022)** — sprinkler installation · **NFPA 25 (2023)** — inspection, testing, and maintenance of water-based systems · **NFPA 72 (2022)** — alarm and signaling · **NFPA 101 (2024)** — life safety. **IFSTA's Fire Inspection and Code Enforcement, 9th edition, is preparation material** — a portion of the exam's questions draw on its content, and it is still **not allowed in the room**; content basis is not room permission. So the skill this exam examines, underneath the knowledge, is *retrieval under time*: 72 questions in 180 minutes is two and a half minutes a question, and a candidate who must learn a book's geography during the exam has already spent them. Preparation on this track means knowing what each book owns, where in it a thing lives, and how to land on it — the knowledge and the navigation are one skill, practiced together.",
    ],
    check: {
      question:
        "Why doesn't \"open book\" make this exam easy — in one sentence, with the arithmetic?",
      why: "Because the books only pay if you can find the provision inside roughly two and a half minutes a question; an un-navigated library is just weight, and the exam tests the finding as much as the knowing.",
    },
  },
  {
    id: "b3",
    heading: "B3 · The practicum and the clock — one credential, two currencies",
    body: [
      "The exam is only half the earning. The **practicum: 17 activities** on the same Chapter 7 JPRs — **Administration 4 · Legal 2 · Field Inspection 8 · Plan Review 3** — performed, documented in a practicum workbook, attested by a proctor, submitted through NFPA's portal, and reviewed by NFPA staff. And the two halves share **one clock: 12 months from application approval** to pass the exam and complete the practicum. Read the practicum's shape against the weighting and the same center appears — Field Inspection carries 8 of 17, the largest share — the credential examines the job, then watches you do it. The planning consequence is the lesson: **the path is planned whole from application day** — exam preparation, practicum access (the buildings, the plans, the proctor), and the calendar are one plan, because a passed exam with an unfinishable practicum inside the clock is not a credential.",
    ],
    check: {
      question:
        "A candidate applies first, intending to \"figure out the practicum later.\" What has the clock already decided for them?",
      why: "Their deadline: twelve months from approval, running whether the plan exists or not — the practicum's access and proctor arrangements are the long-lead items, and 'later' is spent at the clock's rate, not theirs.",
    },
  },
];

/* Stage 3 — Explore the Path (Explore) ------------------------------- */

export const STAGE3_FRAME =
  "**The frame — NFPA 1030 (2024), Chapter 7, whole:** §7.1 General (the chapter's front matter) · **§7.2 Administration — 7 JPRs** · **§7.3 Legal — 3 JPRs** · **§7.4 Field Inspection — 16 JPRs** · **§7.5 Plans Review — 6 JPRs**. This unit teaches at family level and says so — the per-JPR layer is the track's class and bank authoring, not this Step 0.";

export const STAGE3_SET_HEADING =
  "**The reference set, as it stands at the exam** *(settled from NFPA's Program Overview — the program's own document — and NFPA's CFI page, re-read Nov 5, 2026)*:";

export interface Intro4ReferenceRow {
  reference: string;
  edition: string;
  /** Its job in the set, as the draft's table prints it. */
  job: string;
}

/** The reference set, as it stands at the exam — the draft's
 *  table, row for row, verbatim. */
export const INTRO4_REFERENCE_SET: Intro4ReferenceRow[] = [
  { reference: "NFPA 1030, Ch. 7", edition: "2024", job: "the JPR source — the job itself" },
  { reference: "NFPA 1, Fire Code", edition: "2024", job: "the umbrella code of the field" },
  { reference: "NFPA 13", edition: "2022", job: "sprinkler system installation" },
  { reference: "NFPA 25", edition: "**2023 — the exam basis**", job: "water-based systems ITM" },
  { reference: "NFPA 72", edition: "2022", job: "fire alarm and signaling" },
  { reference: "NFPA 101, Life Safety Code", edition: "2024", job: "egress and life safety" },
  { reference: "IFSTA FICE", edition: "9th ed.", job: "**preparation only — never in the room**" },
];

export const STAGE3_DISCIPLINES =
  "Two disciplines ride the table. **First, the set is closed:** beyond these there are no others — NFPA 24 and NFPA 220 belong to the legacy CFI-II line, not to this credential. **Second, the editions are the exam's, exactly as keyed:** NFPA 25's current edition is newer than 2023, and the exam still keys to 2023 — a Desk surface names the edition it teaches to, and this track teaches to the exam's.";

export const STAGE3_MONEY_LINE =
  "**The money line, stated once and dated:** the initial application/exam fee is **$499, NFPA's**, as its CFI page printed it at this unit's verification (Nov 5, 2026); retest and recertification fees are NFPA's likewise. No Desk price appears anywhere near this credential.";

export const STAGE3_ADDITIONS_HEADING = "**Added information:**";

/** The misconception ledger — the draft prints each entry as
 *  an italic claim followed by its correction in parentheses;
 *  claim and correction are the entry's two halves, verbatim. */
export const INTRO4_MISCONCEPTION_LEDGER: { claim: string; correction: string }[] = [
  {
    claim: "Open book means easy",
    correction: "B2's arithmetic: navigation under time is the skill",
  },
  {
    claim: "Memorize the five codes",
    correction:
      "nobody memorizes five codes; the examined craft is knowing what each owns and landing on it",
  },
  {
    claim: "The CFI is CFI-II renamed",
    correction:
      "it consolidates **three** legacy levels into one credential on a new standard — and your AHJ may still want the legacy line; NFPA prints the caution itself",
  },
  {
    claim: "The practicum is paperwork after the real test",
    correction:
      "it is 17 proctored activities on the same JPRs, inside the same clock — half the credential, not its appendix",
  },
  {
    claim: "Study the newest editions",
    correction: "the exam keys its editions; 25 is 2023 here whatever the shelf says",
  },
];

export const STAGE3_EXAM_MIRROR =
  "**The exam mirror:** the **cfi bank — 50 questions, 42 carrying a Chapter 7 JPR** — is this track's testing layer: the WHY in place on the families and the set, keyed to the editions of record. Beneath it, the **FI-I bank (139)** carries the inspector foundation this credential presupposes.";

export const STAGE3_IDENTITY_LINE =
  "**The identity line, kept short:** this credential's holders are inspectors whose work includes interpreting codes, conducting code research, implementing policy, and testifying at legal proceedings (NFPA's own framing of who it is for) — the §7.3 Legal family's small weight is not its importance; it is the ground the rest stands on.";

export const STAGE3_DEEP_DIVE =
  "**The deep-dive layer:** the **Program Overview** itself (the program's constitution — read it whole before applying) · the **Candidate Handbook** (the application and exam mechanics at full depth) · the **Practicum** document (the 17 activities in their own terms — the planning document for B3's clock) · **Chapter 7 whole** in NFPA 1030 (the job, in the standard's own order).";

export const STAGE3_PROVENANCE =
  "*Provenance: the program facts are NFPA's, from its Program Overview of record (supplied by Eric; provenance settled Nov 1, 2026) and its public CFI page, re-read Nov 5, 2026; the teaching, additions, checks, and testing are The Prevention Desk's own.*";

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
export const INTRO4_TEACHBACK_CONCEPTS: string[] = [
  "the CFI is Chapter 7's 32 JPRs in four families, weighted Field-first",
  "open book makes navigation the examined skill — find it in the printed set, fast and right",
  "the reference set is closed: five codes in the room, FICE for preparation only, no others",
  "exam and practicum are one credential — 17 activities inside the same 12-month clock",
  "the exam's editions stand exactly as keyed — NFPA 25 is 2023 here, whatever the current edition is",
  "the consolidated CFI is not the legacy CFI-I/II — the AHJ decides which credential counts, and the check comes before the application",
  "the $499 is NFPA's application/exam fee — the Desk sells preparation, never the credential or its outcome",
];

export interface Intro4NotePrompt {
  key: string;
  label: string;
  kind: "text" | "draw";
}

export const INTRO4_NOTE_PROMPTS: Intro4NotePrompt[] = [
  {
    key: "b1-weighting",
    kind: "text",
    label:
      "**B1:** your own weighting: score your current strength in each family (field · administration · plans · legal) in one line each, and set your study order against the blueprint's 55/24/16/5 — where does your order differ from the exam's, and why?",
  },
  {
    key: "b2-set",
    kind: "text",
    label:
      "**B2:** your set, honestly: which of the five books do you know well enough to navigate today, and which is a stranger? *(If you have never worked in the codes, start with the book your daily work touches most — or NFPA 1, the umbrella — and write why.)*",
  },
  {
    key: "b3-clock",
    kind: "text",
    label:
      "**B3:** your clock, drafted: if your approval arrived Monday, sketch the twelve months — exam preparation, the practicum's field access, your proctor — in five lines. A sketch with a hole in it is the most useful page in this notebook; the hole is the work.",
  },
  {
    key: "the-identity-line",
    kind: "text",
    label:
      "**The identity line:** your jurisdiction, in one sentence — which credential does your AHJ or employer recognize, and how do you know? If you don't know yet, write the name of the person you'll ask. That name is this unit's most practical sentence.",
  },
  {
    key: "teach-back-open-book",
    kind: "text",
    label:
      "**Explain It in Your Own Words (the teach-back):** *open book changes what preparation means.* Explain it to a candidate who is planning to memorize. **The tutor grades the explanation in-session against this unit's concept list** — the four families, Field-first · navigation as the examined skill · the closed set, FICE prep-only · exam + practicum on one clock · editions as keyed · the AHJ check before the application · whose fee and whose verdict — **concepts only, never style**; the grade is spoken here and kept nowhere.",
  },
];

/* Stage 7 — Knowledge Check ---------------------------------------------- */

export const STAGE7_INTRO =
  "*Five ways of being asked; every why in place. This check measures recall, understanding, and application on this unit's map; it reports progress and predicts nothing — this product builds knowledge, the skill sheets and the drill ground build skill, and the two are never blurred on this face.*";

export interface Intro4CheckItem {
  id: string;
  kind: string;
  prompt: string;
  why: string;
  /** The stage a miss routes back to, in place. */
  routeStage: number;
}

export const INTRO4_CHECK_ITEMS: Intro4CheckItem[] = [
  {
    id: "explain-difference",
    kind: "Explain the difference",
    prompt: "Content basis vs room permission, on IFSTA FICE.",
    why: "A portion of the exam's questions draw on FICE's content — that makes it preparation material of the first rank. The room admits only the official printed codes and standards — so the manual you study most may be the one you cannot carry in. Both halves are the Overview's own words, and a preparation plan that confuses them mis-loads the candidate's bag.",
    routeStage: 2,
  },
  {
    id: "interpret-visual",
    kind: "Interpret the visual",
    prompt:
      "A bar chart of the blueprint: 55 · 24 · 16 · 5. A candidate reads it as \"Legal barely matters.\" Correct the read.",
    why: "The weights measure examination share, not importance: §7.3's three JPRs are the authority every other family's work stands on — testimony, process, enforcement. Five percent of the questions; the ground under the other ninety-five.",
    routeStage: 2,
  },
  {
    id: "find-error",
    kind: "Find the error",
    prompt:
      "\"Good news — NFPA 25's new edition just landed, so I'll study it for the exam and bring it; current is always right.\"",
    why: "The exam keys its editions: NFPA 25 (2023) is this credential's basis, and the room admits the listed references. Current is a currency fact; the exam basis is a program fact; this track teaches to the exam's.",
    routeStage: 3,
  },
  {
    id: "apply-concept",
    kind: "Apply the concept",
    prompt:
      "Your bureau chief asks whether the department should send its two new inspectors for \"the CFI.\" Write the two questions you ask before anyone applies.",
    why: "First: which credential does our AHJ recognize for this work — the consolidated CFI or the legacy CFI-I/II line (NFPA's own printed caution)? Second: inside the 12-month clock from approval, can each inspector actually reach the practicum's field activities and a proctor? The credential is planned whole, or it is not yet planned.",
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

export const INTRO4_NEXT_STEPS: string[] = [
  "**Your goal, re-read** (Stage 1) — edit it if the credential looks different now.",
  "**The Daily Size-Up** is waiting — the daily continuation, free by the standing offer.",
  "**Your path:** this unit is Step 0 of the CFI track on your cert tree. Behind it stand Intro 3's construction literacy and the FI-I foundation; ahead of it, the track's preparation — the cfi bank and the set, learned as one navigation skill — and the program's own documents, which stay the constitution of the path. Your tree keeps your states; they are yours alone.",
  "**The one act before all others:** the AHJ check from Stage 6 — a conversation, not a purchase. Everything else on this path is planned after it.",
  "**The systems-literacy Step 0 stands open in front of this path:** Intro 5, the Sprinkler Vocabulary micro — the language the systems domain is tested in, taught first in one short sitting. It belongs to no track; it serves anyone whose work touches a sprinklered building — and behind it, this path's systems literacy deepens.",
];

/* The flashcard set ------------------------------------------------------ */

export const INTRO4_FLASHCARD_INTRO =
  "**The flashcard set (16 cards — typed; Know it / Almost / Need to review — one correct answer never equals mastery)**";

export const INTRO4_FLASHCARD_SCHEDULING =
  "*Scheduling: the estate's FSRS-6 core, the fusion's flashcard half under its audit; mastery is spaced repeat-correct, never one-and-done.*";

export type Intro4CardKind = "Recall" | "Comparison" | "Application" | "Recognition";

export interface Intro4Flashcard {
  id: string;
  kind: Intro4CardKind;
  front: string;
  back: string;
}

export const INTRO4_FLASHCARDS: Intro4Flashcard[] = [
  {
    id: "i4-c01",
    kind: "Recall",
    front: "Chapter 7",
    back: "NFPA 1030 (2024)'s Fire Inspector chapter — 32 JPRs: Administration 7 · Legal 3 · Field Inspection 16 · Plans Review 6.",
  },
  {
    id: "i4-c02",
    kind: "Recall",
    front: "The exam",
    back: "72 MCQ · 3 hours · open book · proctored, computer-based · English only.",
  },
  {
    id: "i4-c03",
    kind: "Recall",
    front: "The weighting",
    back: "Field 55 · Admin 24 · Plans 16 · Legal 5.",
  },
  {
    id: "i4-c04",
    kind: "Recall",
    front: "The practicum",
    back: "17 activities (4 · 2 · 8 · 3), proctored and documented, inside the same 12 months as the exam.",
  },
  {
    id: "i4-c05",
    kind: "Recall",
    front: "The room set",
    back: "The official printed NFPA 1 (2024) · 13 (2022) · 25 (2023) · 72 (2022) · 101 (2024) — only these.",
  },
  {
    id: "i4-c06",
    kind: "Recall",
    front: "FICE 9e",
    back: "Preparation only — content basis for a portion of questions; never in the room.",
  },
  {
    id: "i4-c07",
    kind: "Recall",
    front: "Eligibility + maintenance",
    back: "High school diploma or equivalent · recertification every 3 years on 60 points.",
  },
  {
    id: "i4-c08",
    kind: "Recall",
    front: "The fee",
    back: "$499, initial application/exam — NFPA's (its CFI page, Nov 5, 2026).",
  },
  {
    id: "i4-c09",
    kind: "Recall",
    front: "The consolidation",
    back: "The CFI carries NFPA 1031's three inspector levels into one credential on NFPA 1030 — and the AHJ check still comes first.",
  },
  {
    id: "i4-c10",
    kind: "Comparison",
    front: "Exam vs practicum",
    back: "Knowledge retrieved under time vs the job performed and attested — two currencies, one credential, one clock.",
  },
  {
    id: "i4-c11",
    kind: "Comparison",
    front: "NFPA 13 vs NFPA 25",
    back: "Installation vs inspection/testing/maintenance — the system's birth certificate vs its medical record.",
  },
  {
    id: "i4-c12",
    kind: "Comparison",
    front: "Currency vs exam basis",
    back: "NFPA 25's current edition is newer; the exam's basis is 2023. A surface names the edition it teaches to.",
  },
  {
    id: "i4-c13",
    kind: "Application",
    front: "The two-and-a-half minutes",
    back: "72 questions, 180 minutes: a testing-interval question lands — your first move is NFPA 25's geography, not your memory of the table.",
  },
  {
    id: "i4-c14",
    kind: "Application",
    front: "The posting problem",
    back: "The job posting says CFI-I; the bureau is silent: ask the AHJ before applying — the caution is NFPA's, the cost of skipping it is yours.",
  },
  {
    id: "i4-c15",
    kind: "Application",
    front: "The month-nine trap",
    back: "Exam passed at month nine, practicum unstarted: the credential is not earned — the clock, not the exam, is now the exam.",
  },
  {
    id: "i4-c16",
    kind: "Recognition",
    front: "Read the weighting",
    back: "Shown the four families and four weights shuffled (16 JPRs · 7 · 6 · 3 against 55 · 24 · 16 · 5): deal them correctly, and name the family whose weight understates its importance (Legal — the ground, at 5%).",
  },
];

/* Audio walk-through ------------------------------------------------------ */

export const INTRO4_AUDIO_TITLE = "Audio walk-through (2:12)";
export const INTRO4_AUDIO_DIRECTION = "*[Narration, one voice, unhurried.]*";

export const INTRO4_AUDIO_SCRIPT: string[] = [
  "The Certified Fire Inspector. Lesson one. This credential is not a longer quiz, and this lesson will not treat it as one. It is NFPA's professional certification for the fire inspector — three old levels, consolidated into one — and it is earned twice: once in a testing center, and once in the field, on the same clock.",
  "Start with the job. Chapter 7 of NFPA 1030: thirty-two requirements in four families. Field Inspection is sixteen of them, and fifty-five percent of the exam. Administration is the paperwork spine. Plans Review is the job on paper. Legal is three requirements and five percent of the questions — and the ground the whole credential stands on, because an inspector's work ends in testimony and process as often as in a checklist.",
  "Second, the open book — honestly. Seventy-two questions, three hours, and the only references in the room are the printed codes themselves: NFPA 1, 13, 25, 72, 101, in the editions the program names. That is two and a half minutes a question. An open book you cannot navigate is not an advantage; it is luggage. So preparation on this track is a finding skill: which book owns the question, where in it the answer lives, landed on fast and right. The manual you'll study most — IFSTA's — stays outside the room. Know that before you build your plan around it.",
  "Third, the clock. From the day your application is approved, you have twelve months: pass the exam, and complete seventeen practicum activities — performed, documented, attested by a proctor, reviewed by NFPA. Half the credential is watched work. Plan both halves from day one, because the plan is the difference between a certification and an expensive deadline.",
  "And before any of it, the caution NFPA prints on its own page: ask your employer, ask your AHJ, whether this consolidated credential is the one your jurisdiction recognizes — or whether the existing inspector levels are. One conversation, before the fee. Everything on this path is planned after it.",
  "Open your notebook. Write the name of the person you'll ask. That's where this credential starts.",
];

export const INTRO4_AUDIO_END = "*[End of script.]*";
