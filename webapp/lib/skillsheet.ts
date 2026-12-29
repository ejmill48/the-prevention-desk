/**
 * Desk Skill Sheets — data schema (PR-2, Oct 18, 2026).
 *
 * The machine form of the Desk Skill Sheet template (design:
 * files/Practicals - Process Dossiers and Section Design - 2026-10-17.md
 * §2a; template record: files/practicals/Desk Skill Sheet Template and
 * Batch Pipeline - 2026-10-18.md). Every Desk skill sheet on every
 * surface (static site, app, webapp) renders from a record of this
 * shape; the static/app surfaces consume the same fields through the
 * HTML template in files/practicals/template/.
 *
 * House law carried in the type itself:
 *  - ORIGINAL Desk teaching content only. `jprRef` is a citation (the
 *    standard's section number), never reproduced standard text.
 *  - Sheets are SELF-CRITIQUE instruments (F-1): a station "clears"
 *    as a PRACTICE standard on two consecutive clean self-scored reps
 *    (CLEAR_RULE). No field on this record can express a readiness
 *    verdict, an evaluation result, or a certification of competence —
 *    that absence is deliberate.
 *  - `status` gates publication: a sheet renders on a live surface
 *    only when status is "passed" (the founder's accuracy pass, per batch).
 *    Drafts live in files/practicals/drafts/ and never reach a route.
 *  - `officialPointer` is mandatory: every sheet points the candidate
 *    at their jurisdiction's real grading instrument.
 */

export type SkillSheetStatus = "draft" | "in-pass" | "passed";

export interface SkillStep {
  /** The step, in performance order, plain language, checkable. */
  text: string;
  /** Evaluator cue: what a clean rep of this step looks like. */
  cue: string;
}

export interface SkillSheet {
  /** Stable id, e.g. "hma-1". Matches the official station's short name. */
  id: string;
  /** Desk key, e.g. "hazmat-awareness". */
  desk: string;
  /** Station name as printed, e.g. "HMA 1 — Recognition, Identification, and Notification". */
  station: string;
  /** JPR/competency citation only, e.g. "NFPA 470 §5.2.1 · §5.4.1". */
  jprRef: string;
  /** Governing-framework edition note, printed unblurred where two
   *  editions are in play (e.g. a state packet keyed to an earlier
   *  edition of the standard than the current one). */
  editionNote?: string;
  /** §2a.2 — one sentence: what a clean rep proves. */
  objective: string;
  /** §2a.3 — setup & conditions: gear/scenario to arrange (or visualize). */
  setup: string[];
  /** §2a.4 — evaluator-style step sequence, the sheet's spine. */
  steps: SkillStep[];
  /** §2a.5 — critical-fail traps, called out BEFORE the self-score:
   *  safety stops and station-ending errors to rehearse against. */
  traps: string[];
  /** §2a.7 — drill prescription slot: the 10-minute drill attached to
   *  this station's most common break. `drillId` links the companion
   *  drill where one exists (e.g. the ERG Lookup Drill). */
  drill: { text: string; drillId?: string };
  /** §2a.8 — the official-packet pointer, one line, mandatory. */
  officialPointer: { text: string; href?: string };
  /** Publication gate. Only "passed" sheets may render live. */
  status: SkillSheetStatus;
  /** Batch id from the authoring pipeline, e.g. "PR-3". */
  batch: string;
}

/** F-1 practice standard, stated once and used everywhere: a station
 *  clears (practice standard only) on two consecutive clean reps. */
export const SKILL_CLEAR_RULE =
  "A station clears — as a practice standard, never as an evaluation — only on two consecutive clean self-scored reps.";

/** The Skills Check framing line (F-1 design law), printed on every
 *  sheet so no sheet can be mistaken for a readiness verdict. */
export const SKILL_FRAMING =
  "Skills Check is structured self-critique against a rubric. It is not an evaluation, not a readiness verdict for a live skills exam, and not a certification of competence. Evaluators evaluate; the Desk prepares.";
