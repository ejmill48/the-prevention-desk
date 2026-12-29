import specJson from "../data/audit-activities/a2-08-first-year-mark.json";

/**
 * THE FIRST-YEAR MARK — the Rookie-Line cohort-line mechanic,
 * written ONCE here and parameterized per pack, so every
 * Rookie-Line pack (the ladder pack of record, and the SCBA +
 * Hose packs seated by A2-08) scores against the same mechanic,
 * and the next pack inherits it by passing its own thresholds.
 *
 * SPECIFICATION OF RECORD: the Division's A2-08 companion
 * (files/Audit Wave - A2-08 FIRST-YEAR MARK SPECIFICATION FOR
 * THE NEW PACKS (Division) - 2026-11-10.json · 3,141 B · sha256
 * ce4a9a40…) is copied BYTE-IDENTICAL at
 * data/audit-activities/a2-08-first-year-mark.json — ingested,
 * never re-authored. The rule, carried whole from the ladder
 * pack filing §5 (Division, Nov 6, 2026):
 *
 *   "The Mark is the score the end-of-first-year standard
 *   holds: a defined count out of the run's own items — never
 *   a percentage of a changing bank, never another learner's
 *   score. A run meets the Mark only whole: the mode's count
 *   threshold AND its zero-miss clauses both hold. On a miss,
 *   the missed clause is named on the results face."
 *
 * BUILD REQUIREMENTS, as the specification states them:
 *  1. Computed at run end from the run's own item record
 *     (counts, named zero-miss ids, the safety subtotal,
 *     per-item times) and stored with the run alongside
 *     percentage and personal best.
 *  2. The results face draws the Mark as a named line, the
 *     learner's position against it, and on a miss the missed
 *     clause named in words. (The run component's face; this
 *     module supplies the computation and the clause words.)
 *  3. Alternates (+ALT) rotate in only as one-for-one
 *     replacements inside their own family; the run size and
 *     the Mark's counts do not change; a rotated-in safety
 *     alternate carries the safety clause exactly as the item
 *     it replaced. (The run builder's act; the counts here
 *     are rotation-invariant by construction.)
 *  4. No threshold here is a corpus fact and none may be
 *     presented as one: the numbers are the Desk's design
 *     parameters, revisable by the Division on evidence from
 *     the built activities' re-audit — through PLI, not by
 *     silent edit. Faces that print the line carry that
 *     disclaimer in words.
 *
 * THE MECHANIC'S SHAPE — the ladder pack of record
 * (lib/lab-rookie.ts, PLI-checked Nov 6, 2026) states the
 * ladder's own FIRST_YEAR_MARK constant in this shape, and the
 * A2-08 specification restates the ladder's printed counts
 * accurately: recall 8 of 10 with designation keys LD-R02 ·
 * LD-R03 · LD-R06 clean; drill application + geometry 10 of
 * 12; safety 5 of 5 in the standard run (the sixth safety item
 * is the banked alternate); pace at least 13 of the standard
 * run's 17 scored items inside 15 seconds each. The SCBA and
 * Hose packs extend the same ratios to their run sizes:
 * safety beats of 6 (6 of 6, zero-miss) and drill runs of 18
 * (pace 15 of 18). Every pack's thresholds sit in its own
 * module (lib/a2-08-rookie-scba.ts · lib/a2-08-rookie-hose.ts)
 * as data in the shape below; this module holds only the
 * computation — one mechanic, re-audited as one mechanic.
 */

/* ------------------------------------------------------------------ */
/* The seated specification — the design parameters' source. The    */
/* pack modules' threshold constants are transcribed from it and    */
/* the seating harness asserts the two agree field by field.        */
/* ------------------------------------------------------------------ */

interface MarkSpecPack {
  recallMark: {
    count: string;
    zeroMiss: string[];
  };
  drillMark: {
    count: string;
    safetyClause: string;
    paceClause: string;
  };
}

export const FIRST_YEAR_MARK_SPEC = specJson as unknown as {
  "first-year-mark": {
    name: string;
    rule: string;
    appliesTo: Record<string, MarkSpecPack | Record<string, string>>;
    buildRequirements: string[];
    designParametersNote: string;
  };
};

/* ------------------------------------------------------------------ */
/* The mechanic — thresholds as data, grading as one function.      */
/* ------------------------------------------------------------------ */

export interface FirstYearMarkThresholds {
  /** The Mark's member-facing name, as the pack states it. */
  name: string;
  recall: {
    /** Correct answers the count clause asks. */
    count: number;
    /** Items in the recall run. */
    of: number;
    /** Item ids that must ALL be answered correctly (zero-miss). */
    zeroMiss: string[];
  };
  drill: {
    /** Correct application + geometry answers the count asks. */
    count: number;
    /** Application + geometry items in the drill run (12). */
    of: number;
    /** Safety items the safety clause asks — all of them. */
    safetyCount: number;
    /** Safety items in the drill run. */
    safetyOf: number;
    /** Items that must fall inside the per-item pace. */
    paceCount: number;
    /** Scored items in the drill run the pace reads. */
    paceOf: number;
    /** The per-item pace, in seconds. */
    paceSeconds: number;
  };
}

/** One answered item in a run's own record. Families ride the
 *  pack's own letters: "R" recall · "A" application · "G"
 *  geometry · "S" safety — the ladder pack's family grain. */
export interface MarkRunAnswer {
  id: string;
  family: "R" | "A" | "G" | "S";
  correct: boolean;
  /** Seconds the learner spent on the item (the pace clause's
   *  input; recall runs record it too, unused by their clauses). */
  seconds: number;
}

/** The Mark computation, stored with the run alongside the
 *  percentage and the personal best. */
export interface MarkResult {
  pct: number;
  markMet: boolean;
  /** The missed clauses, named in words — empty when met. */
  missed: string[];
  /** The safety beat's subtotal, carried separately: "x of y". */
  safety: string;
  at: number;
}

/** Recall mode: the count clause AND every zero-miss key. A
 *  zero-miss key the run never served cannot fail the run —
 *  the ladder pack's run carries its keys on every attempt by
 *  construction, and a rotated run keeps them seated. */
export function gradeRecallMark(
  mark: FirstYearMarkThresholds,
  answers: MarkRunAnswer[],
): MarkResult {
  const M = mark.recall;
  const correct = answers.filter((a) => a.correct).length;
  const missed: string[] = [];
  if (correct < M.count)
    missed.push(`the count — ${correct} of ${M.of}, the Mark asks ${M.count}`);
  for (const id of M.zeroMiss) {
    const a = answers.find((x) => x.id === id);
    if (a && !a.correct)
      missed.push(`a zero-miss key — ${id} must be answered clean`);
  }
  return {
    pct: answers.length === 0 ? 0 : correct / answers.length,
    markMet: missed.length === 0,
    missed,
    safety: "",
    at: Date.now(),
  };
}

/** Drill mode: the application + geometry count, the safety
 *  beat as a zero-miss element (one missed safety item misses
 *  the Mark regardless of the run), and the pace clause over
 *  the run's scored items, safety included — the ladder
 *  filing's §5.3 ratio as the specification carries it. */
export function gradeDrillMark(
  mark: FirstYearMarkThresholds,
  answers: MarkRunAnswer[],
): MarkResult {
  const M = mark.drill;
  const ag = answers.filter((a) => a.family === "A" || a.family === "G");
  const agCorrect = ag.filter((a) => a.correct).length;
  const s = answers.filter((a) => a.family === "S");
  const sCorrect = s.filter((a) => a.correct).length;
  const pace = answers.filter((a) => a.seconds <= M.paceSeconds).length;
  const missed: string[] = [];
  if (agCorrect < M.count)
    missed.push(
      `the count — application + geometry ${agCorrect} of ${M.of}, the Mark asks ${M.count}`,
    );
  if (sCorrect < M.safetyOf)
    missed.push(
      `the safety beat — ${sCorrect} of ${M.safetyOf}; the Mark asks a clean safety run`,
    );
  if (pace < M.paceCount)
    missed.push(
      `the pace — ${pace} of ${M.paceOf} inside ${M.paceSeconds} seconds each, the Mark asks ${M.paceCount}`,
    );
  const correct = answers.filter((a) => a.correct).length;
  return {
    pct: answers.length === 0 ? 0 : correct / answers.length,
    markMet: missed.length === 0,
    missed,
    safety: `${sCorrect} of ${s.length}`,
    at: Date.now(),
  };
}
