import { seededShuffle, type DrawBasis } from "./diagnostic";
import { gaugeMix, gaugePool, GAUGE_SIZE } from "./gauge";
import { bankFor, SAMPLE_PACK_IDS } from "./questions";
import type { CertSlug, Question } from "./types";

export type { DrawBasis };

/**
 * MEASUREMENT INTEGRITY (Annex #11, seat dispositions Nov 1, 2026 —
 * consolidating Annex #8's item-overlap requirement with Annex #11's
 * Gauge-contamination catch): the instruments (the Gauge, the 66
 * Sprint) draw from the same banks candidates practice on, so an
 * unguarded re-measurement can grade rehearsal instead of readiness.
 * This module is the pure half of the cure:
 *
 *  · THE RESERVE — a slice of each Gauge track's pool is held out of
 *    practice circulation entirely, so a re-measurement draw can run
 *    on items the candidate could not have practiced. Sized below;
 *    where a bank is too small to hold a full reserve without
 *    starving practice, the reserve is what the arithmetic allows
 *    and the shortfall is NAMED (reserveShortfall), never skipped.
 *  · UNSEEN-FIRST ORDERING — draws rank items the candidate has not
 *    met (in graded practice, or in an earlier instrument run)
 *    ahead of seen items, reserve items ahead within the unseen:
 *    [unseen ∩ reserve] → [unseen] → [seen ∩ reserve] → [seen].
 *    Seen items enter only when the unseen pool cannot fill the
 *    draw — the ordering never changes a draw's size, mix rule, or
 *    scoring, only which items fill it.
 *  · THE DRAW BASIS — every instrument draw records how its items
 *    split across those tiers (DrawBasis), so the results face can
 *    state what the score was drawn from, in numbers the machinery
 *    actually counted.
 *
 * The server half (the per-candidate exposure reads + the practice
 * serving exclusions) lives in lib/measurement.server.ts.
 */

/** The tracks that carry a reserve: the Gauge's five. The Sprint's
 *  pool is the FI-I pool, so FI-I's reserve serves both instruments. */
export const RESERVE_TRACKS: readonly CertSlug[] = ["ff1", "ff2", "emt", "fi1", "fi2"];

/**
 * The reserve sizing rule: at most one full draw (a re-measurement
 * never needs more clean items than a draw consumes), and never so
 * much that the practice pool falls below one full draw — practice
 * must always be able to field a Gauge-sized set of its own.
 *   reserve = min(drawSize, poolSize − drawSize), floored at 0.
 */
export function reserveSizeFor(poolSize: number, drawSize = GAUGE_SIZE): number {
  return Math.max(0, Math.min(drawSize, poolSize - drawSize));
}

export interface ReserveRow {
  cert: CertSlug;
  /** The Gauge pool (single-answer items) the reserve is cut from. */
  pool: number;
  /** Pinned sample-pack items inside the pool: public by ruling, so
   *  never reserve candidates — they circulate no matter what. */
  packInPool: number;
  /** The reserve actually held out. */
  reserve: number;
  /** Items left in practice circulation (pool − reserve). */
  practicePool: number;
  /** Full-draw shortfall: how many items of a clean re-measurement
   *  draw of `drawSize` the reserve cannot cover (0 = a full clean
   *  re-draw is always fieldable). Named, never silent. */
  shortfall: number;
}

/** The reserve table over the live banks — computed, never pinned,
 *  so a bank edit re-derives it and the harness prints the current
 *  truth. */
export function reserveTable(drawSize = GAUGE_SIZE): ReserveRow[] {
  return RESERVE_TRACKS.map((cert) => {
    const pool = gaugePool(bankFor(cert));
    const pack = new Set(SAMPLE_PACK_IDS[cert] ?? []);
    const packInPool = pool.filter((q) => pack.has(q.id)).length;
    const reserve = reserveSizeFor(pool.length, drawSize);
    return {
      cert,
      pool: pool.length,
      packInPool,
      reserve,
      practicePool: pool.length - reserve,
      shortfall: Math.max(0, drawSize - reserve),
    };
  });
}

const reserveCache = new Map<CertSlug, ReadonlySet<string>>();

/**
 * The reserve item ids for a track: a deterministic stratified pick
 * from the Gauge pool — proportional domain quotas (the gaugeMix
 * rule at the reserve's size), seeded per domain — over the
 * candidates that are NOT pinned sample-pack items (the pack is
 * public by ruling and can never be held out). Derived from the
 * live bank on every boot; cached per process.
 */
export function reserveIdsFor(cert: CertSlug): ReadonlySet<string> {
  const hit = reserveCache.get(cert);
  if (hit) return hit;
  const pack = new Set(SAMPLE_PACK_IDS[cert] ?? []);
  const candidates = gaugePool(bankFor(cert)).filter((q) => !pack.has(q.id));
  const size = reserveSizeFor(gaugePool(bankFor(cert)).length);
  const quotas = gaugeMix(candidates, size);
  const byDomain = new Map<string, Question[]>();
  for (const q of candidates) {
    const list = byDomain.get(q.domain);
    if (list) list.push(q);
    else byDomain.set(q.domain, [q]);
  }
  const picked: string[] = [];
  const leftovers: Question[] = [];
  let dealt = 0;
  for (const d of Object.keys(quotas)) {
    const shuffled = seededShuffle(byDomain.get(d) ?? [], `reserve:${cert}:${d}`);
    const take = Math.min(quotas[d] ?? 0, shuffled.length);
    picked.push(...shuffled.slice(0, take).map((q) => q.id));
    leftovers.push(...shuffled.slice(take));
    dealt += take;
  }
  if (dealt < size && leftovers.length) {
    const fill = seededShuffle(leftovers, `reserve:${cert}:fill`).slice(0, size - dealt);
    picked.push(...fill.map((q) => q.id));
  }
  const out: ReadonlySet<string> = new Set(picked);
  reserveCache.set(cert, out);
  return out;
}

/** The tier helpers (DrawBasis · basisOf · tierPartition ·
 *  basisLine) live in lib/diagnostic.ts beside seededShuffle — the
 *  shared draw machinery both instruments and this module build
 *  on — and are re-exported here so measurement consumers import
 *  one module. */
export { basisOf, tierPartition, basisLine } from "./diagnostic";
