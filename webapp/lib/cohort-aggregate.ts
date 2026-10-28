/**
 * Cohort AGGREGATE computation for the Diagnostic (spec §8.1's
 * aggregate picture; §5.1 sponsor continuation attaches here).
 *
 * VERIFIED STATE (Sponsor Continuation 5.1 build, Oct 26, 2026):
 * the Diagnostic as built is candidate-only (Stage 1). The cohort
 * workspace + Cohort Readiness Report generator are spec §12 Stage 2
 * and UNBUILT; the Pilot Packet §1 aggregate ("the organization
 * receives the cohort picture in aggregate") is a packet promise with
 * no surface behind it. This module is the MINIMUM honest aggregate:
 * a pure function over stored per-candidate sessions (the profiles
 * are computed at grade time and stored — lib/diagnostic.server.ts)
 * that returns ONLY cohort-level statistics. It is the aggregate
 * form itself that is the privacy boundary: the output type has no
 * field that can carry a candidate's name, id, seed, per-candidate
 * profile, leak, or fix packet, and this module never reads them
 * into its result.
 *
 * FENCES CARRIED (spec §8.3 + §9 + §13):
 *  - Aggregate only, with n, dates, and method stated (the
 *    methodology block below travels with every result).
 *  - Any figure — subset cell (per-domain, per-quadrant,
 *    per-budget-mode) OR headline median — standing on fewer than
 *    CELL_FLOOR contributing candidates is suppressed: it carries
 *    no figure and (for cells) no count. Under Eric's validation
 *    gate (Oct 26, 2026) a sub-floor figure is a candidate leak
 *    (at n=1 the median IS the candidate). Enrolment/completion
 *    counts always print — §8.3 states n; they identify nobody.
 *  - §9: no raw-time comparison across differently-accommodated
 *    learners — time statistics are computed PER BUDGET MODE
 *    (partitioned by budgetSecPerQ), never pooled across modes.
 *    Accuracy (score) deltas are not time comparisons and pool.
 *  - Descriptive only: deltas of measured practice behaviour. No
 *    prediction, no readiness verdict on any person, no pass claim
 *    — the claims census in the harness asserts the strings.
 *
 * Produced WITHOUT Bureau machinery: the inputs are Diagnostic
 * sessions; the Bureau console (§8.1's neighbour program) is not on
 * this path. Sessions carry org/seat source-tag fields (migration
 * 0042) but this computation does not read them — grouping a real
 * cohort by its roster is Stage 2 / pilot-activation work, named in
 * the build record.
 *
 * VALIDATION-GATE CURES (QA independent attack, Oct 26, 2026):
 *  - V-1: the suppression fence lives IN THE DATA. An earlier cut
 *    nulled a suppressed cell's figure but left the true count in
 *    its `n` field — the contract printed in this header was false
 *    as coded. Now every cell type (domain · quadrant · time
 *    partition) nulls `n` on suppression; nothing in a suppressed
 *    cell carries the count, whatever field a future consumer
 *    reads. Unsuppressed cells keep `n` — the count at/above the
 *    floor is a legitimate published figure.
 *  - V-2(c): INPUT TEST. A session stands behind the measured /
 *    completed populations only when its stored profiles are
 *    non-degenerate (isDegenerateProfile, lib/diagnostic.ts): the
 *    aggregate never trusts that the submit path already filtered
 *    fabricated sessions out.
 *  - FIX-3 (Eric, Oct 26, 2026: "The sprint ends when final test
 *    is done or 14 days"): the same filter is the aggregate side
 *    of the interval seam. A session stands behind the COMPLETED
 *    population only when Form B's stored submission instant is
 *    strictly inside the window Form A opened (the one derivation
 *    in lib/diagnostic.ts — isFormBWithinSprintWindow). A stored
 *    Form B at/after the close (pre-rule or bypass-written)
 *    completes nothing here either; its Form A still counts as
 *    measured when non-degenerate, and the enrolment still counts.
 */
import {
  deltaProfile,
  isDegenerateProfile,
  isFormBWithinSprintWindow,
  type PaceProfile,
  type Quadrant,
} from "@/lib/diagnostic";

/** Subset-cell suppression floor (spec §8.3: any cell with n<10 is
 *  suppressed). Whole-cohort figures are not cells. */
export const CELL_FLOOR = 10;

/** The minimum session shape this computation consumes — a
 *  structural subset of DiagnosticSession (lib/diagnostic.server.ts).
 *  Deliberately does NOT include userId/seed: the aggregate layer
 *  never receives a candidate identifier. Callers strip to this
 *  shape before calling (the server reader does). */
export interface AggregateSessionInput {
  createdAt: string;
  budgetSecPerQ: number;
  formA: PaceProfile | null;
  formB: PaceProfile | null;
  /** Form A's stored submission instant — the instant the sprint
   *  window opened (FIX-3 input test). */
  formASubmittedAt: string | null;
  formBSubmittedAt: string | null;
}

export interface DomainCell {
  domain: string;
  /** Contributing candidates (both forms, this domain present);
   *  null while suppressed — a suppressed cell carries NO count
   *  in any field (validation gate V-1). */
  n: number | null;
  suppressed: boolean;
  /** Median score delta (points) across contributors; null when
   *  suppressed or no contributor carried a time-free figure. */
  pctDeltaMedian: number | null;
}

export interface QuadrantCell {
  quadrant: Quadrant;
  /** Completers standing in this quadrant; null while suppressed
   *  (validation gate V-1 — the count itself is fenced, not just
   *  the display field below). */
  n: number | null;
  suppressed: boolean;
  /** Count of completers in this Day 14 quadrant; null when
   *  suppressed (a suppressed cell leaks no count). */
  count: number | null;
}

export interface TimePartition {
  budgetSecPerQ: number;
  /** Contributors standing behind this partition; null while the
   *  partition is floor-suppressed (validation gate V-1). */
  n: number | null;
  /** True when the partition stands under CELL_FLOOR and its
   *  figure (and count) are suppressed like every other cell. */
  suppressed: boolean;
  /** Median of per-candidate median-time-on-correct deltas (s),
   *  within this budget mode only (§9 partition). */
  medianTimeDeltaSec: number | null;
}

export interface CohortAggregate {
  state: "empty" | "measured" | "complete";
  /** Sessions in the input set (enrolments). */
  nEnrolled: number;
  /** Candidates with a Day 0 (Form A) profile stored. */
  nMeasured: number;
  /** Candidates with both forms stored — the delta population. */
  nCompleted: number;
  /** Session window (ISO dates), from enrolment timestamps. */
  windowFrom: string | null;
  windowTo: string | null;
  /** Whole-cohort median score delta (points), completers only.
   *  Null when suppressed: under Eric's validation gate (Oct 26,
   *  2026) a delta figure whose population is under CELL_FLOOR can
   *  identify a candidate (at n=1 the median IS the candidate), so
   *  headline figures carry the §8.3 floor too. Counts of enrolment
   *  and completion always print — they are the cohort's own
   *  administrative facts, stated per §8.3 ("with n stated"). */
  medianPctDelta: number | null;
  headlineSuppressed: boolean;
  /** Time deltas partitioned by budget mode (§9) — never pooled. */
  timeByBudget: TimePartition[];
  /** Per-domain score-delta cells (subset cells — suppressed <10). */
  domains: DomainCell[];
  /** Day 14 quadrant distribution (subset cells — suppressed <10). */
  quadrants: QuadrantCell[];
  methodology: string[];
}

const QUADRANTS: Quadrant[] = ["fast-right", "slow-right", "fast-wrong", "slow-wrong"];

function median(xs: number[]): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function aggregateCohort(sessions: AggregateSessionInput[]): CohortAggregate {
  const nEnrolled = sessions.length;
  // INPUT TEST (V-2(c)): a stored profile carrying the degenerate
  // signature (nothing answered, no timing signal — the profile an
  // empty submission produces) never stands behind a population,
  // even if it reached storage before the submit-path floor or by
  // any other path. Enrolment counts above are unaffected: they
  // are administrative facts, not measurements.
  const measured = sessions.filter(
    (s) => s.formA && !isDegenerateProfile(s.formA),
  );
  const completed = sessions.filter(
    (s) =>
      s.formA &&
      s.formB &&
      !isDegenerateProfile(s.formA) &&
      !isDegenerateProfile(s.formB) &&
      // FIX-3 input test: Form B counts only inside the window
      // Form A opened — the aggregate never trusts that the
      // submit path already refused a late Form B.
      isFormBWithinSprintWindow(s.formASubmittedAt, s.formBSubmittedAt),
  );
  const nMeasured = measured.length;
  const nCompleted = completed.length;

  const stamps = sessions.map((s) => s.createdAt).filter(Boolean).sort();
  const windowFrom = stamps.length ? stamps[0].slice(0, 10) : null;
  const windowTo = stamps.length ? stamps[stamps.length - 1].slice(0, 10) : null;

  // Per-candidate deltas via the SAME function the candidate report
  // uses (lib/diagnostic deltaProfile) — one delta definition estate-
  // wide, never a parallel invention.
  const deltas = completed.map((s) => deltaProfile(s.formA!, s.formB!));
  const headlineSuppressed = nCompleted < CELL_FLOOR;
  const medianPctDelta = headlineSuppressed
    ? null
    : median(deltas.map((d) => d.pct));

  // §9 partition: time deltas grouped by the candidates' own budget
  // mode; a partition exists per mode present among completers.
  const byBudget = new Map<number, number[]>();
  completed.forEach((s, i) => {
    const t = deltas[i].medianTimeCorrectSec;
    if (t === null) return;
    const arr = byBudget.get(s.budgetSecPerQ) ?? [];
    arr.push(t);
    byBudget.set(s.budgetSecPerQ, arr);
  });
  const timeByBudget: TimePartition[] = [...byBudget.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([budgetSecPerQ, xs]) => {
      // A partition is a subset cell: under the floor its figure
      // suppresses like every other cell (§8.3 + validation gate)
      // — and its count nulls with it (V-1: the fence is in the
      // data, not in each consumer's discipline).
      const suppressed = xs.length < CELL_FLOOR;
      return {
        budgetSecPerQ,
        n: suppressed ? null : xs.length,
        suppressed,
        medianTimeDeltaSec: suppressed ? null : median(xs),
      };
    });

  // Per-domain score-delta cells (subset cells; suppressed <10).
  const domainNames = new Set<string>();
  deltas.forEach((d) => Object.keys(d.byDomain).forEach((k) => domainNames.add(k)));
  const domains: DomainCell[] = [...domainNames].sort().map((domain) => {
    const xs = deltas
      .map((d) => d.byDomain[domain])
      .filter((c) => c !== undefined)
      .map((c) => c.pct);
    const suppressed = xs.length < CELL_FLOOR;
    return {
      domain,
      n: suppressed ? null : xs.length,
      suppressed,
      pctDeltaMedian: suppressed ? null : median(xs),
    };
  });

  // Day 14 quadrant distribution (subset cells; suppressed <10).
  const quadrants: QuadrantCell[] = QUADRANTS.map((q) => {
    const n = completed.filter((s) => s.formB!.quadrant === q).length;
    const suppressed = n < CELL_FLOOR;
    return {
      quadrant: q,
      n: suppressed ? null : n,
      suppressed,
      count: suppressed ? null : n,
    };
  });

  const methodology: string[] = [
    `Cohort of ${nEnrolled} enrolment${nEnrolled === 1 ? "" : "s"}; ${nMeasured} measured at Day 0; ${nCompleted} completed both forms. Only candidates with both forms stored — Form B submitted inside the sprint's 14-day window — stand behind the deltas.`,
    windowFrom
      ? `Enrolment window: ${windowFrom} to ${windowTo}.`
      : "No enrolments in the window.",
    "Figures are medians of per-candidate Day 0 → final form changes in measured practice behaviour: score (percentage points) and, within each pacing budget mode, median time on correct answers. Time figures are never pooled across different budget modes.",
    `Any figure — headline or breakdown cell — standing on fewer than ${CELL_FLOOR} candidates is suppressed: below that floor a figure can identify a candidate, so it prints no figure and no count. Enrolment and completion counts always print; they are the cohort's own administrative facts.`,
    "This report describes practice behaviour. It is not a prediction of any exam result, and no readiness verdict on any individual is made or implied.",
  ];

  return {
    state: nCompleted > 0 ? "complete" : nMeasured > 0 ? "measured" : "empty",
    nEnrolled,
    nMeasured,
    nCompleted,
    windowFrom,
    windowTo,
    medianPctDelta,
    headlineSuppressed,
    timeByBudget,
    domains,
    quadrants,
    methodology,
  };
}
