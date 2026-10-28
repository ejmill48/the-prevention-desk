/**
 * LOOKUP BENCHMARK — the aggregation machinery (Idea Run #7,
 * Oct 26, 2026). Pure math over CONSENTED benchmark rows; the
 * server reader (lib/lookup-benchmark.server.ts) is the only caller
 * and feeds it exclusively rows that an explicit opt-in wrote.
 *
 * DATA + CONSENT BASIS (of record): rows are the mini-check's
 * anonymous benchmark rows (lib/mini-diagnostic.server.ts →
 * `mini_benchmarks`, migration 0039; dev face: mini-benchmarks.json).
 * A row exists ONLY when a visitor, on the result screen, checks the
 * box — unchecked by default, no pre-ticked path — reading "Let the
 * Desk count my anonymous pace numbers in its published benchmarks —
 * no name, no email attached" and presses "Count my numbers"
 * (components/MiniDiagnostic.tsx). A decline, or the 24-hour prune,
 * purges the pending telemetry and writes NOTHING. The consent text
 * names published benchmarks expressly, so this aggregation is the
 * use the consent was given for. Rows carry no identity: item ids,
 * correctness, seconds, route, confidence — nothing else.
 *
 * SUPPRESSION LAW (the brief of record): a domain cell prints only
 * when at least CELL_FLOOR (10) distinct consented runs stand behind
 * it — the same floor the mini-check's own consent copy promises
 * ("any figure with fewer than ten runs behind it never prints").
 * Below the floor the cell renders its domain name and a suppressed
 * marker: NO statistic and NO run count.
 *
 * DIFFERENCING DISCIPLINE: the report carries NO totals of any kind
 * — no overall run count, no overall median, no cross-domain sums —
 * so a suppressed cell's figures cannot be recovered by subtracting
 * published cells from a published whole. A published cell's own run
 * count (≥ the floor by construction) is the only count that prints.
 * The harness proves: (a) the n=9 vs n=10 boundary, (b) published
 * cells are byte-identical whether a suppressed neighbour holds 0 or
 * 9 runs, (c) the report object contains no field from which a
 * suppressed cell's median or count could be derived.
 *
 * PACE DEFINITION (named, per the rail): a domain's pace is the
 * MEDIAN seconds across that domain's CORRECT answers in consented
 * runs — the same median-on-correct the diagnostic family's pace
 * profile reports — alongside the domain's accuracy (correct ÷
 * attempted items). Nothing here predicts anything; these are
 * descriptive aggregates of consented runs, full stop.
 */

export const CELL_FLOOR = 10;

export interface BenchItem {
  itemId: string;
  correct: boolean;
  timeSec: number;
}

export interface BenchRow {
  at: string;
  items: BenchItem[];
}

export type DomainResolver = (itemId: string) => string | null;

export interface BenchCell {
  domain: string;
  /** Distinct consented runs behind this cell — printed ONLY when
   *  the cell publishes; null while suppressed. */
  runs: number | null;
  medianTimeCorrectSec: number | null;
  accuracyPct: number | null;
  suppressed: boolean;
}

export interface BenchReport {
  /** empty = no consented rows at all · thin = rows exist but at
   *  least one domain cell is suppressed · ready = every domain
   *  cell publishes. */
  state: "empty" | "thin" | "ready";
  cells: BenchCell[];
}

function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[mid]
    : Math.round(((sorted[mid - 1] + sorted[mid]) / 2) * 10) / 10;
}

/**
 * Aggregate consented rows into pace-by-domain cells. `domains` is
 * the caller's canonical domain list (the Exam 66 weights record's
 * four) — every listed domain renders a cell in every state, so an
 * empty estate reads as four honest suppressed cells, never as a
 * fabricated table. Items whose id resolves to no listed domain are
 * ignored (they cannot be placed, so they cannot be counted).
 */
export function aggregateBenchmark(
  rows: readonly BenchRow[],
  domains: readonly string[],
  resolveDomain: DomainResolver,
): BenchReport {
  if (!rows.length) {
    return {
      state: "empty",
      cells: domains.map((domain) => ({
        domain,
        runs: null,
        medianTimeCorrectSec: null,
        accuracyPct: null,
        suppressed: true,
      })),
    };
  }

  const cells: BenchCell[] = domains.map((domain) => {
    const runsBehind = new Set<number>();
    const correctTimes: number[] = [];
    let attempted = 0;
    let correct = 0;
    rows.forEach((row, rowIdx) => {
      for (const item of row.items) {
        if (resolveDomain(item.itemId) !== domain) continue;
        runsBehind.add(rowIdx);
        attempted += 1;
        if (item.correct) {
          correct += 1;
          if (Number.isFinite(item.timeSec) && item.timeSec > 0) {
            correctTimes.push(item.timeSec);
          }
        }
      }
    });
    const runs = runsBehind.size;
    if (runs < CELL_FLOOR) {
      return {
        domain,
        runs: null,
        medianTimeCorrectSec: null,
        accuracyPct: null,
        suppressed: true,
      };
    }
    return {
      domain,
      runs,
      medianTimeCorrectSec: median(correctTimes),
      accuracyPct:
        attempted > 0 ? Math.round((correct / attempted) * 1000) / 10 : null,
      suppressed: false,
    };
  });

  return {
    state: cells.some((c) => c.suppressed) ? "thin" : "ready",
    cells,
  };
}
