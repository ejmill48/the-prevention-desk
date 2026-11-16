/**
 * The rep log's browser emitter (CURE-08, Oct 30, 2026) — the
 * client half of lib/rep-log.ts's grammar. The Skills Check surface
 * that goes live for the starter set calls this at the three points
 * of a rep's life:
 *   logRepEvent({ kind: "rep_opened", sheetId, pathway, mode })
 *     — when a member opens a station to run a rep;
 *   logRepEvent({ kind: "rep_completed", sheetId, pathway, mode,
 *                 outcome, breakSteps })
 *     — when the member scores the rep (breakSteps = the broken
 *       steps' NUMBERS only; the member's notes never leave the
 *       device — they are not a field of the grammar at all);
 *   logRepEvent({ kind: "drill_prescribed", sheetId, pathway,
 *                 drillId })
 *     — when the sheet's prescription slot assigns its drill.
 *
 * Fire-and-forget by design: a rep never waits on the log, and a
 * failed send (offline, signed out, the log unreachable) never
 * surfaces to the member — the device's own practice record is
 * theirs regardless; this log is the instrument's. The server
 * stamps the member key and the insider flag from the account;
 * nothing about identity is sent from here.
 */
import type { RepEventInput } from "./rep-log";

export function logRepEvent(input: RepEventInput): void {
  if (typeof window === "undefined") return;
  try {
    void fetch("/api/practicals/reps", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
      keepalive: true,
    }).catch(() => {
      /* the rep never waits on the log */
    });
  } catch {
    /* the rep never waits on the log */
  }
}
