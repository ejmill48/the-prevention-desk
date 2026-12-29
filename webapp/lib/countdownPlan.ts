import { CERTS } from "./certs";
import type { AttemptRecord, CertSlug } from "./types";

/**
 * COMP2-1 — exam-date-first onboarding, the finish (Oct 18, 2026).
 *
 * Profiles have collected target certs + exam date since migration
 * 0003 and the profile counts the days down; this builder renders the
 * member's study plan as a DATED, day-by-day countdown built from the
 * Tool Roll published pace standard — the mechanic MedicTests runs
 * as a black box, done here with the math on the page:
 *
 *   · Coverage days rotate the cert's blueprint domains (bank order,
 *     CERTS[cert].domains — audit-proven equal to the bank itself),
 *     one domain focus per day. When the member has measured runs for
 *     the cert, the rotation STARTS at their weakest measured domain
 *     and cycles the blueprint from there.
 *   · The last three study days before exam eve are MEASURED-RUN
 *     days — exactly the three runs the Tool Roll standard reads
 *     (last-three average at 75%+, every domain at 60%+).
 *   · Exam eve is light review only; exam day is exam day.
 *   · A short runway says so in numbers: how many of the domains the
 *     rotation actually reaches before the measure window. The plan
 *     states what the pace covers by when — every day carries its
 *     date — and NEVER what the student will score. No pass
 *     probability, no readiness estimate, no gap-finding overclaim
 *     (claim law; the wording census in scripts/rank10-audit.mjs
 *     covers every string this builder emits).
 *
 * Pure: the caller supplies `today` as a local yyyy-mm-dd, so proofs
 * pin the date math exactly.
 */

export const PACE_STANDARD_LINE =
  "The Tool Roll standard this plan paces to: your last three measured runs averaging 75% or better, with every domain at 60% or better. Pace, not a promise — the plan schedules the work; it never predicts a score.";

export const PLAN_HOW_LINE =
  "How a domain day works: study that domain (the Study Guide if you own it; the free sample, games, and flashcards if you don't), then take the day's reps — the Daily Size-Up and any Second Look cards that are due. A missed day doesn't break the plan: the next day picks up the next domain in the rotation.";

export type PlanDayKind = "coverage" | "measure" | "eve" | "exam";

export interface PlanDay {
  /** Local yyyy-mm-dd. */
  date: string;
  /** "Mon, Oct 20" — display label. */
  label: string;
  kind: PlanDayKind;
  /** The day's assignment line. */
  text: string;
  domain: string | null;
  today: boolean;
}

export interface CountdownPlanData {
  cert: CertSlug;
  certName: string;
  examDate: string;
  /** "October 31, 2026" — display label. */
  examLabel: string;
  /** Whole days from today to exam day (negative once it passes). */
  daysOut: number;
  studyDays: number;
  coveredDomains: number;
  totalDomains: number;
  /** True when one full rotation doesn't fit before the measure window. */
  shortRunway: boolean;
  /** Where the rotation starts (the weakest measured domain, when known). */
  startDomain: string | null;
  days: PlanDay[];
}

const MEASURE_TEXT = "Measured run — a full timed run, then read its autopsy below the score";
const EVE_TEXT = "Light review only — your error log and due Second Look cards. Nothing new; early night";
const EXAM_TEXT = "Exam day — walk in ready";

function parseDay(day: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const d = new Date(`${day}T12:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function dayStr(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function addDays(day: string, n: number): string {
  const d = parseDay(day)!;
  d.setDate(d.getDate() + n);
  return dayStr(d);
}

function diffDays(from: string, to: string): number {
  return Math.round((parseDay(to)!.getTime() - parseDay(from)!.getTime()) / 86_400_000);
}

function labelFor(day: string): string {
  return parseDay(day)!.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

/**
 * The member's weakest measured domain for one cert, aggregated across
 * their measured runs for the cert — the readiness aggregation's rule
 * (lib/readiness.server.ts), mode fence included (Scenario 1 audit
 * F-1 / F-1a): inspection walks are practice, not measurements, and
 * are skipped exactly as the readiness pool skips them. Per-domain
 * mastery over the measured runs, lowest rate wins, and a domain at
 * 100% is never named as a drag (F-GAME S2-1). Null when the member
 * has no measured run for the cert.
 */
export function weakestDomainForCert(
  attempts: AttemptRecord[] | null,
  cert: CertSlug,
): string | null {
  if (!attempts) return null;
  const agg = new Map<string, { correct: number; total: number }>();
  for (const a of attempts) {
    if (a.cert !== cert) continue;
    if (a.mode === "inspection") continue;
    for (const d of a.domainScores) {
      const v = agg.get(d.domain) ?? { correct: 0, total: 0 };
      v.correct += d.correct;
      v.total += d.total;
      agg.set(d.domain, v);
    }
  }
  let worst: { domain: string; pct: number } | null = null;
  for (const [domain, v] of agg) {
    if (v.total <= 0) continue;
    const pct = (100 * v.correct) / v.total;
    if (!worst || pct < worst.pct) worst = { domain, pct };
  }
  if (!worst || worst.pct >= 100) return null;
  return worst.domain;
}

export function buildCountdownPlan(input: {
  cert: CertSlug;
  examDate: string;
  today: string;
  weakestDomain?: string | null;
}): CountdownPlanData | null {
  const exam = parseDay(input.examDate);
  const todayD = parseDay(input.today);
  if (!exam || !todayD) return null;
  const cert = CERTS[input.cert];
  const domains = cert.domains;
  const daysOut = diffDays(input.today, input.examDate);
  const examLabel = exam.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const base: CountdownPlanData = {
    cert: input.cert,
    certName: cert.name,
    examDate: input.examDate,
    examLabel,
    daysOut,
    studyDays: Math.max(0, daysOut),
    coveredDomains: 0,
    totalDomains: domains.length,
    shortRunway: false,
    startDomain: null,
    days: [],
  };
  if (daysOut < 0) return base; // the date has passed — the card says set the next one

  /* The rotation: blueprint order, starting at the weakest measured
   * domain when the member has one on file for this cert. */
  let rotation = domains;
  let startDomain: string | null = null;
  if (input.weakestDomain && domains.includes(input.weakestDomain)) {
    const i = domains.indexOf(input.weakestDomain);
    rotation = [...domains.slice(i), ...domains.slice(0, i)];
    startDomain = input.weakestDomain;
  }

  const studyDays = daysOut; // today .. exam−1
  const eveCount = studyDays >= 1 ? 1 : 0;
  const measureCount = Math.min(3, Math.max(0, studyDays - eveCount));
  const coverageCount = studyDays - eveCount - measureCount;

  const days: PlanDay[] = [];
  for (let i = 0; i < studyDays; i++) {
    const date = addDays(input.today, i);
    const fromEnd = studyDays - 1 - i; // 0 = last study day (exam eve)
    let kind: PlanDayKind;
    let text: string;
    let domain: string | null = null;
    if (fromEnd === 0 && eveCount === 1) {
      kind = "eve";
      text = EVE_TEXT;
    } else if (fromEnd <= measureCount) {
      kind = "measure";
      text = MEASURE_TEXT;
    } else {
      kind = "coverage";
      domain = rotation[i % rotation.length];
      text = `Domain focus: ${domain}`;
    }
    days.push({ date, label: labelFor(date), kind, text, domain, today: i === 0 });
  }
  days.push({
    date: input.examDate,
    label: labelFor(input.examDate),
    kind: "exam",
    text: EXAM_TEXT,
    domain: null,
    today: daysOut === 0,
  });

  const covered = new Set(days.filter((d) => d.kind === "coverage").map((d) => d.domain)).size;
  return {
    ...base,
    studyDays,
    coveredDomains: covered,
    shortRunway: coverageCount < domains.length,
    startDomain,
    days,
  };
}
