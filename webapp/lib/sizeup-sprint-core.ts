/**
 * "Size-Up Sprint" — pure core. Deterministic, side-effect-free
 * scoring in the lib/redtag-core.ts / lib/tic-core.ts idiom:
 * components own DOM, storage, and clocks; everything here is a
 * pure function of its inputs, so a scripted set of picks always
 * produces the same reads and the same scores.
 *
 * THE SPRINT, AS ARITHMETIC (format of record §3, Oct 29, 2026):
 *  - The clock starts when the scene drops and prices the whole
 *    scene (no untimed phase — the format's distinction from the
 *    fused Red Tag). The component owns the clock; it only ever
 *    hands elapsed seconds in.
 *  - Four calls IN ORDER (construction · occupancy · hazard ·
 *    first action), each a pick from four, each COMMITTED — a
 *    later call never re-opens an earlier one.
 *  - A call is HELD when its pick is the keyed read and it was
 *    made inside the window (the boundary is inclusive: a pick at
 *    exactly the window counts, the chassis rule). A call answered
 *    off the key is MISSED; a call the clock closed first is
 *    UNANSWERED. The three states are reported apart — the reveal
 *    teaches differently for each.
 *  - A scene is FULLY READ when all four calls held. A sprint is
 *    CLEAN when every scene in it was fully read; the streak is
 *    consecutive clean sprints, and two consecutive clean sprints
 *    clear the set (the decks' two-clean discipline). The daily
 *    streak counts consecutive days with a completed sprint —
 *    the format's retention hook ("the streak is the habit").
 *  - Coverage language only: calls held of total, scenes fully
 *    read of total. Never a grade, never pass/fail.
 */
import { SU_CALL_ORDER, type SuCallId, type SuSceneDef } from "./sizeup-sprint-data";

export type SuCallState = "held" | "missed" | "unanswered";

export interface SuCallResult {
  callId: SuCallId;
  state: SuCallState;
  /** The option index picked, or null when the clock closed first. */
  pick: number | null;
  /** The keyed option index — the read the scene supports. */
  key: number;
}

export interface SuSceneResult {
  sceneId: string;
  calls: SuCallResult[];
  held: number;
  total: number;
  fullRead: boolean;
  /** The window closed before the scene resolved. */
  expired: boolean;
  elapsedSec: number;
}

/** Resolve one scene from the student's picks. `picks` ride in
 *  SU_CALL_ORDER (any tail may be null when the clock closed).
 *  Extra picks beyond the four calls are ignored by construction. */
export function suScoreScene(
  scene: SuSceneDef,
  picks: (number | null)[],
  elapsedSec: number,
): SuSceneResult {
  const expired = elapsedSec > scene.sprintSec;
  const calls: SuCallResult[] = SU_CALL_ORDER.map((callId, i) => {
    const def = scene.calls.find((c) => c.id === callId);
    const key = def ? def.key : -1;
    const pick = picks[i] ?? null;
    const state: SuCallState = pick === null ? "unanswered" : pick === key && !expired ? "held" : "missed";
    return { callId, state, pick, key };
  });
  const held = calls.filter((c) => c.state === "held").length;
  return {
    sceneId: scene.id,
    calls,
    held,
    total: calls.length,
    fullRead: held === calls.length,
    expired,
    elapsedSec,
  };
}

export interface SuSprintResult {
  scenes: SuSceneResult[];
  held: number;
  total: number;
  fullReads: number;
  clean: boolean;
}

/** Resolve a whole sprint (the format's unit: five scenes). */
export function suResolveSprint(plays: { scene: SuSceneDef; picks: (number | null)[]; elapsedSec: number }[]): SuSprintResult {
  const scenes = plays.map((p) => suScoreScene(p.scene, p.picks, p.elapsedSec));
  const held = scenes.reduce((n, s) => n + s.held, 0);
  const total = scenes.reduce((n, s) => n + s.total, 0);
  const fullReads = scenes.filter((s) => s.fullRead).length;
  return { scenes, held, total, fullReads, clean: scenes.length > 0 && fullReads === scenes.length };
}

/** The reveal walk for one scene: its cues grouped in call order
 *  (SU_CALL_ORDER), scene order inside a call — derived from the
 *  scene data, never re-authored in the player. */
export function suRevealWalk(scene: SuSceneDef): { callId: SuCallId; cues: SuSceneDef["cues"] }[] {
  return SU_CALL_ORDER.map((callId) => ({
    callId,
    cues: scene.cues.filter((c) => c.callId === callId),
  })).filter((g) => g.cues.length > 0);
}

/* --------------- per-browser record (the decks' shape) ------------- */

export interface SuRoundStat {
  date: string;
  roundsDone: number;
  /** Consecutive CLEAN sprints (every scene fully read). */
  streak: number;
  cleared: boolean;
  bestStreak: number;
  bestHeld: number;
  lastHeld: number | null;
  /** Consecutive days with a completed sprint, ending on `date`. */
  dayStreak: number;
  bestDayStreak: number;
}

export interface SuStore { rounds: Record<string, SuRoundStat> }

export const SU_EMPTY_STAT: SuRoundStat = {
  date: "", roundsDone: 0, streak: 0, cleared: false, bestStreak: 0,
  bestHeld: 0, lastHeld: null, dayStreak: 0, bestDayStreak: 0,
};

function dayBefore(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/** Record one completed sprint: `held` calls of `total`, `clean`
 *  when every scene was fully read. Pure: returns the next store +
 *  stat. `today` is an ISO date (the component passes the local
 *  day; the audit passes fixed days to prove the streak math). */
export function suRecordRun(
  store: SuStore,
  key: string,
  result: { held: number; total: number; clean: boolean },
  today: string,
): { store: SuStore; stat: SuRoundStat } {
  const prev: SuRoundStat = { ...SU_EMPTY_STAT, ...(store.rounds[key] ?? {}) };
  const streak = result.clean ? prev.streak + 1 : 0;
  const dayStreak = prev.date === today ? Math.max(1, prev.dayStreak)
    : prev.date === dayBefore(today) ? prev.dayStreak + 1
    : 1;
  const stat: SuRoundStat = {
    ...prev,
    date: today,
    roundsDone: prev.roundsDone + 1,
    streak,
    cleared: prev.cleared || streak >= 2,
    bestStreak: Math.max(prev.bestStreak, streak),
    bestHeld: Math.max(prev.bestHeld, result.held),
    lastHeld: result.held,
    dayStreak,
    bestDayStreak: Math.max(prev.bestDayStreak, dayStreak),
  };
  return { store: { rounds: { ...store.rounds, [key]: stat } }, stat };
}
