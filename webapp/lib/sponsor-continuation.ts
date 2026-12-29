/**
 * The Sponsor Continuation (§5.1 of the Continuation Pitch — Money
 * Pass, Oct 26, 2026): ONE closing offer block on the cohort
 * AGGREGATE report (lib/cohort-aggregate.ts), for the institution
 * that bought the cohort. Candidate reports never carry it — the
 * candidate's own continuation pitch is lib/continuation-pitch.ts,
 * a separate surface, and this module is imported by nothing on the
 * candidate path.
 *
 * COPY GATE (hard): every word below is DRAFT COPY FOR ERIC'S PASS
 * AT THE SEAT. The block is incapable of rendering in any default
 * state: SPONSOR_CONTINUATION_ENABLED is true only when the
 * environment variable PD_SPONSOR_CONTINUATION is exactly "1" — a
 * variable no deployment sets. It exists so the approval rigs can
 * prove placement; activation requires (a) Eric's pass on this copy
 * and (b) a deliberate sitting act that sets the variable in the
 * serving environment, on top of the pilot's own SEND HOLD (the
 * packet does not send until the site + app readiness gate clears).
 * The block additionally lives only on the dev-fenced internal
 * aggregate preview until a Stage 2 sponsor surface exists.
 *
 * PRICE BASIS (Sprint Price Reconciliation, Oct 26, 2026 — family
 * (b), the Diagnostic): standard seats $99/seat (6+) · $119/seat
 * (1–5) — the Q4 figures adopted Oct 25, 2026. The pilot figure
 * ($495) is the CURRENT cohort's terms and never prints here; the
 * retail family's $149 is a different product and never prints
 * here (reconciliation bleed guards). Study routes print at their
 * ruled figures (Guide $59 · System $99 — lib/products.ts). The
 * founding-pricing line prints because prices print (FOUNDING_LINE,
 * single-sourced in lib/continuation-pitch.ts).
 *
 * FENCES: labeled an offer in its first line · no outcome claims
 * (no pass rates, no readiness guarantee, no prediction) · no
 * urgency or scarcity (the closing line negates a deadline rather
 * than inventing one) · aggregate-only (this copy names no
 * candidate, no individual figure, no cohort member's data).
 */
import { FOUNDING_LINE } from "@/lib/continuation-pitch";

export { FOUNDING_LINE };

/** The render gate. Default OFF in every runtime; see header. */
export const SPONSOR_CONTINUATION_ENABLED =
  process.env.PD_SPONSOR_CONTINUATION === "1";

/* ── DRAFT COPY — FOR ERIC'S PASS AT THE SEAT ─────────────────── */

export const SPONSOR_OPENER =
  "Your cohort's results end here. What follows is an offer — skip it freely; nothing about this report changes either way.";

export const SPONSOR_HEADING = "FOR YOUR NEXT COHORT";

export const SPONSOR_SEATS_LINE =
  "When the next group is ready to measure, standard seats for the next cohort are $99 per seat for six or more seats, and $119 per seat for one to five.";

export const SPONSOR_STUDY_LINE =
  "If you want candidates studying ahead of their sprint, the Fire Inspector I study route — the Guide at $59 and the System at $99 — can be bought for them, built on the same citations their sprint used.";

export const SPONSOR_CLOSING =
  "Same measurement, same terms, whenever the next cohort is ready. There is no deadline on this page.";

/** The block's lines in render order (opener · heading · seats ·
 *  study · founding · closing). */
export const SPONSOR_BLOCK_LINES: readonly string[] = [
  SPONSOR_OPENER,
  SPONSOR_HEADING,
  SPONSOR_SEATS_LINE,
  SPONSOR_STUDY_LINE,
  FOUNDING_LINE,
  SPONSOR_CLOSING,
];
