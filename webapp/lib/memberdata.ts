import { LIBRARY_KEYS } from "./library";
import type { AttemptRecord, BaselineUnitSlug, CertSlug, ExamEdition, ExamEditions, MemberBaselines, MemberDateEntry } from "./types";

/**
 * Member-library data discipline (rank 8: VDOC-1 / VDOC-2 / MDOC-8).
 * Pure shape + honesty rules shared by the /api/member routes, the
 * grade route, and the profile/library UI — the same pattern as
 * lib/runstate.ts: the wire is never trusted, junk is dropped field
 * by field, and a figure that can't be sourced is never manufactured.
 */

/* VDOC-1 — practice time ------------------------------------------------ */

/** Per-question dwell cap: the engine measures seconds a question was
 *  on screen; a question left open through a shift break would
 *  otherwise book hours nobody studied. One hour per question is the
 *  honest ceiling — anything past it is idle time, not practice. */
export const DWELL_CAP_PER_QUESTION_SEC = 3600;
/** Whole-run cap (8 h): a single graded run cannot book more. */
export const DWELL_CAP_PER_RUN_SEC = 8 * 3600;

/**
 * The run's measured practice time from the engine's dwell map
 * (questionId → seconds on screen). Only entries for questions the
 * run actually graded count — the caller passes the graded id set,
 * so a payload can't inflate the figure with invented ids. Returns
 * null when no usable dwell arrived: the attempt then carries NO
 * duration, and the profile's practice-time figure simply excludes
 * it (never zero-filled, never estimated).
 */
export function durationFromDwell(
  dwell: unknown,
  gradedQuestionIds: ReadonlySet<string>,
): number | null {
  if (!dwell || typeof dwell !== "object" || Array.isArray(dwell)) return null;
  let total = 0;
  let counted = 0;
  for (const [qid, raw] of Object.entries(dwell as Record<string, unknown>)) {
    if (!gradedQuestionIds.has(qid)) continue;
    if (typeof raw !== "number" || !Number.isFinite(raw) || raw <= 0) continue;
    total += Math.min(raw, DWELL_CAP_PER_QUESTION_SEC);
    counted++;
  }
  if (counted === 0) return null;
  return Math.min(Math.round(total), DWELL_CAP_PER_RUN_SEC);
}

export interface PracticeTimeSummary {
  totalSeconds: number;
  timedRuns: number;
}

/** Sum ONLY the attempts that carry a real measurement. */
export function practiceTimeSummary(attempts: AttemptRecord[]): PracticeTimeSummary {
  let totalSeconds = 0;
  let timedRuns = 0;
  for (const a of attempts) {
    if (typeof a.durationSeconds === "number" && a.durationSeconds > 0) {
      totalSeconds += a.durationSeconds;
      timedRuns++;
    }
  }
  return { totalSeconds, timedRuns };
}

/** "2 h 14 min" / "47 min" / "35 sec" — plain, no false precision. */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return m > 0 ? `${h} h ${m} min` : `${h} h`;
  if (m > 0) return `${m} min`;
  return `${s} sec`;
}

/* VDOC-2 — favorites ---------------------------------------------------- */

/** A favorite key is valid only if it names a real catalog item. */
export function sanitizeFavoriteKey(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const key = raw.trim();
  return LIBRARY_KEYS.has(key) ? key : null;
}

/* MDOC-8 — member-entered dates ----------------------------------------- */

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isDateString(raw: unknown): raw is string {
  if (typeof raw !== "string" || !DATE_RE.test(raw)) return false;
  const d = new Date(`${raw}T12:00:00`);
  return !Number.isNaN(d.getTime());
}

export function sanitizeMemberDateInput(
  raw: unknown,
): { name: string; kind: MemberDateEntry["kind"]; date: string } | null {
  if (!raw || typeof raw !== "object") return null;
  const { name, kind, date } = raw as { name?: unknown; kind?: unknown; date?: unknown };
  if (typeof name !== "string") return null;
  const cleanName = name.trim().replace(/\s+/g, " ").slice(0, 80);
  if (!cleanName) return null;
  if (kind !== "certification" && kind !== "training") return null;
  if (!isDateString(date)) return null;
  return { name: cleanName, kind, date };
}

export type ReminderState = "past" | "soon" | "later";

/** In-product reminder window: a date earns a "coming up" flag at 30
 *  days out (MDOC-8's date-keyed reminders, in-product form). */
export const REMINDER_WINDOW_DAYS = 30;

export function daysUntil(dateStr: string, todayStr: string): number {
  const a = new Date(`${dateStr}T12:00:00`).getTime();
  const b = new Date(`${todayStr}T12:00:00`).getTime();
  return Math.round((a - b) / 86_400_000);
}

export function reminderState(dateStr: string, todayStr: string): ReminderState {
  const d = daysUntil(dateStr, todayStr);
  if (d < 0) return "past";
  if (d <= REMINDER_WINDOW_DAYS) return "soon";
  return "later";
}

/** Local-day string (YYYY-MM-DD) — the house day math (lib/retention). */
export function todayLocalStr(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/* Exam editions (Exam-Edition Tab, Oct 19, 2026) ------------------------- */

/**
 * THE FENCE: which certs may carry a declared edition at all. An
 * edition tab ships ONLY where two exam editions are verified live
 * (ET-1/ET-3, ICC 2024 Exam Transition protocol). Today that is FI-I
 * alone: Exam 66 lists in both the 2021 and 2024 code years (verified,
 * ICC store + Catalog). FI-II's 2024 listing is UNVERIFIED — it gets
 * NO tab and NO edition until ET-1 verifies it; every other desk
 * likewise. Extending this map is the whole code change a future desk
 * needs, and it must cite the verification that earned it.
 */
export const EDITIONS_BY_CERT: Partial<Record<CertSlug, readonly ExamEdition[]>> = {
  fi1: ["2021", "2024"],
};

/** Unset reads as 2021 everywhere: the desk exactly as it stands. */
export const DEFAULT_EDITION: ExamEdition = "2021";

/** localStorage key for a visitor's pick, per cert — the same key on
 *  the static site, the app, and the webapp (one origin in
 *  production), so a pick made anywhere carries into signup. */
export function editionStorageKey(cert: CertSlug): string {
  return `pd_edition_${cert}`;
}

export function isExamEdition(raw: unknown): raw is ExamEdition {
  return raw === "2021" || raw === "2024";
}

/** Drop everything that isn't a fenced cert carrying a listed
 *  edition. Used on every boundary: signup metadata, API payloads,
 *  stored profile reads, localStorage mirrors. */
export function sanitizeExamEditions(raw: unknown): ExamEditions {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: ExamEditions = {};
  for (const [cert, edition] of Object.entries(raw as Record<string, unknown>)) {
    const allowed = EDITIONS_BY_CERT[cert as CertSlug];
    if (allowed && isExamEdition(edition) && allowed.includes(edition)) {
      out[cert as CertSlug] = edition;
    }
  }
  return out;
}

/** One tab selection off the wire: { cert, edition }, fenced. */
export function sanitizeEditionSelection(
  raw: unknown,
): { cert: CertSlug; edition: ExamEdition } | null {
  if (!raw || typeof raw !== "object") return null;
  const { cert, edition } = raw as { cert?: unknown; edition?: unknown };
  if (typeof cert !== "string" || !isExamEdition(edition)) return null;
  const allowed = EDITIONS_BY_CERT[cert as CertSlug];
  if (!allowed || !allowed.includes(edition)) return null;
  return { cert: cert as CertSlug, edition };
}

/** The edition a surface must name for this member + cert: the
 *  declared one, or the 2021 default posture when unset. */
export function editionFor(editions: ExamEditions, cert: CertSlug): ExamEdition {
  return editions[cert] ?? DEFAULT_EDITION;
}

/* Member baselines (Baseline Pair, migration 0074) --------------------- */

/** The fence: which Intro units carry a Stage 1 baseline, and how
 *  many answers each holds — the units' STAGE1_BASELINE_QUESTIONS
 *  counts of record (lib/intro1..5.ts). A unit outside this map may
 *  never carry a baseline, on any boundary. */
export const BASELINE_UNIT_COUNTS: Record<BaselineUnitSlug, number> = {
  "intro-1": 4,
  "intro-2": 4,
  "intro-3": 4,
  "intro-4": 4,
  "intro-5": 3,
};

/** One answer's fence: free text in the member's own words, kept
 *  verbatim apart from the length cap (the textarea's grain is a
 *  few sentences; the cap is a storage fence, not an edit). */
export const BASELINE_ANSWER_MAX = 2000;

function isBaselineUnitSlug(raw: unknown): raw is BaselineUnitSlug {
  return (
    typeof raw === "string" &&
    Object.prototype.hasOwnProperty.call(BASELINE_UNIT_COUNTS, raw)
  );
}

/** One unit's answers, fenced: strings only, in authored order,
 *  padded/truncated to the unit's question count. Returns null
 *  when the value isn't an array at all. */
export function sanitizeBaselineAnswers(unit: BaselineUnitSlug, raw: unknown): string[] | null {
  if (!Array.isArray(raw)) return null;
  const count = BASELINE_UNIT_COUNTS[unit];
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const v = raw[i];
    out.push(typeof v === "string" ? v.slice(0, BASELINE_ANSWER_MAX) : "");
  }
  return out;
}

/** Drop everything that isn't a fenced unit carrying an answers
 *  array. Used on every boundary: API payloads, stored profile
 *  reads, device mirrors. */
export function sanitizeBaselines(raw: unknown): MemberBaselines {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: MemberBaselines = {};
  for (const [unit, answers] of Object.entries(raw as Record<string, unknown>)) {
    if (!isBaselineUnitSlug(unit)) continue;
    const clean = sanitizeBaselineAnswers(unit, answers);
    if (clean) out[unit] = clean;
  }
  return out;
}

/** One unit save off the wire: { unit, answers }, fenced. */
export function sanitizeBaselineSave(
  raw: unknown,
): { unit: BaselineUnitSlug; answers: string[] } | null {
  if (!raw || typeof raw !== "object") return null;
  const { unit, answers } = raw as { unit?: unknown; answers?: unknown };
  if (!isBaselineUnitSlug(unit)) return null;
  const clean = sanitizeBaselineAnswers(unit, answers);
  if (!clean) return null;
  return { unit, answers: clean };
}
