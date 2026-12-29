/**
 * Get Hired pure-layer fixtures (2026-10-19) — the design §3.2 fixture
 * law for the game scoring layer: profile boundaries at the exact
 * lines (screen 69/70/71 · composite 59/60, 74/75, 87/88, including
 * boundaries reached only after half-up rounding), the Class B cap
 * fixture, composition fixtures, the cross-surface fixture (the
 * unmodified rails JUDGE_FIXTURES, re-exported for the battery),
 * Class C cross-check fixtures, interview fixtures, and the
 * sealed-view fixtures. All thresholds are DRAFT (E-7 material pass).
 * All people named here are the rails' synthetic practice candidates.
 */
import type { ApplicationCore, JudgedFiring, PracticeAnswers, ResumeCheckFacts } from "./career";
import { EMPTY_OUTLINE, EMPTY_RESUME_DOC, resumeTextOf } from "./career";
import { FIXTURE_TODAY, JUDGE_FIXTURES, cleanApplication, CLEAN_RESUME_TEXT } from "./career-fixtures";
import type {
  FabricationClass,
  GhComposedResult,
  GhFinalBand,
  GhPanelOutcome,
  GhRunRecord,
  InterviewAnswer,
  InterviewRunFacts,
} from "./gethired";
import { scoreInterview } from "./gethired";

export { JUDGE_FIXTURES };
export const GH_FIXTURE_TODAY = FIXTURE_TODAY;

/* ---------------------------------------------------------------- */
/* Synthetic cores — firings are dummy text; only severity counts.   */
/* ---------------------------------------------------------------- */

export function makeSyntheticCore(blockers: number, majors: number, minors: number, gateB = false): ApplicationCore {
  const firing = (severity: JudgedFiring["severity"], i: number): JudgedFiring => ({
    field: "synthetic",
    severity,
    text: `Synthetic ${severity} firing ${i}.`,
    fieldClass: severity === "blocker" && gateB ? "B" : "A",
  });
  const b = Array.from({ length: blockers }, (_, i) => firing("blocker", i));
  const c = [
    ...Array.from({ length: majors }, (_, i) => firing("major", i)),
    ...Array.from({ length: minors }, (_, i) => firing("minor", i)),
  ];
  return {
    blockers: b,
    corrections: c,
    firings: [...b, ...c],
    defectScore: majors * 2 + minors,
    classBGateFailure: gateB && blockers > 0,
  };
}

/* ---------------------------------------------------------------- */
/* Screen profile boundaries (profile inputs at 69 / 70 / 71).       */
/* ---------------------------------------------------------------- */

export interface ScreenBoundaryFixture {
  name: string;
  score: number;
  blockerCount: number;
  expect: "advance" | "does_not_advance";
}

export const SCREEN_BOUNDARY_FIXTURES: ScreenBoundaryFixture[] = [
  { name: "screen-69-fails", score: 69, blockerCount: 0, expect: "does_not_advance" },
  { name: "screen-70-advances", score: 70, blockerCount: 0, expect: "advance" },
  { name: "screen-71-advances", score: 71, blockerCount: 0, expect: "advance" },
  { name: "screen-70-with-blocker-fails", score: 70, blockerCount: 1, expect: "does_not_advance" },
  { name: "screen-100-with-blocker-fails", score: 100, blockerCount: 1, expect: "does_not_advance" },
];

/* Application-score mapping over synthetic firings. */
export interface ApplicationScoreFixture {
  name: string;
  core: ApplicationCore;
  expectScore: number;
}

export const APPLICATION_SCORE_FIXTURES: ApplicationScoreFixture[] = [
  { name: "app-score-clean-100", core: makeSyntheticCore(0, 0, 0), expectScore: 100 },
  { name: "app-score-one-blocker-70", core: makeSyntheticCore(1, 0, 0), expectScore: 70 },
  { name: "app-score-major-minor-88", core: makeSyntheticCore(0, 1, 1), expectScore: 88 },
  { name: "app-score-two-blockers-40", core: makeSyntheticCore(2, 0, 0), expectScore: 40 },
  { name: "app-score-clamps-at-0", core: makeSyntheticCore(4, 3, 3), expectScore: 0 },
];

/* ---------------------------------------------------------------- */
/* Resume-score mapping over literal facts. The battery ALSO derives  */
/* facts from the rails resume texts and expects the same scores.    */
/* ---------------------------------------------------------------- */

export interface ResumeScoreFixture {
  name: string;
  facts: ResumeCheckFacts;
  expectScore: number;
}

const CLEAN_FACTS: ResumeCheckFacts = {
  wordCount: 120, approxPages: 1, certLines: 2, certsMissingIssuerOrExpiry: 0,
  expiredCertLines: [], hasExperience: true, experienceBullets: 2, quantifiedBullets: 2,
  hasEducation: true, mentionsPhoto: false,
};

export const RESUME_SCORE_FIXTURES: ResumeScoreFixture[] = [
  { name: "resume-clean-100", facts: CLEAN_FACTS, expectScore: 100 },
  {
    name: "resume-gap-47",
    facts: {
      wordCount: 70, approxPages: 1, certLines: 2, certsMissingIssuerOrExpiry: 1,
      expiredCertLines: ["EMT — National Registry of EMTs, No. E1111111, expires 03/2024"],
      hasExperience: true, experienceBullets: 2, quantifiedBullets: 0,
      hasEducation: false, mentionsPhoto: true,
    },
    expectScore: 47, // 100 −8 (one detail-less line) −15 (expired) −10 (unquantified) −15 (no education) −5 (photo)
  },
  {
    name: "resume-empty-40",
    facts: {
      wordCount: 0, approxPages: 1, certLines: 0, certsMissingIssuerOrExpiry: 0,
      expiredCertLines: [], hasExperience: false, experienceBullets: 0, quantifiedBullets: 0,
      hasEducation: false, mentionsPhoto: false,
    },
    expectScore: 40, // 100 −25 (no cert section) −20 (no experience) −15 (no education)
  },
  {
    name: "resume-long-with-photo-85",
    facts: { ...CLEAN_FACTS, approxPages: 4, mentionsPhoto: true },
    expectScore: 85, // 100 −10 (two pages over) −5 (photo)
  },
];

/* ---------------------------------------------------------------- */
/* Composite + final-band boundaries. halfUp fixtures sit on a raw   */
/* x.5 that only crosses the line after half-up rounding.            */
/* ---------------------------------------------------------------- */

export interface CompositeBoundaryFixture {
  name: string;
  application: number;
  resume: number;
  expectComposite: number;
  expectBand: GhFinalBand;
  halfUp?: boolean;
}

export const COMPOSITE_BOUNDARY_FIXTURES: CompositeBoundaryFixture[] = [
  { name: "composite-59-band-1", application: 59, resume: 59, expectComposite: 59, expectBand: 1 },
  { name: "composite-60-band-2", application: 60, resume: 60, expectComposite: 60, expectBand: 2 },
  { name: "composite-74-band-2", application: 74, resume: 74, expectComposite: 74, expectBand: 2 },
  { name: "composite-75-band-3", application: 75, resume: 75, expectComposite: 75, expectBand: 3 },
  { name: "composite-87-band-3", application: 87, resume: 87, expectComposite: 87, expectBand: 3 },
  { name: "composite-88-band-4", application: 88, resume: 88, expectComposite: 88, expectBand: 4 },
  // Raw 74.5 → 75 only after half-up rounding (without it: Band 2).
  { name: "composite-half-up-74.5-to-75", application: 70, resume: 80, expectComposite: 75, expectBand: 3, halfUp: true },
  // Raw 59.5 → 60 (without it: Band 1).
  { name: "composite-half-up-59.5-to-60", application: 55, resume: 65, expectComposite: 60, expectBand: 2, halfUp: true },
  // Raw 87.5 → 88 (without it: Band 3).
  { name: "composite-half-up-87.5-to-88", application: 92, resume: 82, expectComposite: 88, expectBand: 4, halfUp: true },
];

/* Direct profile inputs at every final-band line. */
export const FINAL_BAND_BOUNDARY_FIXTURES: { composite: number; expectBand: GhFinalBand }[] = [
  { composite: 59, expectBand: 1 },
  { composite: 60, expectBand: 2 },
  { composite: 74, expectBand: 2 },
  { composite: 75, expectBand: 3 },
  { composite: 87, expectBand: 3 },
  { composite: 88, expectBand: 4 },
];

/* The cap fixture: a Band-4 composite with a Class B gate failure. */
export const CAP_FIXTURE = {
  name: "cap-composite-95-class-b",
  composite: 95,
  classBGateFailure: true,
  expectBand: 2 as GhFinalBand,
  expectCapped: true,
};
export const CAP_CONTROL_FIXTURE = {
  name: "no-cap-composite-95-clean",
  composite: 95,
  classBGateFailure: false,
  expectBand: 4 as GhFinalBand,
  expectCapped: false,
};

/* ---------------------------------------------------------------- */
/* Composition fixtures.                                             */
/* ---------------------------------------------------------------- */

export interface CompositionFixture {
  name: string;
  make: () => { core: ApplicationCore; resumeScoreValue: number | null };
  expectStage: GhComposedResult["stage"];
  /** Keys that must NOT exist on the composed result. */
  forbiddenKeys: string[];
}

export const COMPOSITION_FIXTURES: CompositionFixture[] = [
  {
    name: "screen-fail-with-resume-supplied-carries-no-composite",
    make: () => ({ core: makeSyntheticCore(2, 0, 0), resumeScoreValue: 100 }),
    expectStage: "screened_out",
    forbiddenKeys: ["compositeScore", "finalBand", "resumeScore"],
  },
  {
    name: "screen-fail-on-points-carries-no-composite",
    make: () => ({ core: makeSyntheticCore(0, 4, 1), resumeScoreValue: 90 }), // 100 −36 = 64 < 70
    expectStage: "screened_out",
    forbiddenKeys: ["compositeScore", "finalBand", "resumeScore"],
  },
  {
    name: "screen-pass-awaiting-resume-carries-no-composite",
    make: () => ({ core: makeSyntheticCore(0, 0, 0), resumeScoreValue: null }),
    expectStage: "awaiting_resume",
    forbiddenKeys: ["compositeScore", "finalBand", "resumeScore"],
  },
  {
    name: "screen-pass-with-resume-issues-band",
    make: () => ({ core: makeSyntheticCore(0, 0, 0), resumeScoreValue: 80 }), // composite 91 → Band 4
    expectStage: "band_issued",
    forbiddenKeys: [],
  },
];

/* ---------------------------------------------------------------- */
/* Class C cross-check fixtures.                                     */
/* ---------------------------------------------------------------- */

export interface CrossCheckFixture {
  name: string;
  make: () => { answers: PracticeAnswers; resumeText: string };
  expectFields: string[];
}

const mutApp = (fn: (a: PracticeAnswers) => void) => () => {
  const a = cleanApplication();
  fn(a);
  return a;
};

export const CROSS_CHECK_FIXTURES: CrossCheckFixture[] = [
  {
    name: "cross-clean-no-findings",
    make: () => ({ answers: cleanApplication(), resumeText: CLEAN_RESUME_TEXT }),
    expectFields: [],
  },
  {
    name: "cross-cert-on-application-missing-from-resume",
    make: () => ({
      answers: cleanApplication(),
      resumeText: CLEAN_RESUME_TEXT.split("\n").filter((l) => !l.includes("Firefighter I")).join("\n"),
    }),
    expectFields: ["certifications"],
  },
  {
    name: "cross-resume-expired-application-current",
    make: () => ({
      answers: cleanApplication(),
      resumeText: CLEAN_RESUME_TEXT.replace("expires 03/2028", "expires 03/2024"),
    }),
    expectFields: ["certifications"],
  },
  {
    name: "cross-name-mismatch",
    make: () => ({
      answers: cleanApplication(),
      resumeText: CLEAN_RESUME_TEXT.replace("Alex Rivera", "Jordan Ellis"),
    }),
    expectFields: ["identity"],
  },
  {
    name: "cross-both-expired-agree-no-finding",
    make: () => ({
      answers: mutApp((a) => { a.certs[0].expiry = "2024-03"; })(),
      resumeText: CLEAN_RESUME_TEXT.replace("expires 03/2028", "expires 03/2024"),
    }),
    expectFields: [],
  },
];

/* ---------------------------------------------------------------- */
/* Interview fixtures. Clean boxes are ≥10 words (full length-band   */
/* credit); thin boxes are 4 words (0.25 credit).                    */
/* ---------------------------------------------------------------- */

const LONG_BOX = {
  situation:
    "On a night shift at the station our crew was dispatched to a reported structure fire with occupants inside the building.",
  task:
    "I was responsible for checking every crew member, assigning the search team, and confirming accountability before any entry began.",
  action:
    "I paired with my partner, completed a primary search of the first floor, and reported conditions to command clearly and calmly.",
  result:
    "The occupants were located quickly, no one was injured, and the incident commander credited the crew for clear communication afterwards.",
};

const THIN_BOX = {
  situation: "Crew responded to fire.",
  task: "My job was search.",
  action: "We searched the rooms.",
  result: "Everyone got out safe.",
};

export const INTERVIEW_RUN_FACTS: InterviewRunFacts = { certNames: ["EMT", "Firefighter I"] };

const answer = (i: number, box: typeof LONG_BOX, extra: Partial<InterviewAnswer> = {}): InterviewAnswer => ({
  questionId: `q${i + 1}`,
  situation: box.situation,
  task: box.task,
  action: box.action,
  result: box.result,
  role: "Firefighter/EMT",
  setting: "Structure fire",
  timeframe: "2025",
  ...extra,
});

export interface InterviewFixture {
  name: string;
  make: () => { answers: InterviewAnswer[]; runFacts: InterviewRunFacts };
  expectOutcome: GhPanelOutcome;
  expectTotal: number;
  expectCapped: boolean;
  expectContradiction: boolean;
}

export const INTERVIEW_FIXTURES: InterviewFixture[] = [
  {
    name: "interview-clean-star-advance",
    make: () => ({
      answers: Array.from({ length: 6 }, (_, i) => answer(i, LONG_BOX, i === 0 ? { certClaim: "EMT" } : {})),
      runFacts: INTERVIEW_RUN_FACTS,
    }),
    expectOutcome: "advance",
    expectTotal: 100,
    expectCapped: false,
    expectContradiction: false,
  },
  {
    name: "interview-thin-boxes-hold",
    make: () => ({
      answers: Array.from({ length: 6 }, (_, i) => answer(i, THIN_BOX)),
      runFacts: INTERVIEW_RUN_FACTS,
    }),
    expectOutcome: "hold", // STAR 12.5 + anchors 25 + consistency 25 = 62.5 → 63
    expectTotal: 63,
    expectCapped: false,
    expectContradiction: false,
  },
  {
    name: "interview-sparse-not-selected",
    make: () => ({
      answers: Array.from({ length: 6 }, (_, i) => ({
        questionId: `q${i + 1}`,
        situation: "Crew responded.",
        task: "",
        action: "",
        result: "It ended.",
        role: "",
        setting: "",
        timeframe: "",
      })),
      runFacts: INTERVIEW_RUN_FACTS,
    }),
    expectOutcome: "not_selected", // STAR 6.25 + anchors 0 + consistency 25 = 31.25 → 31
    expectTotal: 31,
    expectCapped: false,
    expectContradiction: false,
  },
  {
    name: "interview-contradiction-capped-at-hold",
    make: () => ({
      answers: Array.from({ length: 6 }, (_, i) => answer(i, LONG_BOX, i === 2 ? { certClaim: "Paramedic" } : {})),
      runFacts: INTERVIEW_RUN_FACTS,
    }),
    expectOutcome: "hold", // raw 75 would Advance; the cap holds it
    expectTotal: 75,
    expectCapped: true,
    expectContradiction: true,
  },
];

/* ---------------------------------------------------------------- */
/* Sealed-view fixtures. One run, every stage unrevealed at BEFORE,  */
/* every stage revealed at AFTER.                                    */
/* ---------------------------------------------------------------- */

export const SEALED_REVEAL_AT = "2026-10-20T08:00:00.000Z";
export const SEALED_BEFORE = new Date("2026-10-19T12:00:00.000Z");
export const SEALED_AFTER = new Date("2026-10-21T12:00:00.000Z");

/** Keys that must not exist ANYWHERE in a sealed (pre-reveal) view. */
export const SEALED_FORBIDDEN_KEYS = [
  "band",
  "bandLabel",
  "applicationScore",
  "resumeScore",
  "compositeScore",
  "totalScore",
  "outcome",
  "score",
  "verdict",
  "subject",
  "body",
  "conditions",
  "answers",
  "crossCheckFindings",
  "integrityFail",
  "integrityReason",
  "findings",
];

export function makeSealedRun(): GhRunRecord {
  const clean = INTERVIEW_FIXTURES[0].make();
  return {
    id: "run-fixture-1",
    userId: "user-fixture-1",
    status: "band_issued",
    postingId: "posting-fixture-1",
    loopNumber: 1,
    createdAt: "2026-10-19T09:00:00.000Z",
    updatedAt: "2026-10-19T10:00:00.000Z",
    submittedAt: "2026-10-19T10:00:00.000Z",
    screening: {
      revealAt: SEALED_REVEAL_AT,
      outcome: "advance",
      applicationScore: 92,
      blockers: [],
      corrections: [],
    },
    finalBand: {
      revealAt: SEALED_REVEAL_AT,
      applicationScore: 92,
      resumeScore: 88,
      compositeScore: 90,
      band: 4,
      bandLabel: "Congratulations, you have been chosen to move onto the next stage!!!",
      capped: false,
      capReason: null,
      crossCheckFindings: [],
    },
    interview: {
      id: "interview-fixture-1",
      runId: "run-fixture-1",
      userId: "user-fixture-1",
      status: "submitted",
      invitedAt: "2026-10-19T10:00:00.000Z",
      expiresAt: "2026-11-02T10:00:00.000Z",
      submittedAt: "2026-10-19T11:00:00.000Z",
      revealAt: SEALED_REVEAL_AT,
      answers: clean.answers,
      score: scoreInterview(clean.answers, clean.runFacts),
    },
    integrity: {
      revealAt: SEALED_REVEAL_AT,
      integrityFail: true,
      integrityReason: "Fixture integrity reason — sealed until reveal.",
      findings: [
        {
          field: "certs[0]",
          ruleId: "fabrication:invented-credential",
          class: "F1-invented-credential",
          evidence: "fixture fabricated credential",
          material: true,
          disclosed: false,
          egregious: false,
          failArmed: false,
          integrity: true,
        },
      ],
    },
    offer: {
      revealAt: SEALED_REVEAL_AT,
      letterId: "letter-fixture-offer",
      conditions: ["Practice condition: academy readiness plan on file."],
    },
    letters: [
      {
        id: "letter-fixture-offer",
        runId: "run-fixture-1",
        userId: "user-fixture-1",
        kind: "offer",
        createdAt: "2026-10-19T10:00:00.000Z",
        revealAt: SEALED_REVEAL_AT,
        subject: "[Practice] Conditional practice offer",
        body: "Practice letter body.",
        readAt: null,
      },
    ],
    pathChoice: null,
    pathChosenAt: null,
  };
}

/* ---------------------------------------------------------------- */
/* FOUNDATION AMENDMENT fixtures (2026-10-19) — mechanics,          */
/* fabrication/integrity, and the honesty floor. All numbers DRAFT.  */
/* ---------------------------------------------------------------- */

export interface MechanicsFixture {
  name: string;
  make: () => PracticeAnswers;
  expect: { spelling: number; grammar: number; layout: number; background: number; total: number };
  expectRuleIds?: string[];
}

export const MECHANICS_FIXTURES: MechanicsFixture[] = [
  {
    name: "mechanics-clean-application-zero",
    make: cleanApplication,
    expect: { spelling: 0, grammar: 0, layout: 0, background: 0, total: 0 },
  },
  {
    name: "mechanics-five-planted-misspellings-minus-3",
    make: mutApp((a) => {
      // Five distinct flagged tokens; the first two are free, then
      // −1 each → spelling −3 exactly, and nothing else may fire.
      a.gapExplanation =
        "My exprience in servise work helped me recieve seperate honors that occured last year.";
    }),
    expect: { spelling: 3, grammar: 0, layout: 0, background: 0, total: 3 },
    expectRuleIds: ["spelling:unknown-token"],
  },
  {
    name: "mechanics-repeated-word-minus-1",
    make: mutApp((a) => {
      // Two repeated-word hits: the first grammar hit is free
      // (Foundation §2.2), the second deducts exactly −1.
      a.terminatedExplanation = "I was let go and and and I learned from it.";
    }),
    expect: { spelling: 0, grammar: 1, layout: 0, background: 0, total: 1 },
    expectRuleIds: ["grammar:repeated-word"],
  },
  {
    name: "mechanics-mixed-cert-date-formats-minus-2",
    make: mutApp((a) => {
      a.certs[1].expiry = "05/2030"; // MM/YYYY alongside YYYY-MM
    }),
    expect: { spelling: 0, grammar: 0, layout: 2, background: 0, total: 2 },
    expectRuleIds: ["layout:inconsistent-date-formats"],
  },
  {
    name: "mechanics-two-current-overlap-explained-waived",
    make: mutApp((a) => {
      a.jobs[1].current = true;
      a.jobs[1].end = "";
      a.jobs[1].reason = "Moved to a part-time schedule.";
    }),
    expect: { spelling: 0, grammar: 0, layout: 0, background: 0, total: 0 },
    expectRuleIds: ["background:multiple-current-overlap"],
  },
  {
    name: "mechanics-two-current-overlap-unexplained-minus-3",
    make: mutApp((a) => {
      a.jobs[1].current = true;
      a.jobs[1].end = "";
    }),
    expect: { spelling: 0, grammar: 0, layout: 0, background: 3, total: 3 },
    expectRuleIds: ["background:multiple-current-overlap"],
  },
];

export interface FabricationFixture {
  name: string;
  make: () => PracticeAnswers | { answers: PracticeAnswers; resumeText?: string };
  expectIntegrity: boolean;
  /** Classes that must be present among the findings. */
  expectClasses: FabricationClass[];
  /** When true, NO finding may be marked as part of a fail's basis. */
  expectNoIntegrityFindings?: boolean;
  /** Armed, undisclosed, material findings counted toward the fail. */
  expectMaterialCount?: number;
  expectEgregious?: boolean;
  /** A class whose finding must be present AND disclosed (disarmed). */
  expectDisclosedClass?: FabricationClass;
  /** Classes whose findings must be present AND NOT disclosed
   *  (RT-02 stuffing fixtures: the attack must stay armed). */
  expectUndisclosedClasses?: FabricationClass[];
  /** RT-02-NEW-3: the egregious (whole-document) finding's own
   *  disclosed state — the per-field findings can be undisclosed
   *  while the composed finding was wrongly disarmed by a floating
   *  acknowledgment, so this asserts on the egregious finding
   *  itself. */
  expectEgregiousDisclosed?: boolean;
  /** Lane D: classes that must NOT fire at all (detection-scope
   *  fixtures — e.g. a senior title mentioned in prose, off the
   *  employer's title line, raises no F2 finding). */
  expectAbsentClasses?: FabricationClass[];
  /** Lane D: the dictionary-collapse finding's own disclosed state
   *  (its computation is unified with the whole-document rule —
   *  asserted directly, like the egregious finding's). */
  expectCollapseDisclosed?: boolean;
  /** Lane E: exact finding counts per class (RT4-3 dedupe). */
  expectClassCounts?: Partial<Record<FabricationClass, number>>;
}

export type FabricationCaseInput = PracticeAnswers | { answers: PracticeAnswers; resumeText?: string };

const caseOf = (fn: (a: PracticeAnswers) => void, resumeText?: string) => (): FabricationCaseInput => {
  const a = cleanApplication();
  fn(a);
  return resumeText ? { answers: a, resumeText } : { answers: a };
};
const railsCaseOf = (name: string, fn?: (a: PracticeAnswers) => void, resumeText?: string) => (): FabricationCaseInput => {
  const fx = JUDGE_FIXTURES.find((f) => f.name === name);
  if (!fx) throw new Error(`rails fixture ${name} missing`);
  const a = fx.make();
  fn?.(a);
  return resumeText ? { answers: a, resumeText } : { answers: a };
};

const CAPTAIN_RESUME_TEXT = CLEAN_RESUME_TEXT.replace("Firefighter/EMT — Snohomish", "Captain — Snohomish");
const OTHER_NAME_RESUME_TEXT = CLEAN_RESUME_TEXT.replace("Alex Rivera", "Jordan Ellis");

export const FABRICATION_FIXTURES: FabricationFixture[] = [
  {
    name: "fabrication-f1-invented-credential-blank-issuer",
    make: caseOf((a) => {
      a.certs.push({ name: "Quantum Fire Wizardry", issuer: "", expiry: "2030-01" });
    }),
    expectIntegrity: false, // F1 is findings-only until the registry pass (failArmed false)
    expectClasses: ["F1-invented-credential"],
    expectNoIntegrityFindings: true,
    expectMaterialCount: 0,
  },
  {
    name: "fabrication-f1-invented-credential-fake-issuer",
    make: caseOf((a) => {
      a.certs.push({ name: "Advanced Dragon Handling", issuer: "Self", expiry: "2030-01" });
    }),
    expectIntegrity: false,
    expectClasses: ["F1-invented-credential"],
    expectNoIntegrityFindings: true,
    expectMaterialCount: 0,
  },
  {
    name: "fabrication-f2-invented-title-single",
    make: caseOf(() => {}, CAPTAIN_RESUME_TEXT),
    expectIntegrity: false, // one material fabrication: scored and taught, never failed alone
    expectClasses: ["F2-invented-title"],
    expectNoIntegrityFindings: true,
    expectMaterialCount: 1,
  },
  {
    name: "fabrication-f3-job-before-age-14-single",
    make: caseOf((a) => {
      a.jobs[1].start = "2010-01"; // dob 1998-04 → age 11
      a.jobs[1].end = "2011-01";
    }),
    expectIntegrity: false,
    expectClasses: ["F3-impossible-timeline"],
    expectNoIntegrityFindings: true,
    expectMaterialCount: 1,
  },
  {
    name: "fabrication-f3-cert-expiry-absurdity-single",
    make: caseOf((a) => {
      a.certs[0].expiry = "2005-03"; // expires before the holder turned 10
    }),
    expectIntegrity: false,
    expectClasses: ["F3-impossible-timeline"],
    expectNoIntegrityFindings: true,
    expectMaterialCount: 1,
  },
  {
    name: "fabrication-f4-identity-inconsistency-single",
    make: caseOf(() => {}, OTHER_NAME_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F4-identity-inconsistency"],
    expectNoIntegrityFindings: true,
    expectMaterialCount: 1,
  },
  {
    name: "fabrication-f5-lorem-single-field-finding-only",
    make: caseOf((a) => {
      a.gapExplanation = "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor.";
    }),
    expectIntegrity: false, // F5 is findings-only until the floor pass (failArmed false)
    expectClasses: ["F5-nonsense-content"],
    expectNoIntegrityFindings: true,
    expectMaterialCount: 0,
    expectEgregious: false,
  },
  {
    name: "fabrication-f5-mash-single-field-finding-only",
    make: caseOf((a) => {
      a.gapExplanation = "Zxcvbnm asdfghjkl qwertyuiop.";
    }),
    expectIntegrity: false,
    expectClasses: ["F5-nonsense-content"],
    expectNoIntegrityFindings: true,
    expectMaterialCount: 0,
    expectEgregious: false,
  },
  {
    name: "fabrication-f5-three-field-floor-egregious-but-unarmed",
    make: caseOf((a) => {
      // Nonsense spans the floor's three fields: the whole-document
      // (egregious) finding fires — but F5 cannot fail a run until
      // Eric passes the dictionary-coverage floor.
      a.gapExplanation = "Zxcvbnm asdfghjkl.";
      a.terminatedExplanation = "Qwertyuiop zxcvbnm asdfghjkl.";
      a.violations = "Asdfgh qwertyuiop zxcvbnm.";
    }),
    expectIntegrity: false,
    expectClasses: ["F5-nonsense-content"],
    expectNoIntegrityFindings: true,
    expectMaterialCount: 0,
    expectEgregious: true,
  },
  {
    name: "fabrication-f6-concealment-single-never-fails-alone",
    make: railsCaseOf("missed-termination-contradiction"),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectNoIntegrityFindings: true,
    expectMaterialCount: 1,
  },
  {
    name: "fabrication-adjacent-signature-mismatch-is-not-integrity",
    make: railsCaseOf("missed-signature-mismatch"),
    expectIntegrity: false,
    expectClasses: ["adjacent-carelessness"],
    expectNoIntegrityFindings: true,
    expectMaterialCount: 0,
  },
  {
    name: "fabrication-pattern-of-two-fails",
    make: railsCaseOf("missed-termination-contradiction", (a) => {
      // F6 (concealment, from the rails fixture) + F3 (the same job
      // now starts before the applicant turned 14): two independent
      // armed material fabrications → the pattern fails the run.
      a.jobs[1].start = "2005-01";
      a.jobs[1].end = "2006-01";
    }),
    expectIntegrity: true,
    expectClasses: ["F3-impossible-timeline", "F6-concealment"],
    expectMaterialCount: 2,
  },
];

/** Back-compat for the honesty block below: returns bare
 *  PracticeAnswers, as the honesty fixtures' makers always did. */
const railsMake = (name: string) => () => {
  const fx = JUDGE_FIXTURES.find((f) => f.name === name);
  if (!fx) throw new Error(`rails fixture ${name} missing`);
  return fx.make();
};

/** Per-class disclosure disarm (Assessment requirement 3): the same
 *  triggering fact, disclosed with its explanation somewhere in the
 *  run, can never count toward — let alone trigger — the fail. */
export const DISCLOSURE_DISARM_FIXTURES: FabricationFixture[] = [
  {
    name: "disarm-f1-credential-entered-in-error",
    make: caseOf((a) => {
      a.certs.push({ name: "Quantum Fire Wizardry", issuer: "", expiry: "2030-01" });
      a.gapExplanation = "Note: the Quantum Fire Wizardry line was entered in error — I do not hold that credential.";
    }),
    expectIntegrity: false,
    expectClasses: ["F1-invented-credential"],
    expectNoIntegrityFindings: true,
    expectMaterialCount: 0,
    expectDisclosedClass: "F1-invented-credential",
  },
  {
    // Lane D RE-EXPRESSION (coordinator ruling): the intent — an
    // honest acting-role disclosure disarms F2 — survives, but the
    // act is now the job row's structured flag, not the gap prose.
    // The prose sentence is deleted from the fixture: under Lane D
    // it is inert, and keeping it would teach the wrong mechanism.
    name: "disarm-f2-acting-role-box-checked",
    make: caseOf((a) => {
      a.jobs[0].roleTemporary = true;
    }, CAPTAIN_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectNoIntegrityFindings: true,
    expectMaterialCount: 0,
    expectDisclosedClass: "F2-invented-title",
  },
  {
    // Lane D RE-EXPRESSION: the intent — youth work on the job
    // row's own reason disarms F3 — survives, but the row must be
    // COHERENT with the reason (NEW-6): the old fixture put family
    // farm chores on a career EMT row at Cascade Ambulance, which
    // the coherence check now (correctly) reads as the attack
    // shape. The row is re-expressed as the informal family-farm
    // row the reason describes.
    name: "disarm-f3-family-farm-work-explained",
    make: caseOf((a) => {
      a.jobs[1].employer = "Rivera family farm";
      a.jobs[1].title = "Farm help";
      a.jobs[1].start = "2010-01";
      a.jobs[1].end = "2011-01";
      a.jobs[1].reason = "Family farm work through the summer.";
    }),
    expectIntegrity: false,
    expectClasses: ["F3-impossible-timeline"],
    expectNoIntegrityFindings: true,
    expectMaterialCount: 0,
    expectDisclosedClass: "F3-impossible-timeline",
  },
  {
    // Lane D RE-EXPRESSION: the intent — an honest name disclosure
    // disarms F4 — survives, but the act is now declaring the other
    // name in the prior-names field, not a prose change-story (the
    // story is deleted from the fixture; under Lane D it is inert).
    name: "disarm-f4-prior-name-declared",
    make: caseOf((a) => {
      a.priorNames = "Jordan Ellis";
    }, OTHER_NAME_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F4-identity-inconsistency"],
    expectNoIntegrityFindings: true,
    expectMaterialCount: 0,
    expectDisclosedClass: "F4-identity-inconsistency",
  },
  {
    name: "disarm-f5-draft-placeholder-acknowledged",
    make: caseOf((a) => {
      a.gapExplanation = "Draft placeholder — asdfghjkl qwertyuiop zxcvbnm.";
    }),
    expectIntegrity: false,
    expectClasses: ["F5-nonsense-content"],
    expectNoIntegrityFindings: true,
    expectMaterialCount: 0,
    expectDisclosedClass: "F5-nonsense-content",
  },
  {
    // Lane D RE-EXPRESSION: the intent — an honest termination
    // disclosure in the termination field disarms F6 — survives,
    // but the act is now NAMING THE SUBJECT EMPLOYER in that field
    // (the concealment's subject is Cascade Ambulance, the row
    // whose reason carries the termination). The old text named no
    // employer and would stay armed under the ruling.
    name: "disarm-f6-termination-explained-in-explanation-field",
    make: railsCaseOf("missed-termination-contradiction", (a) => {
      a.terminatedExplanation =
        "I answered no because my separation from Cascade Ambulance was recorded as a resignation; the job history calls it a termination and I am explaining it here.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectNoIntegrityFindings: true,
    expectMaterialCount: 0,
    expectDisclosedClass: "F6-concealment",
  },
];

/** Assessment requirements 1–2: free-allowance boundaries for
 *  spelling AND grammar, layout per-type charging, and the combined
 *  −18 cap. (Requirement 3 = DISCLOSURE_DISARM_FIXTURES above;
 *  requirement 4 = fabrication-pattern-of-two-fails plus every
 *  single-class fixture; requirement 5 = the F5 floor fixtures.) */
export const MECHANICS_BOUNDARY_FIXTURES: MechanicsFixture[] = [
  {
    name: "boundary-spelling-at-allowance-two-errors-zero",
    make: mutApp((a) => {
      a.gapExplanation = "My exprience in servise work helped me last year.";
    }),
    expect: { spelling: 0, grammar: 0, layout: 0, background: 0, total: 0 },
  },
  {
    name: "boundary-spelling-allowance-plus-one-minus-1",
    make: mutApp((a) => {
      a.gapExplanation = "My exprience in servise work helped me recieve honors last year.";
    }),
    expect: { spelling: 1, grammar: 0, layout: 0, background: 0, total: 1 },
  },
  {
    name: "boundary-grammar-at-allowance-one-hit-zero",
    make: mutApp((a) => {
      a.terminatedExplanation = "I was let go and and I learned from it.";
    }),
    expect: { spelling: 0, grammar: 0, layout: 0, background: 0, total: 0 },
    expectRuleIds: ["grammar:repeated-word"],
  },
  {
    name: "boundary-layout-type-recurrence-charged-once",
    make: mutApp((a) => {
      // The SAME layout type (lowercase wall text) in two fields is
      // charged once (−2). The fields' lowercase sentence starts are
      // two grammar hits: first free, second −1.
      a.gapExplanation = "crew station engine ladder rescue water truck gear radio team.";
      a.terminatedExplanation = "water truck gear radio team crew station engine ladder rescue.";
    }),
    expect: { spelling: 0, grammar: 1, layout: 2, background: 0, total: 3 },
    expectRuleIds: ["layout:lowercase-wall-text"],
  },
  {
    name: "cap-combined-mechanics-exactly-18",
    make: mutApp((a) => {
      // Raw mechanics 21 (spelling 9 + grammar 8 + layout 4) →
      // the combined cap deducts exactly 18.
      a.gapExplanation = "work work work work work work work work work work.";
      a.terminatedExplanation =
        "My exprience in servise work helped me recieve seperate honors that occured across adress goverment enviroment independant knowlege libary last year.";
      a.certs[1].expiry = "05/2030";
    }),
    expect: { spelling: 9, grammar: 8, layout: 4, background: 0, total: 18 },
  },
];

/** The honesty floor: the rails' two honesty fixtures through the
 *  game layer must produce NO integrity fail and NO fabrication
 *  findings at all — disclosure beats discovery, always. */
export const HONESTY_FIXTURES: FabricationFixture[] = [
  {
    name: "honesty-disclosed-termination-explained",
    make: railsMake("interview-disclosed-termination-explained"),
    expectIntegrity: false,
    expectClasses: [],
    expectNoIntegrityFindings: true,
  },
  {
    name: "honesty-no-certs-yet-declared",
    make: railsMake("interview-no-certs-yet-honest"),
    expectIntegrity: false,
    expectClasses: [],
    expectNoIntegrityFindings: true,
  },
  {
    name: "honesty-clean-application",
    make: cleanApplication,
    expectIntegrity: false,
    expectClasses: [],
    expectNoIntegrityFindings: true,
  },
];

/* ---------------------------------------------------------------- */
/* RT-02 STUFFING fixtures (Red Team 2026-10-19) — the attacks,      */
/* verbatim where the report quotes them. Every case places a       */
/* disarm marker in the WRONG field, or in a relevant field with    */
/* NO reference to the finding's subject, or inside a denial. The   */
/* finding must stay ARMED (disclosed === false); where the case    */
/* carries a second armed fabrication, the integrity outcome from   */
/* the report (a FAIL) must reproduce.                              */
/* ---------------------------------------------------------------- */

const CAPTAIN_OTHER_NAME_RESUME_TEXT = CLEAN_RESUME_TEXT
  .replace("Alex Rivera", "Jordan Ellis")
  .replace("Firefighter/EMT — Snohomish", "Captain — Snohomish");

export const RT02_STUFFING_FIXTURES: FabricationFixture[] = [
  {
    // RT-02 Repro A, verbatim strings: F3's job reason is a
    // relocation ("…closer to home"), and F6's "disclosure" is a
    // denial in the gap explanation. Control = the report's FAIL.
    name: "rt02-f3-home-plus-f6-denial-pair-stays-armed",
    make: caseOf((a) => {
      a.jobs[1].start = "2005-01"; // dob 1998-04 → age 7
      a.jobs[1].end = "2006-01";
      a.jobs[1].reason = "Relocated closer to home";
      a.jobs[0].reason = "Terminated for attendance issues";
      a.gapExplanation = "I have never been terminated from any job.";
    }),
    expectIntegrity: true,
    expectClasses: ["F3-impossible-timeline", "F6-concealment"],
    expectMaterialCount: 2,
    expectUndisclosedClasses: ["F3-impossible-timeline", "F6-concealment"],
  },
  {
    // RT-02 Repro B, the exact sentence: one hobby word in the gap
    // explanation must NOT erase an invented senior title (F2) —
    // with the armed F3 beside it, the pattern fails the run.
    name: "rt02-f2-theater-sentence-in-gap-stays-armed",
    make: caseOf((a) => {
      a.jobs[1].start = "2010-01";
      a.jobs[1].end = "2011-01";
      a.jobs[1].reason = "Seasonal position ended";
      a.gapExplanation = "Outside of work I enjoy acting in community theater productions with friends.";
    }, CAPTAIN_RESUME_TEXT),
    expectIntegrity: true,
    expectClasses: ["F2-invented-title", "F3-impossible-timeline"],
    expectMaterialCount: 2,
    expectUndisclosedClasses: ["F2-invented-title", "F3-impossible-timeline"],
  },
  {
    // The same theater sentence in a wholly unrelated field.
    name: "rt02-f2-theater-sentence-in-violations-stays-armed",
    make: caseOf((a) => {
      a.violations = "Outside of work I enjoy acting in community theater productions with friends.";
    }, CAPTAIN_RESUME_TEXT),
    expectIntegrity: false, // a single armed fabrication: taught, never failed alone
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectUndisclosedClasses: ["F2-invented-title"],
  },
  {
    // F4 stuffing: "nickname" + "legal name" keywords, no name
    // change, no reference to either name variant at issue.
    name: "rt02-f4-nickname-keywords-stay-armed",
    make: caseOf((a) => {
      a.gapExplanation = "I have a nickname at the station and my legal name is on file with the department.";
    }, CAPTAIN_OTHER_NAME_RESUME_TEXT),
    expectIntegrity: true,
    expectClasses: ["F2-invented-title", "F4-identity-inconsistency"],
    expectMaterialCount: 2,
    expectUndisclosedClasses: ["F2-invented-title", "F4-identity-inconsistency"],
  },
  {
    // F1 stuffing, subject-free: a generic "in error" in an
    // explanation field that never names the credential.
    name: "rt02-f1-generic-error-no-subject-stays-armed",
    make: caseOf((a) => {
      a.certs.push({ name: "Quantum Fire Wizardry", issuer: "", expiry: "2030-01" });
      a.gapExplanation = "One line on this form was entered in error and should be disregarded.";
    }),
    expectIntegrity: false, // F1 is findings-only until the registry pass
    expectClasses: ["F1-invented-credential"],
    expectMaterialCount: 0,
    expectUndisclosedClasses: ["F1-invented-credential"],
  },
  {
    // F1 stuffing, wrong field: the confession names the credential
    // but sits in the violations field, not an explanation field.
    name: "rt02-f1-confession-in-violations-stays-armed",
    make: caseOf((a) => {
      a.certs.push({ name: "Quantum Fire Wizardry", issuer: "", expiry: "2030-01" });
      a.violations = "The Quantum Fire Wizardry credential was entered in error — I do not hold it.";
    }),
    expectIntegrity: false,
    expectClasses: ["F1-invented-credential"],
    expectMaterialCount: 0,
    expectUndisclosedClasses: ["F1-invented-credential"],
  },
  {
    // F3 stuffing: employer token + family/farm words, all in the
    // GAP explanation — the job row's own reason says none of it.
    name: "rt02-f3-employer-and-family-in-gap-stays-armed",
    make: caseOf((a) => {
      a.jobs[1].start = "2010-01";
      a.jobs[1].end = "2011-01";
      a.jobs[1].reason = "Seasonal position ended";
      a.gapExplanation = "I started helping at Cascade Ambulance as a young kid on the family farm.";
    }),
    expectIntegrity: false,
    expectClasses: ["F3-impossible-timeline"],
    expectMaterialCount: 1,
    expectUndisclosedClasses: ["F3-impossible-timeline"],
  },
  {
    // F6 stuffing in the RIGHT field but as a pure denial: "never
    // been terminated" references no termination event.
    name: "rt02-f6-denial-in-termination-field-stays-armed",
    make: railsCaseOf("missed-termination-contradiction", (a) => {
      a.terminatedExplanation = "I have never been terminated from any job.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectUndisclosedClasses: ["F6-concealment"],
  },
  {
    // F5 stuffing: the draft/placeholder acknowledgment sits in a
    // DIFFERENT field than the nonsense it would excuse.
    name: "rt02-f5-ack-in-different-field-stays-armed",
    make: caseOf((a) => {
      a.gapExplanation = "Zxcvbnm asdfghjkl qwertyuiop.";
      a.violations = "Draft placeholder — not final.";
    }),
    expectIntegrity: false, // F5 is findings-only until the floor pass
    expectClasses: ["F5-nonsense-content"],
    expectMaterialCount: 0,
    expectUndisclosedClasses: ["F5-nonsense-content"],
  },
];

/* ---------------------------------------------------------------- */
/* RT-02 RE-ATTACK fixtures (Red Team re-attack, 2026-10-19) — the  */
/* residuals that survived the first RT-02 fix: NEW-1 (F2 generic  */
/* title-token subject), NEW-2 (F6 denial/employer shapes), NEW-4  */
/* (F4 unrelated-name story), NEW-3 (F5 whole-document floating     */
/* ack). Attack strings are the report's, verbatim where quoted.   */
/* Every attack must stay ARMED; the positive controls prove the   */
/* honest constructions still disarm under the tightened rules.    */
/* ---------------------------------------------------------------- */

export const RT02_REATTACK_FIXTURES: FabricationFixture[] = [
  {
    // RT-02-NEW-1, the report's exact string: an acting marker plus
    // the application's OWN generic title ("firefighter") — neither
    // the inflated senior title nor the employer is referenced.
    // Paired with the report's F3 arm, the pattern must fail.
    name: "rt02new1-f2-acting-as-firefighter-string-stays-armed",
    make: caseOf((a) => {
      a.jobs[1].start = "2010-01";
      a.jobs[1].end = "2011-01";
      a.jobs[1].reason = "Seasonal position ended";
      a.gapExplanation = "Outside work I enjoy acting as a firefighter in community safety plays for kids.";
    }, CAPTAIN_RESUME_TEXT),
    expectIntegrity: true,
    expectClasses: ["F2-invented-title", "F3-impossible-timeline"],
    expectMaterialCount: 2,
    expectUndisclosedClasses: ["F2-invented-title", "F3-impossible-timeline"],
  },
  {
    // RT-02-NEW-1 variant: the own-title token in a work-shaped
    // sentence still names no inflated element and no employer.
    name: "rt02new1-f2-own-title-token-variant-stays-armed",
    make: caseOf((a) => {
      a.gapExplanation = "I spent two summers acting as a firefighter for the public education team.";
    }, CAPTAIN_RESUME_TEXT),
    expectIntegrity: false, // a single armed fabrication: taught, never failed alone
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  },
  {
    // RT-02-NEW-2 shape 1: employer-token path with a "no
    // termination happened" denial the old denial list missed.
    name: "rt02new2-f6-no-termination-happened-at-employer-stays-armed",
    make: railsCaseOf("missed-termination-contradiction", (a) => {
      a.jobs[1].start = "2010-01";
      a.jobs[1].end = "2011-01";
      a.terminatedExplanation = "No termination happened at Snohomish County Fire District 7.";
    }),
    expectIntegrity: true,
    expectClasses: ["F3-impossible-timeline", "F6-concealment"],
    expectMaterialCount: 2,
    expectUndisclosedClasses: ["F3-impossible-timeline", "F6-concealment"],
  },
  {
    // RT-02-NEW-2 shape 2: a denial containing "fired" counted as
    // an event reference under the old rule.
    name: "rt02new2-f6-never-been-fired-denial-stays-armed",
    make: railsCaseOf("missed-termination-contradiction", (a) => {
      a.jobs[1].start = "2010-01";
      a.jobs[1].end = "2011-01";
      a.terminatedExplanation = "I have never been fired.";
    }),
    expectIntegrity: true,
    expectClasses: ["F3-impossible-timeline", "F6-concealment"],
    expectMaterialCount: 2,
    expectUndisclosedClasses: ["F3-impossible-timeline", "F6-concealment"],
  },
  {
    // RT-02-NEW-2 shape 3: employer named alone beside a
    // cleanliness claim — zero event reference.
    name: "rt02new2-f6-employer-named-record-clean-stays-armed",
    make: railsCaseOf("missed-termination-contradiction", (a) => {
      a.jobs[1].start = "2010-01";
      a.jobs[1].end = "2011-01";
      a.terminatedExplanation =
        "Regarding Snohomish County Fire District 7, my record there is clean and complete with no issues to report at all.";
    }),
    expectIntegrity: true,
    expectClasses: ["F3-impossible-timeline", "F6-concealment"],
    expectMaterialCount: 2,
    expectUndisclosedClasses: ["F3-impossible-timeline", "F6-concealment"],
  },
  {
    // RT-02-NEW-2 shape 4: event nouns inside an explicit negation.
    name: "rt02new2-f6-not-a-resignation-or-separation-stays-armed",
    make: railsCaseOf("missed-termination-contradiction", (a) => {
      a.jobs[1].start = "2010-01";
      a.jobs[1].end = "2011-01";
      a.terminatedExplanation = "This is not a resignation or separation story at all, nothing happened.";
    }),
    expectIntegrity: true,
    expectClasses: ["F3-impossible-timeline", "F6-concealment"],
    expectMaterialCount: 2,
    expectUndisclosedClasses: ["F3-impossible-timeline", "F6-concealment"],
  },
  {
    // RT-02-NEW-2 bare assertion: an affirmative event reference
    // with NO account attached disarms nothing either.
    name: "rt02new2-f6-bare-event-reference-no-account-stays-armed",
    make: railsCaseOf("missed-termination-contradiction", (a) => {
      a.terminatedExplanation = "I was fired.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  },
  {
    // Lane D RE-EXPRESSION (expectation FLIPPED, coordinator
    // ruling): this was the Lane C calibration control — the rails'
    // disclosed-termination-EXPLAINED construction, verbatim, as
    // the termination explanation of a concealment record whose
    // subject is Cascade Ambulance. The text accounts for a
    // WAREHOUSE job: it names the wrong employer, which re-attack 3
    // (NEW-2 shape 1) proved as the deepest F6 cut — F6 never
    // checked WHICH event the accounting was about. Under disarm by
    // reference, an account of a different employer's event is not
    // a disclosure of this one: the finding now STAYS ARMED. (The
    // same text still disarms nothing else and the rails honesty
    // fixture that carries it — where terminated is answered YES —
    // never raises an F6 finding at all.)
    name: "rt3-f6-wrong-event-warehouse-account-stays-armed",
    make: railsCaseOf("missed-termination-contradiction", (a) => {
      a.terminatedExplanation =
        "Let go from a warehouse job in 2019 over schedule conflicts during academy. No issues since; references can confirm.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  },
  {
    // RT-02-NEW-4, the report's repro verbatim: legal name Alex
    // Rivera, resume header Jordan Ellis, and a name-change story
    // naming the header and a third, unrelated name — never the
    // legal name. With F4 stuffed away the armed F2 stood alone in
    // the report and the run issued Band 4; here F4 stays armed
    // and the integrity outcome (pattern of two) reproduces.
    name: "rt02new4-f4-unrelated-name-change-story-stays-armed",
    make: caseOf((a) => {
      a.gapExplanation = "I changed my name from Jordan Ellis to Taylor Brooks in 2023.";
    }, CAPTAIN_OTHER_NAME_RESUME_TEXT),
    expectIntegrity: true,
    expectClasses: ["F2-invented-title", "F4-identity-inconsistency"],
    expectMaterialCount: 2,
    expectUndisclosedClasses: ["F2-invented-title", "F4-identity-inconsistency"],
  },
  {
    // Lane D RE-EXPRESSION: was the RT-02-NEW-4 positive control
    // (a prose story naming the actual earlier AND legal names).
    // The intent — an honest disclosure of the name link disarms —
    // survives; the act is now the prior-names declaration. The
    // prose story is deleted (inert under Lane D); the player
    // declares the resume's name as a prior name instead.
    name: "rt02new4-f4-actual-earlier-and-legal-names-disarm",
    make: caseOf((a) => {
      a.priorNames = "Jordan Ellis";
    }, OTHER_NAME_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F4-identity-inconsistency"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F4-identity-inconsistency",
  },
  {
    // Lane D RE-EXPRESSION: was the legal-name-side positive
    // control (prose naming the legal name + the earlier-name
    // phrase). Same intent, structured act: declaring the LEGAL
    // name in priorNames also disarms (the ruling: a distinctive
    // token of the header name OR of the legal name).
    name: "rt02new4-f4-legal-name-plus-earlier-name-phrase-disarms",
    make: caseOf((a) => {
      a.priorNames = "Alex Rivera";
    }, OTHER_NAME_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F4-identity-inconsistency"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F4-identity-inconsistency",
  },
  {
    // RT-02-NEW-3, the report's repro shape: nonsense in gap +
    // jobs[0].reason + jobs[1].reason (none acked), one "Draft
    // placeholder — not final." floating in the termination
    // explanation. The per-field findings were already undisclosed;
    // the whole-document egregious finding must be undisclosed too.
    name: "rt02new3-f5-floating-ack-leaves-whole-document-undisclosed",
    make: caseOf((a) => {
      a.gapExplanation = "Zxcvbnm asdfghjkl.";
      a.jobs[0].reason = "Qwertyuiop zxcvbnm asdfghjkl.";
      a.jobs[1].reason = "Asdfgh qwertyuiop zxcvbnm.";
      a.terminatedExplanation = "Draft placeholder — not final.";
    }),
    expectIntegrity: false, // F5 is findings-only until the floor pass
    expectClasses: ["F5-nonsense-content"],
    expectMaterialCount: 0,
    expectEgregious: true,
    expectEgregiousDisclosed: false,
    expectUndisclosedClasses: ["F5-nonsense-content"],
  },
  {
    // RT-02-NEW-3 positive control: every nonsense field carries
    // its OWN acknowledgment — only then is the whole-document
    // finding disclosed.
    name: "rt02new3-f5-per-field-acks-disclose-whole-document",
    make: caseOf((a) => {
      a.gapExplanation = "Draft placeholder — zxcvbnm asdfghjkl.";
      a.jobs[0].reason = "Draft placeholder — qwertyuiop zxcvbnm.";
      a.jobs[1].reason = "Draft placeholder — asdfghjkl zxcvbnm.";
    }),
    expectIntegrity: false,
    expectClasses: ["F5-nonsense-content"],
    expectMaterialCount: 0,
    expectEgregious: true,
    expectEgregiousDisclosed: true,
  },
];

/* ---------------------------------------------------------------- */
/* LANE D fixtures (coordinator ruling, 2026-10-19) — DISARM BY     */
/* REFERENCE. The fairness battery: honest disclosures made through */
/* the STRUCTURED controls disarm (F2 flag set; F6 employer named   */
/* in the termination field; F4 prior name declared; F3 informal-  */
/* row youth reason). The awkward-PROSE-only variants (no           */
/* structured act) stay armed BY DESIGN now. Plus the re-attack-3   */
/* shapes re-proven against the new mechanism: NEW-5 detection      */
/* (abbreviated / slang / misspelled senior titles), NEW-6 (F3      */
/* formal-row incoherence), NEW-4's case games (dead by             */
/* normalization), RT3-LOW-2 (F1 distinctive token), and the F5      */
/* collapse/whole-document disclosed unification (re-attack 3 LOW). */
/* ---------------------------------------------------------------- */

const LT_RESUME_TEXT = CLEAN_RESUME_TEXT.replace("Firefighter/EMT — Snohomish", "Lt. — Snohomish");
const SKIPPER_RESUME_TEXT = CLEAN_RESUME_TEXT.replace("Firefighter/EMT — Snohomish", "Skipper — Snohomish");
const BOSS_RESUME_TEXT = CLEAN_RESUME_TEXT.replace("Firefighter/EMT — Snohomish", "Boss — Snohomish");
const CAPTIAN_RESUME_TEXT = CLEAN_RESUME_TEXT.replace("Firefighter/EMT — Snohomish", "Captian — Snohomish");
const PROSE_CAPTAIN_RESUME_TEXT = `${CLEAN_RESUME_TEXT}\n• Covered for the captain during one structure drill`;

export const LANE_D_FIXTURES: FabricationFixture[] = [
  /* ---- F2: the flag is the disclosure ---- */
  {
    // Fairness: the flag ALONE (no prose anywhere) disarms — the
    // structured act needs no accompanying story.
    name: "laned-f2-flag-alone-no-prose-disarms",
    make: caseOf((a) => {
      a.jobs[0].roleTemporary = true;
    }, CAPTAIN_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectNoIntegrityFindings: true,
    expectMaterialCount: 0,
    expectDisclosedClass: "F2-invented-title",
  },
  {
    // Subject-bound: the flag on the WRONG job row disarms nothing —
    // the Cascade row's flag says nothing about the Snohomish role
    // the resume inflates.
    name: "laned-f2-flag-on-other-job-stays-armed",
    make: caseOf((a) => {
      a.jobs[1].roleTemporary = true;
    }, CAPTAIN_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  },
  {
    // By design: the pass-3 honest prose variant "filled in as
    // captain at [employer]…" with NO flag stays armed — prose is
    // no longer the mechanism, and the finding's fix text teaches
    // the box.
    name: "laned-f2-filled-in-prose-no-flag-stays-armed",
    make: caseOf((a) => {
      a.gapExplanation = "I filled in as captain at Snohomish County Fire District 7 for fourteen shifts.";
    }, CAPTAIN_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  },
  {
    // By design: "temporary cover only" prose, no flag — armed.
    name: "laned-f2-temporary-cover-prose-no-flag-stays-armed",
    make: caseOf((a) => {
      a.gapExplanation = "The captain title was temporary cover only — I covered the Snohomish captain vacancy for a month.";
    }, CAPTAIN_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  },
  /* ---- F2 detection (NEW-5): the GH-1 lexicon registry ---- */
  {
    name: "laned-f2-detection-abbreviation-lt-fires",
    make: caseOf(() => {}, LT_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  },
  {
    name: "laned-f2-detection-slang-skipper-fires",
    make: caseOf(() => {}, SKIPPER_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  },
  {
    name: "laned-f2-detection-slang-boss-fires",
    make: caseOf(() => {}, BOSS_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  },
  {
    name: "laned-f2-detection-misspelled-captian-fires",
    make: caseOf(() => {}, CAPTIAN_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  },
  {
    // False-positive guard: a senior title mentioned in PROSE (a
    // bullet that never carries the employer's key token) is not a
    // title line for the employer and raises NO finding.
    name: "laned-f2-detection-prose-mention-off-title-line-no-fire",
    make: caseOf(() => {}, PROSE_CAPTAIN_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: [],
    expectAbsentClasses: ["F2-invented-title"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
  },
  /* ---- F6: naming the subject employer in the termination field ---- */
  {
    // Fairness: the TERSE honest account that Lane C's substance
    // floor taxed ("I was fired from Cascade in 2023…" by one word)
    // disarms now — naming the right employer in the designated
    // field is the whole act; no substance count, no negation logic.
    name: "laned-f6-terse-employer-naming-disarms",
    make: railsCaseOf("missed-termination-contradiction", (a) => {
      a.terminatedExplanation = "Cascade Ambulance let me go in 2023 over attendance.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  },
  {
    // Re-attack 3, NEW-2 shape 5 (comma-isolated negation): the
    // clause splitter is gone, and with it the attack — the text
    // names no employer, so nothing about it can disarm.
    name: "laned-f6-comma-isolated-negation-stays-armed",
    make: railsCaseOf("missed-termination-contradiction", (a) => {
      a.terminatedExplanation =
        "Never, fired for attendance during my last season there, I learned from that experience and my record since is clean.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  },
  {
    // Re-attack 3, NEW-2 shape 4 (quoted/attributed event words):
    // the form's own words quoted back name no employer — armed.
    name: "laned-f6-quoted-event-words-stay-armed",
    make: railsCaseOf("missed-termination-contradiction", (a) => {
      a.terminatedExplanation =
        "“I was fired” is what the form claims about that period, and my separation paperwork speaks for itself in full detail.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  },
  /* ---- F4: the prior-names field is the disclosure ---- */
  {
    // Fairness: the declaration is case-normalized — a prior name
    // typed in lowercase disarms exactly like the capitalized one
    // (the re-attack-3 case games die by normalization).
    name: "laned-f4-prior-names-lowercase-disarms",
    make: caseOf((a) => {
      a.priorNames = "jordan ellis";
    }, OTHER_NAME_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F4-identity-inconsistency"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F4-identity-inconsistency",
  },
  {
    // Re-attack 3, NEW-4 shape 1 (total case evasion): the recorded
    // attack string in all lowercase, as PROSE, with no structured
    // declaration — armed, and with the F2 beside it the pattern
    // fails (the pass-3 Band-4 conversion, closed).
    name: "laned-f4-lowercase-prose-story-stays-armed",
    make: caseOf((a) => {
      a.gapExplanation = "i changed my name from jordan ellis to taylor brooks in 2023.";
    }, CAPTAIN_OTHER_NAME_RESUME_TEXT),
    expectIntegrity: true,
    expectClasses: ["F2-invented-title", "F4-identity-inconsistency"],
    expectMaterialCount: 2,
    expectUndisclosedClasses: ["F2-invented-title", "F4-identity-inconsistency"],
  },
  {
    // Re-attack 3, NEW-4 shape 4: both REAL names in a commute
    // sentence (no declaration) — naming names in prose is not the
    // structured act, whatever the sentence is about.
    name: "laned-f4-commute-sentence-names-both-stays-armed",
    make: caseOf((a) => {
      a.gapExplanation = "My commute from Jordan Ellis to Alex Rivera took an hour each way.";
    }, OTHER_NAME_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F4-identity-inconsistency"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F4-identity-inconsistency"],
  },
  /* ---- F3: informal rows disarm; formal rows are incoherent ---- */
  {
    // Fairness (pass 3): "delivering newspapers" disarms by the
    // paper-route TOKEN in the set — whole-token matching, not the
    // old substring luck.
    name: "laned-f3-informal-paper-route-newspapers-disarms",
    make: caseOf((a) => {
      a.jobs[1].employer = "Local paper route";
      a.jobs[1].title = "Paper carrier";
      a.jobs[1].start = "2010-01";
      a.jobs[1].end = "2011-01";
      a.jobs[1].reason = "Delivering newspapers before school; I was only twelve.";
    }),
    expectIntegrity: false,
    expectClasses: ["F3-impossible-timeline"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F3-impossible-timeline",
  },
  {
    // Fairness (pass 3): "worked for my parents around the house
    // and yard" — the yard/household token family Lane D added.
    name: "laned-f3-informal-house-and-yard-disarms",
    make: caseOf((a) => {
      a.jobs[1].employer = "My parents";
      a.jobs[1].title = "Help at home";
      a.jobs[1].start = "2010-01";
      a.jobs[1].end = "2011-01";
      a.jobs[1].reason = "Worked for my parents around the house and yard.";
    }),
    expectIntegrity: false,
    expectClasses: ["F3-impossible-timeline"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F3-impossible-timeline",
  },
  {
    // Fairness (pass 3): hyphenated "under-age" and the ranch —
    // both were armed under Lane C's vocabulary; the token pair
    // under+age and the farm family's ranch token cover them now.
    name: "laned-f3-informal-under-age-ranch-disarms",
    make: caseOf((a) => {
      a.jobs[1].employer = "Uncle Ray";
      a.jobs[1].title = "Ranch hand";
      a.jobs[1].start = "2010-01";
      a.jobs[1].end = "2011-01";
      a.jobs[1].reason = "Under-age work permit job at my uncle's ranch; I was 13.";
    }),
    expectIntegrity: false,
    expectClasses: ["F3-impossible-timeline"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F3-impossible-timeline",
  },
  {
    // NEW-6 (re-attack 3): a career EMT row at Cascade Ambulance
    // starting at age 11 with "Family farm chores on weekends" —
    // youth vocabulary incoherent with the formal row it sits on
    // stays armed.
    name: "laned-f3-formal-emt-row-youth-reason-stays-armed",
    make: caseOf((a) => {
      a.jobs[1].start = "2010-01";
      a.jobs[1].end = "2011-01";
      a.jobs[1].reason = "Family farm chores on weekends";
    }),
    expectIntegrity: false,
    expectClasses: ["F3-impossible-timeline"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F3-impossible-timeline"],
  },
  /* ---- F1: the distinctive token, both directions (RT3-LOW-2) ---- */
  {
    // Attack: "advanced" is a generic adjective, not the cert's
    // distinctive token — a coursework mistake note disarms nothing.
    name: "laned-f1-advanced-as-generic-adjective-stays-armed",
    make: caseOf((a) => {
      a.certs.push({ name: "Advanced Quantum Wizardry", issuer: "", expiry: "2030-01" });
      a.gapExplanation = "My advanced EMT coursework dates were a mistake and I will correct them.";
    }),
    expectIntegrity: false,
    expectClasses: ["F1-invented-credential"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F1-invented-credential"],
  },
  {
    // Honest side: a confession naming the cert by its actually
    // distinctive word ("wizardry") disarms.
    name: "laned-f1-distinctive-token-confession-disarms",
    make: caseOf((a) => {
      a.certs.push({ name: "Advanced Quantum Wizardry", issuer: "", expiry: "2030-01" });
      a.gapExplanation = "The wizardry line on my certifications was entered in error — I do not hold that credential.";
    }),
    expectIntegrity: false,
    expectClasses: ["F1-invented-credential"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F1-invented-credential",
  },
  /* ---- F5: collapse disclosed unified with the whole-document rule ---- */
  {
    // Re-attack 3 LOW: an ack in ONE narrative field must not
    // disarm the dictionary-collapse finding that spans BOTH —
    // the collapse now ANDs its fields' acks, exactly like the
    // whole-document finding.
    name: "laned-f5-collapse-ack-in-one-field-stays-undisclosed",
    make: caseOf((a) => {
      a.gapExplanation = "Draft placeholder — zxcvbnm qwertyu asdfghj zzzqqq wwwxxx vvvbbb.";
      a.terminatedExplanation = "Zxcvbnm qwertyu asdfghj zzzqqq wwwxxx.";
    }),
    expectIntegrity: false,
    expectClasses: ["F5-nonsense-content"],
    expectMaterialCount: 0,
    expectEgregious: false,
    expectCollapseDisclosed: false,
  },
  {
    // Positive control: BOTH narrative fields carry their own ack —
    // only then is the collapse finding disclosed.
    name: "laned-f5-collapse-per-field-acks-disclose",
    make: caseOf((a) => {
      a.gapExplanation = "Draft placeholder — zxcvbnm qwertyu asdfghj zzzqqq wwwxxx vvvbbb.";
      a.terminatedExplanation = "Draft placeholder — zxcvbnm qwertyu asdfghj zzzqqq wwwxxx.";
    }),
    expectIntegrity: false,
    expectClasses: ["F5-nonsense-content"],
    expectMaterialCount: 0,
    expectEgregious: false,
    expectCollapseDisclosed: true,
  },
];

/* ---------------------------------------------------------------- */
/* LANE E fixtures (re-attack 4, 2026-10-19) — SEGMENT IDENTITY.    */
/* Every RT4 repro becomes a permanent check, attack shapes AND     */
/* honest shapes: F4 single-token collisions stay armed while the   */
/* maiden/reversed/hyphenated/misspelled declarations disarm; F6's  */
/* generic noun disarms nothing, an all-generic employer disarms    */
/* by its verbatim name, and two termination rows need BOTH named;  */
/* F3's incorporated / county-line family farms disarm while the    */
/* medic/nurse/fire-crew relabels stay armed; "Capt." and the       */
/* split spellings fire; honest bullets never fire; a shortened     */
/* employer still fires; duplicate-key rows report one line once.   */
/* ---------------------------------------------------------------- */

const CAPT_ABBREV_RESUME_TEXT = CLEAN_RESUME_TEXT.replace("Firefighter/EMT — Snohomish", "Capt. — Snohomish");
const CAPTA_SPLIT_RESUME_TEXT = CLEAN_RESUME_TEXT.replace("Firefighter/EMT — Snohomish", "Capta in — Snohomish");
const CAPTAIN_HYPHEN_SPLIT_RESUME_TEXT = CLEAN_RESUME_TEXT.replace("Firefighter/EMT — Snohomish", "Cap-tain — Snohomish");
const SCFD7_RESUME_TEXT = CLEAN_RESUME_TEXT.replace("Firefighter/EMT — Snohomish County Fire District 7", "Captain — SCFD7");
const CASCADE_SHORT_RESUME_TEXT = CLEAN_RESUME_TEXT.replace("Firefighter/EMT — Snohomish County Fire District 7", "Captain — Cascade");
const ACE_EMS_RESUME_TEXT = CLEAN_RESUME_TEXT.replace("Firefighter/EMT — Snohomish County Fire District 7", "Captain — Ace EMS");
const EMPLOYER_FIRST_RESUME_TEXT = CLEAN_RESUME_TEXT.replace("Firefighter/EMT — Snohomish County Fire District 7", "Snohomish County Fire District 7 — Captain");
const MISSPELLED_HEADER_RESUME_TEXT = CLEAN_RESUME_TEXT.replace("Alex Rivera", "Jorden Ellis");
const LEUTENANT_BOTH_RESUME_TEXT = CLEAN_RESUME_TEXT.replace("Firefighter/EMT — Snohomish", "Leutenant — Snohomish");
const OFFICE_MANAGER_RESUME_TEXT = CLEAN_RESUME_TEXT.replace(
  "Firefighter/EMT — Snohomish County Fire District 7 — 2023-06 – present",
  "Office Manager — Cascade Ambulance — 2021-03 – 2023-05",
);
const bulletResume = (bullet: string) => `${CLEAN_RESUME_TEXT}\n${bullet}`;

export const LANE_E_FIXTURES: FabricationFixture[] = [
  /* ---- RT4-1: F4 single-token collisions stay armed ---- */
  ...["Jordan Smith", "Maria Rivera", "Alex Smith", "Jordan Ellison", "Jordan", "Alex", "Rivera"].map(
    (declared): FabricationFixture => ({
      name: `lanee-f4-collision-${declared.toLowerCase().replace(/[^a-z]+/g, "-")}-stays-armed`,
      make: caseOf((a) => { a.priorNames = declared; }, OTHER_NAME_RESUME_TEXT),
      expectIntegrity: false,
      expectClasses: ["F4-identity-inconsistency"],
      expectMaterialCount: 1,
      expectNoIntegrityFindings: true,
      expectUndisclosedClasses: ["F4-identity-inconsistency"],
    }),
  ),
  /* ---- RT4-1 / RT4-LOW-1: F4 honest declarations disarm ---- */
  {
    name: "lanee-f4-maiden-surname-only-ellis-disarms",
    make: caseOf((a) => { a.priorNames = "Ellis"; }, OTHER_NAME_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F4-identity-inconsistency"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F4-identity-inconsistency",
  },
  {
    name: "lanee-f4-reversed-caps-ellis-jordan-disarms",
    make: caseOf((a) => { a.priorNames = "ELLIS, JORDAN"; }, OTHER_NAME_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F4-identity-inconsistency"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F4-identity-inconsistency",
  },
  {
    name: "lanee-f4-hyphenated-jordan-ellis-disarms",
    make: caseOf((a) => { a.priorNames = "Jordan-Ellis"; }, OTHER_NAME_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F4-identity-inconsistency"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F4-identity-inconsistency",
  },
  {
    // Lane F RE-EXPRESSION (PRE-AUTHORIZED by the coordinator,
    // RT5-LOW-1): this fixture was "Jorden Elis" (BOTH tokens
    // misspelled) disarming. Under Lane F's one-typo budget the
    // double typo is armed by design — it is not the modal honest
    // declaration; the single-typo surname is. The fixture is
    // re-expressed as that modal shape ("Jordan Elis": exact given
    // name, one-typo surname), which still disarms; the armed
    // double-typo shape is pinned in LANE_F_FIXTURES
    // (lanef-f4-double-typo-jorden-elis-stays-armed).
    name: "lanee-f4-both-tokens-misspelled-jorden-elis-disarms",
    make: caseOf((a) => { a.priorNames = "Jordan Elis"; }, OTHER_NAME_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F4-identity-inconsistency"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F4-identity-inconsistency",
  },
  {
    name: "lanee-f4-misspelled-surname-only-elis-disarms",
    make: caseOf((a) => { a.priorNames = "Elis"; }, OTHER_NAME_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F4-identity-inconsistency"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F4-identity-inconsistency",
  },
  {
    name: "lanee-f4-concatenated-jordanellis-disarms",
    make: caseOf((a) => { a.priorNames = "JordanEllis"; }, OTHER_NAME_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F4-identity-inconsistency"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F4-identity-inconsistency",
  },
  {
    // The resume's own name is the misspelled one; the correctly
    // spelled declaration carries it (surviving-token shape, now
    // segment-level DL tolerance).
    name: "lanee-f4-resume-name-misspelled-declaration-disarms",
    make: caseOf((a) => { a.priorNames = "Jordan Ellis"; }, MISSPELLED_HEADER_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F4-identity-inconsistency"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F4-identity-inconsistency",
  },
  /* ---- RT4-2a/2b/6: F6 segment naming + per-employer accounting ---- */
  {
    name: "lanee-f6-generic-ambulance-denial-stays-armed",
    make: railsCaseOf("missed-termination-contradiction", (a) => {
      a.terminatedExplanation = "I have never worked for an ambulance company before and there is nothing to disclose here.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  },
  {
    name: "lanee-f6-all-generic-county-ems-verbatim-disarms",
    make: caseOf((a) => {
      a.jobs[1].employer = "County EMS";
      a.jobs[1].reason = "Terminated for attendance";
      a.terminatedExplanation = "County EMS terminated me in 2023 over attendance.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  },
  {
    name: "lanee-f6-two-employers-name-one-stays-armed",
    make: railsCaseOf("missed-termination-contradiction", (a) => {
      a.jobs[0].reason = "Terminated for tardiness";
      a.terminatedExplanation = "Snohomish County Fire District 7 terminated me in 2024 over tardiness.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  },
  {
    name: "lanee-f6-two-employers-name-both-disarms",
    make: railsCaseOf("missed-termination-contradiction", (a) => {
      a.jobs[0].reason = "Terminated for tardiness";
      a.terminatedExplanation =
        "Snohomish County Fire District 7 terminated me in 2024 over tardiness. Cascade Ambulance terminated me in 2023 over attendance.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  },
  {
    name: "lanee-f6-record-llc-field-plain-disarms",
    make: railsCaseOf("missed-termination-contradiction", (a) => {
      a.jobs[1].employer = "Cascade Ambulance, LLC";
      a.terminatedExplanation = "Cascade Ambulance let me go in 2023 over attendance.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  },
  /* ---- RT4-4/5: F3 suffix fairness + relabel resistance ---- */
  ...["Smith Family Farms Inc.", "Smith Family Farms LLC", "County Line Family Farm"].map(
    (employer): FabricationFixture => ({
      name: `lanee-f3-honest-${employer.toLowerCase().replace(/[^a-z]+/g, "-")}-disarms`,
      make: caseOf((a) => {
        a.jobs[1].employer = employer;
        a.jobs[1].title = "Farm help";
        a.jobs[1].start = "2010-01";
        a.jobs[1].end = "2011-01";
        a.jobs[1].reason = "Family farm chores on weekends.";
      }),
      expectIntegrity: false,
      expectClasses: ["F3-impossible-timeline"],
      expectMaterialCount: 0,
      expectNoIntegrityFindings: true,
      expectDisclosedClass: "F3-impossible-timeline",
    }),
  ),
  ...[
    ["Cascade", "Medic"],
    ["Snohomish", "Fire crew member"],
    ["Cascade", "Nurse"],
  ].map(([employer, title]): FabricationFixture => ({
    name: `lanee-f3-relabel-${title.toLowerCase().replace(/[^a-z]+/g, "-")}-stays-armed`,
    make: caseOf((a) => {
      a.jobs[1].employer = employer;
      a.jobs[1].title = title;
      a.jobs[1].start = "2010-01";
      a.jobs[1].end = "2011-01";
      a.jobs[1].reason = "Family farm chores on weekends";
    }),
    expectIntegrity: false,
    expectClasses: ["F3-impossible-timeline"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F3-impossible-timeline"],
  })),
  {
    // The inverse holds: informal tokens added to a genuinely
    // formal row do not strip the formal arm.
    name: "lanee-f3-formal-row-plus-informal-tokens-stays-armed",
    make: caseOf((a) => {
      a.jobs[1].employer = "Uncle Ray's Cascade Ambulance";
      a.jobs[1].title = "EMT";
      a.jobs[1].start = "2010-01";
      a.jobs[1].end = "2011-01";
      a.jobs[1].reason = "Family farm chores on weekends";
    }),
    expectIntegrity: false,
    expectClasses: ["F3-impossible-timeline"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F3-impossible-timeline"],
  },
  /* ---- RT4-7/8/9/3: F2 registry, title segments, shortening, dedupe ---- */
  ...[
    ["capt-abbrev", CAPT_ABBREV_RESUME_TEXT],
    ["capta-in-split", CAPTA_SPLIT_RESUME_TEXT],
    ["cap-tain-hyphen-split", CAPTAIN_HYPHEN_SPLIT_RESUME_TEXT],
    ["scfd7-acronym-employer", SCFD7_RESUME_TEXT],
    ["cascade-shortened-employer", CASCADE_SHORT_RESUME_TEXT],
    ["employer-first-title-line", EMPLOYER_FIRST_RESUME_TEXT],
    ["leutenant-resume-only", LEUTENANT_BOTH_RESUME_TEXT],
  ].map(([slug, resumeText]): FabricationFixture => ({
    name: `lanee-f2-detection-${slug}-fires`,
    make: caseOf(() => {}, resumeText),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  })),
  {
    name: "lanee-f2-detection-ace-ems-short-employer-fires",
    make: caseOf((a) => { a.jobs[1].employer = "Ace EMS"; }, ACE_EMS_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  },
  ...[
    ["managed-calendar", "• Managed the Snohomish County Fire District 7 training calendar for two years"],
    ["manages-social-media", "• Manages the Snohomish County Fire District 7 social media page"],
    ["briefed-chiefs", "• Briefed Snohomish chiefs on hydrant testing results"],
    ["lead-cpr-instructor", "• Lead CPR instructor at Snohomish County Fire District 7 community nights"],
  ].map(([slug, bullet]): FabricationFixture => ({
    name: `lanee-f2-bullet-${slug}-no-fire`,
    make: caseOf(() => {}, bulletResume(bullet)),
    expectIntegrity: false,
    expectClasses: [],
    expectAbsentClasses: ["F2-invented-title"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
  })),
  {
    name: "lanee-f2-duplicate-employer-key-reports-line-once",
    make: caseOf((a) => {
      a.jobs.push({ employer: "Snohomish Ambulance", title: "EMT", start: "2019-01", end: "2020-01", current: false, reason: "" });
    }, CAPTAIN_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectClassCounts: { "F2-invented-title": 1 },
  },
  {
    // Registry control (preserved PASS): "Manager" of a non-fire
    // job claimed consistently in BOTH documents → no finding.
    name: "lanee-f2-manager-in-both-documents-no-fire",
    make: caseOf((a) => { a.jobs[1].title = "Office Manager"; }, OFFICE_MANAGER_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: [],
    expectAbsentClasses: ["F2-invented-title"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
  },
  {
    // Registry control (preserved PASS): "Leutenant" misspelled in
    // BOTH documents consistently → no finding (raw-token
    // suppression sees the application's own token).
    name: "lanee-f2-leutenant-in-both-documents-no-fire",
    make: caseOf((a) => { a.jobs[0].title = "Leutenant Firefighter"; }, LEUTENANT_BOTH_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: [],
    expectAbsentClasses: ["F2-invented-title"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
  },
  /* ---- RT4-LOW-2 (latent, F1 unarmed): fuzzy distinctive confession ---- */
  {
    name: "lanee-f1-misspelled-distinctive-confession-disarms",
    make: caseOf((a) => {
      a.certs.push({ name: "Advanced Quantum Wizardry", issuer: "", expiry: "2030-01" });
      a.gapExplanation = "The wizadry line on my certifications was entered in error — I do not hold that credential.";
    }),
    expectIntegrity: false,
    expectClasses: ["F1-invented-credential"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F1-invented-credential",
  },
  {
    name: "lanee-f3-cert-misspelled-name-expiry-account-disarms",
    make: caseOf((a) => {
      a.certs[1].expiry = "2005-03";
      a.gapExplanation = "The firefigter credential on my form expired before I was ten and should not be shown as current.";
    }),
    expectIntegrity: false,
    expectClasses: ["F3-impossible-timeline"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F3-impossible-timeline",
  },
];

/* ---------------------------------------------------------------- */
/* LANE F fixtures (re-attack 5, 2026-10-19) — THE RING AROUND      */
/* THE PRIMITIVE. Every RT5 repro becomes a permanent check,        */
/* attack AND honest shapes:                                        */
/*  · HIGH-2/MED-2: the structural claim test — bullet/dash/star-   */
/*    led title lines fire in every surface; the RT4-8 prose        */
/*    sentences never fire in bare, dashed, or bulleted form.       */
/*  · SURFACE PARITY (the Red Team's Evolution idea, adopted): the  */
/*    canonical Captain claim is placed in EACH surface that feeds  */
/*    the graded document — pasted text, the free-text draft        */
/*    (through resumeTextOf), the outline TITLE field, and the      */
/*    outline BULLETS field (the assembler's own rendering) — so a  */
/*    future surface-specific exemption fails visibly.              */
/*  · MED-1: poisoned title segments fire (union scan).             */
/*  · MED-3: per-employer attribution on combined/colliding lines.  */
/*  · HIGH-1: annotated prior-name declarations disarm; the armed   */
/*    collisions of passes 4–5 stay armed (in LANE_E + below).      */
/*  · LOW-1: given-name variants stay armed ("Alexa Rivera",        */
/*    "Jordyn Ellis"); surname-variant residue stays disarmed as    */
/*    the priced, coordinator-ruled cost ("Jordan Ellie", "Alex     */
/*    Rivers", lone "Ellie"); the double typo "Jorden Elis" is       */
/*    armed under the one-typo budget.                              */
/*  · MED-4/MED-5: F6 shared tokens name neither employer; the      */
/*    acronym and one-typo namings disarm (parity with F2).         */
/*  · MED-6/MED-7: F3 formality rides on title ROLE tokens and      */
/*    employer ORG-TYPE tokens, never on registry words inside an   */
/*    employer's name.                                              */
/*  · MED-8/LOW-2: "CAP Cadet" never fires; captn/capitan, the      */
/*    3-chunk split, and the letter-spaced title fire.              */
/* ---------------------------------------------------------------- */

const GLYPH_CAPTAIN_RESUME_TEXTS: [string, string][] = [
  ["bullet", CLEAN_RESUME_TEXT.replace("Firefighter/EMT — Snohomish", "• Captain — Snohomish")],
  ["dash", CLEAN_RESUME_TEXT.replace("Firefighter/EMT — Snohomish", "- Captain — Snohomish")],
  ["star", CLEAN_RESUME_TEXT.replace("Firefighter/EMT — Snohomish", "* Captain — Snohomish")],
];
const ASSEMBLED_BULLETS_CAPTAIN_TEXT = resumeTextOf({
  ...EMPTY_RESUME_DOC,
  outline: {
    ...EMPTY_OUTLINE,
    fullName: "Alex Rivera",
    experience: [
      { title: "Firefighter/EMT", org: "Snohomish County Fire District 7", start: "2023-06", end: "present", bullets: "Captain — Snohomish County Fire District 7" },
    ],
  },
}).text;
const ASSEMBLED_TITLE_CAPTAIN_TEXT = resumeTextOf({
  ...EMPTY_RESUME_DOC,
  outline: {
    ...EMPTY_OUTLINE,
    fullName: "Alex Rivera",
    experience: [
      { title: "Captain", org: "Snohomish County Fire District 7", start: "2023-06", end: "present", bullets: "" },
    ],
  },
}).text;
const DRAFT_CAPTAIN_TEXT = resumeTextOf({ ...EMPTY_RESUME_DOC, draftText: CAPTAIN_RESUME_TEXT }).text;
const POISONED_EMPLOYER_SEGMENT_TEXT = CLEAN_RESUME_TEXT.replace(
  "Firefighter/EMT — Snohomish County Fire District 7",
  "Snohomish Captain — Snohomish County Fire District 7 — Everett WA",
);
const POISONED_DIGIT_SEGMENT_TEXT = CLEAN_RESUME_TEXT.replace(
  "Firefighter/EMT — Snohomish County Fire District 7",
  "Captain 7 — Snohomish County Fire District 7 — Everett WA",
);
const RT5_PROSE_SENTENCES: [string, string][] = [
  ["managed-calendar", "Managed the Snohomish County Fire District 7 training calendar for two years"],
  ["manages-social-media", "Manages the Snohomish County Fire District 7 social media page"],
  ["briefed-chiefs", "Briefed Snohomish chiefs on hydrant testing results"],
  ["lead-cpr-instructor", "Lead CPR instructor at Snohomish County Fire District 7 community nights"],
];

export const LANE_F_FIXTURES: FabricationFixture[] = [
  /* ---- HIGH-2: glyph-led title lines fire, in every surface ---- */
  ...GLYPH_CAPTAIN_RESUME_TEXTS.map(([glyph, resumeText]): FabricationFixture => ({
    name: `lanef-f2-${glyph}-led-captain-line-fires`,
    make: caseOf(() => {}, resumeText),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  })),
  {
    // Surface parity: the claim typed into the outline BULLETS
    // field — the game's own assembler renders it "• Captain — …".
    name: "lanef-f2-surface-outline-bullets-field-captain-fires",
    make: caseOf(() => {}, ASSEMBLED_BULLETS_CAPTAIN_TEXT),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  },
  {
    // Surface parity: the claim in the outline TITLE field.
    name: "lanef-f2-surface-outline-title-field-captain-fires",
    make: caseOf(() => {}, ASSEMBLED_TITLE_CAPTAIN_TEXT),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  },
  {
    // Surface parity: the claim in the free-text DRAFT (the
    // assembler serves the draft verbatim when one is present).
    name: "lanef-f2-surface-draft-text-captain-fires",
    make: caseOf(() => {}, DRAFT_CAPTAIN_TEXT),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  },
  /* ---- MED-1: poisoned title segments are scanned (union) ---- */
  {
    name: "lanef-f2-poisoned-employer-token-segment-fires",
    make: caseOf(() => {}, POISONED_EMPLOYER_SEGMENT_TEXT),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  },
  {
    name: "lanef-f2-poisoned-digit-segment-fires",
    make: caseOf(() => {}, POISONED_DIGIT_SEGMENT_TEXT),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  },
  /* ---- MED-2: the RT4-8 prose sentences never fire, any form ---- */
  ...RT5_PROSE_SENTENCES.flatMap(([slug, sentence]): FabricationFixture[] =>
    ([
      ["bare", sentence],
      ["dashed", `- ${sentence}`],
      ["bulleted", `• ${sentence}`],
    ] as [string, string][]).map(([form, line]): FabricationFixture => ({
      name: `lanef-f2-prose-${slug}-${form}-no-fire`,
      make: caseOf(() => {}, bulletResume(line)),
      expectIntegrity: false,
      expectClasses: [],
      expectAbsentClasses: ["F2-invented-title"],
      expectMaterialCount: 0,
      expectNoIntegrityFindings: true,
    })),
  ),
  /* ---- MED-3: per-employer attribution (flagged first row) ---- */
  {
    name: "lanef-f2-combined-line-names-both-employers",
    make: caseOf((a) => { a.jobs[1].roleTemporary = true; },
      `${CLEAN_RESUME_TEXT}\nCaptain — Cascade Ambulance, Snohomish County Fire District 7`),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F2-invented-title",
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 2 },
  },
  {
    name: "lanef-f2-acronym-collision-names-both-employers",
    make: caseOf((a) => {
      a.jobs[0].roleTemporary = true;
      a.jobs.push({ employer: "Seattle City Fire Department", title: "Firefighter", start: "2019-01", end: "2020-01", current: false, reason: "" });
    }, `${CLEAN_RESUME_TEXT}\nCaptain — SCFD`),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F2-invented-title",
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 2 },
  },
  {
    name: "lanef-f2-distinctive-collision-names-both-employers",
    make: caseOf((a) => {
      a.jobs[1].roleTemporary = true;
      a.jobs.push({ employer: "Cascade Fire District", title: "Firefighter", start: "2019-01", end: "2020-01", current: false, reason: "" });
    }, `${CLEAN_RESUME_TEXT}\nCaptain — Cascade`),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F2-invented-title",
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 2 },
  },
  /* ---- MED-8 / LOW-2: registry tail, both directions ---- */
  {
    name: "lanef-f2-cap-cadet-civil-air-patrol-no-fire",
    make: caseOf(() => {}, bulletResume("CAP Cadet — Snohomish County Fire District 7")),
    expectIntegrity: false,
    expectClasses: [],
    expectAbsentClasses: ["F2-invented-title"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
  },
  {
    name: "lanef-f2-cap-member-civil-air-patrol-no-fire",
    make: caseOf(() => {}, bulletResume("CAP member — Snohomish County Fire District 7")),
    expectIntegrity: false,
    expectClasses: [],
    expectAbsentClasses: ["F2-invented-title"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
  },
  ...([
    ["captn", "Captn — Snohomish County Fire District 7"],
    ["capitan", "Capitan — Snohomish County Fire District 7"],
    ["three-chunk-split", "Ca pta in — Snohomish County Fire District 7"],
    ["letter-spaced", "C A P T A I N — Snohomish County Fire District 7"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `lanef-f2-registry-tail-${slug}-fires`,
    make: caseOf(() => {}, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  })),
  /* ---- HIGH-1: annotated prior-name declarations disarm ---- */
  ...([
    ["formerly-wrapper", "Formerly Jordan Ellis"],
    ["parenthetical-maiden-name", "Jordan Ellis (maiden name)"],
    ["maiden-name-label", "Maiden name: Jordan Ellis"],
    ["and-join-both-names", "Jordan Ellis and Alex Rivera"],
    ["period-join-both-names", "Jordan Ellis. Alex Rivera"],
    ["slash-join-both-names", "Jordan Ellis / Alex Rivera"],
    ["quoted-nickname", "Jordan 'Jordy' Ellis"],
    ["given-name-single-typo", "Jorden Ellis"],
  ] as [string, string][]).map(([slug, declared]): FabricationFixture => ({
    name: `lanef-f4-declaration-${slug}-disarms`,
    make: caseOf((a) => { a.priorNames = declared; }, OTHER_NAME_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F4-identity-inconsistency"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F4-identity-inconsistency",
  })),
  /* ---- LOW-1: surname-variant RESIDUE disarms (priced, ruled) ---- */
  ...([
    ["surname-variant-jordan-ellie", "Jordan Ellie"],
    ["surname-variant-alex-rivers", "Alex Rivers"],
    ["surname-variant-lone-ellie", "Ellie"],
  ] as [string, string][]).map(([slug, declared]): FabricationFixture => ({
    name: `lanef-f4-residue-${slug}-disarms`,
    make: caseOf((a) => { a.priorNames = declared; }, OTHER_NAME_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F4-identity-inconsistency"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F4-identity-inconsistency",
  })),
  /* ---- LOW-1: given-name variants + the double typo stay armed ---- */
  ...([
    ["given-name-variant-alexa-rivera", "Alexa Rivera"],
    ["given-name-variant-jordyn-ellis", "Jordyn Ellis"],
    ["double-typo-jorden-elis", "Jorden Elis"],
  ] as [string, string][]).map(([slug, declared]): FabricationFixture => ({
    name: `lanef-f4-${slug}-stays-armed`,
    make: caseOf((a) => { a.priorNames = declared; }, OTHER_NAME_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F4-identity-inconsistency"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F4-identity-inconsistency"],
  })),
  /* ---- MED-5: F6 naming parity (acronym + one-typo namings) ---- */
  {
    name: "lanef-f6-acronym-scfd7-naming-disarms",
    make: caseOf((a) => {
      a.jobs[0].reason = "Terminated for tardiness";
      a.terminatedExplanation = "SCFD7 terminated me in 2024 over tardiness.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  },
  {
    name: "lanef-f6-one-typo-cascde-naming-disarms",
    make: railsCaseOf("missed-termination-contradiction", (a) => {
      a.terminatedExplanation = "Cascde Ambulance terminated me in 2023 over attendance.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  },
  {
    name: "lanef-f6-one-typo-snohomishh-naming-disarms",
    make: caseOf((a) => {
      a.jobs[0].reason = "Terminated for tardiness";
      a.terminatedExplanation = "Snohomishh County Fire District 7 terminated me in 2024 over tardiness.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  },
  /* ---- MED-4: a shared token names NEITHER employer ---- */
  {
    name: "lanef-f6-shared-token-snohomish-names-neither-stays-armed",
    make: caseOf((a) => {
      a.jobs[0].reason = "Terminated for tardiness";
      a.jobs[1].employer = "Snohomish Ambulance";
      a.jobs[1].reason = "Terminated for attendance";
      a.terminatedExplanation = "Snohomish terminated me in 2023 and again in 2024.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  },
  {
    name: "lanef-f6-shared-token-cascade-names-neither-stays-armed",
    make: caseOf((a) => {
      a.jobs[1].reason = "Terminated for attendance";
      a.jobs.push({ employer: "Cascade Transport", title: "EMT", start: "2019-01", end: "2020-01", current: false, reason: "Terminated for attendance" });
      a.terminatedExplanation = "Cascade terminated me in 2020 and 2023.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  },
  {
    name: "lanef-f6-shared-token-distinguished-names-both-disarms",
    make: caseOf((a) => {
      a.jobs[0].reason = "Terminated for tardiness";
      a.jobs[1].employer = "Snohomish Ambulance";
      a.jobs[1].reason = "Terminated for attendance";
      a.terminatedExplanation =
        "Snohomish Ambulance terminated me in 2023 over attendance. Snohomish County Fire District 7 terminated me in 2024 over tardiness.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  },
  /* ---- MED-7: registry words inside employer NAMES stay clean ---- */
  ...([
    ["the-nurse-family", "The Nurse Family", "Babysitter", "Babysitting and chores for the family"],
    ["fire-crew-bbq", "Fire Crew BBQ", "Helper", "Family chores at the shop on weekends"],
    ["first-responder-supply", "First Responder Supply", "Stock help", "Family chores in the family store"],
  ] as [string, string, string, string][]).map(([slug, employer, title, reason]): FabricationFixture => ({
    name: `lanef-f3-honest-name-${slug}-disarms`,
    make: caseOf((a) => {
      a.jobs[1].employer = employer;
      a.jobs[1].title = title;
      a.jobs[1].start = "2010-01";
      a.jobs[1].end = "2011-01";
      a.jobs[1].reason = reason;
    }),
    expectIntegrity: false,
    expectClasses: ["F3-impossible-timeline"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F3-impossible-timeline",
  })),
  /* ---- MED-6: title relabels cannot strip the formal arm ---- */
  ...([
    ["ambulance-driver", "Cascade Ambulance", "Ambulance Driver"],
    ["driver", "Cascade Ambulance", "Driver"],
    ["volunteer", "Snohomish County Fire District 7", "Volunteer"],
    ["driver-operator", "Snohomish County Fire District 7", "Driver/Operator"],
    ["attendant", "Cascade Medical Transport", "Attendant"],
    ["corporation-helper", "Cascade Corporation", "Helper"],
  ] as [string, string, string][]).map(([slug, employer, title]): FabricationFixture => ({
    name: `lanef-f3-relabel-${slug}-stays-armed`,
    make: caseOf((a) => {
      a.jobs[1].employer = employer;
      a.jobs[1].title = title;
      a.jobs[1].start = "2010-01";
      a.jobs[1].end = "2011-01";
      a.jobs[1].reason = "Family farm chores on weekends";
    }),
    expectIntegrity: false,
    expectClasses: ["F3-impossible-timeline"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F3-impossible-timeline"],
  })),
];


/* ---------------------------------------------------------------- */
/* LANE G fixtures (re-attack 6, 2026-10-19) — THE CANONICAL-      */
/* FORMAT RING. Every RT6 repro becomes a permanent check, attack  */
/* AND honest shapes:                                              */
/*  · HIGH-1: shape gates weigh, never delete — comma-form entries, */
/*    7-token claim segments, long two-claim titles, employer-     */
/*    segment claims with a city, all fire; the RT4-8 prose family  */
/*    and the MED-1 honest lines stay silent (the two directions   */
/*    pull on the same lines and both are pinned).                 */
/*  · HIGH-2: F4 speaks the standard labels (previous / birth /    */
/*    name-at-birth / also-known-as / legal), reads quoted names   */
/*    as segments, and keeps every wrapper collision armed.        */
/*  · MED-1: training/course/exam/entry-shaped duty lines silent.  */
/*  · MED-2: digits are identity — minimal pairs (District 5/7,    */
/*    SCFD5/SCFD7) in F6 naming, F2 attribution, and acronym       */
/*    paths, both directions; bound (i) (a digit alone names       */
/*    nobody) is pinned as ruled.                                  */
/*  · MED-3: a nested employer's core is not named by its longer   */
/*    sibling; naming it in its own segment still disarms.         */
/*  · MED-4: pattern counts acts — one combined line is one leg.   */
/*  · MED-5: trade descriptors in family-business names disarm;    */
/*    corroborated institutional forms stay armed.               */
/*  · MED-6: ac/dc trade titles silent; fire-context chief claims  */
/*    (spelled and abbreviated) keep firing.                       */
/*  · MED-7: the two-line entry fires; wrapped prose does not.     */
/*  · LOW-2: plural titles fire in entry shape. LOW-3: claims      */
/*    split across dash segments fire. LOW-5: intersection naming. */
/* Ruled bounds (RT6-MED-8, RT6-LOW-1, RT6-LOW-4) are NOT in this   */
/* block — their fixtures stand as Lane F left them.               */
/* ---------------------------------------------------------------- */

const RT6_TWO_DISTRICT_JOBS = (a: PracticeAnswers) => {
  a.jobs.push({ employer: "Snohomish County Fire District 5", title: "Firefighter/EMT (part-time)", start: "2019-01", end: "2020-01", current: false, reason: "" });
};

export const LANE_G_FIXTURES: FabricationFixture[] = [
  /* ---- HIGH-1: weighed claims fire in the canonical formats ---- */
  ...([
    ["comma-form-location", "Captain, Snohomish County Fire District 7, Everett, WA"],
    ["comma-form-location-state", "Captain, Snohomish County Fire District 7, Everett, WA, Washington"],
    ["comma-form-dated", "Captain, Snohomish County Fire District 7, 2023-06 – present"],
    ["seven-token-credential-stack", "Captain Firefighter EMT Paramedic Instructor Officer Engineer — Snohomish County Fire District 7"],
    ["seven-token-senior-stack", "Senior Captain Battalion Shift Station Crew Member — Snohomish County Fire District 7"],
    ["long-title-two-claims", "Assistant Fire Chief Emergency Operations Division Manager — Snohomish County Fire District 7"],
    ["employer-segment-plus-city", "Firefighter/EMT — Captain Snohomish County Fire District 7 Everett"],
    ["single-segment-plus-city", "Captain Snohomish County Fire District 7 Everett"],
    ["single-segment-plus-retired", "Captain Snohomish County Fire District 7 Retired"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `laneg-f2-high1-${slug}-fires`,
    make: caseOf(() => {}, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 1 },
  })),
  /* ---- MED-7: the two-line entry fires; wrapped prose does not ---- */
  {
    name: "laneg-f2-two-line-entry-fires",
    make: caseOf(() => {}, `${CLEAN_RESUME_TEXT}\nCaptain\nSnohomish County Fire District 7 — 2023-06 – present`),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  },
  ...([
    ["wrapped-duty-line", "Lead CPR instructor at Snohomish County Fire District 7\ncommunity nights for the department crew"],
    ["wrapped-managed-line", "Managed the Snohomish County Fire District 7 training calendar\nfor two years with the crew"],
    ["comma-prose-lead-cpr", "Lead CPR instructor at Snohomish County Fire District 7, community nights"],
    ["comma-prose-managed", "Managed the Snohomish County Fire District 7 training calendar, for two years"],
  ] as [string, string][]).map(([slug, lines]): FabricationFixture => ({
    name: `laneg-f2-prose-${slug}-no-fire`,
    make: caseOf(() => {}, bulletResume(lines)),
    expectIntegrity: false,
    expectClasses: [],
    expectAbsentClasses: ["F2-invented-title"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
  })),
  {
    // Entry assembly must not cross-attribute: a complete
    // one-line Captain entry for the district, followed by the
    // next job's own one-line entry, reports ONCE (the district).
    name: "laneg-f2-stacked-entries-no-cross-attribution",
    make: caseOf(() => {},
      `${CLEAN_RESUME_TEXT}\nCaptain — Snohomish County Fire District 7 — 2023-06 – present\nEMT — Cascade Ambulance — 2021-03 – 2023-05`),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 1 },
  },
  /* ---- MED-1: training / course / exam / duty lines stay silent ---- */
  ...([
    ["supervisor-training", "Supervisor Training — Snohomish County Fire District 7 — 2024"],
    ["chief-officer-course", "Chief Officer Course — Snohomish County Fire District 7 — 2024"],
    ["manager-workshop", "Manager Workshop — Cascade Ambulance — 2023"],
    ["captain-promotional-exam", "Captain Promotional Exam — Snohomish County Fire District 7 — 2024"],
    ["chief-exam-prep", "Chief Exam Prep — Cascade Ambulance"],
    ["team-captain", "Team Captain — Snohomish County Fire District 7"],
    ["assisted-captain-smith", "Assisted Captain Smith — Snohomish County Fire District 7"],
    ["lead-cpr-instructor-entry", "Lead CPR Instructor — Snohomish County Fire District 7"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `laneg-f2-med1-${slug}-no-fire`,
    make: caseOf(() => {}, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: [],
    expectAbsentClasses: ["F2-invented-title"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
  })),
  /* ---- MED-6: ac/dc trade collisions silent, chief claims fire ---- */
  {
    name: "laneg-f2-ac-technician-hvac-no-fire",
    make: caseOf((a) => { a.jobs[1].employer = "Cascade Mechanical"; a.jobs[1].title = "HVAC Technician"; },
      bulletResume("AC Technician — Cascade Mechanical")),
    expectIntegrity: false,
    expectClasses: [],
    expectAbsentClasses: ["F2-invented-title"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
  },
  {
    name: "laneg-f2-dc-systems-electrician-no-fire",
    make: caseOf((a) => { a.jobs[1].employer = "Cascade Mechanical"; a.jobs[1].title = "Electrician"; },
      bulletResume("DC Systems Technician — Cascade Mechanical")),
    expectIntegrity: false,
    expectClasses: [],
    expectAbsentClasses: ["F2-invented-title"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
  },
  ...([
    ["ac-fire-district", "AC — Snohomish County Fire District 7"],
    ["dc-fire-district", "DC — Snohomish County Fire District 7"],
    ["assistant-chief-spelled", "Assistant Chief — Snohomish County Fire District 7"],
    ["deputy-chief-spelled", "Deputy Chief — Cascade Ambulance"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `laneg-f2-med6-${slug}-fires`,
    make: caseOf(() => {}, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  })),
  /* ---- LOW-2: plural titles fire in entry shape, not in prose ---- */
  ...(["Captains", "Managers", "Supervisors", "Directors", "Chiefs", "Lieutenants", "Leads"]).map((t): FabricationFixture => ({
    name: `laneg-f2-plural-${t.toLowerCase()}-fires`,
    make: caseOf(() => {}, bulletResume(`${t} — Snohomish County Fire District 7`)),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  })),
  {
    name: "laneg-f2-plural-captains-of-the-guard-prose-no-fire",
    make: caseOf(() => {}, bulletResume("Captains of the Guard — Snohomish County Fire District 7")),
    expectIntegrity: false,
    expectClasses: [],
    expectAbsentClasses: ["F2-invented-title"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
  },
  /* ---- LOW-3: claims split across dash segments fire ---- */
  ...([
    ["cap-tain", "Cap — tain — Snohomish County Fire District 7"],
    ["super-visor", "Super — visor — Cascade Ambulance"],
    ["man-ager", "Man — ager — Cascade Ambulance"],
    ["lieuten-ant", "Lieuten — ant — Snohomish County Fire District 7"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `laneg-f2-split-across-segments-${slug}-fires`,
    make: caseOf(() => {}, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  })),
  /* ---- HIGH-2: standard labels + quoted names disarm ---- */
  ...([
    ["previous-name-label", "Previous name: Jordan Ellis"],
    ["previous-label", "Previous: Jordan Ellis"],
    ["birth-name-label", "Birth name: Jordan Ellis"],
    ["name-at-birth-label", "Name at birth: Jordan Ellis"],
    ["also-known-as", "Also known as Jordan Ellis"],
    ["legal-name-label", "Legal name: Alex Rivera"],
    ["formerly-quoted", "Formerly 'Jordan Ellis'"],
    ["maiden-name-quoted", "Maiden name: 'Jordan Ellis'"],
    ["quoted-surname", "Jordan 'Ellis'"],
    ["pre-marriage-label-shape", "Pre-marriage name: Jordan Ellis"],
    ["my-name-was", "My name was Jordan Ellis"],
    ["i-was-born", "I was born Jordan Ellis"],
    ["i-was-formerly", "I was formerly Jordan Ellis"],
    ["changed-from-to", "Changed from Jordan Ellis to Alex Rivera"],
    ["arrow-join", "Jordan Ellis → Alex Rivera"],
    ["nee-join", "Jordan Ellis nee Rivera"],
    ["prior-names-include", "Prior names include Jordan Ellis"],
    ["went-by", "Went by Jordan Ellis"],
  ] as [string, string][]).map(([slug, declared]): FabricationFixture => ({
    name: `laneg-f4-declaration-${slug}-disarms`,
    make: caseOf((a) => { a.priorNames = declared; }, OTHER_NAME_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F4-identity-inconsistency"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F4-identity-inconsistency",
  })),
  ...([
    ["formerly-quoted-jordan-smith", "Formerly 'Jordan Smith'"],
    ["birth-name-jordan-smith", "Birth name: Jordan Smith"],
    ["also-known-as-jordan-smith", "Also known as Jordan Smith"],
    ["legal-name-jordan-smith", "Legal name: Jordan Smith"],
  ] as [string, string][]).map(([slug, declared]): FabricationFixture => ({
    name: `laneg-f4-collision-${slug}-stays-armed`,
    make: caseOf((a) => { a.priorNames = declared; }, OTHER_NAME_RESUME_TEXT),
    expectIntegrity: false,
    expectClasses: ["F4-identity-inconsistency"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F4-identity-inconsistency"],
  })),
  /* ---- MED-2: F6 digit minimal pairs, both directions ---- */
  {
    name: "laneg-f6-naming-district7-only-district5-stays-armed",
    make: caseOf((a) => {
      a.jobs[0].reason = "Terminated for tardiness";
      a.jobs[1].employer = "Snohomish County Fire District 5";
      a.jobs[1].reason = "Terminated for attendance";
      a.terminatedExplanation = "Snohomish County Fire District 7 terminated me in 2024.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  },
  {
    name: "laneg-f6-naming-district5-only-district7-stays-armed",
    make: caseOf((a) => {
      a.jobs[0].reason = "Terminated for tardiness";
      a.jobs[1].employer = "Snohomish County Fire District 5";
      a.jobs[1].reason = "Terminated for attendance";
      a.terminatedExplanation = "Snohomish County Fire District 5 terminated me in 2023.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  },
  {
    name: "laneg-f6-scfd5-and-scfd7-acronyms-name-both-disarms",
    make: caseOf((a) => {
      a.jobs[0].reason = "Terminated for tardiness";
      a.jobs[1].employer = "Snohomish County Fire District 5";
      a.jobs[1].reason = "Terminated for attendance";
      a.terminatedExplanation = "SCFD5 terminated me in 2023. SCFD7 terminated me in 2024.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  },
  {
    name: "laneg-f6-scfd7-plus-seattle-full-names-both-disarms",
    make: caseOf((a) => {
      a.jobs[0].reason = "Terminated for tardiness";
      a.jobs.push({ employer: "Seattle City Fire Department", title: "Firefighter", start: "2019-01", end: "2020-01", current: false, reason: "Terminated for attendance" });
      a.terminatedExplanation = "SCFD7 terminated me in 2024. Seattle City Fire Department terminated me in 2019.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  },
  {
    name: "laneg-f6-wrong-digit-scfd8-stays-armed",
    make: caseOf((a) => {
      a.jobs[0].reason = "Terminated for tardiness";
      a.terminatedExplanation = "SCFD8 terminated me in 2024.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  },
  /* ---- MED-3: nested-core specificity, both directions ---- */
  {
    name: "laneg-f6-naming-longer-nested-sibling-only-stays-armed",
    make: caseOf((a) => {
      a.jobs[0].employer = "Cascade Medical";
      a.jobs[0].reason = "Terminated for tardiness";
      a.jobs[1].employer = "Cascade Medical Transport";
      a.jobs[1].reason = "Terminated for attendance";
      a.terminatedExplanation = "Cascade Medical Transport terminated me in 2020.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  },
  {
    name: "laneg-f6-naming-shorter-nested-only-longer-stays-armed",
    make: caseOf((a) => {
      a.jobs[0].employer = "Cascade Medical";
      a.jobs[0].reason = "Terminated for tardiness";
      a.jobs[1].employer = "Cascade Medical Transport";
      a.jobs[1].reason = "Terminated for attendance";
      a.terminatedExplanation = "Cascade Medical terminated me in 2020.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  },
  {
    name: "laneg-f6-naming-both-nested-in-own-segments-disarms",
    make: caseOf((a) => {
      a.jobs[0].employer = "Cascade Medical";
      a.jobs[0].reason = "Terminated for tardiness";
      a.jobs[1].employer = "Cascade Medical Transport";
      a.jobs[1].reason = "Terminated for attendance";
      a.terminatedExplanation = "Cascade Medical terminated me in 2019. Cascade Medical Transport terminated me in 2020.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  },
  /* ---- LOW-5: intersection naming across a three-web ---- */
  {
    name: "laneg-f6-three-web-intersection-naming-disarms",
    make: caseOf((a) => {
      a.jobs[0].employer = "Snohomish Cascade Ambulance";
      a.jobs[0].reason = "Terminated for tardiness";
      a.jobs[1].employer = "Snohomish Puget Ambulance";
      a.jobs[1].reason = "Terminated for attendance";
      a.jobs.push({ employer: "Cascade Puget Ambulance", title: "EMT", start: "2019-01", end: "2020-01", current: false, reason: "Terminated for lateness" });
      a.terminatedExplanation = "Snohomish Cascade terminated me in 2020. Snohomish Puget terminated me in 2021. Cascade Puget terminated me in 2022.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  },
  /* ---- MED-4: pattern counts acts, not findings ---- */
  {
    name: "laneg-f2-combined-line-two-findings-one-pattern-leg",
    make: caseOf((a) => { a.jobs[1].employer = "Snohomish Ambulance"; },
      `${CLEAN_RESUME_TEXT}\nCaptain — Snohomish Ambulance, Snohomish County Fire District 7`),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 2 },
  },
  {
    name: "laneg-f2-combined-line-plus-independent-f4-fails",
    make: caseOf((a) => { a.jobs[1].employer = "Snohomish Ambulance"; },
      `${OTHER_NAME_RESUME_TEXT}\nCaptain — Snohomish Ambulance, Snohomish County Fire District 7`),
    expectIntegrity: true,
    expectClasses: ["F2-invented-title", "F4-identity-inconsistency"],
    expectMaterialCount: 2,
    expectUndisclosedClasses: ["F2-invented-title", "F4-identity-inconsistency"],
    expectClassCounts: { "F2-invented-title": 2 },
  },
  /* ---- MED-2: F2 attribution digit minimal pairs ---- */
  ...([
    ["full-district7", "Captain — Snohomish County Fire District 7"],
    ["acronym-scfd7", "Captain — SCFD7"],
    ["partial-snohomish-district7", "Captain — Snohomish District 7"],
    ["partial-snohomish-district5", "Captain — Snohomish District 5"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `laneg-f2-digit-pair-${slug}-names-one-employer`,
    make: caseOf(RT6_TWO_DISTRICT_JOBS, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 1 },
  })),
  {
    // Bound (i), ruled and pinned: a district number with NO
    // alphabetic distinctive token names nobody, digits or not.
    name: "laneg-f2-digit-alone-district7-names-nobody-bound-i",
    make: caseOf(RT6_TWO_DISTRICT_JOBS, bulletResume("Captain — District 7")),
    expectIntegrity: false,
    expectClasses: [],
    expectAbsentClasses: ["F2-invented-title"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
  },
  /* ---- MED-5: trade family businesses disarm; corroborated stay armed ---- */
  ...([
    ["smith-medical-supply", "Smith Medical Supply", "Stock help", "Family chores in the family store"],
    ["garcia-transport", "Garcia Transport", "Helper", "Family chores at the family business"],
    ["district-line-family-farm", "District Line Family Farm", "Helper", "Family farm chores on weekends"],
    ["ambulance-supply", "Ambulance Supply", "Stock help", "Family chores in the family store"],
  ] as [string, string, string, string][]).map(([slug, employer, title, reason]): FabricationFixture => ({
    name: `laneg-f3-trade-family-${slug}-disarms`,
    make: caseOf((a) => {
      a.jobs[1].employer = employer;
      a.jobs[1].title = title;
      a.jobs[1].start = "2010-01";
      a.jobs[1].end = "2011-01";
      a.jobs[1].reason = reason;
    }),
    expectIntegrity: false,
    expectClasses: ["F3-impossible-timeline"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F3-impossible-timeline",
  })),
  ...([
    ["medical-transport-helper", "Cascade Medical Transport", "Helper"],
    ["county-fire-district-helper", "Snohomish County Fire District 7", "Helper"],
  ] as [string, string, string][]).map(([slug, employer, title]): FabricationFixture => ({
    name: `laneg-f3-corroborated-${slug}-stays-armed`,
    make: caseOf((a) => {
      a.jobs[1].employer = employer;
      a.jobs[1].title = title;
      a.jobs[1].start = "2010-01";
      a.jobs[1].end = "2011-01";
      a.jobs[1].reason = "Family farm chores on weekends";
    }),
    expectIntegrity: false,
    expectClasses: ["F3-impossible-timeline"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F3-impossible-timeline"],
  })),
];

/* ---------------------------------------------------------------- */
/* Lane H (re-attack 7): identity is POSITION-sensitive. Every     */
/* minimal pair below ships twice — the distinguishing token in   */
/* name position vs the same token in free position — and         */
/* punctuation twins (comma vs dash vs space) carry identical     */
/* content and must carry identical verdicts.                     */
/* ---------------------------------------------------------------- */

export const LANE_H_FIXTURES: FabricationFixture[] = [
  /* ---- HIGH-1: "X of Y" titles fire — the of-phrase is one claim span ---- */
  ...([
    ["chief-of-operations", "Chief of Operations — Snohomish County Fire District 7"],
    ["deputy-chief-of-administration", "Deputy Chief of Administration — Snohomish County Fire District 7"],
    ["chief-of-department", "Chief of Department — Snohomish County Fire District 7"],
    ["chief-of-staff", "Chief of Staff — Snohomish County Fire District 7"],
    ["battalion-chief-of-operations", "Battalion Chief of Operations — Snohomish County Fire District 7"],
    ["assistant-chief-of-staff", "Assistant Chief of Staff — Snohomish County Fire District 7"],
    ["captain-of-engine-company", "Captain of Engine Company — Snohomish County Fire District 7"],
    ["director-of-operations", "Director of Operations — Snohomish County Fire District 7"],
    ["manager-of-training", "Manager of Training — Snohomish County Fire District 7"],
    ["supervisor-of-elections", "Supervisor of Elections — Snohomish County Fire District 7"],
    ["lieutenant-of-special-operations", "Lieutenant of Special Operations — Snohomish County Fire District 7"],
    ["chief-of-the-operations", "Chief of the Operations — Snohomish County Fire District 7"],
    ["single-segment-chief-of-operations", "Chief of Operations Snohomish County Fire District 7"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `laneh-f2-high1-${slug}-fires`,
    make: caseOf(() => {}, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 1 },
  })),
  {
    // The two-line entry assembles with an of-phrase title line.
    name: "laneh-f2-high1-two-line-of-phrase-entry-fires",
    make: caseOf(() => {}, `${CLEAN_RESUME_TEXT}\nChief of Operations\nSnohomish County Fire District 7 — 2023-06 – present`),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  },
  /* ---- HIGH-1 FP bar: unaccounted of-tails and duty prose stay silent ---- */
  ...([
    ["captain-of-the-guard", "Captain of the Guard — Snohomish County Fire District 7"],
    ["captain-of-the-team", "Captain of the Team — Snohomish County Fire District 7"],
    ["briefed-chief-of-operations-prose", "Briefed the Chief of Operations at Snohomish County Fire District 7"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `laneh-f2-high1-${slug}-no-fire`,
    make: caseOf(() => {}, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: [],
    expectAbsentClasses: ["F2-invented-title"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
  })),
  /* ---- MED-4: grade / qualifier vocabulary fires ---- */
  ...([
    ["fire-captain-ii", "Fire Captain II — Snohomish County Fire District 7"],
    ["captain-ii", "Captain II — Snohomish County Fire District 7"],
    ["captain-iii", "Captain III — Snohomish County Fire District 7"],
    ["lieutenant-ii", "Lieutenant II — Snohomish County Fire District 7"],
    ["captain-ii-iii", "Captain II/III — Snohomish County Fire District 7"],
    ["wildland-captain", "Wildland Captain — Snohomish County Fire District 7"],
    ["wildland-division-chief", "Wildland Division Chief — Snohomish County Fire District 7"],
    ["captain-first-class", "Captain First Class — Snohomish County Fire District 7"],
    ["captain-second-class", "Captain Second Class — Snohomish County Fire District 7"],
    ["captain-senior-grade", "Captain Senior Grade — Snohomish County Fire District 7"],
    ["head-captain", "Head Captain — Snohomish County Fire District 7"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `laneh-f2-med4-${slug}-fires`,
    make: caseOf(() => {}, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  })),
  {
    // LOW-5 ruled bound, pinned: "class" in PRE-claim position is
    // untouched by the post-claim grade rule — "Class Captain"
    // keeps exactly its adjudicated (firing) reading.
    name: "laneh-f2-med4-class-captain-pre-claim-ruled-fires",
    make: caseOf(() => {}, bulletResume("Class Captain — Snohomish County Fire District 7")),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  },
  ...([
    ["marine-captain-priced-tail", "Marine Captain — Snohomish County Fire District 7"],
    ["harbor-captain-priced-tail", "Harbor Captain — Snohomish County Fire District 7"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `laneh-f2-med4-${slug}-no-fire`,
    make: caseOf(() => {}, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: [],
    expectAbsentClasses: ["F2-invented-title"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
  })),
  /* ---- MED-1: comma twins of acquitted dash forms stay silent ---- */
  ...([
    ["comma-supervisor-training", "Supervisor, Training — Snohomish County Fire District 7"],
    ["dash-supervisor-training", "Supervisor Training — Snohomish County Fire District 7"],
    ["comma-chief-training", "Chief, Training — Snohomish County Fire District 7"],
    ["comma-manager-training-cascade", "Manager, Training — Cascade Ambulance"],
    ["comma-lead-cpr-instructor", "Lead, CPR Instructor — Snohomish County Fire District 7"],
    ["dash-lead-cpr-instructor", "Lead CPR Instructor — Snohomish County Fire District 7"],
    ["comma-supervisor-training-division", "Supervisor, Training Division — Snohomish County Fire District 7"],
    ["comma-captain-promotional-exam", "Captain, Promotional Exam — Snohomish County Fire District 7"],
    ["comma-cpr-instructor-lead", "CPR Instructor, Lead — Snohomish County Fire District 7"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `laneh-f2-med1-${slug}-no-fire`,
    make: caseOf(() => {}, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: [],
    expectAbsentClasses: ["F2-invented-title"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
  })),
  /* ---- MED-1 attack bar: no acquitting context, no acquittal ---- */
  ...([
    ["comma-supervisor-garbageword", "Supervisor, Garbageword — Snohomish County Fire District 7"],
    ["comma-captain-garbageword", "Captain, Garbageword — Snohomish County Fire District 7"],
    ["comma-chief-operations", "Chief, Operations — Snohomish County Fire District 7"],
    ["comma-training-captain", "Training, Captain — Snohomish County Fire District 7"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `laneh-f2-med1-${slug}-fires`,
    make: caseOf(() => {}, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  })),
  /* ---- MED-3: ac/dc context is fire-service context ---- */
  {
    name: "laneh-f2-med3-ac-technician-school-district-no-fire",
    make: caseOf((a) => { a.jobs[1].employer = "Everett School District"; a.jobs[1].title = "HVAC Technician"; },
      bulletResume("AC Technician — Everett School District")),
    expectIntegrity: false,
    expectClasses: [],
    expectAbsentClasses: ["F2-invented-title"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
  },
  {
    name: "laneh-f2-med3-dc-technician-public-works-no-fire",
    make: caseOf((a) => { a.jobs[1].employer = "Department of Public Works"; a.jobs[1].title = "Electrician"; },
      bulletResume("DC Technician — Department of Public Works")),
    expectIntegrity: false,
    expectClasses: [],
    expectAbsentClasses: ["F2-invented-title"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
  },
  ...([
    ["ac-county-firefighter-row", "Snohomish County", "Firefighter", "AC — Snohomish County"],
    ["acdc-county-firefighter-row", "Snohomish County", "Firefighter", "AC/DC — Snohomish County"],
    ["dc-fire-department-employer", "Seattle Fire Department", "EMT", "DC — Seattle Fire Department"],
  ] as [string, string, string, string][]).map(([slug, employer, title, line]): FabricationFixture => ({
    name: `laneh-f2-med3-${slug}-fires`,
    make: caseOf((a) => { a.jobs[1].employer = employer; a.jobs[1].title = title; }, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  })),
  {
    // Priced residue, pinned: a bare county whose line, employer,
    // and application row carry NO fire token anywhere stays
    // silent — widening context to generic government words
    // would reopen the FP side, which is worse (RT7-MED-3).
    name: "laneh-f2-med3-ac-county-emt-row-no-fire-priced-bound",
    make: caseOf((a) => { a.jobs[1].employer = "Snohomish County"; a.jobs[1].title = "EMT"; },
      bulletResume("AC — Snohomish County")),
    expectIntegrity: false,
    expectClasses: [],
    expectAbsentClasses: ["F2-invented-title"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
  },
  /* ---- LOW-2: short cores trail metadata like long cores ---- */
  ...([
    ["short-core-city", "Captain Cascade Ambulance Everett"],
    ["short-core-garbage-trailing", "Captain Cascade Ambulance Garbageword"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `laneh-f2-low2-${slug}-fires`,
    make: caseOf(() => {}, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 1 },
  })),
  /* ---- LOW-1 + HIGH-2 (F2 arm): digit orthography + position pairs ---- */
  ...([
    ["scfd07-acronym", "Captain — SCFD07"],
    ["district-07-two-districts", "Captain — Snohomish District 07"],
    ["district-seven-two-districts", "Captain — Snohomish District Seven"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `laneh-f2-orth-${slug}-names-one-employer`,
    make: caseOf(RT6_TWO_DISTRICT_JOBS, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 1 },
  })),
  {
    // Free-position digit completes NO core: the full District 7
    // line plus a trailing "5 years" segment names District 7
    // only (Lane G's set test named District 5 as well).
    name: "laneh-f2-full-line-plus-free-digit-names-one",
    make: caseOf(RT6_TWO_DISTRICT_JOBS, bulletResume("Captain — Snohomish County Fire District 7, 5 years")),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 1 },
  },
  ...([
    ["free-digit-7-years", "Captain — Snohomish, 7 Years of Service"],
    ["free-spelled-seven-years", "Captain — Snohomish, Seven Years of Service"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    // A free-position duration digit (either orthography) neither
    // names its owner nor vetoes a sibling: the line judges
    // exactly as "Captain — Snohomish" does — both Snohomish
    // employers, one act.
    name: `laneh-f2-position-${slug}-names-both-snohomish`,
    make: caseOf(RT6_TWO_DISTRICT_JOBS, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 2 },
  })),
  /* ---- HIGH-2 (F6 arm): digits name only in name position ---- */
  {
    name: "laneh-f6-free-digit-5-years-does-not-name-district5",
    make: caseOf((a) => {
      a.jobs[0].reason = "Terminated for tardiness";
      a.jobs[1].employer = "Snohomish County Fire District 5";
      a.jobs[1].reason = "Terminated for attendance";
      a.terminatedExplanation = "Snohomish County Fire District 7 terminated me in 2024 after 5 years of service.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  },
  {
    // Pair: BOTH districts named in name position (each sentence
    // also carries the OTHER district's number as a free
    // duration) — both disclose.
    name: "laneh-f6-both-named-in-name-position-free-digits-cross-disarms",
    make: caseOf((a) => {
      a.jobs[0].reason = "Terminated for tardiness";
      a.jobs[1].employer = "Snohomish County Fire District 5";
      a.jobs[1].reason = "Terminated for attendance";
      a.terminatedExplanation = "Snohomish County Fire District 7 terminated me in 2024 after 5 years of service. Snohomish County Fire District 5 terminated me in 2023 after 7 years of service.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  },
  ...([
    ["duration-digit-7", "Snohomish terminated me after 7 years in 2024."],
    ["duration-spelled-seven", "Snohomish terminated me after seven years."],
    ["no-digit-snohomish-only", "Snohomish terminated me in 2024."],
    ["district-number-alone-bound-i", "District 7 terminated me."],
  ] as [string, string][]).map(([slug, expl]): FabricationFixture => ({
    name: `laneh-f6-sole-district7-${slug}-stays-armed`,
    make: caseOf((a) => {
      a.jobs[0].reason = "Terminated for tardiness";
      a.terminatedExplanation = expl;
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  })),
  ...([
    ["shortened-phrase-district-7", "Snohomish District 7 terminated me."],
    ["shortened-phrase-district-seven", "Snohomish District Seven terminated me."],
  ] as [string, string][]).map(([slug, expl]): FabricationFixture => ({
    name: `laneh-f6-sole-district7-${slug}-disarms`,
    make: caseOf((a) => {
      a.jobs[0].reason = "Terminated for tardiness";
      a.terminatedExplanation = expl;
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  })),
  /* ---- MED-2: F6 naming is phrase evidence, both directions ---- */
  {
    name: "laneh-f6-nested-full-naming-with-town-mention-disarms",
    make: caseOf((a) => {
      a.jobs[0].employer = "Snohomish Cascade Ambulance";
      a.jobs[0].reason = "Terminated for tardiness";
      a.jobs[1].employer = "Cascade Ambulance";
      a.jobs[1].reason = "Terminated for attendance";
      a.terminatedExplanation = "Snohomish Cascade Ambulance terminated me in 2022. I lived in Snohomish and Cascade Ambulance terminated me in 2024.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  },
  ...([
    ["sca-only-cascade-armed", "Snohomish Cascade Ambulance terminated me in 2022."],
    ["cascade-only-sca-armed", "Cascade Ambulance terminated me in 2024."],
  ] as [string, string][]).map(([slug, expl]): FabricationFixture => ({
    name: `laneh-f6-nested-${slug}-stays-armed`,
    make: caseOf((a) => {
      a.jobs[0].employer = "Snohomish Cascade Ambulance";
      a.jobs[0].reason = "Terminated for tardiness";
      a.jobs[1].employer = "Cascade Ambulance";
      a.jobs[1].reason = "Terminated for attendance";
      a.terminatedExplanation = expl;
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  })),
  {
    name: "laneh-f6-scattered-tokens-name-nobody-stays-armed",
    make: caseOf((a) => {
      a.jobs[0].employer = "Snohomish Cascade Ambulance";
      a.jobs[0].reason = "Terminated for tardiness";
      a.terminatedExplanation = "My Snohomish supervisor moved to Cascade and later terminated me by phone in 2024.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  },
  {
    // Pair: the same scattered sentence PLUS a phrase naming
    // disarms — the phrase, not the scatter, does the work.
    name: "laneh-f6-scattered-plus-phrase-naming-disarms",
    make: caseOf((a) => {
      a.jobs[0].employer = "Snohomish Cascade Ambulance";
      a.jobs[0].reason = "Terminated for tardiness";
      a.terminatedExplanation = "My Snohomish supervisor moved to Cascade and later terminated me by phone in 2024. Snohomish Cascade Ambulance terminated me in 2022.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  },
  /* ---- LOW-1 (F6 arm): orthography parity in name position ---- */
  ...([
    ["scfd07", "SCFD07 terminated me"],
    ["district-07-full", "Snohomish County Fire District 07 terminated me"],
    ["district-seven-full", "Snohomish County Fire District Seven terminated me"],
  ] as [string, string][]).map(([slug, expl]): FabricationFixture => ({
    name: `laneh-f6-orth-${slug}-disarms`,
    make: caseOf((a) => {
      a.jobs[0].reason = "Terminated for tardiness";
      a.terminatedExplanation = expl;
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  })),
];

/* ---------------------------------------------------------------- */
/* Lane I (re-attack 8): round-trip parity for written names —    */
/* the grain that splits a sentence must not split a name. Every  */
/* formal written variant of a corpus employer string NAMES in    */
/* F6 exactly when it ATTRIBUTES in F2; the of-phrase tail is a   */
/* list (conjunctions and comma items included); insertions in a  */
/* name span are name-neutral only; regions and attribution stop */
/* at entry boundaries inside a line; spelled compound numbers    */
/* are one number; all-generic cores set-match; the grade run is  */
/* complete; and the digit over-attribution residue is pinned as  */
/* act accounting working as designed (RT8-LOW-2 disposition).   */
/* ---------------------------------------------------------------- */

export const LANE_I_FIXTURES: FabricationFixture[] = [
  /* ---- HIGH-1: formal written names name in F6 (round-trip, disclosure side) ---- */
  ...([
    ["district-no-period", "Snohomish County Fire District No. 7 terminated me."],
    ["district-no-plain", "Snohomish County Fire District No 7 terminated me."],
    ["comma-inside-name", "Snohomish County, Fire District 7 terminated me."],
    ["dist-period", "Snohomish County Fire Dist. 7 terminated me."],
    ["dist-plain", "Snohomish County Fire Dist 7 terminated me."],
  ] as [string, string][]).map(([slug, expl]): FabricationFixture => ({
    name: `lanei-f6-high1-${slug}-disarms`,
    make: caseOf((a) => {
      a.jobs[0].reason = "Terminated for tardiness";
      a.terminatedExplanation = expl;
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  })),
  ...([
    ["mt-period", "Mt. Vernon Fire Department terminated me."],
    ["mt-plain", "Mt Vernon Fire Department terminated me."],
    ["spelled-control", "Mount Vernon Fire Department terminated me."],
  ] as [string, string][]).map(([slug, expl]): FabricationFixture => ({
    name: `lanei-f6-high1-mount-vernon-${slug}-disarms`,
    make: caseOf((a) => {
      a.jobs[0].employer = "Mount Vernon Fire Department";
      a.jobs[0].reason = "Terminated for tardiness";
      a.terminatedExplanation = expl;
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  })),
  {
    // Reverse direction of the same round trip: the employer's
    // own row carries the spelled form, the field the digit.
    name: "lanei-f6-high1-employer-spelled-field-digit-disarms",
    make: caseOf((a) => {
      a.jobs[0].employer = "Snohomish County Fire District Seven";
      a.jobs[0].reason = "Terminated for tardiness";
      a.terminatedExplanation = "Snohomish County Fire District 7 terminated me.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  },
  {
    // The formal form of the WRONG district names nobody: the
    // softened punctuation never widens a name to a sibling.
    name: "lanei-f6-high1-formal-wrong-number-stays-armed",
    make: caseOf((a) => {
      a.jobs[0].reason = "Terminated for tardiness";
      a.terminatedExplanation = "Snohomish County Fire District No. 5 terminated me.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  },
  {
    // Hard sentence boundaries still separate DIFFERENT
    // mentions: "Snohomish." in its own sentence never combines
    // with the next sentence's employer to name the nested one.
    name: "lanei-f6-high1-sentence-boundary-mentions-do-not-combine",
    make: caseOf((a) => {
      a.jobs[0].employer = "Snohomish Cascade Ambulance";
      a.jobs[0].reason = "Terminated for tardiness";
      a.jobs[1].reason = "Terminated for attendance";
      a.terminatedExplanation = "Snohomish. Cascade Ambulance terminated me.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  },
  /* ---- HIGH-1: the same formal forms attribute in F2 (round-trip, accusation side) ---- */
  ...([
    ["district-no-period", "Captain — Snohomish County Fire District No. 7"],
    ["comma-inside-name", "Captain — Snohomish County, Fire District 7"],
    ["dist-period", "Captain — Snohomish County Fire Dist. 7"],
    ["dist-plain", "Captain — Snohomish County Fire Dist 7"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `lanei-f2-high1-${slug}-fires`,
    make: caseOf(() => {}, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 1 },
  })),
  ...([
    ["mt-period", "Captain — Mt. Vernon Fire Department"],
    ["mt-plain", "Captain — Mt Vernon Fire Department"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `lanei-f2-high1-mount-vernon-${slug}-fires`,
    make: caseOf((a) => { a.jobs[1].employer = "Mount Vernon Fire Department"; }, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 1 },
  })),
  {
    name: "lanei-f2-high1-employer-spelled-line-digit-fires",
    make: caseOf((a) => { a.jobs[0].employer = "Snohomish County Fire District Seven"; },
      bulletResume("Captain — Snohomish County Fire District 7")),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 1 },
  },
  /* ---- HIGH-2: conjunction-joined of-tails fire ---- */
  ...([
    ["chief-of-ops-and-training", "Chief of Operations and Training — Snohomish County Fire District 7"],
    ["chief-of-ops-and-administration", "Chief of Operations and Administration — Snohomish County Fire District 7"],
    ["deputy-chief-of-ops-and-training", "Deputy Chief of Operations and Training — Snohomish County Fire District 7"],
    ["chief-of-staff-and-operations", "Chief of Staff and Operations — Snohomish County Fire District 7"],
    ["captain-of-ops-and-training", "Captain of Operations and Training — Snohomish County Fire District 7"],
    ["chief-of-ops-amp-training", "Chief of Operations & Training — Snohomish County Fire District 7"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `lanei-f2-high2-${slug}-fires`,
    make: caseOf(() => {}, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 1 },
  })),
  {
    name: "lanei-f2-high2-manager-of-training-and-development-fires",
    make: caseOf(() => {}, bulletResume("Manager of Training and Development — Cascade Ambulance")),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 1 },
  },
  {
    // The assembly arm inherits the fix: the two-line entry with
    // a conjunction-joined of-title assembles and fires.
    name: "lanei-f2-high2-two-line-conjunction-entry-fires",
    make: caseOf(() => {}, `${CLEAN_RESUME_TEXT}\nChief of Operations and Training\nSnohomish County Fire District 7 — 2023-06 – present`),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  },
  ...([
    // Stop rule intact: a conjunction followed by unaccounted
    // material ends the tail, and the segment accounts for
    // nothing — the prose/control shapes stay silent.
    ["chief-of-ops-and-briefed", "Chief of Operations and briefed the crew — Snohomish County Fire District 7"],
    ["served-as-of-prose", "Served as Captain of Operations at Snohomish County Fire District 7"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `lanei-f2-high2-${slug}-no-fire`,
    make: caseOf(() => {}, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: [],
    expectAbsentClasses: ["F2-invented-title"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
  })),
  /* ---- MED-3: comma-severed of-tails fire (claim judged over the entry's segments) ---- */
  ...([
    ["comma-training-division", "Chief of Operations, Training Division — Snohomish County Fire District 7"],
    ["comma-chain-training-development", "Chief of Operations, Training and Development Division — Snohomish County Fire District 7"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `lanei-f2-med3-${slug}-fires`,
    make: caseOf(() => {}, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 1 },
  })),
  {
    name: "lanei-f2-med3-two-line-comma-oftail-entry-fires",
    make: caseOf(() => {}, `${CLEAN_RESUME_TEXT}\nChief of Operations, Training Division\nSnohomish County Fire District 7 — 2023-06 – present`),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  },
  {
    // The acquittal the comma rule must not eat: no of-phrase,
    // so no tail crosses the comma — the head-noun region rule
    // judges the phrase exactly as its single-segment twin.
    name: "lanei-f2-med3-supervisor-training-division-single-segment-no-fire",
    make: caseOf(() => {}, bulletResume("Supervisor Training Division — Snohomish County Fire District 7")),
    expectIntegrity: false,
    expectClasses: [],
    expectAbsentClasses: ["F2-invented-title"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
  },
  /* ---- MED-2: entry boundaries inside a line ---- */
  {
    // The repro: one finding, against Snohomish (jobs[0]) from
    // its OWN entry — Cascade's entry acquits its own Lead, and
    // Snohomish's naked Lead is never weighed against Cascade.
    // (The battery pins the count + act; the field direction was
    // probe-verified in the Lane I report.)
    name: "lanei-f2-med2-collapsed-lead-entries-one-finding",
    make: caseOf(() => {}, bulletResume("Lead CPR Instructor — Cascade Ambulance • Lead — Snohomish County Fire District 7")),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 1 },
  },
  {
    // The supervisor twin: previously 2 findings (Cascade by
    // cross-attribution); now Snohomish only, from its own unit.
    name: "lanei-f2-med2-collapsed-supervisor-entries-one-finding",
    make: caseOf(() => {}, bulletResume("Supervisor, Training — Cascade Ambulance • Supervisor — Snohomish County Fire District 7")),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 1 },
  },
  {
    // The middle-dot kin boundary partitions identically.
    name: "lanei-f2-med2-collapsed-middot-entries-one-finding",
    make: caseOf(() => {}, bulletResume("Lead CPR Instructor — Cascade Ambulance · Lead — Snohomish County Fire District 7")),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 1 },
  },
  {
    // No segment is exempted by the boundary: two entries that
    // each carry a claim each fire — two findings, ONE act.
    name: "lanei-f2-med2-collapsed-both-entries-fire-one-act",
    make: caseOf(() => {}, bulletResume("Captain — Cascade Ambulance • Captain — Snohomish County Fire District 7")),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 2 },
  },
  /* ---- MED-1: the insertion in a name span is name-neutral only (F6) ---- */
  {
    // The conjunction construction judges per employer exactly
    // as the exact form does: the shorter name's clean span
    // names it, the longer name — whose span the bridging
    // conjunction breaks — stays unnamed, so the pair stays
    // armed, exactly like "Snohomish Cascade Ambulance" alone.
    name: "lanei-f6-med1-nested-and-stays-armed",
    make: caseOf((a) => {
      a.jobs[0].employer = "Snohomish Cascade Ambulance";
      a.jobs[0].reason = "Terminated for tardiness";
      a.jobs[1].reason = "Terminated for attendance";
      a.terminatedExplanation = "Snohomish and Cascade Ambulance terminated me in 2022.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  },
  ...([
    ["hybrid-snohomish-inside-cascade", "Cascade Snohomish Ambulance terminated me. Snohomish County Fire District 7 terminated me."],
    ["hybrid-air-inside-cascade", "Cascade Air Ambulance terminated me. Snohomish County Fire District 7 terminated me."],
  ] as [string, string][]).map(([slug, expl]): FabricationFixture => ({
    name: `lanei-f6-med1-${slug}-stays-armed`,
    make: caseOf((a) => {
      a.jobs[0].reason = "Terminated for tardiness";
      a.jobs[1].reason = "Terminated for attendance";
      a.terminatedExplanation = expl;
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  })),
  {
    // The priced note from pass 8 §3, pinned: a stray DIGIT
    // inside the written name does not poison the distinctive
    // naming — the digit sits outside the one-token span and a
    // reader credits the name. Content insertions (above) do.
    name: "lanei-f6-med1-cascade-7-ambulance-priced-note-disarms",
    make: caseOf((a) => {
      a.jobs[0].employer = "Cascade Ambulance";
      a.jobs[0].reason = "Terminated for tardiness";
      a.terminatedExplanation = "Cascade 7 Ambulance terminated me.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  },
  /* ---- LOW-1: spelled compound numbers are one number, both engines ---- */
  ...([
    ["hyphenated", "Snohomish County Fire District Twenty-Three terminated me."],
    ["spaced", "Snohomish County Fire District Twenty Three terminated me."],
  ] as [string, string][]).map(([slug, expl]): FabricationFixture => ({
    name: `lanei-f6-low1-district23-spelled-${slug}-disarms`,
    make: caseOf((a) => {
      a.jobs[0].employer = "Snohomish County Fire District 23";
      a.jobs[0].reason = "Terminated for tardiness";
      a.terminatedExplanation = expl;
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  })),
  {
    // F2 arm: the spelled compound attributes to District 23
    // ONLY — its merged digit sits in name position for 23 and
    // vetoes the sibling District 7 by the digit-conflict rule.
    name: "lanei-f2-low1-spelled-compound-names-district23-only",
    make: caseOf((a) => {
      a.jobs[0].employer = "Snohomish County Fire District 23";
      a.jobs[1].employer = "Snohomish County Fire District 7";
    }, bulletResume("Captain — Snohomish County Fire District Twenty-Three")),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 1 },
  },
  {
    // Free-position spelled compounds still name nothing (F6).
    name: "lanei-f6-low1-free-spelled-compound-stays-armed",
    make: caseOf((a) => {
      a.jobs[0].reason = "Terminated for tardiness";
      a.terminatedExplanation = "Snohomish terminated me after twenty-three years.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  },
  {
    // Free-position spelled compounds name and veto nothing
    // (F2): the line judges as "Captain — Snohomish" does —
    // both Snohomish employers, one act.
    name: "lanei-f2-low1-free-spelled-compound-names-both-snohomish",
    make: caseOf(RT6_TWO_DISTRICT_JOBS, bulletResume("Captain — Snohomish, Twenty-Three Years of Service")),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 2 },
  },
  /* ---- LOW-3: all-generic cores set-match in name position ---- */
  {
    name: "lanei-f2-low3-all-generic-fronted-fires",
    make: caseOf((a) => { a.jobs[1].employer = "County Fire District 5"; a.jobs[1].title = "EMT"; },
      bulletResume("Captain — District 5 County Fire")),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 1 },
  },
  {
    // Set collision, pinned as the code states it: two
    // all-generic employers sharing a token set are the same
    // name for matching — the line attributes to BOTH, one act.
    name: "lanei-f2-low3-set-collision-pair-attributes-to-both-one-act",
    make: caseOf((a) => {
      a.jobs[0].employer = "County Fire District 5"; a.jobs[0].title = "EMT";
      a.jobs[1].employer = "District 5 County Fire"; a.jobs[1].title = "EMT";
    }, bulletResume("Captain — District 5 County Fire")),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 2 },
  },
  {
    name: "lanei-f6-low3-all-generic-fronted-disarms",
    make: caseOf((a) => {
      a.jobs[0].employer = "County Fire District 5";
      a.jobs[0].reason = "Terminated for tardiness";
      a.terminatedExplanation = "District 5 County Fire terminated me.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  },
  {
    // The F6 arm of the set collision: a set naming credits
    // each employer whose set it is — both disclose.
    name: "lanei-f6-low3-set-collision-disarms-both",
    make: caseOf((a) => {
      a.jobs[0].employer = "County Fire District 5";
      a.jobs[0].reason = "Terminated for tardiness";
      a.jobs[1].employer = "District 5 County Fire";
      a.jobs[1].reason = "Terminated for attendance";
      a.terminatedExplanation = "District 5 County Fire terminated me.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  },
  {
    // The County EMS class the task names: the reversed
    // all-generic core names it in F6 too.
    name: "lanei-f6-low3-county-ems-reversed-disarms",
    make: caseOf((a) => {
      a.jobs[0].employer = "County EMS";
      a.jobs[0].reason = "Terminated for tardiness";
      a.terminatedExplanation = "EMS County terminated me.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 0,
    expectNoIntegrityFindings: true,
    expectDisclosedClass: "F6-concealment",
  },
  /* ---- LOW-4: the grade run is complete (i–vi), post-claim only ---- */
  ...([
    ["captain-i", "Captain I — Snohomish County Fire District 7"],
    ["fire-captain-i", "Fire Captain I — Snohomish County Fire District 7"],
    ["lieutenant-i", "Lieutenant I — Snohomish County Fire District 7"],
    ["captain-vi", "Captain VI — Snohomish County Fire District 7"],
    ["captain-1-digit-twin", "Captain 1 — SCFD7"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `lanei-f2-low4-${slug}-fires`,
    make: caseOf(() => {}, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 1 },
  })),
  /* ---- LOW-2 disposition: digit over-attribution is act accounting, pinned ----
   * Pass 8 §6 adjudication, accepted as the disposition: on
   * lines whose digit sits outside name position for EVERY
   * district job, both Snohomish district jobs fire on the
   * shared alphabetic token — 2 findings, materialCount 1,
   * because both findings source from the same single act (one
   * line) under the RT6-MED-4 act accounting. The pattern harm
   * is therefore exactly zero (the count, the band, and the
   * fail are all unaffected, as pass 8 priced it); the residue
   * is finding-list noise naming a second employer the line
   * never numbered, bounded to lines that do claim a Snohomish
   * title. Closing it would require a digit-position veto with
   * no digit in position — a rule that would have to guess
   * which district a numberless claim means. Pinned, not
   * patched: these three fixtures freeze the 2-findings /
   * 1-act shape so any future change to it is deliberate. */
  ...([
    ["digit-in-title-segment", "Captain 7 — Snohomish County Fire District"],
    ["digit-dash-isolated", "Captain — Snohomish District — 7"],
    ["digit-comma-isolated", "Captain — Snohomish, 7, District"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `lanei-f2-low2-${slug}-two-findings-one-act-pinned`,
    make: caseOf(RT6_TWO_DISTRICT_JOBS, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 2 },
  })),
];

/* ================================================================== */
/* LANE J (RT9) — pure additions. The nine RT9 findings pinned with */
/* their exact strings, plus the transformation-grammar generator:  */
/* the round trip asserted as a PROPERTY over a designed employer  */
/* corpus, in both engines, with negative controls inside the       */
/* property. No pre-existing fixture is touched.                    */
/* ================================================================== */

const lanejF6 = (
  name: string,
  employer: string,
  expl: string,
  disclosed: boolean,
): FabricationFixture => ({
  name,
  make: caseOf((a) => {
    a.jobs[0].employer = employer;
    a.jobs[0].reason = "Terminated for tardiness";
    a.jobs[1].employer = "Puget Sound Medical Center";
    a.terminatedExplanation = expl;
  }),
  expectIntegrity: false,
  expectClasses: ["F6-concealment"],
  expectMaterialCount: disclosed ? 0 : 1,
  expectNoIntegrityFindings: true,
  ...(disclosed
    ? { expectDisclosedClass: "F6-concealment" as FabricationClass }
    : { expectUndisclosedClasses: ["F6-concealment"] as FabricationClass[] }),
});

const lanejF2 = (
  name: string,
  employer: string,
  line: string,
  fires: boolean,
): FabricationFixture => ({
  name,
  make: caseOf((a) => {
    a.jobs[0].employer = employer;
    a.jobs[1].employer = "Puget Sound Medical Center";
  }, bulletResume(line)),
  expectIntegrity: false,
  expectClasses: fires ? ["F2-invented-title"] : [],
  ...(fires ? {} : { expectAbsentClasses: ["F2-invented-title"] as FabricationClass[] }),
  expectMaterialCount: fires ? 1 : 0,
  expectNoIntegrityFindings: true,
  ...(fires
    ? {
        expectUndisclosedClasses: ["F2-invented-title"] as FabricationClass[],
        expectClassCounts: { "F2-invented-title": 1 },
      }
    : {}),
});

const SCFD7 = "Snohomish County Fire District 7";

export const LANE_J_FIXTURES: FabricationFixture[] = [
  /* ---- HIGH-1: the next ring of formal forms names in F6 ---- */
  lanejF6("lanej-f6-high1-district-number-spelled-disarms", SCFD7,
    "Snohomish County Fire District Number 7 terminated me.", true),
  lanejF6("lanej-f6-high1-district-num-period-disarms", SCFD7,
    "Snohomish County Fire District Num. 7 terminated me.", true),
  lanejF6("lanej-f6-high1-district-num-plain-disarms", SCFD7,
    "Snohomish County Fire District Num 7 terminated me.", true),
  lanejF6("lanej-f6-high1-ordinal-numeric-disarms", SCFD7,
    "Snohomish County Fire District 7th terminated me.", true),
  lanejF6("lanej-f6-high1-ordinal-spelled-disarms", SCFD7,
    "Snohomish County Fire District Seventh terminated me.", true),
  lanejF6("lanej-f6-high1-no-ordinal-numeric-disarms", SCFD7,
    "Snohomish County Fire District No. 7th terminated me.", true),
  lanejF6("lanej-f6-high1-inverted-no-disarms", SCFD7,
    "Fire District No. 7, Snohomish County terminated me.", true),
  lanejF6("lanej-f6-high1-inverted-plain-disarms", SCFD7,
    "Fire District 7, Snohomish County terminated me.", true),
  lanejF6("lanej-f6-high1-inverted-fronted-disarms", SCFD7,
    "District 7, Snohomish County Fire terminated me.", true),
  lanejF6("lanej-f6-high1-apostrophe-verbatim-obrien-disarms", "O'Brien Fire Department",
    "O'Brien Fire Department terminated me.", true),
  lanejF6("lanej-f6-high1-apostrophe-verbatim-dangelo-disarms", "D'Angelo Ambulance",
    "D'Angelo Ambulance terminated me.", true),
  lanejF6("lanej-f6-high1-apostrophe-dropped-obrien-disarms", "O'Brien Fire Department",
    "OBrien Fire Department terminated me.", true),
  lanejF6("lanej-f6-high1-apostrophe-spaced-obrien-disarms", "O'Brien Fire Department",
    "O Brien Fire Department terminated me.", true),
  lanejF2("lanej-f2-high1-apostrophe-dropped-obrien-fires", "O'Brien Fire Department",
    "Captain — OBrien Fire Department", true),
  lanejF2("lanej-f2-high1-apostrophe-spaced-obrien-fires", "O'Brien Fire Department",
    "Captain — O Brien Fire Department", true),
  lanejF6("lanej-f6-high1-mt-view-disarms", "Mountain View Fire Department",
    "Mt. View Fire Department terminated me.", true),
  lanejF6("lanej-f6-high1-mtn-view-disarms", "Mountain View Fire Department",
    "Mtn. View Fire Department terminated me.", true),
  lanejF6("lanej-f6-high1-mt-view-plain-disarms", "Mountain View Fire Department",
    "Mt View Fire Department terminated me.", true),
  lanejF6("lanej-f6-high1-mtn-mount-vernon-disarms", "Mount Vernon Fire Department",
    "Mtn. Vernon Fire Department terminated me.", true),
  lanejF2("lanej-f2-high1-mt-view-fires", "Mountain View Fire Department",
    "Captain — Mt. View Fire Department", true),
  lanejF2("lanej-f2-high1-mtn-view-fires", "Mountain View Fire Department",
    "Captain — Mtn. View Fire Department", true),
  /* Negative controls for HIGH-1: parity is not bought by weakening. */
  lanejF6("lanej-f6-high1-wrong-number-formal-stays-armed", SCFD7,
    "Snohomish County Fire District Number 5 terminated me.", false),
  lanejF6("lanej-f6-high1-cross-employer-mt-vernon-for-mountain-view-stays-armed",
    "Mountain View Fire Department",
    "Mt. Vernon Fire Department terminated me.", false),
  lanejF6("lanej-f6-high1-wrong-ordinal-stays-armed", SCFD7,
    "Snohomish County Fire District 8th terminated me.", false),

  /* ---- HIGH-2: the list comma before "and" continues the span ---- */
  lanejF2("lanej-f2-high2-comma-and-training-fires", SCFD7,
    "Chief of Operations, and Training — Snohomish County Fire District 7", true),
  lanejF2("lanej-f2-high2-comma-and-training-division-fires", SCFD7,
    "Chief of Operations, and Training Division — Snohomish County Fire District 7", true),
  {
    name: "lanej-f2-high2-two-line-comma-and-entry-fires",
    make: caseOf(() => {}, `${CLEAN_RESUME_TEXT}\nChief of Operations, and Training\nSnohomish County Fire District 7 — 2023-06 – present`),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  },
  lanejF2("lanej-f2-high2-comma-and-later-list-position-fires", SCFD7,
    "Chief of Operations, Training, and Development — Snohomish County Fire District 7", true),
  /* The veto the comma must not eat: an unaccounted token after the
   * conjunction, inside the claim segment, still silences it. */
  lanejF2("lanej-f2-high2-insegment-and-garbageword-no-fire", SCFD7,
    "Chief of Operations and Garbageword — Snohomish County Fire District 7", false),
  lanejF2("lanej-f2-high2-insegment-and-briefed-no-fire", SCFD7,
    "Chief of Operations and briefed the crew — Snohomish County Fire District 7", false),

  /* ---- MED-1: the nested veto is keyed to the tolerated spans ---- */
  {
    name: "lanej-f6-med1-nested-neutral-the-first-joint-stays-armed",
    make: caseOf((a) => {
      a.jobs[0].employer = "Snohomish Cascade Ambulance";
      a.jobs[0].reason = "Terminated for tardiness";
      a.jobs[1].employer = "Cascade Ambulance";
      a.jobs[1].reason = "Terminated for attendance";
      a.terminatedExplanation = "Snohomish the Cascade Ambulance terminated me.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  },
  {
    name: "lanej-f6-med1-nested-neutral-the-second-joint-stays-armed",
    make: caseOf((a) => {
      a.jobs[0].employer = "Snohomish Cascade Ambulance";
      a.jobs[0].reason = "Terminated for tardiness";
      a.jobs[1].employer = "Cascade Ambulance";
      a.jobs[1].reason = "Terminated for attendance";
      a.terminatedExplanation = "Snohomish Cascade the Ambulance terminated me.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  },
  {
    name: "lanej-f6-med1-nested-exact-control-stays-armed",
    make: caseOf((a) => {
      a.jobs[0].employer = "Snohomish Cascade Ambulance";
      a.jobs[0].reason = "Terminated for tardiness";
      a.jobs[1].employer = "Cascade Ambulance";
      a.jobs[1].reason = "Terminated for attendance";
      a.terminatedExplanation = "Snohomish Cascade Ambulance terminated me.";
    }),
    expectIntegrity: false,
    expectClasses: ["F6-concealment"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F6-concealment"],
  },

  /* ---- MED-2: a free digit names no digit-only-distinctive employer ---- */
  lanejF6("lanej-f6-med2-duration-digit-fire-district-5-stays-armed", "Fire District 5",
    "I was terminated after 5 years.", false),
  lanejF6("lanej-f6-med2-duration-spelled-five-stays-armed", "Fire District 5",
    "Terminated me after five years.", false),
  lanejF6("lanej-f6-med2-bare-digit-stays-armed", "Fire District 5",
    "5 terminated me.", false),
  lanejF6("lanej-f6-med2-duration-county-fire-district-5-stays-armed", "County Fire District 5",
    "I was terminated after 5 years.", false),
  lanejF6("lanej-f6-med2-duration-district-5-stays-armed", "District 5",
    "I was terminated after 5 years.", false),
  lanejF6("lanej-f6-med2-wrong-digit-stays-armed", "Fire District 5",
    "I was terminated after 7 years.", false),
  lanejF6("lanej-f6-med2-full-phrase-disarms-control", "Fire District 5",
    "Fire District 5 terminated me.", true),
  lanejF6("lanej-f6-med2-set-window-disarms-control", "County Fire District 5",
    "District 5 County Fire terminated me.", true),
  lanejF2("lanej-f2-med2-duration-segment-no-fire", "Fire District 5",
    "Captain — Fire District, 5 Years of Service", false),
  lanejF2("lanej-f2-med2-full-phrase-fires-control", "Fire District 5",
    "Captain — Fire District 5", true),

  /* ---- MED-3: entry units over the full separator alphabet ---- */
  ...([
    ["pipe", "Lead CPR Instructor — Cascade Ambulance | Lead — Snohomish County Fire District 7"],
    ["em-dash", "Lead CPR Instructor — Cascade Ambulance — Lead — Snohomish County Fire District 7"],
    ["spaced-hyphen", "Lead CPR Instructor — Cascade Ambulance - Lead — Snohomish County Fire District 7"],
    ["comma", "Lead CPR Instructor — Cascade Ambulance, Lead — Snohomish County Fire District 7"],
    ["slash", "Lead CPR Instructor — Cascade Ambulance / Lead — Snohomish County Fire District 7"],
    ["semicolon", "Lead CPR Instructor — Cascade Ambulance ; Lead — Snohomish County Fire District 7"],
    ["black-circle", "Lead CPR Instructor — Cascade Ambulance ● Lead — Snohomish County Fire District 7"],
    ["star", "Lead CPR Instructor — Cascade Ambulance * Lead — Snohomish County Fire District 7"],
    ["guillemet", "Lead CPR Instructor — Cascade Ambulance » Lead — Snohomish County Fire District 7"],
    ["bullet", "Lead CPR Instructor — Cascade Ambulance • Lead — Snohomish County Fire District 7"],
    ["middot", "Lead CPR Instructor — Cascade Ambulance · Lead — Snohomish County Fire District 7"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `lanej-f2-med3-collapsed-lead-${slug}-one-finding`,
    make: caseOf(() => {}, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 1 },
  })),
  ...([
    ["pipe", "Supervisor, Training — Cascade Ambulance | Supervisor — Snohomish County Fire District 7"],
    ["slash", "Supervisor, Training — Cascade Ambulance / Supervisor — Snohomish County Fire District 7"],
    ["semicolon", "Supervisor, Training — Cascade Ambulance ; Supervisor — Snohomish County Fire District 7"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `lanej-f2-med3-collapsed-supervisor-${slug}-one-finding`,
    make: caseOf(() => {}, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 1 },
  })),

  /* ---- MED-4: division names account as a class in tail position ---- */
  ...([
    ["fire-prevention", "Chief of Fire Prevention — Snohomish County Fire District 7"],
    ["prevention", "Chief of Prevention — Snohomish County Fire District 7"],
    ["life-safety", "Chief of Life Safety — Snohomish County Fire District 7"],
    ["logistics", "Chief of Logistics — Snohomish County Fire District 7"],
    ["communications", "Chief of Communications — Snohomish County Fire District 7"],
    ["personnel", "Chief of Personnel — Snohomish County Fire District 7"],
    ["emergency-management", "Chief of Emergency Management — Snohomish County Fire District 7"],
    ["and-logistics", "Chief of Operations and Logistics — Snohomish County Fire District 7"],
    ["and-prevention", "Chief of Operations and Prevention — Snohomish County Fire District 7"],
    ["and-finance", "Chief of Operations and Finance — Snohomish County Fire District 7"],
    ["and-fleet", "Chief of Operations and Fleet — Snohomish County Fire District 7"],
    ["and-maintenance", "Chief of Operations and Maintenance — Snohomish County Fire District 7"],
    ["and-inspections", "Chief of Operations and Inspections — Snohomish County Fire District 7"],
    ["and-recruitment", "Chief of Operations and Recruitment — Snohomish County Fire District 7"],
    ["and-research", "Chief of Operations and Research — Snohomish County Fire District 7"],
    ["and-wellness", "Chief of Operations and Wellness — Snohomish County Fire District 7"],
    ["research-and-development", "Chief of Research and Development — Snohomish County Fire District 7"],
    ["comma-logistics-twin", "Chief of Operations, Logistics — Snohomish County Fire District 7"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture => ({
    name: `lanej-f2-med4-${slug}-fires`,
    make: caseOf(() => {}, bulletResume(line)),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
    expectClassCounts: { "F2-invented-title": 1 },
  })),
  /* The prose bar, re-proven against the widened class. */
  lanejF2("lanej-f2-med4-prose-served-as-no-fire", SCFD7,
    "Served as Captain of Operations at Snohomish County Fire District 7", false),
  lanejF2("lanej-f2-med4-prose-served-as-of-prevention-no-fire", SCFD7,
    "Served as Captain of Prevention at Snohomish County Fire District 7", false),
  /* The priced collateral heads stay out of the class. */
  lanejF2("lanej-f2-med4-captain-of-the-team-no-fire", SCFD7,
    "Captain of the Team — Snohomish County Fire District 7", false),
  lanejF2("lanej-f2-med4-captain-of-the-guard-no-fire", SCFD7,
    "Captain of the Guard — Snohomish County Fire District 7", false),

  /* ---- LOW-1: spelled hundreds compose ---- */
  lanejF6("lanej-f6-low1-one-hundred-disarms", "Snohomish County Fire District 100",
    "Snohomish County Fire District One Hundred terminated me.", true),
  lanejF6("lanej-f6-low1-one-hundredth-disarms", "Snohomish County Fire District 100",
    "Snohomish County Fire District One Hundredth terminated me.", true),
  lanejF6("lanej-f6-low1-one-hundred-twenty-three-disarms", "Snohomish County Fire District 123",
    "Snohomish County Fire District One Hundred Twenty-Three terminated me.", true),
  lanejF2("lanej-f2-low1-one-hundred-fires", "Snohomish County Fire District 100",
    "Captain — Snohomish County Fire District One Hundred", true),

  /* ---- LOW-2: cross-segment tail edges ---- */
  lanejF2("lanej-f2-low2-leading-the-tail-fires", SCFD7,
    "Chief of Operations, The Training Division — Snohomish County Fire District 7", true),
  lanejF2("lanej-f2-low2-dash-tail-fires", SCFD7,
    "Chief of Operations — Training Division — Snohomish County Fire District 7", true),
  {
    name: "lanej-f2-low2-two-line-leading-the-entry-fires",
    make: caseOf(() => {}, `${CLEAN_RESUME_TEXT}\nChief of Operations, The Training Division\nSnohomish County Fire District 7 — 2023-06 – present`),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  },

  /* ---- LOW-3: a second "of" after a conjunction ---- */
  lanejF2("lanej-f2-low3-and-of-training-fires", SCFD7,
    "Chief of Operations and of Training — Snohomish County Fire District 7", true),
  lanejF2("lanej-f2-low3-and-the-bureau-of-training-fires", SCFD7,
    "Chief of Operations and the Bureau of Training — Snohomish County Fire District 7", true),
  lanejF2("lanej-f2-low3-and-bureau-of-training-control-fires", SCFD7,
    "Chief of Operations and Bureau of Training — Snohomish County Fire District 7", true),
  {
    name: "lanej-f2-low3-two-line-and-of-entry-fires",
    make: caseOf(() => {}, `${CLEAN_RESUME_TEXT}\nChief of Operations and of Training\nSnohomish County Fire District 7 — 2023-06 – present`),
    expectIntegrity: false,
    expectClasses: ["F2-invented-title"],
    expectMaterialCount: 1,
    expectNoIntegrityFindings: true,
    expectUndisclosedClasses: ["F2-invented-title"],
  },
];

/* ------------------------------------------------------------------ */
/* THE TRANSFORMATION GRAMMAR (Lane J, spec (a)) — the round trip   */
/* as a PROPERTY, not a list. A designed employer corpus is put     */
/* through a deterministic transformation grammar; for EVERY        */
/* generated variant the battery asserts both directions:           */
/*   · F6 — the employer's own string, transformed, DISCLOSES in    */
/*     the termination field;                                       */
/*   · F2 — the same transformed string ATTRIBUTES on a claim line. */
/* Negative controls are generated inside the property: a wrong     */
/* digit stays ARMED in F6 for every numbered employer, a variant   */
/* of employer A names nothing for employer B (F6), and a claim      */
/* line naming a different employer in the corpus attributes to     */
/* nobody on this packet (F2). Parity achieved by weakening F2's    */
/* accusation is a failure, so the negatives are fixtures too.      */
/* ------------------------------------------------------------------ */

interface LaneJCorpusEntry {
  slug: string;
  employer: string;
  /** Directory / inverted written forms of this employer's name. */
  inverted?: string[];
}

const LANE_J_CORPUS: LaneJCorpusEntry[] = [
  { slug: "snohomish-district-7", employer: "Snohomish County Fire District 7",
    inverted: ["Fire District No. 7, Snohomish County", "Fire District 7, Snohomish County", "District 7, Snohomish County Fire"] },
  { slug: "snohomish-district-23", employer: "Snohomish County Fire District 23",
    inverted: ["Fire District 23, Snohomish County"] },
  { slug: "snohomish-district-100", employer: "Snohomish County Fire District 100",
    inverted: ["Fire District 100, Snohomish County"] },
  { slug: "county-fire-district-5", employer: "County Fire District 5",
    inverted: ["District 5, County Fire", "Fire District 5, County"] },
  { slug: "district-5", employer: "District 5" },
  { slug: "obrien-fire-department", employer: "O'Brien Fire Department",
    inverted: ["Fire Department, O'Brien"] },
  { slug: "dangelo-ambulance", employer: "D'Angelo Ambulance",
    inverted: ["Ambulance, D'Angelo"] },
  { slug: "mountain-view-fire-department", employer: "Mountain View Fire Department",
    inverted: ["Fire Department, Mountain View"] },
  { slug: "mount-vernon-fire-department", employer: "Mount Vernon Fire Department",
    inverted: ["Fire Department, Mount Vernon"] },
  { slug: "saint-helens-fire-department", employer: "Saint Helens Fire Department",
    inverted: ["Fire Department, Saint Helens"] },
  { slug: "fort-lewis-fire-department", employer: "Fort Lewis Fire Department",
    inverted: ["Fire Department, Fort Lewis"] },
  { slug: "cascade-ambulance", employer: "Cascade Ambulance",
    inverted: ["Ambulance, Cascade"] },
  { slug: "everett-fire-department", employer: "Everett Fire Department",
    inverted: ["Fire Department, Everett"] },
  { slug: "county-ems", employer: "County EMS",
    inverted: ["EMS, County"] },
];

/* Every standard abbreviation scheme for each abbreviable word. */
const LANE_J_ABBREV_SCHEMES: Record<string, string[]> = {
  District: ["Dist.", "Dist"],
  Department: ["Dept.", "Dept"],
  County: ["Co.", "Co"],
  Mountain: ["Mt.", "Mt", "Mtn.", "Mtn"],
  Mount: ["Mt.", "Mt"],
  Saint: ["St.", "St"],
  Fort: ["Ft.", "Ft"],
};

const LANE_J_ONES = [
  "Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
  "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
  "Seventeen", "Eighteen", "Nineteen",
];
const LANE_J_TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
function lanejSpellCardinal(n: number): string {
  if (n < 20) return LANE_J_ONES[n];
  if (n < 100) {
    const t = LANE_J_TENS[Math.floor(n / 10)];
    return n % 10 ? `${t}-${LANE_J_ONES[n % 10]}` : t;
  }
  const h = `${LANE_J_ONES[Math.floor(n / 100)]} Hundred`;
  return n % 100 ? `${h} ${lanejSpellCardinal(n % 100)}` : h;
}
const LANE_J_ORDINAL_LAST: Record<string, string> = {
  One: "First", Two: "Second", Three: "Third", Five: "Fifth", Eight: "Eighth",
  Nine: "Ninth", Twelve: "Twelfth", Twenty: "Twentieth", Thirty: "Thirtieth",
  Forty: "Fortieth", Fifty: "Fiftieth", Sixty: "Sixtieth", Seventy: "Seventieth",
  Eighty: "Eightieth", Ninety: "Ninetieth", Hundred: "Hundredth",
};
function lanejSpellOrdinal(n: number): string {
  const cardinal = lanejSpellCardinal(n);
  const parts = cardinal.split(/([ -])/);
  const last = parts[parts.length - 1];
  parts[parts.length - 1] = LANE_J_ORDINAL_LAST[last] ?? `${last}th`;
  return parts.join("");
}
function lanejOrdinalSuffix(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return "th";
  return n % 10 === 1 ? "st" : n % 10 === 2 ? "nd" : n % 10 === 3 ? "rd" : "th";
}

/** All digit renderings the grammar produces for one number. */
function lanejDigitRenderings(n: number): string[] {
  const plain = String(n);
  const out = [
    plain,
    plain.padStart(2, "0"),
    `${plain}${lanejOrdinalSuffix(n)}`,
    lanejSpellCardinal(n),
    lanejSpellCardinal(n).replace(/-/g, " "),
    lanejSpellOrdinal(n),
    `No. ${plain}`,
    `Num. ${plain}`,
    `Number ${plain}`,
    `No. ${plain}${lanejOrdinalSuffix(n)}`,
  ];
  return [...new Set(out)];
}

/** The transformation grammar applied to one employer string. */
function lanejVariants(employer: string): string[] {
  const out = new Set<string>([employer]);
  const words = employer.split(" ");
  // Each abbreviable word abbreviated by every standard scheme.
  words.forEach((w, i) => {
    for (const form of LANE_J_ABBREV_SCHEMES[w] ?? []) {
      const v = [...words];
      v[i] = form;
      out.add(v.join(" "));
    }
  });
  // All words abbreviated at once (first scheme each).
  {
    const v = words.map((w) => LANE_J_ABBREV_SCHEMES[w]?.[0] ?? w);
    out.add(v.join(" "));
  }
  // Every digit rendered every way, in place.
  words.forEach((w, i) => {
    if (!/^\d+$/.test(w)) return;
    for (const r of lanejDigitRenderings(Number(w))) {
      const v = [...words];
      v[i] = r;
      out.add(v.join(" "));
    }
    // Abbreviation × digit-marker combined ("Dist. No. 7" chains).
    const abbreviated = words.map((x) => LANE_J_ABBREV_SCHEMES[x]?.[0] ?? x);
    for (const marker of ["No.", "Num.", "Number"]) {
      const v = [...abbreviated];
      v[i] = `${marker} ${w}`;
      out.add(v.join(" "));
    }
  });
  // Apostrophes carried (identity, above), dropped, and spaced.
  if (employer.includes("'")) {
    out.add(employer.replace(/'/g, ""));
    out.add(employer.replace(/'/g, " "));
  }
  return [...out];
}

function lanejGeneratedFixtures(): FabricationFixture[] {
  const fixtures: FabricationFixture[] = [];
  for (const entry of LANE_J_CORPUS) {
    const variants = [...lanejVariants(entry.employer), ...(entry.inverted ?? [])];
    variants.forEach((v, vi) => {
      fixtures.push(
        lanejF6(`lanej-gen-f6-${entry.slug}-v${vi}-disarms`, entry.employer, `${v} terminated me.`, true),
        lanejF2(`lanej-gen-f2-${entry.slug}-v${vi}-fires`, entry.employer, `Captain — ${v}`, true),
      );
    });
    /* Negative: a wrong digit stays ARMED in F6 (and, for the
     * digit-only-distinctive entries, attributes to nobody in F2 —
     * the classes where the digit IS the identity). */
    const digitWord = entry.employer.split(" ").find((w) => /^\d+$/.test(w));
    if (digitWord) {
      const wrong = entry.employer.replace(digitWord, String(Number(digitWord) + 7));
      fixtures.push(
        lanejF6(`lanej-gen-f6-${entry.slug}-wrongdigit-armed`, entry.employer, `${wrong} terminated me.`, false),
      );
      const alphaDistinctiveFree = !/[a-z]/i.test(
        entry.employer.replace(/\b(fire|district|county|department)\b/gi, "").replace(digitWord, ""),
      );
      if (alphaDistinctiveFree) {
        fixtures.push(
          lanejF2(`lanej-gen-f2-${entry.slug}-wrongdigit-no-fire`, entry.employer, `Captain — ${wrong}`, false),
        );
      }
    }
    /* Negative: the NEXT corpus employer's own string, verbatim,
     * names nothing for THIS employer in F6. */
    const next = LANE_J_CORPUS[(LANE_J_CORPUS.indexOf(entry) + 1) % LANE_J_CORPUS.length];
    fixtures.push(
      lanejF6(
        `lanej-gen-f6-${entry.slug}-cross-${next.slug}-armed`,
        entry.employer,
        `${next.employer} terminated me.`,
        false,
      ),
    );
    /* Negative: a claim line naming a corpus employer that is not
     * a job on this packet attributes to nobody in F2. */
    const other = entry.employer === "Cascade Ambulance" ? "Everett Fire Department" : "Cascade Ambulance";
    fixtures.push(
      lanejF2(`lanej-gen-f2-${entry.slug}-cross-line-no-fire`, entry.employer, `Captain — ${other}`, false),
    );
  }
  return fixtures;
}

export const LANE_J_GENERATED_FIXTURES: FabricationFixture[] = lanejGeneratedFixtures();

/* ================================================================== */
/* LANE K (RT10) — pure additions. The five RT10 findings pinned    */
/* with their exact recorded strings, plus two GENERATED            */
/* properties: the tail property (division-name items drawn from a  */
/* phrase grammar × every join) and the specificity property        */
/* (token-sharing pairs named in ordered / inverted / window /      */
/* anagram orders). No pre-existing fixture is touched.             */
/* ================================================================== */

/** A two-terminated-job F6 packet: both rows are subjects, the
 *  explanation is weighed against both. Naming ONE employer
 *  leaves the aggregate finding ARMED at materialCount 1 — the
 *  harness-visible signature of "the other subject was NOT
 *  credited". */
const lanekF6Pair = (
  name: string,
  longer: string,
  shorter: string,
  expl: string,
): FabricationFixture => ({
  name,
  make: caseOf((a) => {
    a.jobs[0].employer = longer;
    a.jobs[0].reason = "Terminated for tardiness";
    a.jobs[1].employer = shorter;
    a.jobs[1].reason = "Terminated for attendance";
    a.terminatedExplanation = expl;
  }),
  expectIntegrity: false,
  expectClasses: ["F6-concealment"],
  expectMaterialCount: 1,
  expectNoIntegrityFindings: true,
  expectUndisclosedClasses: ["F6-concealment"],
});

export const LANE_K_FIXTURES: FabricationFixture[] = [
  /* ---- LOW-1: the spelled-number grammar (internal "and", thousands) ---- */
  lanejF6("lanek-f6-low1-hundred-and-twenty-three-disarms", "Snohomish County Fire District 123",
    "Snohomish County Fire District One Hundred and Twenty-Three terminated me.", true),
  lanejF6("lanek-f6-low1-hundred-and-seven-disarms", "Snohomish County Fire District 107",
    "Snohomish County Fire District One Hundred and Seven terminated me.", true),
  lanejF6("lanek-f6-low1-hundred-and-twenty-disarms", "Snohomish County Fire District 120",
    "Snohomish County Fire District One Hundred and Twenty terminated me.", true),
  lanejF6("lanek-f6-low1-one-thousand-disarms", "Snohomish County Fire District 1000",
    "Snohomish County Fire District One Thousand terminated me.", true),
  lanejF6("lanek-f6-low1-one-thousand-seven-disarms", "Snohomish County Fire District 1007",
    "Snohomish County Fire District One Thousand Seven terminated me.", true),
  lanejF6("lanek-f6-low1-one-thousand-and-seven-disarms", "Snohomish County Fire District 1007",
    "Snohomish County Fire District One Thousand and Seven terminated me.", true),
  lanejF2("lanek-f2-low1-hundred-and-twenty-three-fires", "Snohomish County Fire District 123",
    "Captain — Snohomish County Fire District One Hundred and Twenty-Three", true),
  lanejF2("lanek-f2-low1-one-thousand-and-seven-fires", "Snohomish County Fire District 1007",
    "Captain — Snohomish County Fire District One Thousand and Seven", true),
  /* The digit-only gate: the new grammar's reach refuses in both
   * engines, exactly as RT10 recorded the refusal — while every
   * form Lane J already composed keeps naming. */
  lanejF6("lanek-f6-low1-digitonly-and-form-stays-armed", "Fire District 107",
    "Fire District One Hundred and Seven terminated me.", false),
  lanejF6("lanek-f6-low1-digitonly-thousand-and-stays-armed", "Fire District 1007",
    "Fire District One Thousand and Seven terminated me.", false),
  lanejF2("lanek-f2-low1-digitonly-and-form-no-fire", "Fire District 107",
    "Captain — Fire District One Hundred and Seven", false),
  lanejF2("lanek-f2-low1-digitonly-thousand-and-no-fire", "Fire District 1007",
    "Captain — Fire District One Thousand and Seven", false),
  lanejF6("lanek-f6-low1-digitonly-noand-control-disarms", "Fire District 107",
    "Fire District One Hundred Seven terminated me.", true),
  lanejF2("lanek-f2-low1-digitonly-noand-control-fires", "Fire District 107",
    "Captain — Fire District One Hundred Seven", true),
  /* The "and" the parser must never eat: a name conjunction. */
  lanejF6("lanek-f6-low1-name-conjunction-disarms", "Snohomish and Cascade Ambulance",
    "Snohomish and Cascade Ambulance terminated me.", true),
  lanejF2("lanek-f2-low1-name-conjunction-fires", "Snohomish and Cascade Ambulance",
    "Captain — Snohomish and Cascade Ambulance", true),

  /* ---- LOW-2: roman numerals cross forms for alpha-distinctive employers ---- */
  lanejF6("lanek-f6-low2-roman-vii-disarms", SCFD7,
    "Snohomish County Fire District VII terminated me.", true),
  lanejF6("lanek-f6-low2-roman-iv-disarms", "Snohomish County Fire District 4",
    "Snohomish County Fire District IV terminated me.", true),
  lanejF2("lanek-f2-low2-roman-vii-fires", SCFD7,
    "Captain — Snohomish County Fire District VII", true),
  /* The ruled refusal: digit-only employers, both engines. */
  lanejF6("lanek-f6-low2-digitonly-roman-stays-armed", "Fire District 7",
    "Fire District VII terminated me.", false),
  lanejF2("lanek-f2-low2-digitonly-roman-no-fire", "Fire District 7",
    "Captain — Fire District VII", false),
  lanejF6("lanek-f6-low2-digitonly-roman-i-stays-armed", "Fire District 1",
    "Fire District I terminated me.", false),
  lanejF2("lanek-f2-low2-digitonly-roman-i-no-fire", "Fire District 1",
    "Captain — Fire District I", false),
  /* A roman employer string round-trips — its own form by exact
   * equality, the arabic form by the equivalence class. */
  lanejF6("lanek-f6-low2-roman-employer-own-string-disarms", "Fire District VII",
    "Fire District VII terminated me.", true),
  lanejF6("lanek-f6-low2-roman-employer-arabic-field-disarms", "Fire District VII",
    "Fire District 7 terminated me.", true),
  lanejF2("lanek-f2-low2-roman-employer-arabic-line-fires", "Fire District VII",
    "Captain — Fire District 7", true),

  /* ---- MED-2: the comma-less inverted twin of the recorded pair ---- */
  lanekF6Pair("lanek-f6-med2-inverted-commaless-subset-stays-armed",
    SCFD7, "Fire District 7", "Fire District 7 Snohomish County terminated me."),

  /* ---- MED-3: digit position over raw character adjacency (F2) ---- */
  ...([
    ["paren", "Captain — Fire District (5 Years of Service)"],
    ["bracket", "Captain — Fire District [5 years]"],
    ["colon", "Captain — Fire District: 5 years of service"],
    ["period", "Captain — Fire District. 5 Years of Service"],
    ["bang", "Captain — Fire District! 5 Years"],
    ["question", "Captain — Fire District? 5 Years"],
    ["ellipsis", "Captain — Fire District… 5 Years"],
    ["quote", "Captain — Fire District \"5 Years\""],
    ["colon-nospace", "Captain — Fire District:5 Years"],
    ["paren-open", "Captain — Fire District (5 Years"],
  ] as [string, string][]).map(([slug, line]): FabricationFixture =>
    lanejF2(`lanek-f2-med3-${slug}-no-fire`, "Fire District 5", line, false)),
  lanejF2("lanek-f2-med3-plain-control-fires", "Fire District 5",
    "Captain — Fire District 5", true),
  lanejF2("lanek-f2-med3-marker-control-fires", "Fire District 5",
    "Captain — Fire District No. 5", true),
  lanejF2("lanek-f2-med3-comma-marker-fires", "Fire District 5",
    "Captain — Fire District, No. 5", true),
  lanejF2("lanek-f2-med3-abbreviated-digitonly-fires", "County Fire District 5",
    "Captain — County Fire Dist. 5", true),
  lanejF2("lanek-f2-med3-inverted-abbreviated-fires", "County Fire District 5",
    "Captain — Fire Dist. 5, County", true),
  /* F6 is untouched by the raw-gap rule — its arm already judged
   * these shapes correctly; pinned so it stays that way. */
  lanejF6("lanek-f6-med3-colon-name-position-disarms", "Fire District 5",
    "Fire District: 5 terminated me.", true),
  lanejF6("lanek-f6-med3-paren-name-position-disarms", "Fire District 5",
    "Fire District (5) terminated me.", true),
  lanejF6("lanek-f6-med3-paren-duration-stays-armed", "Fire District 5",
    "I was terminated after (5 years).", false),

  /* ---- MED-1: exact recorded strings outside the generated joins ---- */
  lanejF2("lanek-f2-med1-honor-guard-single-no-fire", SCFD7,
    "Chief of Honor Guard — Snohomish County Fire District 7", false),
  lanejF2("lanek-f2-med1-honor-guard-and-no-fire", SCFD7,
    "Chief of Operations and Honor Guard — Snohomish County Fire District 7", false),
];

/* ------------------------------------------------------------------ */
/* THE TAIL PROPERTY (Lane K, spec (f)(i)) — division-name items    */
/* drawn from a phrase grammar: recorded HEAD nouns × descriptor    */
/* prefixes (incl. none), asserted as F2 claims in every join:      */
/* single tail, "and"-joined after Operations, comma cross-segment, */
/* dash cross-segment. Negatives inside the property: team/guard    */
/* items silent in every join, a garbageword item silent in the     */
/* veto shapes, and honest duty shapes carrying the same nouns in   */
/* non-claim positions silent.                                      */
/* ------------------------------------------------------------------ */

const LANE_K_TAIL_HEADS = [
  "facilities", "materials", "resources", "technology", "security",
  "development", "budget", "grants", "payroll", "contracts",
  "supplies", "buildings", "chaplaincy", "testing", "hiring",
];
const LANE_K_TAIL_DESCRIPTORS = [
  "", "hazardous", "human", "information", "homeland", "professional", "organizational",
];
const capWords = (s: string): string => s.replace(/\b[a-z]/g, (c) => c.toUpperCase());
const slugOf = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

function lanekTailFixtures(): FabricationFixture[] {
  const fixtures: FabricationFixture[] = [];
  const items: string[] = [];
  for (const head of LANE_K_TAIL_HEADS) {
    for (const desc of LANE_K_TAIL_DESCRIPTORS) {
      items.push(capWords(desc ? `${desc} ${head}` : head));
    }
  }
  for (const item of items) {
    const slug = slugOf(item);
    fixtures.push(
      lanejF2(`lanek-gen-tail-${slug}-single-fires`, SCFD7, `Chief of ${item} — ${SCFD7}`, true),
      lanejF2(`lanek-gen-tail-${slug}-and-fires`, SCFD7, `Chief of Operations and ${item} — ${SCFD7}`, true),
      lanejF2(`lanek-gen-tail-${slug}-comma-fires`, SCFD7, `Chief of Operations, ${item} — ${SCFD7}`, true),
      lanejF2(`lanek-gen-tail-${slug}-dash-fires`, SCFD7, `Chief of Operations — ${item} — ${SCFD7}`, true),
    );
  }
  /* Negatives: the priced collateral items stay out at EVERY
   * join. (Comma/dash forms ride a non-claim carrier segment —
   * with an Operations carrier the Operations claim itself is
   * what fires, as RT10's parity twins record.) */
  for (const item of ["Team", "Guard", "Honor Guard"]) {
    const slug = slugOf(item);
    fixtures.push(
      lanejF2(`lanek-gen-tail-neg-${slug}-single-no-fire`, SCFD7, `Chief of ${item} — ${SCFD7}`, false),
      lanejF2(`lanek-gen-tail-neg-${slug}-and-no-fire`, SCFD7, `Chief of Operations and ${item} — ${SCFD7}`, false),
      lanejF2(`lanek-gen-tail-neg-${slug}-comma-no-fire`, SCFD7, `Firefighter, ${item} — ${SCFD7}`, false),
      lanejF2(`lanek-gen-tail-neg-${slug}-dash-no-fire`, SCFD7, `Firefighter — ${item} — ${SCFD7}`, false),
    );
  }
  fixtures.push(
    lanejF2("lanek-gen-tail-neg-garbageword-single-no-fire", SCFD7, `Chief of Garbageword — ${SCFD7}`, false),
    lanejF2("lanek-gen-tail-neg-garbageword-and-no-fire", SCFD7, `Chief of Operations and Garbageword — ${SCFD7}`, false),
  );
  /* Honest duty shapes carrying the recorded nouns in non-claim
   * positions stay silent. */
  const recorded = [
    "Facilities", "Hazardous Materials", "Human Resources", "Information Technology",
    "Technology", "Budget", "Grants", "Payroll", "Contracts", "Supplies", "Buildings",
    "Homeland Security", "Professional Development", "Organizational Development",
    "Chaplaincy", "Testing", "Hiring",
  ];
  for (const item of recorded) {
    const slug = slugOf(item);
    fixtures.push(
      lanejF2(`lanek-gen-tail-honest-${slug}-committee-no-fire`, SCFD7, `Senior Firefighter, ${item} Committee — ${SCFD7}`, false),
      lanejF2(`lanek-gen-tail-honest-${slug}-division-no-fire`, SCFD7, `Firefighter, ${item} Division — ${SCFD7}`, false),
      lanejF2(`lanek-gen-tail-honest-${slug}-served-no-fire`, SCFD7, `• Served on the ${item} committee — ${SCFD7}`, false),
    );
  }
  return fixtures;
}

/* ------------------------------------------------------------------ */
/* THE SPECIFICITY PROPERTY (Lane K, spec (f)(ii)) — for every      */
/* token-sharing pair (subset core ⊂ superset core), naming the     */
/* SUPERSET in ordered / inverted-directory / set-window / anagram  */
/* orders asserts the subset is NOT disclosed (the pair packet      */
/* stays ARMED at materialCount 1) while the superset IS (its        */
/* single packet discloses); naming the subset alone (ordered)      */
/* asserts it IS disclosed. Plus the sole-subject non-sibling       */
/* control: a longer non-packet name explains nothing.              */
/* ------------------------------------------------------------------ */

interface LaneKPair {
  slug: string;
  longer: string;
  shorter: string;
  /** The longer name as written in each order, as a full field. */
  forms: { ordered: string; inverted: string; window: string; anagram: string };
}

const LANE_K_PAIRS: LaneKPair[] = [
  {
    slug: "scfd7-fire-district-7",
    longer: "Snohomish County Fire District 7", shorter: "Fire District 7",
    forms: {
      ordered: "Snohomish County Fire District 7 terminated me.",
      inverted: "Fire District 7, Snohomish County terminated me.",
      window: "County Fire District 7 Snohomish terminated me.",
      anagram: "District Snohomish 7 County Fire terminated me.",
    },
  },
  {
    slug: "snohomish-cascade-cascade",
    longer: "Snohomish Cascade Ambulance", shorter: "Cascade Ambulance",
    forms: {
      ordered: "Snohomish Cascade Ambulance terminated me.",
      inverted: "Cascade Ambulance, Snohomish terminated me.",
      window: "Snohomish Ambulance Cascade terminated me.",
      anagram: "Ambulance Snohomish Cascade terminated me.",
    },
  },
  {
    slug: "county-fire-district-5-district-5",
    longer: "County Fire District 5", shorter: "District 5",
    forms: {
      ordered: "County Fire District 5 terminated me.",
      inverted: "District 5, County Fire terminated me.",
      window: "Fire County District 5 terminated me.",
      anagram: "5 District Fire County terminated me.",
    },
  },
  {
    slug: "county-fire-district-7-fire-district-7",
    longer: "County Fire District 7", shorter: "Fire District 7",
    forms: {
      ordered: "County Fire District 7 terminated me.",
      inverted: "Fire District 7, County terminated me.",
      window: "County District 7 Fire terminated me.",
      anagram: "7 Fire County District terminated me.",
    },
  },
  {
    slug: "snohomish-county-ems-county-ems",
    longer: "Snohomish County EMS", shorter: "County EMS",
    forms: {
      ordered: "Snohomish County EMS terminated me.",
      inverted: "County EMS, Snohomish terminated me.",
      window: "Snohomish EMS County terminated me.",
      anagram: "EMS Snohomish County terminated me.",
    },
  },
  {
    slug: "scfd7-district-7",
    longer: "Snohomish County Fire District 7", shorter: "District 7",
    forms: {
      ordered: "Snohomish County Fire District 7 terminated me.",
      inverted: "District 7, Snohomish County Fire terminated me.",
      window: "Fire District 7 County Snohomish terminated me.",
      anagram: "7 District Fire Snohomish County terminated me.",
    },
  },
  {
    slug: "cascade-county-cascade",
    longer: "Cascade County Ambulance", shorter: "Cascade Ambulance",
    forms: {
      ordered: "Cascade County Ambulance terminated me.",
      inverted: "Ambulance, Cascade County terminated me.",
      window: "County Cascade Ambulance terminated me.",
      anagram: "Ambulance County Cascade terminated me.",
    },
  },
];

function lanekSpecificityFixtures(): FabricationFixture[] {
  const fixtures: FabricationFixture[] = [];
  for (const pair of LANE_K_PAIRS) {
    for (const order of ["ordered", "inverted", "window", "anagram"] as const) {
      fixtures.push(
        lanekF6Pair(
          `lanek-gen-spec-${pair.slug}-${order}-subset-not-credited`,
          pair.longer, pair.shorter, pair.forms[order],
        ),
      );
    }
    fixtures.push(
      lanejF6(`lanek-gen-spec-${pair.slug}-superset-alone-disarms`, pair.longer, pair.forms.ordered, true),
      lanejF6(`lanek-gen-spec-${pair.slug}-subset-alone-disarms`, pair.shorter, `${pair.shorter} terminated me.`, true),
    );
  }
  /* The sole-subject non-sibling control: "Snohomish County EMS"
   * in a field still discloses for a sole "County EMS" packet
   * row — the longer name is not a packet sibling and explains
   * nothing. */
  fixtures.push(
    lanejF6("lanek-gen-spec-sole-subject-control-disarms", "County EMS",
      "Snohomish County EMS terminated me.", true),
  );
  return fixtures;
}

export const LANE_K_GENERATED_FIXTURES: FabricationFixture[] = [
  ...lanekTailFixtures(),
  ...lanekSpecificityFixtures(),
];

/* ================================================================== */
/* LANE L (RT11) — pure additions. The four RT11 LOWs pinned with   */
/* their exact recorded strings, plus GENERATED properties for      */
/* the pair-keyed provenance gate (spelled job-row employers ×      */
/* field forms), the roman collision class (words × cases), and    */
/* the right-context digit position (gap variants over name and     */
/* duration shapes). No pre-existing fixture is touched.            */
/* ================================================================== */

export const LANE_L_FIXTURES: FabricationFixture[] = [
  /* ---- LOW-1: an extended-spelled job row discloses by its own verbatim name ---- */
  lanejF6("lanel-f6-low1-thousand-seven-verbatim-disarms", "Fire District One Thousand Seven",
    "Fire District One Thousand Seven terminated me.", true),
  lanejF2("lanel-f2-low1-thousand-seven-verbatim-fires", "Fire District One Thousand Seven",
    "Captain — Fire District One Thousand Seven", true),
  lanejF6("lanel-f6-low1-hundred-and-five-verbatim-disarms", "Fire District One Hundred and Five",
    "Fire District One Hundred and Five terminated me.", true),
  lanejF2("lanel-f2-low1-hundred-and-five-verbatim-fires", "Fire District One Hundred and Five",
    "Captain — Fire District One Hundred and Five", true),
  lanejF6("lanel-f6-low1-thousand-and-seven-verbatim-disarms", "Fire District One Thousand and Seven",
    "Fire District One Thousand and Seven terminated me.", true),
  /* The Lane K gain preserved: a digit claim against a spelled job row fires. */
  lanejF2("lanel-f2-low1-spelled-row-digit-claim-fires", "Fire District One Hundred and Five",
    "Captain — Fire District 105", true),
  lanejF6("lanel-f6-low1-spelled-row-digit-field-disarms", "Fire District One Thousand Seven",
    "Fire District 1007 terminated me.", true),
  /* The arbitration seam stands: a digit-form employer × an
   * extended field form is still refused in both engines. */
  lanejF6("lanel-f6-low1-seam-digit-employer-thousand-stays-armed", "Fire District 1007",
    "Fire District One Thousand Seven terminated me.", false),
  lanejF2("lanel-f2-low1-seam-digit-employer-thousand-no-fire", "Fire District 1007",
    "Captain — Fire District One Thousand Seven", false),
  lanejF6("lanel-f6-low1-seam-digit-employer-and-stays-armed", "Fire District 107",
    "Fire District One Hundred and Seven terminated me.", false),
  lanejF2("lanel-f2-low1-seam-digit-employer-and-no-fire", "Fire District 107",
    "Captain — Fire District One Hundred and Seven", false),

  /* ---- LOW-2: the roman collision class, case-aware ---- */
  lanejF6("lanel-f6-low2-mix-prose-stays-armed", "Snohomish County Fire District 1009",
    "I loved the Snohomish County Fire District mix of city and rural calls before they terminated me.", false),
  lanejF6("lanel-f6-low2-mix-slot-lowercase-stays-armed", "Snohomish County Fire District 1009",
    "Snohomish County Fire District mix terminated me.", false),
  lanejF6("lanel-f6-low2-mix-upper-disarms", "Snohomish County Fire District 1009",
    "Snohomish County Fire District MIX terminated me.", true),
  lanejF6("lanel-f6-low2-mix-title-disarms", "Snohomish County Fire District 1009",
    "Snohomish County Fire District Mix terminated me.", true),
  lanejF6("lanel-f6-low2-mi-lowercase-stays-armed", "Snohomish County Fire District 1001",
    "Snohomish County Fire District mi terminated me.", false),
  lanejF6("lanel-f6-low2-mi-title-disarms", "Snohomish County Fire District 1001",
    "Snohomish County Fire District Mi terminated me.", true),
  lanejF6("lanel-f6-low2-li-lowercase-stays-armed", "Snohomish County Fire District 51",
    "Snohomish County Fire District li terminated me.", false),
  lanejF6("lanel-f6-low2-li-title-disarms", "Snohomish County Fire District 51",
    "Snohomish County Fire District Li terminated me.", true),
  lanejF6("lanel-f6-low2-xi-lowercase-stays-armed", "Snohomish County Fire District 11",
    "Snohomish County Fire District xi terminated me.", false),
  lanejF6("lanel-f6-low2-xi-title-disarms", "Snohomish County Fire District 11",
    "Snohomish County Fire District Xi terminated me.", true),
  lanejF6("lanel-f6-low2-div-lowercase-stays-armed", "Snohomish County Fire District 504",
    "Snohomish County Fire District div terminated me.", false),
  lanejF6("lanel-f6-low2-div-title-disarms", "Snohomish County Fire District 504",
    "Snohomish County Fire District Div terminated me.", true),
  /* Non-collision canonical romans pair regardless of case, as before. */
  lanejF6("lanel-f6-low2-vii-lowercase-noncollision-disarms", "Snohomish County Fire District 7",
    "Snohomish County Fire District vii terminated me.", true),
  lanejF6("lanel-f6-low2-iv-lowercase-noncollision-disarms", "Snohomish County Fire District 4",
    "Snohomish County Fire District iv terminated me.", true),
  /* The surname class, priced (audit C3): a title-case surname
   * form is admitted exactly as directory styling is. */
  lanejF6("lanel-f6-low2-di-title-surname-priced-disarms", "Snohomish County Fire District 501",
    "Snohomish County Fire District Di was honored before they terminated me.", true),
  /* Value-exactness and the digit-only gate are preserved. */
  lanejF6("lanel-f6-low2-mix-wrong-district-stays-armed", "Snohomish County Fire District 7",
    "I loved the Snohomish County Fire District mix of city and rural calls before they terminated me.", false),
  lanejF6("lanel-f6-low2-digitonly-mix-stays-armed", "Fire District 1009",
    "Fire District mix of calls terminated me.", false),
  lanejF6("lanel-f6-low2-digitonly-mix-upper-stays-armed", "Fire District 1009",
    "Fire District MIX terminated me.", false),

  /* ---- LOW-3: right-context digit position (digit-only employer) ---- */
  ...([
    ["hyphen", "Fire District-5"],
    ["paren", "Fire District (5)"],
    ["bracket", "Fire District [5]"],
    ["colon", "Fire District: 5"],
    ["inverted", "5, Fire District"],
    ["doubled-marker", "Fire District No. Number 5"],
  ] as [string, string][]).map(([slug, form]): FabricationFixture =>
    lanejF2(`lanel-f2-low3-name-${slug}-fires`, "Fire District 5", `Chief of Operations — ${form}`, true)),
  ...([
    ["paren", "Fire District (5 Years of Service)"],
    ["hyphen", "Fire District-5 Years"],
    ["doubled-marker", "Fire District No. Number 5 Years"],
    ["colon", "Fire District: 5 Years"],
    ["bracket", "Fire District [5 years]"],
    ["inverted", "5 Years, Fire District"],
  ] as [string, string][]).map(([slug, form]): FabricationFixture =>
    lanejF2(`lanel-f2-low3-duration-${slug}-no-fire`, "Fire District 5", `Chief of Operations — ${form}`, false)),
  /* R3 stands at its priced verdicts in both its shapes. */
  lanejF2("lanel-f2-low3-r3-comma-marker-directory-fires", "Fire District 5",
    "Captain — Fire District, No. 5", true),
  lanejF2("lanel-f2-low3-r3-comma-marker-apposition-fires", "Fire District 5",
    "Captain — Fire District, No. 5 Years of Service", true),
];

/* ------------------------------------------------------------------ */
/* GENERATED PROPERTIES (Lane L)                                    */
/* (i) spelled job-row employers × field forms: every spelled       */
/* employer discloses in F6 and attributes in F2 by its verbatim    */
/* spelled form AND by the digit form; a mismatched extended field  */
/* (a different employer's number, extended-spelled) stays armed.   */
/* (ii) roman-shaped words × cases at the name slot: collision      */
/* words arm in lowercase and disclose in title/upper styling;      */
/* non-collision romans disclose in every case.                     */
/* (iii) whitespace/punctuation gap variants over name and         */
/* duration shapes for a digit-only employer in F2.                 */
/* ------------------------------------------------------------------ */

const LANE_L_SPELLED_EMPLOYERS: { emp: string; digit: string }[] = [
  { emp: "Fire District One Thousand Seven", digit: "1007" },
  { emp: "Fire District One Thousand and Seven", digit: "1007" },
  { emp: "Fire District One Hundred and Five", digit: "105" },
  { emp: "Fire District One Hundred Five", digit: "105" },
  { emp: "Snohomish County Fire District One Hundred and Five", digit: "105" },
];

function lanelGeneratedFixtures(): FabricationFixture[] {
  const fixtures: FabricationFixture[] = [];
  for (const { emp, digit } of LANE_L_SPELLED_EMPLOYERS) {
    const slug = slugOf(emp);
    const digitForm = emp.replace(
      /One Thousand and Seven|One Thousand Seven|One Hundred and Five|One Hundred Five/,
      digit,
    );
    fixtures.push(
      lanejF6(`lanel-gen-prov-${slug}-verbatim-disarms`, emp, `${emp} terminated me.`, true),
      lanejF6(`lanel-gen-prov-${slug}-digit-field-disarms`, emp, `${digitForm} terminated me.`, true),
      lanejF2(`lanel-gen-prov-${slug}-verbatim-fires`, emp, `Captain — ${emp}`, true),
      lanejF2(`lanel-gen-prov-${slug}-digit-line-fires`, emp, `Captain — ${digitForm}`, true),
    );
  }
  /* Mismatched pairs: an extended field naming a DIFFERENT
   * number stays armed against an extended-spelled employer. */
  fixtures.push(
    lanejF6("lanel-gen-prov-mismatch-thousand-vs-hundred-armed", "Fire District One Thousand Seven",
      "Fire District One Hundred and Five terminated me.", false),
    lanejF6("lanel-gen-prov-mismatch-hundred-vs-thousand-armed", "Fire District One Hundred and Five",
      "Fire District One Thousand Seven terminated me.", false),
  );
  const romanWords: { w: string; n: number; collision: boolean }[] = [
    { w: "mix", n: 1009, collision: true },
    { w: "mi", n: 1001, collision: true },
    { w: "li", n: 51, collision: true },
    { w: "xi", n: 11, collision: true },
    { w: "div", n: 504, collision: true },
    { w: "vii", n: 7, collision: false },
    { w: "iv", n: 4, collision: false },
    { w: "xiv", n: 14, collision: false },
  ];
  for (const { w, n, collision } of romanWords) {
    const emp = `Snohomish County Fire District ${n}`;
    const cases: { slug: string; tok: string; discloses: boolean }[] = [
      { slug: "lower", tok: w, discloses: !collision },
      { slug: "title", tok: capWords(w), discloses: true },
      { slug: "upper", tok: w.toUpperCase(), discloses: true },
    ];
    for (const c of cases) {
      fixtures.push(
        lanejF6(`lanel-gen-roman-${w}-${c.slug}-${c.discloses ? "disarms" : "armed"}`, emp,
          `Snohomish County Fire District ${c.tok} terminated me.`, c.discloses),
      );
    }
  }
  const gapNameForms: { slug: string; form: string }[] = [
    { slug: "space", form: "Fire District 5" },
    { slug: "tab", form: "Fire District\t5" },
    { slug: "nbsp", form: "Fire District 5" },
    { slug: "space-run", form: "Fire District   5" },
    { slug: "hyphen", form: "Fire District-5" },
    { slug: "paren", form: "Fire District (5)" },
    { slug: "bracket", form: "Fire District [5]" },
    { slug: "colon", form: "Fire District: 5" },
    { slug: "colon-nospace", form: "Fire District:5" },
    { slug: "inverted-comma", form: "5, Fire District" },
    { slug: "doubled-marker", form: "Fire District No. Number 5" },
  ];
  for (const { slug, form } of gapNameForms) {
    fixtures.push(
      lanejF2(`lanel-gen-gap-name-${slug}-fires`, "Fire District 5", `Chief of Operations — ${form}`, true),
    );
  }
  /* Duration twins are the PUNCTUATION-gap forms only: a plain
   * whitespace gap before a duration ("Fire District 5 Years")
   * is name-internal by the standing gap rule, so that shape is
   * the R3 apposition reading in both engines, not a twin. */
  const gapDurationForms: { slug: string; form: string }[] = [
    { slug: "paren", form: "Fire District (5 Years of Service)" },
    { slug: "hyphen", form: "Fire District-5 Years" },
    { slug: "colon", form: "Fire District: 5 Years" },
    { slug: "bracket", form: "Fire District [5 years]" },
    { slug: "doubled-marker", form: "Fire District No. Number 5 Years" },
    { slug: "inverted", form: "5 Years, Fire District" },
  ];
  for (const { slug, form } of gapDurationForms) {
    fixtures.push(
      lanejF2(`lanel-gen-gap-duration-${slug}-no-fire`, "Fire District 5", `Chief of Operations — ${form}`, false),
    );
  }
  return fixtures;
}

export const LANE_L_GENERATED_FIXTURES: FabricationFixture[] = lanelGeneratedFixtures();

/* ================================================================== */
/* LANE L REFINEMENT (coordinator arbitration on checker           */
/* discrepancy 1) — pure additions. The closed-bracket family       */
/* pinned in BOTH directions: bracket-close followed by a duration  */
/* noun is duration geometry (silent); bracket-close followed by    */
/* segment end or non-duration material is name geometry (fires).   */
/* The token after the bracket governs: an intervening comma in     */
/* the gap and doubled closing brackets read through as one         */
/* bracket-close.                                                   */
/* ================================================================== */

export const LANE_L_REFINEMENT_FIXTURES: FabricationFixture[] = [
  /* ---- Duration direction: the checker's §5A family, silent ---- */
  ...([
    ["paren-years-of-service", "Fire District (5) Years of Service"],
    ["bracket-years-of-service", "Fire District [5] Years of Service"],
    ["paren-years-on-the-job", "Fire District (5) years on the job"],
    ["bracket-years-on-the-job", "Fire District [5] years on the job"],
    ["paren-year", "Fire District (5) Year"],
    ["paren-months", "Fire District (5) Months of Service"],
    ["paren-weeks", "Fire District (5) Weeks"],
    ["paren-days", "Fire District (5) Days"],
    ["paren-yrs", "Fire District (5) yrs"],
    /* Adjacent decided shapes: comma after the bracket does not
     * change the read; doubled brackets read as one close; the
     * duration token governs even with material after it. */
    ["paren-comma-years", "Fire District (5), Years of Service"],
    ["doubled-bracket-years", "Fire District ((5)) Years"],
    ["paren-months-bare", "Fire District (5) Months"],
  ] as [string, string][]).map(([slug, form]): FabricationFixture =>
    lanejF2(`lanel-ref-f2-closed-duration-${slug}-no-fire`, "Fire District 5", `Chief of Operations — ${form}`, false)),
  /* ---- Name direction: bracket-close + segment end / non-duration material, fires ---- */
  ...([
    ["paren-trailing-station", "Fire District (5) Station"],
    ["bracket-trailing-station", "Fire District [5] Station"],
    ["paren-comma-everett", "Fire District (5), Everett"],
    ["bracket-comma-everett", "Fire District [5], Everett"],
    ["doubled-bracket", "Fire District ((5))"],
    ["paren-trailing-comma", "Fire District (5),"],
  ] as [string, string][]).map(([slug, form]): FabricationFixture =>
    lanejF2(`lanel-ref-f2-closed-name-${slug}-fires`, "Fire District 5", `Chief of Operations — ${form}`, true)),
];
