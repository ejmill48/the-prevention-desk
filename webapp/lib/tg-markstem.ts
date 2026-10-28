import type { TgMarkStemData, TgMarkStemItem, TgMarkStemSet } from "./tg-markstem-data";

/**
 * Mark the Stem (NGR-11) — pure core, ported from files/site/tg-markstem.js.
 * The two implementations must agree exactly: tokenise, marks-to-spans,
 * coverage, and the classification truth table.
 *
 * Flow: options COVERED -> student marks decisive stem elements (word taps
 * -> character spans) -> marks lock -> options reveal -> answer -> autopsy
 * classifies clean / reading-miss / knowledge-miss / broad. "broad" is the
 * MARK-EVERYTHING cure: a miss whose marks cover the key spans but also
 * cover so much of the whole stem that they cannot show what the student
 * actually spotted — unclassified, never a knowledge-miss. The readout is
 * per-run per-item facts only — no aggregates, no learning-gain claim.
 * Pending sets (pass !== "passed") are excluded from surface rotation.
 */
export const MS_COVERAGE_THRESHOLD = 0.5;
/* MS_BREADTH_MAX — measured 2026-10-19 on the current 23 pilot items
   (breadth = marked chars / stem chars, marks merged to spans):
     exact key-span marking:            min 0.115, max 0.663
     key spans + 1 adjacent word/side:  min 0.146, max 0.788
     mark-everything:                   1.000 on every item
   0.60 did NOT separate honest marking from mark-everything (exact-key
   marking alone reaches 0.663 on emt-124), so MS_BREADTH_MAX = 0.80: the
   smallest round value (0.05 steps) above the max honest+padded breadth
   (0.788) and below mark-everything (1.000). Mirrors BREADTH_MAX in
   files/site/tg-markstem.js. */
export const MS_BREADTH_MAX = 0.8;

export function msPlayableSets(data: TgMarkStemData): TgMarkStemSet[] {
  return data.sets.filter((s) => s.pass === "passed");
}

export interface MsToken { start: number; end: number; text: string }
export interface MsSpan { start: number; end: number }

export function msTokenise(stem: string): MsToken[] {
  const tokens: MsToken[] = [];
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(stem)) !== null) tokens.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
  return tokens;
}

export function msMarksToSpans(tokens: MsToken[], selected: number[]): MsSpan[] {
  const idx = [...selected].sort((a, b) => a - b);
  const spans: MsSpan[] = [];
  for (const i of idx) {
    const t = tokens[i];
    if (!t) continue;
    const last = spans[spans.length - 1];
    if (last && t.start <= last.end + 1) last.end = Math.max(last.end, t.end);
    else spans.push({ start: t.start, end: t.end });
  }
  return spans;
}

function spanChars(spans: MsSpan[]): number {
  return spans.reduce((n, s) => n + (s.end - s.start), 0);
}
function overlapChars(a: MsSpan[], b: MsSpan[]): number {
  let n = 0;
  for (const x of a) for (const y of b) {
    const lo = Math.max(x.start, y.start), hi = Math.min(x.end, y.end);
    if (hi > lo) n += hi - lo;
  }
  return n;
}

export function msCoverage(item: TgMarkStemItem, studentSpans: MsSpan[]): number {
  const key = item.keyMarks.map((k) => ({ start: k.start, end: k.end }));
  const total = spanChars(key);
  return total ? overlapChars(key, studentSpans) / total : 0;
}

/** Fraction of the WHOLE stem the student's marks cover. */
export function msBreadth(item: TgMarkStemItem, studentSpans: MsSpan[]): number {
  return item.stem.length ? spanChars(studentSpans) / item.stem.length : 0;
}

export interface MsOverlaySegment { start: number; end: number; kind: "hit" | "missed-key" | "student-only"; text: string }
/* Combined overlay for the autopsy: the stem cut at every key/student
   boundary, each marked interval classified so the three cases render
   distinctly — "hit" (key + student), "missed-key" (key only),
   "student-only" (student only). Unmarked intervals are omitted. */
export function msOverlaySegments(item: TgMarkStemItem, studentSpans: MsSpan[]): MsOverlaySegment[] {
  const cuts = new Set<number>([0, item.stem.length]);
  item.keyMarks.forEach((k) => { cuts.add(k.start); cuts.add(k.end); });
  studentSpans.forEach((s) => { cuts.add(s.start); cuts.add(s.end); });
  const pts = [...cuts].sort((a, b) => a - b);
  const segs: MsOverlaySegment[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1];
    if (b <= a) continue;
    const inKey = item.keyMarks.some((k) => a >= k.start && b <= k.end);
    const inStu = studentSpans.some((s) => a >= s.start && b <= s.end);
    if (!inKey && !inStu) continue;
    const kind: MsOverlaySegment["kind"] = inKey && inStu ? "hit" : inKey ? "missed-key" : "student-only";
    const lastSeg = segs[segs.length - 1];
    if (lastSeg && lastSeg.kind === kind && a <= lastSeg.end) {
      lastSeg.end = b; lastSeg.text = item.stem.slice(lastSeg.start, b);
    } else segs.push({ start: a, end: b, kind, text: item.stem.slice(a, b) });
  }
  return segs;
}

export type MsClassification = "clean" | "reading-miss" | "knowledge-miss" | "broad";
export function msClassify(item: TgMarkStemItem, studentSpans: MsSpan[], chosenIndex: number): MsClassification {
  if (chosenIndex === item.answerIndex) return "clean";
  const cov = msCoverage(item, studentSpans);
  if (cov >= MS_COVERAGE_THRESHOLD && msBreadth(item, studentSpans) > MS_BREADTH_MAX) return "broad";
  return cov >= MS_COVERAGE_THRESHOLD ? "knowledge-miss" : "reading-miss";
}

export interface MsAutopsy {
  id: string; correct: boolean; classification: MsClassification; coverage: number; breadth: number;
  missedKey: TgMarkStemItem["keyMarks"]; keyMarks: TgMarkStemItem["keyMarks"]; studentSpans: MsSpan[];
  overlay: MsOverlaySegment[];
}
export function msAutopsy(item: TgMarkStemItem, studentSpans: MsSpan[], chosenIndex: number): MsAutopsy {
  return {
    id: item.id,
    correct: chosenIndex === item.answerIndex,
    classification: msClassify(item, studentSpans, chosenIndex),
    coverage: msCoverage(item, studentSpans),
    breadth: msBreadth(item, studentSpans),
    missedKey: item.keyMarks.filter(
      (k) => overlapChars([{ start: k.start, end: k.end }], studentSpans) < (k.end - k.start) / 2,
    ),
    keyMarks: item.keyMarks,
    studentSpans,
    overlay: msOverlaySegments(item, studentSpans),
  };
}

export interface MsRun {
  setId: string; idx: number; phase: "marking" | "answering" | "autopsy" | "done";
  selected: number[]; lockedSpans: MsSpan[] | null; chosen: number | null; results: MsAutopsy[];
}
export function msCreateRun(set: TgMarkStemSet): MsRun {
  return { setId: set.id, idx: 0, phase: "marking", selected: [], lockedSpans: null, chosen: null, results: [] };
}
export function msToggleMark(run: MsRun, tokenIdx: number): MsRun {
  if (run.phase !== "marking") return run;
  const selected = run.selected.includes(tokenIdx)
    ? run.selected.filter((i) => i !== tokenIdx)
    : [...run.selected, tokenIdx];
  return { ...run, selected };
}
export function msLockMarks(run: MsRun, item: TgMarkStemItem): MsRun {
  if (run.phase !== "marking") return run;
  if (!run.selected.length) return run; // core zero-mark guard: mirrors the UI floor — zero marks cannot lock
  return { ...run, lockedSpans: msMarksToSpans(msTokenise(item.stem), run.selected), phase: "answering" };
}
export function msAnswer(run: MsRun, item: TgMarkStemItem, choiceIdx: number): MsRun {
  if (run.phase !== "answering") return run;
  return { ...run, chosen: choiceIdx, results: [...run.results, msAutopsy(item, run.lockedSpans ?? [], choiceIdx)], phase: "autopsy" };
}
export function msNextItem(run: MsRun, set: TgMarkStemSet): MsRun {
  if (run.phase !== "autopsy") return run;
  const idx = run.idx + 1;
  return { ...run, idx, phase: idx >= set.items.length ? "done" : "marking", selected: [], lockedSpans: null, chosen: null };
}
/** Per-run readout: per-item facts in run order. Nothing else. */
export function msReadout(run: MsRun): { id: string; outcome: MsClassification; correct: boolean; coverage: number; breadth: number }[] {
  return run.results.map((r) => ({ id: r.id, outcome: r.classification, correct: r.correct, coverage: r.coverage, breadth: r.breadth }));
}
