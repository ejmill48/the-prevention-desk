/**
 * The cohort AGGREGATE report — aggregate form only (Sponsor
 * Continuation 5.1 build, Oct 26, 2026; computation in
 * lib/cohort-aggregate.ts). Renders cohort-level statistics and the
 * methodology block; there is no candidate row, name, or figure
 * anywhere in this component — the aggregate type it consumes has
 * no field that could carry one. The Sponsor Continuation block
 * (§5.1) closes the report when its copy gate is open; the report
 * above it is complete without it, exactly as the candidate report
 * is complete without its pitch block.
 */
import type { CohortAggregate } from "@/lib/cohort-aggregate";
import { CELL_FLOOR } from "@/lib/cohort-aggregate";
import SponsorContinuation from "@/components/SponsorContinuation";

function signed(n: number, unit: string): string {
  return `${n > 0 ? "+" : ""}${n}${unit}`;
}

export default function CohortAggregateReport({
  aggregate,
}: {
  aggregate: CohortAggregate;
}) {
  const a = aggregate;
  return (
    <div className="cohort-aggregate">
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Cohort picture — aggregate</h3>
        <p>
          {a.nEnrolled} enrolment{a.nEnrolled === 1 ? "" : "s"} · {a.nMeasured}{" "}
          measured at Day 0 · {a.nCompleted} completed both forms
          {a.windowFrom ? ` · enrolments ${a.windowFrom} to ${a.windowTo}` : ""}.
        </p>
        {a.state === "empty" ? (
          <p>
            No candidate in this cohort has a stored Day 0 profile yet, so there
            is nothing to aggregate. Nothing has been seeded or borrowed to
            fill this page — the figures appear when real completions stand
            behind them.
          </p>
        ) : a.headlineSuppressed ? (
          <p>
            Day 0 → final form deltas stand suppressed: fewer than {CELL_FLOOR}{" "}
            candidates have completed both forms, and below that floor a delta
            figure can identify a candidate. The counts above are the
            cohort&apos;s administrative facts; the deltas print when the
            floor is met.
          </p>
        ) : (
          <>
            <h4>Day 0 → final form — medians across the cohort</h4>
            <ul>
              <li>
                Score: {signed(Math.round(a.medianPctDelta ?? 0), " points")} (median
                change)
              </li>
              {a.timeByBudget.map((t) => (
                <li key={t.budgetSecPerQ}>
                  Median time on correct answers ({t.budgetSecPerQ}s per-question
                  budget):{" "}
                  {t.medianTimeDeltaSec !== null
                    ? `${signed(Math.round(t.medianTimeDeltaSec), "s")} (negative is faster)`
                    : `suppressed — fewer than ${CELL_FLOOR} candidates in this budget mode`}
                </li>
              ))}
            </ul>
            <h4>By domain — median score change</h4>
            <ul>
              {a.domains.map((d) => (
                <li key={d.domain}>
                  {d.domain}:{" "}
                  {d.suppressed
                    ? `suppressed — fewer than ${CELL_FLOOR} candidates behind this cell`
                    : `${signed(Math.round(d.pctDeltaMedian ?? 0), " points")}`}
                </li>
              ))}
            </ul>
            <h4>Day 14 pace quadrants — how the cohort finished</h4>
            <ul>
              {a.quadrants.map((q) => (
                <li key={q.quadrant}>
                  {q.quadrant}:{" "}
                  {q.suppressed
                    ? `suppressed — fewer than ${CELL_FLOOR} candidates in this cell`
                    : `${q.count} candidates`}
                </li>
              ))}
            </ul>
          </>
        )}
        <h4>How this was measured</h4>
        {a.methodology.map((m) => (
          <p key={m} className="cite">
            {m}
          </p>
        ))}
      </div>
      {/* The Sponsor Continuation (§5.1) closes the aggregate report —
          after the complete aggregate results above, which render
          unchanged whether or not the block's copy gate is open. */}
      <SponsorContinuation />
    </div>
  );
}
