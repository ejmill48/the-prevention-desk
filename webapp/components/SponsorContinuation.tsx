/**
 * The Sponsor Continuation block (§5.1) — the closing block of the
 * cohort AGGREGATE report only. Copy is DRAFT for Eric's pass at
 * the seat (single-sourced in lib/sponsor-continuation.ts) and the
 * block renders NOTHING unless the copy gate's flag is deliberately
 * set in the environment (PD_SPONSOR_CONTINUATION=1) — default OFF
 * in every runtime, and no deployment sets it. Mounted only by
 * components/CohortAggregateReport.tsx; never imported on the
 * candidate path.
 */
import {
  SPONSOR_BLOCK_LINES,
  SPONSOR_CONTINUATION_ENABLED,
  SPONSOR_HEADING,
} from "@/lib/sponsor-continuation";

export default function SponsorContinuation() {
  if (!SPONSOR_CONTINUATION_ENABLED) return null;
  const [opener, , seats, study, founding, closing] = SPONSOR_BLOCK_LINES;
  return (
    <div className="card sponsor-continuation">
      <p>
        <strong>{opener}</strong>
      </p>
      <h3>{SPONSOR_HEADING}</h3>
      <p>{seats}</p>
      <p>{study}</p>
      <p>{founding}</p>
      <p>{closing}</p>
    </div>
  );
}
