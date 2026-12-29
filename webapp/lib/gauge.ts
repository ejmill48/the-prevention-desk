import { basisOf, seededShuffle, tierPartition, type DrawBasis } from "./diagnostic";
import { isHeldFromSeatingBankItem } from "./questions";
import type { CertSlug, Question } from "./types";

/**
 * THE GAUGE (adopted at the seat, Oct 29, 2026, on Money's scoping —
 * files/New-Product Scoping - Two Fresh Shelf Offers - Money -
 * 2026-10-29.md, Offer 2, + the adoption addendum on the
 * price-of-record reference): a $29 self-serve diagnostic door, one
 * per live exam track. Fifty timed questions drawn from the track's
 * live bank, an automated score report mapped to the exam's domains,
 * and the track's study map. Self-serve end to end — no SME time:
 * if individualized SME time ever appears inside this product, its
 * price reopens (the D-3 discipline, carried from the scoping).
 *
 * This module is the pure half (tracks + draw + mix). Sessions,
 * sanitizing, and grading live in lib/gauge.server.ts, on the Stage 1
 * / mini-diagnostic server patterns: no answer key ever reaches the
 * browser, a session grades once, and the draw is seeded per session
 * so a resumed run is the same instrument.
 *
 * Assembly decisions of record (build record, Oct 29, 2026):
 *  - The draw takes SINGLE-ANSWER items only. The multi-select and
 *    ordering item types are Exam System material (the EMT System's
 *    own blurb says so); every Gauge bank still fields 50+ singles
 *    (FF-I 150 · FF-II 99 · EMT 130 · FI-I 139 · FI-II 56).
 *  - The domain mix is PROPORTIONAL to the bank's own domain
 *    distribution (largest-remainder quotas) — the report maps to
 *    the exam's domains as the live bank itself is weighted, and
 *    the mix prints on the report, approximations and all.
 *  - The clock is the estate's diagnostic pace of record — two
 *    minutes a question (lib/diagnostic.ts DIAG_BUDGET_SEC, the
 *    Exam 66 pace the mini-check also runs) — 100 minutes for the
 *    fifty, stated plainly on the face. The Gauge claims no other
 *    exam's clock.
 */

export const GAUGE_TRACKS: readonly CertSlug[] = ["ff1", "ff2", "emt", "fi1", "fi2"];

export function isGaugeTrack(value: string): value is CertSlug {
  return (GAUGE_TRACKS as readonly string[]).includes(value);
}

export const GAUGE_SIZE = 50;

/** Two minutes a question — the diagnostic pace of record. */
export const GAUGE_BUDGET_SEC_PER_Q = 120;
export const GAUGE_BUDGET_SEC = GAUGE_SIZE * GAUGE_BUDGET_SEC_PER_Q;

/** The Gauge's item pool: the bank's single-answer items, cited
 *  only (Inc224 — the held ff2-099 seats in no instrument draw;
 *  the reserve re-derives from this pool, so it cannot reserve
 *  the held item either). */
export function gaugePool(bank: readonly Question[]): Question[] {
  return bank.filter(
    (q) =>
      (!q.type || q.type === "single") &&
      q.answerIndex >= 0 &&
      q.options.length >= 2 &&
      !isHeldFromSeatingBankItem(q),
  );
}

/** Proportional domain quotas for a draw of `size` from `pool`:
 *  each domain's share of the pool, floored, with the remainder
 *  dealt by largest fractional part (ties by domain order). */
export function gaugeMix(pool: readonly Question[], size = GAUGE_SIZE): Record<string, number> {
  const counts = new Map<string, number>();
  for (const q of pool) counts.set(q.domain, (counts.get(q.domain) ?? 0) + 1);
  const domains = [...counts.keys()];
  const total = pool.length;
  if (total === 0) return {};
  const exact = domains.map((d) => ({ d, share: ((counts.get(d) ?? 0) / total) * size }));
  const mix: Record<string, number> = {};
  let dealt = 0;
  for (const { d, share } of exact) {
    mix[d] = Math.min(Math.floor(share), counts.get(d) ?? 0);
    dealt += mix[d];
  }
  const byRemainder = [...exact].sort((a, b) => b.share - Math.floor(b.share) - (a.share - Math.floor(a.share)));
  let i = 0;
  while (dealt < size && byRemainder.length > 0) {
    const { d } = byRemainder[i % byRemainder.length];
    if (mix[d] < (counts.get(d) ?? 0)) {
      mix[d] += 1;
      dealt += 1;
    }
    i += 1;
    if (i > byRemainder.length * 3 && dealt < size) break; // pool smaller than size — draw what's there
  }
  return mix;
}

export interface GaugeDraw {
  items: Question[];
  /** The mix actually drawn (domain → count). */
  mix: Record<string, number>;
  /** Annex #11 (Nov 1, 2026): the draw basis counted when an
   *  exposure was supplied; null for a draw made without one. */
  basis: DrawBasis | null;
}

/** Seeded stratified draw at the proportional quotas — the
 *  drawMiniItems shape at n=50: a domain short of its quota fills
 *  from the other domains' leftovers in bank order; the final order
 *  is a seeded shuffle so domains interleave.
 *
 *  Annex #11 unseen-first: when `exposure` is supplied, each
 *  domain's seeded order is tier-partitioned (unseen reserve →
 *  unseen → seen reserve → seen) before the quota picks, and the
 *  shortfall fill is partitioned the same way — seen items enter
 *  only where the unseen pool cannot fill the draw. Quotas, size,
 *  and determinism are unchanged: same seed + same sets, same
 *  draw. Without `exposure` the draw is byte-for-byte the
 *  pre-Annex construction. */
export function drawGaugeItems(
  pool: readonly Question[],
  seed: string,
  exposure?: { seenIds: ReadonlySet<string>; reserveIds: ReadonlySet<string> },
): GaugeDraw {
  const quotas = gaugeMix(pool);
  const byDomain = new Map<string, Question[]>();
  for (const q of pool) {
    const list = byDomain.get(q.domain);
    if (list) list.push(q);
    else byDomain.set(q.domain, [q]);
  }
  const picked: Question[] = [];
  const leftovers: Question[] = [];
  const mix: Record<string, number> = {};
  let shortfall = 0;
  for (const d of Object.keys(quotas)) {
    const shuffled = seededShuffle(byDomain.get(d) ?? [], `${seed}:${d}`);
    const ordered = exposure
      ? tierPartition(shuffled, exposure.seenIds, exposure.reserveIds)
      : shuffled;
    const take = Math.min(quotas[d] ?? 0, ordered.length);
    picked.push(...ordered.slice(0, take));
    leftovers.push(...ordered.slice(take));
    mix[d] = take;
    shortfall += (quotas[d] ?? 0) - take;
  }
  if (shortfall > 0 && leftovers.length) {
    const fillSeeded = seededShuffle(leftovers, `${seed}:fill`);
    const fillOrdered = exposure
      ? tierPartition(fillSeeded, exposure.seenIds, exposure.reserveIds)
      : fillSeeded;
    const fill = fillOrdered.slice(0, shortfall);
    picked.push(...fill);
    for (const q of fill) mix[q.domain] = (mix[q.domain] ?? 0) + 1;
  }
  return {
    items: seededShuffle(picked, `${seed}:order`),
    mix,
    basis: exposure ? basisOf(picked, exposure.seenIds, exposure.reserveIds) : null,
  };
}

export interface GaugeDomainRow {
  domain: string;
  asked: number;
  correct: number;
  /** Whole-percent correct within the domain. */
  pct: number;
}

export interface GaugeResult {
  cert: CertSlug;
  correct: number;
  total: number;
  /** Whole-percent correct overall. */
  pct: number;
  /** Per-domain rows, in the draw's mix order (bank order). */
  domains: GaugeDomainRow[];
  /** The weakest domains (lowest pct; ties by most asked), up to 3 —
   *  the head of the study map. */
  weakest: string[];
  /** The mix the run was drawn at (domain → count). */
  mix: Record<string, number>;
  elapsedSec: number | null;
  budgetSec: number;
  gradedAt: string;
  /** Annex #11 (Nov 1, 2026): the basis the run's draw was counted
   *  on — unseen / reserve / seen — persisted with the session so
   *  the results face states what the score was drawn from. Null
   *  on results graded before the field existed; never
   *  reconstructed after the fact. */
  basis: DrawBasis | null;
}
