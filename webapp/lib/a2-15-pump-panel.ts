import activityJson from "../data/audit-activities/a2-15-pump-panel-worked.json";

/**
 * A2-15 (Audit Wave, Batch 1) — "PUMP PANEL, WORKED": the
 * Driver/Operator hydraulics worked set — twelve problems
 * computed on the panel, each carrying its printed inputs, its
 * worked steps, its key, and three distractors each derived
 * from a NAMED slip. The worked form's discipline (from the
 * A-FI1-1 Occupant-Load Worked filing, the authoring
 * precedent): a distractor is a computation gone wrong in a
 * stated way — its derivation prints beside it — never a
 * random number; the steps are the teaching content and
 * render as worked, never collapsed to answer-only.
 *
 * CONTENT OF RECORD: the Division's staged artifact (files/
 * Audit Wave - A2-15 PUMP PANEL WORKED (Staged) -
 * 2026-11-10.json · 11,318 B · sha256 d4f778a0…) is copied
 * BYTE-IDENTICAL at
 * data/audit-activities/a2-15-pump-panel-worked.json —
 * ingested, never re-authored. Authoring record: Division,
 * Nov 10, 2026 (proposal of record: Full-Estate Audit Wave
 * Part 2 §1.3 A2-15; A-DO-1 in the slate).
 *
 * GROUND: the Driver/Operator bank (173,856 B · sha256
 * 6d58af04… · 120 items, read only, unmoved by this seating).
 * Every problem's factors are the bank's keyed factors and
 * nothing else — FL = C × Q² × L with C ∈ {15.5 · 2 · 0.8 ·
 * 0.2 · 0.08} · Q = 29.7 × d² × √NP · elevation 0.434 psi/ft
 * and the problem-stated 0.5 psi/ft given-gradient form ·
 * net = discharge − intake, on draft + the vacuum span at
 * ≈½ psi per in. Hg. Each problem's sourceItem resolves in
 * the bank; its bank item's `subsection` is the same
 * computation family the set's `kind` names at face grain
 * (friction-loss · nozzle-flow · pump-discharge-pressure ·
 * net-pump-pressure) — the family the bank itself files the
 * item under, at the artifact's hyphenated spelling.
 *
 * PLI's CHECK (Nov 10, 2026) sustains the set WHOLE: all 12
 * keys recompute from their printed inputs at PLI; all 36
 * distractor derivations reproduce under their named slips,
 * pairwise distinct, none equal to its key; the printed
 * factors are the bank's keyed set only. NOT HELD
 * (NH-PW-1…4) stands on the artifact's face with its
 * reasons: the wyed parallel-flow rule (explanation-grain
 * only) · relay PDP chains and residual/handoff figures ·
 * foam proportioning computations · appliance friction-loss
 * values. No problem keys any of them.
 *
 * THE G-34 BUILD CONTRACT, read here as the act requires:
 * this set's provenance is the BANK items its problems name
 * (sourceItem) — the items whose keyed computations the
 * problems work. The Driver/Operator ACADEMY companion
 * (files/Driver Operator Academy - ITEM SET (Companion
 * JSON) - AUTHORED DRAFT - 2026-11-07.json · 41,871 B ·
 * sha256 d386abb3…, read only, unmoved) is a different
 * stock — the academy's checks and its §4 examination pool —
 * and its `module` field carries the G-34 contract of
 * record (PLI's re-verification, Nov 10, 2026): `module`
 * means the item's SOURCE module — the module whose content
 * the item examines — NEVER the assessment module that
 * administers the pool (the M-1 defect: all 20 pool items
 * once stamped 14, the administering module's number). The
 * two stocks stand in no derivation relation: this set
 * prints no companion item and no module tag, and where any
 * future build joins set to companion, it reads provenance
 * in the contract's meaning or not at all.
 *
 * SERVING STATE: the set stands BUILT in the Lab at
 * /lab/pump-panel, HIDDEN behind LAUNCH_HIDDEN_LAB
 * (lib/launch-state.ts) inside the Lab batch gate as the
 * line stands — its route renders the honest withheld face
 * until the review chain's unhide act (deleting that entry)
 * restores it. Unhide is not this build's act.
 */

/* The artifact's input record is a formula plus its named
 * quantities — the panel prints every input before any key
 * is computed (the estate's rule: a bare constant never keys
 * a decision unless derivable from printed inputs). */
export type PumpPanelInputs = Record<string, string | number | undefined> & {
  /** The keyed formula the panel prints, where the problem
   *  carries one (net-pump-pressure problems print their
   *  gauges instead). */
  formula?: string;
};

export interface PumpPanelDistractor {
  value: string;
  /** The named slip, worked: the derivation that produces
   *  this wrong value from the problem's own inputs. */
  derivation: string;
}

export interface PumpPanelProblem {
  id: string;
  kind: string;
  /** The panel statement — the setup as the operator meets it. */
  panel: string;
  inputs: PumpPanelInputs;
  /** The worked steps, in order — the teaching content. */
  steps: string[];
  key: string;
  distractors: PumpPanelDistractor[];
  /** The bank item whose keyed computation this problem
   *  works (data/questions/driver-operator.json). */
  sourceItem: string;
}

export interface PumpPanelNotHeld {
  id: string;
  what: string;
  why: string;
}

export interface PumpPanelSet {
  form: string;
  ground: string;
  problems: PumpPanelProblem[];
  notHeld: PumpPanelNotHeld[];
}

export const PUMP_PANEL: PumpPanelSet = (
  activityJson as { "pump-panel-worked": PumpPanelSet }
)["pump-panel-worked"];

export const PUMP_PANEL_PROBLEMS: PumpPanelProblem[] = PUMP_PANEL.problems;

/** The four computation families, in the set's staged order
 *  of first appearance — the bank's own subsection families
 *  at the artifact's hyphenated grain. */
export const PUMP_PANEL_KINDS: string[] = [
  ...new Set(PUMP_PANEL_PROBLEMS.map((p) => p.kind)),
];

export function pumpPanelProblem(id: string): PumpPanelProblem | undefined {
  return PUMP_PANEL_PROBLEMS.find((p) => p.id === id);
}

/* ------------------------------------------------------------------ */
/* Scoring — deterministic, local (a training aid, never an           */
/* evaluation). Twelve scored elements, one per problem. The pick    */
/* set for every problem is the key plus its three distractors; a    */
/* pick grades as the KEY only when it is the key's text, and as    */
/* its NAMED SLIP when it is a distractor's text — the grader        */
/* distinguishes the slip answers from the key, and every element    */
/* returns a complete feedback object built from the artifact's      */
/* own fields (the worked steps · the slip's derivation · the        */
/* source item) — no text is authored here.                          */
/* ------------------------------------------------------------------ */

export interface PumpPanelPick {
  /** "key" — the keyed value; "slip" — a distractor's value;
   *  null — unanswered. */
  outcome: "key" | "slip" | null;
  /** The picked value's text, or null. */
  value: string | null;
  /** On a slip pick: the derivation that produced it — the
   *  named slip, worked. On the key: the key's own text. */
  derivation: string | null;
}

/** Grade one problem's pick (an option index into
 *  pumpPanelOptions(problem), or null). */
export function gradePumpPanelPick(
  problem: PumpPanelProblem,
  pick: number | null,
): PumpPanelPick {
  if (pick === null) return { outcome: null, value: null, derivation: null };
  const options = pumpPanelOptions(problem);
  const value = options[pick];
  if (value === undefined)
    return { outcome: null, value: null, derivation: null };
  if (value === problem.key)
    return { outcome: "key", value, derivation: problem.key };
  const slip = problem.distractors.find((d) => d.value === value);
  return {
    outcome: "slip",
    value,
    derivation: slip ? slip.derivation : null,
  };
}

/** The pick set in the artifact's own seat order — the key
 *  first, then the three distractors as staged. Presentation
 *  order is the consuming component's act (the A2-08
 *  key-position conform's lesson: position is presentation,
 *  graded against the text, never the seat). */
export function pumpPanelOptions(problem: PumpPanelProblem): string[] {
  return [problem.key, ...problem.distractors.map((d) => d.value)];
}

export interface PumpPanelFeedback {
  /** The keyed answer, restated from the artifact. */
  answer: string;
  /** Why it is right — the artifact's worked steps, in order. */
  explanation: string;
  /** The problem's bank source item id. */
  source: string;
  /** On a slip pick, the slip's derivation; on the key, the
   *  key's own text; null when unanswered. */
  slip: string | null;
}

export interface PumpPanelElementResult {
  id: string;
  right: boolean;
  outcome: "key" | "slip" | null;
  feedback: PumpPanelFeedback;
}

export interface PumpPanelScore {
  right: number;
  total: number;
  pct: number;
  band: string;
  results: PumpPanelElementResult[];
}

/** The Lab's standing score bands (Training Library spec of record). */
export function pumpPanelBand(pct: number): string {
  if (pct >= 90) return "Mastered";
  if (pct >= 80) return "Proficient";
  if (pct >= 70) return "Developing";
  return "Needs review";
}

export function scorePumpPanel(input: {
  /** Chosen option index per problem (into
   *  pumpPanelOptions(problem)), or null per problem. */
  picks: (number | null)[];
}): PumpPanelScore {
  const results: PumpPanelElementResult[] = PUMP_PANEL_PROBLEMS.map(
    (problem, i) => {
      const graded = gradePumpPanelPick(problem, input.picks[i] ?? null);
      return {
        id: problem.id,
        right: graded.outcome === "key",
        outcome: graded.outcome,
        feedback: {
          answer: problem.key,
          explanation: problem.steps.join(" · "),
          source: problem.sourceItem,
          slip: graded.derivation,
        },
      };
    },
  );

  const right = results.filter((r) => r.right).length;
  const total = results.length;
  const pct = total === 0 ? 0 : Math.round((right / total) * 100);
  return { right, total, pct, band: pumpPanelBand(pct), results };
}

/** The set's problems grouped by computation family, staged
 *  order preserved inside each family — the worked face's
 *  table of contents. */
export function pumpPanelByKind(): { kind: string; problems: PumpPanelProblem[] }[] {
  return PUMP_PANEL_KINDS.map((kind) => ({
    kind,
    problems: PUMP_PANEL_PROBLEMS.filter((p) => p.kind === kind),
  }));
}
