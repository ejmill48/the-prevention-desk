import type { AttemptRecord } from "./types";

/**
 * Retention & Delight — pure logic shared by the client components
 * (Retention and Delight Slate, Oct 17, 2026: RD-1 Mission, RD-3 Marks,
 * RD-4 Streak Freeze, RD-5 Readout).
 *
 * Everything here is a pure function over plain data — no storage, no
 * fetch, no Date.now() except where a caller passes "today" in. The
 * streak-freeze and day-math semantics are IDENTICAL on the static site
 * (files/site/retention.js) and the app (PDDesk in files/app/app.js);
 * scripts/retention-audit.mjs pins this implementation, and the other
 * surfaces carry their own fixture batteries for the same matrix.
 *
 * Day strings are LOCAL calendar days, "YYYY-MM-DD" — EXCEPT the QOTD
 * streak day, which is the UTC day (utcDayStr below): the ONE CLOCK LAW
 * (H3-02) keys the streak to the UTC epoch day the server used to pick
 * the question, never the device-local day. The freeze inherits the
 * streak's UTC day basis (dayNum/addDays parse either basis the same).
 */

/** Local day string ("YYYY-MM-DD") for a Date, from its local parts. */
export function localDayStr(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

/**
 * UTC day string ("YYYY-MM-DD") for a Date — the QOTD/streak day key
 * (ONE CLOCK LAW, H3-02): the UTC epoch day the server used to pick the
 * question (lib/questions qotdFor). This is the SAME function
 * QotdWidget's dayStr implements; Today's Mission must compare the
 * streak's `last` against THIS, never against localDayStr (L1-03).
 */
export function utcDayStr(d: Date): string {
  return new Date(Math.floor(d.getTime() / 86400000) * 86400000).toISOString().slice(0, 10);
}

/**
 * The ONE QOTD streak key on every surface (L1-06 unification): the
 * static site and the app have always written `pd_qotd_streak_v1`
 * (qotd-pool.js `pdStreakKey`), so that is the canonical key here too.
 * The un-versioned `pd_qotd_streak` this webapp previously wrote is the
 * LEGACY key: readers migrate-read it when the canonical key is absent,
 * and writers write ONLY the canonical key.
 */
export const QOTD_STREAK_KEY = "pd_qotd_streak_v1";
export const QOTD_STREAK_LEGACY_KEY = "pd_qotd_streak";

/** Read the streak record's raw string: canonical key first, legacy
 *  key as the migration fallback. Null when neither exists. */
export function readStreakRaw(storage: {
  getItem(key: string): string | null;
}): string | null {
  return storage.getItem(QOTD_STREAK_KEY) ?? storage.getItem(QOTD_STREAK_LEGACY_KEY);
}

/** Whole days since the Unix epoch for a local day string (DST-proof:
 *  computed from the Y/M/D components in UTC, never from local ms). */
export function dayNum(day: string): number {
  const [y, m, d] = day.split("-").map(Number);
  return Math.floor(Date.UTC(y, (m ?? 1) - 1, d ?? 1) / 86_400_000);
}

/** The local day string n days after (or before) the given day. */
export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split("-").map(Number);
  const t = new Date(Date.UTC(y, (m ?? 1) - 1, (d ?? 1) + n));
  const mm = String(t.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(t.getUTCDate()).padStart(2, "0");
  return `${t.getUTCFullYear()}-${mm}-${dd}`;
}

/** "YYYY-MM" of a day string — the freeze is accounted per month. */
export function monthOf(day: string): string {
  return day.slice(0, 7);
}

/* ------------------------------------------------------------------ */
/* RD-4 — QOTD streak freeze                                           */
/*                                                                     */
/* One forgiving miss per calendar month, applied automatically. The   */
/* freeze belongs to the month of the day it covers: if a member       */
/* misses exactly one day and answers the next, the streak survives    */
/* (the frozen day counts as covered) — provided no earlier day in     */
/* that missed day's month was already frozen. A gap of 2+ missed      */
/* days, or a second single miss in the same month, resets the streak  */
/* exactly as it always has. The freeze is never sold and never        */
/* stacks: at most one covered day per month, ever.                    */
/* ------------------------------------------------------------------ */

export interface StreakStateLike {
  last: string | null; // UTC day string of the last answer (H3-02 clock law)
  streak: number;
  /** Month ("YYYY-MM") of the day the current month's freeze covered. */
  fzMonth?: string | null;
  /** The missed day the freeze covered ("YYYY-MM-DD"). */
  fzDay?: string | null;
}

export type StreakEvent = "already" | "continued" | "freeze" | "reset" | "started";

export interface StreakAdvance {
  state: Required<StreakStateLike>;
  event: StreakEvent;
}

/** Advance the streak for an answer on `today` (the caller's day string —
 *  for the QOTD streak, the UTC day from utcDayStr). */
export function advanceStreak(prev: StreakStateLike | null, today: string): StreakAdvance {
  const base: Required<StreakStateLike> = {
    last: prev?.last ?? null,
    streak: prev?.streak ?? 0,
    fzMonth: prev?.fzMonth ?? null,
    fzDay: prev?.fzDay ?? null,
  };
  if (!base.last || base.streak <= 0) {
    return { state: { ...base, last: today, streak: 1 }, event: "started" };
  }
  if (base.last === today) return { state: base, event: "already" };
  const gap = dayNum(today) - dayNum(base.last);
  if (gap < 0) return { state: base, event: "already" }; // clock moved back — never punish
  if (gap === 1) {
    return { state: { ...base, last: today, streak: base.streak + 1 }, event: "continued" };
  }
  if (gap === 2) {
    const missed = addDays(today, -1);
    if (base.fzMonth !== monthOf(missed)) {
      // The frozen day counts as covered (+1) and today counts (+1).
      return {
        state: { last: today, streak: base.streak + 2, fzMonth: monthOf(missed), fzDay: missed },
        event: "freeze",
      };
    }
  }
  return { state: { ...base, last: today, streak: 1 }, event: "reset" };
}

/** Would a freeze cover a single missed `missedDay` for this state? */
export function freezeWouldCover(state: StreakStateLike | null, missedDay: string): boolean {
  return (state?.fzMonth ?? null) !== monthOf(missedDay);
}

/**
 * How the streak stands BEFORE today's answer — for chips that render
 * on page load. "held-by-freeze" means: yesterday was missed, but
 * answering today applies the freeze and the chain survives.
 */
export type StreakStanding = "answered" | "alive" | "held-by-freeze" | "broken" | "none";

export function streakStanding(state: StreakStateLike | null, today: string): StreakStanding {
  if (!state?.last || state.streak <= 0) return "none";
  const gap = dayNum(today) - dayNum(state.last);
  if (gap === 0) return "answered";
  if (gap === 1) return "alive";
  if (gap === 2) return freezeWouldCover(state, addDays(today, -1)) ? "held-by-freeze" : "broken";
  return "broken";
}

/** The freeze rule, printed on the streak chip itself (house copy). */
export const FREEZE_RULE_LINE =
  "One freeze a month — life happens. It covers a missed day automatically.";

/* ------------------------------------------------------------------ */
/* RD-5 — instructor lines                                             */
/*                                                                     */
/* Plain-speak closers in the brand voice: instructor-led, no hype,    */
/* no outcome promises. Rotated by run; the same user never sees the   */
/* same line twice in a row (pickInstructorLine enforces it). The      */
/* identical bank ships on all three surfaces.                         */
/* ------------------------------------------------------------------ */

export const INSTRUCTOR_LINES: readonly string[] = [
  "Fast is fine. Findable is what passes.",
  "You don't rise to the exam. You fall to your tabs.",
  "The code book isn't the obstacle. It's the tool — learn where it keeps things.",
  "A wrong answer with a citation is a lesson. A right answer without one is a rumor.",
  "Inspectors don't cram. They rehearse.",
  "Read the stem twice. The points hide in plain words.",
  "A weak domain isn't a verdict. It's an assignment.",
  "Show up again tomorrow — a streak is just showing up, counted.",
  "Know why the other three are wrong, and the right one takes care of itself.",
  "Tab it, find it, cite it. That's the job, and that's the exam.",
];

/**
 * Pick the next instructor line: never the index shown last time.
 * `seed` varies the choice per run (pass anything run-shaped — score,
 * total, day number); the no-repeat rule holds regardless of seed.
 */
export function pickInstructorLine(lastIdx: number | null, seed: number): number {
  const n = INSTRUCTOR_LINES.length;
  let idx = ((seed % n) + n) % n;
  if (lastIdx !== null && idx === lastIdx) idx = (idx + 1) % n;
  return idx;
}

/* ------------------------------------------------------------------ */
/* RD-3 — Desk Marks                                                   */
/*                                                                     */
/* Milestones computed from real evidence only. Thresholds (chosen     */
/* conservatively where the slate left them open, Oct 17):             */
/*  - Domain Leveled: a domain at ≥75% across ≥10 answered questions   */
/*    in that domain (aggregated over every recorded run) — the        */
/*    Tool Roll's scaled-75 line, with enough reps behind it to       */
/*    mean something.                                                  */
/*  - Full Sim Finished: a completed 50-question Timed Run, any score   */
/*    — finishing is the feat.                                         */
/* Marks are permanent once earned; the earned date is the day the     */
/* evidence crossed the line.                                          */
/* ------------------------------------------------------------------ */

export const DOMAIN_MASTERY_PCT = 75;
export const DOMAIN_MASTERY_MIN_TOTAL = 10;
export const SIM_FINISH_TOTAL = 50;

export interface MarkDef {
  id: string;
  name: string;
  caption: string;
  /** PLUS-tier activity — shown as a locked teaser to non-PLUS members. */
  plus?: boolean;
}

export const MARK_DEFS: readonly MarkDef[] = [
  { id: "first-rep", name: "First Rep", caption: "Your first graded run is in the books." },
  { id: "q100", name: "100 Questions Answered", caption: "A hundred real reps, counted." },
  { id: "q500", name: "500-Question Club", caption: "Five hundred questions answered at this Desk." },
  { id: "streak7", name: "7-Day Streak", caption: "Seven straight days of the daily question." },
  {
    id: "sim-finished",
    name: "Full Sim Finished",
    caption: "A complete 50-question Timed Run, start to finish — any score.",
    plus: true,
  },
  {
    id: "deck-cleared",
    name: "Deck Cleared",
    caption: "A full flashcard deck sorted into the Know pile.",
  },
];

/** A Domain Leveled mark is per (cert, domain) — the id encodes both. */
export function domainMarkId(cert: string, domain: string): string {
  return `domain:${cert}:${domain}`;
}

export function domainMarkName(domain: string): string {
  return `Domain Leveled — ${domain}`;
}

export interface EarnedMark {
  id: string;
  /** Local day the evidence crossed the line ("YYYY-MM-DD"). */
  earnedOn: string;
}

interface DomainAgg {
  correct: number;
  total: number;
}

/** Aggregate per-(cert, domain) evidence across attempts, weakest first. */
export function aggregateDomains(
  attempts: AttemptRecord[],
): { cert: AttemptRecord["cert"]; domain: string; correct: number; total: number; pct: number }[] {
  const agg = new Map<string, DomainAgg & { cert: AttemptRecord["cert"]; domain: string }>();
  for (const a of attempts) {
    for (const d of a.domainScores) {
      const key = `${a.cert}:${d.domain}`;
      const v = agg.get(key) ?? { cert: a.cert, domain: d.domain, correct: 0, total: 0 };
      v.correct += d.correct;
      v.total += d.total;
      agg.set(key, v);
    }
  }
  return [...agg.values()]
    .map((v) => ({ ...v, pct: v.total ? Math.round((100 * v.correct) / v.total) : 0 }))
    .sort((a, b) => a.pct - b.pct || b.total - a.total);
}

/**
 * The weakest (cert, domain) across measured attempts — the Mission's
 * drill target. Inspection walks are fenced out before aggregating
 * (the mode !== "inspection" fence of lib/readiness.server.ts,
 * carried identically by paceHoldsFromAttempts below; Scenario 1
 * audit F-1 / F-1a): a walk is field practice, not a measurement, so
 * it never names the member's drag. aggregateDomains itself stays an
 * all-evidence aggregator — the fence lives at this consumer, the
 * same placement as the pace fence.
 */
export function weakestFromAttempts(
  attempts: AttemptRecord[],
): { cert: AttemptRecord["cert"]; domain: string; pct: number } | null {
  const measured = attempts.filter((a) => a.mode !== "inspection");
  const withEvidence = aggregateDomains(measured).filter((d) => d.total > 0);
  if (!withEvidence.length) return null;
  const w = withEvidence[0]!;
  return { cert: w.cert, domain: w.domain, pct: w.pct };
}

/**
 * Marks earned from server-side attempt history, with true crossing
 * dates: attempts are walked chronologically and each mark is stamped
 * the day its evidence first crossed the threshold. The streak and
 * deck marks are NOT computed here (their evidence lives on-device);
 * callers merge those in.
 */
export function marksFromAttempts(attempts: AttemptRecord[]): EarnedMark[] {
  const earned = new Map<string, string>();
  const stamp = (id: string, day: string) => {
    if (!earned.has(id)) earned.set(id, day);
  };
  const chronological = [...attempts].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  let answered = 0;
  const domainAgg = new Map<string, DomainAgg>();
  for (const a of chronological) {
    const day = localDayStr(new Date(a.createdAt));
    stamp("first-rep", day);
    answered += a.total;
    if (answered >= 100) stamp("q100", day);
    if (answered >= 500) stamp("q500", day);
    if (a.mode === "sim" && a.total >= SIM_FINISH_TOTAL) stamp("sim-finished", day);
    for (const d of a.domainScores) {
      const key = `${a.cert}:${d.domain}`;
      const v = domainAgg.get(key) ?? { correct: 0, total: 0 };
      v.correct += d.correct;
      v.total += d.total;
      domainAgg.set(key, v);
      if (
        v.total >= DOMAIN_MASTERY_MIN_TOTAL &&
        Math.round((100 * v.correct) / v.total) >= DOMAIN_MASTERY_PCT
      ) {
        stamp(domainMarkId(a.cert, d.domain), day);
      }
    }
  }
  return [...earned.entries()].map(([id, earnedOn]) => ({ id, earnedOn }));
}

/** Total questions answered across attempts (the q100/q500 evidence). */
export function answeredTotal(attempts: AttemptRecord[]): number {
  return attempts.reduce((s, a) => s + a.total, 0);
}

/**
 * The Mission's pace flag: true exactly when the Tool Roll verdict for
 * this attempt set is "On pass pace" — last-3 measured average ≥ 75 AND
 * every domain ≥ 60%, over at least 3 measured runs. This mirrors the
 * verdict rule in lib/readiness.server.ts (the canonical math — the
 * tutor and profile read it there); scripts/retention-audit.mjs pins
 * this flag against readinessOverall() on shared fixtures so the two
 * can never drift apart silently.
 */
export function paceHoldsFromAttempts(attempts: AttemptRecord[]): boolean {
  // The same mode fence as lib/readiness.server.ts (Scenario 1 audit
  // F-1, cured Oct 27, 2026): Walk the Inspection walks are not
  // measured runs — they supply neither the last-3 window nor rows
  // for the domain floor, so this flag stays exactly the Tool Roll
  // verdict's "On pass pace" and the two can never drift apart on a
  // farmed walk.
  const measured = attempts.filter((a) => a.mode !== "inspection");
  if (measured.length < 3) return false;
  const chronological = [...measured].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const last3 = chronological.slice(-3);
  const avg = Math.round(last3.reduce((s, a) => s + a.pct, 0) / last3.length);
  if (avg < 75) return false;
  // The verdict's domain floor aggregates by domain NAME across certs
  // (readinessOverall does the same) — aggregate per (cert, domain)
  // pair here and the flag could disagree with the Tool Roll.
  const byName = new Map<string, { correct: number; total: number }>();
  for (const a of measured) {
    for (const d of a.domainScores) {
      const v = byName.get(d.domain) ?? { correct: 0, total: 0 };
      v.correct += d.correct;
      v.total += d.total;
      byName.set(d.domain, v);
    }
  }
  return [...byName.values()].every(
    (v) => v.total === 0 || Math.round((100 * v.correct) / v.total) >= 60,
  );
}

/* ------------------------------------------------------------------ */
/* RD-1 — Today's Mission composition                                  */
/*                                                                     */
/* Segments in order: (a) the daily question, (b) the weakest-domain   */
/* drill, (c) due flashcards (surfaces with piles) or the PLUS Sim     */
/* block near an exam. The countdown is a LINE, not a segment. Hrefs   */
/* are the caller's business (routes differ per surface); this builds  */
/* labels + done states only.                                           */
/* ------------------------------------------------------------------ */

export interface MissionSegment {
  kind: "qotd" | "drill" | "due" | "sim";
  label: string;
  done: boolean;
}

export interface MissionInput {
  qotdDone: boolean;
  /** Weakest domain name, or null when there is no run evidence yet. */
  weakestDomain: string | null;
  drillDone: boolean;
  /** Flashcards currently due — null on surfaces without piles. */
  dueCount: number | null;
  /** True when today's due queue was cleared earlier today (the flashcard
   *  engine's completion marker). Only consulted when dueCount is 0/null:
   *  it lets the Mission show the due segment as DONE so the all-done
   *  payoff line is reachable on due days. Never invented by callers —
   *  set only from the engine's own marker. */
  dueDone?: boolean;
  /** Days until the exam, or null when no exam date is set. */
  examDays: number | null;
  /** PLUS member with an exam inside the near window gets a Sim block. */
  plusSim: boolean;
  simDone: boolean;
  /** The readiness verdict is "On pass pace" (Tool Roll language). */
  paceHolds: boolean;
}

export interface Mission {
  segments: MissionSegment[];
  allDone: boolean;
  countdownLine: string | null;
}

/** PLUS Sim segment appears when the exam is this close (days). */
export const MISSION_SIM_WINDOW_DAYS = 14;

export function composeMission(input: MissionInput): Mission {
  const segments: MissionSegment[] = [];
  segments.push({
    kind: "qotd",
    label: input.qotdDone ? "Today's rep: The Daily Size-Up — done" : "Today's rep: The Daily Size-Up",
    done: input.qotdDone,
  });
  if (input.weakestDomain) {
    segments.push({
      kind: "drill",
      label: `Your drag is ${input.weakestDomain} — 8 questions`,
      done: input.drillDone,
    });
  }
  if (input.dueCount !== null && input.dueCount > 0) {
    segments.push({
      kind: "due",
      label: `${input.dueCount} flashcard${input.dueCount === 1 ? "" : "s"} due when you're ready`,
      done: false,
    });
  } else if (input.dueDone) {
    segments.push({
      kind: "due",
      label: "Due flashcards — cleared for today",
      done: true,
    });
  }
  if (input.plusSim) {
    segments.push({
      kind: "sim",
      label: "Exam's close — one timed Sim block at real pace",
      done: input.simDone,
    });
  }
  const countdownLine =
    input.examDays !== null && input.examDays >= 0
      ? `Exam in ${input.examDays} day${input.examDays === 1 ? "" : "s"}${input.paceHolds ? " — this pace holds" : ""}`
      : null;
  return { segments, allDone: segments.every((s) => s.done), countdownLine };
}

/** The Mission's done-for-today line (slate copy). */
export const MISSION_DONE_LINE = "Done for today. The standard's met — tomorrow's rep posts at 5 PM.";

/* ------------------------------------------------------------------ */
/* RD-2 — flashcard due scheduling                                     */
/*                                                                     */
/* Ported (Site-Tree Migration build pass, Oct 21, 2026) from the      */
/* static site's retention engine (files/site/retention.js, RD-2),     */
/* where this schedule lived before the migration; the semantics are   */
/* IDENTICAL to that implementation, rule for rule:                    */
/*                                                                     */
/*   Pile entry shape (pd_flashcards_v1):                              */
/*     { know: [idx], learn: [idx], due: {idx: dayStr},                */
/*       stage: {idx: 0|1|2} }                                         */
/*   due/stage are added compatibly — pre-change saves have neither    */
/*   and load fine (ensureSchedule migrates them).                     */
/*     mark Learn        -> due tomorrow, stage 0                      */
/*     mark Know at/after its due day:                                 */
/*         stage 0 -> due +3 days, stage 1                             */
/*         stage 1 -> due +7 days, stage 2                             */
/*         stage 2 -> graduates (schedule cleared)                     */
/*     mark Know early (or never scheduled) -> schedule unchanged      */
/*   A card in the Know pile with a live schedule still resurfaces on  */
/*   its due day for a confirmation review.                            */
/*                                                                     */
/* Day strings are LOCAL calendar days (localDayStr) — the due         */
/* schedule runs on the learner's own day, per the site engine.        */
/* ------------------------------------------------------------------ */

export interface FlashcardPileEntry {
  know: number[];
  learn: number[];
  /** Card index (string key) -> local day it comes due. */
  due?: Record<string, string>;
  /** Card index (string key) -> ladder stage 0|1|2. */
  stage?: Record<string, number>;
}

/** Migrate a pre-RD-2 pile entry in place: still-learning cards with
 *  no schedule become due today at stage 0. Returns true if it changed
 *  the entry (the caller persists). */
export function ensureSchedule(entry: FlashcardPileEntry, today: string): boolean {
  let changed = false;
  if (!entry.due) {
    entry.due = {};
    changed = true;
  }
  if (!entry.stage) {
    entry.stage = {};
    changed = true;
  }
  for (const idx of entry.learn ?? []) {
    if (!(String(idx) in entry.due)) {
      entry.due[String(idx)] = today;
      entry.stage[String(idx)] = 0;
      changed = true;
    }
  }
  return changed;
}

/** Cards due on or before `today`, in due order (then deck order). */
export function dueList(
  entry: FlashcardPileEntry | null | undefined,
  today: string,
): { idx: number; due: string }[] {
  if (!entry?.due) return [];
  return Object.keys(entry.due)
    .filter((k) => (entry.due as Record<string, string>)[k] <= today)
    .map((k) => ({ idx: Number(k), due: (entry.due as Record<string, string>)[k] }))
    .sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : a.idx - b.idx));
}

/** Total due cards across a whole pile store (all decks). */
export function dueCount(
  store: Record<string, FlashcardPileEntry | null | undefined> | null | undefined,
  today: string,
): number {
  if (!store) return 0;
  return Object.values(store).reduce((n, entry) => n + dueList(entry, today).length, 0);
}

/** Apply a Know / Still-learning mark to the schedule, in place. */
export function onMark(
  entry: FlashcardPileEntry,
  idx: number,
  kind: "know" | "learn",
  today: string,
): void {
  if (!entry.due) entry.due = {};
  if (!entry.stage) entry.stage = {};
  const key = String(idx);
  if (kind === "learn") {
    entry.stage[key] = 0;
    entry.due[key] = addDays(today, 1);
    return;
  }
  // kind === "know"
  if (key in entry.due && today >= entry.due[key]) {
    const st = entry.stage[key] || 0;
    if (st === 0) {
      entry.due[key] = addDays(today, 3);
      entry.stage[key] = 1;
    } else if (st === 1) {
      entry.due[key] = addDays(today, 7);
      entry.stage[key] = 2;
    } else {
      delete entry.due[key];
      delete entry.stage[key];
    }
  }
}

/** A deck is cleared when every card sits in the Know pile. */
export function deckCleared(
  entry: FlashcardPileEntry | null | undefined,
  total: number,
): boolean {
  return (
    !!entry && total > 0 && (entry.learn ?? []).length === 0 && (entry.know ?? []).length === total
  );
}

/* ------------------------------------------------------------------ */
/* RD-3 (static evidence) — marks a device's local stores can prove    */
/*                                                                     */
/* Ported with RD-2 from files/site/retention.js: what the local       */
/* stores honestly prove — a saved Tool Roll diagnostic (First Rep),  */
/* the QOTD streak (7-Day Streak), and the flashcard piles (Deck       */
/* Cleared). Question clubs and the Full Sim need run history the      */
/* static stores don't keep; the account surfaces prove those from     */
/* attempts instead (marksFromAttempts above). Same mark ids, same     */
/* earned-on semantics (the day the evidence crossed the line).        */
/* ------------------------------------------------------------------ */

export function marksFromStaticEvidence(ev: {
  /** Saved Tool Roll diagnostics on this device ({date} each). */
  diags: { date?: string }[];
  /** The device's QOTD streak record. */
  streak: { streak?: number } | null;
  /** The flashcard pile store (pd_flashcards_v1 shape). */
  piles: Record<string, FlashcardPileEntry>;
  /** Deck slug -> card total. */
  deckTotals: Record<string, number>;
  /** Local day the evidence is read (earned-on day for new crossings). */
  today: string;
}): EarnedMark[] {
  const earned: EarnedMark[] = [];
  let earliest: string | null = null;
  for (const d of ev.diags) {
    if (!d.date) continue;
    const t = new Date(d.date);
    if (!Number.isNaN(t.getTime())) {
      const ds = localDayStr(t);
      if (!earliest || ds < earliest) earliest = ds;
    }
  }
  if (earliest) earned.push({ id: "first-rep", earnedOn: earliest });
  if (ev.streak && typeof ev.streak.streak === "number" && ev.streak.streak >= 7) {
    earned.push({ id: "streak7", earnedOn: ev.today });
  }
  const cleared = Object.keys(ev.piles).some((slug) =>
    deckCleared(ev.piles[slug], ev.deckTotals[slug] || 0),
  );
  if (cleared) earned.push({ id: "deck-cleared", earnedOn: ev.today });
  return earned;
}
