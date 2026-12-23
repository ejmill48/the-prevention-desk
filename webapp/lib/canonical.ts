/**
 * Canonical layer — re-baselined Dec 21–22, 2026.
 *
 * The original Dec 19 pin registry was lost with the construction tree.
 * This layer was re-seated from Division's assembled set
 * (canonical-rebaseline-dec21.zip, SHA-256 2f0a919f…) with FRESH pins
 * generated at seating time (data/canonical/slot-registry.json). It is
 * not the original verified set and is never presented as one.
 * SME verified-complete: 0/152. scoredSimulationEligible: false.
 *
 * Reader normalizer (Implementation Report 12, re-applied): the banks
 * carry four item dialects —
 *   (i)   question + options object + correct_answer letter
 *   (ii)  question + options array + answer_index number
 *   (iii) stem + options array + correct_index number (Session 11 banks)
 *   (iv)  prompt + choices + correct_key letter (supplemental)
 * plus camelCase answerIndex spellings in the re-seated banks.
 * The pre-fix normalizer read only (i); dialect (ii) fell through to
 * "ABCD".indexOf("") = 0 and every key was forced to A, and FO1's bank
 * (stem + answer_index) parsed zero items. This normalizer reads all
 * dialects, validates BEFORE slicing samples, and never touches bank
 * bytes.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

export interface CanonicalItem {
  id: string;
  stem: string;
  options: string[];
  /** zero-based index into options */
  keyIndex: number;
  explanation?: string;
  citation?: string;
}

type RawItem = Record<string, unknown>;

function optionsArray(raw: RawItem): string[] | null {
  const opts = (raw.options ?? raw.choices) as unknown;
  if (Array.isArray(opts)) return opts.map((o) => String(o));
  if (opts && typeof opts === "object") {
    // letter-keyed object form: { A: "...", B: "...", ... }
    const keys = Object.keys(opts as object).sort();
    if (keys.length && keys.every((k) => /^[A-E]$/.test(k))) {
      return keys.map((k) => String((opts as Record<string, unknown>)[k]));
    }
  }
  return null;
}

function keyIndex(raw: RawItem, options: string[]): number {
  // letter key forms
  const letter = (raw.correct_answer ?? raw.correct_key ?? raw.correctAnswer) as
    | string
    | undefined;
  if (typeof letter === "string" && /^[A-E]$/i.test(letter.trim())) {
    return letter.trim().toUpperCase().charCodeAt(0) - 65;
  }
  // numeric key forms (number or numeric string)
  const numeric = (raw.answer_index ?? raw.correct_index ?? raw.answerIndex) as
    | number
    | string
    | undefined;
  if (typeof numeric === "number" && Number.isInteger(numeric)) return numeric;
  if (typeof numeric === "string" && /^\d+$/.test(numeric.trim())) {
    return parseInt(numeric.trim(), 10);
  }
  // exact answer-text match
  const text = (raw.answer_text ?? raw.answerText ?? raw.correct) as
    | string
    | undefined;
  if (typeof text === "string") {
    const idx = options.findIndex((o) => o.trim() === text.trim());
    if (idx >= 0) return idx;
  }
  return -1;
}

/** Normalize one raw bank item; returns null when the item is invalid. */
export function normalizeItem(raw: RawItem): CanonicalItem | null {
  if (!raw || typeof raw !== "object") return null;
  const stem = (raw.question ?? raw.stem ?? raw.prompt) as string | undefined;
  if (typeof stem !== "string" || !stem.trim()) return null;
  const options = optionsArray(raw);
  if (!options || options.length < 2) return null;
  const key = keyIndex(raw, options);
  if (!Number.isInteger(key) || key < 0 || key >= options.length) return null;
  return {
    id: String(raw.id ?? ""),
    stem,
    options,
    keyIndex: key,
    explanation: typeof raw.explanation === "string" ? raw.explanation : undefined,
    citation: typeof raw.citation === "string" ? raw.citation : undefined,
  };
}

/** All valid items from a raw bank (array or {questions|items} envelope). */
export function normalizeBank(raw: unknown): CanonicalItem[] {
  const list: unknown[] = Array.isArray(raw)
    ? raw
    : ((raw as RawItem)?.questions as unknown[]) ??
      ((raw as RawItem)?.items as unknown[]) ??
      [];
  const out: CanonicalItem[] = [];
  for (const item of list) {
    const n = normalizeItem(item as RawItem);
    if (n) out.push(n);
  }
  return out;
}

/**
 * Deterministic practice sample: validate the FULL bank first, then
 * slice 5 + 3. (The pre-fix sampler sliced before validation and
 * silently shrank samples.)
 */
export function practiceSample(items: CanonicalItem[], seed = 0): CanonicalItem[] {
  const valid = items.filter(
    (i) =>
      i.stem.trim() &&
      Number.isInteger(i.keyIndex) &&
      i.keyIndex >= 0 &&
      i.keyIndex < i.options.length,
  );
  const start = valid.length > 8 ? seed % (valid.length - 7) : 0;
  return valid.slice(start, start + 8);
}

export interface Flashcard {
  front: string;
  back: string;
}

/** Flashcard deck bound to a lesson's items: front = stem, back = key + why. */
export function flashcardsFor(items: CanonicalItem[]): Flashcard[] {
  return items.map((i) => ({
    front: i.stem,
    back:
      i.options[i.keyIndex] +
      (i.explanation ? ` — ${i.explanation}` : ""),
  }));
}

// ---- Slot registry (server-side) ----

export interface SlotRecord {
  slot: string;
  track: string;
  title: string;
  grain: string | null;
  pin: string | null;
  bodySeated: boolean;
}

interface RegistryFile {
  stamp: string;
  slots: SlotRecord[];
  gaps: unknown;
}

let registryCache: RegistryFile | null = null;

export function loadRegistry(): RegistryFile {
  if (!registryCache) {
    const path = join(process.cwd(), "data/canonical/slot-registry.json");
    registryCache = JSON.parse(readFileSync(path, "utf8")) as RegistryFile;
  }
  return registryCache;
}

export function slotById(slotId: string): SlotRecord | null {
  return loadRegistry().slots.find((s) => s.slot === slotId) ?? null;
}

export function allSlots(): SlotRecord[] {
  return loadRegistry().slots;
}

/** Lesson body markdown from the canonical serving location. */
export function readMarkdownBody(slotId: string): string | null {
  try {
    return readFileSync(
      join(process.cwd(), "data/canonical/bodies", `${slotId}.md`),
      "utf8",
    );
  } catch {
    return null;
  }
}
