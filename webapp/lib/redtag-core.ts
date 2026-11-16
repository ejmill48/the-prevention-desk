/**
 * "The Red Tag" — pure core. Deterministic, side-effect-free scoring
 * + tree math in the lib/tic-core.ts idiom: components own DOM,
 * storage, and clocks; everything here is a pure function of its
 * inputs, so a scripted set of taps always produces the same reads
 * and the same scores.
 *
 * THE FUSED LOOP, AS ARITHMETIC (format of record, Oct 29, 2026):
 *  - SPOT is untimed. The find is the one violating element.
 *  - The find STARTS the chase clock (the component owns the clock;
 *    it only ever hands elapsed seconds into rtChaseScore).
 *  - THE CHASE: descend the tree by taps. The tag LANDS only when
 *    the keyed leaf is reached inside the window. The turns actually
 *    taken are counted against the keyed path's turns — wandering
 *    costs clock, never points: the clock is the price.
 *  - A missed window is not a dead end: rtWalkTo derives the walk
 *    from the tree itself (the route the chase should have taken),
 *    so the "two turns you missed" reveal can never drift from the
 *    tree the student was actually climbing.
 */
import type { RtElement, RtSceneDef, RtTreeNode } from "./redtag-data";

/* ------------------------- tree traversal ------------------------- */

export interface RtLeaf { node: RtTreeNode; path: RtTreeNode[] }

/** Every section leaf in the tree, with its root→leaf path. */
export function rtLeaves(tree: RtTreeNode[]): RtLeaf[] {
  const out: RtLeaf[] = [];
  const walk = (n: RtTreeNode, path: RtTreeNode[]) => {
    const p = [...path, n];
    if (n.section) { out.push({ node: n, path: p }); return; }
    for (const c of n.children ?? []) walk(c, p);
  };
  for (const r of tree) walk(r, []);
  return out;
}

/** The root→leaf path to one node id, or null when absent. */
export function rtPathTo(tree: RtTreeNode[], id: string): RtTreeNode[] | null {
  for (const leaf of rtLeaves(tree)) if (leaf.node.id === id) return leaf.path;
  const dfs = (n: RtTreeNode, path: RtTreeNode[]): RtTreeNode[] | null => {
    const p = [...path, n];
    if (n.id === id) return p;
    for (const c of n.children ?? []) { const r = dfs(c, p); if (r) return r; }
    return null;
  };
  for (const r of tree) { const hit = dfs(r, []); if (hit) return hit; }
  return null;
}

/** Turns on the keyed path: descents below the chapter root. */
export function rtTurns(path: RtTreeNode[]): number {
  return Math.max(0, path.length - 1);
}

/** The missed-window walk: the keyed path's labels, root→leaf — the
 *  route the chase should have taken, derived, never authored. */
export function rtWalkTo(scene: RtSceneDef): string[] {
  const path = rtPathTo(scene.tree, scene.keySectionId);
  return path ? path.map((n) => n.label) : [];
}

/* ----------------------------- scoring ---------------------------- */

export function rtViolation(scene: RtSceneDef): RtElement | null {
  return scene.elements.find((e) => e.violation) ?? null;
}

export interface RtChaseResult {
  /** The tag landed: keyed leaf reached inside the window. */
  landed: boolean;
  /** The window closed first. */
  expired: boolean;
  /** The leaf the student actually landed on, when one was picked. */
  pickedLeafId: string | null;
  pickedWasKey: boolean;
  /** Descents the student actually took below the chapter root. */
  turnsTaken: number;
  /** Descents on the keyed path — the par the readout names. */
  turnsPar: number;
  elapsedSec: number;
  /** The cite of the leaf actually picked, when one was picked. */
  pickedCite: string | null;
}

export function rtChaseScore(
  scene: RtSceneDef,
  pickedLeafId: string | null,
  elapsedSec: number,
  turnsTaken: number,
): RtChaseResult {
  const path = rtPathTo(scene.tree, scene.keySectionId);
  const leaves = rtLeaves(scene.tree);
  const picked = pickedLeafId ? leaves.find((l) => l.node.id === pickedLeafId) : undefined;
  const expired = elapsedSec > scene.chaseSec;
  const pickedWasKey = pickedLeafId !== null && pickedLeafId === scene.keySectionId;
  return {
    landed: pickedWasKey && !expired,
    expired,
    pickedLeafId,
    pickedWasKey,
    turnsTaken,
    turnsPar: path ? rtTurns(path) : 0,
    elapsedSec,
    pickedCite: picked?.node.section?.cite ?? null,
  };
}

export type RtOutcome = "landed" | "wrong-section" | "time-expired" | "unresolved";

export interface RtResolve {
  outcome: RtOutcome;
  /** Scene form: the violating element was among the spot picks. */
  foundIt: boolean;
  chase: RtChaseResult;
  /** Autopsy form: the flaw-tag half of the win, judged apart from
   *  the chase — the tag names the flaw; the chase proves it. */
  autopsy: { tagPick: number | null; tagCorrect: boolean } | null;
}

/** Resolve one scene from the student's full play. The win state is
 *  BOTH finds: the violation spotted (or, in an autopsy, the scene
 *  worked — the tag commit is its find) AND the keyed section landed
 *  inside the window. */
export function rtResolveScene(
  scene: RtSceneDef,
  play: { spotPicks: string[]; tagPick: number | null; pickedLeafId: string | null; elapsedSec: number; turnsTaken: number },
): RtResolve {
  const chase = rtChaseScore(scene, play.pickedLeafId, play.elapsedSec, play.turnsTaken);
  if (scene.kind === "autopsy" && scene.autopsy) {
    const tagCorrect = play.tagPick !== null && play.tagPick === scene.autopsy.flawTagKey;
    const outcome: RtOutcome = chase.landed ? "landed" : chase.pickedLeafId ? "wrong-section" : chase.expired ? "time-expired" : "unresolved";
    return { outcome, foundIt: play.tagPick !== null, chase, autopsy: { tagPick: play.tagPick, tagCorrect } };
  }
  const v = rtViolation(scene);
  const foundIt = !!v && play.spotPicks.includes(v.id);
  const outcome: RtOutcome = !foundIt ? "unresolved"
    : chase.landed ? "landed"
    : chase.pickedLeafId ? "wrong-section"
    : chase.expired ? "time-expired" : "unresolved";
  return { outcome, foundIt, chase, autopsy: null };
}

/* --------------- per-browser record (the decks' shape) ------------- */

export interface RtRoundStat {
  date: string; roundsDone: number; streak: number; cleared: boolean; bestStreak: number;
  bestLanded: number; lastLanded: number | null;
}

export interface RtStore { rounds: Record<string, RtRoundStat> }

export const RT_EMPTY_STAT: RtRoundStat = {
  date: "", roundsDone: 0, streak: 0, cleared: false, bestStreak: 0, bestLanded: 0, lastLanded: null,
};

/** Record one completed set run: `landed` of `total` scenes tagged.
 *  A set is CLEAN when every scene landed; two consecutive clean
 *  sets clear the set (the chassis two-day discipline, kept as
 *  two-run discipline here). Pure: returns the next store + stat. */
export function rtRecordRun(store: RtStore, key: string, result: { landed: number; total: number }): { store: RtStore; stat: RtRoundStat } {
  const prev: RtRoundStat = { ...RT_EMPTY_STAT, ...(store.rounds[key] ?? {}) };
  const clean = result.total > 0 && result.landed === result.total;
  const streak = clean ? prev.streak + 1 : 0;
  const stat: RtRoundStat = {
    ...prev,
    date: new Date().toISOString().slice(0, 10),
    roundsDone: prev.roundsDone + 1,
    streak,
    cleared: prev.cleared || streak >= 2,
    bestStreak: Math.max(prev.bestStreak, streak),
    bestLanded: Math.max(prev.bestLanded, result.landed),
    lastLanded: result.landed,
  };
  return { store: { rounds: { ...store.rounds, [key]: stat } }, stat };
}
