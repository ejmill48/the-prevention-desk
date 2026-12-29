import { CERTS } from "./certs";
import { bankFor, timedBank } from "./questions";
import type { CertSlug, Question } from "./types";

/**
 * FORK-3-A (ruled Oct 21, 2026, Eric via the seat): SCREEN AT SAVE.
 *
 * A collection note that reproduces bank text — a question stem, an
 * option, or the question's explanation, verbatim or near-verbatim —
 * is blocked at save, so copied content can never enter the shared
 * layer in the first place. The ruling's balance: catch the paste,
 * never punish an honest note — a member quoting a section number
 * or a short phrase must pass.
 *
 * (The corpus originally indexed stems and options only; the
 * Entitlement Integrity Audit, F-3, Oct 21, 2026, proved a 16-word
 * verbatim run from a question's authored explanation passed the
 * screen and was stored in the shared crew layer while the same-
 * length stem run blocked. Explanations are bank content — the
 * teaching layer of every question — so the corpus now indexes
 * them under the same thresholds.)
 *
 * Method (deterministic, no ML): the note and every bank
 * stem/option/explanation are normalized to word tokens (lowercase,
 * punctuation stripped).
 * The note's 5-word shingles are looked up in an inverted index over
 * the whole corpus the Desk holds (every cert bank + the timed bank).
 * The note is blocked when, against ONE bank text, either:
 *   (a) containment — at least half of the note's shingles appear in
 *       that text (and at least 4 shingles hit), i.e. the note is
 *       mostly drawn from a single question/option; or
 *   (b) verbatim run — 8+ consecutive note shingles hit the same
 *       text, i.e. a run of 12+ identical consecutive words, however
 *       much own-words padding surrounds it.
 * Notes under 8 tokens always pass: they cannot carry a stem, and a
 * short phrase is the member's to quote. Corpus texts under 5 tokens
 * are not indexed (too short to be distinctive bank text).
 *
 * Where the line falls (by construction, and probed by the harness):
 * a verbatim stem scores containment 1.0 → blocked. A light edit
 * (a couple of words swapped, punctuation/case changed) keeps most
 * shingles → blocked. A heavy paraphrase (every few words changed)
 * breaks nearly every 5-word window → passes — which is the policy
 * working as stated: own words are the norm, bank wording is not.
 */

export const SCREEN_SHINGLE_WORDS = 5;
export const SCREEN_MIN_NOTE_TOKENS = 8;
export const SCREEN_CONTAINMENT = 0.5;
export const SCREEN_MIN_HITS = 4;
export const SCREEN_RUN_SHINGLES = 8;

function tokensOf(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function shinglesOf(tokens: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i + SCREEN_SHINGLE_WORDS <= tokens.length; i++) {
    out.push(tokens.slice(i, i + SCREEN_SHINGLE_WORDS).join(" "));
  }
  return out;
}

let corpusIndex: Map<string, number[]> | null = null;

/** shingle → corpus text ids containing it. Built once, lazily. */
function bankShingleIndex(): Map<string, number[]> {
  if (corpusIndex) return corpusIndex;
  const index = new Map<string, number[]>();
  let textId = 0;
  const addText = (raw: string) => {
    const tokens = tokensOf(raw);
    if (tokens.length < SCREEN_SHINGLE_WORDS) return;
    const id = textId++;
    for (const shingle of new Set(shinglesOf(tokens))) {
      const list = index.get(shingle);
      if (list) list.push(id);
      else index.set(shingle, [id]);
    }
  };
  const addQuestion = (q: Question) => {
    addText(q.stem);
    for (const opt of q.options ?? []) addText(opt);
    // The authored rationale is bank text too (F-3 cure, above):
    // a verbatim explanation run must block exactly as a stem run does.
    if (q.explanation) addText(q.explanation);
  };
  for (const cert of Object.keys(CERTS) as CertSlug[]) bankFor(cert).forEach(addQuestion);
  timedBank().forEach(addQuestion);
  corpusIndex = index;
  return index;
}

/** True when the note reproduces bank text closely enough to block.
 *  Null/blank notes are never blocked (clearing a note is a save too). */
export function noteScreenBlocks(note: string | null): boolean {
  if (!note) return false;
  const tokens = tokensOf(note);
  if (tokens.length < SCREEN_MIN_NOTE_TOKENS) return false;
  const shingles = shinglesOf(tokens);
  if (shingles.length === 0) return false;
  const index = bankShingleIndex();

  const hits = new Map<number, number>();
  let prevHitSet = new Set<number>();
  const runs = new Map<number, number>();
  let maxRun = 0;
  for (const shingle of shingles) {
    const texts = index.get(shingle) ?? [];
    const hitSet = new Set(texts);
    for (const id of hitSet) {
      hits.set(id, (hits.get(id) ?? 0) + 1);
      const run = (prevHitSet.has(id) ? (runs.get(id) ?? 0) : 0) + 1;
      runs.set(id, run);
      if (run > maxRun) maxRun = run;
    }
    prevHitSet = hitSet;
  }
  if (maxRun >= SCREEN_RUN_SHINGLES) return true;
  for (const count of hits.values()) {
    if (count >= SCREEN_MIN_HITS && count / shingles.length >= SCREEN_CONTAINMENT) {
      return true;
    }
  }
  return false;
}
