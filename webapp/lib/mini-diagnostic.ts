import { seededShuffle, WEIGHTS_66_2021 } from "./diagnostic";
import type { Question } from "./types";

/**
 * The 10-question mini-check — the Diagnostic program's compounding
 * ring, item 1 (package §16; design: files/Mini-Diagnostic - Ring 1 -
 * Design - 2026-10-26.md; RULED CREATE by Eric, Oct 26, 2026, with the
 * gate-exemption door decided in the same ruling).
 *
 * Ten timed items from the Stage 1 engine's live FI-I pool
 * (diagnosticPool(), 139 unique), domain mix approximating the Exam
 * 66 outline at n=10 — labeled approximate wherever it shows, never
 * the diagnostic's form quotas. The draw is seeded per visitor
 * session: the same token always draws the same ten, so a resumed
 * visit is the same instrument.
 *
 * This module is the pure half (draw + mix). Sessions, sanitizing,
 * grading, and the consented benchmark rows live in
 * lib/mini-diagnostic.server.ts, on the Stage 1 server patterns:
 * no answer key ever reaches the browser, a session grades once.
 */

export const MINI_SIZE = 10;
export const MINI_BUDGET_SEC = 120; // the standard Exam 66 pace — no selector on the mini

/** The approximate n=10 mix (Exam 66 shares at funnel scale). */
export const MINI_MIX: Record<string, number> = {
  "General Inspection Administration": 2,
  "General Provisions for Fire Safety": 5,
  Occupancies: 2,
  "Regulated Materials and Processes": 1,
};

export interface MiniDraw {
  items: Question[];
  /** The mix actually drawn (domain → count), approximations and all. */
  mix: Record<string, number>;
}

/** Seeded draw at the MINI_MIX quotas. A domain short of its quota
 *  fills from the other domains' leftovers in outline order (the
 *  assembly rule's small-scale twin); the final order is a seeded
 *  shuffle of the picked set, so domains interleave. */
export function drawMiniItems(pool: readonly Question[], seed: string): MiniDraw {
  const domains = Object.keys(WEIGHTS_66_2021.shares);
  const byDomain = new Map<string, Question[]>();
  for (const d of domains) byDomain.set(d, []);
  for (const q of pool) {
    const list = byDomain.get(q.domain);
    if (list) list.push(q);
  }
  const picked: Question[] = [];
  const leftovers: Question[] = [];
  const mix: Record<string, number> = {};
  let shortfall = 0;
  for (const d of domains) {
    const shuffled = seededShuffle(byDomain.get(d)!, `${seed}:${d}`);
    const take = Math.min(MINI_MIX[d] ?? 0, shuffled.length);
    picked.push(...shuffled.slice(0, take));
    leftovers.push(...shuffled.slice(take));
    mix[d] = take;
    shortfall += (MINI_MIX[d] ?? 0) - take;
  }
  if (shortfall > 0 && leftovers.length) {
    const fill = seededShuffle(leftovers, `${seed}:fill`).slice(0, shortfall);
    picked.push(...fill);
    for (const q of fill) mix[q.domain] = (mix[q.domain] ?? 0) + 1;
  }
  return { items: seededShuffle(picked, `${seed}:order`), mix };
}
