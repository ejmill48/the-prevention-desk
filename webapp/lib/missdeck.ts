import {
  initialDifficulty,
  initialStability,
  reviewFsrs,
  type FsrsRating,
  type FsrsState,
} from "./fsrs";
import { clampDueToExam, retentionTargetFor } from "./retention-target";

/**
 * The Miss Deck + Run Autopsy (IBS-5 / GF-2 / COMP2-2, Oct 18, 2026) —
 * the webapp mirror of the site's missdeck.js (PDMiss) and the app's
 * PDMiss (app.js): one pile, one classifier, one artifact, every
 * surface.
 *
 * IBS-5: every miss from every graded run flows AUTOMATICALLY into the
 * member's Due at the Desk pile — no manual step. The store is
 * device-local (pd_missdeck_v1, shared with the static site on the
 * same origin — the house pattern for device state: pd_diag_<cert>,
 * pd_qotd_streak_v1, the Lab keys). Entries are whole questions, keyed
 * "<cert>:<questionId>".
 *
 * SCHEDULING — FSRS-6 (Rail #44, Oct 27, 2026; ruled CREATE at the
 * seat, Oct 26, 2026): the RD-3 ladder (+1d/+3d/+7d, graduate at stage
 * 2) is RETIRED for this deck. Scheduling is the FSRS-6 memory model
 * (lib/fsrs.ts, a verified port of open-spaced-repetition/py-fsrs):
 * every event — a graded miss, a deck re-answer — is an FSRS review
 * rated from the answer itself (a miss or a wrong re-answer is
 * Again/1; a correct re-answer is Good/3 — the deck's answers are
 * binary, so the rating is binary; the four-grade refinement was NOT
 * taken). Each entry carries its FSRS state (stability, difficulty,
 * last review day) and its `due` is the model's whole-day interval
 * projected onto a local day string, so every existing reader of the
 * pile (due lists, the Next-Rep Rail's due count) reads the same
 * shape as before. A correct re-answer whose computed interval
 * reaches FSRS_RETIRE_INTERVAL_DAYS retires the entry from the pile —
 * FSRS itself has no graduation; the pile's leave-when-spaced-out
 * contract is kept as a Desk rule on top of the model, named here so
 * it is never mistaken for an FSRS behavior. A correct re-answer
 * BEFORE the due day is no longer a no-op (the ladder's "early" rule
 * died with the ladder): it is a real review at its true elapsed
 * days, and the model reschedules from it.
 *
 * R-7 RETENTION TARGETS (FSRS × Miss Deck Fusion, adopted at the
 * seat Oct 27, 2026; lib/retention-target.ts): scheduling events
 * resolve the member's desired-retention target at serve time from
 * their declared exam date (Profile.examDate) — 0.90 standing,
 * 0.93 inside the final 21 days — and no due day extends past
 * exam date − 1 day while the exam is ahead. The context is
 * OPTIONAL at every entry point: a caller that passes no exam date
 * gets exactly the pre-fusion behavior (standing 0.90, no clamp),
 * so un-wired surfaces and the audit harnesses are unmoved. A
 * target change never rewrites a stored due: the promise stands,
 * and the next event schedules under the then-current target.
 * State treatment: entries' FSRS state and stored dues are
 * preserved whole — the fusion changes the interval a NEW event
 * computes, never the history already recorded.
 *
 * MIGRATION (no silent change): ladder-era entries carry no FSRS
 * state. On first load under this engine each such entry gains a
 * state synthesized from its ladder position — stage 0 → a fresh
 * Again card (S = w[0], D = D0(Again)); stage 1 → S = 3, the ladder
 * interval it was sitting on, D = D0(Good); stage 2 → S = 7,
 * D = D0(Good) — and its stored `due` day is preserved EXACTLY:
 * migration never moves a due date. From the first real event on,
 * the state is the model's own. The legacy `stage` field is still
 * written as a coarse mirror of the current interval so older
 * readers of the shared store see a sane stage; scheduling truth is
 * `fsrs` + `due`, never the mirror.
 * Dedupe is the engine's rule: an existing entry takes the lapse,
 * never duplicates.
 *
 * GF-2: classification uses ONLY signals the run actually carries —
 * per-question dwell vs. the run's pace budget, whether the desk is an
 * open-book desk, whether the question carries a CODE CHECK citation.
 * Where the signals don't separate the types, the miss is
 * UNCLASSIFIED with its rationale. MISREAD is defined in the taxonomy
 * but no current bank carries distractor-level tags, so classify()
 * never returns it — that restraint is the feature.
 *
 * COMP2-2: the autopsy is a titled, saveable artifact, read
 * in-portal only (its print path was removed under the Oct 20, 2026
 * boundary — Phase 2 Lane C); the latest snapshot per cert is kept
 * under pd_autopsy_<cert> for the profile's library shelf.
 */

export type MissClass = "lookup" | "knowledge" | "pacing" | "misread" | "unclassified";

/* ---------- Call Your Shot (Gold W2, Oct 19, 2026) ----------
 * The student's own one-tap mark on a practice item, made after the
 * pick and before any reveal: "sure" | "think" | "guess". It rides
 * the item's attempt record and, on a graded miss, the miss-deck
 * entry. Deck order reads it silently: sure first, then think, then
 * guess, then unmarked — stable within each band by the pile's
 * existing due/domain order. Nothing anywhere prints an ordering
 * explanation, a share, or a summary of marks; a mark may only echo
 * back per item, in the student's own words, inside that run's own
 * review. Entries written before this field existed carry no shot
 * and behave exactly as they always did. */
export type Shot = "sure" | "think" | "guess";
export const SHOT_LABELS: Record<Shot, string> = {
  sure: "Sure",
  think: "Think so",
  guess: "Guessing",
};
export function isShot(v: unknown): v is Shot {
  return v === "sure" || v === "think" || v === "guess";
}
/** 0 sure · 1 think · 2 guess · 3 unmarked (legacy / no mark made). */
export function shotRank(e: { shot?: Shot | null }): number {
  return e.shot === "sure" ? 0 : e.shot === "think" ? 1 : e.shot === "guess" ? 2 : 3;
}

export const CLASS_META: Record<MissClass, { label: string; def: string }> = {
  lookup: {
    label: "🔎 Lookup miss",
    def: "The knowledge was findable in the book; the find failed.",
  },
  knowledge: {
    label: "📕 Knowledge miss",
    def: "Not known, and not findable in time — this one is learned, not looked up.",
  },
  pacing: {
    label: "⏱️ Pacing loss",
    def: "Answered after the pace line, or left blank when the clock ran out.",
  },
  misread: {
    label: "👀 Misread",
    def: "The rationale shows a different question was answered than the one asked. Always an inference — labeled only when a run carries distractor-level evidence.",
  },
  unclassified: {
    label: "❔ Unclassified",
    def: "This run carried no signal that separates the miss types, so the Desk doesn't guess. The SOURCE CHECK below is the fix either way.",
  },
};

export const CLASS_ORDER: MissClass[] = ["pacing", "lookup", "knowledge", "misread", "unclassified"];

/** Desks whose real exams are open-book (ICC FI-I/FI-II, NFPA CFI). */
// M-2 segregation scoping (Games Coverage & Segregation Audit, Oct 18,
// 2026): the lookup fix-pointer's content shelf is the ICC IFC/IBC lookup
// set, so the class may fire only for fi1/fi2. CFI is excluded until the
// rank-23 CFI (1030) re-base gives the CFI desk its own shelf — the
// segregation holds by construction here, not by flag coincidence.
//
// PREMISE RE-GRADE EVIDENCE (App, Nov 9, 2026 — Gap Hunt G2-2): the
// condition above has DISCHARGED on the record. The rank-23 re-base
// landed Nov 9, 2026 (the CFI flip, Step 5): the CFI bank stands
// re-based on NFPA 1030 (2024) at pin d7490849, all 50 items carrying
// 1030 pinpoints as their citations. The desk's lookup content is its
// own — a CFI item's citation IS an NFPA 1030 section, and the lookup
// fix the classifier feeds (QuizEngine's fixesFor) is the cert-generic
// system-run door at /practice/<cert>/system, not an ICC content shelf:
// no shelf object exists in code for the segregation to bind to. The
// set itself is UNCHANGED by this note: adding "cfi" is a behavior
// change (classify rule 3 would fire for CFI misses and rule 4 —
// knowledge — would become unreachable on an open-book desk), and no
// ruling of record orders it. Whether the M-2 segregation still holds
// on the pointer's ICC-shelf ground, or falls now that its stated
// condition has discharged, is PLI's re-grade to make; this set moves
// only on that re-grade plus a charged conform.
export const OPEN_BOOK_CERTS: ReadonlySet<string> = new Set(["fi1", "fi2"]);

export interface ClassifyMiss {
  answered: boolean;
  dwellSec: number | null;
}
export interface ClassifyCtx {
  timed: boolean;
  paceBudgetSec: number | null;
  openBook: boolean;
  hasCitation: boolean;
}

/**
 * The ONLY classification rules, in precedence order:
 *  1. Timed run, never answered — the clock took it: pacing.
 *  2. Timed run, dwell beyond the per-question pace budget: pacing.
 *  3. Open-book desk + citation carried (the find was possible and
 *     evidenced): lookup.
 *  4. Closed-book desk, answered: knowledge.
 *  5. Anything else: unclassified. No signal, no label.
 */
export function classify(miss: ClassifyMiss, ctx: ClassifyCtx): MissClass {
  if (ctx.timed && !miss.answered) return "pacing";
  if (
    ctx.timed &&
    miss.dwellSec != null &&
    ctx.paceBudgetSec &&
    miss.dwellSec > ctx.paceBudgetSec
  )
    return "pacing";
  if (miss.answered && ctx.openBook && ctx.hasCitation) return "lookup";
  if (miss.answered && !ctx.openBook) return "knowledge";
  return "unclassified";
}

/* ---------- day math (same shape as lib/retention.ts) ---------- */
function pad(n: number): string {
  return (n < 10 ? "0" : "") + n;
}
export function localDay(d?: Date): string {
  const dt = d ? new Date(d) : new Date();
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
}
export function addDays(dayStr: string, n: number): string {
  const [y, m, dd] = dayStr.split("-").map(Number);
  const d = new Date(y, m - 1, dd + n);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/* ---------- the pile ---------- */
export const MISS_STORE_KEY = "pd_missdeck_v1";
export const SNAP_PREFIX = "pd_autopsy_";
export const TUTOR_SEED_KEY = "pd_autopsy_seed";

export interface MissEntry {
  cert: string;
  qid: string;
  stem: string;
  options: string[];
  answerIndex: number;
  why: string;
  citation: string | null;
  domain: string;
  cls: MissClass;
  /**
   * Legacy RD-3 ladder stage. Since Rail #44 this is a WRITE-ONLY
   * MIRROR (a coarse bucket of the current FSRS interval) kept so
   * older readers of the shared store see a sane stage. It drives
   * nothing: scheduling truth is `fsrs` + `due`.
   */
  stage: number;
  due: string;
  misses: number;
  lastDay: string;
  /**
   * The entry's FSRS-6 state (Rail #44). Absent on ladder-era
   * entries until loadMissStore migrates them (see the header).
   */
  fsrs?: FsrsState;
  /** Call Your Shot mark from the graded miss that filed this entry
   *  (absent on entries filed before the mark existed, and on misses
   *  from flows that carry no mark). */
  shot?: Shot;
}
export type MissStore = Record<string, MissEntry>;

export interface MissItem {
  cert: string;
  qid: string;
  stem: string;
  options: string[];
  answerIndex: number;
  why: string;
  citation: string | null;
  domain: string;
  cls: MissClass;
  yourAnswer: string | null;
  correctAnswer: string;
  /** The practice mark the student made on this item, when the flow
   *  carried one (Call Your Shot). Optional — flows without the
   *  control simply never set it. */
  shot?: Shot | null;
}

export function keyOf(cert: string, qid: string): string {
  return `${cert}:${qid}`;
}

/**
 * A correct re-answer retires its entry from the pile when the
 * FSRS-computed next interval reaches this many days (Rail #44).
 * FSRS has no graduation concept; this is the Desk's pile contract
 * kept on top of the model — a named constant so the rule is one
 * visible line, never buried in the transition code.
 */
export const FSRS_RETIRE_INTERVAL_DAYS = 30;

/** The legacy `stage` mirror: a coarse bucket of the current
 *  interval (0 ≈ due again within a day or two, 1 ≈ inside the
 *  week, 2 ≈ spaced further out). Display compat only. */
export function stageMirror(intervalDays: number): number {
  return intervalDays <= 1 ? 0 : intervalDays <= 4 ? 1 : 2;
}

/**
 * Synthesize an FSRS state for a ladder-era entry from its ladder
 * position (migration, Rail #44 — see the header). The entry's `due`
 * is NOT touched: migration preserves the promised due day exactly.
 */
export function synthesizeFsrs(e: MissEntry): FsrsState {
  const stage = e.stage ?? 0;
  const misses = e.misses || 1;
  return {
    s: stage >= 2 ? 7 : stage === 1 ? 3 : initialStability(1),
    d: stage >= 1 ? initialDifficulty(3) : initialDifficulty(1),
    lastDay: e.lastDay || e.due,
    reps: misses + stage,
    lapses: misses,
  };
}

/** Return the entry's FSRS state, synthesizing it in place when the
 *  entry predates the FSRS engine. */
export function ensureFsrs(e: MissEntry): FsrsState {
  if (!e.fsrs) e.fsrs = synthesizeFsrs(e);
  return e.fsrs;
}

export function loadMissStore(): MissStore {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(MISS_STORE_KEY);
    if (!raw) return {};
    const store = (JSON.parse(raw) as MissStore) || {};
    // Migration discipline: ladder-era entries gain synthesized FSRS
    // state on first load; the migrated store is persisted back so
    // the synthesis happens once, audibly, not on every read.
    let migrated = false;
    for (const k of Object.keys(store)) {
      if (!store[k].fsrs) {
        store[k].fsrs = synthesizeFsrs(store[k]);
        migrated = true;
      }
    }
    if (migrated) {
      try {
        localStorage.setItem(MISS_STORE_KEY, JSON.stringify(store));
      } catch {
        // storage unavailable — the in-memory store still migrated
      }
    }
    return store;
  } catch {
    return {};
  }
}
export function saveMissStore(store: MissStore): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(MISS_STORE_KEY, JSON.stringify(store));
  } catch {
    // storage unavailable — the pile is a convenience, never a blocker
  }
}

/**
 * The scheduling context a caller may pass (R-7): the member's
 * declared exam date (Profile.examDate, YYYY-MM-DD) or null. Absent
 * context = the pre-fusion behavior exactly (standing 0.90 target,
 * no exam clamp).
 */
export interface ScheduleCtx {
  examDate?: string | null;
}

/** The IBS-5 feed. Returns the number of NEW entries added.
 *  A graded miss is an FSRS review event rated Again: for a new
 *  entry it is the card's first event (S = w[0], due tomorrow — the
 *  same landing the ladder gave); for an existing entry it is a
 *  lapse at its true elapsed days, and the model re-spaces it.
 *  Under R-7 the event's interval is computed at the member's
 *  serve-time retention target and the due day is clamped to the
 *  exam calendar when a context is passed. */
export function addMisses(items: MissItem[], today: string, ctx?: ScheduleCtx): number {
  if (!items.length) return 0;
  const store = loadMissStore();
  const target = retentionTargetFor(ctx?.examDate, today);
  let added = 0;
  for (const it of items) {
    const k = keyOf(it.cert, it.qid);
    const prev = store[k];
    const { state, intervalDays } = reviewFsrs(prev ? ensureFsrs(prev) : null, 1, today, target);
    store[k] = {
      cert: it.cert,
      qid: it.qid,
      stem: it.stem,
      options: it.options,
      answerIndex: it.answerIndex,
      why: it.why || "",
      citation: it.citation || null,
      domain: it.domain || "",
      cls: it.cls || "unclassified",
      stage: stageMirror(intervalDays),
      due: clampDueToExam(addDays(today, intervalDays), ctx?.examDate, today),
      misses: prev ? (prev.misses || 1) + 1 : 1,
      lastDay: today,
      fsrs: state,
      // The latest mark wins when the miss carries one; a miss from a
      // flow with no mark never erases a mark already on the entry.
      ...(isShot(it.shot) ? { shot: it.shot } : isShot(prev?.shot) ? { shot: prev.shot } : {}),
    };
    if (!prev) added++;
  }
  saveMissStore(store);
  return added;
}

export function dueEntries(store: MissStore, today: string): (MissEntry & { _key: string })[] {
  return Object.keys(store)
    .map((k) => ({ ...store[k], _key: k }))
    .filter((e) => e.due && e.due <= today)
    .sort(
      (a, b) =>
        shotRank(a) - shotRank(b) ||
        (a.due < b.due ? -1 : a.due > b.due ? 1 : a.domain < b.domain ? -1 : 1),
    );
}
export function dueCount(store: MissStore, today: string): number {
  return dueEntries(store, today).length;
}

export type ReviewOutcome = "advanced" | "graduated" | "rearmed" | "missing";

/**
 * A re-answer inside the miss-deck review run — an FSRS-6 review
 * event (Rail #44): correct rates Good, wrong rates Again, and the
 * model re-spaces the entry from its own history at the true elapsed
 * days. There is no "early" outcome anymore: a re-answer before the
 * due day is a real review (at elapsed 0 it lands on the model's
 * same-day short-term branch), never a silent no-op. A correct
 * re-answer whose new interval reaches FSRS_RETIRE_INTERVAL_DAYS
 * retires the entry from the pile ("graduated"). Under R-7 the
 * review runs at the member's serve-time retention target when a
 * context is passed; the retire rule still keys on the model's
 * computed interval, and the stored due is exam-clamped after.
 */
export function reviewAnswer(
  store: MissStore,
  key: string,
  correct: boolean,
  today: string,
  ctx?: ScheduleCtx,
): ReviewOutcome {
  const e = store[key];
  if (!e) return "missing";
  const rating: FsrsRating = correct ? 3 : 1;
  const target = retentionTargetFor(ctx?.examDate, today);
  const { state, intervalDays } = reviewFsrs(ensureFsrs(e), rating, today, target);
  if (correct && intervalDays >= FSRS_RETIRE_INTERVAL_DAYS) {
    delete store[key];
    saveMissStore(store);
    return "graduated";
  }
  e.fsrs = state;
  e.stage = stageMirror(intervalDays);
  e.due = clampDueToExam(addDays(today, intervalDays), ctx?.examDate, today);
  e.lastDay = today;
  saveMissStore(store);
  return correct ? "advanced" : "rearmed";
}

/* ---------- fixes (GF-2: max 3, drills deep-linked, no paid pointer) ---------- */
export interface FixLink {
  href: string;
  label: string;
}
export interface AutopsyFix {
  cls: MissClass;
  line: string;
  href: string;
  label: string;
}

export function fixesFor(
  misses: { cls: MissClass }[],
  links: { pacing: FixLink | null; lookup: FixLink | null; deck: FixLink | null },
  weakestDomain: string | null,
): AutopsyFix[] {
  const counts = {} as Record<string, number>;
  for (const m of misses) counts[m.cls] = (counts[m.cls] || 0) + 1;
  const fixes: AutopsyFix[] = [];
  if (counts.pacing && links.pacing)
    fixes.push({
      cls: "pacing",
      line: `Fix the pace first — ${counts.pacing} ${counts.pacing === 1 ? "miss was" : "misses were"} the clock, not the question. Run the timed reps until the pace line feels slow.`,
      href: links.pacing.href,
      label: links.pacing.label,
    });
  if (counts.lookup && links.lookup)
    fixes.push({
      cls: "lookup",
      line: `Fix the find — ${counts.lookup} ${counts.lookup === 1 ? "miss was" : "misses were"} findable and un-found. Lookup reps train getting to the section fast.`,
      href: links.lookup.href,
      label: links.lookup.label,
    });
  const gap = (counts.knowledge || 0) + (counts.unclassified || 0) + (counts.misread || 0);
  if (gap && links.deck)
    fixes.push({
      cls: "knowledge",
      line: `Fix the gap${weakestDomain ? ` — it concentrates in ${weakestDomain}` : ""}. These exact questions are now in your Due at the Desk pile; clearing them there is the rep that sticks.`,
      href: links.deck.href,
      label: links.deck.label,
    });
  return fixes.slice(0, 3);
}

/* ---------- the artifact snapshot ---------- */
export interface AutopsyMiss {
  stem: string;
  domain: string;
  cls: MissClass;
  yourAnswer: string | null;
  correctAnswer: string;
  why: string;
  citation: string | null;
  /** Per-item raw fact only: the mark the student made on this item.
   *  Echoed in this run's own review; never summarized across items. */
  shot?: Shot | null;
}
export interface AutopsySnapshot {
  certName: string;
  runLabel: string;
  dateStr: string;
  score: number;
  total: number;
  weakestDomain: string | null;
  misses: AutopsyMiss[];
  fixes: AutopsyFix[];
  /**
   * By-book split for the two IBC-module tracks (FI-I / FI-II): the
   * run's scored items divided by source book — 2021 IBC vs IFC/other
   * (lib/ibc.ts's bookOf labels) — each book's correct/total named, the
   * module test's chapterSplit rule carried to the full-track autopsy:
   * the split is reported, never hidden. Present only when the run
   * actually carried IBC items; snapshots saved before this field
   * existed lack it and the autopsy renders without the line.
   */
  bookSplit?: {
    ibc: { total: number; correct: number };
    other: { total: number; correct: number };
  } | null;
}

export function saveSnapshot(cert: string, snap: AutopsySnapshot): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SNAP_PREFIX + cert, JSON.stringify(snap));
  } catch {
    // storage unavailable — the on-screen autopsy still counts
  }
}
export function loadSnapshot(cert: string): AutopsySnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const v = localStorage.getItem(SNAP_PREFIX + cert);
    if (!v) return null;
    const snap = JSON.parse(v) as AutopsySnapshot;
    // F-1 rider (seat ruling, Oct 25, 2026 — recompute on read; stored
    // snapshots are never rewritten): a snapshot saved before the
    // grading fence carries the whole timed bank as its total (102)
    // for a 50-question Timed Run. The snapshot's own by-book split was
    // fenced to the run's scored set when it was built, so its two
    // totals ARE the run's size — where they sum below the stored
    // total, the readout renders the fenced total. The stored JSON is
    // left exactly as saved; only the returned copy changes.
    if (snap.bookSplit) {
      const runTotal = snap.bookSplit.ibc.total + snap.bookSplit.other.total;
      if (runTotal > 0 && runTotal < snap.total) return { ...snap, total: runTotal };
    }
    return snap;
  } catch {
    return null;
  }
}
export function snapshotCerts(): string[] {
  if (typeof window === "undefined") return [];
  const out: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(SNAP_PREFIX)) out.push(k.slice(SNAP_PREFIX.length));
    }
  } catch {
    // ignore
  }
  return out;
}

/** Group misses by domain, most misses first (ties alphabetical). */
export function groupByDomain<T extends { domain: string }>(misses: T[]): { domain: string; misses: T[] }[] {
  const order: string[] = [];
  const by = new Map<string, T[]>();
  for (const m of misses) {
    if (!by.has(m.domain)) {
      by.set(m.domain, []);
      order.push(m.domain);
    }
    by.get(m.domain)!.push(m);
  }
  order.sort((a, b) => by.get(b)!.length - by.get(a)!.length || (a < b ? -1 : 1));
  return order.map((d) => ({ domain: d, misses: by.get(d)! }));
}

/** The tutor pre-load text (GF-2) — Tool Roll language throughout. */
export function tutorSeedText(snap: AutopsySnapshot): string {
  const counts = {} as Record<string, number>;
  for (const m of snap.misses) counts[m.cls] = (counts[m.cls] || 0) + 1;
  const parts = CLASS_ORDER.filter((c) => counts[c]).map((c) => `${counts[c]} ${c}`);
  return (
    `Re-read my run autopsy (${snap.certName}, ${snap.runLabel}): ${snap.score} of ${snap.total}. ` +
    `Misses by type: ${parts.length ? parts.join(", ") : "none"}` +
    `${snap.weakestDomain ? `. Weakest domain: ${snap.weakestDomain}` : ""}. Name the next drill.`
  );
}

export function seedTutor(cert: string, text: string): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(TUTOR_SEED_KEY, JSON.stringify({ cert, text, at: Date.now() }));
  } catch {
    // ignore
  }
}
