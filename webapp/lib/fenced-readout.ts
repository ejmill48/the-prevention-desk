import { SIM_COUNT } from "./ibc";
import type { AttemptRecord } from "./types";

/**
 * The F-1 rider readout — ONE definition, imported by every load path
 * that feeds a readiness verdict (moved here Oct 26, 2026, Bureau
 * Stage 1 Cure Round 2 — the combined SF-1 + fieldlist_v2 cure — so
 * the member surface and the officer seam can never drift apart on
 * it; never copy this function).
 *
 * F-1 rider (seat ruling, Oct 25, 2026 — recompute on read; stored
 * attempts are never rewritten): a Timed Run attempt stored before the
 * grading fence carries the whole timed bank as its total (102) with
 * pct / scaled score computed over it. The run's own submitted set was
 * a full draw — every completed Timed Run submits one entry per drawn
 * question — so its size is the draw constant for the cert, and the
 * stored `correct` (which the defect never inflated) re-reads over
 * it: total, pct, and the sim scaled score (which grading.ts defines
 * as pct) recompute at this seam, so profile history and the tutor's
 * readiness see the fenced readout while the stored row stands as
 * written. Rows already at the draw size are post-fence and pass
 * through untouched. Per-domain denominators on pre-fence rows are
 * the bank's, not the run's — the run's per-domain composition was
 * never stored — so domain scores pass through as written (their
 * correct counts are exact); the cure record carries that disclosure.
 */
export function fencedReadout(r: AttemptRecord): AttemptRecord {
  if (r.mode !== "sim") return r;
  const draw = (SIM_COUNT as Record<string, number>)[r.cert];
  if (!draw || r.total === draw) return r;
  const pct = Math.round((r.correct / draw) * 100);
  return { ...r, total: draw, pct, scaledScore: pct };
}

