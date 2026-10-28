import type { Question } from "./types";

/** mulberry32 — byte-identical to lib/quizrun.ts's seededRandom. Inlined
 *  so this module stays import-light like lib/tei.ts (types only) and the
 *  mix-proof harness can exercise the real selection logic under Node's
 *  type stripping. */
function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * IBC Module — Phase 3 wiring (Oct 21, 2026). Pure selection logic for the
 * 2021 IBC module inside the FI-I / FI-II tracks, per the ruled design in
 * "IBC in FI-I and FI-II — Research and Design Brief" (§§1.2, 3.4, 3.6):
 *
 *  1. SIM BOOK-MIX — exam sims draw IBC items at FI-I 15% / FI-II 25% of
 *     the sim's questions, tolerance ±2 ITEMS. `assembleSimDraw` is the
 *     selection path; `mixCheck` reports a draw against the rule.
 *  2. SECTION QUIZZES — the module companion's 11 sections serve 5-item
 *     quizzes drawn from the approved pools (`assembleSectionQuiz`).
 *  3. MODULE TESTS — end-of-module tests, FI-I 20 Q / FI-II 25 Q, 100%
 *     pool items, territory-weighted to the brief's §1.4 map with
 *     Chapters 3 and 10 heaviest (`assembleModuleTest`).
 *
 * The approved pools (hidden_files/ibc-module-2026-10-21/pools, 96 of 96
 * eric-approved) are the ONLY item source for quizzes and tests; this
 * module never authors or edits an item. Data loading lives in
 * lib/ibc-data.ts so this file stays import-light (types only) and
 * the mix-proof harness (scripts/ibc-mix-proof.mjs) can exercise the real
 * selection logic under Node's type stripping — the tei-audit pattern.
 */

export type IbcCert = "fi1" | "fi2";

/** Design centers adopted in the brief §1.2 / Eric's ruling, Oct 21, 2026. */
export const IBC_SHARE: Record<IbcCert, number> = { fi1: 0.15, fi2: 0.25 };
/** Book-mix tolerance, in ITEMS (brief §3.2: "tolerance ±2" read as items). */
export const MIX_TOLERANCE_ITEMS = 2;
/** Exam sizes the sims mirror: Exam 66 = 60 Q, Exam 67 = 50 Q. */
export const SIM_COUNT: Record<IbcCert, number> = { fi1: 60, fi2: 50 };
/** Module practice-test sizes (brief §3.4). */
export const TEST_COUNT: Record<IbcCert, number> = { fi1: 20, fi2: 25 };
/** Items per section quiz (brief §3.4). */
export const QUIZ_COUNT = 5;
/** Module tests run at the real exams' pace: 2 minutes per question. */
export const SECONDS_PER_QUESTION = 120;
/** Canonical seed for the module tests: the assembled test is a stable,
 *  named set (presentation order is reshuffled per run by the client). */
export const MODULE_TEST_SEED = 20261021;

/* ------------------------------------------------------------------ */
/* Book labeling                                                       */
/* ------------------------------------------------------------------ */

/**
 * An item is an IBC item when it is a module pool item (id fi{1,2}-ibc-*)
 * or its citation names the IBC (shared "IFC/IBC" citations count as
 * IBC-cited, per the brief §2 census method). Every module item is
 * book-labeled in the bank and the sim report — no unlabeled dilution
 * (brief §3.7).
 */
export function isIBCItem(q: Pick<Question, "id" | "citation">): boolean {
  if (/^fi[12]-ibc-/.test(q.id)) return true;
  return q.citation != null && /\bIBC\b/.test(q.citation);
}

export function bookOf(q: Pick<Question, "id" | "citation">): "IBC" | "IFC/other" {
  return isIBCItem(q) ? "IBC" : "IFC/other";
}

export interface BookMix {
  total: number;
  ibc: number;
  pct: number; // 0–100, one decimal
}

export function bookMix(items: readonly Pick<Question, "id" | "citation">[]): BookMix {
  const ibc = items.filter(isIBCItem).length;
  return {
    total: items.length,
    ibc,
    pct: items.length > 0 ? Math.round((ibc / items.length) * 1000) / 10 : 0,
  };
}

export interface MixCheck {
  cert: IbcCert;
  count: number;
  targetIBC: number;
  observedIBC: number;
  deltaItems: number;
  withinTolerance: boolean;
}

/** The book-mix check: observed IBC count vs the ruled share's target. */
export function mixCheck(cert: IbcCert, items: readonly Question[]): MixCheck {
  const targetIBC = Math.round(items.length * IBC_SHARE[cert]);
  const observedIBC = items.filter(isIBCItem).length;
  const deltaItems = observedIBC - targetIBC;
  return {
    cert,
    count: items.length,
    targetIBC,
    observedIBC,
    deltaItems,
    withinTolerance: Math.abs(deltaItems) <= MIX_TOLERANCE_ITEMS,
  };
}

/* ------------------------------------------------------------------ */
/* Chapter + section mapping (brief §3.4; companions carry 11 sections) */
/* ------------------------------------------------------------------ */

/**
 * The IBC chapter an item tests, from its citation (§ number or Table
 * number → hundreds), with subsection-keyword fallbacks for the items
 * whose citations name a chapter in prose. Returns null only when
 * nothing resolves — the proof harness asserts that never happens for
 * the approved pools.
 */
export function chapterOf(q: Pick<Question, "citation" | "subsection">): number | null {
  const sub = (q.subsection ?? "").toLowerCase();
  // fi1-ibc-041 cites "Chapter 2 (definition, high-rise)" but tests the
  // Ch. 4 high-rise special occupancy — its subsection says so.
  if (sub.includes("high-rise")) return 4;
  const cit = q.citation ?? "";
  const sec = cit.match(/§\s*(\d{3,4})(?:\.\d+)?/);
  if (sec) return Math.floor(Number(sec[1]) / 100);
  const tab = cit.match(/Tables?\s+(\d{3,4})(?:\.\d+)?/);
  if (tab) return Math.floor(Number(tab[1]) / 100);
  if (sub.includes("classification")) return 3;
  if (sub.includes("incidental") || sub.includes("mixed occupancy") || sub.includes("height and area")) return 5;
  if (sub.includes("construction types")) return 6;
  if (sub.includes("rated assemblies")) return 7;
  if (sub.includes("interior finishes")) return 8;
  if (sub.includes("required installations")) return 9;
  if (sub.includes("means of egress")) return 10;
  if (sub.includes("accessibility")) return 11;
  if (sub.includes("special occupancies")) return 4;
  return null;
}

export interface IbcSection {
  id: string; // "s1".."s11"
  n: number;
  chapter: number | null; // null = framing section (no single chapter)
  titles: Record<IbcCert, string>;
}

/** The companion's 11 sections, both tracks (brief §3.4). Titles are the
 *  companions' own section headings per track. */
export const IBC_SECTIONS: IbcSection[] = [
  { id: "s1", n: 1, chapter: null, titles: { fi1: "Two books, one job", fi2: "Two books, one job" } },
  { id: "s2", n: 2, chapter: 3, titles: { fi1: "Classification: the system", fi2: "Classification — the system" } },
  { id: "s3", n: 3, chapter: 3, titles: { fi1: "The judgment calls: day care, care facilities, and the institutional splits", fi2: "Judgment calls (applied)" } },
  { id: "s4", n: 4, chapter: 4, titles: { fi1: "Special occupancies: awareness", fi2: "Special occupancies" } },
  { id: "s5", n: 5, chapter: 5, titles: { fi1: "Height, area, and mixed use: reading the envelope", fi2: "Height, area, and mixed use — applying the tables" } },
  { id: "s6", n: 6, chapter: 6, titles: { fi1: "Construction types: what the building is made of", fi2: "Construction types" } },
  { id: "s7", n: 7, chapter: 7, titles: { fi1: "Rated assemblies: walls, barriers, partitions", fi2: "Rated assemblies" } },
  { id: "s8", n: 8, chapter: 8, titles: { fi1: "Interior finishes: the surfaces fire meets first", fi2: "Interior finishes" } },
  { id: "s9", n: 9, chapter: 9, titles: { fi1: "Required installations: what must be built in", fi2: "Required installations" } },
  { id: "s10", n: 10, chapter: 10, titles: { fi1: "Means of egress, the design side", fi2: "Means of egress" } },
  { id: "s11", n: 11, chapter: 11, titles: { fi1: "Accessibility awareness: the inspector's Chapter 11", fi2: "Accessibility" } },
];

export function sectionById(id: string): IbcSection | undefined {
  return IBC_SECTIONS.find((s) => s.id === id);
}

/**
 * Which companion section an item belongs to. Chapter decides; within
 * Chapter 3, the subsection splits the system section (S2) from the
 * judgment-calls section (S3). Chapter 2 / unmapped items fall to S1
 * (the framing section) only when nothing else claims them.
 */
export function sectionForItem(q: Pick<Question, "citation" | "subsection">): string {
  const ch = chapterOf(q);
  const sub = (q.subsection ?? "").toLowerCase();
  if (ch === 3) return sub.includes("judgment") ? "s3" : "s2";
  if (ch != null && ch >= 4 && ch <= 11) return `s${ch}`;
  return "s1";
}

/** The feedback pointer every quiz/test review item carries (brief §3.4:
 *  feedback = the bank rationale + this companion section pointer). */
export function companionPointer(cert: IbcCert, q: Question): string {
  const s = sectionById(sectionForItem(q));
  if (!s) return "IBC Study Companion";
  return `IBC Study Companion §S${s.n} — ${s.titles[cert]}`;
}

/* ------------------------------------------------------------------ */
/* Deterministic picking helpers                                       */
/* ------------------------------------------------------------------ */

function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Largest-remainder allocation of `total` across weighted buckets. */
function allocate(total: number, weights: Map<string, number>): Map<string, number> {
  const out = new Map<string, number>();
  const keys = [...weights.keys()];
  const wSum = keys.reduce((a, k) => a + (weights.get(k) ?? 0), 0);
  if (total <= 0 || wSum <= 0) {
    for (const k of keys) out.set(k, 0);
    return out;
  }
  let assigned = 0;
  const remainders: { k: string; r: number }[] = [];
  for (const k of keys) {
    const exact = (total * (weights.get(k) ?? 0)) / wSum;
    const base = Math.floor(exact);
    out.set(k, base);
    assigned += base;
    remainders.push({ k, r: exact - base });
  }
  remainders.sort((a, b) => b.r - a.r || (a.k < b.k ? -1 : 1));
  for (let i = 0; assigned < total && i < remainders.length; i++, assigned++) {
    out.set(remainders[i].k, (out.get(remainders[i].k) ?? 0) + 1);
  }
  return out;
}

/**
 * Draw `count` items from a stratum, spread across its domains in
 * proportion to domain size (largest remainder), seeded within domain.
 * If the stratum is smaller than `count`, returns the whole stratum.
 */
function proportionalDraw(stratum: readonly Question[], count: number, rng: () => number): Question[] {
  if (count >= stratum.length) return shuffle(stratum, rng);
  const byDomain = new Map<string, Question[]>();
  for (const q of stratum) {
    const list = byDomain.get(q.domain) ?? [];
    list.push(q);
    byDomain.set(q.domain, list);
  }
  const weights = new Map([...byDomain.entries()].map(([d, list]) => [d, list.length]));
  const alloc = allocate(count, weights);
  const picked: Question[] = [];
  for (const [domain, list] of byDomain) {
    picked.push(...shuffle(list, rng).slice(0, alloc.get(domain) ?? 0));
  }
  return picked;
}

/* ------------------------------------------------------------------ */
/* (1) Sim book-mix enforcement                                        */
/* ------------------------------------------------------------------ */

export interface SimDraw {
  items: Question[];
  cert: IbcCert;
  count: number;
  targetIBC: number;
  ibcCount: number;
  /** True when the observed IBC count is the target (the draw enforces
   *  the target exactly; the ±2 tolerance is the CHECK's band for draws
   *  assembled elsewhere — e.g. a whole-bank serve). False only when the
   *  universe itself cannot supply the target (named in `note`). */
  exact: boolean;
  note: string | null;
}

/**
 * Assemble an exam sim under the book-mix rule. The IBC stratum is drawn
 * to the ruled share's target count exactly (clamped only by what the
 * universe can supply), the remainder from the non-IBC stratum; both
 * strata spread proportionally across their domains. Seeded — the same
 * seed always assembles the same sim.
 */
export function assembleSimDraw(args: {
  universe: readonly Question[];
  cert: IbcCert;
  count: number;
  seed: number;
}): SimDraw {
  const { universe, cert, count, seed } = args;
  const rng = seededRandom(seed);
  const ibcStratum = universe.filter(isIBCItem);
  const otherStratum = universe.filter((q) => !isIBCItem(q));
  const target = Math.round(count * IBC_SHARE[cert]);
  const ibcCount = Math.max(
    Math.max(0, count - otherStratum.length),
    Math.min(target, ibcStratum.length, count),
  );
  const note =
    ibcCount === target
      ? null
      : `Universe cannot supply the ${target}-item IBC target (IBC available ${ibcStratum.length}, non-IBC available ${otherStratum.length}, sim size ${count}); drew ${ibcCount}.`;
  const picked = [
    ...proportionalDraw(ibcStratum, ibcCount, rng),
    ...proportionalDraw(otherStratum, count - ibcCount, rng),
  ];
  return {
    items: shuffle(picked, rng),
    cert,
    count,
    targetIBC: target,
    ibcCount,
    exact: ibcCount === target,
    note,
  };
}

/* ------------------------------------------------------------------ */
/* (2) Section quizzes                                                 */
/* ------------------------------------------------------------------ */

export interface SectionQuiz {
  section: IbcSection;
  items: Question[];
  available: number;
  /** True when the pool holds fewer than QUIZ_COUNT items for the
   *  section — the quiz serves what exists and the hub says so. */
  short: boolean;
}

/** All pool items mapped to a section, in pool (id) order. */
export function itemsForSection(pool: readonly Question[], sectionId: string): Question[] {
  return pool.filter((q) => sectionForItem(q) === sectionId);
}

/**
 * The section's quiz: a canonical set of up to QUIZ_COUNT items, evenly
 * spread across the section's items when there are more than the quiz
 * holds (the sample's pickSpread pattern), stable across calls.
 */
export function assembleSectionQuiz(pool: readonly Question[], sectionId: string): SectionQuiz {
  const section = sectionById(sectionId) ?? IBC_SECTIONS[0];
  const all = itemsForSection(pool, sectionId);
  let items = all;
  if (all.length > QUIZ_COUNT) {
    items = [];
    for (let i = 0; i < QUIZ_COUNT; i++) {
      items.push(all[Math.floor((i * all.length) / QUIZ_COUNT)]);
    }
  }
  return { section, items, available: all.length, short: all.length < QUIZ_COUNT };
}

/* ------------------------------------------------------------------ */
/* (3) Module tests                                                    */
/* ------------------------------------------------------------------ */

/**
 * Territory weights for the module tests, from the brief §1.4 map:
 * Chapter 3 (classification + judgment calls) and Chapter 10 (egress
 * design values) heaviest; Chapter 4 is FI-II plan-review territory
 * (weight 2) and recognition-level at FI-I (weight 1). Chapters with no
 * pool items contribute nothing — their weight redistributes across the
 * chapters present, and the split is reported, never hidden.
 *
 * FI-II Chapter 1 carries an explicit weight of 1 (team-decides, Oct 25,
 * 2026; Eric's check-off standing): the Session-1 merge landed eight
 * Ch. 1–2 administration items into the FI-II pool, and Verify Pass 1
 * (Oct 25, Item 2 side-effect B) caught the module test drawing Ch. 1
 * through assembleModuleTest's unweighted-chapter default. The value
 * makes the de-facto draw explicit — behavior is unchanged (the mix
 * proof's FI-II split read Ch.1=1 before and after) — and the chapter
 * now stands in the ruled table where a ruling can see it.
 */
export const CHAPTER_WEIGHTS: Record<IbcCert, Partial<Record<number, number>>> = {
  fi1: { 2: 0.5, 3: 3, 4: 1, 5: 2, 6: 1.5, 7: 2, 8: 1, 9: 2, 10: 3, 11: 0.5 },
  fi2: { 1: 1, 2: 0.5, 3: 3, 4: 2, 5: 2, 6: 1.5, 7: 2, 8: 1, 9: 2, 10: 3, 11: 0.5 },
};

export interface ModuleTest {
  cert: IbcCert;
  items: Question[];
  count: number;
  timeLimitSec: number;
  /** Items drawn per IBC chapter (the autopsy axis). */
  chapterSplit: Record<number, number>;
  /** Chapters §1.4 weights but the pool cannot fill — named, not hidden. */
  unfilledChapters: number[];
}

export function assembleModuleTest(pool: readonly Question[], cert: IbcCert): ModuleTest {
  const count = TEST_COUNT[cert];
  const weights = CHAPTER_WEIGHTS[cert];
  const byChapter = new Map<number, Question[]>();
  for (const q of pool) {
    const ch = chapterOf(q);
    if (ch == null) continue;
    const list = byChapter.get(ch) ?? [];
    list.push(q);
    byChapter.set(ch, list);
  }
  const present = [...byChapter.keys()];
  const unfilledChapters = Object.keys(weights)
    .map(Number)
    .filter((ch) => (weights[ch] ?? 0) > 0 && !byChapter.has(ch));
  const wMap = new Map(present.map((ch) => [String(ch), weights[ch] ?? 1]));
  let alloc = allocate(count, wMap);
  // Cap each chapter at availability; redistribute any overflow.
  for (let pass = 0; pass < 8; pass++) {
    let overflow = 0;
    const capped = new Map<string, number>();
    for (const [k, v] of alloc) {
      const cap = byChapter.get(Number(k))?.length ?? 0;
      capped.set(k, Math.min(v, cap));
      overflow += v - Math.min(v, cap);
    }
    alloc = capped;
    if (overflow === 0) break;
    const room = present
      .filter((ch) => (alloc.get(String(ch)) ?? 0) < (byChapter.get(ch)?.length ?? 0))
      .map((ch) => String(ch));
    if (room.length === 0) break;
    const extra = allocate(overflow, new Map(room.map((k) => [k, weights[Number(k)] ?? 1])));
    for (const [k, v] of extra) alloc.set(k, (alloc.get(k) ?? 0) + v);
  }
  const rng = seededRandom(MODULE_TEST_SEED);
  const items: Question[] = [];
  const chapterSplit: Record<number, number> = {};
  for (const ch of present.sort((a, b) => a - b)) {
    const take = alloc.get(String(ch)) ?? 0;
    if (take <= 0) continue;
    items.push(...shuffle(byChapter.get(ch) ?? [], rng).slice(0, take));
    chapterSplit[ch] = take;
  }
  return {
    cert,
    items: shuffle(items, rng),
    count: items.length,
    timeLimitSec: items.length * SECONDS_PER_QUESTION,
    chapterSplit,
    unfilledChapters,
  };
}
