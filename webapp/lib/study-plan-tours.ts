/**
 * The 8-Week Tours — FF-I · FF-II · EMT study plans, authored by
 * Division (Research & Content Authoring) to the FI-II form and
 * staged here verbatim: files/Study Plans - FF-I, FF-II, EMT
 * (Authored to the FI-II Form) - Division - 2026-11-13.md
 * (313965f5… as PLI checked it; 3d6fb687… as landed at this
 * build — the +4 B delta is exactly the §7.3.3 label conform
 * PLI's check directed, and the conformed bytes are what stand
 * below). PLI sustained all three plans whole
 * (files/Study Plans FF-I FF-II EMT - PLI CHECK (PLI) -
 * 2026-11-13.md), its one precision — Plan 2's §7.3.3 TIC label
 * reading "pending Eric's SME pass" — already carried in the
 * filing's landed bytes and preserved below. Eric's accuracy
 * pass landed Nov 13, 2026 (19:22 PST, seat ruling): the three
 * plans serve with the flip that seats this module's consumers
 * (the study-plan route + STUDY_PLAN_LIVE, lib/launch-state.ts).
 *
 * Closed-book basis (exam-format basis of record, Nov 6, 2026):
 * FF-I · FF-II · EMT are knowledge-based, closed-book exams —
 * these plans carry recall reps only: no tabbing, no lookup
 * drills. That is the one substantive difference from the FI-II
 * form they are authored to, and it is Division's, not this
 * module's.
 *
 * Transcription discipline (declared for PLI's retention read):
 * each week paragraph in the filing splits on its " · "
 * separators into tasks, byte-verbatim but for two form
 * normalizations — markdown bold markers stripped, and the
 * single paragraph-final period stripped from each week's last
 * task and title (the FI-II form's punctuation style; no standing
 * plan task in this estate carries a terminal period). The
 * filing prints no door links, so no task below carries one; the
 * doors the tasks name (the practice door, the flashcard deck)
 * exist and are linked from the desks. Task keys follow the
 * drafts module's idiom (ff1-w1t0…), proposed for these plans'
 * on-device progress records (pd_plan_ff1 · pd_plan_ff2 ·
 * pd_plan_emt, registered in lib/device-stores.ts).
 */

import type { PlanPart, PlanTask, PlanWeek } from "./study-plan-fi2";

export type { PlanPart, PlanTask, PlanWeek };

/** Certs with a Division-authored 8-Week Tour in this module. */
export type StudyPlanTourSlug = "ff1" | "ff2" | "emt";

export interface TourStudyPlanMeta {
  certSlug: StudyPlanTourSlug;
  /** Human label for the plan (point-of-sale naming, drafts idiom). */
  planLabel: string;
  /** On-device progress key (lib/device-stores.ts). */
  storageKey: string;
  totalWeeks: 8;
  /** Closed-book, per the exam-format basis of record. */
  openBook: false;
  /** The plan's weighting + corpus paragraph, verbatim from the filing. */
  weighting: string;
}

export interface TourStudyPlan {
  meta: TourStudyPlanMeta;
  weeks: PlanWeek[];
  /** Every task key, in plan order — the progress record's key set. */
  keys: string[];
  total: number;
}

const T = (s: string): PlanPart => ({ t: "text", s });

function buildTourPlan(meta: TourStudyPlanMeta, weeks: PlanWeek[]): TourStudyPlan {
  const keys = weeks.flatMap((w) => w.tasks.map((t) => t.k));
  return { meta, weeks, keys, total: keys.length };
}


/* ------------------------------------------------------------------ */
/* FF-I — The 8-Week Tour · DRAFT-AUTHORED, PASSED Nov 13, 2026       */
/* ------------------------------------------------------------------ */

export const STUDY_PLAN_FF1_META: TourStudyPlanMeta = {
  certSlug: "ff1",
  planLabel: "The 8-Week Tour — FF-I Study Plan",
  storageKey: "pd_plan_ff1",
  totalWeeks: 8,
  openBook: false,
  weighting:
    "the bank's own counts — A10 Forcible Entry 19 · A6 Hose, Water Supply & Fire Streams 18 · A2 Fire Behavior 14 · A4 PPE & SCBA 14 · A1 · A3 · A5 · A7 · A8 · A9 at 12 each · A12 HazMat Awareness Interface 9 · A11 Ropes & Knots 8 · A13 Fire & Life-Safety Basics 7. Corpus: NFPA 1010 (2024) Ch. 6 + the bank's items and packages (Wave B FF-I, authored and graded whole).",
};

export const STUDY_PLAN_FF1_WEEKS: PlanWeek[] = [
  {
    n: 1,
    title: "Week 1 — Foundations + the heaviest area",
    tasks: [
      { k: "ff1-w1t0", parts: [T("Read Area 1 — Fire Department Organization & Communication")] },
      { k: "ff1-w1t1", parts: [T("then open the heaviest: Area 10 — Forcible Entry Basics")] },
      { k: "ff1-w1t2", parts: [T("work the FF-I practice door — log every miss in an error log")] },
      { k: "ff1-w1t3", parts: [T("flip the FF-I flashcard deck twice through")] },
    ],
  },
  {
    n: 2,
    title: "Week 2 — Behavior and the gear that keeps you alive",
    tasks: [
      { k: "ff1-w2t0", parts: [T("Read Area 2 — Fire Behavior")] },
      { k: "ff1-w2t1", parts: [T("read Area 4 — PPE & SCBA")] },
      { k: "ff1-w2t2", parts: [T("re-run Week 1's error-log items from memory before checking")] },
      { k: "ff1-w2t3", parts: [T("flashcards: full deck, then only the Still-learning pile")] },
    ],
  },
  {
    n: 3,
    title: "Week 3 — Water week (the second-heaviest)",
    tasks: [
      { k: "ff1-w3t0", parts: [T("Read Area 6 — Hose, Water Supply & Fire Streams, whole")] },
      { k: "ff1-w3t1", parts: [T("drill the area's items until the lays and the streams read themselves")] },
      { k: "ff1-w3t2", parts: [T("error-log review")] },
    ],
  },
  {
    n: 4,
    title: "Week 4 — The building and the ladders",
    tasks: [
      { k: "ff1-w4t0", parts: [T("Read Area 3 — Building Construction")] },
      { k: "ff1-w4t1", parts: [T("read Area 5 — Ladders")] },
      { k: "ff1-w4t2", parts: [T("flashcards + a practice run mixed from Weeks 1–3")] },
    ],
  },
  {
    n: 5,
    title: "Week 5 — Air and rescue",
    tasks: [
      { k: "ff1-w5t0", parts: [T("Read Area 7 — Ventilation")] },
      { k: "ff1-w5t1", parts: [T("read Area 8 — Search & Rescue")] },
      { k: "ff1-w5t2", parts: [T("error-log review: every miss re-drilled, none just re-read")] },
    ],
  },
  {
    n: 6,
    title: "Week 6 — Suppression + the light tail opens",
    tasks: [
      { k: "ff1-w6t0", parts: [T("Read Area 9 — Fire Suppression, Overhaul & Salvage")] },
      { k: "ff1-w6t1", parts: [T("read Area 11 — Ropes & Knots")] },
      { k: "ff1-w6t2", parts: [T("self-timed sprint: 25 questions from your practice runs in 30 minutes, no pausing — target 20 of 25 or better")] },
    ],
  },
  {
    n: 7,
    title: "Week 7 — Exam execution",
    tasks: [
      { k: "ff1-w7t0", parts: [T("Read Area 12 — Hazardous Materials Awareness Interface")] },
      { k: "ff1-w7t1", parts: [T("read Area 13 — Fire & Life-Safety Basics (the bank now stands worked whole: 161 of 161)")] },
      { k: "ff1-w7t2", parts: [T("first full self-timed run across the whole bank's draw")] },
      { k: "ff1-w7t3", parts: [T("error-log review — every miss gets its explanation worked, not just re-read")] },
      { k: "ff1-w7t4", parts: [T("re-drill your weakest Area with its flashcards")] },
    ],
  },
  {
    n: 8,
    title: "Week 8 — Pass week",
    tasks: [
      { k: "ff1-w8t0", parts: [T("Second full self-timed run — target: your plan's pass line with time to spare")] },
      { k: "ff1-w8t1", parts: [T("light review only: error log + Still-learning pile, nothing new")] },
      { k: "ff1-w8t2", parts: [T("work the Exam Day Checklist the night before")] },
      { k: "ff1-w8t3", parts: [T("sit the exam. You have done the reps; trust the training")] },
    ],
  },
];

export const STUDY_PLAN_FF1: TourStudyPlan = buildTourPlan(
  STUDY_PLAN_FF1_META,
  STUDY_PLAN_FF1_WEEKS,
);


/* ------------------------------------------------------------------ */
/* FF-II — The 8-Week Tour · DRAFT-AUTHORED, PASSED Nov 13, 2026       */
/* ------------------------------------------------------------------ */

export const STUDY_PLAN_FF2_META: TourStudyPlanMeta = {
  certSlug: "ff2",
  planLabel: "The 8-Week Tour — FF-II Study Plan",
  storageKey: "pd_plan_ff2",
  totalWeeks: 8,
  openBook: false,
  weighting:
    "the bank is even — ten Areas at 15 — so the tour orders by the operational sequence a working firefighter meets them, two Areas a week for five weeks, then execution. Corpus: NFPA 1010 (2024) Ch. 7 + the bank's items and packages (Wave B FF-II, track close complete). The §7.3.3 TIC set (pending Eric's SME pass, seats ff2-151–158) joins Area 4 at the bank's next touch; the plan's Area 4 week carries it when it lands.",
};

export const STUDY_PLAN_FF2_WEEKS: PlanWeek[] = [
  {
    n: 1,
    title: "Week 1 — Command and the record",
    tasks: [
      { k: "ff2-w1t0", parts: [T("Read Area 1 — Incident Management & Acting Officer Basics")] },
      { k: "ff2-w1t1", parts: [T("read Area 10 — Communications, Reports & Documentation")] },
      { k: "ff2-w1t2", parts: [T("work the FF-II practice door — log every miss in an error log")] },
      { k: "ff2-w1t3", parts: [T("flip the FF-II flashcard deck twice through")] },
    ],
  },
  {
    n: 2,
    title: "Week 2 — The fuel fires",
    tasks: [
      { k: "ff2-w2t0", parts: [T("Read Area 2 — Flammable Liquids & Gases Fire Control")] },
      { k: "ff2-w2t1", parts: [T("read Area 3 — Foam Operations")] },
      { k: "ff2-w2t2", parts: [T("re-run Week 1's error-log items from memory")] },
      { k: "ff2-w2t3", parts: [T("flashcards: full deck, then the Still-learning pile")] },
    ],
  },
  {
    n: 3,
    title: "Week 3 — Rescue and the pre-plan",
    tasks: [
      { k: "ff2-w3t0", parts: [T("Read Area 4 — Vehicle Extrication & Technical Rescue Support")] },
      { k: "ff2-w3t1", parts: [T("read Area 5 — Pre-incident Planning & Surveys")] },
      { k: "ff2-w3t2", parts: [T("error-log review")] },
    ],
  },
  {
    n: 4,
    title: "Week 4 — Cause and the hose records",
    tasks: [
      { k: "ff2-w4t0", parts: [T("Read Area 6 — Fire Cause & Origin Awareness")] },
      { k: "ff2-w4t1", parts: [T("read Area 7 — Hose Testing & Maintenance Records")] },
      { k: "ff2-w4t2", parts: [T("a practice run mixed from Weeks 1–3")] },
    ],
  },
  {
    n: 5,
    title: "Week 5 — Inspections and water",
    tasks: [
      { k: "ff2-w5t0", parts: [T("Read Area 8 — Fire Safety Inspections & Public Education Support")] },
      { k: "ff2-w5t1", parts: [T("read Area 9 — Water Supply & Hydraulics Basics (the bank now stands worked whole: 150 of 150)")] },
      { k: "ff2-w5t2", parts: [T("flashcards + compare your misses to Week 1's error log")] },
    ],
  },
  {
    n: 6,
    title: "Week 6 — Integration",
    tasks: [
      { k: "ff2-w6t0", parts: [T("Mixed review across all ten Areas, weighted to your error log")] },
      { k: "ff2-w6t1", parts: [T("self-timed sprint: 25 questions in 30 minutes, no pausing — target 20 of 25 or better")] },
      { k: "ff2-w6t2", parts: [T("re-drill the sprint's weakest Area same-week")] },
    ],
  },
  {
    n: 7,
    title: "Week 7 — Exam execution",
    tasks: [
      { k: "ff2-w7t0", parts: [T("First full self-timed run across the whole bank's draw")] },
      { k: "ff2-w7t1", parts: [T("error-log review — every miss gets its explanation worked")] },
      { k: "ff2-w7t2", parts: [T("re-drill your weakest Area with its flashcards and items")] },
    ],
  },
  {
    n: 8,
    title: "Week 8 — Pass week",
    tasks: [
      { k: "ff2-w8t0", parts: [T("Second full self-timed run — target: your plan's pass line with time to spare")] },
      { k: "ff2-w8t1", parts: [T("light review only: error log + Still-learning pile, nothing new")] },
      { k: "ff2-w8t2", parts: [T("work the Exam Day Checklist the night before")] },
      { k: "ff2-w8t3", parts: [T("sit the exam. You have done the reps; trust the training")] },
    ],
  },
];

export const STUDY_PLAN_FF2: TourStudyPlan = buildTourPlan(
  STUDY_PLAN_FF2_META,
  STUDY_PLAN_FF2_WEEKS,
);


/* ------------------------------------------------------------------ */
/* EMT — The 8-Week Tour · DRAFT-AUTHORED, PASSED Nov 13, 2026       */
/* ------------------------------------------------------------------ */

export const STUDY_PLAN_EMT_META: TourStudyPlanMeta = {
  certSlug: "emt",
  planLabel: "The 8-Week Tour — EMT Study Plan",
  storageKey: "pd_plan_emt",
  totalWeeks: 8,
  openBook: false,
  weighting:
    "the bank's own counts — Primary Assessment 61 (the tour's spine, worked across three weeks) · Patient Treatment & Transport 35 · Scene Size-Up & Safety 26 · Operations 18 · Secondary Assessment 10. Corpus: AAOS Emergency Care and Transportation of the Sick and Injured, 12e (the keyed text of record) + the bank's items and packages (Wave C, Gate 1 closed whole; Gate 2 is Eric's SME pass, standing above this plan as above the line). Reading tasks key to the text at domain grain — the plan names the domain, the text's own order carries it.",
};

export const STUDY_PLAN_EMT_WEEKS: PlanWeek[] = [
  {
    n: 1,
    title: "Week 1 — The scene first",
    tasks: [
      { k: "emt-w1t0", parts: [T("Read Scene Size-Up & Safety, whole (26)")] },
      { k: "emt-w1t1", parts: [T("open Primary Assessment: the first third of its set")] },
      { k: "emt-w1t2", parts: [T("work the EMT practice door — log every miss in an error log")] },
      { k: "emt-w1t3", parts: [T("flip the EMT flashcard deck twice through")] },
    ],
  },
  {
    n: 2,
    title: "Week 2 — Primary Assessment, the core",
    tasks: [
      { k: "emt-w2t0", parts: [T("Work Primary Assessment's middle third")] },
      { k: "emt-w2t1", parts: [T("scenario reps at the NREMT grain: the next action, not the name")] },
      { k: "emt-w2t2", parts: [T("re-run Week 1's error-log items from memory")] },
    ],
  },
  {
    n: 3,
    title: "Week 3 — Primary completes; the second look",
    tasks: [
      { k: "emt-w3t0", parts: [T("Complete Primary Assessment (61 of 61 worked)")] },
      { k: "emt-w3t1", parts: [T("read Secondary Assessment, whole (10)")] },
      { k: "emt-w3t2", parts: [T("flashcards: full deck, then the Still-learning pile")] },
    ],
  },
  {
    n: 4,
    title: "Week 4 — Treatment and transport",
    tasks: [
      { k: "emt-w4t0", parts: [T("Read Patient Treatment & Transport: the first half of its set")] },
      { k: "emt-w4t1", parts: [T("scenario reps — treatment decisions in call order")] },
      { k: "emt-w4t2", parts: [T("error-log review")] },
    ],
  },
  {
    n: 5,
    title: "Week 5 — Treatment completes; operations",
    tasks: [
      { k: "emt-w5t0", parts: [T("Complete Treatment & Transport (35 of 35)")] },
      { k: "emt-w5t1", parts: [T("read Operations, whole (18) (the bank now stands worked whole: 150 of 150)")] },
      { k: "emt-w5t2", parts: [T("compare your misses to Week 1's error log")] },
    ],
  },
  {
    n: 6,
    title: "Week 6 — Scenario week",
    tasks: [
      { k: "emt-w6t0", parts: [T("Mixed scenario reps across all five domains, weighted to your error log")] },
      { k: "emt-w6t1", parts: [T("self-timed sprint: 25 questions in 30 minutes, no pausing — target 20 of 25 or better")] },
      { k: "emt-w6t2", parts: [T("re-drill the sprint's weakest domain same-week")] },
    ],
  },
  {
    n: 7,
    title: "Week 7 — Exam execution",
    tasks: [
      { k: "emt-w7t0", parts: [T("First full self-timed run across the whole bank's draw")] },
      { k: "emt-w7t1", parts: [T("error-log review — every miss gets its explanation worked against the text")] },
      { k: "emt-w7t2", parts: [T("re-drill your weakest domain")] },
    ],
  },
  {
    n: 8,
    title: "Week 8 — Pass week",
    tasks: [
      { k: "emt-w8t0", parts: [T("Second full self-timed run — target: your plan's pass line with time to spare")] },
      { k: "emt-w8t1", parts: [T("light review only: error log + Still-learning pile, nothing new")] },
      { k: "emt-w8t2", parts: [T("work the Exam Day Checklist the night before")] },
      { k: "emt-w8t3", parts: [T("sit the exam. You have done the reps; trust the training")] },
    ],
  },
];

export const STUDY_PLAN_EMT: TourStudyPlan = buildTourPlan(
  STUDY_PLAN_EMT_META,
  STUDY_PLAN_EMT_WEEKS,
);


/** The Division-authored tours — the lookup the route gate uses. */
export const STUDY_PLAN_TOURS: Record<StudyPlanTourSlug, TourStudyPlan> = {
  ff1: STUDY_PLAN_FF1,
  ff2: STUDY_PLAN_FF2,
  emt: STUDY_PLAN_EMT,
};

