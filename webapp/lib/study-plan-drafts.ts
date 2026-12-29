/**
 * ============================================================================
 * DRAFT — DO NOT SHIP AS FINAL. ERIC ACCURACY PASS REQUIRED.
 * (PASS LANDED: Eric, Nov 7, 2026, 20:33 PST — both plans passed
 * whole; the gate below stands flipped and the plans serve.)
 * ============================================================================
 * FI-I (6-week) and NFPA CFI-I (12-week) study-plan templates, staged
 * 2026-10-22 (draft-content build, Worker A) for Eric's reserved
 * accuracy pass. Every plan in this module carries
 * `status: "draft"` metadata (see DraftStudyPlanMeta) and the route
 * gate below (STUDY_PLAN_DRAFT_LIVE) is CLOSED for both certs: the
 * study-plan route calls isStudyPlanDraftLive() and notFound()s
 * fi1/cfi exactly as it did before this module existed. Nothing in
 * this file is served to any visitor until Eric passes the content
 * AND the gate is flipped in a separate, reviewed change.
 *
 * Why metadata lives here instead of on PlanWeek/PlanTask: the FI-II
 * types in lib/study-plan-fi2.ts have no status field, and FI-II is
 * live, verified content — this module reuses its PlanWeek/PlanTask/
 * PlanPart shapes untouched and carries all draft bookkeeping in its
 * own meta objects, so the FI-II plan cannot be destabilized by the
 * drafts' staging.
 *
 * Exam-fact grounding (Currency Register, files/Currency Register.md):
 *  - FI-I: EX-ICC-05 (Exam 66: 60 Q · open book · blueprint
 *    18/48/17/17), EX-ICC-06 (references: 2021 IFC + 2021 IBC + IFSTA
 *    FICE 9th ed.), EX-ICC-07 (fee $320), EX-ICC-08 (duration 2 hrs).
 *    Blueprint labels match CERTS.fi1.blueprintNote in lib/certs.ts
 *    (18% General Inspection Administration · 48% General Provisions
 *    for Fire Safety · 17% Occupancies · 17% Regulated Materials and
 *    Processes) and the FI-I bank domains in CERTS.fi1.domains.
 *  - CFI-I: EX-NFPA-02 (LEGACY CFI-I: 100 Q · 4 hrs · open book ·
 *    practicum 17 activities, 4 Admin / 13 Field · blueprint
 *    25/30/15/30 · basis NFPA 1031 (2014) Ch. 4) and EX-NFPA-01
 *    (CFI-I closed to new applications June 30, 2026; pipeline
 *    candidates finish inside their windows). This plan is scoped to
 *    that legacy pipeline/retester credential ONLY. It is NOT the
 *    successor CFI under NFPA 1030 printed in CERTS.cfi.examFacts
 *    (72 Q · 3 hrs · blueprint Admin 24 / Legal 5 / Field 55 / Plans
 *    16 · practicum 4/2/8/3 · fee $499 — EX-NFPA-04/05); no successor
 *    fact is used anywhere in the CFI-I plan below. The CFI-I bank
 *    domains keyed here are CERTS.cfi.domains (the bank actually
 *    served on the cfi desk, labeled CFI-I at the point of sale).
 *    DRAFT NOTE for Eric's pass: EX-NFPA-02 prints the legacy
 *    blueprint as the bare split "25/30/15/30" without naming which
 *    percentage belongs to which domain, so the CFI-I tasks below
 *    name domains WITHOUT attaching a percentage to any single one;
 *    the split itself is carried only as a whole in the meta. Do not
 *    add per-domain percentages until the mapping is verified.
 *
 * Doors linked from task text — each verified to exist 2026-10-22:
 *  - /practice/fi1 and /practice/cfi (app/practice/[cert]/page.tsx
 *    serves every CERTS slug; fi1 and cfi are CERTS keys)
 *  - /flashcards?deck=fi1 and /flashcards?deck=cfi
 *    (data/flashcards-decks.json carries fi1 and cfi decks, 15 cards
 *    each; FlashcardsPlayer honors ?deck= deep links)
 *  - /practice/fi1/ibc (IBC_CERTS in lib/route-validity.ts = fi1, fi2)
 * No sim door is linked or promised for fi1/cfi: SIM_CERTS is FI-II
 * only today, so timed reps in these drafts are self-timed practice
 * runs, described as such.
 * ============================================================================
 */

import type { PlanPart, PlanTask, PlanWeek } from "./study-plan-fi2";

export type { PlanPart, PlanTask, PlanWeek };

/** The one status every plan in this module carries until Eric's pass. */
export const STUDY_PLAN_DRAFT_STATUS = "draft" as const;

export type StudyPlanDraftStatus = typeof STUDY_PLAN_DRAFT_STATUS;

/** Certs with a staged draft plan in this module. */
export type StudyPlanDraftSlug = "fi1" | "cfi";

export interface DraftStudyPlanMeta {
  /** Always "draft" in this module — draft content never serves as final. */
  status: StudyPlanDraftStatus;
  /** True until Eric's accuracy pass clears this plan for the gate flip. */
  accuracyPassRequired: true;
  certSlug: StudyPlanDraftSlug;
  /** Human label for the plan as drafted (point-of-sale naming). */
  planLabel: string;
  /** On-device progress key this plan WILL use once live. Proposed in
   *  draft; nothing reads or writes these keys while the gate is closed
   *  (FI-II's live key stays pd_plan_fi2 and is not reused here). */
  storageKey: string;
  totalWeeks: number;
  /** Grounded exam facts for THIS plan's credential (see header). */
  exam: {
    name: string;
    questions: number;
    hours: number;
    openBook: true;
    references: string;
    /** Blueprint split exactly as its register row prints it. */
    blueprint: string;
    /** Practicum shape where the credential has one (CFI-I only). */
    practicum?: string;
  };
  /** Currency Register rows this plan's facts rest on. */
  registerRows: string[];
  /** Scope guard, printed in code so a future editor cannot blur it:
   *  for cfi this is the legacy-vs-successor line; for fi1 the 2021
   *  code-year line. */
  scopeNote: string;
}

export interface DraftStudyPlan {
  meta: DraftStudyPlanMeta;
  weeks: PlanWeek[];
  /** Every task key, in plan order — the progress record's key set. */
  keys: string[];
  total: number;
}

const T = (s: string): PlanPart => ({ t: "text", s });
const L = (s: string, href: string): PlanPart => ({ t: "link", s, href });

/**
 * THE DRAFT GATE. Both flags stood false while the plans were
 * dark; Eric's accuracy pass landed Nov 7, 2026 (20:33 PST;
 * WG-06) and both flags flipped true in the same change that
 * added fi1/cfi to STUDY_PLAN_LIVE in lib/launch-state.ts, as
 * this file prescribed. The plans serve from that pass.
 */
export const STUDY_PLAN_DRAFT_LIVE: Record<StudyPlanDraftSlug, boolean> = {
  fi1: true,
  cfi: true,
};

export function isStudyPlanDraftLive(slug: string): boolean {
  return (
    (slug as StudyPlanDraftSlug) in STUDY_PLAN_DRAFT_LIVE &&
    STUDY_PLAN_DRAFT_LIVE[slug as StudyPlanDraftSlug] === true
  );
}

/**
 * The house serialization pattern, as a pure function: Week 1 is open
 * to everyone; the full plan is member content. The route applies
 * this only behind the draft gate, so for fi1/cfi it is unreachable
 * until the gate flips — it is written here now so the flip is a
 * one-line gate change, not a rebuild.
 */
export function visibleStudyPlanWeeks(weeks: PlanWeek[], member: boolean): PlanWeek[] {
  return member ? weeks : weeks.slice(0, 1);
}

/** Weeks a viewer of `slug` may receive — [] while the gate is closed. */
export function draftPlanWeeksForViewer(slug: string, member: boolean): PlanWeek[] {
  if (!isStudyPlanDraftLive(slug)) return [];
  const plan = STUDY_PLAN_DRAFTS[slug as StudyPlanDraftSlug];
  if (!plan) return [];
  return visibleStudyPlanWeeks(plan.weeks, member);
}

function buildDraftPlan(meta: DraftStudyPlanMeta, weeks: PlanWeek[]): DraftStudyPlan {
  const keys = weeks.flatMap((w) => w.tasks.map((t) => t.k));
  return { meta, weeks, keys, total: keys.length };
}

/* ------------------------------------------------------------------ */
/* FI-I — ICC Exam 66 · 6 weeks · DRAFT                                */
/* ------------------------------------------------------------------ */

export const STUDY_PLAN_FI1_META: DraftStudyPlanMeta = {
  status: STUDY_PLAN_DRAFT_STATUS,
  accuracyPassRequired: true,
  certSlug: "fi1",
  planLabel: "The 6-Week Tour — FI-I Study Plan",
  storageKey: "pd_plan_fi1",
  totalWeeks: 6,
  exam: {
    name: "ICC Exam 66 (Fire Inspector I)",
    questions: 60,
    hours: 2,
    openBook: true,
    references: "2021 IFC / IBC + IFSTA Fire Inspection and Code Enforcement (9th ed.)",
    blueprint:
      "18% General Inspection Administration · 48% General Provisions for Fire Safety · 17% Occupancies · 17% Regulated Materials and Processes",
  },
  registerRows: ["EX-ICC-05", "EX-ICC-06", "EX-ICC-07", "EX-ICC-08"],
  scopeNote:
    "2021 code-year Exam 66 only. The 2024 edition exists (EX-ICC-09) but its blueprint split is unpublished (GAP-07) — this draft never prints 2024 percentages.",
};

export const STUDY_PLAN_FI1_WEEKS: PlanWeek[] = [
  {
    n: 1,
    title: "Week 1 — Foundations + the heaviest domain (General Provisions for Fire Safety · 48%)",
    tasks: [
      {
        k: "fi1-w1t0",
        parts: [
          T(
            "Set up the books: tab the 2021 IFC Chapters 1 (administration), 3 (general precautions), and 5 (fire service features) this week",
          ),
        ],
      },
      {
        k: "fi1-w1t1",
        parts: [
          T(
            "Read: fire apparatus access, fire department connections, water supply, and premises identification — the street-side half of General Provisions",
          ),
        ],
      },
      {
        k: "fi1-w1t2",
        parts: [
          T(
            "Work the IFSTA FICE (9th ed.) foundations material: what an inspection is, start to finish — purpose, scope, and the inspector's role",
          ),
        ],
      },
      {
        k: "fi1-w1t3",
        parts: [
          T("Work the "),
          L("free FI-I sample pack", "/practice/fi1"),
          T(" — log every miss in an error log with its citation"),
        ],
      },
      {
        k: "fi1-w1t4",
        parts: [
          T("Flip the "),
          L("FI-I flashcard deck", "/flashcards?deck=fi1"),
          T(" twice through"),
        ],
      },
    ],
  },
  {
    n: 2,
    title: "Week 2 — General Provisions for Fire Safety II: protection systems",
    tasks: [
      {
        k: "fi1-w2t0",
        parts: [
          T(
            "Read: automatic sprinklers and standpipes at Inspector I depth — what must be present, visible, and unobstructed (IFC Chapter 9)",
          ),
        ],
      },
      {
        k: "fi1-w2t1",
        parts: [
          T(
            "Read: fire alarm and detection systems, and portable fire extinguishers — placement, access, and inspection basics (IFC Chapter 9)",
          ),
        ],
      },
      {
        k: "fi1-w2t2",
        parts: [
          T(
            "Read: interior finish and decorative materials, plus the Chapter 3 catch-alls — the general precautions that show up on every walk-through",
          ),
        ],
      },
      {
        k: "fi1-w2t3",
        parts: [T("Lookup drill: time yourself finding 10 sections in the IFC in under 10 minutes")],
      },
      {
        k: "fi1-w2t4",
        parts: [
          T("Flashcards: full FI-I deck, then re-run only your Still-learning pile"),
        ],
      },
    ],
  },
  {
    n: 3,
    title: "Week 3 — General Inspection Administration (18%) + egress opens",
    tasks: [
      {
        k: "fi1-w3t0",
        parts: [
          T(
            "Read: authority and right of entry, permits, and the adopted-code framework (IFC Chapter 1)",
          ),
        ],
      },
      {
        k: "fi1-w3t1",
        parts: [
          T(
            "Read: the inspection process — scheduling, conducting, documenting, and writing the report a re-inspection can stand on",
          ),
        ],
      },
      {
        k: "fi1-w3t2",
        parts: [
          T(
            "Read: violations and enforcement — notices, appeals, stop work orders, and unsafe conditions",
          ),
        ],
      },
      {
        k: "fi1-w3t3",
        parts: [
          T(
            "Open Means of Egress (IFC Chapter 10): occupant load and number of exits — the math starts here, not in exam week",
          ),
        ],
      },
      {
        k: "fi1-w3t4",
        parts: [
          T("Re-run the sample pack; compare every miss against Week 1's error log — repeats are the syllabus"),
        ],
      },
    ],
  },
  {
    n: 4,
    title: "Week 4 — Occupancies (17%)",
    tasks: [
      {
        k: "fi1-w4t0",
        parts: [
          T("Read: occupancy classification, A through U — know what puts a space in each group (IBC Chapter 3 / IFC)"),
        ],
      },
      {
        k: "fi1-w4t1",
        parts: [T("Read: mixed, accessory, and incidental uses — where classification gets tested hardest")],
      },
      {
        k: "fi1-w4t2",
        parts: [
          T("Work the "),
          L("2021 IBC Module", "/practice/fi1/ibc"),
          T(" sections on classification, height and area, and construction types"),
        ],
      },
      {
        k: "fi1-w4t3",
        parts: [
          T(
            "Spotlight pass: assembly, educational, institutional, and residential occupancies — the hazards each one hides",
          ),
        ],
      },
      {
        k: "fi1-w4t4",
        parts: [T("Drill classification until it is reflexive: ten spaces, ten groups, no book")],
      },
    ],
  },
  {
    n: 5,
    title: "Week 5 — Regulated Materials and Processes (17%)",
    tasks: [
      {
        k: "fi1-w5t0",
        parts: [
          T(
            "Read: hazardous materials classification and definitions — the vocabulary the whole domain grades on (IFC Chapter 50)",
          ),
        ],
      },
      {
        k: "fi1-w5t1",
        parts: [
          T("Read: maximum allowable quantities and the control-area concept — when storage stops being incidental"),
        ],
      },
      {
        k: "fi1-w5t2",
        parts: [
          T(
            "Survey the material-specific chapters (IFC Chapters 53–67): flammable and combustible liquids first, then gases and the rest by hazard class",
          ),
        ],
      },
      {
        k: "fi1-w5t3",
        parts: [
          T("Survey special operations and processes: hot work, spraying operations, and repair garages"),
        ],
      },
      {
        k: "fi1-w5t4",
        parts: [
          T("Flashcards + sample pack again — close the loop on Week 1's error log before exam week"),
        ],
      },
    ],
  },
  {
    n: 6,
    title: "Week 6 — Exam execution + pass week",
    tasks: [
      {
        k: "fi1-w6t0",
        parts: [
          T(
            "Self-timed full-length rep: 60 questions, 2 hours, open book, no pausing — Exam 66 pacing is 2 minutes a question; build the rep from your practice runs",
          ),
        ],
      },
      {
        k: "fi1-w6t1",
        parts: [T("Error-log review: every miss gets a code-book lookup, not just a re-read")],
      },
      {
        k: "fi1-w6t2",
        parts: [T("Light review only in the final days: error log + Still-learning pile, nothing new")],
      },
      {
        k: "fi1-w6t3",
        parts: [
          T("Work your exam-day checklist the night before — then book, or sit, Exam 66. You have done the reps; trust the tabs"),
        ],
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* NFPA CFI-I (LEGACY pipeline/retester) — 12 weeks · DRAFT            */
/* ------------------------------------------------------------------ */

export const STUDY_PLAN_CFI1_META: DraftStudyPlanMeta = {
  status: STUDY_PLAN_DRAFT_STATUS,
  accuracyPassRequired: true,
  certSlug: "cfi",
  planLabel: "The 12-Week Tour — CFI-I (Legacy) Study Plan",
  storageKey: "pd_plan_cfi1",
  totalWeeks: 12,
  exam: {
    name: "NFPA CFI-I (legacy program, NFPA 1031 (2014) Ch. 4)",
    questions: 100,
    hours: 4,
    openBook: true,
    references: "NFPA 1031 (2014) Chapter 4 job performance requirements",
    blueprint: "25/30/15/30 (register EX-NFPA-02, printed as a whole; per-domain mapping unverified — see header)",
    practicum: "17 activities (4 Administration / 13 Field Inspection)",
  },
  registerRows: ["EX-NFPA-01", "EX-NFPA-02"],
  scopeNote:
    "LEGACY CFI-I PIPELINE / RETESTER DRAFT ONLY. CFI-I closed to new applications June 30, 2026 (EX-NFPA-01); this plan serves candidates already in the pipeline and retesters. It is NOT a plan for the successor CFI under NFPA 1030 (72 Q · 3 hrs · Prometric · EX-NFPA-04/05) printed in CERTS.cfi.examFacts — no 1030 fact appears in this plan.",
};

export const STUDY_PLAN_CFI1_WEEKS: PlanWeek[] = [
  {
    n: 1,
    title: "Week 1 — Legacy scope, the shape of the exam, Administration first",
    tasks: [
      {
        k: "cfi1-w1t0",
        parts: [
          T(
            "Confirm your scope: this plan is for the legacy CFI-I pipeline (closed to new applications June 30, 2026) — pipeline candidates and retesters, finishing inside your window",
          ),
        ],
      },
      {
        k: "cfi1-w1t1",
        parts: [
          T(
            "Map the exam before you study it: 100 questions, 4 hours, open book, built on NFPA 1031 (2014) Chapter 4 — plus a 17-activity practicum (4 Administration / 13 Field)",
          ),
        ],
      },
      {
        k: "cfi1-w1t2",
        parts: [
          T(
            "Read: Administration foundations — the inspector's role, authority, and the inspection process end to end",
          ),
        ],
      },
      {
        k: "cfi1-w1t3",
        parts: [
          T("Work the "),
          L("free CFI-I sample pack", "/practice/cfi"),
          T(" — log every miss in an error log with its citation"),
        ],
      },
      {
        k: "cfi1-w1t4",
        parts: [
          T("Flip the "),
          L("CFI-I flashcard deck", "/flashcards?deck=cfi"),
          T(" twice through"),
        ],
      },
    ],
  },
  {
    n: 2,
    title: "Week 2 — Administration, in depth",
    tasks: [
      {
        k: "cfi1-w2t0",
        parts: [
          T("Read: records, reports, and documentation — the paper trail a field inspection leaves behind"),
        ],
      },
      {
        k: "cfi1-w2t1",
        parts: [
          T("Read: permits and intake at Inspector I depth — what administration hands the field, and what it must never hand over unfinished"),
        ],
      },
      {
        k: "cfi1-w2t2",
        parts: [
          T("Read: professional conduct — communication, ethics, and working with the public and the department"),
        ],
      },
      {
        k: "cfi1-w2t3",
        parts: [
          T("Open your practicum tracker: list all 17 activities (4 Administration / 13 Field) and mark what your work already covers"),
        ],
      },
    ],
  },
  {
    n: 3,
    title: "Week 3 — Fire Protection Systems & Equipment I: water-based systems",
    tasks: [
      {
        k: "cfi1-w3t0",
        parts: [
          T("Read: automatic sprinkler systems — types, components, and the inspection points an inspector actually verifies"),
        ],
      },
      {
        k: "cfi1-w3t1",
        parts: [T("Read: standpipes, fire pumps, and water supplies — public mains and private fire service mains")],
      },
      {
        k: "cfi1-w3t2",
        parts: [T("Survey special water-based and fixed suppression systems by hazard — know what each protects")],
      },
      {
        k: "cfi1-w3t3",
        parts: [T("Lookup drill: time yourself finding 10 code sections in under 10 minutes")],
      },
      {
        k: "cfi1-w3t4",
        parts: [T("Flashcards: systems pile first, then re-run only your Still-learning cards")],
      },
    ],
  },
  {
    n: 4,
    title: "Week 4 — Fire Protection Systems & Equipment II: detection + suppression",
    tasks: [
      {
        k: "cfi1-w4t0",
        parts: [T("Read: fire alarm and detection systems — initiation, notification, and what a walk-through must confirm")],
      },
      {
        k: "cfi1-w4t1",
        parts: [
          T("Read: portable fire extinguishers and special-hazard suppression (kitchen and clean-agent systems at survey depth)"),
        ],
      },
      {
        k: "cfi1-w4t2",
        parts: [T("Read: smoke management and emergency systems at survey depth — presence, access, and obvious impairment")],
      },
      {
        k: "cfi1-w4t3",
        parts: [T("Error-log review: every systems miss so far gets a code-book lookup, not just a re-read")],
      },
    ],
  },
  {
    n: 5,
    title: "Week 5 — Systems in the field (practicum-weighted)",
    tasks: [
      {
        k: "cfi1-w5t0",
        parts: [
          T("Read: inspection, testing, and maintenance concepts — what the inspector verifies exists and is current, versus what the inspector performs"),
        ],
      },
      {
        k: "cfi1-w5t1",
        parts: [T("Read: impaired systems — notification, fire watch, and follow-up until restoration")],
      },
      {
        k: "cfi1-w5t2",
        parts: [
          T("Field reps: walk a real occupancy for systems only — log the reps against your 13 Field practicum activities"),
        ],
      },
      {
        k: "cfi1-w5t3",
        parts: [T("Documentation drill: write up three findings, each with its citation, the way a re-inspection will read them")],
      },
      {
        k: "cfi1-w5t4",
        parts: [T("Flashcards: full CFI-I deck, then only the Still-learning pile")],
      },
    ],
  },
  {
    n: 6,
    title: "Week 6 — Storage, Handling & Use of Hazardous Substances and Materials I: storage",
    tasks: [
      {
        k: "cfi1-w6t0",
        parts: [T("Read: hazardous substances classification and definitions — the vocabulary this domain grades on")],
      },
      {
        k: "cfi1-w6t1",
        parts: [T("Read: storage arrangements — separation, containment, and quantity thinking at Inspector I depth")],
      },
      {
        k: "cfi1-w6t2",
        parts: [T("Survey container, cabinet, and ventilation safeguards by material class")],
      },
      {
        k: "cfi1-w6t3",
        parts: [T("Re-run the sample pack; compare every miss against Week 1's error log")],
      },
    ],
  },
  {
    n: 7,
    title: "Week 7 — Storage, Handling & Use of Hazardous Substances and Materials II: handling + use",
    tasks: [
      {
        k: "cfi1-w7t0",
        parts: [T("Read: handling and use — dispensing, transfer, and open- versus closed-system thinking")],
      },
      {
        k: "cfi1-w7t1",
        parts: [T("Deep pass: flammable and combustible liquids and gases — the materials most field inspections actually meet")],
      },
      {
        k: "cfi1-w7t2",
        parts: [T("Spotlights: repair garages, laboratories, and other occupancies where hazmat is the inspection")],
      },
      {
        k: "cfi1-w7t3",
        parts: [T("Lookup drill, timed: 10 finds, under 10 minutes, hazmat chapters only")],
      },
      {
        k: "cfi1-w7t4",
        parts: [T("Flashcards: hazmat pile, then the Still-learning pile across all decks so far")],
      },
    ],
  },
  {
    n: 8,
    title: "Week 8 — Occupancy Requirements I",
    tasks: [
      {
        k: "cfi1-w8t0",
        parts: [T("Read: occupancy classifications and their requirements — what each occupancy owes the code")],
      },
      {
        k: "cfi1-w8t1",
        parts: [T("Read: means of egress in existing occupancies — the requirement set the field exam lives in")],
      },
      {
        k: "cfi1-w8t2",
        parts: [T("Survey fire-resistance and interior-finish requirements at Inspector I depth")],
      },
      {
        k: "cfi1-w8t3",
        parts: [T("Field rep: one egress walk, start to exit discharge, logged against your Field activities")],
      },
    ],
  },
  {
    n: 9,
    title: "Week 9 — Occupancy Requirements II",
    tasks: [
      {
        k: "cfi1-w9t0",
        parts: [T("Spotlights: assembly and institutional occupancies — occupant vulnerability drives the requirements")],
      },
      {
        k: "cfi1-w9t1",
        parts: [T("Spotlights: residential, mercantile, and business occupancies — the everyday inspection load")],
      },
      {
        k: "cfi1-w9t2",
        parts: [T("Read: existing buildings and change of occupancy — where legacy conditions meet current requirements")],
      },
      {
        k: "cfi1-w9t3",
        parts: [T("Drill classification and requirement-matching until it is reflexive: ten spaces, requirements named, no book")],
      },
      {
        k: "cfi1-w9t4",
        parts: [T("Flashcards + sample pack — close the loop on Week 1's error log")],
      },
    ],
  },
  {
    n: 10,
    title: "Week 10 — Field Inspection craft (the 13 Field activities)",
    tasks: [
      {
        k: "cfi1-w10t0",
        parts: [T("Map the 13 Field practicum activities one by one against inspections you have actually performed")],
      },
      {
        k: "cfi1-w10t1",
        parts: [T("Read: pre-inspection research, arrival, and conduct — the first five minutes set the inspection")],
      },
      {
        k: "cfi1-w10t2",
        parts: [T("Read: follow-up and re-inspection — closing the loop, documenting correction, escalating what stays open")],
      },
      {
        k: "cfi1-w10t3",
        parts: [T("Mock field day: self-assess one full inspection against the practicum list and note every gap by name")],
      },
    ],
  },
  {
    n: 11,
    title: "Week 11 — Practicum assembly + timed execution",
    tasks: [
      {
        k: "cfi1-w11t0",
        parts: [T("Assemble the practicum portfolio: all 17 activities (4 Administration / 13 Field), evidence named for each, gaps listed plainly")],
      },
      {
        k: "cfi1-w11t1",
        parts: [T("Close the practicum gaps with targeted reps — one named gap per session, logged as you close it")],
      },
      {
        k: "cfi1-w11t2",
        parts: [
          T(
            "Self-timed full-length rep: 100 questions, 4 hours, open book, no pausing — legacy pacing is 2.4 minutes a question; build the rep from your practice runs",
          ),
        ],
      },
      {
        k: "cfi1-w11t3",
        parts: [T("Error-log review: every miss gets a code-book lookup; log the citation, not just the answer")],
      },
      {
        k: "cfi1-w11t4",
        parts: [T("Re-drill your weakest domain with its flashcards and a fresh sample run")],
      },
    ],
  },
  {
    n: 12,
    title: "Week 12 — Pass week",
    tasks: [
      {
        k: "cfi1-w12t0",
        parts: [T("Second self-timed rep — target: finish inside 4 hours with time to spare, error log shrinking")],
      },
      {
        k: "cfi1-w12t1",
        parts: [T("Light review only: error log + Still-learning pile + practicum portfolio check, nothing new")],
      },
      {
        k: "cfi1-w12t2",
        parts: [T("Work your exam-day checklist the night before — books tabbed, window and appointment confirmed")],
      },
      {
        k: "cfi1-w12t3",
        parts: [T("Sit the legacy CFI-I exam. You have done the reps — in the field and on paper; trust both")],
      },
    ],
  },
];

/** The staged draft registry — the only lookup the route gate uses. */
export const STUDY_PLAN_DRAFTS: Record<StudyPlanDraftSlug, DraftStudyPlan> = {
  fi1: buildDraftPlan(STUDY_PLAN_FI1_META, STUDY_PLAN_FI1_WEEKS),
  cfi: buildDraftPlan(STUDY_PLAN_CFI1_META, STUDY_PLAN_CFI1_WEEKS),
};
