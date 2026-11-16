/**
 * "The Crew Shift" — pure core. Deterministic, side-effect-free
 * scoring in the lib/redtag-core.ts / lib/sizeup-sprint-core.ts
 * idiom: components own DOM and storage; everything here is a
 * pure function of its inputs, so a scripted set of commitments
 * always produces the same reads and the same after-action.
 *
 * THE SHIFT, AS ARITHMETIC (format of record §4, Oct 29, 2026):
 *  - A scenario is FOUR beats. At each beat the learner commits
 *    one authored action + rationale pair. The commitment is
 *    final — a later beat never re-opens an earlier one (the
 *    scene has already answered it).
 *  - Each commitment reads HELD (the call + rationale the
 *    doctrine supports), THIN (a defensible call whose rationale
 *    leaves the governing fact unpriced, or the right fact in
 *    the wrong order), or MISSED (the call the doctrine refuses).
 *    The three reads are reported apart — the after-action
 *    teaches differently for each.
 *  - The scene answers every commitment: the picked option's
 *    consequence is what the next beat opens with. The
 *    AFTER-ACTION is derived here from the picks — for each
 *    beat, the chosen commitment and the after-action line its
 *    author wrote for it, in beat order. Nothing is generated;
 *    the walk is a read of authored lines, exactly as the
 *    size-up reveal walks authored cues.
 *  - There is NO clock in the scoring (the format prices the
 *    commitment, not the clock — see lib/crewshift-data.ts).
 *  - A scenario is FULLY HELD when all four commitments held.
 *    A run is CLEAN when every scenario in it was fully held;
 *    two consecutive clean runs clear the set (the decks'
 *    two-clean discipline).
 *  - Coverage language only: commitments held of total. Never
 *    a grade, never pass/fail.
 */
import type { CsRead, CsScenarioDef } from "./crewshift-data";

export interface CsBeatResult {
  beatId: string;
  /** The option index picked. */
  pick: number;
  read: CsRead;
  action: string;
  rationale: string;
  consequence: string;
  afterText: string;
}

export interface CsScenarioResult {
  scenarioId: string;
  beats: CsBeatResult[];
  held: number;
  thin: number;
  missed: number;
  total: number;
  fullyHeld: boolean;
}

/** Resolve one scenario from the learner's four picks (option
 *  indices in beat order). A pick outside the beat's options is
 *  a programming error the caller prevents; defensively, it
 *  resolves as a missed commitment with no authored lines. */
export function csScoreScenario(
  scenario: CsScenarioDef,
  picks: number[],
): CsScenarioResult {
  const beats: CsBeatResult[] = scenario.beats.map((beat, i) => {
    const pick = picks[i] ?? -1;
    const opt = beat.options[pick];
    if (!opt) {
      return {
        beatId: beat.id, pick, read: "missed" as CsRead,
        action: "", rationale: "", consequence: "", afterText: "",
      };
    }
    return {
      beatId: beat.id, pick, read: opt.read,
      action: opt.action, rationale: opt.rationale,
      consequence: opt.consequence, afterText: opt.afterText,
    };
  });
  const held = beats.filter((b) => b.read === "held").length;
  const thin = beats.filter((b) => b.read === "thin").length;
  const missed = beats.filter((b) => b.read === "missed").length;
  return {
    scenarioId: scenario.id,
    beats, held, thin, missed,
    total: beats.length,
    fullyHeld: held === beats.length,
  };
}

export interface CsRunResult {
  scenarios: CsScenarioResult[];
  held: number;
  total: number;
  fullyHeld: number;
  clean: boolean;
}

/** Resolve a whole run (every scenario in the served set). */
export function csResolveRun(
  plays: { scenario: CsScenarioDef; picks: number[] }[],
): CsRunResult {
  const scenarios = plays.map((p) => csScoreScenario(p.scenario, p.picks));
  const held = scenarios.reduce((n, s) => n + s.held, 0);
  const total = scenarios.reduce((n, s) => n + s.total, 0);
  const fullyHeld = scenarios.filter((s) => s.fullyHeld).length;
  return {
    scenarios, held, total, fullyHeld,
    clean: scenarios.length > 0 && fullyHeld === scenarios.length,
  };
}

/** The after-action walk for one scenario: the four commitments
 *  in beat order, each with its read and its authored
 *  after-action line — derived from the picks, never re-authored
 *  in the player. */
export function csAfterAction(
  scenario: CsScenarioDef,
  picks: number[],
): { beatTitle: string; result: CsBeatResult }[] {
  const res = csScoreScenario(scenario, picks);
  return scenario.beats.map((beat, i) => ({
    beatTitle: beat.title,
    result: res.beats[i],
  }));
}

/* ---------------- per-browser record (the decks' shape) -------- */

export interface CsRoundStat {
  date: string;
  roundsDone: number;
  /** Consecutive CLEAN runs (every scenario fully held). */
  streak: number;
  cleared: boolean;
  bestStreak: number;
  bestHeld: number;
  lastHeld: number | null;
}

export interface CsStore { rounds: Record<string, CsRoundStat> }

export const CS_EMPTY_STAT: CsRoundStat = {
  date: "", roundsDone: 0, streak: 0, cleared: false, bestStreak: 0,
  bestHeld: 0, lastHeld: null,
};

/** Record one completed run: `held` commitments of `total`,
 *  `clean` when every scenario was fully held. Pure: returns
 *  the next store + stat. */
export function csRecordRun(
  store: CsStore,
  key: string,
  result: { held: number; total: number; clean: boolean },
  today: string,
): { store: CsStore; stat: CsRoundStat } {
  const prev: CsRoundStat = { ...CS_EMPTY_STAT, ...(store.rounds[key] ?? {}) };
  const streak = result.clean ? prev.streak + 1 : 0;
  const stat: CsRoundStat = {
    ...prev,
    date: today,
    roundsDone: prev.roundsDone + 1,
    streak,
    cleared: prev.cleared || streak >= 2,
    bestStreak: Math.max(prev.bestStreak, streak),
    bestHeld: Math.max(prev.bestHeld, result.held),
    lastHeld: result.held,
  };
  return { store: { rounds: { ...store.rounds, [key]: stat } }, stat };
}
