import activityJson from "../data/audit-activities/a2-12-erg-walk.json";

/**
 * A2-12 (Audit Wave, Batch 1) — "THE ERG WALK, PERFORMED": the
 * Operations ERG lookup chain as a manipulable sequence in the
 * Lab's sequence kind. The learner is given one presented
 * identification and produces the walk in order; two branch steps
 * carry the routes the main line does not take; two closers score
 * the walk's two disciplines (the ERG fence, and the conflict).
 * Modes: learn · drill · recall.
 *
 * CONTENT OF RECORD: the Division's staged artifact (files/Audit
 * Wave - A2-12 THE ERG WALK PERFORMED (Staged) - 2026-11-10.json
 * · 6,803 B · sha256 6a545b56…) is copied BYTE-IDENTICAL at
 * data/audit-activities/a2-12-erg-walk.json — ingested, never
 * re-authored. Authoring record: Division, Nov 10, 2026 (proposal
 * of record: Full-Estate Audit Wave Part 2 §1.3 A2-12; A-HZO-1 in
 * the slate). Ground: the HazMat Operations bank (237,476 B ·
 * sha256 85fa939f… · read only, unmoved by this seating).
 *
 * PLI's CHECK (Nov 10, 2026) sustains the activity whole, on
 * terms this seating preserves exactly:
 *  - THE WORKED EXEMPLAR (ergw-e1) carries hazops-002's options
 *    and key BYTE-EQUAL to the bank's carriage — the one lawful
 *    seat for a guide number: inside the bank item's own
 *    performed statement, provenance on its face. No other guide
 *    number is keyed anywhere in the activity (NH-ERG-4).
 *  - THE CONFLICT CLOSER (erg-walk-k2) keys hazops-017's bank
 *    key BYTE-EQUAL.
 *  - THE ERG FENCE HOLDS ON THE FACE: no isolation or
 *    protective-action distance prints anywhere in the activity;
 *    Step 5 teaches the read and prints no value (NH-ERG-3).
 *  - NOT SPENT HONORED: hazops-015 and hazops-024 occur only
 *    inside the NOT HELD register below (NH-ERG-1 · NH-ERG-2),
 *    under Part 1 G-27's HMFR sitting dependency; no step,
 *    branch, or closer draws on either.
 *
 * SCOPE BOUNDARY: this seating builds the ERG Walk MECHANIC
 * only, as staged. Batch 3's dock scene (A2-18) carries the walk
 * by this mechanic but is NOT part of this release — it remains
 * behind Eric's photograph P-16 and is not built toward here.
 *
 * SERVING STATE: the activity stands BUILT in the Lab at
 * /lab/erg-walk, HIDDEN behind LAUNCH_HIDDEN_LAB
 * (lib/launch-state.ts) inside the Lab batch gate as the line
 * stands — its route renders the honest withheld face until the
 * review chain's unhide act (deleting that entry) restores it.
 * Unhide is not this build's act.
 */

export interface ErgWalkPack {
  id: string;
  kind: string;
  name: string;
  blurb: string;
  domain: string;
  pair: string;
  modes: string[];
}

export interface ErgWalkPresentedFact {
  id: string;
  kind: "presented_fact";
  level: string;
  fact: string;
  locus: string;
}

export interface ErgWalkStep {
  id: string;
  n: number;
  level: string;
  name: string;
  step: string;
  sourceItem: string;
  locus: string;
}

export interface ErgWalkExemplar {
  id: string;
  kind: "worked_exemplar";
  level: string;
  ask: string;
  key: string;
  options: string[];
  sourceItem: string;
  locus: string;
}

export interface ErgWalkBranch {
  id: string;
  kind: "branch";
  level: string;
  name: string;
  step: string;
  sourceItem: string;
  locus: string;
}

export type ErgWalkEntry =
  | ErgWalkPresentedFact
  | ErgWalkStep
  | ErgWalkExemplar
  | ErgWalkBranch;

/** The LabCloser shape, as staged: `app` is the application line
 *  (a string on this artifact — the closing verdict it prints). */
export interface ErgWalkCloser {
  id: string;
  q: string;
  o: string[];
  a: number;
  n: string;
  app: string;
  locus: string;
}

export interface ErgWalkNotHeld {
  id: string;
  what: string;
  why: string;
}

export interface ErgWalkActivity {
  pack: ErgWalkPack;
  steps: ErgWalkEntry[];
  closers: ErgWalkCloser[];
  notHeld: ErgWalkNotHeld[];
}

export const ERG_WALK: ErgWalkActivity =
  (activityJson as { "erg-walk": ErgWalkActivity })["erg-walk"];

/** The five numbered walk steps, in performed order. */
export const ERG_WALK_STEPS: ErgWalkStep[] = ERG_WALK.steps.filter(
  (s): s is ErgWalkStep => "n" in s,
);


/* The entries discriminate by the fields the artifact itself
 * carries: the numbered steps have no `kind` (they carry `n`),
 * the presented fact carries `fact`, the exemplar `ask`, the
 * branches `kind: "branch"`. */
export const isErgWalkStep = (s: ErgWalkEntry): s is ErgWalkStep => "n" in s;
export const isErgWalkFact = (s: ErgWalkEntry): s is ErgWalkPresentedFact =>
  "fact" in s;
export const isErgWalkExemplar = (s: ErgWalkEntry): s is ErgWalkExemplar =>
  "ask" in s;
export const isErgWalkBranch = (s: ErgWalkEntry): s is ErgWalkBranch =>
  "kind" in s && s.kind === "branch";

/** The presented fact that opens the walk. */
export const ERG_WALK_FACT: ErgWalkPresentedFact = ERG_WALK.steps.find(
  isErgWalkFact,
)!;

/** The worked exemplar, seated between Steps 2 and 3 as staged. */
export const ERG_WALK_EXEMPLAR: ErgWalkExemplar = ERG_WALK.steps.find(
  isErgWalkExemplar,
)!;

/** The two branch routes the main line does not take. */
export const ERG_WALK_BRANCHES: ErgWalkBranch[] = ERG_WALK.steps.filter(
  isErgWalkBranch,
);

/* ------------------------------------------------------------------ */
/* Scoring — deterministic, local (a training aid, never an           */
/* evaluation). Eight scored elements: the five walk steps in their   */
/* performed positions, the worked exemplar, and the two closers.     */
/* Every element returns a complete feedback object built from the    */
/* artifact's own fields — no text is authored here.                  */
/* ------------------------------------------------------------------ */

export interface ErgWalkFeedback {
  /** The correct answer, restated from the artifact. */
  answer: string;
  /** Why it is right — the artifact's own step text / note. */
  explanation: string;
  /** The element's locus, as staged. */
  source: string;
}

export interface ErgWalkElementResult {
  id: string;
  right: boolean;
  feedback: ErgWalkFeedback;
}

export interface ErgWalkScore {
  right: number;
  total: number;
  pct: number;
  band: string;
  results: ErgWalkElementResult[];
}

/** The Lab's standing score bands (Training Library spec of record). */
export function ergWalkBand(pct: number): string {
  if (pct >= 90) return "Mastered";
  if (pct >= 80) return "Proficient";
  if (pct >= 70) return "Developing";
  return "Needs review";
}

export function scoreErgWalk(input: {
  /** Step ids in the order the learner placed them. */
  order: string[];
  /** Chosen option index for the worked exemplar, or null. */
  exemplarPick: number | null;
  /** Chosen option index per closer, or null per closer. */
  closerPicks: (number | null)[];
}): ErgWalkScore {
  const results: ErgWalkElementResult[] = [];

  ERG_WALK_STEPS.forEach((step, i) => {
    results.push({
      id: step.id,
      right: input.order[i] === step.id,
      feedback: {
        answer: `Step ${step.n} — ${step.name}`,
        explanation: step.step,
        source: step.locus,
      },
    });
  });

  const ex = ERG_WALK_EXEMPLAR;
  results.push({
    id: ex.id,
    right:
      input.exemplarPick !== null &&
      ex.options[input.exemplarPick] === ex.key,
    feedback: {
      answer: ex.key,
      /* The artifact's own NH-ERG-4 statement — the exemplar
       * carries no note of its own, and its feedback speaks in
       * the register's words rather than authored ones. */
      explanation:
        ERG_WALK.notHeld.find((x) => x.id === "NH-ERG-4")?.why ?? ex.locus,
      source: ex.locus,
    },
  });

  ERG_WALK.closers.forEach((closer, i) => {
    results.push({
      id: closer.id,
      right: input.closerPicks[i] === closer.a,
      feedback: {
        answer: closer.o[closer.a],
        explanation: closer.n,
        source: closer.locus,
      },
    });
  });

  const right = results.filter((r) => r.right).length;
  const total = results.length;
  const pct = total === 0 ? 0 : Math.round((right / total) * 100);
  return { right, total, pct, band: ergWalkBand(pct), results };
}
