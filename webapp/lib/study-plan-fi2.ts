/**
 * The 8-Week Tour — FI-II Study Plan, folded from the baked site page
 * files/site/study-plan.html (Site-Tree Migration build pass,
 * Oct 21, 2026; inventory §4, the study-plan MIGRATE item). Week
 * titles and task labels are the composed page's own text, verbatim.
 * The two links the composed page carries are re-pointed at their
 * webapp doors (named in the build record): the free sample pack ->
 * the FI-II practice page (where the free 15-question sample lives),
 * and the FI-II flashcard deck -> the folded /flashcards route.
 * Task keys are the composed page's own checkbox keys (w1t0…w8t3) —
 * the on-device progress record (pd_plan_fi2) keeps its shape across
 * the fold.
 *
 * Fork 3 insertion (Oct 25, 2026 — design + model line PASSED AS
 * DRAFTED by Eric at the seat; record: files/Fork 3 - FI-II Study
 * Plan IBC Slot - Design - 2026-10-25.md): a 9-task IBC thread woven
 * through Weeks 1–7 (w1t5 · w2t4 · w3t4 · w4t4 · w4t5 · w5t4 · w6t4 ·
 * w6t5 · w7t4), sized to FI-II's 25% IBC share of record. The thread
 * APPENDS: no original task's key or text changes, so pd_plan_fi2
 * progress survives untouched.
 */

export type PlanPart =
  | { t: "text"; s: string }
  | { t: "link"; s: string; href: string };

export interface PlanTask {
  k: string;
  parts: PlanPart[];
}

export interface PlanWeek {
  n: number;
  title: string;
  tasks: PlanTask[];
}

const T = (s: string): PlanPart => ({ t: "text", s });
const L = (s: string, href: string): PlanPart => ({ t: "link", s, href });

export const STUDY_PLAN_FI2_WEEKS: PlanWeek[] = [
  {
    n: 1,
    title: "Week 1 — Foundations + the heaviest domain",
    tasks: [
      { k: "w1t0", parts: [T("Read Chapter 1 — Fire apparatus access, water supply, premises identification")] },
      { k: "w1t1", parts: [T("Read Chapter 4 — Means of Egress I: occupant load and number of exits")] },
      { k: "w1t2", parts: [T("Tab your IFC: Chapters 5, 10, and 50 get tabs this week")] },
      {
        k: "w1t3",
        parts: [
          T("Work the "),
          L("free sample pack", "/practice/fi2"),
          T(" — log every miss in an error log"),
        ],
      },
      {
        k: "w1t4",
        parts: [
          T("Flip the "),
          L("FI-II flashcard deck", "/flashcards?deck=fi2"),
          T(" twice through"),
        ],
      },
      {
        k: "w1t5",
        parts: [
          T("Open the second book: tab your 2021 IBC beside the IFC, and start the "),
          L("2021 IBC Module", "/practice/fi2/ibc"),
          T(" — about a quarter of Exam 67 is sourced from this book, and this plan works it across the whole tour, not in one week"),
        ],
      },
    ],
  },
  {
    n: 2,
    title: "Week 2 — Systems + egress, continued",
    tasks: [
      { k: "w2t0", parts: [T("Read Chapter 2 — Automatic sprinklers and standpipes")] },
      { k: "w2t1", parts: [T("Read Chapter 5 — Means of Egress II: arrangement of the exit system")] },
      { k: "w2t2", parts: [T("Play the Exam 67 Sprint game on the FI-II page until you clear 5 of 6")] },
      { k: "w2t3", parts: [T("Re-run last week's error-log questions from the code book, open-book")] },
      {
        k: "w2t4",
        parts: [
          T("Work the "),
          L("2021 IBC Module", "/practice/fi2/ibc"),
          T(" sections on means of egress — the egress tables print in both books, and Exam 67 draws from the IBC side of them"),
        ],
      },
    ],
  },
  {
    n: 3,
    title: "Week 3 — Alarms, extinguishers, and the catch-alls",
    tasks: [
      { k: "w3t0", parts: [T("Read Chapter 3 — Fire alarm, detection, and portable extinguishers")] },
      { k: "w3t1", parts: [T("Read Chapter 6 — Interior finish, general precautions, impaired systems")] },
      { k: "w3t2", parts: [T("Lookup drill: time yourself finding 10 sections in under 10 minutes")] },
      { k: "w3t3", parts: [T("Flashcards: full deck, then re-run only your Still-learning pile")] },
      {
        k: "w3t4",
        parts: [
          T("Work the "),
          L("2021 IBC Module", "/practice/fi2/ibc"),
          T(" section on required installations — the sprinkler, alarm, and standpipe triggers (§903.2, §907.2, §905) that the IBC itself sets"),
        ],
      },
    ],
  },
  {
    n: 4,
    title: "Week 4 — Occupancies week (Domain 2 · 22%)",
    tasks: [
      { k: "w4t0", parts: [T("Read Chapter 7 — Occupancy classification masterclass")] },
      { k: "w4t1", parts: [T("Read Chapter 8 — Mixed, accessory, and incidental uses; height and area")] },
      { k: "w4t2", parts: [T("Read Chapter 9 — Construction types and fire-resistance ratings")] },
      { k: "w4t3", parts: [T("Drill the occupancy groups until classification is reflexive (A through U)")] },
      {
        k: "w4t4",
        parts: [
          T("Work the "),
          L("2021 IBC Module", "/practice/fi2/ibc"),
          T(" sections on classification — the system first, then the judgment calls: day care, care facilities, and the institutional splits"),
        ],
      },
      {
        k: "w4t5",
        parts: [
          T("Work the "),
          L("2021 IBC Module", "/practice/fi2/ibc"),
          T(" sections on height and area and construction types — apply Table 504.3, §506.2, and Table 601 until the envelope reads itself"),
        ],
      },
    ],
  },
  {
    n: 5,
    title: "Week 5 — Materials and processes (Domain 3 · 22%)",
    tasks: [
      { k: "w5t0", parts: [T("Read Chapter 10 — Hazardous materials: classification, MAQs, control areas")] },
      { k: "w5t1", parts: [T("Read Chapter 11 — Material-specific chapters survey (IFC Chapters 51–67)")] },
      { k: "w5t2", parts: [T("Read Chapter 12 — Special operations and processes")] },
      { k: "w5t3", parts: [T("Flashcards + sample pack again — compare your misses to Week 1's error log")] },
      {
        k: "w5t4",
        parts: [
          T("Work the "),
          L("2021 IBC Module", "/practice/fi2/ibc"),
          T(" sections on rated assemblies and interior finishes — fire walls and barriers, opening protectives, and Table 803.13"),
        ],
      },
    ],
  },
  {
    n: 6,
    title: "Week 6 — Administration and enforcement (Domain 4 · 20%)",
    tasks: [
      { k: "w6t0", parts: [T("Read Chapter 13 — Authority, permits, and the inspection process")] },
      { k: "w6t1", parts: [T("Read Chapter 14 — Enforcement: violations, appeals, stop work, unsafe conditions")] },
      { k: "w6t2", parts: [T("Full tab-and-highlight pass: your book should now open where you think")] },
      { k: "w6t3", parts: [T("Take the Member Sprint on the Timed Test page — target 20 of 25 or better")] },
      {
        k: "w6t4",
        parts: [
          T("Work the "),
          L("2021 IBC Module", "/practice/fi2/ibc"),
          T(" sections on special occupancies and accessibility — Groups H and I-2, atriums, control areas, and the inspector's Chapter 11"),
        ],
      },
      {
        k: "w6t5",
        parts: [
          T("Take the "),
          L("2021 IBC Module Test", "/practice/fi2/ibc"),
          T(": 25 questions, territory-weighted — your by-book checkpoint before the full Timed Runs"),
        ],
      },
    ],
  },
  {
    n: 7,
    title: "Week 7 — Exam execution",
    tasks: [
      { k: "w7t0", parts: [T("Read Chapter 15 — Timed practice exams and the error log system")] },
      { k: "w7t1", parts: [T("First full Timed Run (PLUS): 50 questions, 2 hours, no pausing")] },
      { k: "w7t2", parts: [T("Error-log review: every miss gets a code-book lookup, not just a re-read")] },
      { k: "w7t3", parts: [T("Re-drill your weakest domain with its flashcards and game")] },
      {
        k: "w7t4",
        parts: [
          T("Read your Timed Run's by-book split. Whatever it names, re-drill those "),
          L("2021 IBC Module", "/practice/fi2/ibc"),
          T(" sections this week — the split is the syllabus"),
        ],
      },
    ],
  },
  {
    n: 8,
    title: "Week 8 — Pass week",
    tasks: [
      { k: "w8t0", parts: [T("Second full Timed Run — target: at or above the scaled-75 line with time to spare")] },
      { k: "w8t1", parts: [T("Light review only: error log + Still-learning pile, nothing new")] },
      { k: "w8t2", parts: [T("Work the Exam Day Checklist (Members page) the night before")] },
      { k: "w8t3", parts: [T("Book — or sit — Exam 67. You have done the reps; trust the tabs")] },
    ],
  },
];

/** Every task key, in plan order — the progress record's key set. */
export const STUDY_PLAN_FI2_KEYS: string[] = STUDY_PLAN_FI2_WEEKS.flatMap((w) =>
  w.tasks.map((t) => t.k),
);

/** 42 — the composed page's 33 tasks + the Fork 3 IBC thread's 9 ("0 of 42 tasks done"). */
export const STUDY_PLAN_FI2_TOTAL = STUDY_PLAN_FI2_KEYS.length;
