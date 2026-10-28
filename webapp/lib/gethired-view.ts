/**
 * Get Hired — the view adapter (Wave 2a, 2026-10-19).
 *
 * THE SEAM: lib/gethired.ts's sealedRunView consumes STAGE-OBJECT run
 * records (screening / finalBand / integrity / interview / offer, each
 * carrying its own revealAt). lib/gethired.server.ts stores FLAT
 * records (answersJson / screenJson / appScore / resumeScore /
 * composite / finalBand + letters + interviews as separate rows).
 * This module is the only bridge: it builds the engine's GhRunRecord
 * from a stored flat record + its letters + its interview, assigns
 * every revealAt, and hands the result to sealedRunView. NO route ever
 * returns a raw stored record to a player — every player-facing read
 * goes through sealedRunViewForStored() below.
 *
 * REVEAL MAPPING (the adapter's contract):
 *  · screening.revealAt  = Letter 1's revealAt (the stored run's
 *    letter1RevealAt, falling back to the Letter 1 row's revealAt).
 *    The integrity stage shares Letter 1's revealAt — an integrity
 *    verdict is a screening-stage verdict and seals with it.
 *  · finalBand.revealAt  = the resume reveal stamped at resume submit
 *    (the stored run's resumeRevealAt). The resume round's reveal IS
 *    the band page, so routes stamp it "now" at band issue.
 *  · interview.revealAt  = the interview record's own submitted stamp
 *    (the readout is instant at submit, design §3.5); before submit
 *    there is no score block to reveal.
 *  · offer.revealAt      = its stage letter's revealAt (no offer stage
 *    exists in Wave 2a — the adapter carries none).
 *  · letters             = the run's letters, re-shaped to the engine
 *    letter record with EMPTY subject/body: bodies are rendered by the
 *    inbox route from the sealed record, never stored, and
 *    sealedRunView already omits unrevealed letters entirely.
 *
 * THE 3RD-VISIT RULE (design §3.5): a letter also reveals on the
 * player's 3rd subsequent visit to the run room. Callers pass the
 * run's visit count; when it reaches 3, Letter 1's effective revealAt
 * is clamped to the letter's createdAt (already past) so the sealed
 * view opens. The stored revealAt is never rewritten for this — the
 * clamp is a read-time rule, applied here and in the resume guard.
 *
 * STORED screenJson SHAPES (both written by this wave's routes):
 *  · after application submit: the full GhGameResult of the screen.
 *  · after resume submit: { __ghEnvelope: 2, screen: GhGameResult,
 *    bandRound: { result: GhGameResult, resumeScoreValue,
 *    crossCheckFindings, review } } — the band round's own result is
 *    kept whole so the band's cap reason and findings survive; the
 *    flat columns (appScore/resumeScore/composite/finalBand) mirror
 *    its headline numbers for the export seam.
 *
 * ANSWERS ENVELOPE: answersJson stores { practice, meta }
 * — practice is the PracticeAnswers, meta the run-room
 * bookkeeping (the visits counter lives here: it is the smallest
 * honest carrier the updateRun patch surface can write — answersJson
 * is patchable, and the counter is run-room state, not a verdict).
 */
import {
  FINAL_BAND_LABELS,
  sealedRunView,
  type GhGameResult,
  type GhLetterKind as EngineLetterKind,
  type GhLetterRecord as EngineLetterRecord,
  type GhRunRecord as EngineRunRecord,
  type GhSealedRunView,
  type InterviewScoreResult,
} from "./gethired";
import type {
  GhInterviewRecord as StoredInterviewRecord,
  GhLetterRecord as StoredLetterRecord,
  GhRunRecord as StoredRunRecord,
} from "./gethired.server";
import type { PracticeAnswers } from "./career";

/* ------------------------------------------------------------------ */
/* Answers envelope                                                    */
/* ------------------------------------------------------------------ */

export interface GhAnswersEnvelope {
  practice: PracticeAnswers | null;
  meta: { visits: number };
}

export function readAnswersEnvelope(raw: unknown): GhAnswersEnvelope {
  if (typeof raw === "object" && raw !== null) {
    const r = raw as Record<string, unknown>;
    const practice =
      typeof r.practice === "object" && r.practice !== null
        ? (r.practice as PracticeAnswers)
        : null;
    const metaRaw = (typeof r.meta === "object" && r.meta !== null ? r.meta : {}) as Record<string, unknown>;
    const visits = typeof metaRaw.visits === "number" && metaRaw.visits > 0 ? Math.floor(metaRaw.visits) : 0;
    return { practice, meta: { visits } };
  }
  return { practice: null, meta: { visits: 0 } };
}

/* ------------------------------------------------------------------ */
/* Stored screenJson shapes                                            */
/* ------------------------------------------------------------------ */

/** How the round's in-game E5(b) review was paid for (coordinator
 *  wiring, wave 2c): the first in-game review is free (E-2); PLUS
 *  includes one per term month; an ai_review token pays for the
 *  next; "none" = no review ran this round (the band still issued). */
export type GhReviewBasis = "free_first" | "plus" | "token" | "none";

export interface GhBandRound {
  result: GhGameResult;
  resumeScoreValue: number;
  crossCheckFindings: { field: string; text: string }[];
  /** E5(b) in-game review outcome (color commentary only — stored
   *  AFTER the band was computed; never a band input). */
  review: { provider: string; findings: unknown[]; dropped: number } | null;
  /** The ledger story for the review above — provable from the
   *  stored result alone. Absent on pre-wiring rounds ⇒ "none". */
  reviewBasis?: GhReviewBasis;
}

export function readScreenResult(raw: unknown): GhGameResult | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (r.__ghEnvelope === 2) {
    return typeof r.screen === "object" && r.screen !== null ? (r.screen as GhGameResult) : null;
  }
  // Bare GhGameResult (written at application submit).
  return typeof r.screen === "object" && r.screen !== null && typeof r.core === "object"
    ? (raw as GhGameResult)
    : null;
}

export function readBandRound(raw: unknown): GhBandRound | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (r.__ghEnvelope !== 2) return null;
  const b = r.bandRound as Record<string, unknown> | undefined;
  if (!b || typeof b.result !== "object" || b.result === null) return null;
  return {
    result: b.result as GhGameResult,
    resumeScoreValue: typeof b.resumeScoreValue === "number" ? b.resumeScoreValue : 0,
    crossCheckFindings: Array.isArray(b.crossCheckFindings)
      ? (b.crossCheckFindings as { field: string; text: string }[])
      : [],
    review:
      typeof b.review === "object" && b.review !== null
        ? (b.review as GhBandRound["review"])
        : null,
    reviewBasis:
      b.reviewBasis === "free_first" || b.reviewBasis === "plus" || b.reviewBasis === "token"
        ? b.reviewBasis
        : "none",
  };
}

export function wrapBandRound(screen: GhGameResult, bandRound: GhBandRound): unknown {
  return { __ghEnvelope: 2, screen, bandRound };
}

/* ------------------------------------------------------------------ */
/* Letter-kind mapping                                                 */
/* ------------------------------------------------------------------ */

/**
 * Player-facing Letter 1 kinds. The storage dialect (migration 0018's
 * kind set) has no "not_selected": a terminal screening letter is
 * stored as kind "terminal" and presented as "not_selected" — the
 * design's name for the same letter (§3.5: Letter 1 is the resume
 * invitation OR the terminal decision).
 */
export type GhPlayerLetterKind =
  | "resume_invite"
  | "not_selected"
  | "integrity"
  | "interview_invite"
  | "offer"
  | "terminal";

export function playerLetterKind(stored: StoredLetterRecord["kind"]): GhPlayerLetterKind {
  return stored === "terminal" ? "not_selected" : stored;
}

/** Letter 1 = the earliest letter on a run (the screening verdict). */
export function letter1Of(letters: StoredLetterRecord[]): StoredLetterRecord | null {
  const sorted = [...letters].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return sorted[0] ?? null;
}

/** Has Letter 1 revealed — by its stamped time OR the 3rd-visit rule? */
export function isLetter1Revealed(run: StoredRunRecord, letters: StoredLetterRecord[], now: Date): boolean {
  if (run.status !== "awaiting_letter" && run.consumedAt && run.status !== "in_application" && run.status !== "drawn") {
    // Past the wait (resume round onward) the letter has, by
    // construction, already been shown.
    if (run.status === "band_issued" || run.status === "interview_invited" || run.status === "interview_done" || run.status === "offer_issued" || run.status === "path_chosen" || run.status === "completed" || run.status === "resume_open") {
      return true;
    }
  }
  const revealAt = run.letter1RevealAt ?? letter1Of(letters)?.revealAt ?? null;
  if (revealAt && Date.parse(revealAt) <= now.getTime()) return true;
  const visits = readAnswersEnvelope(run.answersJson).meta.visits;
  return Boolean(run.consumedAt) && visits >= 3;
}

/* ------------------------------------------------------------------ */
/* The adapter                                                         */
/* ------------------------------------------------------------------ */

export function engineRunFromStored(
  run: StoredRunRecord,
  letters: StoredLetterRecord[],
  interview: StoredInterviewRecord | null,
): EngineRunRecord {
  const screen = readScreenResult(run.screenJson);
  const bandRound = readBandRound(run.screenJson);
  const l1 = letter1Of(letters);
  const visits = readAnswersEnvelope(run.answersJson).meta.visits;

  let letter1RevealAt: string | null = run.letter1RevealAt ?? l1?.revealAt ?? null;
  if (letter1RevealAt && run.consumedAt && visits >= 3 && l1) {
    // 3rd-visit rule: clamp the effective reveal to the letter's own
    // creation stamp (already past) — read-time only, never stored.
    letter1RevealAt = l1.createdAt;
  }

  const screening =
    screen && letter1RevealAt
      ? {
          revealAt: letter1RevealAt,
          outcome: screen.screen.outcome,
          applicationScore: screen.applicationScore,
          blockers: screen.core.blockers,
          corrections: screen.core.corrections,
        }
      : null;

  // RT-06: an integrity verdict can be produced at EITHER stage. At
  // submit it lives on the screen result and seals with Letter 1.
  // At the resume round it lives on the BAND ROUND's result (the
  // screen passed cleanly) and its reveal is the resume round's own
  // reveal — the band surface. Read whichever stage actually failed;
  // never both (the band result is only stored once).
  const bandIntegrity = bandRound?.result.integrityFail ? bandRound.result : null;
  const integrity = bandIntegrity
    ? {
        revealAt: run.resumeRevealAt ?? letter1RevealAt ?? run.updatedAt,
        integrityFail: bandIntegrity.integrityFail,
        integrityReason: bandIntegrity.integrityReason,
        findings: bandIntegrity.fabrication.findings,
      }
    : screen && letter1RevealAt
      ? {
          revealAt: letter1RevealAt,
          integrityFail: screen.integrityFail,
          integrityReason: screen.integrityReason,
          findings: screen.fabrication.findings,
        }
      : null;

  let finalBand: EngineRunRecord["finalBand"] = null;
  if (run.finalBand !== undefined && run.finalBand !== null && run.resumeRevealAt) {
    const bandResult = bandRound?.result.finalBand ?? null;
    const composed = bandRound?.result.composed;
    const compositeScore =
      run.composite ??
      (composed && composed.stage === "band_issued" ? composed.compositeScore : 0);
    finalBand = {
      revealAt: run.resumeRevealAt,
      applicationScore: run.appScore ?? bandRound?.result.applicationScore ?? 0,
      resumeScore: run.resumeScore ?? bandRound?.resumeScoreValue ?? 0,
      compositeScore,
      band: run.finalBand,
      bandLabel: FINAL_BAND_LABELS[run.finalBand],
      capped: run.capped === true,
      capReason: bandResult?.capReason ?? null,
      crossCheckFindings: bandRound?.crossCheckFindings ?? [],
    };
  }

  let engineInterview: EngineRunRecord["interview"] = null;
  if (interview) {
    const answers = Array.isArray(interview.answersJson) ? interview.answersJson : [];
    // RT-05: a session closed not-taken (its questionsJson carries
    // the close) reads in history as exactly that — an interview
    // that expired unsubmitted: no score, no submitted stamp, its
    // reveal is its own expiry so the close is visible, never a
    // phantom "submitted" built from leftover draft answers.
    const sessionRaw =
      typeof interview.questionsJson === "object" && interview.questionsJson !== null
        ? (interview.questionsJson as Record<string, unknown>)
        : null;
    const notTaken = sessionRaw?.status === "not_taken" && !interview.resultJson;
    const sessionExpiresAt =
      typeof sessionRaw?.expiresAt === "string"
        ? sessionRaw.expiresAt
        : new Date(Date.parse(interview.createdAt) + 14 * 24 * 3600 * 1000).toISOString();
    const submitted = !notTaken && (Boolean(interview.resultJson) || answers.length > 0);
    engineInterview = {
      id: interview.id,
      runId: interview.runId,
      userId: interview.userId,
      status: notTaken ? "expired" : submitted ? "submitted" : "invited",
      invitedAt: interview.createdAt,
      expiresAt: sessionExpiresAt,
      submittedAt: submitted ? interview.createdAt : null,
      revealAt: notTaken ? sessionExpiresAt : submitted ? interview.createdAt : null,
      answers,
      score: interview.resultJson ?? null,
    } as unknown as EngineRunRecord["interview"];
  }

  const engineLetters: EngineLetterRecord[] = letters.map((l) => ({
    id: l.id,
    runId: l.runId,
    userId: l.userId,
    // The engine's kind union predates the integrity kind; the stored
    // kind rides through verbatim (sealedRunView only filters by
    // reveal time — it never switches on kind).
    kind: l.kind as unknown as EngineLetterKind,
    createdAt: l.createdAt,
    revealAt: l.revealAt,
    subject: "",
    body: "",
    readAt: l.readAt ?? null,
  }));

  return {
    id: run.id,
    userId: run.userId,
    status: run.status,
    postingId: run.postingId,
    loopNumber: run.loop,
    createdAt: run.createdAt,
    updatedAt: run.updatedAt,
    submittedAt: run.consumedAt ?? null,
    screening,
    finalBand,
    integrity,
    interview: engineInterview,
    offer: null,
    letters: engineLetters,
    pathChoice: run.pathChoice ?? null,
    pathChosenAt: null,
  };
}

/** The ONLY player-facing run read: stored record → sealed view. */
export function sealedRunViewForStored(
  run: StoredRunRecord,
  letters: StoredLetterRecord[],
  interview: StoredInterviewRecord | null,
  now: Date = new Date(),
): GhSealedRunView {
  return sealedRunView(engineRunFromStored(run, letters, interview), now);
}

/* ------------------------------------------------------------------ */
/* The restart derivation (Base Draft Addendum 2 — loop restart with */
/* tracked progress; Eric's brief: "Genuine feedback. Real support    */
/* and help"). The rounds are KEPT: a terminal loop's record feeds a  */
/* trend, and its weakest scored dimension names the help door.       */
/* ------------------------------------------------------------------ */

export type GhDimension = "application" | "mechanics" | "resume" | "interview";

export interface WeakestDimension {
  dimension: GhDimension;
  label: string;
  /** 0–100 strength in that dimension (higher = stronger). */
  strength: number;
  helpHref: string;
  helpLabel: string;
  blurb: string;
}

const DIMENSION_HELP: Record<GhDimension, { label: string; helpHref: string; helpLabel: string; blurb: string }> = {
  application: {
    label: "Application — completeness, consistency, eligibility",
    helpHref: "/profile/practice-application",
    helpLabel: "The Practice Application — work the rubric field by field",
    blurb: "The application itself carried the heaviest defect load this loop: blanks, contradictions, eligibility facts, or disclosures the rubric fired on. The practice application is the same form with instant corrections — drill it there, where a mistake costs nothing.",
  },
  mechanics: {
    label: "Mechanics — spelling, grammar, layout",
    helpHref: "/profession/success/hiring-road/application",
    helpLabel: "The Application room — proofreading and the Proofread Pass",
    blurb: "The content was stronger than its surface: mechanics deductions (spelling, grammar, layout) did the damage. The Proofread Pass exists for exactly this — run it before every submit until the habit is automatic.",
  },
  resume: {
    label: "Resume — the six-item rubric",
    helpHref: "/profile/resume",
    helpLabel: "The Resume Builder — rebuild against the rubric",
    blurb: "The resume round was the weak leg: credentials as evidence, department language, quantified experience. The Resume Builder works the same six rubric items the game grades — fix it there, then let the next loop test it.",
  },
  interview: {
    label: "Interview — STAR completeness and anchors",
    helpHref: "/profession/success/interviews",
    helpLabel: "The Interviews room — the open practice pool",
    blurb: "The panel was the weak leg: STAR boxes left thin or anchors unchosen. The Interviews room's open practice set teaches the same structure the scored panel grades — drill it unscored, then come back.",
  },
};

/**
 * The mechanics scale's documented maximum loss (Foundation schedule
 * as built in lib/gethired.ts: the combined spelling+grammar+layout
 * cap is 18, and the built background flag costs at most 9) — the
 * denominator that makes a mechanics deduction comparable to the
 * other dimensions' 0–100 losses.
 */
export const MECHANICS_MAX_LOSS = 27;

/**
 * The weakest scored dimension of a finished run, derived
 * deterministically from its stored results. Each dimension is
 * scored as a 0–100 STRENGTH; the weakest is the largest loss.
 * Dimensions the run never reached (no resume round, no interview)
 * are not candidates — a dimension can't be weakest if it was never
 * scored. Ties break in the order application → mechanics → resume →
 * interview (the earliest stage in the process wins the tie, because
 * its help is upstream of the others). Returns null when nothing was
 * scored at all.
 */
export function weakestDimension(input: {
  screen: GhGameResult | null;
  bandRound: GhBandRound | null;
  interviewScore: InterviewScoreResult | null;
}): WeakestDimension | null {
  const candidates: { dimension: GhDimension; strength: number }[] = [];
  if (input.screen) {
    candidates.push({ dimension: "application", strength: input.screen.baseApplicationScore });
    const mechLoss = Math.min(MECHANICS_MAX_LOSS, Math.max(0, input.screen.mechanics.totalDeduction));
    candidates.push({
      dimension: "mechanics",
      strength: Math.round(100 - (mechLoss / MECHANICS_MAX_LOSS) * 100),
    });
  }
  if (input.bandRound) {
    candidates.push({ dimension: "resume", strength: input.bandRound.resumeScoreValue });
  }
  if (input.interviewScore) {
    candidates.push({ dimension: "interview", strength: input.interviewScore.totalScore });
  }
  if (candidates.length === 0) return null;
  let weakest = candidates[0];
  for (const c of candidates.slice(1)) {
    if (c.strength < weakest.strength) weakest = c;
  }
  const help = DIMENSION_HELP[weakest.dimension];
  return { dimension: weakest.dimension, strength: weakest.strength, ...help };
}

export type GhRestartReason = "screen_out" | "integrity" | "band" | "interview";

export interface GhRestartInfo {
  reason: GhRestartReason;
  weakest: WeakestDimension | null;
}

/**
 * Is this run a TERMINAL loop for restart purposes — and if so, what
 * does it route to? Terminal (per the addendum): a band issued
 * without an offer (Bands 1–3), a screen-out, an integrity fail, or
 * an interview Hold / Not Selected. Everything here is derived from
 * the SEALED VIEW, so an unrevealed verdict can never produce a
 * restart block — the block exists only once the player can already
 * see the outcome it reacts to. Band 4 with no interview outcome yet
 * is NOT terminal (its door is the interview); Band 4 + Advance is
 * the offer path, not a restart.
 */
export function restartInfoForView(
  view: GhSealedRunView,
  stored: { screen: GhGameResult | null; bandRound: GhBandRound | null },
): GhRestartInfo | null {
  const interviewScore = view.interview?.score ?? null;
  let reason: GhRestartReason | null = null;
  if (view.integrity?.integrityFail === true) reason = "integrity";
  else if (view.screening?.outcome === "does_not_advance") reason = "screen_out";
  else if (view.finalBand?.band !== undefined && view.finalBand.band < 4) reason = "band";
  else if (
    view.finalBand?.band === 4 &&
    interviewScore &&
    interviewScore.outcome !== "advance"
  ) {
    reason = "interview";
  }
  if (!reason) return null;
  return {
    reason,
    weakest: weakestDimension({
      screen: stored.screen,
      bandRound: stored.bandRound,
      interviewScore,
    }),
  };
}

/* ------------------------------------------------------------------ */
/* Letter schedule helpers (server-stamped; the client clock sets      */
/* nothing — design §3.5).                                             */
/* ------------------------------------------------------------------ */

const LA_TZ = "America/Los_Angeles";

/** Next local day at 08:00 in America/Los_Angeles, as an ISO instant.
 *  TZ SIMPLIFICATION (recorded, v1): the design says "08:00 local";
 *  v1 fixes the zone to America/Los_Angeles (the Desk's home zone)
 *  rather than the player's zone — the printed DATE is what the
 *  player plans around, and the date is computed in the same zone. */
export function nextLetterRevealISO(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: LA_TZ,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? "0");
  const y = get("year");
  const m = get("month");
  const d = get("day");
  // Target wall time: (y, m, d+1) 08:00 in LA. Convert by guessing UTC
  // then correcting with LA's offset at the guess (one iteration is
  // exact outside the DST switch hours; 08:00 never sits inside one).
  let guess = Date.UTC(y, m - 1, d + 1, 8, 0, 0);
  for (let i = 0; i < 2; i++) {
    const laParts = new Intl.DateTimeFormat("en-US", {
      timeZone: LA_TZ,
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      hour12: false,
    }).formatToParts(new Date(guess));
    const g = (t: string) => Number(laParts.find((p) => p.type === t)?.value ?? "0");
    const wallAsUTC = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour") % 24, g("minute"));
    const targetAsUTC = Date.UTC(y, m - 1, d + 1, 8, 0, 0);
    const diff = targetAsUTC - wallAsUTC;
    if (diff === 0) break;
    guess += diff;
  }
  return new Date(guess).toISOString();
}

/** "Tue Oct 20" — the DATE a surface prints for a reveal instant. */
export function letterDateLabel(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: LA_TZ,
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(d);
}
