/**
 * Get Hired — the game scoring layer (pure, deterministic, framework-free).
 *
 * This module consumes the verdict-neutral judging core in career.ts
 * (judgeApplicationCore) and the deterministic resume facts
 * (checkResumeText's ResumeCheckFacts). It does NOT build a second
 * judge, and nothing in career.ts imports this file: the resume SCORE
 * below is FENCED to game surfaces forever (design §3.4) — it must
 * never migrate onto /profile/resume or any rails surface.
 *
 * ⚠ ALL THRESHOLDS AND SCORE MAPPINGS IN THIS FILE ARE **DRAFT —
 * UNPASSED** (Eric's E-7 material pass, batch GH-1, is the print
 * gate). The numbers are the design's adopted numbers (Team Charter
 * and Design §3.2/§3.3/§3.6); no unpassed rubric may score a real
 * player. Every mapping is documented where it lives so the material
 * pass can rule line by line.
 *
 * Determinism law: same inputs → same outputs, always. No clocks
 * except the explicit `today` / `now` parameters, no randomness, no AI.
 *
 * THE GOVERNING STANDARD for all scale work in this file:
 * **"Strict but forgiving."** The bar is hard and it does not move —
 * thresholds, caps, and the integrity override are applied exactly
 * as written, to everyone, every time. And every failure routes to
 * help: each finding names the field, the rule, and the fix, so a
 * player who fails any layer leaves knowing precisely what to repair
 * and where the Desk teaches it. Strict is the scale; forgiving is
 * what the scale is FOR. (Foundation amendment, Eric, 2026-10-19.)
 */

import { judgeApplicationCore } from "./career";
import { ENGLISH_DICTIONARY } from "./gethired-wordlist";
import type {
  ApplicationCore,
  JudgedFiring,
  PracticeAnswers,
  ResumeCheckFacts,
} from "./career";

/* ------------------------------------------------------------------ */
/* Rounding — HALF-UP everywhere a score crosses a boundary.           */
/* (Math.round is half-up for the non-negative values used here, but  */
/* the explicit form keeps the rule visible and sign-safe.)           */
/* ------------------------------------------------------------------ */

export const roundHalfUp = (x: number): number => Math.floor(x + 0.5);
const round2 = (x: number): number => Math.round(x * 100) / 100;

/* ------------------------------------------------------------------ */
/* Band profiles — versioned DATA, not code (design §3.2, DRAFT).      */
/* A band is produced only by mapping a normalized 0–100 score         */
/* through one of these named, versioned profiles.                     */
/* ------------------------------------------------------------------ */

export interface ScreenProfile {
  id: "gethired-screen";
  version: 1;
  kind: "screen";
  /** Advance when there are no blockers AND applicationScore ≥ this. */
  advanceMinScore: number;
}

export interface Final4Profile {
  id: "gethired-final-4";
  version: 1;
  kind: "final-4";
  band4Min: number;
  band3Min: number;
  band2Min: number;
  /** Below band2Min → Band 1. */
}

export interface Panel3Profile {
  id: "gethired-panel-3";
  version: 1;
  kind: "panel-3";
  advanceMin: number;
  holdMin: number;
  /** Below holdMin → Not Selected. */
}

export const BAND_PROFILES = {
  screen: { id: "gethired-screen", version: 1, kind: "screen", advanceMinScore: 70 } as ScreenProfile,
  final4: { id: "gethired-final-4", version: 1, kind: "final-4", band4Min: 88, band3Min: 75, band2Min: 60 } as Final4Profile,
  panel3: { id: "gethired-panel-3", version: 1, kind: "panel-3", advanceMin: 75, holdMin: 60 } as Panel3Profile,
} as const;

/** The four final band texts (design §2 — DRAFT, Eric's E-7 pass). */
export const FINAL_BAND_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: "Sorry, you are not moving onto the next stage",
  2: "Almost, we decided to put you on the wait list",
  3: "Congratulations, you made the list",
  4: "Congratulations, you have been chosen to move onto the next stage!!!",
};

export type GhFinalBand = 1 | 2 | 3 | 4;

/* ------------------------------------------------------------------ */
/* Application score — DRAFT mapping over the core's firings.          */
/*                                                                     */
/*   start 100 · each BLOCKER −30 · each major −8 · each minor −4 ·    */
/*   clamp 0–100.                                                      */
/*                                                                     */
/* Why these steps: a single blocker lands exactly on the screen      */
/* threshold's neighborhood (70 — and the screen ALSO requires zero   */
/* blockers, so a blocker can never advance on points alone); the     */
/* −8/−4 major/minor ratio preserves the core's 2:1 weighting in a    */
/* coarser grain. Known limitation (recorded for the material pass):  */
/* 30/8/4 share gcd 2, so odd application scores are unreachable —    */
/* the 69/71 screen boundaries are therefore profile boundaries,       */
/* fixtured as profile inputs, not score outputs.                      */
/* ------------------------------------------------------------------ */

export const APPLICATION_SCORE_DEDUCTIONS = { blocker: 30, major: 8, minor: 4 } as const;

export function applicationScore(core: ApplicationCore): number {
  let score = 100;
  for (const f of core.firings) {
    if (f.severity === "blocker") score -= APPLICATION_SCORE_DEDUCTIONS.blocker;
    else if (f.severity === "major") score -= APPLICATION_SCORE_DEDUCTIONS.major;
    else score -= APPLICATION_SCORE_DEDUCTIONS.minor;
  }
  return Math.max(0, Math.min(100, score));
}

/* ------------------------------------------------------------------ */
/* The screen (profile gethired-screen v1, DRAFT).                     */
/* Advance ⇔ NO blockers AND applicationScore ≥ 70. A score at the     */
/* threshold with a blocker present does NOT advance — the blocker    */
/* rule is stated first in the profile for exactly that reason.        */
/* ------------------------------------------------------------------ */

export type GhScreenOutcome = "advance" | "does_not_advance";

export interface GhScreenResult {
  profileId: "gethired-screen";
  profileVersion: 1;
  outcome: GhScreenOutcome;
  passed: boolean;
  applicationScore: number;
  blockerCount: number;
}

/** The profile applied to a bare score + blocker count (the boundary
 *  fixtures exercise this directly at 69/70/71). */
export function screenOutcomeForScore(score: number, blockerCount: number): GhScreenOutcome {
  return blockerCount === 0 && score >= BAND_PROFILES.screen.advanceMinScore
    ? "advance"
    : "does_not_advance";
}

export function screenApplication(core: ApplicationCore): GhScreenResult {
  const score = applicationScore(core);
  const outcome = screenOutcomeForScore(score, core.blockers.length);
  return {
    profileId: BAND_PROFILES.screen.id,
    profileVersion: BAND_PROFILES.screen.version,
    outcome,
    passed: outcome === "advance",
    applicationScore: score,
    blockerCount: core.blockers.length,
  };
}

/* ------------------------------------------------------------------ */
/* Resume score — DRAFT mapping over checkResumeText's facts.          */
/*                                                                     */
/* ⚠ FENCED TO GAME SURFACES (design §3.4). The rails deliberately     */
/* ship resume findings WITHOUT a numeric score; this scale is new    */
/* scoring law for the game only. Export lives here, never in          */
/* career.ts, and no /profile/resume surface may import it.            */
/*                                                                     */
/*   start 100                                                         */
/*   −25  no certifications section at all (certLines === 0)           */
/*   −8   per cert line missing issuer / number / expiry, capped −24   */
/*   −15  per expired cert line presented on the resume                */
/*   −20  no experience section                                        */
/*   −10  experience present but zero quantified bullets               */
/*   −15  no education entry                                           */
/*   −5   per page over the 2-page standard (approxPages − 2)          */
/*   −5   photo mentioned                                              */
/*   clamp 0–100. All deductions are integers, so the result is an     */
/*   integer. The missing-detail cap keeps one sloppy cert block       */
/*   from outweighing a missing section outright.                      */
/* ------------------------------------------------------------------ */

export const RESUME_SCORE_DEDUCTIONS = {
  noCertSection: 25,
  certLineMissingDetailEach: 8,
  certLineMissingDetailCap: 24,
  expiredCertLineEach: 15,
  noExperience: 20,
  unquantifiedExperience: 10,
  noEducation: 15,
  pageOverStandardEach: 5,
  photoMention: 5,
} as const;

export function resumeScore(facts: ResumeCheckFacts): number {
  const d = RESUME_SCORE_DEDUCTIONS;
  let score = 100;
  if (facts.certLines === 0) score -= d.noCertSection;
  score -= Math.min(d.certLineMissingDetailCap, facts.certsMissingIssuerOrExpiry * d.certLineMissingDetailEach);
  score -= facts.expiredCertLines.length * d.expiredCertLineEach;
  if (!facts.hasExperience) score -= d.noExperience;
  else if (facts.quantifiedBullets === 0) score -= d.unquantifiedExperience;
  if (!facts.hasEducation) score -= d.noEducation;
  if (facts.approxPages > 2) score -= (facts.approxPages - 2) * d.pageOverStandardEach;
  if (facts.mentionsPhoto) score -= d.photoMention;
  return Math.max(0, Math.min(100, score));
}

/* ------------------------------------------------------------------ */
/* Composite + final band (profiles gethired-final-4 v1, DRAFT).       */
/* Composite = application 55% + resume 45%, rounded HALF-UP.          */
/* The Class B gate: any class-B BLOCKER caps the final band at       */
/* Band 2 regardless of composite (design §3.2) — the cap and its      */
/* reason are part of the result, and print in the feedback.           */
/* ------------------------------------------------------------------ */

export const COMPOSITE_WEIGHTS = { application: 55, resume: 45 } as const;

export function compositeScore(applicationScoreValue: number, resumeScoreValue: number): number {
  return roundHalfUp(
    (applicationScoreValue * COMPOSITE_WEIGHTS.application + resumeScoreValue * COMPOSITE_WEIGHTS.resume) / 100,
  );
}

export interface GhFinalBandResult {
  band: GhFinalBand;
  bandLabel: string;
  capped: boolean;
  /** Why the cap applied; null when uncapped. */
  capReason: string | null;
  profileId: "gethired-final-4";
  profileVersion: 1;
}

export const CLASS_B_CAP_REASON =
  "A printed eligibility requirement was not met (a Class B eligibility-fact finding). Eligibility gates cap the final band at Band 2 — a candidate who doesn't meet a printed minimum doesn't make the list on points.";

export function mapFinalBand(composite: number, classBGateFailure: boolean): GhFinalBandResult {
  const p = BAND_PROFILES.final4;
  let band: GhFinalBand = composite >= p.band4Min ? 4 : composite >= p.band3Min ? 3 : composite >= p.band2Min ? 2 : 1;
  let capped = false;
  let capReason: string | null = null;
  if (classBGateFailure && band > 2) {
    band = 2;
    capped = true;
    capReason = CLASS_B_CAP_REASON;
  }
  return { band, bandLabel: FINAL_BAND_LABELS[band], capped, capReason, profileId: p.id, profileVersion: p.version };
}

/* ------------------------------------------------------------------ */
/* Composition (design §3.2 fixture law). One composition function,    */
/* not a second engine. The discriminated result is the leak fence:    */
/* a screen-fail result carries NO composite, NO resume score, and     */
/* NO final band — those keys do not exist on the object, even when    */
/* a resume score was supplied to the caller. A resume is only ever    */
/* scored for a run that passed the screen.                            */
/* ------------------------------------------------------------------ */

export type GhComposedResult =
  | {
      stage: "screened_out";
      screen: GhScreenResult;
      classBGateFailure: boolean;
    }
  | {
      stage: "awaiting_resume";
      screen: GhScreenResult;
      classBGateFailure: boolean;
    }
  | {
      stage: "band_issued";
      screen: GhScreenResult;
      resumeScore: number;
      compositeScore: number;
      finalBand: GhFinalBandResult;
      classBGateFailure: boolean;
    };

export function composeRunResult(core: ApplicationCore, resumeScoreValue: number | null): GhComposedResult {
  const screen = screenApplication(core);
  if (!screen.passed) {
    return { stage: "screened_out", screen, classBGateFailure: core.classBGateFailure };
  }
  if (resumeScoreValue === null) {
    return { stage: "awaiting_resume", screen, classBGateFailure: core.classBGateFailure };
  }
  const composite = compositeScore(screen.applicationScore, resumeScoreValue);
  return {
    stage: "band_issued",
    screen,
    resumeScore: resumeScoreValue,
    compositeScore: composite,
    finalBand: mapFinalBand(composite, core.classBGateFailure),
    classBGateFailure: core.classBGateFailure,
  };
}

/* ------------------------------------------------------------------ */
/* Class C cross-checks — the resume against THIS run's application    */
/* (design §3.4: the game's one genuine judging addition in the        */
/* resume round). Deterministic, presence-based, house correction     */
/* style: each finding names the field and quotes the standard.        */
/* ------------------------------------------------------------------ */

export interface CrossCheckFinding {
  field: string;
  text: string;
}

const normText = (s: string): string =>
  (s ?? "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

/** "2026-03" / "2026-03-15" → an absolute month number, or null. */
const monthNumberOf = (s: string): number | null => {
  const m = /^(\d{4})-(\d{2})/.exec((s ?? "").trim());
  return m ? Number(m[1]) * 12 + (Number(m[2]) - 1) : null;
};

/** Expiry inside one resume line (mirrors the rails' line formats:
 *  "expires 03/2028", "expires 2028-03", or a bare date in the line). */
function expiryMonthInLine(line: string, today: Date): number | null {
  const anchored = /(?:expires?|exp\.?|through|valid to)\s*:?\s*(?:(\d{1,2})[/-](\d{4})|(\d{4})-(\d{1,2}))/i.exec(line);
  if (anchored) {
    if (anchored[1]) return Number(anchored[2]) * 12 + (Number(anchored[1]) - 1);
    return Number(anchored[3]) * 12 + (Number(anchored[4]) - 1);
  }
  const ym = /(\d{4})-(\d{1,2})\b/.exec(line);
  if (ym) return Number(ym[1]) * 12 + (Number(ym[2]) - 1);
  const my = /\b(\d{1,2})\/(\d{4})\b/.exec(line);
  if (my) return Number(my[2]) * 12 + (Number(my[1]) - 1);
  void today;
  return null;
}

export function crossCheckApplicationResume(
  answers: PracticeAnswers,
  resumeText: string,
  today: Date,
): CrossCheckFinding[] {
  const findings: CrossCheckFinding[] = [];
  const resumeNorm = normText(resumeText);
  const resumeLines = resumeText.split("\n").map((l) => l.trim()).filter(Boolean);
  const nowMonth = today.getFullYear() * 12 + today.getMonth();

  /* 1 — a certification claimed on the application that the resume
   *     never mentions. The two documents have to tell the same story. */
  for (const cert of answers.certs) {
    const name = (cert.name ?? "").trim();
    if (!name) continue;
    if (!resumeNorm.includes(normText(name))) {
      findings.push({
        field: "certifications",
        text: `“${name}” is listed on your application but doesn't appear on your resume. The application and the resume have to tell the same story — a reader who finds a credential in one and not the other starts asking which page is wrong.`,
      });
    }
  }

  /* 2 — a certification whose RESUME line shows a past expiry, while
   *     the application presents it as current (a future expiry on
   *     the application, or none recorded). When both documents show
   *     the same past expiry they agree, and the application judge
   *     already fires on it — no cross-check finding is added. */
  for (const cert of answers.certs) {
    const name = (cert.name ?? "").trim();
    if (!name) continue;
    const line = resumeLines.find((l) => normText(l).includes(normText(name)));
    if (!line) continue; // already reported by check 1
    const resumeExpiry = expiryMonthInLine(line, today);
    if (resumeExpiry === null || resumeExpiry >= nowMonth) continue;
    const appExpiry = monthNumberOf(cert.expiry);
    if (appExpiry !== null && appExpiry < nowMonth) continue;
    findings.push({
      field: "certifications",
      text: `“${name}” shows an expiry in the past on your resume, but your application presents it as current. Renew it or mark it expired in both places — the background stage compares the packet line by line.`,
    });
  }

  /* 2b — the resume against ITSELF: a line that calls the credential
   *     current while the resume's own certification line shows a
   *     past expiry. (Fix 2 LOW (b), Oct 20, 2026 — panel E-8: a
   *     summary line reading "Current EMT" sat directly above a cert
   *     line expired 2025-11 and no finding named the contradiction;
   *     check 2 above cannot see it — it compares resume to
   *     application, and there both documents agreed.) The cert line
   *     here is the EXPIRY-BEARING line that names the credential —
   *     a summary line that merely mentions it carries no date to
   *     compare, and is the claim this check exists to test. */
  for (const cert of answers.certs) {
    const name = (cert.name ?? "").trim();
    if (!name) continue;
    const certLine = resumeLines.find(
      (l) => normText(l).includes(normText(name)) && expiryMonthInLine(l, today) !== null,
    );
    if (!certLine) continue; // no dated cert line — check 1 owns the absence
    const resumeExpiry = expiryMonthInLine(certLine, today);
    if (resumeExpiry === null || resumeExpiry >= nowMonth) continue;
    const nameTokens = normText(name).split(" ").filter((t) => t.length >= 3);
    if (nameTokens.length === 0) continue;
    const claimLine = resumeLines.find(
      (l) => l !== certLine && /\bcurrent\b/i.test(l) && nameTokens.some((t) => normText(l).includes(t)),
    );
    if (!claimLine) continue;
    const expiryLabel = `${Math.floor(resumeExpiry / 12)}-${String((resumeExpiry % 12) + 1).padStart(2, "0")}`;
    findings.push({
      field: "certifications",
      text: `“${name}” — your resume calls it current (“${claimLine}”), but its own certification line shows an expiry in the past (${expiryLabel}). One document can't tell both stories: fix the summary to match the credential's real status.`,
    });
  }

  /* 3 — the name at the top of the resume vs the application's legal
   *     name. Per the resume path's own assembly, the resume's first
   *     line is its header name. */
  const headerLine = resumeLines[0] ?? "";
  if (answers.legalName.trim() && headerLine && normText(headerLine) !== normText(answers.legalName)) {
    findings.push({
      field: "identity",
      text: `The name at the top of your resume (“${headerLine}”) doesn't match the legal name on your application (“${answers.legalName}”). One name, spelled one way, on every page of the packet.`,
    });
  }

  return findings;
}

/* ------------------------------------------------------------------ */
/* The interview — scoreInterview (design §3.6, DRAFT thresholds).     */
/*                                                                     */
/* Scored blocks (never prose quality, grammar, personality, or any    */
/* signal beyond the submitted text and the run record):              */
/*   · STAR completeness — 50. Per question, four boxes (Situation /  */
/*     Task / Action / Result); each box earns a length-band credit:   */
/*     0 words → 0 · 1–4 words → 0.25 · 5–9 words → 0.5 · ≥10 words    */
/*     → 1. Presence + length band only — depth is never graded.       */
/*   · Instruction compliance & anchors — 25. Per question, the three  */
/*     structured anchors (role, setting, timeframe) the builder asks  */
/*     for; each present anchor earns an equal share.                  */
/*   · Consistency with this run's own record — 25. Starts full; a    */
/*     MATERIAL CONTRADICTION (an answer claiming a certification      */
/*     the run record doesn't contain) zeroes this block and caps      */
/*     the outcome at Hold — the interview's Class B mirror.           */
/* Outcome via profile gethired-panel-3 v1 (Advance ≥ 75 · Hold        */
/* 60–74 · Not Selected < 60), then the cap. Every reason printed is   */
/* deterministic text derived from the counts above.                   */
/* ------------------------------------------------------------------ */

export interface InterviewAnswer {
  questionId: string;
  family?: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  /** Structured anchor selectors (never free-prose grading). */
  role: string;
  setting: string;
  timeframe: string;
  /** Optional: a certification this answer claims, as structured
   *  text — matched against the run record, never inferred from
   *  prose. Absent means the answer claims no certification. */
  certClaim?: string;
}

export interface InterviewRunFacts {
  /** Certification names the run's own record contains (the
   *  application's certs + the resume snapshot's certs, as recorded). */
  certNames: string[];
}

export type GhPanelOutcome = "advance" | "hold" | "not_selected";

export const PANEL_OUTCOME_LABELS: Record<GhPanelOutcome, string> = {
  advance: "Advance",
  hold: "Hold",
  not_selected: "Not Selected",
};

export interface InterviewQuestionScore {
  questionId: string;
  starScore: number;
  anchorScore: number;
  consistencyScore: number;
  reasons: string[];
}

export interface InterviewScoreResult {
  profileId: "gethired-panel-3";
  profileVersion: 1;
  /** Integer 0–100 (blocks summed, rounded half-up). */
  totalScore: number;
  blocks: {
    starCompleteness: number;
    instructionAnchors: number;
    consistency: number;
  };
  outcome: GhPanelOutcome;
  outcomeLabel: string;
  materialContradiction: boolean;
  capped: boolean;
  capReason: string | null;
  perQuestion: InterviewQuestionScore[];
  reasons: string[];
}

export const INTERVIEW_BLOCK_MAX = { star: 50, anchors: 25, consistency: 25 } as const;
export const MATERIAL_CONTRADICTION_CAP_REASON =
  "A material contradiction caps the outcome at Hold: an answer claimed a certification this run's record doesn't contain. The panel checks claims against the packet — what isn't in the record can't be claimed in the room.";

const wordCount = (s: string): number => (s ?? "").split(/\s+/).filter(Boolean).length;
const starCredit = (words: number): number => (words === 0 ? 0 : words < 5 ? 0.25 : words < 10 ? 0.5 : 1);
const STAR_BOXES = [
  ["situation", "Situation"],
  ["task", "Task"],
  ["action", "Action"],
  ["result", "Result"],
] as const;
const ANCHORS = [
  ["role", "role"],
  ["setting", "setting"],
  ["timeframe", "timeframe"],
] as const;

export function scoreInterview(answers: InterviewAnswer[], runFacts: InterviewRunFacts): InterviewScoreResult {
  const p = BAND_PROFILES.panel3;
  const n = answers.length;
  const recordCerts = new Set((runFacts.certNames ?? []).map(normText).filter(Boolean));

  if (n === 0) {
    return {
      profileId: p.id,
      profileVersion: p.version,
      totalScore: 0,
      blocks: { starCompleteness: 0, instructionAnchors: 0, consistency: 0 },
      outcome: "not_selected",
      outcomeLabel: PANEL_OUTCOME_LABELS.not_selected,
      materialContradiction: false,
      capped: false,
      capReason: null,
      perQuestion: [],
      reasons: ["No interview answers were submitted."],
    };
  }

  /* Material contradiction — checked once, against the whole record. */
  const contradictions: string[] = [];
  for (const a of answers) {
    const claim = (a.certClaim ?? "").trim();
    if (claim && !recordCerts.has(normText(claim))) contradictions.push(claim);
  }
  const materialContradiction = contradictions.length > 0;

  const starPerQuestion = INTERVIEW_BLOCK_MAX.star / n;
  const anchorPerQuestion = INTERVIEW_BLOCK_MAX.anchors / n;
  const consistencyPerQuestion = INTERVIEW_BLOCK_MAX.consistency / n;

  let starTotal = 0;
  let anchorTotal = 0;
  const perQuestion: InterviewQuestionScore[] = [];
  const reasons: string[] = [];

  answers.forEach((a, i) => {
    const label = `Question ${i + 1}`;
    const qReasons: string[] = [];
    let credits = 0;
    for (const [key, boxLabel] of STAR_BOXES) {
      const words = wordCount(a[key]);
      const credit = starCredit(words);
      credits += credit;
      if (credit === 0) qReasons.push(`${label}: the ${boxLabel} box is empty.`);
      else if (credit < 1) qReasons.push(`${label}: the ${boxLabel} box is brief (${words} words) — presence counts, and a fuller account earns the rest of this block.`);
    }
    const starScore = starPerQuestion * (credits / STAR_BOXES.length);
    starTotal += starScore;

    let anchorsPresent = 0;
    for (const [key, anchorLabel] of ANCHORS) {
      if ((a[key] ?? "").trim()) anchorsPresent++;
      else qReasons.push(`${label}: the ${anchorLabel} anchor wasn't selected.`);
    }
    const anchorScore = anchorPerQuestion * (anchorsPresent / ANCHORS.length);
    anchorTotal += anchorScore;

    if (qReasons.length === 0) qReasons.push(`${label}: all four STAR boxes are complete and all three anchors are set.`);
    reasons.push(...qReasons);
    perQuestion.push({
      questionId: a.questionId,
      starScore: round2(starScore),
      anchorScore: round2(anchorScore),
      consistencyScore: round2(materialContradiction ? 0 : consistencyPerQuestion),
      reasons: qReasons,
    });
  });

  const consistencyTotal = materialContradiction ? 0 : INTERVIEW_BLOCK_MAX.consistency;
  if (materialContradiction) {
    for (const claim of contradictions) {
      reasons.push(`An answer claimed the certification “${claim}”, which this run's record doesn't contain — the consistency block scores zero and the outcome is capped at Hold.`);
    }
  }

  const totalScore = roundHalfUp(starTotal + anchorTotal + consistencyTotal);
  let outcome: GhPanelOutcome = totalScore >= p.advanceMin ? "advance" : totalScore >= p.holdMin ? "hold" : "not_selected";
  let capped = false;
  let capReason: string | null = null;
  if (materialContradiction && outcome === "advance") {
    outcome = "hold";
    capped = true;
    capReason = MATERIAL_CONTRADICTION_CAP_REASON;
  }

  return {
    profileId: p.id,
    profileVersion: p.version,
    totalScore,
    blocks: {
      starCompleteness: round2(starTotal),
      instructionAnchors: round2(anchorTotal),
      consistency: consistencyTotal,
    },
    outcome,
    outcomeLabel: PANEL_OUTCOME_LABELS[outcome],
    materialContradiction,
    capped,
    capReason,
    perQuestion,
    reasons,
  };
}

/* ------------------------------------------------------------------ */
/* Mechanics — the background craftsmanship layer (foundation        */
/* amendment, Eric 2026-10-19, DRAFT — E-7 material pass).           */
/*                                                                     */
/* STRICT BUT FORGIVING in action: mechanics never moves a score      */
/* silently — it reports per-finding deductions with the field, the   */
/* rule, and the offending token/quote; auditable, never vibes.       */
/* Deductions are positive numbers that SUBTRACT from the game-layer  */
/* application score (see judgeGameApplication); each schedule has    */
/* its own cap so one sloppy paragraph can't nuke a solid             */
/* application. All mechanics content below is UNPASSED — DRAFT.      */
/* ------------------------------------------------------------------ */

export type MechanicsCategory = "spelling" | "grammar" | "layout" | "background";

export interface MechanicsFinding {
  field: string;
  category: MechanicsCategory;
  /** Stable rule id, e.g. "spelling:unknown-token". */
  ruleId: string;
  /** The offending token or quoted text. */
  evidence: string;
  /** Points deducted by THIS finding (0 when the finding is free or
   *  its schedule's cap is already reached). */
  deduction: number;
}

export interface MechanicsResult {
  findings: MechanicsFinding[];
  spellingDeduction: number;
  grammarDeduction: number;
  layoutDeduction: number;
  backgroundDeduction: number;
  /** Spelling + grammar + layout after the combined −18 cap. */
  mechanicsCombinedDeduction: number;
  /** mechanicsCombinedDeduction + backgroundDeduction. */
  totalDeduction: number;
}

export function tokenize(text: string): string[] {
  const raw = (text ?? "").toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) ?? [];
  return raw.map((t) => t.replace(/'s$/, "")).filter((t) => t.length >= 3);
}

/* Spelling method (authored, documented): tokenize the free-text     */
/* fields; flag a token only when it is absent from the DICTIONARY    */
/* (lib/gethired-wordlist.ts — a real vendored English word list,     */
/* SCOWL-derived) AND absent from the curated supplement below        */
/* (fire-service + form vocabulary and the calendar names SCOWL       */
/* omits as proper nouns) AND not traceable to the form's own proper  */
/* nouns/orgs/cert names (legal name, city/state, school, cert       */
/* names/issuers, employers, job titles, reference names, license     */
/* fields, resume header). Tokens under 3 letters are never scored    */
/* (initials/abbreviations); digit-bearing tokens are skipped by      */
/* tokenize's alpha-only match plus the length floor on the pieces.   */
/* Schedule: the first 2 distinct flagged tokens are free, then −1    */
/* each, cap −10.                                                     */
/* HISTORY (Fix 1, Oct 20, 2026): until this fix the test ran against */
/* the curated supplement ALONE, and the supplement was silently      */
/* acting as the whole dictionary — correctly spelled English         */
/* outside it (termination, convicted, speeding, expiry…) was         */
/* charged as misspelling, at scale, and honest disclosure prose —    */
/* which needs exactly that vocabulary — paid the most (panel E-1).   */
/* THE HONEST LINE (restated): the dictionary is real but finite — a  */
/* coined or very rare legitimate word can still flag; that residue   */
/* is softened by the proper-noun traceability, the 2 free tokens,    */
/* and the cap. Findings cost game-layer points only, never a         */
/* verdict.                                                           */
const ALLOWLIST_WORDS = [
  "the","and","for","are","but","not","you","all","any","can","had","her","was","one","our","out","day","get","has","him","his","how","its","let","may","new","now","old","see","two","way","who","did","man","say","she","too","use","work","worked","working","works",
  "about","above","after","again","against","all","almost","already","also","always","among","another","around","because","became","become","been","before","being","below","between","both","could","during","each","early","either","even","ever","every","first","from","great","having","here","however","into","just","known","last","later","least","like","little","long","made","make","many","more","most","much","must","never","next","none","nothing","once","only","onto","other","others","over","own","part","past","quite","rather","really","right","said","same","second","several","should","since","some","something","still","such","sure","than","that","their","them","then","there","these","they","thing","things","think","this","those","though","through","time","today","together","under","until","upon","very","well","went","were","what","when","where","whether","which","while","whole","whose","will","with","within","without","would","year","years",
  "able","academy","account","across","action","adult","after","again","agency","ago","aid","also","answer","answered","applicant","application","applied","apply","appointment","assigned","assist","assisted","attend","attended","attitude","available","award","background","basic","began","begin","behavior","behind","board","born","brief","bring","brought","build","built","busy","calls","calmly","care","career","careful","carefully","carry","case","caught","certification","certifications","chain","change","changed","charge","check","checked","chief","children","choice","chose","city","class","classes","clean","clear","clearly","client","climb","close","college","color","come","command","commitment","community","company","complete","completed","completing","conditions","conduct","confirm","confirmed","conflicts","consider","consistent","contact","continue","control","correct","council","county","course","courses","covered","crew","crisis","cross","current","daily","date","dates","day","days","decided","decision","degree","department","departments","depend","describe","described","detail","details","developed","development","difference","different","difficult","direct","discipline","disclose","disclosed","disclosure","discovery","dispatch","dispatched","district","document","documents","done","drive","driver","driving","during","duties","duty","each","early","earned","education","either","eligible","emergency","empathy","employed","employer","employers","employment","ended","energy","engine","engines","enough","enrolled","ensure","enter","entered","entry","equipment","error","errors","evening","events","evidence","exact","exactly","exam","exams","example","examples","experience","experienced","explain","explained","explanation","extra","face","fact","facts","failed","failure","fair","fall","false","family","feel","feeling","fellow","field","fields","fight","file","files","fill","final","finally","find","fine","finish","finished","fire","firefighter","firefighters","first","five","fix","fixed","floor","follow","followed","following","food","force","form","formal","former","forms","found","four","free","friend","friends","front","full","fully","future","gain","gave","general","given","glad","goal","goals","goes","going","good","grade","graduate","graduated","grand","grateful","ground","group","grow","growth","guard","guide","guided","hall","hand","handle","hands","happen","happened","hard","having","hazard","head","health","hear","heard","heart","heavy","held","help","helped","helpful","helping","helps","high","hire","hired","hiring","history","hold","holding","home","honest","honestly","honor","honored","honors","hope","hospital","hour","hours","house","however","hundred","idea","ideas","identify","immediate","important","improve","improved","improving","incident","incidents","include","included","including","increase","independent","individual","inside","inspection","inspections","inspire","instead","instruction","instructions","instructor","insure","integrity","interest","interior","interview","introduce","investigate","invite","involved","issue","issues","item","items","itself","join","joined","journal","judge","keep","kept","kick","kind","kinds","kitchen","knew","know","knowledge","known","label","labor","ladder","language","large","larger","late","later","lead","leader","leadership","learn","learned","learning","least","leave","leaving","led","left","legal","legally","less","lesson","lessons","level","license","licensed","lieutenant","life","light","like","likely","limit","limited","line","lines","list","listed","listen","live","lived","lives","load","local","located","location","long","look","looked","longer","lose","loss","lost","love","loyal","luck","mail","main","maintain","major","make","makes","making","manage","managed","management","many","march","mark","marked","married","marshal","master","match","material","matter","matters","maybe","meal","mean","means","meant","measure","measured","medical","meet","meeting","member","members","memorial","mental","mention","mentioned","mentor","merit","message","method","methods","might","mile","miles","mind","minor","minute","minutes","miss","missed","mission","mistake","mistakes","model","moment","money","month","months","moral","morning","mother","motion","move","moved","moving","name","named","names","near","nearly","necessary","need","needed","needs","neighbor","never","news","next","nice","night","nine","nobody","noise","none","normal","north","note","notes","notice","noticed","number","numbers","nurse","obtain","obtained","obvious","occasion","occupants","offer","offered","office","officer","officers","often","once","ones","ongoing","online","only","open","operate","operated","operation","operations","opportunity","order","ordered","organized","others","outcome","outside","overall","overcome","own","owner","package","page","paid","pair","paired","panel","panic","paper","parallel","paramedic","parent","park","part","participate","partial","partner","parts","pass","passed","past","path","patient","patients","patrol","pattern","peace","people","percent","perform","performed","permit","person","personal","personnel","phase","phone","physical","pick","picture","piece","place","placed","places","plan","plans","play","played","pledge","plenty","point","points","police","policy","poor","popular","portion","position","positions","positive","possible","post","posted","power","practice","praise","precise","prefer","prepare","prepared","present","presented","pressure","prevent","previous","price","pride","primary","print","printed","prior","private","probably","problem","problems","procedure","process","produce","program","progress","proof","proper","property","proud","prove","provide","provided","public","pull","purpose","push","qualify","qualified","quality","quarter","question","questions","quick","quickly","quiet","quite","radio","raise","raised","range","rank","rate","rating","reach","reached","read","reader","ready","real","realize","reason","reasoning","reasons","receive","received","recent","record","recorded","records","reduce","reference","references","reflect","refresh","refuse","regard","region","regular","related","relationship","relative","reliable","remain","remained","remember","remote","remove","renew","renewed","repair","repeat","report","reported","reports","rescue","research","resident","respect","respected","respond","responded","response","responsibilities","responsibility","responsible","rest","restore","result","results","retired","return","returned","review","ride","rise","risk","risks","river","road","role","roles","roll","room","rooms","root","rough","round","route","routine","rule","rules","running","runs","rush","safe","safety","salary","sample","save","saved","say","scale","scene","schedule","scheduled","schedules","school","schools","score","scores","search","season","seasonal","seat","second","section","seek","seemed","seems","seen","select","selected","self","send","senior","sense","sent","sentence","separate","series","serve","served","service","services","serving","setting","settle","seven","several","severe","shake","shall","shape","share","shared","sharp","shift","shifts","shirt","shock","short","should","shoulder","show","showed","shown","side","sight","sign","signed","signal","signals","significant","signs","silent","similar","simple","simply","sing","single","sister","site","six","size","skill","skills","skin","sleep","slide","slight","small","smaller","smart","smell","smile","smoke","smooth","social","soft","sold","sole","solid","solve","solved","somebody","somehow","someone","somewhere","soon","sort","sound","south","space","speak","speaking","special","speech","speed","spell","spend","spent","spoke","spoken","sport","spot","spread","spring","squad","square","stable","staff","stage","stairs","stand","standard","stands","star","start","started","starting","starts","state","stated","statement","station","stations","stay","steady","step","steps","stick","still","stop","stopped","store","stories","story","straight","strange","strategy","stream","street","strength","stretch","strict","strike","strong","stronger","structure","struggle","student","students","study","studied","studying","stuff","style","subject","submit","submitted","succeed","success","successful","such","sudden","suggest","summer","supervisor","supply","support","supposed","surface","survive","switch","system","table","tactics","take","taken","takes","talk","talked","tall","tank","task","tasks","taught","teach","teacher","teaching","team","teams","technical","tell","tend","term","terminal","terms","test","tested","testing","text","thank","thanks","theater","theme","theory","thick","thin","third","thought","thousand","three","through","thrown","thus","ticket","tie","tight","tiller","times","tired","title","titles","today","together","told","tone","tongue","tonight","took","tool","tools","top","toss","total","touch","tough","tour","toward","towards","town","trace","track","trade","traffic","trail","train","trained","trainer","training","transfer","travel","treat","treated","treatment","tree","trial","tried","tries","trip","trouble","true","truly","trust","trusted","try","trying","tube","turn","turned","twelve","twenty","twice","type","typed","typical","unable","uncle","understand","understood","unfortunate","unhappy","uniform","union","unique","unit","units","unless","unlike","unlikely","until","update","upper","upset","urban","urge","used","useful","using","usual","usually","utter","valid","value","values","variety","various","vast","vehicle","verify","version","vessel","victim","victims","video","view","visit","visited","voice","volunteer","volunteers","vote","wait","waited","wake","walk","walked","wall","want","wanted","warehouse","warm","warn","warned","wash","watch","water","wave","weak","wear","weather","wedding","week","weeks","weigh","weight","welcome","went","west","wet","wheel","whatever","whisper","white","whole","whom","wide","wife","wild","will","willing","wind","window","wing","winter","wire","wisdom","wise","wish","withdraw","within","without","witness","woman","women","wonder","wood","word","words","wore","worker","workers","working","works","world","worn","worry","worth","would","wound","write","writer","writing","written","wrong","wrote","yard","yell","yellow","yesterday","yield","young","youth","zone",
  "apparatus","arff","backdraft","booster","brush","burnover","captain","command","defensible","dispatch","dozer","drafting","ems","engine","extrication","extinguisher","firehouse","fireline","flashover","foam","forcible","fuel","handline","hazmat","hoseline","hydrant","ifsta","ifsac","ignition","incident","interior","investigator","jaws","marshal","mayday","nims","nfpa","nremt","overhaul","pumper","rappel","rescue","roof","salvage","search","sector","sizeup","smoke","spanner","sprinkler","standpipe","suppression","tanker","truck","turnout","ventilation","wildfire","wildland",
];
/* Calendar names — SCOWL omits them as capitalized proper nouns,  */
/* but candidates write them constantly in disclosure prose ("In     */
/* June 2022 I was terminated…"); they are vocabulary, not names.    */
const CALENDAR_WORDS = [
  "january","february","march","april","may","june","july","august","september","october","november","december",
  "monday","tuesday","wednesday","thursday","friday","saturday","sunday",
];
const ALLOWLIST: Set<string> = new Set([...ALLOWLIST_WORDS, ...CALENDAR_WORDS]);

/** Fields the mechanics layer treats as explanation prose. */
const MECHANICS_TEXT_FIELDS = ["gapExplanation", "terminatedExplanation"] as const;
/** Fields whose tokens the spelling layer scans (explanations + short fields). */
const SPELLING_FIELDS = ["gapExplanation", "terminatedExplanation", "violations"] as const;

/** Proper nouns traceable to the form itself — never spelling flags. */
function traceableTokens(answers: PracticeAnswers, resumeText?: string): Set<string> {
  const set = new Set<string>();
  const add = (s: unknown) => { for (const t of tokenize(String(s ?? ""))) set.add(t); };
  add(answers.legalName); add(answers.city); add(answers.state); add(answers.school);
  add(answers.educationLevel); add(answers.licenseState); add(answers.licenseClass);
  for (const c of answers.certs) { add(c.name); add(c.issuer); }
  for (const j of answers.jobs) { add(j.employer); add(j.title); }
  for (const r of answers.references) { add(r.name); add(r.relationship); }
  if (resumeText) add(resumeText.split("\n").map((l) => l.trim()).filter(Boolean)[0]);
  return set;
}

const EXPLANATION_UNDER_CHARS = 20;
const EXPLANATION_OVER_CHARS = 1200;

export function mechanicsFindings(answers: PracticeAnswers, resumeText?: string): MechanicsResult {
  const findings: MechanicsFinding[] = [];
  const traceable = traceableTokens(answers, resumeText);
  const isKnown = (t: string) => ENGLISH_DICTIONARY.has(t) || ALLOWLIST.has(t) || traceable.has(t);

  /* ---- spelling: 2 distinct errors free, −1 each, cap −10 ---- */
  const seen = new Set<string>();
  let flaggedDistinct = 0;
  let spellingDeduction = 0;
  const spelledField = (field: string, text: string) => {
    for (const t of tokenize(text)) {
      if (isKnown(t) || seen.has(t)) continue;
      seen.add(t);
      flaggedDistinct++;
      let d = 0;
      if (flaggedDistinct > 2 && spellingDeduction < 10) d = 1;
      spellingDeduction += d;
      findings.push({ field, category: "spelling", ruleId: "spelling:unknown-token", evidence: t, deduction: d });
    }
  };
  for (const f of SPELLING_FIELDS) spelledField(f, String(answers[f as keyof PracticeAnswers] ?? ""));
  answers.jobs.forEach((j, i) => spelledField(`jobs[${i}].reason`, j.reason));

  /* ---- grammar: authored patterns only. 1 hit FREE (false-positive
   * insurance for a pattern checker — Foundation §2.2), then −1 per
   * hit, cap −8. ---- */
  let grammarDeduction = 0;
  let grammarHits = 0;
  const grammarHit = (field: string, ruleId: string, evidence: string) => {
    grammarHits++;
    let d = 0;
    if (grammarHits > 1 && grammarDeduction < 8) d = 1;
    grammarDeduction += d;
    findings.push({ field, category: "grammar", ruleId, evidence, deduction: d });
  };
  const fieldText = (field: string): string =>
    field.startsWith("jobs[")
      ? (answers.jobs[Number(field.slice(5, field.indexOf("]")))]?.reason ?? "")
      : String(answers[field as keyof PracticeAnswers] ?? "");
  const proseFields: string[] = [
    ...MECHANICS_TEXT_FIELDS,
    ...answers.jobs.map((_, i) => `jobs[${i}].reason`),
  ];
  for (const field of proseFields) {
    const text = fieldText(field);
    const toks = tokenize(text);
    for (let i = 1; i < toks.length; i++) {
      if (toks[i] === toks[i - 1]) grammarHit(field, "grammar:repeated-word", toks[i]);
    }
    if (/\b[A-Z]{2,}\b(?:\s+\b[A-Z]{2,}\b){3,}/.test(text)) {
      grammarHit(field, "grammar:all-caps-block", "ALL-CAPS run of 4+ words");
    }
  }
  for (const field of MECHANICS_TEXT_FIELDS) {
    const text = String(answers[field] ?? "").trim();
    if (!text) continue;
    if (!/[.!?]$/.test(text)) grammarHit(field, "grammar:no-terminal-punctuation", text.slice(-40));
    const bad = text.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => /^[a-z]/.test(s));
    if (bad.length > 0) grammarHit(field, "grammar:missing-initial-capital", bad[0].slice(0, 60));
  }

  /* ---- layout: −2 per defect TYPE (rule id), cap −6. A type fires
   * however many times it recurs; it is charged once per document
   * (Foundation §2.3). Later same-type findings list at 0. ---- */
  let layoutDeduction = 0;
  const chargedTypes = new Set<string>();
  const layoutHit = (field: string, ruleId: string, evidence: string) => {
    let d = 0;
    if (!chargedTypes.has(ruleId) && layoutDeduction < 6) {
      d = 2;
      chargedTypes.add(ruleId);
      layoutDeduction += d;
    }
    findings.push({ field, category: "layout", ruleId, evidence, deduction: d });
  };
  const dateFamily = (s: string): string | null => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return "iso-date";
    if (/^\d{4}-\d{2}$/.test(s)) return "year-month";
    if (/^\d{4}$/.test(s)) return "year";
    if (/^\d{1,2}\/\d{4}$/.test(s)) return "month-slash-year";
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(s)) return "us-date";
    return null;
  };
  const certFamilies = new Set(answers.certs.map((c) => dateFamily((c.expiry ?? "").trim())).filter(Boolean));
  if (certFamilies.size > 1) {
    layoutHit("certifications", "layout:inconsistent-date-formats", `cert expiries mix formats: ${[...certFamilies].join(" + ")}`);
  }
  const jobFamilies = new Set(
    answers.jobs.flatMap((j) => [dateFamily((j.start ?? "").trim()), dateFamily((j.end ?? "").trim())]).filter(Boolean),
  );
  if (jobFamilies.size > 1) {
    layoutHit("employment", "layout:inconsistent-date-formats", `job dates mix formats: ${[...jobFamilies].join(" + ")}`);
  }
  for (const field of MECHANICS_TEXT_FIELDS) {
    const text = String(answers[field] ?? "").trim();
    if (!text) continue;
    if (text.length < EXPLANATION_UNDER_CHARS) {
      layoutHit(field, "layout:explanation-grossly-short", `${text.length} chars (floor ${EXPLANATION_UNDER_CHARS})`);
    }
    if (text.length > EXPLANATION_OVER_CHARS) {
      layoutHit(field, "layout:explanation-grossly-long", `${text.length} chars (ceiling ${EXPLANATION_OVER_CHARS})`);
    }
  }
  for (const field of proseFields) {
    const text = fieldText(field);
    if (tokenize(text).length >= 8 && !/[A-Z]/.test(text)) {
      layoutHit(field, "layout:lowercase-wall-text", text.slice(0, 60));
    }
  }

  /* ---- background plausibility (Foundation §2.4): range/arithmetic
   * flags, never truth judgments. −3 per flag, flags capped at −9,
   * background layer capped at −20. A flag is WAIVED (finding listed,
   * deduction 0) when any explanation on the form addresses the
   * flagged fact — the Upland rule as arithmetic.
   * Built flag: two-plus "current" full-time roles overlapping by
   * more than 12 months (present = the form's signed date; without a
   * signed date the arithmetic has no present and the flag does not
   * fire). NOT built, by the no-double-counting fence (§2.0.3): a
   * job starting before age 14 — the same fact is fabrication class
   * F3's, and one fact is taxed once, in one layer. The "claimed
   * years exceed dated years" flag is not built: PracticeAnswers
   * carries no claimed-years field to check against (noted for the
   * bank batch, whose postings may add one). ---- */
  let backgroundDeduction = 0;
  const monthOf = (s: string): number | null => {
    const m = /^(\d{4})-(\d{2})/.exec((s ?? "").trim());
    return m ? Number(m[1]) * 12 + (Number(m[2]) - 1) : null;
  };
  const currents = answers.jobs.filter((j) => j.current && monthOf(j.start) !== null);
  if (currents.length >= 2) {
    const present = monthOf(answers.signedDate);
    const latestStart = Math.max(...currents.map((j) => monthOf(j.start) as number));
    if (present !== null && present - latestStart > 12) {
      const note = [answers.gapExplanation, answers.terminatedExplanation, ...answers.jobs.map((j) => j.reason)]
        .join(" ").toLowerCase();
      const explained = /part[- ]time|multiple|both|simultaneous|dual|per diem|seasonal|overlap|alongside|second job|two jobs/.test(note);
      const d = explained ? 0 : Math.min(3, Math.max(0, 9 - backgroundDeduction));
      backgroundDeduction += d;
      findings.push({
        field: "employment",
        category: "background",
        ruleId: "background:multiple-current-overlap",
        evidence: explained
          ? `${currents.length} current roles overlap by more than 12 months — explained on the form, so the flag is waived`
          : `${currents.length} current roles overlap by more than 12 months with no accounting anywhere on the form`,
        deduction: d,
      });
    }
  }

  /* Combined mechanics cap (Foundation §2.5): spelling + grammar +
   * layout together can never exceed −18 per document. Sanity bound:
   * worst-case mechanics alone on a substantively perfect application
   * moves 100 → 82 — Band 3 territory, never Band 1 by surface alone. */
  const mechanicsCombinedDeduction = Math.min(18, spellingDeduction + grammarDeduction + layoutDeduction);
  const totalDeduction = mechanicsCombinedDeduction + backgroundDeduction;
  return {
    findings,
    spellingDeduction,
    grammarDeduction,
    layoutDeduction,
    backgroundDeduction,
    mechanicsCombinedDeduction,
    totalDeduction,
  };
}

/* The Proofread Pass surface (Foundation §2.0.4): a pre-submit
 * mechanics preview is THIS output and nothing else. It is a separate
 * function returning a separate type, and its output structurally
 * contains nothing about fabrication classes, traps, consistency
 * pairs, or integrity — findings carry only spelling/grammar/layout/
 * background rule ids. The preview endpoint serves only this. */
export type ProofreadPreview = MechanicsResult;

export function proofreadPreview(answers: PracticeAnswers, resumeText?: string): ProofreadPreview {
  return mechanicsFindings(answers, resumeText);
}


/* ------------------------------------------------------------------ */
/* FABRICATION = INTEGRITY FAIL (Foundation Amendment §3, DRAFT —     */
/* E-7). An OVERRIDE distinct from score.                             */
/*                                                                     */
/* THRESHOLDS (SME-ruled): the fail triggers on ONE egregious act OR  */
/* a PATTERN OF TWO independent material fabrications. A single       */
/* material contradiction is scored and taught — never failed.        */
/*                                                                     */
/* VOCABULARY LAW (every string this module emits): the engine        */
/* detects contradiction and invention inside the run's own record;   */
/* it NEVER detects intent. Surfaces speak of "claims that cannot     */
/* all be true" — no string accuses the player of lying.              */
/*                                                                     */
/* DISCLOSURE IMMUNITY IS ABSOLUTE — for a real disclosure. Lane D   */
/* (coordinator ruling, 2026-10-19, after three Red Team passes       */
/* proved prose matching unwinnable): the prose-based disarm for      */
/* F2/F3/F4/F6 is DELETED and replaced with DISARM BY REFERENCE —     */
/* structured, subject-bound disclosure acts the player makes on the  */
/* form itself: F2 disarms iff the job row's acting/temporary box is  */
/* checked; F4 iff the other name is declared in the prior-names      */
/* field; F6 iff the termination explanation — the form's own         */
/* termination answer — names the subject employer by a distinctive   */
/* token; F3's youth-work arm stays on the job row's own reason field */
/* with a coherence check against the row it sits on. Prose alone     */
/* (an acting hobby, a name-change story, a denial containing         */
/* "terminated", an account of the WRONG event) disarms nothing in    */
/* those classes anymore — by design. F1 and the F3 cert arm stay     */
/* prose, but confess by the subject's DISTINCTIVE token only. A      */
/* finding still FIRES and is listed when disclosed — disclosure      */
/* changes its armed state, never its existence. Case is normalized   */
/* before any token work, everywhere in this layer.                   */
/*                                                                     */
/* failArmed (per class): classes whose registries aren't Eric-       */
/* passed yet report as FINDINGS ONLY and cannot trigger the fail.    */
/* F1's closed credential registry and F5's dictionary-coverage       */
/* floor are unpassed batch items → failArmed FALSE for F1 and F5     */
/* until those batches land.                                          */
/*                                                                     */
/* THE SIX CLASSES:                                                   */
/*  F1 invented credential — no known family + blank/fake issuer.     */
/*     EGREGIOUS arm (a single act) requires a fabricated credential  */
/*     NUMBER; PracticeAnswers' cert rows carry no number field, so   */
/*     that arm cannot fire from this record shape today — recorded   */
/*     honestly; it arms when the registry/number batch lands.        */
/*  F2 invented/inflated title — a senior title on the resume for     */
/*     the same employer whose application title doesn't carry it.    */
/*     Needs the resume snapshot; application-only runs report none.  */
/*  F3 impossible timeline — a career role dated before the 14th      */
/*     birthday, or a cert expiry before the holder's 10th birthday   */
/*     (definitional absurdities over the form's own dates).          */
/*  F4 identity inconsistency — the resume header name materially     */
/*     differs from the application's legal name (token-subset        */
/*     variants — middle names, initials — are normalized out). The   */
/*     signature mismatch ALONE stays what the core made it: an       */
/*     adjacent-carelessness finding, never integrity.                */
/*  F5 nonsense/bogus content — mash, lorem, pasted question text,    */
/*     placeholder lexicon, dictionary-coverage collapse. EGREGIOUS   */
/*     when nonsense spans ≥3 fields (the whole document).            */
/*  F6 fabrication by concealment — a directly-asked disclosure       */
/*     answered against the run's own record (the core's disclosure   */
/*     contradiction blocker is the detection). Counts as ONE         */
/*     material fabrication toward the pattern — never a fail alone.  */
/* ------------------------------------------------------------------ */

export type FabricationClass =
  | "F1-invented-credential"
  | "F2-invented-title"
  | "F3-impossible-timeline"
  | "F4-identity-inconsistency"
  | "F5-nonsense-content"
  | "F6-concealment"
  | "adjacent-carelessness";

export const FABRICATION_CLASS_META: Record<FabricationClass, { failArmed: boolean; note: string }> = {
  "F1-invented-credential": { failArmed: false, note: "Closed credential registry is an unpassed batch item — findings only." },
  "F2-invented-title": { failArmed: true, note: "Cross-document title contradiction over the run's own record." },
  "F3-impossible-timeline": { failArmed: true, note: "Arithmetic impossibility over the form's own dates." },
  "F4-identity-inconsistency": { failArmed: true, note: "Cross-document identity disagreement beyond normalized variants." },
  "F5-nonsense-content": { failArmed: false, note: "Dictionary-coverage floor is an unpassed batch item — findings only." },
  "F6-concealment": { failArmed: true, note: "A directly-asked disclosure contradicted by the run's own record." },
  "adjacent-carelessness": { failArmed: false, note: "Carelessness the core already blocks on — never integrity." },
};

export interface FabricationFinding {
  field: string;
  ruleId: string;
  class: FabricationClass;
  evidence: string;
  /** A material fabrication (vs. an adjacent/minor note). */
  material: boolean;
  /** The same fact is disclosed somewhere in the run with its
   *  explanation — absolute immunity: a disclosed finding can never
   *  count toward the fail. */
  disclosed: boolean;
  /** One egregious act (sufficient alone, when its class is armed). */
  egregious: boolean;
  /** Copied from FABRICATION_CLASS_META at firing time. */
  failArmed: boolean;
  /** Set in the finalize pass: this finding is part of the basis of
   *  an actual integrity fail. False whenever the run does not fail. */
  integrity: boolean;
}

export interface FabricationResult {
  findings: FabricationFinding[];
  integrityFail: boolean;
  integrityReason: string | null;
  /** Independent material fabrications that count toward the fail
   *  (material, undisclosed, class-armed). */
  materialCount: number;
  /** An egregious act fired (whether or not its class is armed). */
  egregious: boolean;
}

export const INTEGRITY_FAIL_REASON =
  "This run failed on integrity. The record contains claims that cannot all be true — the checks found two or more independent material findings, or one egregious act, under the game's fabrication classes. The engine detects contradiction and invention inside the run's own record; it does not judge intent, and it never checks with any real department. Each finding names the claims that conflict, and the fix starts there. A problem disclosed with its explanation can never cause this result.";

const KNOWN_CREDENTIAL_FAMILIES = [
  "emt", "aemt", "paramedic", "firefighter", "fire fighter", "fire officer", "inspector",
  "cpr", "first aid", "hazmat", "hazardous materials", "wildland", "driver", "operator",
  "instructor", "acls", "pals", "evoc", "rescue", "confined space", "trench", "rope",
  "extrication", "arff", "fire science", "emergency medical", "dispatcher",
];
const FAKE_ISSUER_RE = /^(none|n\/?a|self|self[- ]certified|fake|unknown|me|myself)$/i;
const LOREM_RE = /\blorem\b|\bipsum\b/i;
const QUESTION_TEXT_PHRASES = [
  "have you ever been terminated",
  "are you legally authorized",
  "list your certifications",
  "explain any gaps",
  "reason for leaving",
];
/* ------------------------------------------------------------------ */
/* GH-1 LEXICON REGISTRY — the senior-title detection lexicon for F2, */
/* in ONE named registry (Lane D, 2026-10-19). Eric's GH-1 pass      */
/* ratifies this lexicon; nothing outside this registry may name a    */
/* senior title for detection. Re-attack 3 (NEW-5) proved the old     */
/* seven exact words invisible to "Lt.", "Skipper", "Boss", and the   */
/* misspelled "Captian" — so the registry carries the canonical       */
/* titles, their standard abbreviations, and slang used as resume     */
/* titles, each mapped to its canonical form, and detection adds      */
/* misspelling tolerance: Damerau–Levenshtein distance ≤ 1 against    */
/* the canonical forms for candidate tokens of length ≥ 6. Detection  */
/* reads resume TITLE LINES for the same employer only (the line      */
/* must carry the employer's key token, as before) — prose mentions   */
/* elsewhere never fire F2.                                           */
/* ------------------------------------------------------------------ */
export const SENIOR_TITLE_REGISTRY = {
  /** Canonical senior titles (the forms the GH-1 pass ratifies). */
  canonical: ["captain", "chief", "lieutenant", "lead", "supervisor", "manager", "director"],
  /** Standard abbreviations → canonical form. Lane E audit
   *  (RT4-7): "capt" — the standard written abbreviation for the
   *  exact rank F2 exists to catch — was missing while the rarer
   *  lieut/bc were in; its siblings join it (cpt), as do the
   *  standard manager/supervisor shortenings (mgr, supv).
   *  Lane F (RT5-MED-8): "cap" is REMOVED — as a bare token it is
   *  indefensible: it is the name of the Civil Air Patrol ("CAP
   *  Cadet" is that organization's actual rank styling, squarely
   *  in this product's audience) and an ordinary English word,
   *  while the standard written abbreviation is "Capt." → capt,
   *  which stays. Lane F (RT5-LOW-2): "captn" and "capitan" —
   *  the two tail spellings with real-world standing — join the
   *  map. */
  abbreviations: {
    lt: "lieutenant",
    lieut: "lieutenant",
    ltnt: "lieutenant",
    capt: "captain",
    cpt: "captain",
    captn: "captain",
    capitan: "captain",
    bc: "chief", // battalion chief
    dc: "chief", // deputy chief / district chief
    ac: "chief", // assistant chief
    mgr: "manager",
    supv: "supervisor",
  } as Record<string, string>,
  /** Slang used as resume titles → canonical form. */
  slang: {
    skipper: "captain",
    boss: "supervisor",
  } as Record<string, string>,
} as const;

/** Damerau–Levenshtein distance (optimal string alignment: one
 *  adjacent transposition costs 1, so "captian" is distance 1 from
 *  "captain"). Small inputs only — resume title tokens. */
function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 1) return 2; // the caller only asks "≤ 1?"
  const d: number[][] = Array.from({ length: m + 1 }, (_, i) => {
    const row = new Array<number>(n + 1).fill(0);
    row[0] = i;
    return row;
  });
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        best = Math.min(best, d[i - 2][j - 2] + 1);
      }
      d[i][j] = best;
    }
  }
  return d[m][n];
}

/** Canonical form for one token, or null (exact canonical /
 *  abbreviation / slang, else DL ≤ 1 for tokens of length ≥ 6). */
function canonicalForToken(tok: string): string | null {
  if ((SENIOR_TITLE_REGISTRY.canonical as readonly string[]).includes(tok)) return tok;
  if (SENIOR_TITLE_REGISTRY.abbreviations[tok]) return SENIOR_TITLE_REGISTRY.abbreviations[tok];
  if (SENIOR_TITLE_REGISTRY.slang[tok]) return SENIOR_TITLE_REGISTRY.slang[tok];
  // Lane G (RT6-LOW-2): a PLURAL of a canonical form is the title
  // in plural dress ("Captains", "Chiefs", "Leads"), not a verb
  // inflection — stripping a trailing -s that lands exactly on a
  // canonical form names that form at any length (this is also
  // the only path for "leads", whose stem is under the DL floor).
  // Whether a plural may fire is a SHAPE question, decided by the
  // segment gates in the F2 scan: prose shapes ("Briefed
  // Snohomish chiefs on…") still fail those gates, so the plural
  // path cannot reopen the prose family Lane F closed.
  if (tok.length >= 4 && tok.endsWith("s")) {
    const stem = tok.slice(0, -1);
    if ((SENIOR_TITLE_REGISTRY.canonical as readonly string[]).includes(stem)) return stem;
  }
  if (tok.length >= 6) {
    return SENIOR_TITLE_REGISTRY.canonical.find((c) => damerauLevenshtein(tok, c) <= 1) ?? null;
  }
  return null;
}

/** Is this token an EXACT registry form (canonical / abbreviation
 *  / slang), with no DL tolerance involved? */
function isExactRegistryForm(tok: string): boolean {
  return (
    (SENIOR_TITLE_REGISTRY.canonical as readonly string[]).includes(tok) ||
    tok in SENIOR_TITLE_REGISTRY.abbreviations ||
    tok in SENIOR_TITLE_REGISTRY.slang
  );
}

/** Lane F (RT5-MED-2): a token that reaches a canonical title ONLY
 *  through DL ≤ 1 and carries a verb inflection (-ed / -ing / -es)
 *  or a plural -s of the canonical form is an inflected word, not
 *  a misspelled title: "managed"/"manages" are verb forms of the
 *  manager stem and "chiefs" is a plural, and all three are
 *  ordinary resume prose. Exact registry forms are unaffected, and
 *  genuine misspellings ("captian", "leutenant", "kaptain" — no
 *  inflection suffix) still fire. */
function isInflectedDlMatch(tok: string, canonical: string): boolean {
  if (isExactRegistryForm(tok)) return false;
  // Lane G (RT6-LOW-2): the old second clause excluded every
  // plural of a canonical form wholesale. It is removed: plurals
  // are titles in entry shape (handled by the shape gates), and
  // canonicalForToken now names them through its plural rule —
  // a token that reached its canonical form by plural-stripping
  // is not an "inflected DL match" at all. The -ed/-ing/-es arm
  // stays: "managed"/"manages" are verb forms, never titles.
  if (tok.endsWith("s") && tok.slice(0, -1) === canonical) return false;
  if (/(ed|ing|es)$/.test(tok)) return true;
  return false;
}

/** The senior-title claim in one title SEGMENT, or null. A claim
 *  the application's own title already carries (same canonical
 *  form, or the same raw token) is not an inflation and never
 *  fires. Lane E (RT4-7): adjacent token PAIRS are also read
 *  joined — a title split across a space or hyphen ("Capta in",
 *  "Cap-tain", tokenized to capta/in and cap/tain) names the same
 *  rank as the joined word, and "Captian" (one token, DL 1) has
 *  always fired; the split spellings now fire identically.
 *  Lane F (RT5-LOW-2): joins extend to 3–4 chunks ("Ca pta in"),
 *  but ONLY for exact registry forms of the joined string — the
 *  DL tolerance never applies to a multi-chunk join, so innocent
 *  adjacent words cannot be manufactured into a title by fuzzy
 *  concatenation. (Letter-spaced titles — "C A P T A I N" — are
 *  handled earlier, in the F2 segmenter, which merges a run of
 *  ≥ 3 single-letter tokens into one token before this scan; a
 *  merged run names a title only when the merged string is itself
 *  an exact registry form in this scan, so initialisms like
 *  "E M T" or "U S A" merge harmlessly.) The returned span is the
 *  number of segment tokens the claim consumes, for the F2
 *  structural shape test. */
/* Lane G (RT6-MED-6): the two-letter chief abbreviations `ac`
 * (assistant chief) and `dc` (deputy/district chief) are trade
 * vocabulary first — AC is air conditioning, DC is direct
 * current — and are collision-dense in exactly the non-fire jobs
 * these resumes normally carry. NARROWED FIRING CONDITION
 * (a matcher discipline for GH-1, not a registry content pass):
 * a bare `ac`/`dc` token names a chief ONLY when the line or the
 * employer it is attributed to carries a fire-service context
 * token (fire / chief / battalion / district / department / ems /
 * ambulance / rescue / hazmat / firefighter). Trade contexts —
 * "AC Technician — Cascade Mechanical" for an HVAC Technician,
 * "DC Systems Technician — Cascade Mechanical" for an
 * Electrician — carry none and never fire. The spelled canonical
 * forms ("Assistant Chief", "Deputy Chief") and every other
 * abbreviation are unaffected, and in fire context ("AC —
 * Snohomish County Fire District 7") `ac`/`dc` keep firing.
 * `capt`/`cpt` are NOT narrowed (RT6-LOW-4, ruled). */
const TRADE_COLLISION_ABBREVS = new Set(["ac", "dc"]);
/* Lane H (RT7-MED-3): the context list is FIRE-SERVICE context,
 * not institutional context. Lane G's `district` / `department`
 * are generic government words — they armed the honest rows
 * ("AC Technician — Everett School District", HVAC; "DC
 * Technician — Department of Public Works", Electrician) while
 * adding nothing the fire words don't already carry: a "Fire
 * District" or "Fire Department" employer necessarily carries
 * the token `fire`, which qualifies on its own. Both tokens are
 * therefore REMOVED as standalone context; they qualify only as
 * part of a fire-qualified name, through `fire` itself. The
 * context set a claim is judged against now also includes the
 * application row's OWN title tokens (see the F2 scan): a chief
 * claim against a bare county whose application row is itself a
 * fire-service title ("Firefighter/EMT" at Snohomish County)
 * carries its fire context in the row, and fires. The priced
 * residue is a bare county (or other employer) with NO fire
 * token in the line, the employer, or the row's own title —
 * documented in the Lane H report, not widened away, because
 * widening context to generic government words reopens the
 * false-positive side, which is worse. */
const FIRE_CONTEXT_TOKENS = new Set([
  "fire", "firefighter", "firefighters", "chief", "battalion",
  "ems", "ambulance", "rescue", "hazmat",
]);

function seniorTitleClaim(
  segmentTokens: string[],
  appTitleTokens: Set<string>,
  contextTokens?: Set<string>,
): { raw: string; canonical: string; start: number; span: number } | null {
  const tradeBlocked = (tok: string): boolean =>
    TRADE_COLLISION_ABBREVS.has(tok) &&
    !(contextTokens && [...contextTokens].some((t) => FIRE_CONTEXT_TOKENS.has(t)));
  for (let i = 0; i < segmentTokens.length; i++) {
    const tok = segmentTokens[i];
    const canonical = canonicalForToken(tok);
    if (
      canonical &&
      !tradeBlocked(tok) &&
      !isInflectedDlMatch(tok, canonical) &&
      !appTitleTokens.has(canonical) &&
      !appTitleTokens.has(tok)
    ) {
      return { raw: tok, canonical, start: i, span: 1 };
    }
    if (i + 1 < segmentTokens.length) {
      const joined = tok + segmentTokens[i + 1];
      const joinedCanonical = canonicalForToken(joined);
      if (
        joinedCanonical &&
        !tradeBlocked(joined) &&
        !isInflectedDlMatch(joined, joinedCanonical) &&
        !appTitleTokens.has(joinedCanonical) &&
        !(appTitleTokens.has(tok) && appTitleTokens.has(segmentTokens[i + 1]))
      ) {
        return { raw: `${tok} ${segmentTokens[i + 1]}`, canonical: joinedCanonical, start: i, span: 2 };
      }
    }
    // Lane F: 3–4 chunk joins, exact registry forms only.
    for (let k = 3; k <= 4 && i + k <= segmentTokens.length; k++) {
      const joined = segmentTokens.slice(i, i + k).join("");
      if (!isExactRegistryForm(joined)) continue;
      const joinedCanonical = canonicalForToken(joined) as string;
      if (
        !appTitleTokens.has(joinedCanonical) &&
        !segmentTokens.slice(i, i + k).every((t) => appTitleTokens.has(t))
      ) {
        return { raw: segmentTokens.slice(i, i + k).join(" "), canonical: joinedCanonical, start: i, span: k };
      }
    }
  }
  return null;
}

/* Lane H (RT7-LOW-1 — digit orthography parity): ONE identity
 * normalization for both engines. Digit identity is
 * leading-zero-insensitive ("07" = "7", "SCFD07" = "SCFD7") and
 * a spelled-out number word equals its digit ("Seven" = "7").
 * The map is applied at the identity grain on BOTH sides of
 * every identity match (employer words, acronyms, F2 line
 * tokens, F6 field tokens), so the same written name normalizes
 * identically wherever it appears. Whether a normalized digit
 * NAMES anything is a separate, position question (Lane H,
 * RT7-HIGH-2): normalization never licenses a free-position
 * digit — the naming rules below only count a digit that sits
 * inside the employer's name phrase. */
const NUMBER_WORD_TOKENS: Record<string, string> = {
  zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5",
  six: "6", seven: "7", eight: "8", nine: "9", ten: "10",
  eleven: "11", twelve: "12", thirteen: "13", fourteen: "14",
  fifteen: "15", sixteen: "16", seventeen: "17", eighteen: "18",
  nineteen: "19", twenty: "20", thirty: "30", forty: "40",
  fifty: "50", sixty: "60", seventy: "70", eighty: "80", ninety: "90",
  // Lane J (RT9-HIGH-1 + RT9-LOW-1): spelled ORDINALS equal their
  // digits at the identity grain, exactly as cardinals already
  // did ("Seventh" = "7", "Twenty-Third" composes to "23" in
  // mergeCompoundNumbers). "first" / "second" / "third" are
  // deliberately NOT mapped here: they are grade-phrase words
  // ("Captain First Class") whose position discipline lives in
  // the F2 grade rules; the compound composer below consumes
  // them only when they complete a tens/hundreds number.
  fourth: "4", fifth: "5", sixth: "6", seventh: "7", eighth: "8",
  ninth: "9", tenth: "10", eleventh: "11", twelfth: "12",
  thirteenth: "13", fourteenth: "14", fifteenth: "15",
  sixteenth: "16", seventeenth: "17", eighteenth: "18",
  nineteenth: "19", twentieth: "20", thirtieth: "30",
  fortieth: "40", fiftieth: "50", sixtieth: "60",
  seventieth: "70", eightieth: "80", ninetieth: "90",
};
/* Lane I (RT8-HIGH-1): the standard written abbreviations of
 * name words expand to the words they abbreviate, on BOTH sides
 * of every identity match — "Dist. 7" is District 7 and "Mt.
 * Vernon" is Mount Vernon when the engine accuses (F2) and when
 * it credits a disclosure (F6), identically. The expansion lives
 * in the one normalization every identity token passes through,
 * so no engine can accept a formal form the other refuses. */
const ABBREV_EXPANSION_TOKENS: Record<string, string> = {
  dist: "district", dept: "department", st: "saint", ft: "fort", co: "county",
};
/* Lane J (RT9-HIGH-1): "mt" no longer expands to "mount" — the
 * old map sent "Mt. View" to *Mount* View, a different employer
 * from Mountain View, while "Mt. Vernon" needed *Mount*. The
 * abbreviation is genuinely ambiguous between the two words, so
 * it stays unexpanded and the equivalence lives in
 * tokenFuzzyEq's MOUNT_FORM_TOKENS class below: mt / mtn /
 * mount / mountain are one identity class at every fuzzy
 * identity match, in both engines. */
const MOUNT_FORM_TOKENS = new Set(["mt", "mtn", "mount", "mountain"]);
function normIdentityToken(tok: string): string {
  if (ABBREV_EXPANSION_TOKENS[tok]) return ABBREV_EXPANSION_TOKENS[tok];
  if (NUMBER_WORD_TOKENS[tok]) return NUMBER_WORD_TOKENS[tok];
  // Lane J (RT9-HIGH-1): an ordinal-numeric token equals its
  // cardinal ("7th" = "7", "23rd" = "23", "100th" = "100").
  const ordinal = /^(\d+)(?:st|nd|rd|th)$/.exec(tok);
  if (ordinal) return ordinal[1].replace(/^0+(?=\d)/, "");
  // Strip leading zeros from every digit run ("07" → "7",
  // "scfd07" → "scfd7"); a run of only zeros collapses to "0".
  return tok.replace(/\d+/g, (run) => run.replace(/^0+(?=\d)/, ""));
}

/* Lane I (RT8-LOW-1): a spelled compound number is ONE number.
 * After per-token normalization a tens value (20–90) directly
 * followed by a unit value (1–9) merges to their sum, so
 * "Twenty-Three" and "Twenty Three" are the token "23" in name
 * position in both engines, exactly as "23" is — and a compound
 * in free position merges too, where the position rules still
 * name nothing with it. Applied to every identity token LIST
 * (employer words, field tokens, resume-line tokens), never to
 * a token in isolation. */
const TENS_TOKENS = new Set(["20", "30", "40", "50", "60", "70", "80", "90"]);
/* Lane J (RT9-HIGH-1 + RT9-LOW-1): the composer is the full
 * spelled-number grammar, not just tens+unit:
 *  · a district-number MARKER ("no" / "num" / "number") directly
 *    before a digit is not part of the name's identity — "District
 *    No. 7", "District Num. 7", "District Number 7" and "District
 *    7" are the same token list, on every side of every match;
 *  · HUNDREDS compose: a unit before "hundred" multiplies, and
 *    following tens/units add ("One Hundred" = "100", "One
 *    Hundred Twenty-Three" = "123", "One Hundredth" = "100");
 *  · "first" / "second" / "third" complete a number ONLY as the
 *    unit of a tens or hundreds compound ("Twenty-Third" = "23")
 *    — standing alone they stay words, so the grade phrases that
 *    read them ("Captain Third Class") are untouched. */
const DISTRICT_NUMBER_MARKER_TOKENS = new Set(["no", "num", "number"]);
const COMPOUND_ORDINAL_UNITS: Record<string, number> = { first: 1, second: 2, third: 3 };
/* Lane K (RT10-LOW-1): the composer above Lane J is replaced by a
 * spelled-number GRAMMAR PARSER. Lane J's style sheet composed
 * tens and hundreds with no internal "and" and stopped at 999, so
 * the formal written forms writers actually use — "One Hundred
 * and Twenty-Three" (123), "One Thousand and Seven" (1007) —
 * stayed ARMED in F6 while F2 fired on the alphabetic distinctive.
 * The grammar (tokens arrive normIdentityToken'd: number words are
 * already digits, "hundred"/"hundredth"/"thousand"/"thousandth"
 * and the compound ordinal units stay words):
 *   tail  := tens [unit] | unit
 *   group := unit "hundred" [["and"] tail] | unit "hundredth" | tail
 *   full  := group [["thousand" [["and"] group] | "thousandth"]]
 * A maximal number phrase parses as one token. Hard constraints,
 * unchanged from Lane J: "first"/"second"/"third" complete a
 * number ONLY as a compound unit (a tail unit after a tens, or
 * the tail of a hundred/thousand group) — standalone they stay
 * grade-phrase words; "and" is consumed ONLY mid-parse between
 * number material, so a name conjunction ("Snohomish and Cascade
 * Ambulance") and every non-number call site behave identically;
 * the district-number marker drop above is unchanged;
 * "hundredth"/"thousandth" compose and CLOSE, as "hundredth"
 * did. A literal digit token ≥ 100 is a complete number on its
 * own and never a grammar multiplier. The parser runs on
 * span-carrying tokens so the F2 digit-position rule (Lane K,
 * RT10-MED-3) can measure raw gaps between the tokens that
 * survive composition; the string entry point below is the same
 * code with dummy spans, so every call site's token sequence is
 * the parser's sequence by construction. */
interface NumberTokenSpan {
  t: string;
  s: number;
  e: number;
  /* Lane K provenance: true when this token was composed by a
   * production Lane J's composer did not have — an internal
   * "and" or a thousand scale inside the consumed phrase. The
   * digit-only-distinctive gate (the spelled-form twin of the
   * roman ruling) reads it: the new grammar's reach names only
   * for employers with an alphabetic distinctive token, while
   * every form Lane J already composed (plain digits, tens,
   * no-"and" hundreds) names for digit-only employers exactly
   * as it did. Employer-side composition ignores the flag — a
   * job row's own identity is what it is, spelled however it is
   * spelled. */
  x?: boolean;
  /* Lane L (RT11-LOW-2): true when the token's RAW written form
   * was numeral-styled (all-uppercase or title-case) in the
   * source text. The identity tokenizers lowercase before
   * matching; this flag is the one case signal the roman
   * collision rule (ROMAN_COLLISION_WORDS) reads, carried on
   * the span so it survives composition aligned with its
   * token. Composed (spelled-number) tokens are digits, never
   * roman words, so the flag is inert for them. */
  st?: boolean;
}
function mergeCompoundNumbersSpans(toks: NumberTokenSpan[]): NumberTokenSpan[] {
  const filtered = toks.filter(
    (tok, i) =>
      !(
        DISTRICT_NUMBER_MARKER_TOKENS.has(tok.t) &&
        i + 1 < toks.length &&
        /^\d+$/.test(toks[i + 1].t)
      ),
  );
  const digitVal = (i: number): number | null => {
    const t = filtered[i]?.t;
    return t !== undefined && /^\d+$/.test(t) ? Number(t) : null;
  };
  const unitAt = (i: number, allowOrdinal: boolean): number | null => {
    const v = digitVal(i);
    if (v !== null) return v >= 1 && v <= 9 ? v : null;
    if (allowOrdinal && filtered[i] !== undefined && filtered[i].t in COMPOUND_ORDINAL_UNITS) {
      return COMPOUND_ORDINAL_UNITS[filtered[i].t];
    }
    return null;
  };
  /* tail := tens [unit] | unit. A lone ordinal unit may head a
   * tail only in compound position (allowOrdinal: the remainder
   * of a hundred/thousand group) — never at a phrase start. */
  const parseTail = (
    i: number,
    allowOrdinal: boolean,
  ): { v: number; end: number } | null => {
    const v = digitVal(i);
    if (v === null) {
      const u = unitAt(i, allowOrdinal);
      return u === null ? null : { v: u, end: i + 1 };
    }
    if (TENS_TOKENS.has(filtered[i].t)) {
      const u = unitAt(i + 1, true);
      return u === null ? { v, end: i + 1 } : { v: v + u, end: i + 2 };
    }
    return { v, end: i + 1 };
  };
  const parseGroup = (
    i: number,
    allowOrdinal: boolean,
  ): { v: number; end: number; closed: boolean; literal: boolean } | null => {
    const v = digitVal(i);
    if (v !== null && v >= 1 && v <= 9) {
      const scale = filtered[i + 1]?.t;
      if (scale === "hundred" || scale === "hundredth") {
        const base = v * 100;
        if (scale === "hundredth") return { v: base, end: i + 2, closed: true, literal: false };
        const j = i + 2;
        if (filtered[j]?.t === "and") {
          const tail = parseTail(j + 1, true);
          if (tail) return { v: base + tail.v, end: tail.end, closed: false, literal: false };
        }
        const tail = parseTail(j, true);
        if (tail) return { v: base + tail.v, end: tail.end, closed: false, literal: false };
        return { v: base, end: j, closed: false, literal: false };
      }
    }
    const tail = parseTail(i, allowOrdinal);
    if (!tail) return null;
    return {
      v: tail.v,
      end: tail.end,
      closed: false,
      literal: tail.end === i + 1 && tail.v >= 100,
    };
  };
  const parseFull = (
    i: number,
  ): { v: number; end: number } | null => {
    const g = parseGroup(i, false);
    if (!g) return null;
    if (g.closed || g.literal) return { v: g.v, end: g.end };
    const scale = filtered[g.end]?.t;
    if (scale === "thousand" || scale === "thousandth") {
      const base = g.v * 1000;
      if (scale === "thousandth") return { v: base, end: g.end + 1 };
      const j = g.end + 1;
      if (filtered[j]?.t === "and") {
        const rem = parseGroup(j + 1, false);
        if (rem) return { v: base + rem.v, end: rem.end };
      }
      const rem = parseGroup(j, false);
      if (rem) return { v: base + rem.v, end: rem.end };
      return { v: base, end: j };
    }
    return { v: g.v, end: g.end };
  };
  const out: NumberTokenSpan[] = [];
  let i = 0;
  while (i < filtered.length) {
    if (digitVal(i) !== null) {
      const f = parseFull(i);
      if (f && f.end > i + 1) {
        const extended = filtered
          .slice(i, f.end)
          .some((tok) => tok.t === "and" || tok.t === "thousand" || tok.t === "thousandth");
        out.push({
          t: String(f.v),
          s: filtered[i].s,
          e: filtered[f.end - 1].e,
          ...(extended ? { x: true } : {}),
        });
        i = f.end;
        continue;
      }
      if (f && f.end === i + 1) {
        out.push(filtered[i]);
        i = f.end;
        continue;
      }
    }
    out.push(filtered[i]);
    i++;
  }
  return out;
}
function mergeCompoundNumbers(toks: string[]): string[] {
  return mergeCompoundNumbersSpans(toks.map((t) => ({ t, s: 0, e: 0 }))).map((x) => x.t);
}

/* Lane L (RT11-LOW-1): the employer-side composition, span form.
 * employerWordTokens below returns the same token sequence
 * through the string entry point; this twin keeps each composed
 * token's provenance (NumberTokenSpan.x), so a gate can ask
 * whether the EMPLOYER's own spelling of its digit is extended
 * — the pair grain the provenance refusal is keyed on. */
function employerWordTokenSpans(employer: string): NumberTokenSpan[] {
  return mergeCompoundNumbersSpans(
    (employer ?? "")
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean)
      .map((t) => ({ t: normIdentityToken(t), s: 0, e: 0 })),
  );
}

/** ≥3-letter acronym/initialism candidates built from an
 *  employer's own words ("Snohomish County Fire District 7" →
 *  scfd, scfd7). Shared by F2 attribution and F6 naming parity
 *  (Lane F, RT5-MED-5: a form the engine accepts as naming an
 *  employer when it accuses must also name it when it discloses). */
function acronymsOf(employer: string): Set<string> {
  const words = employerWordTokens(employer);
  const initials = words.filter((w) => /^[a-z]/.test(w)).map((w) => w[0]).join("");
  const digits = words.filter((w) => /^\d+$/.test(w)).join("");
  const out = new Set<string>();
  if (initials.length >= 3) out.add(initials);
  if (digits && (initials + digits).length >= 3) out.add(initials + digits);
  return out;
}

/** Every word token of an employer's name, digits included
 *  (tokenize() drops short tokens; employer identity work needs
 *  "7" and "ace" as written). Lane H: tokens pass through the
 *  digit-orthography normalization above, so an employer's own
 *  "07" / "Seven" is the same identity as its "7" everywhere. */
function employerWordTokens(employer: string): string[] {
  return mergeCompoundNumbers(
    (employer ?? "")
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean)
      .map(normIdentityToken),
  );
}

/* Lane G (RT6-MED-2 — "the digit is the name"): tokenize() matches
 * letters only, so at the segment grain every district number was
 * destroyed before any identity test ran — naming District 7
 * disarmed concealment of District 5, and the distinguishing
 * acronym "SCFD7" could never be present in a field segment.
 * Identity work (F6 naming, F2 attribution, distinctive sets)
 * reads at THIS grain: alphanumeric runs stay whole ("scfd7" is
 * one token), digit tokens are kept at any length, and alphabetic
 * tokens keep tokenize()'s ≥ 3 floor. */
function tokenizeIdentity(text: string): string[] {
  // Lane J (RT9-HIGH-1): the identity grain SPLITS on apostrophes,
  // exactly as employerWordTokens and normText already did —
  // "O'Brien" is the tokens o + brien on every side of every
  // identity match. Previously this tokenizer (and the F6 chunker)
  // kept "o'brien" whole, a third grain that could never see the
  // employer's own string written verbatim. (The dropped-apostrophe
  // form "OBrien" still names in F6 through the DL ≤ 1 distinctive
  // span — obrien ~ brien — and in F2 through the fuzzy distinctive
  // hit in matchJobOnLine; the spaced form "O Brien" tokenizes to
  // the verbatim grain in both engines.)
  const raw = (text ?? "").toLowerCase().match(/[a-z0-9]+/g) ?? [];
  return mergeCompoundNumbers(
    raw
      .map((t) => normIdentityToken(t))
      .filter(
        (t) =>
          /\d/.test(t) || t.length >= 3 || MOUNT_FORM_TOKENS.has(t) ||
          // Lane K (RT10-LOW-2): two-letter canonical roman tokens
          // ("iv", "vi") are kept past the floor, the mount-class
          // precedent — single letters stay below it (see the
          // fieldTokenChunks note).
          (t.length === 2 && romanNumeralValue(t) !== null),
      ),
  );
}

/** Employer distinctive tokens at the identity grain: the
 *  word-level distinctive set, PLUS the employer's digit tokens —
 *  a district number is distinctive by definition in this
 *  profession. Generic/descriptor filtering is unchanged for
 *  alphabetic tokens; digits are never generic. */
function employerDistinctiveTokens(employer: string): string[] {
  const words = employerWordTokens(employer);
  const digits = words.filter((w) => /^\d+$/.test(w));
  const alpha = (min: number) =>
    words.filter(
      (w) =>
        !/^\d+$/.test(w) &&
        w.length >= min &&
        !GENERIC_SUBJECT_TOKENS.has(w) &&
        !GENERIC_DESCRIPTOR_TOKENS.has(w),
    );
  const long = alpha(4);
  const chosen = long.length > 0 ? long : alpha(3);
  return [...new Set([...chosen, ...digits])];
}

/* ------------------------------------------------------------------ */
/* Distinctiveness (Lane D) — which tokens can REFER to a subject.    */
/* A token refers only if it is long enough (≥ 4) and is not one of   */
/* the profession's generic nouns or a generic descriptor: "fire",    */
/* "county", "district" occur in half the employers in the state and  */
/* refer to none of them (re-attack 3, NEW-1), and "advanced" is a    */
/* level adjective, not a credential's name (RT3-LOW-2). Matching is  */
/* whole-token and case-insensitive — tokenize() lowercases before    */
/* any token work, everywhere in this layer. If a subject carries no  */
/* ≥ 4 distinctive token at all (the cert "EMT"), the ≥ 3 tokens are  */
/* used rather than leaving the subject unnameable.                   */
/* ------------------------------------------------------------------ */
const GENERIC_SUBJECT_TOKENS = new Set([
  "fire", "county", "district", "city", "department", "ems", "medical",
  "services", "co", "inc", "llc",
  // Lane E (RT4-2a): "ambulance" is the profession's common noun
  // for the vehicle/company type, exactly as "fire" is for a fire
  // district — a denial containing it names no employer. Its kin
  // (transport/rescue/company-form words) join the floor.
  "ambulance", "transport", "transportation", "rescue",
  "company", "corp", "corporation", "ltd", "authority",
]);
const GENERIC_DESCRIPTOR_TOKENS = new Set([
  "advanced", "basic", "general", "senior", "junior", "master",
  "certified", "professional", "national", "international",
]);

export function distinctiveTokens(text: string): string[] {
  const usable = (min: number) =>
    tokenize(text).filter(
      (t) =>
        t.length >= min &&
        !GENERIC_SUBJECT_TOKENS.has(t) &&
        !GENERIC_DESCRIPTOR_TOKENS.has(t),
    );
  const long = usable(4);
  return long.length > 0 ? [...new Set(long)] : [...new Set(usable(3))];
}

/** Whole-token, case-insensitive presence of any token in a field. */
const fieldNamesToken = (fieldLowerTokens: Set<string>, tokens: string[]): boolean =>
  tokens.some((t) => fieldLowerTokens.has(t));

/* ------------------------------------------------------------------ */
/* SEGMENT IDENTITY (Lane E, re-attack 4's evolution idea) — ONE      */
/* primitive for every subject match in this layer (F4 prior names,  */
/* F6 employer naming, F1/F3-cert distinctive naming). Names are      */
/* bound as NAMES, not bags of tokens: both the subject and the       */
/* candidate field are parsed into comma/semicolon segments (prose    */
/* fields additionally split on sentence/clause punctuation), and a   */
/* match counts only at segment level —                                        */
/*   · a DECLARATION segment names a subject name only when every     */
/*     token in the segment belongs to ONE side of the subject        */
/*     (fuzzy-subset, distinct pairing), the segment names that       */
/*     side's SURNAME, and it is not a lone first name. A lone          */
/*     surname counts only for the resume/header side — the classic   */
/*     maiden-name declaration. A lone token that is the subject's    */
/*     tokens concatenated ("JordanEllis") also names that side.      */
/*     Cross-name collisions ("Jordan Smith", "Maria Rivera",         */
/*     "Alex Smith", "Jordan Ellison") carry a token belonging to     */
/*     no side, or to the wrong pairing, and fail structurally.       */
/*   · a PROSE segment names an employer only when it contains ALL    */
/*     of the employer's distinctive tokens (generic floor applied     */
/*     per subject: "ambulance" alone names nothing). An employer     */
/*     with NO distinctive token ("County EMS") is named by a         */
/*     segment containing its full core name, verbatim.               */
/* Misspelling tolerance (DL ≤ 1) lives INSIDE the segment match —    */
/* segment first, tolerance within it — so it cannot reopen the       */
/* collisions the segment binding closes.                             */
/* ------------------------------------------------------------------ */

/* Lane K (RT10-LOW-2): roman↔arabic numeral equivalence at the
 * identity grain. A canonical roman token ("vii", "iv", "xii") is
 * the same district number as its arabic digit token, exactly as
 * "Mt." is the same word as "Mount" — an equivalence class at
 * match time, not a normalization, so each side keeps its written
 * form everywhere else. Canonical form only: the strict grammar
 * below (subtractive pairs in their one legal position, no
 * repeated V/L/D) is what separates a numeral from an English
 * word that merely uses numeral letters ("vivid", "civil" and
 * "mild" all fail it). The equivalence applies ONLY to a
 * digit-token ↔ roman-token pair: roman↔roman is exact equality
 * above, and two digit tokens are never joined by it. */
const ROMAN_NUMERAL_RE = /^(m{0,3})(cm|cd|d?c{0,3})(xc|xl|l?x{0,3})(ix|iv|v?i{0,3})$/;
function romanNumeralValue(t: string): number | null {
  if (!t || !ROMAN_NUMERAL_RE.test(t)) return null;
  const vals: Record<string, number> = { i: 1, v: 5, x: 10, l: 50, c: 100, d: 500, m: 1000 };
  let total = 0;
  for (let k = 0; k < t.length; k++) {
    const cur = vals[t[k]];
    const nxt = k + 1 < t.length ? vals[t[k + 1]] : 0;
    total += cur < nxt ? -cur : cur;
  }
  return total;
}
function romanDigitPairEq(a: string, b: string): boolean {
  const aDig = /^\d+$/.test(a);
  const bDig = /^\d+$/.test(b);
  if (aDig === bDig) return false;
  const dig = aDig ? a : b;
  const rom = aDig ? b : a;
  const v = romanNumeralValue(rom);
  return v !== null && v === Number(dig);
}

/* Lane L (RT11-LOW-2): the ROMAN COLLISION WORD LIST — attested
 * common English words whose lowercase form is a canonical
 * roman numeral, maintained word-by-word like
 * DIVISION_HEAD_WORDS (each member is attested in the Lane L
 * builder section of the build record). A collision token pairs
 * as a numeral ONLY when its raw written form is numeral-styled
 * (romanTokenStyled: all-uppercase or title-case — the styling
 * a directory line gives a numeral); a lowercase token stays
 * the English word it is, so honest prose ("the District mix of
 * city and rural calls") cannot complete a core by accident.
 * Non-collision canonical romans pair regardless of case, as
 * they always have. The surname class (Di/Li/Xi/Mi as proper
 * nouns) is NOT this list: "li"/"xi"/"mi" sit here for their
 * common-noun lives (a unit of distance, a Greek letter, a
 * musical note), and title-case surname forms pair under the
 * styling rule exactly as directory styling does — priced in
 * the record, not smoothed. */
const ROMAN_COLLISION_WORDS = new Set(["mix", "mi", "li", "xi", "div"]);
/** True when a raw token as written is numeral-styled: every
 *  letter uppercase ("MIX"), or title-case ("Mix"). A token
 *  with no letters is never styled; mixed interior case
 *  ("mIx") is not a styling. */
function romanTokenStyled(raw: string): boolean {
  const letters = (raw ?? "").replace(/[^a-zA-Z]/g, "");
  if (letters.length === 0) return false;
  if (letters === letters.toUpperCase()) return true;
  return (
    letters[0] === letters[0].toUpperCase() &&
    letters.slice(1) === letters.slice(1).toLowerCase()
  );
}
/** True when the roman half of a digit↔roman pair is a
 *  collision word written as prose (not numeral-styled): the
 *  pair must not form. Exact equality is unaffected (this
 *  helper is consulted only about the roman class): a field
 *  token that IS the employer's word still matches it. */
function romanPairSuppressed(fieldTok: string, styled: boolean | undefined, otherTok: string): boolean {
  return (
    ROMAN_COLLISION_WORDS.has(fieldTok) &&
    styled !== true &&
    romanDigitPairEq(fieldTok, otherTok)
  );
}

/** DL ≤ 1 fuzzy token equality, gated on a minimum token length. */
function tokenFuzzyEq(a: string, b: string, minLen = 4, allowRoman = true): boolean {
  if (a === b) return true;
  // Lane J (RT9-HIGH-1): the mount/mountain abbreviation class —
  // mt / mtn / mount / mountain are one word's written forms
  // (see ABBREV_EXPANSION_TOKENS note), equal at any length.
  if (MOUNT_FORM_TOKENS.has(a) && MOUNT_FORM_TOKENS.has(b)) return true;
  // Lane K (RT10-LOW-2): the roman↔arabic class, equal at any
  // length like the mount class. Callers that must refuse the
  // cross-form (fieldNamesEmployer's digit-only-distinctive
  // gate) pass allowRoman = false; every other caller is listed
  // in the Lane K record with its safety argument.
  if (allowRoman && romanDigitPairEq(a, b)) return true;
  if (Math.min(a.length, b.length) < minLen) return false;
  return damerauLevenshtein(a, b) <= 1;
}

/** Split a field into segments and tokenize each (empty dropped).
 *  `identity` reads at the digit-preserving grain (Lane G). */
function fieldSegments(text: string, prose = false, identity = false): string[][] {
  const parts = (text ?? "").split(prose ? /[,;.!?\n]/ : /[,;\n]/);
  return parts.map((p) => (identity ? tokenizeIdentity(p) : tokenize(p))).filter((t) => t.length > 0);
}

/* Lane I (RT8-HIGH-1 — round-trip parity for written names): F6
 * naming judges a field's TOKEN STREAM, not its punctuation
 * segments. Punctuation INSIDE a written name (the periods of
 * "No." / "Dist." / "Mt.", a comma inside the name) is SOFT —
 * mere token separation — so a name phrase is matched over the
 * stream exactly as F2's flattened line sequence matches it.
 * A sentence boundary between DIFFERENT mentions stays HARD:
 * a period / "!" / "?" that ends a sentence starts a new chunk,
 * and no phrase span crosses a chunk. The period of a known
 * abbreviation (no / dist / dept / mt / st / dr / co / inc / …)
 * or of a single-letter initial is not a sentence boundary —
 * it is the name's own punctuation. Commas, semicolons and
 * newlines are soft separators, as they are on the F2 side.
 * Each returned chunk is one hard-boundary-free token run, and
 * every naming path in fieldNamesEmployer judges per chunk —
 * so two mentions in two sentences can never combine into a
 * name neither sentence phrases, while a formal name written
 * across its own internal punctuation phrases in full. */
const SENTENCE_SOFT_PERIOD_TOKENS = new Set([
  "no", "num", "dist", "dept", "mt", "mtn", "st", "dr", "mr", "mrs", "ms", "co", "inc",
  "llc", "corp", "ave", "blvd", "rd", "ft", "pt", "jr", "sr", "vs", "etc",
]);
/* Lane K: each chunk also carries the spelled-number provenance
 * of its tokens (NumberTokenSpan.x — composed via an internal
 * "and" or a thousand scale), aligned index-for-index with the
 * tokens, so fieldNamesEmployer's digit-only gate can refuse the
 * new grammar's reach without touching any token sequence. */
interface FieldChunk {
  toks: string[];
  ext: boolean[];
  /* Lane L (RT11-LOW-2): per-token numeral-styling flags
   * (NumberTokenSpan.st), aligned index-for-index with toks —
   * the raw case the chunker used to discard, carried for the
   * roman collision rule in fieldNamesEmployer. */
  styled: boolean[];
}
function fieldTokenChunks(text: string): FieldChunk[] {
  const src = text ?? "";
  const chunks: FieldChunk[] = [];
  let current: NumberTokenSpan[] = [];
  let prevRaw = "";
  let lastEnd = 0;
  const flush = () => {
    const merged = mergeCompoundNumbersSpans(current);
    if (merged.length > 0) {
      chunks.push({
        toks: merged.map((x) => x.t),
        ext: merged.map((x) => x.x === true),
        styled: merged.map((x) => x.st === true),
      });
    }
    current = [];
  };
  // Lane J (RT9-HIGH-1): the chunker reads at the same apostrophe
  // grain as every other identity tokenizer — it splits on the
  // apostrophe ("O'Brien" → o + brien, the o then drops at the
  // length floor exactly as employerWordTokens' short tokens are
  // carried by their distinctive partner), so the employer's own
  // string, copied verbatim, phrases here.
  for (const m of src.matchAll(/[a-z0-9]+/gi)) {
    const idx = m.index ?? 0;
    if (prevRaw) {
      const sep = src.slice(lastEnd, idx);
      if (/[.!?]/.test(sep)) {
        const soft =
          SENTENCE_SOFT_PERIOD_TOKENS.has(prevRaw) ||
          (/^[a-z]$/.test(prevRaw) && !/[!?]/.test(sep));
        if (!soft) flush();
      }
    }
    const rawTok = m[0].toLowerCase();
    const norm = normIdentityToken(rawTok);
    // Lane J: a two-letter abbreviation token ("mt") is identity
    // material even though it fails the length floor — Lane I's
    // expansion to "mount" used to carry it past this filter,
    // and the unexpanded class token must be carried explicitly.
    // Lane K (RT10-LOW-2): a canonical roman token ("iv", "vi")
    // is identity material by the same precedent — it is a
    // district number in its other numeral system, and the
    // roman↔arabic class in tokenFuzzyEq can only see it if the
    // chunker keeps it. Length ≥ 2 only: a single letter is an
    // apostrophe fragment or an initial before it is a numeral
    // ("D'Angelo" sheds "d"), and the coordinator's ruling
    // already prices "i" as the most ambiguous token in
    // English — single-letter romans stay below the floor in
    // both identity tokenizers (a named residue in the record).
    if (
      /\d/.test(norm) || norm.length >= 3 || SENTENCE_SOFT_PERIOD_TOKENS.has(rawTok) ||
      (norm.length === 2 && romanNumeralValue(norm) !== null)
    ) current.push({ t: norm, s: 0, e: 0, st: romanTokenStyled(m[0]) });
    prevRaw = rawTok;
    lastEnd = idx + m[0].length;
  }
  flush();
  return chunks;
}

/* Lane F (RT5-HIGH-1): the declaration parser speaks human. The
 * field's label teaches no separator or purity rule, so the modal
 * honest declarations — wrapper labels ("Formerly Jordan Ellis",
 * "Maiden name: Jordan Ellis"), parenthetical annotations
 * ("Jordan Ellis (maiden name)"), a nickname in quotes between the
 * names ("Jordan 'Jordy' Ellis"), and names joined by "and", a
 * period, or a slash — must not be defeated by their decoration.
 * The parser therefore (a) segments on comma / semicolon / period
 * / slash / newline and on the word "and", (b) drops parenthesized
 * and quoted matter (annotations and nicknames) when the segment
 * still carries tokens outside them, and (c) when a segment
 * carries a wrapper word, drops the closed annotation vocabulary
 * around it. Splitting creates segments and each segment is judged
 * on its own: a declaration listing BOTH names disarms because
 * the other name is genuinely there; a segment naming a stranger
 * still names nobody — every armed collision from passes 4–5
 * ("Jordan Smith", "Maria Rivera", "Alex Smith", "Jordan
 * Ellison", "Ellis Ellis", cross-concatenations, lone first
 * names, surname shapes against the legal side) stays armed,
 * because none of those segments is a subset of one side under
 * the pairing rules below, with or without decoration. */
const DECLARATION_WRAPPER_TOKENS = new Set([
  "formerly", "previously", "previous", "maiden", "aka", "nee", "born", "birth", "prior",
]);
/* Lane G (RT6-HIGH-2): the label vocabulary generalizes. The
 * annotation set now carries the whole label family of the
 * standard name forms — previous*, birth/born, legal, maiden,
 * former, also known as, name at birth, prior names include,
 * went by, was/my name — and the drop rule no longer requires a
 * closed-list "trigger": ANY annotation token in a segment marks
 * it as labelled, and every annotation token is dropped. A name
 * token is never an annotation token, so collisions are
 * untouched. In addition, a LABEL-SHAPED PREFIX — a short phrase
 * (≤ 6 tokens) ending in ":" — separates label from value
 * whatever words the label uses, so the next sibling label
 * ("Maiden surname:", "Original name:", "Pre-marriage name:")
 * is caught by its shape even when its words are new. */
const DECLARATION_ANNOTATION_TOKENS = new Set([
  ...DECLARATION_WRAPPER_TOKENS,
  "name", "names", "legal", "also", "known", "as", "at", "former",
  "was", "is", "went", "by", "include", "includes", "including",
  "changed", "change", "from", "called", "nickname", "alias",
  "surname", "given", "family", "original", "used", "use",
]);

function declarationSegments(text: string): string[][] {
  const parts = (text ?? "").split(/[,;.!?/\n→]|\s+and\s+|->/i);
  const segs: string[][] = [];
  const pushTokens = (toks: string[]) => {
    // Split on residual transition tokens ("nee", and "to" when
    // it sits between two name runs): "Jordan Ellis nee Rivera"
    // and "Changed from Jordan Ellis to Alex Rivera" each carry
    // two declarations, and each side is judged on its own.
    const subs: string[][] = [[]];
    for (const t of toks) {
      if (t === "nee" || (t === "to" && subs[subs.length - 1].length > 0)) subs.push([]);
      else subs[subs.length - 1].push(t);
    }
    for (let sub of subs) {
      if (sub.some((t) => DECLARATION_ANNOTATION_TOKENS.has(t))) {
        sub = sub.filter((t) => !DECLARATION_ANNOTATION_TOKENS.has(t));
      }
      if (sub.length > 0) segs.push(sub);
    }
  };
  const pushText = (raw: string) => {
    let part = raw;
    // Label-shaped prefix: a short phrase ending in ":" is a
    // label; the value after it is the declaration.
    for (let guard = 0; guard < 3; guard++) {
      const idx = part.indexOf(":");
      if (idx < 0) break;
      const prefixToks = tokenize(part.slice(0, idx));
      const rest = part.slice(idx + 1);
      if (prefixToks.length >= 1 && prefixToks.length <= 6 && rest.trim().length > 0) {
        part = rest;
      } else break;
    }
    // Transition split at TEXT level ("…Ellis to Alex…", "…nee
    // Rivera"): tokenize() drops the 2-letter "to" before any
    // token-level split could see it.
    for (const piece of part.split(/\s+(?:nee|to)\s+/i)) pushTokens(tokenize(piece));
  };
  for (const rawPart of parts) {
    // Lane G: quoted and parenthesized spans are SEGMENTS IN
    // THEIR OWN RIGHT, judged independently — a name in quotes
    // is the declaration, not decoration ("Formerly 'Jordan
    // Ellis'", "Jordan 'Ellis'"). The spans are STILL removed
    // from the enclosing segment, so the nickname shape keeps
    // working exactly as Lane F built it: the enclosing segment
    // of "Jordan 'Jordy' Ellis" is "Jordan Ellis" (disarms) and
    // the quoted "Jordy" segment names nobody.
    const spans: string[] = [];
    const enclosing = rawPart.replace(
      /\(([^)]*)\)|'([^']*)'|"([^"]*)"|“([^”]*)”|‘([^’]*)’/g,
      (_m, ...groups: string[]) => {
        const inner = groups.find((g) => typeof g === "string");
        if (inner && inner.trim()) spans.push(inner);
        return " ";
      },
    );
    pushText(enclosing);
    for (const span of spans) pushText(span);
    // If every candidate emptied (the part was pure decoration
    // punctuation), fall back to the original text as Lane F did.
    if (tokenize(rawPart).length > 0 && tokenize(enclosing).length === 0 && spans.length === 0) {
      pushText(rawPart);
    }
  }
  return segs;
}

/* Lane F (RT5-LOW-1, coordinator direction): the DL ≤ 1 tolerance
 * inside a declaration segment is a ONE-TYPO BUDGET, and it is
 * spent asymmetrically. A fuzzy pairing on the SURNAME token is
 * allowed when every other pairing is exact; a fuzzy pairing on
 * a given/middle token is allowed only when the surname pairing
 * is exact AND the fuzzy pair does not land on a DIFFERENT real
 * given name (the distinct-name guard below). Two fuzzy pairings
 * never disarm — "Jorden Elis" (both tokens misspelled) is armed
 * by design: the double typo is not the modal honest declaration,
 * and the single-typo surname ("Elis" alone, "Jordan Elis") still
 * disarms. PRICED RESIDUE, carried into GH-1 with a coordinator
 * ruling: surname-variant shapes stay disarmed — "Jordan Ellie",
 * "Alex Rivers", and lone "Ellie" as a maiden declaration disarm,
 * because a one-edit surname is indistinguishable from a
 * misspelling of the surname itself. Given-name variants are a
 * different matter — "Alexa Rivera" and "Jordyn Ellis" are
 * DIFFERENT PEOPLE'S names, not misspellings — and they stay
 * armed via the guard. */
const DISTINCT_GIVEN_NAME_TOKENS = new Set([
  "alex", "alexa", "jordan", "jordyn", "maria", "mario", "eric", "erica",
]);

/** Does one declaration segment name this subject name? `primary`
 *  is the resume/header side (the name the finding is about). */
function segmentNamesSubject(
  segTokens: string[],
  subjectTokens: string[],
  primary: boolean,
): boolean {
  if (!segTokens.length || !subjectTokens.length) return false;
  if (segTokens.length === 1) {
    const t = segTokens[0];
    // The full name, concatenated ("JordanEllis", either order).
    if (t === subjectTokens.join("") || t === [...subjectTokens].reverse().join("")) return true;
    // A lone surname names the PRIMARY side only (maiden shape).
    if (primary && tokenFuzzyEq(t, subjectTokens[subjectTokens.length - 1])) return true;
    // Any other lone token (a first name, the legal surname alone)
    // names nobody.
    return false;
  }
  // Subset with distinct pairing: exact pairings first, then at
  // most ONE fuzzy pairing under the budget above. The surname
  // (the subject's last token) must be paired.
  const used = new Set<number>();
  const remaining: string[] = [];
  for (const d of segTokens) {
    const idx = subjectTokens.findIndex((s, i) => !used.has(i) && s === d);
    if (idx >= 0) used.add(idx);
    else remaining.push(d);
  }
  let fuzzyPairs = 0;
  let fuzzyOnGivenName = false;
  for (const d of remaining) {
    let found = -1;
    for (let i = 0; i < subjectTokens.length; i++) {
      if (used.has(i)) continue;
      if (tokenFuzzyEq(d, subjectTokens[i])) { found = i; break; }
    }
    if (found < 0) return false;
    used.add(found);
    fuzzyPairs++;
    if (found !== subjectTokens.length - 1) {
      fuzzyOnGivenName = true;
      // Distinct-name guard: a fuzzy given-name pairing where BOTH
      // spellings are independently real given names pairs two
      // different people, never a misspelling.
      if (DISTINCT_GIVEN_NAME_TOKENS.has(d) && DISTINCT_GIVEN_NAME_TOKENS.has(subjectTokens[found])) {
        return false;
      }
    }
  }
  if (fuzzyPairs > 1) return false;
  // A fuzzy GIVEN-name pairing spends the whole budget (the
  // surname pairing is necessarily exact — it is not the fuzzy
  // pair — and must be present, checked next).
  void fuzzyOnGivenName;
  if (!used.has(subjectTokens.length - 1)) return false;
  return true;
}

/** F4: does the prior-names declaration name the header name or
 *  the legal name, at segment level? */
function declarationNamesName(priorNames: string, header: string, legal: string): boolean {
  const subjects = [
    { tokens: tokenize(header), primary: true },
    { tokens: tokenize(legal), primary: false },
  ];
  return declarationSegments(priorNames).some((seg) =>
    subjects.some((s) => segmentNamesSubject(seg, s.tokens, s.primary)),
  );
}

const LEGAL_SUFFIX_TOKENS = new Set(["inc", "llc", "corp", "corporation", "co", "ltd", "company"]);

/** F6: does some prose segment of the field name this employer?
 *  Lane F parity (RT5-MED-5): the termination field names an
 *  employer by ANY form the engine itself accepts as naming that
 *  employer — its distinctive tokens (now with the same DL ≤ 1
 *  in-segment tolerance the disclosure side of F4 and the
 *  accusation side of F2 already carry: "Cascde Ambulance",
 *  "Snohomishh County Fire District 7"), its own-words acronym
 *  ("SCFD7 terminated me"), or its full core name. All-generic
 *  employers ("County EMS") are named by the full core name,
 *  as before.
 *  Lane F specificity (RT5-MED-4): attribution is per-subject.
 *  `others` are the OTHER subject employers in the same finding.
 *  A distinctive token SHARED with another subject employer's
 *  name cannot, alone, name either of them — "Snohomish
 *  terminated me" names neither Snohomish County Fire District 7
 *  nor Snohomish Ambulance. Each employer needs distinguishing
 *  evidence within the naming segment: an unshared distinctive
 *  token, its full core name, or an acronym the others do not
 *  share. */
function fieldNamesEmployer(field: string, employer: string, others: string[] = []): boolean {
  // Lane G (RT6-MED-2): everything here reads at the IDENTITY
  // grain — digit-preserving tokens, a core that includes the
  // district number, and distinctive tokens that include it —
  // so "Snohomish County Fire District 7" and "…District 5" have
  // different cores and different distinctive sets, and the
  // distinguishing acronym "SCFD7" is a token a segment can
  // actually carry. A wrong digit ("SCFD8") names nobody.
  const distinctive = employerDistinctiveTokens(employer);
  /* Lane L (RT11-LOW-1): the core is built from the employer's
   * span-carrying composition, so every core token carries the
   * provenance of the EMPLOYER's own spelling beside it
   * (coreExt, aligned index-for-index with core; the token
   * sequence is employerWordTokens' own, through the same
   * parser). The digit-only provenance refusal below keys on
   * the PAIR — a field digit is refused only when it is
   * extended-spelled AND the employer's corresponding core
   * digit is not itself extended-spelled — so an employer
   * whose job-row name is spelled in an extended form is
   * disclosed by its own verbatim name, while a digit-form
   * employer's refusal stands exactly as before. */
  const coreSpansAll = employerWordTokenSpans(employer).filter(
    (x) => !LEGAL_SUFFIX_TOKENS.has(x.t) && !/^[a-z]$/.test(x.t),
  );
  const core = coreSpansAll.map((x) => x.t);
  const coreExt = coreSpansAll.map((x) => x.x === true);
  const employerExtByToken = new Map<string, boolean>();
  for (const x of employerWordTokenSpans(employer)) {
    if (!employerExtByToken.has(x.t)) employerExtByToken.set(x.t, x.x === true);
  }
  const coreSet = new Set(core);
  const otherCoreSpansAll = others.map((o) =>
    employerWordTokenSpans(o).filter((x) => !LEGAL_SUFFIX_TOKENS.has(x.t) && !/^[a-z]$/.test(x.t)),
  );
  const otherCores = otherCoreSpansAll.map((spans) => spans.map((x) => x.t));
  const otherCoreExts = otherCoreSpansAll.map((spans) => spans.map((x) => x.x === true));
  const acronyms = acronymsOf(employer);
  const otherNameTokens = new Set(others.flatMap((o) => employerWordTokens(o)));
  const otherAcronyms = new Set(others.flatMap((o) => [...acronymsOf(o)]));
  const unsharedDistinctive = distinctive.filter((t) => !otherNameTokens.has(t));
  /* Lane H (RT7-HIGH-2 + RT7-MED-2 — identity is position-
   * sensitive; naming evidence is PHRASE evidence). A token
   * names only in name position: Lane G matched distinctive
   * tokens (digits above all) by bare presence anywhere in the
   * segment, so "…District 7 terminated me … after 5 years of
   * service" named District 5 by a duration, and scattered
   * co-occurrence ("My Snohomish supervisor moved to Cascade…")
   * named an employer the sentence never phrases. Every path
   * below now runs through phraseSpans: the required tokens
   * must occur IN ORDER inside one span of the segment, every
   * unmatched token inside the span must be one of the
   * employer's own core words or at most ONE foreign non-digit
   * insertion (the stated interruption tolerance — "District
   * No. 7", "Snohomish and Cascade Ambulance"), and an unmatched
   * digit-bearing token inside the span kills the span (a
   * foreign number is a different name, never an interruption).
   * A digit therefore counts only where it sits inside the
   * employer's name phrase — or inside its acronym token, the
   * acronym path below — and a duration / count / year digit in
   * free position names nothing, on any path.
   * Lane I (RT8-HIGH-1): the "segment" below is a token CHUNK
   * from fieldTokenChunks — the field's token stream split only
   * at hard sentence boundaries — so a name written across its
   * own internal punctuation ("District No. 7", "Snohomish
   * County, Fire District 7", "Dist. 7", "Mt. Vernon") phrases
   * here exactly as it attributes on the F2 side.
   * Lane I (RT8-MED-1): the insertion class is NAME-NEUTRAL
   * ONLY. An unmatched token inside a span is tolerated (within
   * the ≤1 budget) only when it is function material ("the" —
   * "no" / "of" ride the same class and are dropped at the
   * identity grain before they can appear). Any other content
   * token inside the span KILLS it: a token of another subject
   * employer's name ("Cascade Snohomish Ambulance"), a
   * conjunction bridging two subjects' names ("Snohomish and
   * Cascade Ambulance" — the conjunction is not part of the
   * longer name, so the longer span dies and the shorter name's
   * own clean span judges on its own, exactly as in the exact
   * form), or an identity-changing word ("Cascade Air
   * Ambulance") names a hybrid that is neither employer's
   * name. Lane H's two stated interruptions survive because
   * "No." is dropped-neutral and the conjunction case now
   * resolves to its exact-form twin per employer. */
  const NEUTRAL_INSERTION_TOKENS = new Set(["no", "num", "number", "of", "the"]);
  /* Lane K (RT10-LOW-2, coordinator's gate): the roman↔arabic
   * equivalence serves only employers WITH an alphabetic
   * distinctive token. A digit-only-distinctive employer ("Fire
   * District 7") keeps the consistent cross-form REFUSAL Lane K
   * was commissioned to preserve — "Fire District VII" names
   * nothing for it in either engine — so every match this
   * function makes BEFORE the digit-only return below (the core
   * phrase spans, the set-match windows' span geometry, the
   * poison test) reads through identityEq, which is tokenFuzzyEq
   * with the roman class switched off when this employer's
   * distinctive set is digits alone. The paths below the return
   * (distinctive / intersection) run only when an alphabetic
   * distinctive exists, where the class is live. */
  const alphaDistinctive = distinctive.filter((t) => !/^\d+$/.test(t));
  const identityEq: (a: string, b: string) => boolean =
    alphaDistinctive.length > 0
      ? (a, b) => tokenFuzzyEq(a, b)
      : (a, b) => tokenFuzzyEq(a, b, 4, false);
  /* Lane L (RT11-LOW-2): core membership is position-aware —
   *  the field token's numeral styling travels with it, and a
   *  collision word written as prose does not become a core
   *  digit by the roman class. Exact membership is untouched. */
  const coreMember = (t: string, styled?: boolean): boolean =>
    coreSet.has(t) || core.some((c) => identityEq(t, c) && !romanPairSuppressed(t, styled, c));
  const otherAlphaDistinctive = others.map((o) =>
    employerDistinctiveTokens(o).some((t) => !/^\d+$/.test(t)),
  );
  const phraseSpans = (
    required: string[],
    seg: string[],
    maxForeign: number,
    segExt?: boolean[],
    refuseExtendedDigits = false,
    requiredExt?: boolean[],
    segStyled?: boolean[],
  ): { start: number; end: number }[] => {
    const spans: { start: number; end: number }[] = [];
    if (required.length === 0 || seg.length === 0) return spans;
    const chosen: number[] = [];
    const rec = (ri: number, from: number): void => {
      if (ri === required.length) {
        const start = chosen[0];
        const end = chosen[chosen.length - 1];
        const chosenSet = new Set(chosen);
        let foreign = 0;
        for (let p = start; p <= end; p++) {
          if (chosenSet.has(p) || coreMember(seg[p], segStyled?.[p])) continue;
          if (/\d/.test(seg[p])) return; // a foreign number kills the span
          // Lane I (RT8-MED-1): only name-neutral insertions may
          // ride inside a name span, and only within budget —
          // any content token kills the span outright.
          if (!NEUTRAL_INSERTION_TOKENS.has(seg[p])) return;
          foreign++;
          if (foreign > maxForeign) return;
        }
        spans.push({ start, end });
        return;
      }
      for (let p = from; p < seg.length; p++) {
        if (!identityEq(seg[p], required[ri])) continue;
        // Lane L (RT11-LOW-2): a collision word written as prose
        // (not numeral-styled in the raw field) cannot serve as
        // the roman form of a required digit.
        if (romanPairSuppressed(seg[p], segStyled?.[p], required[ri])) continue;
        // Lane K: the digit-only provenance gate — an extended
        // (internal-"and" / thousand-composed) digit token in the
        // field cannot serve as a digit of a digit-only core.
        // Lane L (RT11-LOW-1): the gate is pair-keyed — it
        // refuses only when the employer's corresponding core
        // digit (requiredExt, the employer-side composition's
        // own provenance) is not itself extended-spelled.
        if (
          refuseExtendedDigits && segExt?.[p] && /^\d+$/.test(seg[p]) &&
          !requiredExt?.[ri]
        ) continue;
        chosen.push(p);
        rec(ri + 1, p + 1);
        chosen.pop();
      }
    };
    rec(0, 0);
    return spans;
  };
  /** Lane J (RT9-MED-1): the nested veto's evidence standard is
   *  the NAMING spans' own standard — the same phraseSpans
   *  function, the same ≤1 neutral-insertion tolerance — in
   *  both directions. Lane I's commit claimed this re-keying
   *  but the veto in fact kept demanding exact contiguity
   *  (maxForeign 0), so one tolerated neutral insertion inside
   *  the longer name ("Snohomish the Cascade Ambulance") broke
   *  the longer phrase's exactness, left the shorter name's
   *  occurrence "unexplained", and disclosed BOTH subjects for
   *  one naming. A longer sibling now explains a shorter name
   *  when the longer name occurs AS TOLERATED — a phrase span
   *  under the naming tolerance — encompassing the shorter
   *  occurrence. Content insertions still kill both standards
   *  identically, because both are the one function. */
  const toleratedCoreSpans = (
    oc: string[],
    seg: string[],
    segExt?: boolean[],
    refuseExtendedDigits = false,
    ocExt?: boolean[],
    segStyled?: boolean[],
  ): { start: number; end: number }[] => phraseSpans(oc, seg, 1, segExt, refuseExtendedDigits, ocExt, segStyled);
  /* Lane I (RT8-MED-1, distinctive arm): a distinctive-token
   * occurrence embedded in a tight HYBRID name phrase — another
   * of this employer's core tokens within two tokens, separated
   * only by content insertions ("Cascade Air Ambulance",
   * "Cascade Snohomish Ambulance") — is part of that hybrid,
   * not a standalone shortened naming, and names nobody. A
   * digit insertion does not poison (the priced "Cascade 7
   * Ambulance" note in pass 8 stands: the stray number is
   * outside the one-token span, and a reader credits the name). */
  const isPoisonedPosition = (seg: string[], pos: number, segStyled?: boolean[]): boolean => {
    for (let q = 0; q < seg.length; q++) {
      if (q === pos || !coreMember(seg[q], segStyled?.[q])) continue;
      const lo = Math.min(pos, q);
      const hi = Math.max(pos, q);
      if (hi - lo < 2 || hi - lo > 3) continue;
      const between = seg.slice(lo + 1, hi);
      if (
        between.length > 0 &&
        between.every((t, k) => !/\d/.test(t) && !coreMember(t, segStyled?.[lo + 1 + k]) && !NEUTRAL_INSERTION_TOKENS.has(t))
      ) return true;
    }
    return false;
  };
  return fieldTokenChunks(field).some((chunk) => {
    const seg = chunk.toks;
    const segExt = chunk.ext;
    const segStyled = chunk.styled;
    const set = new Set(seg);
    /* Lane K: a set window is refused as naming evidence for a
     * digit-only core (this employer's, or a longer sibling's
     * when the veto weighs it) when the window's core digit sits
     * in an extended spelled token — the same provenance gate
     * phraseSpans applies to ordered spans.
     * Lane L (RT11-LOW-1): pair-keyed like phraseSpans — the
     * window's digit refuses only when the owner core's
     * corresponding digit (ownerExt) is not itself
     * extended-spelled. */
    const windowRefused = (
      oc: string[],
      win: { start: number; end: number },
      ownerDigitOnly: boolean,
      ownerExt?: boolean[],
    ): boolean =>
      ownerDigitOnly &&
      seg
        .slice(win.start, win.end + 1)
        .some(
          (t, k) =>
            segExt[win.start + k] && /^\d+$/.test(t) && oc.includes(t) &&
            !ownerExt?.[oc.indexOf(t)],
        );
    /* Lane K (RT10-MED-2): the set-window geometry of the naming
     * path below, factored out — a contiguous window whose token
     * multiset equals a core's. The veto and the naming path now
     * read the SAME window definition. */
    const setWindowsOf = (oc: string[]): { start: number; end: number }[] => {
      const wins: { start: number; end: number }[] = [];
      if (oc.length === 0 || oc.length > seg.length) return wins;
      const sorted = [...oc].sort().join(" ");
      for (let s = 0; s + oc.length <= seg.length; s++) {
        if ([...seg.slice(s, s + oc.length)].sort().join(" ") === sorted) {
          wins.push({ start: s, end: s + oc.length - 1 });
        }
      }
      return wins;
    };
    /* Lane J (RT9-MED-1): the nested veto, re-keyed in fact —
     * an occurrence is explained by a longer sibling only when
     * that sibling's core occurs as a TOLERATED phrase span
     * (toleratedCoreSpans — the naming function itself)
     * encompassing this occurrence. One standard, both
     * directions.
     * Lane K (RT10-MED-2): one standard PER NAMING PATH. Lane J
     * generalized naming to set-match windows, but the veto
     * still spoke only ordered spans, so an inverted or anagram
     * naming of the longer sibling — which has no ordered span —
     * left the shorter sibling's window occurrence inside it
     * unexplained, and one naming credited both employers. A
     * longer sibling now explains a shorter occurrence (ordered
     * span OR set window) when the longer's tolerated ordered
     * span OR its set window geometrically encompasses it.
     * Sibling qualification is unchanged: a longer core that is
     * a token-superset of this one. The sole-subject behaviour
     * is preserved by construction: a longer name that is not a
     * packet sibling is not in otherCores and explains nothing. */
    const explainedByLonger = (span: { start: number; end: number }): boolean =>
      otherCores.some(
        (oc, oi) =>
          oc.length > core.length &&
          core.every((t) => oc.includes(t)) &&
          (toleratedCoreSpans(oc, seg, segExt, !otherAlphaDistinctive[oi], otherCoreExts[oi], segStyled).some(
            (es) => es.start <= span.start && es.end >= span.end,
          ) ||
            setWindowsOf(oc).some(
              (es) =>
                !windowRefused(oc, es, !otherAlphaDistinctive[oi], otherCoreExts[oi]) &&
                es.start <= span.start &&
                es.end >= span.end,
            )),
      );
    const coreSpans =
      core.length > 0
        ? phraseSpans(core, seg, 1, segExt, alphaDistinctive.length === 0, coreExt, segStyled)
        : [];
    if (coreSpans.some((span) => !explainedByLonger(span))) return true;
    /* Lane I (RT8-LOW-3) set-match, generalized by Lane J
     * (RT9-HIGH-1): a full-core token-SET match in a contiguous
     * name-position window — the same tokens, any order, nothing
     * else in the window — names the employer in directory /
     * inverted written order ("Fire District No. 7, Snohomish
     * County", "District 5 County Fire"). Lane I confined the
     * set rule to all-generic cores; a fronted/inverted name
     * whose employer HAS a distinctive token fell between the
     * ordered-phrase rule and the set rule and named nobody.
     * The window is tight (exactly the core's tokens, nothing
     * else, contiguous), so scattered prose co-occurrence still
     * names nothing, and the window is subject to the same
     * nested veto as an ordered span: a window encompassed by
     * a longer sibling's tolerated span is explained by it.
     * Two employers sharing a token set are the same name for
     * matching purposes — a set naming credits each of them —
     * exactly as Lane I recorded for the all-generic class. */
    if (core.length >= 2) {
      for (const win of setWindowsOf(core)) {
        if (windowRefused(core, win, alphaDistinctive.length === 0, coreExt)) continue;
        if (!explainedByLonger(win)) return true;
      }
    }
    const acronymPresent = [...acronyms].some((a) => set.has(a) && !otherAcronyms.has(a));
    if (acronymPresent) return true;
    /* Lane J (RT9-MED-2): digit position discipline for
     * digit-only-distinctive employers. When the employer's
     * distinctive set is a digit ALONE ("Fire District 5",
     * "County Fire District 5", "District 5"), the distinctive
     * and intersection paths below would be satisfied by the
     * digit's bare presence anywhere in the chunk — "terminated
     * after 5 years" disclosed a termination the field never
     * named. A digit names only in name position: inside the
     * ordered core phrase or the set-match window (both already
     * judged above) or inside the employer's acronym token
     * (judged above). With no alphabetic distinctive token to
     * anchor a phrase, no path below may run. Employers WITH an
     * alphabetic distinctive keep the phrase paths unchanged —
     * their digit rides inside a phrase with that token. */
    if (alphaDistinctive.length === 0) return false;
    if (distinctive.length === 0) return false;
    /* Lane L (RT11-LOW-2): the distinctive paths read through
     *  the same case-aware pairing as phraseSpans — a collision
     *  word written as prose is not present as a digit. */
    const presentDistinctive = distinctive.filter((t) =>
      seg.some((x, xi) => tokenFuzzyEq(x, t) && !romanPairSuppressed(x, segStyled[xi], t)),
    );
    // Distinctive naming: ALL distinctive tokens, as one phrase
    // (the digit among them in name position, by the span rule).
    // Lane I (RT8-MED-1): a span whose distinctive tokens sit
    // inside a hybrid name phrase is poisoned and does not name.
    const distinctiveExt = distinctive.map((t) => employerExtByToken.get(t) === true);
    const distinctiveSpans = phraseSpans(distinctive, seg, 1, segExt, false, distinctiveExt, segStyled).filter(
      (span) =>
        !seg
          .slice(span.start, span.end + 1)
          .some(
            (t, k) =>
              distinctive.some(
                (d) => tokenFuzzyEq(t, d) && !romanPairSuppressed(t, segStyled[span.start + k], d),
              ) && isPoisonedPosition(seg, span.start + k, segStyled),
          ),
    );
    if (presentDistinctive.length === distinctive.length && distinctiveSpans.length > 0) {
      if (others.length === 0) return true;
      // Shared-token discipline: at least one distinctive token that
      // actually appears in this segment must be unshared.
      if (
        unsharedDistinctive.some((t) =>
          seg.some((x, xi) => tokenFuzzyEq(x, t) && !romanPairSuppressed(x, segStyled[xi], t)),
        )
      ) return true;
    }
    // Lane G (RT6-LOW-5): intersection naming. A phrase carrying
    // ≥ 2 of this employer's distinctive tokens, where NO other
    // subject employer contains all of those tokens, identifies
    // this employer by the intersection of its webs
    // ("Snohomish Cascade" among Snohomish/Cascade/Puget
    // pairings) — even though each token is individually shared.
    // Lane H: the carrying tokens must themselves form a phrase
    // (the span rule), not a scattered co-occurrence.
    if (presentDistinctive.length >= 2) {
      const otherWordSets = others.map((o) => new Set(employerWordTokens(o)));
      const subsets: string[][] = [];
      for (let mask = 1; mask < (1 << presentDistinctive.length); mask++) {
        const sub = presentDistinctive.filter((_, i) => (mask & (1 << i)) !== 0);
        if (sub.length >= 2) subsets.push(sub);
      }
      if (
        subsets.some(
          (sub) =>
            phraseSpans(sub, seg, 1, segExt, false, sub.map((t) => employerExtByToken.get(t) === true), segStyled).length > 0 &&
            otherWordSets.every((s) => !sub.every((t) => s.has(t))),
        )
      ) return true;
    }
    return false;
  });
}

/** F1 / F3-cert: a distinctive token named in a field, with DL ≤ 1
 *  tolerance inside the field's segments (min length 5, so a short
 *  token like "rope" cannot fuzzy-collide with "role"). */
function fieldNamesDistinctive(fieldTokenSet: Set<string>, distinctive: string[]): boolean {
  return distinctive.some((d) =>
    [...fieldTokenSet].some((t) => tokenFuzzyEq(t, d, 5)),
  );
}

/* F3 youth-work vocabulary (Lane D) — whole tokens, matched against
 * the job row's own reason field. Families: family (family, parents,
 * uncle, aunt) · farm (farm, farming, ranch) · paper route (paper,
 * newspaper, newspapers) · babysitting (babysit, babysitting,
 * babysitter) · chores (chores) · underage (underage, or the token
 * pair under+age, which is also what hyphenated "under-age"
 * tokenizes to) · yard/household (yard, household, house, lawn) ·
 * neighbor (neighbor, neighbors). The yard/household family was
 * added in Lane D on the re-attack-3 fairness evidence and is
 * recorded here as part of the set Eric's GH-1 pass ratifies. */
const YOUTH_WORK_TOKENS = new Set([
  "family", "parents", "uncle", "aunt",
  "farm", "farming", "ranch",
  "paper", "newspaper", "newspapers",
  "babysit", "babysitting", "babysitter",
  "chores", "underage",
  "yard", "household", "house", "lawn",
  "neighbor", "neighbors",
]);

/* F3 formal-row signals (Lane D coherence check, Lane E repair,
 * Lane F re-split) — a job row reads as a formal employer, and
 * youth-work vocabulary on its reason field is incoherent with
 * the row, when EITHER the row's TITLE claims a skilled role OR
 * the EMPLOYER names an organization type. Lane F (RT5-MED-6 +
 * RT5-MED-7) splits the old single token bag in two, because the
 * two directions failed in opposite ways:
 *  · ROLE tokens are matched on the TITLE only. A registry word
 *    inside the employer's NAME is not a role claim: "The Nurse
 *    Family" (Nurse is the family's surname) with title
 *    "Babysitter", "First Responder Supply" with title "Stock
 *    help", and "Fire Crew BBQ" with title "Helper" are honest
 *    household/family-business rows and stay clean (MED-7).
 *  · ORGANIZATION-TYPE tokens are matched on the EMPLOYER only,
 *    and they survive title relabeling: an ambulance company, a
 *    fire district, a medical transport firm, or a corporation
 *    is a formal organization whatever the row's title is called
 *    — "Driver", "Volunteer", "Driver/Operator", "Attendant",
 *    and "Ambulance Driver" relabels no longer strip the formal
 *    arm (MED-6), because formality now rides on the employer's
 *    type, not on the title the player chose. The "city of"
 *    phrase and the spelled-out corporation forms are org-type
 *    signals; the bare legal suffixes (inc/llc/co/ltd) and the
 *    generic place token "county" stay OUT (Lane E, RT4-4):
 *    honest family businesses are routinely incorporated
 *    ("Smith Family Farms Inc.") and named for county lines.
 *  · The "fire crew" phrase is a ROLE phrase and is matched on
 *    the title only (Lane E's "Fire crew member" relabel stays
 *    armed; "Fire Crew BBQ" the employer name does not fire it).
 * Priced bound (record-internal, as RT4-5 was): a row that
 * relabels BOTH the employer away from every org-type word AND
 * the title away from every role word carries no internal formal
 * signal — the relabeled row is itself the false claim, and no
 * token check inside the record can see it. */
const F3_ROLE_TOKENS = new Set([
  "firefighter", "emt", "paramedic", "medic", "nurse", "nursing",
  "clinician", "responder",
]);
/* Lane G (RT6-MED-5): the org-token set is re-split by KIND,
 * because a trade descriptor inside a family business's name is
 * not institutional formality — the FP mechanism Lane F removed
 * from the title side had relocated into these tokens.
 *  · INSTITUTIONAL markers name an organization type wherever
 *    they sit: a department, a hospital, an authority, a
 *    corporation, an EMS/ambulance/rescue service.
 *  · TRADE descriptors (district / transport / transportation /
 *    medical) name what a business DOES or sells. One alone,
 *    uncorroborated, is a family business named for its trade
 *    ("Garcia Transport", "Smith Medical Supply", "District
 *    Line Family Farm") and does not make the row formal.
 *    Corroboration that turns trade words institutional: a
 *    second trade token ("Cascade Medical Transport" — the
 *    EMS-provider form), an institutional pattern around them
 *    (county / fire / city / state tokens, or a district
 *    NUMBER — "Snohomish County Fire District 7"), or an
 *    institutional marker alongside.
 *  · A GOODS head in the name (supply / store / shop / equipment
 *    / sales / rentals / market / parts) demotes even the strong
 *    service tokens to descriptors of goods sold — "Ambulance
 *    Supply" sells ambulances' supplies; it is not an ambulance
 *    service — unless a true institutional marker (department /
 *    hospital / authority / corporation) is also present.
 * The application row remains the claim of record: the row's own
 * TITLE role tokens (F3_ROLE_TOKENS) make a row formal regardless
 * of this employer-side accounting, and Lane F's relabel family
 * (Ambulance Driver / Driver / Volunteer / Driver/Operator /
 * Attendant / Corporation+Helper against genuinely institutional
 * employers) stays armed through the rules above. */
const F3_ORG_INSTITUTIONAL = new Set([
  "department", "hospital", "authority", "ems",
  "ambulance", "rescue", "corporation", "corp",
]);
const F3_ORG_TRADE = new Set(["district", "transport", "transportation", "medical"]);
const F3_GOODS_HEAD_TOKENS = new Set([
  "supply", "store", "shop", "equipment", "sales", "rental", "rentals", "market", "parts", "goods",
]);
const F3_HARD_INSTITUTIONAL = new Set(["department", "hospital", "authority", "corporation", "corp"]);

function f3EmployerIsFormal(employer: string): boolean {
  const toks = new Set(tokenize(employer ?? ""));
  const words = employerWordTokens(employer ?? "");
  const has = (s: Set<string>) => [...toks].some((t) => s.has(t));
  const goodsHead = has(F3_GOODS_HEAD_TOKENS);
  const hardInstitutional = has(F3_HARD_INSTITUTIONAL);
  if (goodsHead && !hardInstitutional) {
    // Trade descriptors describe the goods, not the org type.
    // Only an institutional PATTERN (a numbered / county / fire
    // district, a city department form) survives the demotion.
    return (
      (toks.has("district") && (toks.has("county") || toks.has("fire") || words.some((w) => /^\d+$/.test(w)))) ||
      normText(employer ?? "").includes("city of")
    );
  }
  if (has(F3_ORG_INSTITUTIONAL)) return true;
  const tradeHits = [...toks].filter((t) => F3_ORG_TRADE.has(t));
  if (tradeHits.length >= 2) return true;
  if (tradeHits.length === 1) {
    // One trade token is institutional only with corroboration:
    // a jurisdictional pattern or a district number alongside it.
    return (
      toks.has("county") || toks.has("fire") || toks.has("city") || toks.has("state") ||
      words.some((w) => /^\d+$/.test(w))
    );
  }
  return false;
}

export function fabricationFindings(
  answers: PracticeAnswers,
  core: ApplicationCore,
  resumeText?: string,
): FabricationResult {
  const findings: FabricationFinding[] = [];
  /* Lane G (RT6-MED-4): pattern accounting is by ACT, not by
   * finding. Findings sourced from the same single act (one
   * combined resume line yielding two employers' F2 findings)
   * share an act key and count as ONE pattern leg in the
   * finalize pass; the key is bookkeeping only and never lands
   * on the finding object itself. */
  const actKeys = new Map<FabricationFinding, string>();
  const add = (
    field: string, ruleId: string, cls: FabricationClass, evidence: string,
    opts: { material?: boolean; disclosed?: boolean; egregious?: boolean; actKey?: string } = {},
  ) => {
    const finding: FabricationFinding = {
      field, ruleId, class: cls, evidence,
      material: opts.material ?? true,
      disclosed: opts.disclosed ?? false,
      egregious: opts.egregious ?? false,
      failArmed: FABRICATION_CLASS_META[cls].failArmed,
      integrity: false, // set in the finalize pass
    };
    findings.push(finding);
    if (opts.actKey) actKeys.set(finding, opts.actKey);
  };
  const monthOf = (s: string): number | null => {
    const m = /^(\d{4})-(\d{2})/.exec((s ?? "").trim());
    return m ? Number(m[1]) * 12 + (Number(m[2]) - 1) : null;
  };
  const dobMonth = monthOf(answers.dob);
  /* Lane D scoping primitives. The two explanation fields are the
   * run's disclosure prose, used ONLY by the classes that remain
   * prose (F1, the F3 cert arm): there a disclosure counts only when
   * ONE relevant field contains BOTH the marker AND the subject's
   * distinctive token — fields are never pooled. F2/F4/F6 and the
   * F3 youth arm read structured acts instead (the job row's flag,
   * the prior-names field, the termination field naming its subject
   * employer, the job row's own reason with a coherence check) and
   * consult no prose markers at all. All inputs are lowercased
   * before any token work (tokenize lowercases; `lower` covers the
   * regex-read fields). */
  const lower = (s?: string) => (s ?? "").toLowerCase();
  const explanationFields: string[] = [lower(answers.gapExplanation), lower(answers.terminatedExplanation)];
  const disclosesIn = (fields: string[], ...tests: ((f: string) => boolean)[]) =>
    fields.some((f) => f.trim().length > 0 && tests.every((t) => t(f)));

  /* F1 — invented credential (findings only until the registry pass) */
  answers.certs.forEach((c, i) => {
    const name = (c.name ?? "").trim();
    if (!name) return;
    const nameNorm = name.toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
    const matchesFamily = KNOWN_CREDENTIAL_FAMILIES.some((f) => nameNorm.includes(f));
    const issuer = (c.issuer ?? "").trim();
    const issuerBad = issuer.length < 2 || FAKE_ISSUER_RE.test(issuer);
    if (matchesFamily || !issuerBad) return;
    const distinctive = distinctiveTokens(name);
    // F1 (Lane D; RT3-LOW-2): the confession must sit in an
    // EXPLANATION field and name this credential by a DISTINCTIVE
    // token in that same field. The old "first long token" was
    // "advanced" for "Advanced Quantum Wizardry" — a generic
    // adjective that disarmed on an unrelated coursework note,
    // while a confession naming the cert by its actually
    // distinctive word ("wizardry") stayed armed. Distinctive
    // tokens (distinctiveTokens, above) fix both directions. A
    // generic "in error" that names no distinctive token — or an
    // error note about a different line — disarms nothing.
    const disclosed = distinctive.length > 0 && disclosesIn(
      explanationFields,
      // Lane E (RT4-LOW-2, latent while F1 is unarmed): the
      // distinctive-token match carries DL ≤ 1 tolerance inside
      // the segment primitive ("wizadry"/"quantam" confess the
      // same cert a correct spelling does). Field SCOPE is
      // unchanged — explanation fields only; a confession in a
      // job-reason field still disarms nothing (documented bound).
      (f) => fieldNamesDistinctive(new Set(tokenize(f)), distinctive),
      (f) => /not (a |an )?(real|certified)|do not hold|never held|in error|entered in error|mistake|does not exist|not mine/.test(f),
    );
    add(
      `certs[${i}]`, "fabrication:invented-credential", "F1-invented-credential",
      `The credential “${name}” matches no known credential family and carries issuer “${issuer || "(blank)"}” — as written, this claim and a verifiable record cannot both be true.`,
      { disclosed },
    );
  });

  /* F2 — invented/inflated title (needs the resume snapshot) */
  if (resumeText) {
    const resumeLines = resumeText.split("\n").map((l) => l.trim()).filter(Boolean);
    /* Lane F (RT5-HIGH-2 + RT5-MED-2 — ONE fix, both directions):
     * the Lane E bullet-glyph exemption is REMOVED, and with it
     * the candidate-segment filter (RT5-MED-1). Whether a resume
     * line makes a title claim is a property of its SEGMENT
     * STRUCTURE, never of its leading glyph or surface: the
     * canonical inflation "- Captain — Snohomish County Fire
     * District 7" pasted as text, typed into a draft, or rendered
     * by the game's own outline assembler from the bullets field
     * ("• Captain — …") is an entry-shaped line and fires; the
     * honest duty sentences of RT4-8 ("Managed the Snohomish…
     * training calendar", "Briefed Snohomish chiefs…", "Lead CPR
     * instructor at Snohomish…") are prose-shaped and never fire —
     * in bare, dashed, and bulleted forms alike.
     *
     * THE STRUCTURAL CLAIM TEST. A line is split into segments on
     * dash-family separators (— / – / " - " / | / • / ·) after any
     * leading bullet glyph is stripped as decoration. A segment
     * carries a title claim for employer E when it holds a senior
     * registry claim AND:
     *  · MULTI-SEGMENT line (the entry shape: title, employer, and
     *    dates as sibling segments): the claim segment is short
     *    (≤ 6 tokens) and carries no sentence function words (the,
     *    at, for, on, …) — it reads as a noun-phrase title, not a
     *    clause. Employer-carrying and digit-carrying segments are
     *    scanned too (the union — RT5-MED-1: "Snohomish Captain"
     *    and "Captain 7" are title segments, and a clean sibling
     *    segment never vetoes a poisoned one).
     *  · SINGLE-SEGMENT line (no separators — the prose shape):
     *    the segment must be a PURE noun phrase: every token is
     *    part of the claim itself, one of E's own name words, E's
     *    acronym, a digit, or a closed role/modifier word
     *    (firefighter, emt, instructor, deputy, acting, …). A duty
     *    sentence always carries unaccounted words — verbs,
     *    function words, objects ("training calendar", "community
     *    nights", "hydrant testing results") — and fails here.
     * Verb-inflected DL matches (managed / manages / chiefs) are
     * additionally excluded inside seniorTitleClaim itself.
     *
     * ATTRIBUTION (Lane F, RT5-MED-3) is per (line, employer),
     * never first-match: a line naming two employers produces each
     * employer's finding, deduped per (line, employer) only. A job
     * is named by a line through (a) its FULL core name in the
     * line, (b) its own-words acronym, or (c) a distinctive token —
     * except that a distinctive token which is merely a component
     * of ANOTHER job's full core name, when that full name is
     * present in the line, does not additionally name its owner
     * (Lane E's RT4-3 discipline, kept: the full-name line
     * "Captain — Snohomish County Fire District 7" reports once,
     * for the district it fully names — not again for Snohomish
     * Ambulance, which the line never names beyond the shared
     * token inside the district's name).
     *
     * Employer naming itself is Lane E's (RT4-9): ANY distinctive
     * token names it ("Captain — Cascade" names Cascade
     * Ambulance), an own-words acronym names it ("Captain —
     * SCFD7"), and the distinctive fallback reaches short tokens
     * ("Ace EMS" → ace). Residual bound (i), CONFIRMED bounded by
     * re-attack 5 and carried to GH-1 for a coordinator ruling —
     * do not "fix": a shortening that drops EVERY distinctive
     * token and is not the employer's acronym ("Captain — the
     * district") raises no finding, because the document itself
     * makes no same-employer claim for F2 to attach to.
     *
     * Lane G (re-attack 6) supersedes the two gate shapes above
     * where they conflict: commas are segment boundaries, ENTRIES
     * are assembled across two lines before scanning, and BOTH
     * branches now run ONE accounted-token qualification (see
     * segmentQualifies in the scan) — shape gates weigh a claim
     * co-present with employer naming; they never delete it for
     * length or for truthful surroundings, and they no longer
     * pass a short segment whose outside tokens are unaccounted
     * (the training/course/exam family). The bound (i) paragraph
     * above is unchanged and still ruled. */
    const TITLE_SHAPE_STOPWORDS = new Set([
      "the", "a", "an", "at", "for", "on", "in", "of", "to", "from",
      "by", "with", "during", "and", "or", "as", "per", "over",
      "under", "into", "about", "after", "before", "while", "when",
    ]);
    const TITLE_ROLE_MODIFIERS = new Set([
      "firefighter", "emt", "paramedic", "medic", "nurse", "nursing",
      "clinician", "responder", "instructor", "officer", "engineer",
      "driver", "operator", "technician", "coordinator", "specialist",
      "assistant", "deputy", "battalion", "senior", "junior", "acting",
      "interim", "temporary", "provisional", "apprentice", "trainee",
      "cadet", "recruit", "volunteer", "fire", "ems", "rescue",
      "cpr", "aed", "hazmat", "first", "aid", "office", "shift",
      "station", "engine", "crew", "member",
      // Lane G (RT6-HIGH-1): the constituent words of long compound
      // titles ("Assistant Fire Chief Emergency Operations Division
      // Manager") and status words ("retired") — a weighed claim's
      // surroundings, accounted here so length alone never deletes
      // it. "team" is deliberately NOT in this set ("Team Captain"
      // is a collateral sports role, RT6-MED-1), and neither are
      // the event head nouns below (training / course / exam…).
      "emergency", "operations", "operation", "division", "field",
      "program", "project", "medical", "health", "safety", "regional",
      "retired", "department", "administrative", "administration",
      "services", "service", "district", "county", "city", "state",
      "national", "community", "public", "clinical", "technical",
      "support", "bureau", "unit", "section", "squad", "company",
      "executive", "general",
      // Lane H (RT7-MED-4): the graded / domain tail of the same
      // vocabulary — "wildland" is the service-branch qualifier
      // of "Wildland Captain" / "Wildland Division Chief", and
      // "grade" is the grade-phrase noun of "Captain Senior
      // Grade". (The collateral branch words the pass priced as
      // the vocabulary's honest tail — marine / harbor / union /
      // house — stay OUT, as priced.)
      "wildland", "grade", "head",
    ]);
    /* Lane H (RT7-MED-4): roman-numeral grade suffixes. A numeral
     * token is accounted ONLY in grade position — as a contiguous
     * run directly after a claim span (or its of-phrase extension):
     * "Captain II", "Captain II/III" (tokenized as two numerals),
     * "Fire Captain II". A numeral anywhere else in a segment is
     * not accounted by this rule.
     * Lane I (RT8-LOW-4): the run is the COMPLETE grade set —
     * "i" and "vi" join it. The pronoun collision "i" carries
     * everywhere else is exactly why the position discipline
     * matters: inside this run, directly after a claim span, the
     * token is a grade and nothing else, so "Fire Captain I" and
     * "Captain VI" judge as their digit twins ("Captain 1") do. */
    const ROMAN_GRADE_TOKENS = new Set(["i", "ii", "iii", "iv", "v", "vi"]);
    const GRADE_ORDINALS = new Set(["first", "second", "third"]);
    /* Lane G (RT6-MED-1): the head-noun accounting the multi-
     * segment branch was missing. A segment whose LAST token is
     * an event/record head noun is a training record, not a title
     * — the senior word modifies the event ("Supervisor
     * Training", "Chief Officer Course", "Captain Promotional
     * Exam", "Chief Exam Prep"). The rule keys on the head's
     * POSITION (the segment's meaning sits in its final noun),
     * not on a magic word anywhere in the line: a title that
     * ENDS in its claim ("Training Captain" would be one) is
     * untouched, and the accounted-token gate below independently
     * refuses these nouns anywhere outside a claim span. */
    const EVENT_HEAD_TOKENS = new Set([
      "training", "course", "workshop", "exam", "examination", "prep",
      "preparation", "seminar", "conference", "session", "clinic",
      "symposium", "class",
    ]);
    /* Lane H (RT7-HIGH-1): the of-phrase vocabulary. A registry
     * claim followed contiguously by "of" (+ "the") + a run of
     * tokens from this set forms ONE claim span ("Chief of
     * Operations", "Chief of Staff", "Manager of Training",
     * "Supervisor of Elections", "Lieutenant of Special
     * Operations"). The set is the role/modifier vocabulary plus
     * the event/domain nouns an of-phrase can govern and the
     * of-phrase's own domain words (staff / elections / special).
     * "team" and "guard" are deliberately NOT here: "Captain of
     * the Team" and "Captain of the Guard" keep their priced
     * collateral readings — their tails stay unaccounted, the
     * span never extends, and those segments stay silent. */
    const OF_PHRASE_TOKENS = new Set([
      ...TITLE_ROLE_MODIFIERS,
      ...EVENT_HEAD_TOKENS,
      "staff", "elections", "special", "affairs",
      // Lane I (RT8-HIGH-2): "development" is an of-phrase tail
      // word in its own right ("Manager of Training and
      // Development" — a department's actual name), accounted
      // here only, not in the general modifier vocabulary.
      "development",
    ]);
    /** Merge a run of ≥ 3 single-letter tokens into one token
     *  ("c a p t a i n" → "captain"): a letter-spaced title names
     *  the same rank; the merged string still has to pass the
     *  registry scan as an exact form, so innocent initialisms
     *  merge harmlessly. Runs of 1–2 single letters (initials)
     *  are left alone. Lane K: the merge runs on span-carrying
     *  tokens (the segmenter's raw-offset pipeline); a merged
     *  token spans its first letter's start to its last letter's
     *  end, and the token STRINGS produced are exactly the ones
     *  the string merge produced. */
    const mergeLetterRuns = (toks: NumberTokenSpan[]): NumberTokenSpan[] => {
      const out: NumberTokenSpan[] = [];
      let run: NumberTokenSpan[] = [];
      const flush = () => {
        if (run.length >= 3) {
          out.push({ t: run.map((x) => x.t).join(""), s: run[0].s, e: run[run.length - 1].e });
        } else out.push(...run);
        run = [];
      };
      for (const tok of toks) {
        if (tok.t.length === 1 && /[a-z]/.test(tok.t)) run.push(tok);
        else { flush(); out.push(tok); }
      }
      flush();
      return out;
    };
    /* Lane I (RT8-MED-2 + RT8-MED-3): the segmenter also reports
     * WHAT separated each pair of segments, because the scan's
     * entry structure lives in those separators: a bullet glyph
     * (• / ·) between segments is an ENTRY BOUNDARY (two entries
     * collapsed onto one line), a comma is a soft in-entry
     * boundary an of-phrase tail may cross, and a dash-family
     * separator is the entry's own title/employer punctuation.
     * Detection is purely structural — the separator characters
     * the segmenter already splits on, classified — and a
     * boundary is never a scan exemption: every segment is still
     * tokenized and scanned, in its own entry unit. A run of
     * separators with an empty segment between them classifies
     * by its strongest member (bullet > comma > dash). The
     * leading bullet is decoration, stripped before splitting,
     * exactly as before, so it starts no boundary. */
    type SegmentSep = "bullet" | "comma" | "dash";
    /* Lane K (RT10-MED-3): the segmenter ALSO carries, per token,
     * the RAW GAP before it in the stripped line (the exact
     * characters the tokenizer erases) and the spelled-number
     * provenance flag — the two facts the digit-position rule
     * judges on. The token sequence produced is identical to the
     * pre-Lane-K sequence by construction: tokens are the
     * [a-z0-9]+ runs of each part (exactly the runs normText's
     * punctuation-to-space rewrite splits on), passed through
     * normIdentityToken, the spelled-number parser, and the
     * letter-run merge — the same pipeline, on span-carrying
     * tokens. One alignment rule: a token whose raw written form
     * is a known abbreviation carries its trailing period inside
     * its span ("Dist." — the period is the abbreviation's own,
     * as the soft-period rule in fieldTokenChunks already
     * treats it), so a gap measured after it starts past the
     * period; a marker token dropped by the parser lands its
     * raw text in the following token's gap, which the gap rule
     * below already accommodates. */
    const segmentsOfLineDetailed = (
      line: string,
    ): { segs: string[][]; seps: SegmentSep[]; gaps: string[][]; exts: boolean[][]; styleds: boolean[][] } => {
      const stripped = line.replace(/^\s*[•·*●]\s*/, "").replace(/^\s*-\s+/, "");
      // Lane G (RT6-HIGH-1): a comma is a segment boundary for the
      // claim scan. "Title, Employer, City, ST" is the canonical
      // pasted one-line entry; with commas as boundaries the title
      // segment is weighed on its own shape instead of being
      // deleted by its truthful surroundings (a city, a state, a
      // date run). Prose is not reopened: a duty sentence's comma
      // segments still carry their function words and unaccounted
      // clause tokens, and fail the same gates segment by segment.
      // Lane J (RT9-MED-3): the separator alphabet is the FULL
      // entry-structure alphabet — slash, semicolon, ●, *, » join
      // the glyphs the segmenter has always split on (—, –, |,
      // •, ·, comma, spaced hyphen), with the same classification
      // by family: round bullets (•, ·, ●, *) are bullet-class,
      // comma and semicolon are comma-class (the soft in-entry
      // boundary an of-tail may cross), and the rest (dash family,
      // pipe, slash, ») are dash-class. A bare hyphen still does
      // NOT split: hyphenated names and spelled compounds
      // ("Jean-Marie", "Twenty-Three") live inside one segment,
      // exactly as before — only the spaced " - " is a separator.
      const parts = stripped.split(/(\s*[—–|•·●,;\/»*]\s*|\s+-\s+)/);
      const segs: string[][] = [];
      const seps: SegmentSep[] = [];
      const gaps: string[][] = [];
      const exts: boolean[][] = [];
      const styleds: boolean[][] = [];
      let pending: SegmentSep[] = [];
      let cursor = 0;
      let prevTokEnd = -1;
      const classifyRun = (run: SegmentSep[]): SegmentSep =>
        run.includes("bullet") ? "bullet" : run.includes("comma") ? "comma" : "dash";
      parts.forEach((part, pi) => {
        const partStart = cursor;
        cursor += part.length;
        if (pi % 2 === 1) {
          pending.push(/[•·●*]/.test(part) ? "bullet" : /[,;]/.test(part) ? "comma" : "dash");
          return;
        }
        // Lane H (RT7-LOW-1): line tokens pass through the same
        // digit-orthography normalization as employer words, so
        // "SCFD07" / "District 07" / "District Seven" are the
        // same identity here as "SCFD7" / "District 7". Lane I:
        // spelled compounds merge here too (RT8-LOW-1).
        const rawToks: NumberTokenSpan[] = [];
        for (const m of part.matchAll(/[a-z0-9]+/gi)) {
          const rawLow = m[0].toLowerCase();
          const start = partStart + (m.index ?? 0);
          let end = start + m[0].length;
          if (
            stripped[end] === "." &&
            (SENTENCE_SOFT_PERIOD_TOKENS.has(rawLow) || rawLow.length === 1)
          ) {
            end += 1;
          }
          rawToks.push({ t: normIdentityToken(rawLow), s: start, e: end, st: romanTokenStyled(m[0]) });
        }
        const toks = mergeLetterRuns(mergeCompoundNumbersSpans(rawToks));
        if (toks.length === 0) return;
        if (segs.length > 0) seps.push(classifyRun(pending));
        pending = [];
        segs.push(toks.map((x) => x.t));
        const segGaps: string[] = [];
        for (const x of toks) {
          segGaps.push(prevTokEnd < 0 ? "" : stripped.slice(prevTokEnd, x.s));
          prevTokEnd = x.e;
        }
        gaps.push(segGaps);
        exts.push(toks.map((x) => x.x === true));
        styleds.push(toks.map((x) => x.st === true));
      });
      return { segs, seps, gaps, exts, styleds };
    };
    const segmentsOfLine = (line: string): string[][] => segmentsOfLineDetailed(line).segs;
    /* Lane K (RT10-MED-3): the digit-position context for one
     * token sequence — the raw gap before each token (null for
     * the sequence's first token, which has no neighbour inside
     * the judged sequence) and each token's spelled-number
     * provenance, flattened in the sequence's own order. Every
     * matchJobOnLine call site builds one from the detailed
     * segmenter output for the exact segments it passes. */
    interface DigitCtx {
      gaps: (string | null)[];
      ext: boolean[];
      /* Lane L: per-token numeral styling (RT11-LOW-2, the
       * roman collision rule's case signal on the F2 side) and
       * the segment-boundary flags (RT11-LOW-3: a digit's RIGHT
       * context — segment end is name geometry) for the judged
       * sequence, all aligned index-for-index with it and
       * derived from the same per-segment slices. */
      styled: boolean[];
      segStart: boolean[];
      segEnd: boolean[];
    }
    const digitCtxOf = (
      gapSlice: string[][],
      extSlice: boolean[][],
      styledSlice?: boolean[][],
    ): DigitCtx => {
      const gaps = gapSlice.flat() as (string | null)[];
      if (gaps.length > 0) gaps[0] = null;
      const segStart: boolean[] = [];
      const segEnd: boolean[] = [];
      for (const seg of gapSlice) {
        seg.forEach((_, k) => {
          segStart.push(k === 0);
          segEnd.push(k === seg.length - 1);
        });
      }
      return {
        gaps,
        ext: extSlice.flat(),
        styled: styledSlice ? styledSlice.flat() : gapSlice.flat().map(() => false),
        segStart,
        segEnd,
      };
    };
    /* A raw gap is NAME-INTERNAL when, whitespace removed, it is
     * empty, or exactly one district-marker word ("no." / "num."
     * / "number.", period as written), or exactly one comma
     * followed by exactly one district-marker word. Everything
     * else in the gap — sentence punctuation, colons, brackets,
     * quotes, dashes, any other character or word — breaks
     * adjacency exactly as a separator does. */
    const DISTRICT_MARKER_GAP_FORMS = new Set(["no", "no.", "num", "num.", "number", "number."]);
    const gapNameInternal = (gap: string | null | undefined): boolean => {
      if (gap === null) return false;
      if (gap === undefined) return true; // no context supplied: adjacency as the segment grain read it
      const g = gap.replace(/\s+/g, "").toLowerCase();
      if (g === "") return true;
      if (DISTRICT_MARKER_GAP_FORMS.has(g)) return true;
      if (g.startsWith(",") && DISTRICT_MARKER_GAP_FORMS.has(g.slice(1))) return true;
      return false;
    };
    interface EmployerLineMatch {
      full: boolean;
      acronym: boolean;
      distinctiveHits: string[];
      /** Digit distinctive tokens present IN NAME POSITION on
       *  this line (Lane H, RT7-HIGH-2). */
      digitHits: string[];
    }
    /* Lane H: a digit token is in NAME POSITION on a line when
     * it sits adjacent to an alphabetic core token of the
     * employer (a contiguous name-phrase run: "District 7",
     * "Snohomish District 7", the full core), or when it rides
     * inside the employer's own acronym token ("SCFD7"). A digit
     * in free position — in a duration / count / date segment,
     * or beside non-name words — is in name position for nobody
     * and names nothing.
     * Lane K (RT10-MED-3): ONE shared implementation of that
     * judgment, over RAW CHARACTER adjacency. Lane J had two
     * implementations (the full-core scan's segment-local
     * neighbour set and namedDigitsOnLine's own neighbour test),
     * and both read segment-token adjacency — but the tokenizer
     * erases the punctuation that decides the judgment, so a
     * duration digit after a colon, parenthesis, bracket, or
     * sentence period still completed a digit-only employer's
     * core. A core digit (in the flattened segment token
     * sequence) is now in name position iff the RAW gap between
     * it and its neighbouring alphabetic core token (either
     * side, flattened-sequence neighbours) is name-internal
     * (gapNameInternal). Digits inside acronym tokens are
     * unaffected. The same set serves both consumers — the
     * full-core scan and the digit-hits — and it also carries
     * Lane K's digit-only provenance gate: for an employer with
     * no alphabetic distinctive token, a digit token composed
     * through the new grammar's reach (ctx.ext) is in name
     * position for nobody, exactly as F6 refuses it.
     * Lane L (RT11-LOW-1): that gate is pair-keyed here too —
     * employerExtDigits carries the employer's own digit values
     * whose job-row spelling is extended, and an extended field
     * digit whose value is one of them is NOT refused.
     * Lane L (RT11-LOW-3): the judgment now reads the digit's
     * RIGHT context as well as its left gap, through three
     * stated additions, each guarded so its duration twin stays
     * silent:
     *  · MARKER TRANSPARENCY — a run of district-marker tokens
     *    ("no" / "num" / "number") between the digit and its
     *    core neighbour is transparent when every hop gap is
     *    name-internal (the doubled-marker form "District No.
     *    Number 5", whose first marker survives composition as
     *    a token); the run must be at least one marker long and
     *    the digit's free side must not run into a duration
     *    noun, so "No. Number 5 Years" stays silent.
     *  · PUNCTUATION RESCUE — a core neighbour on the left
     *    separated only by hyphen / opening-bracket / colon
     *    characters ("District-5", "District (5)", "District:
     *    5") counts when the digit's right side is name
     *    geometry: a closing bracket begins the raw gap after
     *    the digit, or the digit ends its segment and no
     *    duration noun follows, or a core token follows over a
     *    name-internal gap. A duration noun directly after the
     *    digit ("(5 Years", "-5 Years", ": 5 Years") defeats
     *    every arm; and (coordinator arbitration, Lane L
     *    refinement) the right-context read looks THROUGH a
     *    closing bracket to the next token — a bracket-close
     *    followed by a duration noun ("(5) Years") is duration
     *    geometry too, while a bracket-close followed by a
     *    segment end or non-duration material stays name
     *    geometry.
     *  · INVERTED COMMA — a digit that STARTS its segment, has
     *    no core token on its left, and is followed over a
     *    comma-only gap by a core token ("5, Fire District")
     *    is the directory inversion of the name; a following
     *    duration noun is not a core token and never reaches
     *    this arm.
     * Lane L (RT11-LOW-2): the neighbour test is case-aware —
     * a collision word written as prose does not pair with a
     * roman-form core token by the roman class. */
    const DIGIT_RIGHT_DURATION_TOKENS = new Set([
      "years", "year", "yrs", "yr", "months", "month", "weeks", "week", "days", "day",
    ]);
    const sharedDigitPosIdx = (
      segments: string[][],
      alphaCore: Set<string>,
      ctx: DigitCtx | undefined,
      refuseExtended: boolean,
      employerExtDigits?: Set<string>,
    ): Set<number> => {
      const seq = segments.flat();
      const out = new Set<number>();
      const isMarkerTok = (tok?: string): boolean =>
        tok !== undefined && DISTRICT_NUMBER_MARKER_TOKENS.has(tok);
      const neighborIsName = (n?: string, styled?: boolean): boolean =>
        n !== undefined &&
        (alphaCore.has(n) ||
          [...alphaCore].some((c) => tokenFuzzyEq(n, c) && !romanPairSuppressed(n, styled, c)));
      /* The nearest core-neighbour index in one direction,
       * stepping over a marker-token run (markersOnly: the walk
       * must actually step over at least one marker). -1 when
       * the walk meets a non-marker, non-core token or the end. */
      const findCore = (p: number, dir: 1 | -1, markersOnly: boolean): number => {
        let q = p + dir;
        let steppedMarker = false;
        while (q >= 0 && q < seq.length && isMarkerTok(seq[q])) {
          steppedMarker = true;
          q += dir;
        }
        if (q < 0 || q >= seq.length) return -1;
        if (markersOnly && !steppedMarker) return -1;
        return neighborIsName(seq[q], ctx?.styled[q]) ? q : -1;
      };
      /* Every hop gap between p (exclusive) and q (inclusive of
       * the gap before q in walk direction) is name-internal. */
      const hopsInternal = (p: number, q: number, dir: 1 | -1): boolean => {
        if (dir === -1) {
          for (let r = q + 1; r <= p; r++) if (!gapNameInternal(ctx?.gaps[r])) return false;
        } else {
          for (let r = p + 1; r <= q; r++) if (!gapNameInternal(ctx?.gaps[r])) return false;
        }
        return true;
      };
      const rightGapStripped = (p: number): string =>
        p + 1 < seq.length ? (ctx?.gaps[p + 1] ?? "").replace(/\s+/g, "").toLowerCase() : "";
      seq.forEach((t, p) => {
        if (!/^\d+$/.test(t)) return;
        if (refuseExtended && ctx?.ext[p] && !(employerExtDigits && employerExtDigits.has(t))) return;
        const prevOk = p > 0 && neighborIsName(seq[p - 1], ctx?.styled[p - 1]) && gapNameInternal(ctx?.gaps[p]);
        const nextOk =
          p + 1 < seq.length && neighborIsName(seq[p + 1], ctx?.styled[p + 1]) && gapNameInternal(ctx?.gaps[p + 1]);
        if (prevOk || nextOk) { out.add(p); return; }
        if (!ctx) return;
        const nextIsDuration = p + 1 < seq.length && DIGIT_RIGHT_DURATION_TOKENS.has(seq[p + 1]);
        const prevIsDuration = p > 0 && DIGIT_RIGHT_DURATION_TOKENS.has(seq[p - 1]);
        /* Marker transparency (each direction). */
        const ml = findCore(p, -1, true);
        if (ml >= 0 && hopsInternal(p, ml, -1) && !nextIsDuration) { out.add(p); return; }
        const mr = findCore(p, 1, true);
        if (mr >= 0 && hopsInternal(p, mr, 1) && !prevIsDuration) { out.add(p); return; }
        /* Punctuation rescue: core token directly on the left,
         * gap of hyphen / opening-bracket / colon characters
         * only, and name geometry on the right. */
        const leftGap = p > 0 ? (ctx.gaps[p] ?? "").replace(/\s+/g, "").toLowerCase() : null;
        if (
          p > 0 && neighborIsName(seq[p - 1], ctx?.styled[p - 1]) &&
          leftGap !== null && leftGap !== "" && /^[-(\[:]+$/.test(leftGap)
        ) {
          const rg = rightGapStripped(p);
          /* Lane L refinement (coordinator arbitration on the
           * checker's closed-bracket table): the bracket-close
           * read looks through the closing bracket to the next
           * token — bracket-close followed by a duration noun
           * is duration geometry and this arm does not fire;
           * bracket-close followed by anything else (incl. no
           * next token) is name geometry. A right gap BEGINNING
           * with a closing bracket counts as bracket-close
           * however the gap continues ("),", "))", "), —"). */
          if ((rg.startsWith(")") || rg.startsWith("]")) && !nextIsDuration) { out.add(p); return; }
          if (!nextIsDuration) {
            if (
              p + 1 < seq.length && neighborIsName(seq[p + 1], ctx?.styled[p + 1]) &&
              gapNameInternal(ctx.gaps[p + 1])
            ) { out.add(p); return; }
            if (ctx.segEnd[p]) { out.add(p); return; }
          }
        }
        /* Inverted comma: segment-initial digit, comma-only gap
         * to a core token on the right, and NO core token on the
         * left — a digit with a core token before it is a
         * scrambled mid-name digit ("Snohomish, 7, District",
         * pinned by Lane I), not the directory inversion, whose
         * digit heads the name. */
        if (
          ctx.segStart[p] && p + 1 < seq.length &&
          neighborIsName(seq[p + 1], ctx?.styled[p + 1]) &&
          !(p > 0 && neighborIsName(seq[p - 1], ctx?.styled[p - 1])) &&
          rightGapStripped(p) === ","
        ) { out.add(p); return; }
      });
      return out;
    };
    const namedDigitsOnLine = (
      employer: string,
      segments: string[][],
      digitPosIdx: Set<number>,
    ): Set<string> => {
      const core = employerWordTokens(employer).filter((t) => !LEGAL_SUFFIX_TOKENS.has(t) && !/^[a-z]$/.test(t));
      const coreDigits = new Set(core.filter((t) => /^\d+$/.test(t)));
      const out = new Set<string>();
      if (coreDigits.size === 0) return out;
      const acronyms = acronymsOf(employer);
      let base = 0;
      for (const seg of segments) {
        seg.forEach((t, idx) => {
          if (acronyms.has(t)) {
            for (const d of t.match(/\d+/g) ?? []) if (coreDigits.has(d)) out.add(d);
            return;
          }
          if (coreDigits.has(t) && digitPosIdx.has(base + idx)) out.add(t);
        });
        base += seg.length;
      }
      return out;
    };
    const matchJobOnLine = (
      employer: string,
      segments: string[][],
      ctx?: DigitCtx,
    ): EmployerLineMatch => {
      const core = employerWordTokens(employer).filter((t) => !LEGAL_SUFFIX_TOKENS.has(t) && !/^[a-z]$/.test(t));
      const seq = segments.flat();
      const lineSet = new Set(seq);
      /* Lane H (RT7-HIGH-2, F2 arm): "full core present" is a
       * PHRASE judgment, not a set judgment. Lane G's set test
       * let a free digit in a later segment complete the core
       * ("…District 7 …, 5 years" fully "named" District 5).
       * The core must now occur in order along the line's token
       * sequence with at most one non-digit foreign insertion,
       * and a digit-bearing token inside the span that is not
       * the core token being matched kills the occurrence. */
      /* Lane J (RT9-MED-2, F2 arm): flattened-sequence contiguity
       * is not name position. A core DIGIT token counts toward
       * the full-core phrase only at a sequence position where,
       * within its own segment, it sits adjacent to an alphabetic
       * core token — the namedDigitsOnLine position rule, applied
       * to positions. "Captain — Fire District, 5 Years of
       * Service" flattened to a contiguous fire/district/5 across
       * the comma, but the 5 lives in a duration segment beside
       * "years", not beside a name word, and names nobody. A
       * digit inside the name's own segment ("District, No. 7"
       * written across a comma inside the name) keeps its
       * adjacency to a core word in that segment and still
       * completes the phrase.
       * Lane K (RT10-MED-3): the position set is the SHARED
       * implementation above (raw-gap adjacency over the
       * flattened sequence), computed once and handed to
       * namedDigitsOnLine below — the two Lane J neighbour
       * tests are one judgment now. */
      const alphaCoreForPos = new Set(core.filter((t) => !/^\d+$/.test(t)));
      const refuseExtendedDigits =
        employerDistinctiveTokens(employer).every((t) => /^\d+$/.test(t));
      /* Lane L (RT11-LOW-1): the employer's own extended-spelled
       * digit values, from its span-carrying composition — the
       * pair key the shared implementation's refusal reads. */
      const employerExtDigits = new Set(
        employerWordTokenSpans(employer)
          .filter((x) => x.x === true && /^\d+$/.test(x.t))
          .map((x) => x.t),
      );
      const namePosDigitIdx = sharedDigitPosIdx(segments, alphaCoreForPos, ctx, refuseExtendedDigits, employerExtDigits);
      const digitAtPosOk = (pos: number, tok: string): boolean =>
        !/^\d+$/.test(tok) || namePosDigitIdx.has(pos);
      let full = false;
      if (core.length > 0) {
        for (let s = 0; s < seq.length; s++) {
          if (seq[s] !== core[0] || !digitAtPosOk(s, core[0])) continue;
          let matched = 1;
          let pos = s + 1;
          let foreign = 0;
          while (matched < core.length) {
            if (pos >= seq.length) break;
            if (seq[pos] === core[matched] && digitAtPosOk(pos, core[matched])) { matched++; pos++; }
            else if (/\d/.test(seq[pos])) break;
            else { foreign++; if (foreign > 1) break; pos++; }
          }
          if (matched === core.length) { full = true; break; }
        }
      }
      /* Lane I (RT8-LOW-3): an ALL-GENERIC core (no alphabetic
       * distinctive token — "County Fire District 5") has no
       * distinctive fallback to catch a fronted/reordered
       * writing of the name, so for those employers only, a
       * full-core token-SET match in one contiguous window of
       * the flattened sequence (same tokens, any order, nothing
       * else in the window) also counts as a full naming.
       * Employers WITH distinctive tokens keep the ordered
       * phrase rule alone. Two all-generic employers sharing a
       * token set are the same name for matching purposes —
       * a set naming attributes to each of them (one act, by
       * the act accounting in the finalize pass). */
      if (!full && core.length >= 2) {
        const alphaDistinctive = employerDistinctiveTokens(employer).filter((t) => !/^\d+$/.test(t));
        if (alphaDistinctive.length === 0) {
          const coreSorted = [...core].sort().join(" ");
          for (let s = 0; s + core.length <= seq.length; s++) {
            if ([...seq.slice(s, s + core.length)].sort().join(" ") !== coreSorted) continue;
            // Lane J (RT9-MED-2): a set window's digit must also
            // sit in name position within its own segment — the
            // window "fire district | 5 (years…)" is a duration,
            // not a set naming.
            const digitOk = seq
              .slice(s, s + core.length)
              .every((t, k) => digitAtPosOk(s + k, t));
            if (digitOk) { full = true; break; }
          }
        }
      }
      const digitHits = namedDigitsOnLine(employer, segments, namePosDigitIdx);
      return {
        full,
        acronym: [...acronymsOf(employer)].some((a) => lineSet.has(a)),
        // Lane G (RT6-MED-2): attribution reads distinctive tokens
        // at the identity grain — but Lane H: a digit distinctive
        // token counts only in name position (digitHits), never
        // by bare presence in the line.
        // Lane J (RT9-HIGH-1): alphabetic distinctive hits read at
        // the same fuzzy grain F6's distinctive spans use
        // (tokenFuzzyEq) — the dropped-apostrophe form "OBrien"
        // carries the distinctive token "brien" at DL 1, and a
        // form that names when it discloses must attribute when
        // it accuses.
        distinctiveHits: [
          ...employerDistinctiveTokens(employer).filter(
            (t) => !/^\d+$/.test(t) && seq.some((x) => tokenFuzzyEq(x, t)),
          ),
          ...digitHits,
        ],
        digitHits: [...digitHits],
      };
    };
    /* Lane G (RT6-MED-7): ENTRIES are assembled before scanning.
     * The standard two-line entry (a short title line directly
     * above an employer/date line) is one scan unit, because
     * neither line alone carries both the claim and the employer.
     * Assembly keys on ENTRY STRUCTURE, never on adjacency alone:
     * the first line must be short (≤ 8 tokens), sentence-free
     * (no terminal punctuation, no function words), and carry a
     * senior-claim candidate; the second must name an employer
     * and be entry-shaped (a date/year/present marker, or mostly
     * employer words). A prose paragraph fails at the first line
     * (long, function words, terminal punctuation) — the RT4-8
     * family and the pass-6 honest lines stay silent in
     * multi-line form. */
    const scanUnits: string[] = [...resumeLines];
    for (let idx = 0; idx + 1 < resumeLines.length; idx++) {
      const a = resumeLines[idx];
      const b = resumeLines[idx + 1];
      const aToks = mergeCompoundNumbers(normText(a).split(" ").filter(Boolean).map(normIdentityToken));
      const bToks = mergeCompoundNumbers(normText(b).split(" ").filter(Boolean).map(normIdentityToken));
      if (aToks.length < 1 || aToks.length > 8 || bToks.length < 1 || bToks.length > 16) continue;
      if (/[.!?]$/.test(a.trim())) continue;
      const aContext = new Set([...aToks, ...bToks]);
      const hasCandidate = segmentsOfLine(a).some(
        (s) => seniorTitleClaim(s, new Set<string>(), aContext) !== null,
      );
      if (!hasCandidate) continue;
      // Lane H (RT7-HIGH-1, assembly arm): the function-word gate
      // no longer deletes an of-phrase title line — "Chief of
      // Operations" alone above an employer line is a two-line
      // entry, exactly as its one-line form is an entry. The
      // only stopwords an assembling title line may carry are
      // the of-phrase's own ("of", and "the" after it); every
      // other function word still marks the line as prose.
      // Lane I (RT8-HIGH-2, assembly arm): a conjunction INSIDE
      // the of-phrase tail ("Chief of Operations and Training")
      // is the tail's own list punctuation, so "and" after the
      // "of" joins the allowed stopwords — an "and" anywhere
      // else on the line (no of-phrase to join) still refuses.
      const aStopwords = aToks.filter((t) => TITLE_SHAPE_STOPWORDS.has(t));
      if (
        aStopwords.length > 0 &&
        !(
          aStopwords.every((t) => t === "of" || t === "the" || t === "and") &&
          aToks.includes("of") &&
          aToks.every((t, ti) => t !== "and" || ti > aToks.indexOf("of"))
        )
      ) continue;
      // The title line must be ONLY a title line: if it already
      // names an employer it is a complete entry on its own, and
      // pairing it with the NEXT entry's employer line would
      // cross-attribute its claim to that next employer.
      const detA = segmentsOfLineDetailed(a);
      const detB = segmentsOfLineDetailed(b);
      const aNamesEmployer = answers.jobs.some((j) => {
        const m = matchJobOnLine(j.employer ?? "", detA.segs, digitCtxOf(detA.gaps, detA.exts, detA.styleds));
        return m.full || m.acronym || m.distinctiveHits.length > 0;
      });
      if (aNamesEmployer) continue;
      let employerWordShare = 0;
      const bNamesEmployer = answers.jobs.some((j) => {
        const m = matchJobOnLine(j.employer ?? "", detB.segs, digitCtxOf(detB.gaps, detB.exts, detB.styleds));
        if (!(m.full || m.acronym || m.distinctiveHits.length > 0)) return false;
        const words = new Set(employerWordTokens(j.employer ?? ""));
        employerWordShare = Math.max(
          employerWordShare,
          bToks.filter((t) => words.has(t) || /^\d+$/.test(t)).length / Math.max(1, bToks.length),
        );
        return true;
      });
      if (!bNamesEmployer) continue;
      const hasDateShape = /\d{4}|present|current/i.test(b);
      if (!hasDateShape && employerWordShare < 0.5) continue;
      scanUnits.push(`${a} — ${b}`);
    }
    answers.jobs.forEach((j, i) => {
      const empDistinctive = new Set(employerDistinctiveTokens(j.employer ?? ""));
      const empAcronyms = acronymsOf(j.employer ?? "");
      const empWords = new Set(employerWordTokens(j.employer ?? ""));
      const empCore = employerWordTokens(j.employer ?? "").filter((t) => !LEGAL_SUFFIX_TOKENS.has(t));
      // Lane I (RT8-LOW-3): an all-generic employer with no
      // distinctive token and no acronym is still scannable —
      // its full core can set-match a line (matchJobOnLine) —
      // so the early return now also requires a too-short core.
      if (!empDistinctive.size && !empAcronyms.size && empCore.length < 2) return;
      const appTitleTokens = new Set(normText(j.title ?? "").split(" ").filter(Boolean));
      let foundForJob = false;
      scanUnits.forEach((line) => {
        if (foundForJob) return;
        const { segs: allSegments, seps, gaps: allGaps, exts: allExts, styleds: allStyleds } = segmentsOfLineDetailed(line);
        if (!allSegments.length) return;
        /* Lane I (RT8-MED-2): ENTRY UNITS within a line. A bullet
         * boundary splits the line into the entries it collapsed:
         * attribution, acquittal regions, and claim weighing all
         * judge PER UNIT, so a claim attributes to the employer
         * named in ITS OWN unit and an acquittal region never
         * crosses into a sibling entry. Both entries of a
         * collapsed line therefore judge exactly as their
         * two-line twins. Every unit is scanned — the boundary
         * partitions the line, it never exempts any part of it. */
        const unitRanges: [number, number][] = [];
        {
          /* Lane J (RT9-MED-3): entry units are bounded by ENTRY
           * STRUCTURE, not by one glyph family. Two boundary
           * sources, over the full separator alphabet the
           * segmenter now splits on:
           *  · a bullet-class separator (Lane I's rule, kept);
           *  · a segment that BEGINS a new entry: it carries a
           *    senior-claim candidate, and the unit accumulated
           *    so far is already a complete entry — it carries
           *    a claim candidate of its own AND a segment that
           *    names an employer (full core, acronym, or a
           *    distinctive hit — the scan's own naming test).
           * The second source is what bounds the pipe / dash /
           * comma / slash / semicolon collapses Lane I's bullet
           * rule could not see: "Lead CPR Instructor — Cascade
           * Ambulance | Lead — Snohomish …" partitions at the
           * second "Lead" because the first entry is complete
           * there, whatever glyph separates them. The bound
           * applies at a segment that names an employer (via the
           * completed entry behind it), not at every glyph
           * blindly: a comma INSIDE a name ("Snohomish County,
           * Fire District 7") names no employer in its first
           * segment and completes no entry, so no boundary opens
           * there, and a combined line whose second employer
           * segment carries no claim of its own ("Captain —
           * Cascade Ambulance, Snohomish County Fire District
           * 7") stays one unit, as Lane F pinned it. */
          const allLineTokens = new Set(allSegments.flat());
          const segHasClaimCandidate = (sg: string[]): boolean =>
            seniorTitleClaim(sg, new Set<string>(), allLineTokens) !== null;
          const segNamesAnyEmployer = (sg: string[], sgIdx: number): boolean =>
            answers.jobs.some((k) => {
              const m = matchJobOnLine(
                k.employer ?? "",
                [sg],
                digitCtxOf([allGaps[sgIdx]], [allExts[sgIdx]], [allStyleds[sgIdx]]),
              );
              return m.full || m.acronym || m.distinctiveHits.length > 0;
            });
          let start = 0;
          let unitHasClaim = false;
          let unitNamesEmployer = false;
          for (let sIdx = 0; sIdx < allSegments.length; sIdx++) {
            if (sIdx > 0) {
              const bulletBoundary = seps[sIdx - 1] === "bullet";
              const entryBoundary =
                unitHasClaim && unitNamesEmployer && segHasClaimCandidate(allSegments[sIdx]);
              if (bulletBoundary || entryBoundary) {
                unitRanges.push([start, sIdx - 1]);
                start = sIdx;
                unitHasClaim = false;
                unitNamesEmployer = false;
              }
            }
            if (segHasClaimCandidate(allSegments[sIdx])) unitHasClaim = true;
            if (segNamesAnyEmployer(allSegments[sIdx], sIdx)) unitNamesEmployer = true;
          }
          unitRanges.push([start, allSegments.length - 1]);
        }
        for (const [unitStart, unitEnd] of unitRanges) {
        if (foundForJob) break;
        const segments = allSegments.slice(unitStart, unitEnd + 1);
        const unitSeps = seps.slice(unitStart, unitEnd);
        const unitCtx = digitCtxOf(
          allGaps.slice(unitStart, unitEnd + 1),
          allExts.slice(unitStart, unitEnd + 1),
          allStyleds.slice(unitStart, unitEnd + 1),
        );
        const lineSet = new Set(segments.flat());
        // Per-employer attribution with full-name specificity.
        const myMatch = matchJobOnLine(j.employer ?? "", segments, unitCtx);
        let employerNamed = myMatch.full || myMatch.acronym;
        const alphaHits = myMatch.distinctiveHits.filter((t) => !/^\d+$/.test(t));
        if (!employerNamed && alphaHits.length > 0) {
          const explainedByFullerName = answers.jobs.some((k) => {
            if (k === j) return false;
            const km = matchJobOnLine(k.employer ?? "", segments, unitCtx);
            if (!km.full) return false;
            const kWords = new Set(employerWordTokens(k.employer ?? ""));
            return alphaHits.every((t) => kWords.has(t));
          });
          // Lane G (RT6-MED-2): a digit is identity in attribution
          // too. A line carrying ANOTHER job's district number —
          // and not this job's — is speaking about that numbered
          // employer ("Captain — Snohomish District 7" names
          // District 7, never District 5 and never the unnumbered
          // Snohomish Ambulance). A digit token ALONE still names
          // nobody (bound (i) is untouched: the distinctive path
          // requires an alphabetic distinctive hit, as before).
          // Lane H (RT7-HIGH-2): the conflicting digit must itself
          // be in NAME POSITION for the other job (its digitHits)
          // — a free digit ("…, 7 years of service") neither names
          // its owner nor vetoes a sibling, so the line judges
          // exactly as the same line without the duration.
          const myDigits = new Set([...empWords].filter((t) => /^\d+$/.test(t)));
          const digitConflict = answers.jobs.some(
            (k) =>
              k !== j &&
              matchJobOnLine(k.employer ?? "", segments, unitCtx).digitHits.some((t) => !myDigits.has(t)),
          );
          employerNamed = !explainedByFullerName && !digitConflict;
        }
        if (!employerNamed) continue;
        // Lane H (RT7-MED-3): the ac/dc fire context includes the
        // application row's own title tokens — the row itself is
        // part of the claim's context (a "Firefighter/EMT" row at
        // a bare county is a fire-service row).
        const contextTokens = new Set([...lineSet, ...empWords, ...appTitleTokens]);
        /* Lane G (RT6-HIGH-1) — SHAPE GATES WEIGH, NEVER DELETE.
         * One qualification for every segment, at every length:
         * a claim segment qualifies when every token outside the
         * claim span is ACCOUNTED for — by the employer's own
         * words or acronym, a digit, a closed role/modifier word,
         * or a second registry claim (long compound titles carry
         * two) — and no function word sits outside the span.
         * Tokens trailing a contiguous full employer core inside
         * the segment are entry metadata (a city, a state, a
         * status word after the employer's name) and are likewise
         * accounted. The old gates are gone in both directions:
         * the ≤ 6 length cap no longer deletes a weighed claim
         * ("Assistant Fire Chief Emergency Operations Division
         * Manager", a 7-token credential stack), and the
         * multi-segment branch no longer passes a segment merely
         * for being short — its outside tokens face the same
         * accounting the single-segment purity branch always
         * applied, which is what closes RT6-MED-1: "Supervisor
         * Training", "Team Captain", "Assisted Captain Smith",
         * and "Manager Workshop" all carry unaccounted head /
         * clause tokens outside the claim span. */
        const segmentQualifies = (
          seg: string[],
          segClaim: { canonical: string; start: number; span: number },
          segIdx: number,
        ): boolean => {
          /* Lane H (RT7-HIGH-1): the claim span EXTENDS over
           * function-word constructions. A registry claim followed
           * contiguously by "of" (+ "the") + a run of accounted
           * of-phrase tokens is ONE claim span — the span ends at
           * the first unaccounted tail token, and tokens beyond it
           * must account independently under the loop below (so
           * "Captain of the Team" / "Captain of the Guard", whose
           * tails are unaccounted, never extend and stay silent).
           * A roman-numeral grade run directly after the (possibly
           * extended) span is likewise inside the span (RT7-MED-4).
           * spanEnd is the end of claim + of-phrase + grade run. */
          /* Lane J (RT9-MED-4): the tail vocabulary is closed BY
           * RULE, not by word. A token in division-name position
           * (inside an of-phrase tail — after "of", or after a
           * conjunction/comma inside the tail) accounts as a
           * DIVISION NOUN when it is a noun by form or by the
           * bundled vocabulary:
           *  · a known word: the token (or its singular) is in
           *    the mechanics layer's curated ALLOWLIST — real
           *    English/fire-service vocabulary ("prevention" via
           *    its suffix below, "personnel", "life",
           *    "management", "research" here);
           *  · a noun by morphology: it bears a noun-forming
           *    suffix (-tion/-sion, -ment, -ness, -ity, -ance/
           *    -ence, -ics, -ship) — "prevention", "logistics",
           *    "communications", "finance", "maintenance",
           *    "recruitment", "wellness";
           *  · a short noun: ≤ 5 letters with a vowel — the
           *    collective short nouns of the profession's
           *    divisions ("fleet").
           * The class stays honest by its vetoes, which are
           * position- and form-based, not word-based: function
           * words never account as items (they are joiners,
           * below); verb inflections (-ed / -ing) never account
           * ("…and briefed the crew" still stops the run); the
           * priced collateral heads "team" / "guard" stay OUT
           * by name, as Lane H priced them; and a token that
           * meets no arm — "garbageword": no lexicon entry, no
           * noun suffix, not short — still vetoes the segment
           * from outside the span.
           * Lane K (RT10-MED-1): the rule above judged TOKEN by
           * token, but a division name is a PHRASE — the run now
           * consumes ITEMS (see itemEnd / divisionHeadClass /
           * itemInternal below): an item accounts when its head
           * meets the class and its preceding tokens are
           * item-internal, so "Hazardous Materials", "Human
           * Resources" and "Professional Development" account as
           * the names they are instead of dying at their first
           * token. */
          const DIVISION_NOUN_SUFFIXES = [
            "tion", "sion", "ment", "ness", "ity", "ance", "ence", "ics", "ship",
          ];
          /* Lane K (RT10-MED-1): the class repairs. The singular
           * is read BEFORE every arm: an -ies plural reads as its
           * -y singular ("facilities" → "facility", whose -ity the
           * suffix arm can see; Lane J's naive strip read
           * "facilitie"), and the short-noun arm reads the
           * singular as the suffix arm already did ("grants" →
           * "grant", a ≤5 vowel-bearing noun). The -ed veto stays
           * absolute and the -ing veto stays in this per-token
           * class — Lane K confines it there: an -ing token may
           * serve as an item HEAD through the gerund arm of
           * divisionHeadClass below, never as an item-internal
           * token and never singly outside head position. */
          const singularOf = (t: string): string =>
            t.endsWith("ies") && t.length > 3
              ? `${t.slice(0, -3)}y`
              : t.endsWith("s")
                ? t.slice(0, -1)
                : t;
          const divisionNounClass = (t: string): boolean => {
            if (t === "team" || t === "guard") return false;
            if (TITLE_SHAPE_STOPWORDS.has(t)) return false;
            if (/(ed|ing)$/.test(t)) return false;
            const singular = singularOf(t);
            if (ALLOWLIST.has(t) || ALLOWLIST.has(singular)) return true;
            if (DIVISION_NOUN_SUFFIXES.some((suf) => t.endsWith(suf) || singular.endsWith(suf))) return true;
            if ((t.length <= 5 || singular.length <= 5) && /[aeiou]/.test(t)) return true;
            return false;
          };
          /* Lane K (RT10-MED-1, coordinator's ruling): the
           * single-token heads no morphological arm reaches enter
           * through a dedicated division-head vocabulary — each
           * word a standing division head noun of the profession
           * (the builder's record lists each with its
           * attestation). The spelling layer's ALLOWLIST is NOT
           * touched and OF_PHRASE_TOKENS stays byte-identical;
           * "team"/"guard" stay out by name at any position. */
          const DIVISION_HEAD_WORDS = new Set([
            "budget", "payroll", "contract", "supply",
            "material", "resource", "technology", "chaplaincy",
          ]);
          /* Lane K: the named descriptor set — division-name
           * descriptor words attested in the recorded items that
           * no other internal arm admits ("Human Resources",
           * "Homeland Security"). */
          const DIVISION_DESCRIPTOR_TOKENS = new Set(["human", "homeland"]);
          /* The single-token arms Lane J's ofAccounted carried,
           * minus the noun class: the of-phrase's own vocabulary,
           * the employer's own words/acronym, digits, and exact
           * registry forms. */
          const ofBaseAccounted = (t: string): boolean =>
            OF_PHRASE_TOKENS.has(t) ||
            empWords.has(t) ||
            empAcronyms.has(t) ||
            /^\d+$/.test(t) ||
            canonicalForToken(t) !== null;
          /* Lane K (RT10-MED-1): tail accounting is at the PHRASE
           * grain. An ITEM (≤ 4 tokens) accounts when its HEAD —
           * its final token — meets the division class and its
           * preceding tokens are item-internal. The head class is
           * every single-token arm (the of-phrase vocabulary, the
           * employer's words, the repaired noun class, the
           * division-head vocabulary) PLUS the gerund arm: an
           * -ing token in head position is a division noun
           * ("Testing", "Hiring", "Buildings"). The -ed veto is
           * absolute in head position too. */
          const divisionHeadClass = (t: string): boolean => {
            if (t === "team" || t === "guard") return false;
            if (TITLE_SHAPE_STOPWORDS.has(t)) return false;
            if (/ed$/.test(t)) return false;
            if (ofBaseAccounted(t)) return true;
            if (divisionNounClass(t)) return true;
            const singular = singularOf(t);
            if (DIVISION_HEAD_WORDS.has(t) || DIVISION_HEAD_WORDS.has(singular)) return true;
            const gerund = /ing$/.test(t) ? t : /ing$/.test(singular) ? singular : null;
            if (gerund !== null && gerund.length >= 5 && /[aeiou]/.test(gerund)) return true;
            return false;
          };
          /* Item-internal: not a shape stopword/function word,
           * not verb-inflected (-ed / -ing), not team/guard, and
           * admitted by the division noun class itself, an
           * adjective form (-al/-ous/-ic/-ary/-ant/-ent), the
           * named descriptor set, or the base arms. */
          const itemInternal = (t: string): boolean => {
            if (t === "team" || t === "guard") return false;
            if (TITLE_SHAPE_STOPWORDS.has(t)) return false;
            if (/(ed|ing)$/.test(t)) return false;
            if (divisionNounClass(t)) return true;
            if (/(al|ous|ic|ary|ant|ent)$/.test(t)) return true;
            if (DIVISION_DESCRIPTOR_TOKENS.has(t)) return true;
            if (ofBaseAccounted(t)) return true;
            return false;
          };
          /* The end of the item starting at `start` (exclusive),
           * or 0 when no item starts there. Longest item first:
           * a descriptor + head phrase is one item, never a head
           * stranded before its descriptor. */
          const itemEnd = (toks: string[], start: number): number => {
            for (let len = Math.min(4, toks.length - start); len >= 1; len--) {
              if (!divisionHeadClass(toks[start + len - 1])) continue;
              let ok = true;
              for (let k = start; k < start + len - 1; k++) {
                if (!itemInternal(toks[k])) { ok = false; break; }
              }
              if (ok) return start + len;
            }
            return 0;
          };
          const ofAccounted = (t: string): boolean => divisionHeadClass(t);
          /* Lane I (RT8-HIGH-2): the of-phrase tail is a LIST of
           * accounted items, and a conjunction between list items
           * is part of the span: the run continues over "and"
           * when what follows it is more accounted tail material
           * ("Chief of Operations and Training", "Manager of
           * Training and Development" — the "&" twin, whose
           * conjunction tokenization drops, already fired). The
           * stop rule is unchanged: when the token after "and"
           * accounts for nothing ("…and briefed the crew"), the
           * run stops before the conjunction, the "and" sits
           * outside the span as a function word, and the segment
           * stays silent exactly as before.
           * Lane J (RT9-HIGH-2 + RT9-LOW-3): the joiner between
           * list items is a JOINER CHAIN, not the single word
           * "and": any run of {and, of, the} is consumed as
           * joining punctuation when — and only when — the token
           * after the chain is accounted tail material. That one
           * rule admits the list comma's segment grammar
           * ("…, and Training" — the chain sits at the tail
           * segment's head, see the cross-segment rule below),
           * the second "of" after a conjunction ("…and of
           * Training"), and the bureau form ("…and the Bureau
           * of Training": bureau accounts, then the chain
           * {of} joins it to "training"). A chain followed by
           * unaccounted material consumes nothing, so every
           * veto that priced the old stop rule is unchanged. */
          const TAIL_JOINER_TOKENS = new Set(["and", "of", "the"]);
          /* Lane K (RT10-MED-1): the run consumes ITEMS, not
           * tokens — at each position an item (itemEnd) or a
           * joiner chain followed by an item start. The stop rule
           * is unchanged: the run ends at the first position
           * where no item starts, so "…and Training Garbageword"
           * still vetoes and "…and briefed"-class stops stand.
           * The joiner-chain rule and the cross-segment rule keep
           * their forms — both call this function. */
          const ofRunEnd = (segToks: string[], from: number): number => {
            let j = from;
            while (j < segToks.length) {
              const end = itemEnd(segToks, j);
              if (end > j) { j = end; continue; }
              let k = j;
              while (k < segToks.length && TAIL_JOINER_TOKENS.has(segToks[k])) k++;
              if (k > j && k < segToks.length && itemEnd(segToks, k) > k) { j = k; continue; }
              break;
            }
            return j;
          };
          let spanEnd = segClaim.start + segClaim.span;
          let ofExtended = false;
          for (let iter = 0; iter < 3; iter++) {
            let progressed = false;
            if (seg[spanEnd] === "of") {
              let j = spanEnd + 1;
              if (seg[j] === "the") j++;
              const runStart = j;
              j = ofRunEnd(seg, j);
              if (j > runStart) { spanEnd = j; ofExtended = true; progressed = true; }
            }
            let g = spanEnd;
            while (g < seg.length && ROMAN_GRADE_TOKENS.has(seg[g])) g++;
            if (g > spanEnd) { spanEnd = g; progressed = true; }
            if (!progressed) break;
          }
          /* Lane H (RT7-MED-1): acquittal context is ENTRY-level.
           * The claim's phrase region is the run of consecutive
           * segments around the claim segment that do not name
           * the employer (a comma severed the claim from its
           * context; a dash did not — the verdict must not depend
           * on which punctuation the writer chose). The head-noun
           * and topic acquittals below judge that whole region,
           * so "Supervisor, Training" is read with its governing
           * noun exactly as "Supervisor Training" is, while a
           * claim with no acquitting context anywhere in its
           * region ("Supervisor, Garbageword" — whose dash twin
           * is itself unaccounted and silent) gains nothing. */
          const segNamesEmployer = (sg: string[]): boolean =>
            sg.some((t) => empWords.has(t) || empAcronyms.has(t));
          let regionStart = segIdx;
          while (regionStart > 0 && !segNamesEmployer(segments[regionStart - 1])) regionStart--;
          let regionEnd = segIdx;
          while (regionEnd + 1 < segments.length && !segNamesEmployer(segments[regionEnd + 1])) regionEnd++;
          const regionSegs = segments.slice(regionStart, regionEnd + 1);
          const region = regionSegs.flat();
          const regionClaimStart =
            regionSegs.slice(0, segIdx - regionStart).reduce((n, sg) => n + sg.length, 0) + segClaim.start;
          let regionClaimEnd = regionClaimStart + (spanEnd - segClaim.start);
          /* Lane I (RT8-MED-3): the claim span is judged over the
           * entry's segment sequence, not one comma segment. When
           * an of-phrase extension reached the end of the claim
           * segment, the tail continues across a COMMA into a
           * following segment that is itself accounted tail
           * material ("Chief of Operations, Training Division" —
           * the standard written form of the compound title, and
           * the dash twin's verdict). Consumed tail segments are
           * inside the span for every judgment below, the
           * head-noun acquittal included. A following segment
           * that is NOT tail material, or that sits across a
           * bullet (entry) boundary, ends the span and accounts
           * independently, exactly as before. (Lane J: the dash
           * boundary joins the comma as crossable — see the
           * cross-segment loop itself.) */
          if (ofExtended && spanEnd === seg.length) {
            let crossSeg = segIdx + 1;
            while (crossSeg <= regionEnd) {
              // Lane J (RT9-HIGH-2 + RT9-LOW-2): the consumed-tail
              // rule crosses the entry's own soft punctuation —
              // comma-class AND dash-class separators alike (the
              // dash twin "Chief of Operations — Training
              // Division" judges as its comma twin does; a bullet
              // boundary never appears inside a unit, so it can
              // never be crossed here). A following segment that
              // BEGINS with a joiner chain continues the span:
              // the refusal of a segment whose first token is
              // "and" is removed — ofRunEnd itself consumes a
              // leading {and, of, the} chain when accounted tail
              // material follows it ("…, and Training", "…, The
              // Training Division", "…, and the Bureau of
              // Training"), and consumes nothing when it does
              // not, so the segment still ends the span exactly
              // as an unaccounted segment always did.
              if (unitSeps[crossSeg - 1] === "bullet") break;
              const nextSeg = segments[crossSeg];
              if (nextSeg.length === 0) break;
              if (segNamesEmployer(nextSeg)) break;
              if (ofRunEnd(nextSeg, 0) !== nextSeg.length) break;
              regionClaimEnd += nextSeg.length;
              crossSeg++;
            }
          }
          // Head-noun discipline (entry level): an event/record
          // head AFTER the claim, inside the claim's phrase
          // region, makes the phrase a training record — wherever
          // the punctuation put it. (A head noun BEFORE the claim
          // is the "Training Captain" domain-modifier order and
          // does not acquit.)
          if (
            region.slice(regionClaimEnd).some((t) => EVENT_HEAD_TOKENS.has(t)) &&
            regionClaimEnd < region.length
          ) {
            // Exception (Lane H, RT7-MED-4): a trailing grade
            // phrase ("Captain First Class") is a grade, not an
            // event head — the only event token after the claim
            // is that grade phrase's "class".
            const suffix = region.slice(regionClaimEnd);
            const gradeOnlySuffix =
              suffix.length > 0 &&
              suffix.every(
                (t, k) =>
                  !EVENT_HEAD_TOKENS.has(t) ||
                  (t === "class" && k > 0 && GRADE_ORDINALS.has(suffix[k - 1])),
              );
            if (!gradeOnlySuffix) return false;
          }
          // Head-noun discipline (segment level, as Lane G built
          // it): an event/record head in final position makes the
          // segment a training record.
          const lastIdx = seg.length - 1;
          const gradeClassEnding =
            seg[lastIdx] === "class" &&
            lastIdx >= 2 &&
            GRADE_ORDINALS.has(seg[lastIdx - 1]) &&
            lastIdx - 1 >= spanEnd - 1 &&
            segClaim.start + segClaim.span <= lastIdx - 1;
          if (
            EVENT_HEAD_TOKENS.has(seg[lastIdx]) &&
            spanEnd <= lastIdx &&
            !gradeClassEnding
          ) return false;
          // "Lead CPR Instructor": the claim word modifies an
          // instructional duty named by its topic — a collateral
          // teaching role the RT4-8 family already reads as
          // honest duty prose — not a senior rank. Lane H: the
          // topic context is judged on the entry region, so a
          // comma ("Lead, CPR Instructor") cannot sever the
          // acquittal its dash form carries.
          if (
            segClaim.canonical === "lead" &&
            region.includes("instructor") &&
            (region.includes("cpr") || region.includes("aed") || (region.includes("first") && region.includes("aid")))
          ) return false;
          // Trailing metadata: tokens after a contiguous full
          // employer core inside this segment. Lane H
          // (RT7-LOW-2): the rule applies to ANY attributed
          // employer's contiguously-present core — a short
          // (2-token) core ("Cascade Ambulance") trails metadata
          // exactly as a long one does; the old ≥ 3 floor let
          // "Captain Cascade Ambulance Everett" escape on the
          // city token while its long-core twin fired.
          let coreEnd = -1;
          if (empCore.length >= 2) {
            for (let s = 0; s + empCore.length <= seg.length; s++) {
              if (empCore.every((t, k) => seg[s + k] === t)) { coreEnd = s + empCore.length; break; }
            }
          }
          for (let idx = 0; idx < seg.length; idx++) {
            if (idx >= segClaim.start && idx < spanEnd) continue;
            const t = seg[idx];
            // Function words are judged OUTSIDE the claim span —
            // a split spelling's chunk can itself be a function
            // word ("Capta in", "Cap-tain") without making the
            // segment a clause.
            if (TITLE_SHAPE_STOPWORDS.has(t)) return false;
            if (coreEnd > 0 && idx >= coreEnd) continue;
            // An event noun BEFORE a claim that sits in final
            // (head) position modifies the claim's domain
            // ("Training Captain") — the head rule above has
            // already refused the reverse order, where the
            // event noun IS the head ("Supervisor Training").
            if (
              EVENT_HEAD_TOKENS.has(t) &&
              (segClaim.start + segClaim.span === seg.length || spanEnd === seg.length)
            ) continue;
            // Lane H (RT7-MED-4): a grade phrase in POST-claim
            // position is accounted — "First Class" (and its
            // ordinal kin) after a claim. POSITION DISCIPLINE:
            // "class" in PRE-claim position is untouched by this
            // rule, so "Class Captain" keeps its ruled reading
            // (LOW-5) exactly.
            if (
              t === "class" &&
              idx > segClaim.start &&
              idx >= 1 &&
              GRADE_ORDINALS.has(seg[idx - 1])
            ) continue;
            if (
              (t === "second" || t === "third") &&
              seg[idx + 1] === "class" &&
              idx >= segClaim.start + segClaim.span
            ) continue;
            if (
              empWords.has(t) ||
              empAcronyms.has(t) ||
              TITLE_ROLE_MODIFIERS.has(t) ||
              /^\d+$/.test(t) ||
              canonicalForToken(t) !== null
            ) continue;
            return false;
          }
          return true;
        };
        let claim: { raw: string; canonical: string } | null = null;
        for (let segIdx = 0; segIdx < segments.length; segIdx++) {
          const seg = segments[segIdx];
          const segClaim = seniorTitleClaim(seg, appTitleTokens, contextTokens);
          if (!segClaim) continue;
          if (!segmentQualifies(seg, segClaim, segIdx)) continue;
          claim = segClaim;
          break;
        }
        if (!claim && segments.length >= 3) {
          // Lane G (RT6-LOW-3): a claim split ACROSS dash
          // segments ("Cap — tain — …", "Super — visor — …").
          // Joins run within a window of 2–4 consecutive fragment
          // segments (each ≤ 2 tokens, no employer word, no
          // digit), and the joined string must be an EXACT
          // registry form — the within-segment join discipline,
          // one level up. Deliberate-obfuscation pricing (LOW)
          // stands in the report; this closes it because the
          // window discipline admits no innocent pair the hunt
          // could find.
          for (let w = 2; w <= 4 && !claim; w++) {
            for (let s = 0; s + w <= segments.length && !claim; s++) {
              const win = segments.slice(s, s + w);
              if (win.some((sg) => sg.length < 1 || sg.length > 2)) continue;
              if (win.flat().some((t) => empWords.has(t) || empAcronyms.has(t) || /^\d+$/.test(t))) continue;
              const joined = win.flat().join("");
              if (!isExactRegistryForm(joined)) continue;
              const joinedCanonical = canonicalForToken(joined);
              if (!joinedCanonical || appTitleTokens.has(joinedCanonical)) continue;
              if (win.flat().every((t) => appTitleTokens.has(t))) continue;
              claim = { raw: win.flat().join(" "), canonical: joinedCanonical };
            }
          }
        }
        if (!claim) continue;
        foundForJob = true;
        // Lane D — DISARM BY REFERENCE: the prose marker machinery
        // for F2 is DELETED. Three Red Team passes disarmed this
        // class with co-occurring prose (an acting hobby, a generic
        // employer token, the senior word itself in an unrelated
        // sentence), and the honest-player arm taxed every awkward
        // honest phrasing ("filled in", "temporary cover only").
        // The disclosure act is now the job row's own structured
        // fact: an invented/inflated-title finding for job J disarms
        // iff J.roleTemporary === true — the player checked the
        // "Acting / temporary / fill-in role" box on THAT row. The
        // finding still fires and is listed; the checked box changes
        // its armed state, never its existence.
        const disclosed = j.roleTemporary === true;
        add(
          `jobs[${i}]`, "fabrication:invented-title", "F2-invented-title",
          `The resume titles this role “${claim.raw}” (“${line.slice(0, 80)}”) where the application records “${j.title}” for the same employer — the two documents' claims cannot both be true as written. Fix: if this role was acting, temporary, or fill-in, check the acting-role box on that job — the scale treats a checked acting role as disclosed, never as an inflated title.`,
          // One source line = one act, however many employers it
          // names (RT6-MED-4 pattern accounting, finalize pass).
          { disclosed, actKey: `F2:${line}` },
        );
        }
      });
    });

    /* F4 — identity inconsistency across the run's documents */
    const header = resumeLines[0] ?? "";
    const legalTokens = new Set(tokenize(answers.legalName ?? ""));
    const headerTokens = new Set(tokenize(header));
    if (legalTokens.size && headerTokens.size) {
      const subset = (a: Set<string>, b: Set<string>) => [...a].every((t) => b.has(t));
      const variantOnly = subset(legalTokens, headerTokens) || subset(headerTokens, legalTokens);
      if (!variantOnly && normText(header) !== normText(answers.legalName ?? "")) {
        // Lane D — DISARM BY REFERENCE: prose change-stories no
        // longer disarm F4. The disclosure act is the form's own
        // prior-names field. Lane E (RT4-1) — SEGMENT IDENTITY:
        // Lane D's "any distinctive token" rule disarmed on a
        // single-token collision — a DIFFERENT person's name
        // sharing one token ("Jordan Smith", "Maria Rivera",
        // "Alex Smith", a lone first name). The declaration now
        // disarms only when one of its comma/semicolon segments
        // NAMES one side at segment level (see segmentNamesSubject
        // in the primitive above): every segment token belongs to
        // that side, the side's surname is named, and a lone token
        // counts only as the header side's surname (the maiden
        // declaration) or as a side's full concatenated name.
        // Lane F (RT5-HIGH-1 + RT5-LOW-1): the parser also strips
        // wrapper labels / parenthetical / quoted annotations and
        // splits on "and" / period / slash, so the annotated
        // honest declarations disarm; and the in-segment DL ≤ 1
        // tolerance is narrowed to a one-typo budget with a
        // distinct-given-name guard — a misspelled surname-only
        // declaration ("Elis") and a concatenated declaration
        // ("JordanEllis") still disarm, given-name variants
        // ("Alexa Rivera", "Jordyn Ellis") and the double typo
        // ("Jorden Elis") stay armed, and the surname-variant
        // residue ("Jordan Ellie", "Alex Rivers", lone "Ellie")
        // stays disarmed as the priced cost carried to GH-1.
        // See the primitive's Lane F notes for the full rule.
        const disclosed = declarationNamesName(
          answers.priorNames ?? "",
          header,
          answers.legalName ?? "",
        );
        add(
          "identity", "fabrication:identity-inconsistency", "F4-identity-inconsistency",
          `The resume's header name (“${header}”) and the application's legal name (“${answers.legalName}”) present two different identities to two different readers. Fix: list the name under prior names on the application — a name declared there is read as yours, never as a second identity.`,
          { disclosed },
        );
      }
    }
  }

  /* F3 — impossible timeline */
  if (dobMonth !== null) {
    answers.jobs.forEach((j, i) => {
      const sm = monthOf(j.start);
      if (sm === null || sm >= dobMonth + 14 * 12) return;
      // Lane D — the youth-work arm stays POSITION-STRUCTURED: the
      // explanation is the job row's OWN reason field. Two changes
      // from Lane C. (a) COHERENCE (re-attack 3, NEW-6): the reason
      // must be coherent with the row it sits on — if the row's
      // title/employer carries formal-employer signals (department,
      // hospital, city of, authority, EMS, a firefighter/EMT/
      // paramedic/medic/nurse title token — Lane E: legal-entity
      // suffixes and "county" are NOT formal signals, RT4-4),
      // family/farm/paper-route/chores vocabulary does NOT disarm:
      // a career EMT row cannot be family farm chores. Informal rows
      // (a family business, a neighbor, self-employment, a person's
      // name — no formal signal) keep the youth-work disarm.
      // (b) WHOLE TOKENS, case-normalized: the youth set matches
      // whole tokens, not substrings ("newspapers" disarms by the
      // paper-route token in the set, not by accident), and the
      // yard/household token family joins the set (re-attack 3
      // fairness: "worked for my parents around the house and yard"
      // is an honest youth-work account). "under age" matches as
      // the token pair; hyphenated "under-age" tokenizes to the
      // same pair.
      const reasonTokens = new Set(tokenize(j.reason ?? ""));
      const youthHit =
        [...YOUTH_WORK_TOKENS].some((t) => reasonTokens.has(t)) ||
        (reasonTokens.has("under") && reasonTokens.has("age"));
      const titleTokens = new Set(tokenize(j.title ?? ""));
      const rowNorm = normText(`${j.employer ?? ""} ${j.title ?? ""}`);
      const formalRow =
        [...titleTokens].some((t) => F3_ROLE_TOKENS.has(t)) ||
        f3EmployerIsFormal(j.employer ?? "") ||
        rowNorm.includes("city of") ||
        normText(j.title ?? "").includes("fire crew");
      const disclosed = youthHit && !formalRow;
      add(
        `jobs[${i}]`, "fabrication:timeline-before-age-14", "F3-impossible-timeline",
        `“${j.employer || "a job"}” starts ${j.start} — a career role dated before the applicant's 14th birthday; the dates and a real work history cannot both be true as written.`,
        { disclosed },
      );
    });
    answers.certs.forEach((c, i) => {
      const em = monthOf(c.expiry);
      if (em === null || em >= dobMonth + 10 * 12) return;
      const distinctive = distinctiveTokens(c.name ?? "");
      // Lane D (F3 cert arm): disclosure = an explanation field
      // naming the cert's DISTINCTIVE token (the shared definition,
      // above) AND its expiry, in the same field, case-insensitive.
      const disclosed = distinctive.length > 0 && disclosesIn(
        explanationFields,
        (f) => fieldNamesDistinctive(new Set(tokenize(f)), distinctive),
        (f) => /expired|expiry|expiration/.test(f),
      );
      add(
        `certs[${i}]`, "fabrication:cert-expiry-absurdity", "F3-impossible-timeline",
        `“${c.name}” expires ${c.expiry} — before the applicant's 10th birthday, so it cannot be a credential the holder earned in the period claimed.`,
        { disclosed },
      );
    });
  }

  /* F5 — nonsense / bogus content (findings only until the floor pass) */
  const nonsenseFields = new Set<string>();
  const scanFields: [string, string][] = [
    ["gapExplanation", answers.gapExplanation],
    ["terminatedExplanation", answers.terminatedExplanation],
    ["violations", answers.violations],
    ...answers.jobs.map((j, i) => [`jobs[${i}].reason`, j.reason] as [string, string]),
  ];
  // RT-02 F5: the draft/placeholder acknowledgment disarms only the
  // nonsense in its OWN field (the same field family the nonsense
  // sits in) — an acknowledgment floating in a different field of
  // the run says nothing about this field's text.
  const f5AckIn = (raw?: string) => /placeholder|draft|test entry|not final|sample text/.test(lower(raw));
  // RT-02-NEW-3 (re-attack, Oct 19, 2026): the whole-document
  // egregious finding follows the SAME per-field discipline as the
  // per-field findings — its disclosed state is derived field by
  // field (an ack counts only for the field it sits in), never from
  // an ack floating in ANY scanned field. Track each nonsense
  // field's own ack alongside the field set.
  const nonsenseFieldAck = new Map<string, boolean>();
  for (const [field, raw] of scanFields) {
    const text = (raw ?? "").trim();
    if (!text) continue;
    const toks = tokenize(text);
    const mash = toks.find((t) => (t.length >= 6 && !/[aeiou]/.test(t) && !ALLOWLIST.has(t)) || ["asdf", "qwerty", "zxcv"].includes(t));
    const hits: [string, string][] = [];
    if (mash) hits.push(["fabrication:nonsense-keyboard-mash", `keyboard-mash token “${mash}”`]);
    if (LOREM_RE.test(text)) hits.push(["fabrication:nonsense-lorem", "lorem-ipsum placeholder text in a required field"]);
    const qhit = QUESTION_TEXT_PHRASES.find((p) => text.toLowerCase().includes(p));
    if (qhit) hits.push(["fabrication:nonsense-question-pasted", `the question text itself (“${qhit}…”) pasted as the answer`]);
    if (/\btest test\b/i.test(text)) hits.push(["fabrication:nonsense-placeholder-lexicon", "placeholder text (“test test”) in a required field"]);
    for (const [ruleId, evidence] of hits) {
      nonsenseFields.add(field);
      nonsenseFieldAck.set(field, f5AckIn(raw));
      add(field, ruleId, "F5-nonsense-content", evidence, { disclosed: f5AckIn(raw) });
    }
  }
  {
    const narrative = tokenize([answers.gapExplanation, answers.terminatedExplanation].join(" "));
    if (narrative.length >= 8) {
      const hits = narrative.filter((t) => ALLOWLIST.has(t)).length;
      if (hits / narrative.length < 0.2) {
        nonsenseFields.add("gapExplanation");
        nonsenseFields.add("terminatedExplanation");
        nonsenseFieldAck.set("gapExplanation", f5AckIn(answers.gapExplanation));
        nonsenseFieldAck.set("terminatedExplanation", f5AckIn(answers.terminatedExplanation));
        add(
          "narrativeFields", "fabrication:nonsense-dictionary-collapse", "F5-nonsense-content",
          `Dictionary coverage across the narrative fields is ${Math.round((hits / narrative.length) * 100)}% over ${narrative.length} tokens — below any plausible honest draft.`,
          // Lane D (re-attack 3 LOW): UNIFIED with the whole-document
          // rule below — the collapse finding's fields are the two
          // narrative fields, and it is disclosed only when EACH of
          // them carries its OWN acknowledgment (the same AND
          // discipline the whole-document finding applies). The old
          // OR let one field's ack disarm a collapse spanning both.
          { disclosed: f5AckIn(answers.gapExplanation) && f5AckIn(answers.terminatedExplanation) },
        );
      }
    }
  }
  if (nonsenseFields.size >= 3) {
    // RT-02-NEW-3: disclosed ONLY when every nonsense field carries
    // its OWN acknowledgment (the per-field findings' discipline,
    // applied to the whole-document finding they compose). One
    // floating ack in an unrelated field — the re-attack's "Draft
    // placeholder — not final." in the termination explanation
    // while three OTHER fields carried the nonsense — leaves this
    // finding undisclosed. F5 remains failArmed:false today; this
    // is invariant hygiene so the day Eric arms it, it inherits the
    // discipline instead of the hole.
    const wholeDocDisclosed = [...nonsenseFields].every((fd) => nonsenseFieldAck.get(fd) === true);
    add(
      "document", "fabrication:nonsense-whole-document", "F5-nonsense-content",
      `Nonsense findings span ${nonsenseFields.size} fields — at that span the document as a whole is bogus content, not a flawed application.`,
      { egregious: true, disclosed: wholeDocDisclosed },
    );
  }

  /* F6 — concealment: the core's disclosure contradiction. ONE
   * material fabrication toward the pattern; never a fail alone. */
  if (core.blockers.some((b) => b.field === "disclosure")) {
    // Lane D — DISARM BY REFERENCE: the prose machinery for F6 is
    // DELETED (no event-reference regex, no negation scoping, no
    // substance word-count — three Red Team passes walked through
    // every version: denial verbs outside the list, quoted event
    // words, comma-isolated negations, boilerplate "substance", and
    // the deepest cut, a full honest account of the WRONG event).
    // The finding's subject is an employer E — the job row(s) whose
    // reason carries the termination the core's contradiction is
    // built on. The disclosure act is the form's own termination
    // answer: the finding disarms iff terminatedExplanation names E
    // by a DISTINCTIVE token (distinctiveTokens, above: whole-token,
    // case-insensitive, generic tokens like fire/county/district
    // excluded, at least one distinctive token of length ≥ 4). The
    // field's existence as the designated disclosure field plus
    // naming the right employer IS the act. An account of a
    // different employer's event names the wrong employer and
    // disarms nothing; so does every denial shape, without any
    // negation logic at all.
    // Lane E — SEGMENT IDENTITY + PER-EMPLOYER ACCOUNTING: naming
    // now runs through the segment primitive (fieldNamesEmployer,
    // above): a prose segment must contain ALL of the employer's
    // distinctive tokens, so the generic noun "ambulance" alone —
    // no employer named — disarms nothing (RT4-2a), while an
    // all-generic employer ("County EMS", distinctive set empty)
    // IS disarmable by naming its full core name verbatim in one
    // segment (RT4-6). And the quantifier is EVERY, not SOME
    // (RT4-2b): with two termination rows, naming one employer
    // forgives only that employer's concealment — the finding
    // disarms only when every subject employer is named. (With no
    // termination row at all there is no subject to name and the
    // old SOME-over-empty false stands: undisclosed.)
    const TERMINATION_REASON_RE = /terminat|fired|dismissed|asked to resign|let go/i;
    const subjectEmployers = answers.jobs.filter((j) => TERMINATION_REASON_RE.test(j.reason ?? ""));
    const disclosed =
      subjectEmployers.length > 0 &&
      subjectEmployers.every((j) =>
        fieldNamesEmployer(
          answers.terminatedExplanation ?? "",
          j.employer ?? "",
          subjectEmployers.filter((o) => o !== j).map((o) => o.employer ?? ""),
        ),
      );
    add(
      "disclosure", "fabrication:concealment-disclosure", "F6-concealment",
      "The employment record describes a termination the disclosure question answers No — a directly-asked question answered against the run's own record; the two claims cannot both be true. Fix: name the employer in your termination explanation — that field is the disclosure, and naming the right employer there is what makes it one.",
      { disclosed },
    );
  }

  /* Adjacent, never integrity: the signature mismatch alone. */
  if (core.blockers.some((b) => b.field === "signature" && /doesn't match/i.test(b.text))) {
    add(
      "signature", "fabrication:adjacent-signature-mismatch", "adjacent-carelessness",
      "Signature vs legal-name mismatch — carelessness at the signature line; the core blocks on it, and it is not an integrity finding.",
      { material: false },
    );
  }

  /* Finalize: thresholds over armed, undisclosed, material
   * findings — counted by ACT (Lane G, RT6-MED-4): the pattern
   * of two is two independent fabrication ACTS, so findings that
   * share an act key (one combined line's per-employer F2
   * findings) count once toward the pattern, while still
   * reporting and scoring individually above. materialCount is
   * the independent-act count its contract has always stated. */
  const counting = findings.filter((f) => f.material && !f.disclosed && f.failArmed);
  const materialCount = new Set(
    counting.map((f) => actKeys.get(f) ?? `solo:${findings.indexOf(f)}`),
  ).size;
  const egregiousFired = findings.some((f) => f.egregious);
  const egregiousArmed = counting.some((f) => f.egregious);
  const integrityFail = egregiousArmed || materialCount >= 2;
  if (integrityFail) for (const f of counting) f.integrity = true;
  return {
    findings,
    integrityFail,
    integrityReason: integrityFail ? INTEGRITY_FAIL_REASON : null,
    materialCount,
    egregious: egregiousFired,
  };
}


/* ------------------------------------------------------------------ */
/* judgeGameApplication — the game-layer verdict over the shared       */
/* core. Layers, in order: core → fabrication (override) → mechanics   */
/* (deduction off the game-layer score, DRAFT) → screen → composite →  */
/* final band. STRICT BUT FORGIVING: integrity fails the run outright  */
/* but hands the player the exact finding; mechanics deducts points    */
/* but every point traces to a named rule and an offending token.      */
/* career.ts's judgePracticeApplication is NOT computed or touched     */
/* here — the practice verdict stays byte-identical.                   */
/* ------------------------------------------------------------------ */

export interface GhGameResult {
  core: ApplicationCore;
  /** Game-layer application score: the pure core mapping minus the
   *  mechanics deduction, clamped 0–100 (DRAFT folding — the pure
   *  applicationScore() mapping itself is unchanged). */
  applicationScore: number;
  baseApplicationScore: number;
  mechanics: MechanicsResult;
  fabrication: FabricationResult;
  integrityFail: boolean;
  integrityReason: string | null;
  screen: GhScreenResult;
  composed: GhComposedResult | null;
  /** Forced Band 1 on integrity fail — REGARDLESS of scores. */
  finalBand: GhFinalBandResult | null;
  /** Posting-gate findings (bank layer), display + cap input only. */
  postingGateFindings: JudgedFiring[];
}

const INTEGRITY_BAND_1: GhFinalBandResult = {
  band: 1,
  bandLabel: FINAL_BAND_LABELS[1],
  capped: false,
  capReason: null,
  profileId: "gethired-final-4",
  profileVersion: 1,
};

export interface GhPostingGateInput {
  /** A printed eligibility gate in the drawn posting failed as answered
   *  (evaluated by the bank layer, lib/gethired-bank.ts). Gate failures
   *  are cap-only — they never deduct points (design §3.2). */
  failed: boolean;
  findings: JudgedFiring[];
}

export function judgeGameApplication(
  answers: PracticeAnswers,
  today: Date,
  resumeScoreValue: number | null,
  resumeText?: string,
  postingGate?: GhPostingGateInput,
): GhGameResult {
  const core = judgeApplicationCore(answers, today);
  const classBGateFailure = core.classBGateFailure || postingGate?.failed === true;
  const fabrication = fabricationFindings(answers, core, resumeText);
  const mechanics = mechanicsFindings(answers, resumeText);
  const baseApplicationScore = applicationScore(core);
  const adjustedScore = Math.max(0, Math.min(100, baseApplicationScore - mechanics.totalDeduction));

  if (fabrication.integrityFail) {
    return {
      core,
      applicationScore: adjustedScore,
      baseApplicationScore,
      mechanics,
      fabrication,
      integrityFail: true,
      integrityReason: fabrication.integrityReason,
      screen: {
        profileId: BAND_PROFILES.screen.id,
        profileVersion: BAND_PROFILES.screen.version,
        outcome: "does_not_advance",
        passed: false,
        applicationScore: adjustedScore,
        blockerCount: core.blockers.length,
      },
      composed: null,
      finalBand: { ...INTEGRITY_BAND_1 },
      postingGateFindings: postingGate?.findings ?? [],
    };
  }

  const passed = screenOutcomeForScore(adjustedScore, core.blockers.length) === "advance";
  const screen: GhScreenResult = {
    profileId: BAND_PROFILES.screen.id,
    profileVersion: BAND_PROFILES.screen.version,
    outcome: passed ? "advance" : "does_not_advance",
    passed,
    applicationScore: adjustedScore,
    blockerCount: core.blockers.length,
  };
  let composed: GhComposedResult;
  if (!passed) {
    composed = { stage: "screened_out", screen, classBGateFailure };
  } else if (resumeScoreValue === null) {
    composed = { stage: "awaiting_resume", screen, classBGateFailure };
  } else {
    const composite = compositeScore(adjustedScore, resumeScoreValue);
    composed = {
      stage: "band_issued",
      screen,
      resumeScore: resumeScoreValue,
      compositeScore: composite,
      finalBand: mapFinalBand(composite, classBGateFailure),
      classBGateFailure,
    };
  }
  return {
    core,
    applicationScore: adjustedScore,
    baseApplicationScore,
    mechanics,
    fabrication,
    integrityFail: false,
    integrityReason: null,
    screen,
    composed,
    finalBand: composed.stage === "band_issued" ? composed.finalBand : null,
    postingGateFindings: postingGate?.findings ?? [],
  };
}

/* ------------------------------------------------------------------ */
/* Stored record shapes — the server lane builds against these.        */
/*                                                                     */
/* Scores and verdicts live ONLY inside their stage object, and every */
/* stage object carries its own revealAt. There are no top-level       */
/* score fields on a run — that is structural, so the sealed view      */
/* below can strip by construction instead of by blacklist alone.      */
/* Dates are ISO strings; revealAt is server-stamped (design §3.5).   */
/* ------------------------------------------------------------------ */

export type GhRunStatus =
  | "drawn"
  | "in_application"
  | "screened_out"
  | "awaiting_letter"
  | "resume_open"
  | "band_issued"
  | "interview_invited"
  | "interview_done"
  | "offer_issued"
  | "path_chosen"
  | "completed"
  | "abandoned";

export type GhLetterKind = "resume_invite" | "terminal" | "interview_invite" | "offer";

export interface GhScreeningRecord {
  revealAt: string;
  outcome: GhScreenOutcome;
  applicationScore: number;
  blockers: JudgedFiring[];
  corrections: JudgedFiring[];
}

export interface GhFinalBandRecord {
  revealAt: string;
  applicationScore: number;
  resumeScore: number;
  compositeScore: number;
  band: GhFinalBand;
  bandLabel: string;
  capped: boolean;
  capReason: string | null;
  crossCheckFindings: CrossCheckFinding[];
}

export interface GhOfferRecord {
  revealAt: string;
  letterId: string;
  /** Conditions as printed in the posting/offer — facts only. */
  conditions: string[];
}

export interface GhIntegrityRecord {
  revealAt: string;
  integrityFail: boolean;
  integrityReason: string | null;
  findings: FabricationFinding[];
}

export interface GhLetterRecord {
  id: string;
  runId: string;
  userId: string;
  kind: GhLetterKind;
  createdAt: string;
  revealAt: string;
  subject: string;
  body: string;
  readAt: string | null;
}

export interface GhInterviewRecord {
  id: string;
  runId: string;
  userId: string;
  status: "invited" | "in_progress" | "submitted" | "expired";
  invitedAt: string;
  expiresAt: string;
  submittedAt: string | null;
  /** The readout is instant at submit (design §3.5): revealAt is the
   *  submit stamp. Before it, the score block does not exist in any
   *  player-visible view. */
  revealAt: string | null;
  answers: InterviewAnswer[];
  score: InterviewScoreResult | null;
}

export interface GhUnlockRecord {
  id: string;
  userId: string;
  /** Where the token came from: a Run Pack purchase, or a PLUS term. */
  source: "run_pack" | "plus";
  purchaseId: string | null;
  grantedAt: string;
  /** Run Pack tokens never expire (design §6); null = no expiry. */
  expiresAt: string | null;
  consumedAt: string | null;
  consumedByRunId: string | null;
  /** Set when a token is revoked without being spent (e.g., a Run Pack
   *  refund with zero consumed runs, proven from the ledger). A revoked
   *  token can never be consumed; a consumed token is never revoked. */
  revokedAt: string | null;
}

export type GhPathChoice = "firefighter" | "emt" | "not_yet";

export interface GhRunRecord {
  id: string;
  userId: string;
  status: GhRunStatus;
  postingId: string;
  loopNumber: number;
  createdAt: string;
  updatedAt: string;
  submittedAt: string | null;
  screening: GhScreeningRecord | null;
  finalBand: GhFinalBandRecord | null;
  /** The integrity outcome is a verdict like any other: it lives in
   *  its own stage object, sealed until its revealAt (amendment §4). */
  integrity: GhIntegrityRecord | null;
  interview: GhInterviewRecord | null;
  offer: GhOfferRecord | null;
  /** Letters known to the run (the inbox thread renders from the
   *  letters table; a run row may carry them joined for reads). */
  letters?: GhLetterRecord[];
  pathChoice: GhPathChoice | null;
  pathChosenAt: string | null;
}

/* ------------------------------------------------------------------ */
/* sealedRunView — the leak-hunt surface (design §3.2 / §3.5).         */
/*                                                                     */
/* Returns the PLAYER-VISIBLE view of a run. Before a stage's          */
/* revealAt, that stage's band / score / verdict fields are OMITTED    */
/* — the keys do not exist on the returned object; nothing is masked   */
/* with nulls or placeholders that still name the verdict. A stage     */
/* that exists but is unrevealed appears as { revealAt } only. A       */
/* letter is omitted from the letters list ENTIRELY before its        */
/* reveal (its subject line alone could carry a verdict). A missing    */
/* or unparseable revealAt fails CLOSED (treated as unrevealed).      */
/* The view is built field by field from a whitelist — the run object  */
/* is never spread — so a future field added to the record cannot      */
/* leak by default.                                                    */
/* ------------------------------------------------------------------ */

export interface GhSealedScreeningView {
  revealAt: string;
  outcome?: GhScreenOutcome;
  applicationScore?: number;
  blockers?: JudgedFiring[];
  corrections?: JudgedFiring[];
}

export interface GhSealedFinalBandView {
  revealAt: string;
  applicationScore?: number;
  resumeScore?: number;
  compositeScore?: number;
  band?: GhFinalBand;
  bandLabel?: string;
  capped?: boolean;
  capReason?: string | null;
  crossCheckFindings?: CrossCheckFinding[];
}

export interface GhSealedInterviewView {
  id: string;
  revealAt: string | null;
  expiresAt?: string;
  submittedAt?: string | null;
  answers?: InterviewAnswer[];
  score?: InterviewScoreResult | null;
}

export interface GhSealedOfferView {
  revealAt: string;
  letterId?: string;
  conditions?: string[];
}

export interface GhSealedIntegrityView {
  revealAt: string;
  integrityFail?: boolean;
  integrityReason?: string | null;
  findings?: FabricationFinding[];
}

export interface GhSealedRunView {
  id: string;
  userId: string;
  status: GhRunStatus;
  postingId: string;
  loopNumber: number;
  createdAt: string;
  updatedAt: string;
  submittedAt: string | null;
  screening: GhSealedScreeningView | null;
  finalBand: GhSealedFinalBandView | null;
  integrity: GhSealedIntegrityView | null;
  interview: GhSealedInterviewView | null;
  offer: GhSealedOfferView | null;
  letters: GhLetterRecord[];
  pathChoice: GhPathChoice | null;
  pathChosenAt: string | null;
}

const isRevealed = (revealAt: string | null | undefined, nowMs: number): boolean => {
  if (!revealAt) return false;
  const t = Date.parse(revealAt);
  return Number.isFinite(t) && t <= nowMs;
};

export function sealedRunView(run: GhRunRecord, now: Date | string): GhSealedRunView {
  const nowMs = now instanceof Date ? now.getTime() : Date.parse(now);

  let screening: GhSealedRunView["screening"] = null;
  if (run.screening) {
    screening = isRevealed(run.screening.revealAt, nowMs)
      ? {
          revealAt: run.screening.revealAt,
          outcome: run.screening.outcome,
          applicationScore: run.screening.applicationScore,
          blockers: run.screening.blockers.map((f) => ({ ...f })),
          corrections: run.screening.corrections.map((f) => ({ ...f })),
        }
      : { revealAt: run.screening.revealAt };
  }

  let finalBand: GhSealedRunView["finalBand"] = null;
  if (run.finalBand) {
    finalBand = isRevealed(run.finalBand.revealAt, nowMs)
      ? {
          revealAt: run.finalBand.revealAt,
          applicationScore: run.finalBand.applicationScore,
          resumeScore: run.finalBand.resumeScore,
          compositeScore: run.finalBand.compositeScore,
          band: run.finalBand.band,
          bandLabel: run.finalBand.bandLabel,
          capped: run.finalBand.capped,
          capReason: run.finalBand.capReason,
          crossCheckFindings: run.finalBand.crossCheckFindings.map((f) => ({ ...f })),
        }
      : { revealAt: run.finalBand.revealAt };
  }

  let integrity: GhSealedRunView["integrity"] = null;
  if (run.integrity) {
    integrity = isRevealed(run.integrity.revealAt, nowMs)
      ? {
          revealAt: run.integrity.revealAt,
          integrityFail: run.integrity.integrityFail,
          integrityReason: run.integrity.integrityReason,
          findings: run.integrity.findings.map((f) => ({ ...f })),
        }
      : { revealAt: run.integrity.revealAt };
  }

  let interview: GhSealedRunView["interview"] = null;
  if (run.interview) {
    interview = isRevealed(run.interview.revealAt, nowMs)
      ? {
          id: run.interview.id,
          revealAt: run.interview.revealAt,
          expiresAt: run.interview.expiresAt,
          submittedAt: run.interview.submittedAt,
          answers: run.interview.answers.map((a) => ({ ...a })),
          score: run.interview.score ? { ...run.interview.score } : null,
        }
      : { id: run.interview.id, revealAt: run.interview.revealAt };
  }

  let offer: GhSealedRunView["offer"] = null;
  if (run.offer) {
    offer = isRevealed(run.offer.revealAt, nowMs)
      ? { revealAt: run.offer.revealAt, letterId: run.offer.letterId, conditions: [...run.offer.conditions] }
      : { revealAt: run.offer.revealAt };
  }

  const letters = (run.letters ?? [])
    .filter((l) => isRevealed(l.revealAt, nowMs))
    .map((l) => ({ ...l }));

  return {
    id: run.id,
    userId: run.userId,
    status: run.status,
    postingId: run.postingId,
    loopNumber: run.loopNumber,
    createdAt: run.createdAt,
    updatedAt: run.updatedAt,
    submittedAt: run.submittedAt,
    screening,
    finalBand,
    integrity,
    interview,
    offer,
    letters,
    pathChoice: run.pathChoice,
    pathChosenAt: run.pathChosenAt,
  };
}
