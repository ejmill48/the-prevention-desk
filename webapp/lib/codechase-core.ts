/**
 * "Code Chase" — pure core. Deterministic, side-effect-free scoring
 * + tree math in the lib/tic-core.ts / lib/redtag-core.ts idiom:
 * components own DOM, storage, and clocks; everything here is a
 * pure function of its inputs, so a scripted set of taps always
 * produces the same reads and the same scores.
 *
 * THE PURE CHASE, AS ARITHMETIC (format of record §2, Oct 29, 2026):
 *  - The situation states; the clock runs from the item's opening
 *    (the chase is the timed phase — unlike the fused Red Tag, there
 *    is no untimed spot before it).
 *  - THE CHASE: descend the code-book index by taps and COMMIT one
 *    citation. A leaf pick is the citation (the chassis
 *    commit-then-reveal discipline): the keyed leaf inside the
 *    window UNLOCKS the item; any other leaf resolves the chase as
 *    wrong-section. Turns taken count against the keyed path's
 *    turns — wandering costs clock, never points.
 *  - THE ANSWER: the unlocked item is answered with the section
 *    open beside the stem. The two limbs are judged and reported
 *    apart: an item LANDS only when both land.
 *  - A missed window is not a dead end: ccWalkTo derives the walk
 *    from the tree itself (the route the chase should have taken),
 *    so the "turns you missed" reveal can never drift from the
 *    tree the student was actually climbing.
 */
import type { CcItemDef, CcTreeNode } from "./codechase-data";

/* ------------------------- tree traversal ------------------------- */

export interface CcLeaf { node: CcTreeNode; path: CcTreeNode[] }

/** Every section leaf in the tree, with its root→leaf path. */
export function ccLeaves(tree: CcTreeNode[]): CcLeaf[] {
  const out: CcLeaf[] = [];
  const walk = (n: CcTreeNode, path: CcTreeNode[]) => {
    const p = [...path, n];
    if (n.section) { out.push({ node: n, path: p }); return; }
    for (const c of n.children ?? []) walk(c, p);
  };
  for (const r of tree) walk(r, []);
  return out;
}

/** The root→leaf path to one node id, or null when absent. */
export function ccPathTo(tree: CcTreeNode[], id: string): CcTreeNode[] | null {
  for (const leaf of ccLeaves(tree)) if (leaf.node.id === id) return leaf.path;
  const dfs = (n: CcTreeNode, path: CcTreeNode[]): CcTreeNode[] | null => {
    const p = [...path, n];
    if (n.id === id) return p;
    for (const c of n.children ?? []) { const r = dfs(c, p); if (r) return r; }
    return null;
  };
  for (const r of tree) { const hit = dfs(r, []); if (hit) return hit; }
  return null;
}

/** Turns on the keyed path: descents below the chapter root. */
export function ccTurns(path: CcTreeNode[]): number {
  return Math.max(0, path.length - 1);
}

/** The missed-window walk: the keyed path's labels, root→leaf — the
 *  route the chase should have taken, derived, never authored. */
export function ccWalkTo(item: CcItemDef): string[] {
  const path = ccPathTo(item.tree, item.keySectionId);
  return path ? path.map((n) => n.label) : [];
}

/* ----------------------------- scoring ---------------------------- */

export interface CcChaseResult {
  /** The item unlocked: keyed leaf committed inside the window. */
  landed: boolean;
  /** The window closed first. */
  expired: boolean;
  /** The leaf the student actually committed, when one was picked. */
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

export function ccChaseScore(
  item: CcItemDef,
  pickedLeafId: string | null,
  elapsedSec: number,
  turnsTaken: number,
): CcChaseResult {
  const path = ccPathTo(item.tree, item.keySectionId);
  const leaves = ccLeaves(item.tree);
  const picked = pickedLeafId ? leaves.find((l) => l.node.id === pickedLeafId) : undefined;
  const expired = elapsedSec > item.chaseSec;
  const pickedWasKey = pickedLeafId !== null && pickedLeafId === item.keySectionId;
  return {
    landed: pickedWasKey && !expired,
    expired,
    pickedLeafId,
    pickedWasKey,
    turnsTaken,
    turnsPar: path ? ccTurns(path) : 0,
    elapsedSec,
    pickedCite: picked?.node.section?.cite ?? null,
  };
}

export type CcOutcome = "landed" | "answer-off" | "wrong-section" | "time-expired" | "unresolved";

export interface CcResolve {
  outcome: CcOutcome;
  chase: CcChaseResult;
  /** The answer half of the win, judged apart from the chase: the
   *  chase unlocks the item; the answer is then the student's. */
  answer: { unlocked: boolean; pick: number | null; correct: boolean };
}

/** Resolve one item from the student's full play. The win state is
 *  BOTH limbs: the governing section landed inside the window AND
 *  the unlocked item answered on its key. */
export function ccResolveItem(
  item: CcItemDef,
  play: { pickedLeafId: string | null; elapsedSec: number; turnsTaken: number; answerPick: number | null },
): CcResolve {
  const chase = ccChaseScore(item, play.pickedLeafId, play.elapsedSec, play.turnsTaken);
  const unlocked = chase.landed;
  const correct = unlocked && play.answerPick !== null && play.answerPick === item.answerKey;
  const outcome: CcOutcome = !unlocked
    ? chase.pickedLeafId ? "wrong-section" : chase.expired ? "time-expired" : "unresolved"
    : play.answerPick === null ? "unresolved"
    : correct ? "landed" : "answer-off";
  return { outcome, chase, answer: { unlocked, pick: play.answerPick, correct } };
}

/* --------------- per-browser record (the decks' shape) ------------- */

export interface CcRoundStat {
  date: string; roundsDone: number; streak: number; cleared: boolean; bestStreak: number;
  bestLanded: number; lastLanded: number | null;
}

export interface CcStore { rounds: Record<string, CcRoundStat> }

export const CC_EMPTY_STAT: CcRoundStat = {
  date: "", roundsDone: 0, streak: 0, cleared: false, bestStreak: 0, bestLanded: 0, lastLanded: null,
};

/** Record one completed set run: `landed` of `total` items landed
 *  (both limbs). A set is CLEAN when every item landed; two
 *  consecutive clean sets clear the set (the chassis two-run
 *  discipline). Pure: returns the next store + stat. */
export function ccRecordRun(store: CcStore, key: string, result: { landed: number; total: number }): { store: CcStore; stat: CcRoundStat } {
  const prev: CcRoundStat = { ...CC_EMPTY_STAT, ...(store.rounds[key] ?? {}) };
  const clean = result.total > 0 && result.landed === result.total;
  const streak = clean ? prev.streak + 1 : 0;
  const stat: CcRoundStat = {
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
