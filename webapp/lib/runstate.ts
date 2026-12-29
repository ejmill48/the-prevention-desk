import type { CertSlug, ExamRunState } from "./types";
import { isExamId } from "./exam-sets";

/**
 * Pure helpers for in-progress paid-run persistence (RR-L15-02).
 * Import-free apart from types so the client (QuizEngine's device
 * mirror), the API route (PUT validation), and the audit script all
 * share ONE shape discipline: anything that reaches storage has passed
 * sanitizeRunState, and anything read back is sanitized before use.
 * A malformed or hand-edited payload degrades to a clean state — it
 * never throws and never invents answers.
 */

export const RUN_STATE_MODES = ["system", "sim"] as const;

/** The Timed Run's time limit — the single source the sim page renders
 *  with and the server anchors deadlines against (TDOC-2). */
export const SIM_TIME_LIMIT_SEC = 2 * 60 * 60;
/** Save-time clamp slack: a first save may legitimately land moments
 *  after the run (and its client-minted deadline) started. */
export const SIM_DEADLINE_SLACK_SEC = 120;
/** Grade-time grace past the deadline: the auto-submit fires AT the
 *  deadline; its POST (and a finish-line manual submit) needs a
 *  network window before the anchored grading engages. */
export const SIM_GRADE_GRACE_SEC = 120;

/** Device-mirror key — the house pattern for device state
 *  (pd_diag_<cert>, pd_missdeck_v1), namespaced per cert + mode. */
export function runMirrorKey(cert: string, mode: string, exam?: string): string {
  // The four-way split (Nov 7, 2026): a system exam's mirror gains
  // the exam segment, so the four exams of a track hold four
  // independent in-progress runs on the device. Callers without an
  // exam (sim, samples, pre-split readers) get the standing key.
  return exam ? `pd_webrun_${cert}_${mode}_${exam}` : `pd_webrun_${cert}_${mode}`;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function finiteNumber(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

function cleanIndexRecord(v: unknown, cap: number): Record<string, number> {
  if (!isRecord(v)) return {};
  const out: Record<string, number> = {};
  for (const [k, val] of Object.entries(v)) {
    const n = finiteNumber(val);
    if (n !== null) out[k] = Math.trunc(n);
    if (Object.keys(out).length >= cap) break;
  }
  return out;
}

function cleanSetRecord(v: unknown, cap: number): Record<string, number[]> {
  if (!isRecord(v)) return {};
  const out: Record<string, number[]> = {};
  for (const [k, val] of Object.entries(v)) {
    if (!Array.isArray(val)) continue;
    const nums = val
      .map((x) => finiteNumber(x))
      .filter((x): x is number => x !== null)
      .map((x) => Math.trunc(x))
      .slice(0, 12);
    out[k] = nums;
    if (Object.keys(out).length >= cap) break;
  }
  return out;
}

function cleanBoolRecord(v: unknown, cap: number): Record<string, boolean> {
  if (!isRecord(v)) return {};
  const out: Record<string, boolean> = {};
  for (const [k, val] of Object.entries(v)) {
    if (val === true) out[k] = true;
    if (Object.keys(out).length >= cap) break;
  }
  return out;
}

function cleanDwellRecord(v: unknown, cap: number): Record<string, number> {
  if (!isRecord(v)) return {};
  const out: Record<string, number> = {};
  for (const [k, val] of Object.entries(v)) {
    const n = finiteNumber(val);
    if (n !== null && n >= 0) out[k] = n;
    if (Object.keys(out).length >= cap) break;
  }
  return out;
}

function cleanIso(v: unknown, fallback: string): string {
  if (typeof v !== "string") return fallback;
  const t = Date.parse(v);
  return Number.isNaN(t) ? fallback : new Date(t).toISOString();
}

/** Coerce an unknown payload into a valid ExamRunState for (cert, mode),
 *  or null when the payload cannot name its run at all (missing/invalid
 *  seed — without the seed there is no run to resume). Field-level junk
 *  is dropped, never fatal: the student's real answers survive a
 *  corrupted sibling field. Caps sit above the largest bank (150) with
 *  headroom; nothing legitimate reaches them. */
export function sanitizeRunState(
  input: unknown,
  cert: CertSlug,
  mode: "system" | "sim",
): ExamRunState | null {
  if (!isRecord(input)) return null;
  const seedRaw = finiteNumber(input.seed);
  if (seedRaw === null) return null;
  const now = new Date().toISOString();
  const seconds = finiteNumber(input.secondsLeft);
  const indexRaw = finiteNumber(input.index);
  const deadlineRaw =
    typeof input.deadlineAt === "string" ? Date.parse(input.deadlineAt) : NaN;
  return {
    cert,
    mode,
    exam:
      mode === "system" && typeof input.exam === "string" && isExamId(input.exam)
        ? input.exam
        : undefined,
    seed: Math.trunc(seedRaw),
    answers: cleanIndexRecord(input.answers, 400),
    multiAnswers: cleanSetRecord(input.multiAnswers, 400),
    orderAnswers: cleanSetRecord(input.orderAnswers, 400),
    orderTouched: cleanBoolRecord(input.orderTouched, 400),
    index: indexRaw === null ? 0 : Math.max(0, Math.trunc(indexRaw)),
    dwell: cleanDwellRecord(input.dwell, 400),
    secondsLeft: seconds === null ? null : Math.max(0, Math.floor(seconds)),
    deadlineAt: Number.isNaN(deadlineRaw) ? null : new Date(deadlineRaw).toISOString(),
    writer:
      typeof input.writer === "string" && input.writer.length > 0
        ? input.writer.slice(0, 40)
        : null,
    startedAt: cleanIso(input.startedAt, now),
    updatedAt: cleanIso(input.updatedAt, now),
    // Inc394: the device mirror may carry the raw server-issued run
    // token (shape-checked only — the server verifies it against the
    // stored hash on every save/grade). The bound-claims record
    // (runIdentity) is server-written only: a client-presented copy
    // is dropped here, never trusted into storage.
    runToken:
      typeof input.runToken === "string" &&
      /^[A-Za-z0-9_-]{32,128}$/.test(input.runToken)
        ? input.runToken
        : null,
    runIdentityIssued: input.runIdentityIssued === true ? true : undefined,
    runIdentity: null,
  };
}

/** The Sim's hard deadline (epoch ms) for a saved state: the stored
 *  deadlineAt when the save carries one, else derived from the run's
 *  start + the run's time limit (the derivation that keeps pre-ruling
 *  saves honest under the new model). Null when neither is knowable. */
export function deadlineOf(state: ExamRunState, timeLimitSec: number | null): number | null {
  if (state.deadlineAt) {
    const t = Date.parse(state.deadlineAt);
    if (!Number.isNaN(t)) return t;
  }
  if (timeLimitSec !== null && timeLimitSec > 0) {
    const start = Date.parse(state.startedAt);
    if (!Number.isNaN(start)) return start + timeLimitSec * 1000;
  }
  return null;
}

/** How much Sim clock is REALLY left at `nowMs`, under the hard-deadline
 *  model: the deadline decides — time away counts. Falls back to the
 *  stored secondsLeft when no deadline can be established (an untimed
 *  state, or a save too malformed to date). Never negative. */
export function simRemainingSeconds(
  state: ExamRunState,
  timeLimitSec: number | null,
  nowMs: number,
): number | null {
  const deadline = deadlineOf(state, timeLimitSec);
  if (deadline === null) return state.secondsLeft;
  return Math.max(0, Math.floor((deadline - nowMs) / 1000));
}

/** TDOC-2 — the SERVER ANCHOR for a Sim deadline, computed at save
 *  time from the three claims on the moment the run must end:
 *    · the deadline already stored for this run (a previous save's
 *      anchor — a later save can never push it out);
 *    · the deadline the saving client minted (or the one derived
 *      from its startedAt + the limit);
 *    · the server's own bound: now + the limit + save slack (a first
 *      save starts the server's clock on the run — no client can mint
 *      a deadline beyond what a run starting now would get).
 *  The earliest claim wins. For an honest client every claim agrees
 *  to the second, so the clamp is invisible; a manipulated or skewed
 *  client clock can only ever shorten its own run, never extend it. */
export function clampSimDeadline(
  existing: ExamRunState | null,
  incoming: ExamRunState,
  nowMs: number,
): string | null {
  const claims: number[] = [nowMs + (SIM_TIME_LIMIT_SEC + SIM_DEADLINE_SLACK_SEC) * 1000];
  const prior = existing ? deadlineOf(existing, SIM_TIME_LIMIT_SEC) : null;
  if (prior !== null) claims.push(prior);
  const claimed = deadlineOf(incoming, SIM_TIME_LIMIT_SEC);
  if (claimed !== null) claims.push(claimed);
  return new Date(Math.min(...claims)).toISOString();
}

/** The saved state's answers as grade inputs (TDOC-2 grade anchoring):
 *  when a Sim grade arrives after its deadline + grace, the run is
 *  graded on what its autosave held — the run "as it stands" — never
 *  on answers the POST adds late. Mirrors the engine's inputFor
 *  semantics exactly: an untouched order item submits an empty
 *  sequence; unanswered questions are simply absent. Sorted by
 *  question id so the conversion is deterministic. */
export function answerInputsFromState(
  state: ExamRunState,
): { questionId: string; chosen?: number | null; selected?: number[]; order?: number[] }[] {
  const out: {
    questionId: string;
    chosen?: number | null;
    selected?: number[];
    order?: number[];
  }[] = [];
  for (const [qid, chosen] of Object.entries(state.answers)) {
    out.push({ questionId: qid, chosen });
  }
  for (const [qid, selected] of Object.entries(state.multiAnswers)) {
    out.push({ questionId: qid, selected: [...selected] });
  }
  const orderIds = new Set([
    ...Object.keys(state.orderAnswers),
    ...Object.keys(state.orderTouched),
  ]);
  for (const qid of orderIds) {
    out.push({
      questionId: qid,
      order: state.orderTouched[qid] ? (state.orderAnswers[qid] ?? []) : [],
    });
  }
  out.sort((a, b) => (a.questionId < b.questionId ? -1 : a.questionId > b.questionId ? 1 : 0));
  return out;
}

/** How many questions the student has actually answered, in the
 *  engine's engagement semantics: a single counts when picked, a multi
 *  when its set is non-empty, an order item only once re-placed. */
export function answeredCountOf(state: ExamRunState): number {
  let n = Object.keys(state.answers).length;
  for (const v of Object.values(state.multiAnswers)) if (v.length > 0) n += 1;
  for (const k of Object.keys(state.orderTouched)) {
    if (state.orderTouched[k]) n += 1;
  }
  return n;
}

/** A saved state is worth a resume prompt only when the student has
 *  done something in it — an opened-but-untouched run restarts fresh
 *  without ceremony. */
export function hasProgress(state: ExamRunState): boolean {
  return answeredCountOf(state) > 0 || state.index > 0;
}

/** Newest-wins across the device mirror and the server copy: the most
 *  recently saved state is the student's latest work, wherever it was
 *  saved. Ties go to the server copy (the shared record). */
export function chooseNewest(
  a: ExamRunState | null,
  b: ExamRunState | null,
): ExamRunState | null {
  if (!a) return b;
  if (!b) return a;
  return Date.parse(b.updatedAt) >= Date.parse(a.updatedAt) ? b : a;
}
