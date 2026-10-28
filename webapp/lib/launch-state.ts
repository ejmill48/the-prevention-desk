/**
 * Launch-state removals — Gate-Off Readiness Ledger (Oct 26, 2026),
 * under the Launch Completeness Law (Eric, Oct 23, 2026): at
 * gate-off, no blueprint / "coming soon" / not-ready state may
 * serve. Every entry here names its census item and the FINISH that
 * restores it. A listed surface renders the designed soft-404 and
 * its doors come off the hubs — the surface is ABSENT at launch,
 * never a placeholder. When a FINISH lands (an accuracy pass, a
 * build), deleting the entry restores the surface; each consuming
 * file carries the same note at its gate.
 */

/** Lab games whose content awaits Eric's accuracy pass
 *  (census items 15, 17, 18, 19, 20). FINISH = the batch pass for
 *  that game; the sets/shells/chains are built and stay in tree. */
export const LAUNCH_HIDDEN_LAB: ReadonlySet<string> = new Set([
  "mark-stem",
  "clear-path",
  "right-hospital",
  "fix-the-work",
  "name-that-knot",
]);

/** Desks whose study plan is LIVE (rendered + linked).
 *  FI-II's 8-Week Tour is live today. FI-I and CFI plans are
 *  written and restore the moment Eric's accuracy pass lands
 *  (census items 9–10): add the slug here AND flip
 *  isStudyPlanDraftLive in lib/study-plan-drafts.ts in the same
 *  change. FF-I / FF-II / EMT have no plan yet (census item 11) —
 *  their desks carry no plan section at launch. */
export const STUDY_PLAN_LIVE: ReadonlySet<string> = new Set(["fi2"]);
