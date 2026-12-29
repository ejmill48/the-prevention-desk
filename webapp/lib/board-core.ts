/**
 * Restored Inc228 (Dec 26, 2026) from the Nov 16, 2026 build source
 * map in Catalog custody (`1LQ8g9ePNnR86zBXqSm8LYeOrKgkSyX1f`)
 * when Beat the Board returned to its canonical interview-room
 * home in this isolated tree. Original content preserved; this
 * recovery note is the only addition.
 */
/**
 * "Beat the Board" — pure core. Deterministic, side-effect-free
 * scoring in the lib/tic-core.ts / lib/redtag-core.ts /
 * lib/codechase-core.ts idiom: components own DOM, storage, and
 * clocks; everything here is a pure function of its inputs, so a
 * scripted set of picks always produces the same readout.
 *
 * THE LADDER, AS ARITHMETIC (format of record §5, Oct 29, 2026):
 *  - RUNG 1: the candidate's chosen answer frame carries a designed
 *    structure profile (frame · facts · close, each 0 open /
 *    1 thin / 2 held). The profile minimum — ties broken in the
 *    Desk's own limb order — is the answer's weakest joint.
 *  - RUNG 2: the probe presses that joint. A keyed probe reply
 *    REPAIRS the pressed limb to held (2); any other reply leaves
 *    it where the frame put it. Limbs are reported in three states
 *    at the readout: held outright · repaired under the probe ·
 *    still open.
 *  - RUNG 3: the curveball changes a fact. The reply's mode is the
 *    recovery read: absorbed (names the change, adapts on it) is
 *    the only recovery; ignored / rattled / deflected are reported
 *    as themselves.
 *  - PACE: each rung's elapsed seconds are read against the board's
 *    band: inside = at pace; below the floor = shot from the hip;
 *    above the ceiling = the room waited. Pace never locks a rung.
 *  - THE VERDICT, on the Interviews page's own panel scale
 *    (Below · Meets · Stands out): STANDS OUT when every limb
 *    stands held after the probe, the curveball is absorbed, and
 *    at least two of three rungs land at pace. MEETS when at least
 *    two limbs stand held and the candidate is not rattled by the
 *    curveball. BELOW otherwise. A board is CLIMBED (the store's
 *    clean unit) exactly when it stands out.
 */
import type { BtBoardDef, BtCurveMode, BtLimb, BtLimbState, BtRung1Option } from "./board-data";
import { BT_LIMBS } from "./board-data";

/** The weakest joint of an answer frame: the profile minimum,
 *  ties broken in frame → facts → close order (the Desk's limb
 *  order), so the probe's target is a pure function of the frame. */
export function btProbeLimb(opt: BtRung1Option): BtLimb {
  let limb: BtLimb = "frame";
  let min: BtLimbState = opt.structure.frame;
  for (const l of BT_LIMBS) {
    if (opt.structure[l] < min) { min = opt.structure[l]; limb = l; }
  }
  return limb;
}

export type BtPaceRead = "at-pace" | "hip" | "waited";

export function btPaceRead(board: BtBoardDef, elapsedSec: number): BtPaceRead {
  if (elapsedSec < board.pace.floorSec) return "hip";
  if (elapsedSec > board.pace.ceilSec) return "waited";
  return "at-pace";
}

export interface BtPlay {
  rung1Pick: number;
  rung2Pick: number;
  rung3Pick: number;
  /** Elapsed seconds per rung, in rung order. */
  rungSec: [number, number, number];
}

export interface BtLimbResult {
  limb: BtLimb;
  before: BtLimbState;
  after: BtLimbState;
  /** held = carried in full from rung 1 · repaired = the probe
   *  lifted it to held · open = still short at the readout. */
  state: "held" | "repaired" | "open";
}

export type BtVerdict = "stands-out" | "meets" | "below";

export interface BtResolve {
  verdict: BtVerdict;
  /** The store's clean unit: a board is climbed exactly when it
   *  stands out (structure whole, curveball absorbed, pace held). */
  climbed: boolean;
  limbs: BtLimbResult[];
  /** Limbs standing held (2) after the probe resolves. */
  structureHeld: number;
  probe: { limb: BtLimb; pick: number; key: boolean; repaired: boolean };
  recovery: { mode: BtCurveMode; absorbed: boolean };
  pace: { reads: BtPaceRead[]; atPace: number; held: boolean };
}

/** Resolve one board from the candidate's full climb. */
export function btResolveBoard(board: BtBoardDef, play: BtPlay): BtResolve {
  const frame = board.rung1[play.rung1Pick];
  const limb = btProbeLimb(frame);
  const probeKey = board.probeOptions[play.rung2Pick]?.key === true;
  const repaired = probeKey && frame.structure[limb] < 2;

  const limbs: BtLimbResult[] = BT_LIMBS.map((l) => {
    const before = frame.structure[l];
    const after: BtLimbState = l === limb && probeKey ? 2 : before;
    return {
      limb: l,
      before,
      after,
      state: after === 2 ? (before === 2 ? "held" : "repaired") : "open",
    };
  });
  const structureHeld = limbs.filter((x) => x.after === 2).length;

  const mode = board.curveball.options[play.rung3Pick]?.mode ?? "ignored";
  const absorbed = mode === "absorbed";

  const reads = play.rungSec.map((s) => btPaceRead(board, s)) as BtPaceRead[];
  const atPace = reads.filter((r) => r === "at-pace").length;
  const paceHeld = atPace >= 2;

  const verdict: BtVerdict =
    structureHeld === 3 && absorbed && paceHeld ? "stands-out"
    : structureHeld >= 2 && mode !== "rattled" ? "meets"
    : "below";

  return {
    verdict,
    climbed: verdict === "stands-out",
    limbs,
    structureHeld,
    probe: { limb, pick: play.rung2Pick, key: probeKey, repaired },
    recovery: { mode, absorbed },
    pace: { reads, atPace, held: paceHeld },
  };
}

/* --------------- per-browser record (the decks' shape) ------------- */

export interface BtRoundStat {
  date: string; roundsDone: number; streak: number; cleared: boolean; bestStreak: number;
  bestClimbed: number; lastClimbed: number | null;
  /** The standing (Eric's ruling, Nov 16, 2026): each board's FIRST
   *  verdict, recorded when the board is first faced — first climbs
   *  count, replays are practice and never overwrite. Optional so
   *  stores written before the standing existed still parse. */
  firstBoards?: Record<string, BtResolve["verdict"]>;
}

export interface BtStore { rounds: Record<string, BtRoundStat> }

export const BT_EMPTY_STAT: BtRoundStat = {
  date: "", roundsDone: 0, streak: 0, cleared: false, bestStreak: 0, bestClimbed: 0, lastClimbed: null,
};

/** Record one completed set run: `climbed` of `total` boards
 *  climbed (stood out). A set is CLEAN when every board climbed;
 *  two consecutive clean sets clear the set (the chassis two-run
 *  discipline). Pure: returns the next store + stat. */
export function btRecordRun(store: BtStore, key: string, result: { climbed: number; total: number }): { store: BtStore; stat: BtRoundStat } {
  const prev: BtRoundStat = { ...BT_EMPTY_STAT, ...(store.rounds[key] ?? {}) };
  const clean = result.total > 0 && result.climbed === result.total;
  const streak = clean ? prev.streak + 1 : 0;
  const stat: BtRoundStat = {
    ...prev,
    date: new Date().toISOString().slice(0, 10),
    roundsDone: prev.roundsDone + 1,
    streak,
    cleared: prev.cleared || streak >= 2,
    bestStreak: Math.max(prev.bestStreak, streak),
    bestClimbed: Math.max(prev.bestClimbed, result.climbed),
    lastClimbed: result.climbed,
  };
  return { store: { rounds: { ...store.rounds, [key]: stat } }, stat };
}

/** Record one board's first verdict in the standing. A board that
 *  already stands keeps its first verdict — replays are practice.
 *  Pure: returns the next store + stat. */
export function btRecordBoard(store: BtStore, key: string, boardId: string, verdict: BtResolve["verdict"]): { store: BtStore; stat: BtRoundStat } {
  const prev: BtRoundStat = { ...BT_EMPTY_STAT, ...(store.rounds[key] ?? {}) };
  if (prev.firstBoards && boardId in prev.firstBoards) return { store, stat: prev };
  const stat: BtRoundStat = {
    ...prev,
    firstBoards: { ...(prev.firstBoards ?? {}), [boardId]: verdict },
  };
  return { store: { rounds: { ...store.rounds, [key]: stat } }, stat };
}
