/**
 * The Miss Deck + Run Autopsy (IBS-5 / GF-2 / COMP2-2, Oct 18, 2026) —
 * the webapp mirror of the site's missdeck.js (PDMiss) and the app's
 * PDMiss (app.js): one ladder, one classifier, one artifact, every
 * surface.
 *
 * IBS-5: every miss from every graded run flows AUTOMATICALLY into the
 * member's Due at the Desk pile — no manual step. The store is
 * device-local (pd_missdeck_v1, shared with the static site on the
 * same origin — the house pattern for device state: pd_diag_<cert>,
 * pd_qotd_streak_v1, the Lab keys). Entries are whole questions, keyed
 * "<cert>:<questionId>". The SCHEDULING SEMANTICS are the retention
 * engine's own RD-3 ladder, unchanged (lib/retention.ts is NOT forked;
 * the ladder numbers are reused): a miss lands at stage 0, due +1d; a
 * correct re-answer AT the due interval advances +3d (stage 1), then
 * +7d (stage 2), then graduates out; a wrong re-answer re-arms stage
 * 0 due +1d; a correct answer BEFORE the due day changes nothing.
 * Dedupe is the engine's rule: an existing entry re-arms, never
 * duplicates.
 *
 * GF-2: classification uses ONLY signals the run actually carries —
 * per-question dwell vs. the run's pace budget, whether the desk is an
 * open-book desk, whether the question carries a CODE CHECK citation.
 * Where the signals don't separate the types, the miss is
 * UNCLASSIFIED with its rationale. MISREAD is defined in the taxonomy
 * but no current bank carries distractor-level tags, so classify()
 * never returns it — that restraint is the feature.
 *
 * COMP2-2: the autopsy is a titled, saveable, printable artifact; the
 * latest snapshot per cert is kept under pd_autopsy_<cert> for the
 * profile's library shelf.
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

/** Desks whose real exams are open-book (ICC FI-I/FI-II, NFPA CFI-I). */
// M-2 segregation scoping (Games Coverage & Segregation Audit, Oct 18,
// 2026): the lookup fix-pointer's content shelf is the ICC IFC/IBC lookup
// set, so the class may fire only for fi1/fi2. CFI is excluded until the
// rank-23 CFI (1030) re-base gives the CFI desk its own shelf — the
// segregation holds by construction here, not by flag coincidence.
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
  stage: number;
  due: string;
  misses: number;
  lastDay: string;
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

export function loadMissStore(): MissStore {
  if (typeof window === "undefined") return {};
  try {
    return (JSON.parse(localStorage.getItem(MISS_STORE_KEY) ?? "null") as MissStore) || {};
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

/** The IBS-5 feed. Returns the number of NEW entries added. */
export function addMisses(items: MissItem[], today: string): number {
  if (!items.length) return 0;
  const store = loadMissStore();
  let added = 0;
  for (const it of items) {
    const k = keyOf(it.cert, it.qid);
    const prev = store[k];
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
      stage: 0,
      due: addDays(today, 1),
      misses: prev ? (prev.misses || 1) + 1 : 1,
      lastDay: today,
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

export type ReviewOutcome = "advanced" | "graduated" | "early" | "rearmed" | "missing";

/** A re-answer inside the miss-deck review run — the RD-3 ladder. */
export function reviewAnswer(
  store: MissStore,
  key: string,
  correct: boolean,
  today: string,
): ReviewOutcome {
  const e = store[key];
  if (!e) return "missing";
  let out: ReviewOutcome;
  if (!correct) {
    e.stage = 0;
    e.due = addDays(today, 1);
    out = "rearmed";
  } else if (e.due && e.due <= today) {
    if (e.stage >= 2) {
      delete store[key];
      out = "graduated";
    } else if (e.stage === 1) {
      e.stage = 2;
      e.due = addDays(today, 7);
      out = "advanced";
    } else {
      e.stage = 1;
      e.due = addDays(today, 3);
      out = "advanced";
    }
  } else {
    out = "early";
  }
  saveMissStore(store);
  return out;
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
    return v ? (JSON.parse(v) as AutopsySnapshot) : null;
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

/** The tutor pre-load text (GF-2) — Desk Check language throughout. */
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
