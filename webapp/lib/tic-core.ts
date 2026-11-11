/**
 * "Read the Imager" — pure core (blueprint §7.3). Deterministic,
 * side-effect-free scoring + rendering math in the lib/lab-core.ts
 * idiom: components own DOM, storage, and clocks; everything here is
 * a pure function of its inputs, so a scripted set of choices always
 * produces the same reads and the same scores.
 *
 * THE RENDERING MATH (§7.2): a sensitivity mode is a TRANSFER FUNCTION
 * over the scene's intensity field.
 *  - High sensitivity (high gain): a wide, low window [0, 0.65] —
 *    small ΔT differences spread across the full palette; cool detail
 *    reads; anything at or above the window top CLIPS to saturation
 *    (whiteout is the clip, rendered, not described).
 *  - Low sensitivity (low gain): a narrow, high window [0.45, 1] —
 *    the palette's range is spent on high intensities, so fire
 *    structure keeps contrast; cool detail compresses to the floor
 *    and a cool victim can vanish into it.
 * A palette is a lookup from transferred intensity to color, nothing
 * more: switching palettes never changes data, scores, or what a
 * mode hides.
 */
import type { TicItem, TicMode, TicPalette, TicSceneDef } from "./tic-data";

export const TIC_WINDOWS: Record<TicMode, { lo: number; hi: number }> = {
  high: { lo: 0, hi: 0.65 },
  low: { lo: 0.45, hi: 1 },
};

export function clamp01(n: number): number {
  return n < 0 ? 0 : n > 1 ? 1 : n;
}

/** The mode's transfer function: field intensity → rendered intensity. */
export function transfer(intensity: number, mode: TicMode): number {
  const w = TIC_WINDOWS[mode];
  return clamp01((intensity - w.lo) / (w.hi - w.lo));
}

/** True when the field intensity saturates the mode's window — the
 *  rendered whiteout. Detail above the clip is gone, not bright. */
export function isClipped(intensity: number, mode: TicMode): boolean {
  return intensity >= TIC_WINDOWS[mode].hi;
}

/** A rendered value reads as DETAIL when it sits strictly inside the
 *  palette's usable band: above the floor (not compressed away) and
 *  below saturation (not clipped flat). */
export const READABLE_MIN = 0.12;
export const READABLE_MAX = 0.98;
export function readable(rendered: number): boolean {
  return rendered >= READABLE_MIN && rendered < READABLE_MAX;
}

/** What one mode hides from the other, computed from the field — the
 *  PICK YOUR MODE reveal is arithmetic over the scene's own data,
 *  never an authored claim. */
export function hiddenIn(scene: TicSceneDef, shown: TicMode, other: TicMode): string[] {
  return scene.entities
    .filter((e) => e.role !== "layer" && e.role !== "structure")
    .filter((e) => readable(transfer(e.intensity, shown)) && !readable(transfer(e.intensity, other)))
    .map((e) => e.id);
}

/* ---------------- palettes: rendered intensity → color ------------- */

const IRONBOW: [number, [number, number, number]][] = [
  [0, [0, 0, 0]],
  [0.25, [76, 0, 102]],
  [0.45, [179, 39, 30]],
  [0.65, [227, 119, 31]],
  [0.82, [240, 196, 32]],
  [1, [255, 255, 255]],
];

export function paletteColor(rendered: number, palette: TicPalette): string {
  const v = clamp01(rendered);
  if (palette === "white-hot" || palette === "black-hot") {
    const t = palette === "white-hot" ? v : 1 - v;
    const g = Math.round(t * 255);
    return `rgb(${g},${g},${g})`;
  }
  for (let i = 1; i < IRONBOW.length; i++) {
    const [hi, hc] = IRONBOW[i];
    if (v <= hi) {
      const [lo, lc] = IRONBOW[i - 1];
      const f = hi === lo ? 0 : (v - lo) / (hi - lo);
      const r = Math.round(lc[0] + (hc[0] - lc[0]) * f);
      const g = Math.round(lc[1] + (hc[1] - lc[1]) * f);
      const b = Math.round(lc[2] + (hc[2] - lc[2]) * f);
      return `rgb(${r},${g},${b})`;
    }
  }
  return "rgb(255,255,255)";
}

/* ------------------------- scoring (pure) -------------------------- */

export interface TicPick { entityId?: string; choiceIndex?: number }

export interface TicReadResult { correct: boolean; trap: boolean; keyMiss: boolean }

/** READ IT scoring. The caution trap overrides everything: picking
 *  the screen-clear/skip-the-search option is wrong WHATEVER else is
 *  right (Blueprint Core §2.8), so it is checked before the key. */
export function ticReadScore(item: TicItem, pick: TicPick): TicReadResult {
  if (item.cautionTrap && pick.choiceIndex !== undefined && pick.choiceIndex === item.trapChoice) {
    return { correct: false, trap: true, keyMiss: false };
  }
  if (item.key.entityId !== undefined) {
    const correct = pick.entityId === item.key.entityId;
    return { correct, trap: false, keyMiss: !correct };
  }
  if (item.key.choiceIndex !== undefined) {
    const correct = pick.choiceIndex === item.key.choiceIndex;
    return { correct, trap: false, keyMiss: !correct };
  }
  return { correct: false, trap: false, keyMiss: true };
}

/** PICK YOUR MODE scoring: the committed mode against the item key. */
export function ticModeScore(item: TicItem, mode: TicMode): { correct: boolean } {
  return { correct: item.key.mode !== undefined && mode === item.key.mode };
}

export interface TicSweepResult {
  victimsFound: number;
  victimsTotal: number;
  falsePositives: number;
  elapsedSec: number;
  panMoves: number;
  /** Viewport moves per find, against the scene's threshold. */
  panPerFind: number;
  panDiscipline: boolean;
  complete: boolean;
}

/** THE SWEEP scoring: finds, false positives, time, pan discipline —
 *  wild panning loses finds (Teaching Point 9) is measured as
 *  viewport moves per find against the scene-set threshold. */
export function ticSweepScore(
  scene: TicSceneDef,
  foundIds: string[],
  falseTapIds: string[],
  elapsedSec: number,
  panMoves: number,
): TicSweepResult {
  const victims = scene.entities.filter((e) => e.role === "victim");
  const foundSet = new Set(foundIds);
  const victimsFound = victims.filter((e) => foundSet.has(e.id)).length;
  const threshold = scene.panPerFind ?? 6;
  const panPerFind = victimsFound > 0 ? panMoves / victimsFound : panMoves;
  return {
    victimsFound,
    victimsTotal: victims.length,
    falsePositives: falseTapIds.length,
    elapsedSec,
    panMoves,
    panPerFind,
    panDiscipline: panPerFind <= threshold,
    complete: victimsFound === victims.length,
  };
}

/* --------------- per-browser record (the decks' shape) ------------- */

export interface TicRoundStat {
  date: string; roundsDone: number; streak: number; cleared: boolean; bestStreak: number;
  lastAccuracy: number | null; lastPace: number | null;
  modeClean: boolean;
  sweepBest: number | null;
}

export interface TicStore { rounds: Record<string, TicRoundStat>; drillClean: boolean }

export const TIC_EMPTY_STAT: TicRoundStat = {
  date: "", roundsDone: 0, streak: 0, cleared: false, bestStreak: 0,
  lastAccuracy: null, lastPace: null, modeClean: false, sweepBest: null,
};
