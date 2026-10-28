import {
  TG_RIGHTHOSPITAL_DATA,
  type TgRhData,
  type TgRhRound,
} from "./tg-righthospital-data";

/**
 * Right Hospital, First Time (NGR-09) — pure core, ported from the static
 * engine (files/site/tg-righthospital.js); the two must agree in result.
 * Form: card-stack, never a map. Patient card -> three destination cards
 * (capability type + drive time) -> commit -> prenotification chips -> reveal.
 * No timer anywhere.
 *
 * Pass law: rounds with pass:"pending-eric" never enter surface rotation;
 * a surface with zero passed rounds renders the honest shell state.
 * Trust law: every reveal prints the variance line verbatim; the per-run
 * readout is per-round facts only.
 */
export const RH_VARIANCE = TG_RIGHTHOSPITAL_DATA.varianceLine;
export const RH_SHELL_TEXT =
  "Right Hospital, First Time is built — and its first sets are in accuracy review. The Desk prints nothing it hasn't passed, so the rounds open here the moment the accuracy pass lands.";

export function rhPassedRounds(data: TgRhData = TG_RIGHTHOSPITAL_DATA): TgRhRound[] {
  return data.rounds.filter((r) => r.pass === "passed");
}

/** Criteria card is visible in rounds 1-3 of a run, faded after. */
export function rhCriteriaVisibleFor(index: number): boolean {
  return index < 3;
}

/*
 * Presentation shuffle (play-test fix F2/F3): destination cards and
 * prenotification chips are presented in a shuffled order per round, so
 * no positional reflex (first / middle / last card) can score. Seeded
 * Fisher-Yates — the seed derives from the round index within the run,
 * and the JS core (files/site/tg-righthospital.js) carries the IDENTICAL
 * algorithm and seed constants, so cross-surface parity is provable.
 * Keys are tracked by destination id / chip correctness, never position.
 */
export const RH_SHUFFLE_BASE = 0x5248002a; // 0x5248 = "RH"

function rhMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rhShuffledCopy<T>(items: readonly T[], seed: number): T[] {
  const arr = items.slice();
  const rand = rhMulberry32(seed);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function rhDestSeed(roundIndex: number): number {
  return (RH_SHUFFLE_BASE ^ Math.imul(roundIndex + 1, 0x9e3779b1)) >>> 0;
}

function rhChipSeed(roundIndex: number): number {
  return (RH_SHUFFLE_BASE ^ Math.imul(roundIndex + 1, 0x85ebca6b) ^ 0x27d4eb2f) >>> 0;
}

export function rhPresentedDestinations(run: RhRun) {
  const round = rhCurrentRound(run);
  if (!round) return [];
  return rhShuffledCopy(round.destinations, rhDestSeed(run.idx));
}

export function rhPresentedPrenotify(run: RhRun) {
  const round = rhCurrentRound(run);
  if (!round) return [];
  return rhShuffledCopy(round.prenotify, rhChipSeed(run.idx));
}

export interface RhResult {
  id: string;
  destPicked: string | null;
  destKey: string | null;
  destCorrect: boolean;
  prePicked: number | null;
  preCorrect: boolean;
}

export interface RhRun {
  rounds: TgRhRound[];
  idx: number;
  phase: "destination" | "prenotify" | "reveal" | "done";
  pickedDest: string | null;
  pickedPre: number | null;
  results: RhResult[];
}

export function rhCreateRun(rounds: TgRhRound[]): RhRun {
  return { rounds, idx: 0, phase: "destination", pickedDest: null, pickedPre: null, results: [] };
}

export function rhCurrentRound(run: RhRun): TgRhRound | null {
  return run.rounds[run.idx] ?? null;
}

export function rhKeyedDestination(round: TgRhRound) {
  return round.destinations.find((d) => d.key) ?? null;
}

export function rhCommitDestination(run: RhRun, destId: string): RhRun {
  if (run.phase !== "destination") return run;
  const round = rhCurrentRound(run);
  if (!round || !round.destinations.some((d) => d.id === destId)) return run;
  return { ...run, pickedDest: destId, phase: "prenotify" };
}

export function rhReveal(run: RhRun) {
  const round = rhCurrentRound(run);
  if (!round) return null;
  const key = rhKeyedDestination(round);
  const preKey = round.prenotify.find((c) => c.correct) ?? null;
  return {
    round,
    key,
    preKey,
    citation: round.citation,
    varianceLine: round.varianceLine,
    destinations: round.destinations.map((d) => ({
      id: d.id,
      label: d.label,
      driveMin: d.driveMin,
      key: !!d.key,
      why: d.why,
      picked: run.pickedDest === d.id,
    })),
  };
}

export function rhPickPrenotify(run: RhRun, presentedIndex: number): RhRun {
  if (run.phase !== "prenotify") return run;
  const round = rhCurrentRound(run);
  // The index is a PRESENTED (shuffled) slot; it resolves to a chip, and
  // correctness is read from that chip's own flag — never from position.
  const chip = round ? rhPresentedPrenotify(run)[presentedIndex] : undefined;
  if (!round || !chip) return run;
  const key = rhKeyedDestination(round);
  const result: RhResult = {
    id: round.id,
    destPicked: run.pickedDest,
    destKey: key ? key.id : null,
    destCorrect: run.pickedDest === (key ? key.id : null),
    prePicked: presentedIndex,
    preCorrect: !!chip.correct,
  };
  return { ...run, pickedPre: presentedIndex, results: [...run.results, result], phase: "reveal" };
}

export function rhNextRound(run: RhRun): RhRun {
  if (run.phase !== "reveal") return run;
  const idx = run.idx + 1;
  return {
    ...run,
    idx,
    pickedDest: null,
    pickedPre: null,
    phase: idx >= run.rounds.length ? "done" : "destination",
  };
}

/** Per-round facts only. */
export function rhReadout(run: RhRun) {
  return run.results.map((r, i) => ({ n: i + 1, id: r.id, destCorrect: r.destCorrect, preCorrect: r.preCorrect }));
}

export function rhClosestDest(round: TgRhRound) {
  return round.destinations.reduce((best, d) => (best === null || d.driveMin < best.driveMin ? d : best), null as TgRhRound["destinations"][number] | null);
}
