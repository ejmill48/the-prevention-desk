import type { TgCase, TgCaseSpec } from "./tg-casebook-data";

/**
 * The Casebook (NGR-15) — deterministic checker core (TypeScript port).
 * This implementation must match the static and app engines
 * (files/site/tg-casebook.js) verdict-for-verdict. Hardened checker
 * (2026-10-19 fix):
 *
 * 1. Token-sequence matching only. A concept hits when one of its
 *    phrasings occurs as a CONTIGUOUS token sequence (case- and
 *    punctuation-insensitive). Words of a phrasing scattered across
 *    the writing do not count — no token-anywhere fallback.
 * 2. Proposition floor for RULE, measured on the honest corpus (the
 *    12 governing rules plus the 12 spec'd rule phrasings): shortest
 *    honest text 19 tokens; highest concept-token coverage 0.583. A
 *    text under TG_MIN_TOKENS tokens, or with coverage above
 *    TG_MAX_COVERAGE, files at best as uncertain.
 * 3. Negation scope: a negation token within 4 tokens before a
 *    phrase's start negates that phrase, unless the negation is part
 *    of a matched phrase itself ("do not assist"). A negated
 *    inversion counts as rule support, not as an inversion; a negated
 *    affirm-concept counts as an inversion signal; a negation whose
 *    clause holds nothing spec'd is unresolved and caps the verdict
 *    at uncertain.
 * 4. Inversions match as token sequences with at most 1 token
 *    intervening between consecutive phrase tokens.
 * 5. A fired ambiguity trigger caps the verdict at uncertain unless
 *    every concept matched and, where the spec carries
 *    disambiguators (fi2-001), one of them is present.
 *
 * The check path is string and concept logic only — no network call,
 * no model, no outside service anywhere in it. The checker never
 * edits the student's text: wording is filed exactly as written.
 */

const TG_MIN_TOKENS = 12;
const TG_MAX_COVERAGE = 0.7;
const TG_NEGATIONS = new Set([
  "not", "never", "no", "don't", "won't", "cannot", "can't", "isn't",
  "aren't", "doesn't", "nor", "without",
]);
const TG_STOPWORDS = new Set([
  "the", "a", "an", "is", "to", "of", "and", "or", "by", "in", "on",
  "at", "for", "from", "with", "that", "this", "it", "its", "are",
  "was", "were", "be", "been", "him", "her", "his", "she", "he",
  "they", "you", "we", "so", "as", "if",
]);

function tgTokenizeSegments(text: string): { tokens: string[]; segOf: number[] } {
  const segs = String(text ?? "").split(/[.;:!?()\[\]{}—–]/);
  const tokens: string[] = [];
  const segOf: number[] = [];
  segs.forEach((seg, si) => {
    const m = seg.toLowerCase().replace(/’/g, "'").match(/[a-z0-9]+(?:'[a-z]+)?/g) || [];
    for (const w of m) {
      tokens.push(w);
      segOf.push(si);
    }
  });
  return { tokens, segOf };
}

export function tgNormalize(text: string): string {
  return tgTokenizeSegments(text).tokens.join(" ");
}

function tgPhraseTokens(p: string): string[] {
  return tgTokenizeSegments(p).tokens;
}

function tgFindContig(tokens: string[], pt: string[]): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  if (!pt.length) return out;
  for (let i = 0; i + pt.length <= tokens.length; i++) {
    let ok = true;
    for (let j = 0; j < pt.length; j++) {
      if (tokens[i + j] !== pt[j]) {
        ok = false;
        break;
      }
    }
    if (ok) out.push([i, i + pt.length]);
  }
  return out;
}

function tgFindGap(tokens: string[], pt: string[]): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  if (!pt.length) return out;
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i] !== pt[0]) continue;
    let pos = i;
    let ok = true;
    for (let k = 1; k < pt.length; k++) {
      let nxt = -1;
      for (let j = pos + 1; j <= pos + 2 && j < tokens.length; j++) {
        if (tokens[j] === pt[k]) {
          nxt = j;
          break;
        }
      }
      if (nxt < 0) {
        ok = false;
        break;
      }
      pos = nxt;
    }
    if (ok) out.push([i, pos + 1]);
  }
  return out;
}

export interface TgCheckResult {
  verdict: "rule" | "divergent" | "uncertain";
  kind: "rule" | "question";
  uncertain: boolean;
  matched: string[];
  missing: string[];
  inversion: string | null;
  ambiguity: string[];
  negatedInversions: string[];
  negatedConcepts: string[];
  unresolvedNegation: boolean;
  tokenCount: number;
  coverage: number;
}

interface TgOcc {
  s: number;
  e: number;
  phrase: string;
}

export function tgCheckEntry(spec: TgCaseSpec, text: string): TgCheckResult {
  const { tokens, segOf } = tgTokenizeSegments(text);
  const vocab = new Set<string>();
  for (const c of spec.concepts) for (const p of c.phrases) for (const w of tgPhraseTokens(p)) vocab.add(w);
  for (const p of spec.inversions) for (const w of tgPhraseTokens(p)) vocab.add(w);
  for (const p of spec.ambiguity) for (const w of tgPhraseTokens(p)) vocab.add(w);
  for (const w of TG_STOPWORDS) vocab.delete(w);
  for (const w of TG_NEGATIONS) vocab.delete(w);

  const conceptOccs: TgOcc[] = [];
  const matched: string[] = [];
  const missing: string[] = [];
  const covered = new Set<number>();
  for (const c of spec.concepts) {
    let hit = false;
    for (const p of c.phrases) {
      for (const [s, e] of tgFindContig(tokens, tgPhraseTokens(p))) {
        conceptOccs.push({ s, e, phrase: p });
        hit = true;
        for (let x = s; x < e; x++) covered.add(x);
      }
    }
    (hit ? matched : missing).push(c.name);
  }
  const invOccs: TgOcc[] = [];
  for (const p of spec.inversions) {
    for (const [s, e] of tgFindGap(tokens, tgPhraseTokens(p))) invOccs.push({ s, e, phrase: p });
  }
  const allOccs = [...conceptOccs, ...invOccs];
  const negIdx: number[] = [];
  tokens.forEach((w, i) => {
    if (TG_NEGATIONS.has(w)) negIdx.push(i);
  });
  const contained = (i: number) => allOccs.some((o) => o.s <= i && i < o.e);
  const negBefore = (occ: TgOcc) =>
    negIdx.some((i) => occ.s - i >= 1 && occ.s - i <= 4 && !contained(i));

  let inversion: string | null = null;
  const negatedInversions: string[] = [];
  const negatedConcepts: string[] = [];
  let divergent = false;
  for (const occ of invOccs) {
    if (negBefore(occ)) negatedInversions.push(occ.phrase);
    else {
      divergent = true;
      if (inversion === null) inversion = occ.phrase;
    }
  }
  for (const occ of conceptOccs) {
    if (negBefore(occ)) {
      negatedConcepts.push(occ.phrase);
      divergent = true;
    }
  }
  let unresolvedNegation = false;
  for (const i of negIdx) {
    if (unresolvedNegation || contained(i)) continue;
    if (allOccs.some((o) => o.s - i >= 1 && o.s - i <= 4)) continue;
    let placed = false;
    tokens.forEach((w, j) => {
      if (segOf[j] === segOf[i] && vocab.has(w)) placed = true;
    });
    if (!placed) unresolvedNegation = true;
  }
  const ambiguity = spec.ambiguity.filter((t) => tgFindContig(tokens, tgPhraseTokens(t)).length > 0);
  const coverage = tokens.length ? covered.size / tokens.length : 0;
  const floorFail = tokens.length < TG_MIN_TOKENS || coverage > TG_MAX_COVERAGE;
  let verdict: TgCheckResult["verdict"];
  if (divergent) verdict = "divergent";
  else if (missing.length) verdict = "uncertain";
  else if (floorFail || unresolvedNegation) verdict = "uncertain";
  else if (ambiguity.length) {
    const dis = spec.disambiguators || [];
    const resolved =
      !dis.length || dis.some((d) => tgFindContig(tokens, tgPhraseTokens(d)).length > 0);
    verdict = resolved ? "rule" : "uncertain";
  } else verdict = "rule";
  return {
    verdict,
    kind: verdict === "rule" ? "rule" : "question",
    uncertain: verdict === "uncertain",
    matched,
    missing,
    inversion,
    ambiguity,
    negatedInversions,
    negatedConcepts,
    unresolvedNegation,
    tokenCount: tokens.length,
    coverage: Math.round(coverage * 1000) / 1000,
  };
}

export function tgSolveCheck(caseObj: TgCase, chosenIndex: number): boolean {
  return chosenIndex === caseObj.key;
}

export interface TgEntry {
  text: string;
  verdict: "rule" | "divergent" | "uncertain";
  kind: "rule" | "question";
  uncertain: boolean;
  matched: string[];
  missing: string[];
}

export interface TgBook {
  solved: Record<string, boolean>;
  entries: Record<string, TgEntry>;
}

export function tgEmptyBook(): TgBook {
  return { solved: {}, entries: {} };
}

export function tgMarkSolved(book: TgBook, caseId: string): TgBook {
  return { solved: { ...book.solved, [caseId]: true }, entries: { ...book.entries } };
}

/**
 * File an entry: runs the checker, stores the wording exactly as
 * written. Refusal: a page only opens for a solved case — filing into
 * a book where the case is not marked solved returns the book
 * unchanged, with a question-kind entry shape so mounts handle it
 * uniformly.
 */
export function tgFileEntry(
  book: TgBook,
  caseObj: TgCase,
  text: string,
): { book: TgBook; entry: TgEntry; result: TgCheckResult } {
  const result = tgCheckEntry(caseObj.spec, text);
  if (!book.solved || !book.solved[caseObj.id]) {
    return {
      book,
      entry: {
        text: String(text ?? ""),
        verdict: "uncertain",
        kind: "question",
        uncertain: true,
        matched: result.matched,
        missing: result.missing,
      },
      result,
    };
  }
  const entry: TgEntry = {
    text: String(text ?? ""),
    verdict: result.verdict,
    kind: result.kind,
    uncertain: result.uncertain,
    matched: result.matched,
    missing: result.missing,
  };
  return {
    book: { solved: { ...book.solved }, entries: { ...book.entries, [caseObj.id]: entry } },
    entry,
    result,
  };
}

/**
 * Storage trust: a stored verdict is a cache only. Every stored
 * entry's verdict is recomputed from its stored text through the
 * checker; the recomputed verdict is what renders and is stored.
 */
export function tgRecomputeBook(book: TgBook, cases: TgCase[]): TgBook {
  const entries: Record<string, TgEntry> = {};
  for (const [id, e] of Object.entries(book.entries || {})) {
    const c = cases.find((x) => x.id === id);
    if (!c || !e || typeof e.text !== "string") {
      entries[id] = e;
      continue;
    }
    const res = tgCheckEntry(c.spec, e.text);
    entries[id] = {
      text: e.text,
      verdict: res.verdict,
      kind: res.kind,
      uncertain: res.uncertain,
      matched: res.matched,
      missing: res.missing,
    };
  }
  return { solved: { ...(book.solved || {}) }, entries };
}
