/**
 * Voice Drills — the deterministic key-fact core (Phase A, Nov 1, 2026).
 *
 * PURE module: no imports, no I/O, no audio anything. The server deck
 * builder (lib/voice-drills.ts) derives each item's key-fact set with
 * deriveKeyFacts(); the client drill (components/VoiceDrills.tsx)
 * checks the candidate's transcript against that set with
 * checkFacts(). Both sides share this one file so the rule the facts
 * were derived by is the rule they are checked by.
 *
 * THE STANDING FENCE (design of record, Three Features Web Scope §3):
 * grading is CONTENT-MATCH ONLY — deterministic presence of the item's
 * key facts in normalized answer text. Nothing here reads, receives,
 * or analyzes audio: no pitch, no accent, no rate, no features of the
 * voice at all. This module sees text only.
 *
 * THE DERIVATION RULE (mechanical, no authoring, no model call).
 * Facts are extracted from the bank item itself, in this order:
 *   1. Content-phrase runs of the CORRECT OPTION (at most 3).
 *   2. Content-phrase runs of the EXPLANATION's first sentence that
 *      are not already in the set (at most 3 more).
 *   3. Number facts the phrase runs did not already carry: a LITERAL
 *      digit in the correct option (with or without a unit — in the
 *      option, a number is presumptively the answer's substance), or
 *      a literal digit in the explanation's first sentence when a
 *      known unit word follows it. ("Literal" matters: number WORDS
 *      fold to digits in normalization, and an incidental "one" in
 *      explanation prose — "one of the most basic" — is not a fact.)
 * A "content-phrase run" is a maximal run of content tokens (tokens
 * that are not stopwords) of length 1–6, broken at stopwords and at
 * sentence punctuation. Within each source, number-bearing runs rank
 * first, then longer runs, then earlier runs. The set is capped at 6
 * facts, deduplicated by normalized token sequence.
 *
 * THE MATCHING RULE. Facts and answers pass through the SAME
 * normalizeTokens(): lowercase, hyphens/apostrophes become spaces,
 * other punctuation is dropped, number words become digits
 * ("thirty-five" → 35, "one hundred twenty" → 120). A fact HITS when
 * its token sequence appears as a contiguous run in the answer's
 * token sequence, where two tokens match when they are equal or equal
 * after stripping one trailing "s" from a token longer than 3 chars
 * (a plural allowance, nothing more).
 *
 * THE LIMITS, stated plainly (also printed on the drill face):
 * the check is text-mechanical. A correct answer said in different
 * words — synonyms the fact phrases do not contain — MISSES, however
 * right it is; the explanation under the result is the teaching, and
 * the fact list is a study readout, never a verdict on the candidate.
 */

const STOPWORDS = new Set([
  "a", "an", "the", "of", "to", "in", "on", "for", "and", "or", "is",
  "are", "was", "were", "be", "been", "being", "by", "at", "from",
  "with", "as", "it", "its", "that", "this", "these", "those", "who",
  "whom", "which", "when", "where", "while", "than", "then", "so",
  "such", "into", "onto", "upon", "per", "via", "any", "all", "each",
  "every", "both", "either", "neither", "not", "no", "only", "also",
  "must", "shall", "should", "would", "can", "could", "may", "might",
  "do", "does", "did", "have", "has", "had", "if", "but",
]);

const UNITS = new Set([
  "feet", "foot", "ft", "inches", "inch", "minutes", "minute", "min",
  "seconds", "second", "sec", "hours", "hour", "hr", "psi", "gpm",
  "degrees", "degree", "percent", "gallons", "gallon", "liters",
  "liter", "metres", "meters", "meter", "miles", "mile", "mph",
  "pounds", "pound", "lbs", "volts", "volt", "amps", "amp", "watts",
  "watt", "years", "year", "months", "month", "weeks", "week", "days",
  "day", "stories", "story", "times", "people", "persons", "occupants",
]);

const ONES: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6,
  seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19,
};
const TENS: Record<string, number> = {
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60,
  seventy: 70, eighty: 80, ninety: 90,
};

function isDigitToken(tok: string): boolean {
  return /^\d+(?:\.\d+)?$/.test(tok);
}

/** Raw tokenization: words and numbers, punctuation kept as markers
 *  so derivation can break runs at sentence ends. */
function rawTokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/['’]/g, " ")
    .replace(/-/g, " ")
    .split(/(\s+|[.,;:!?()[\]"]+)/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
}

const SENTENCE_END = new Set([".", "!", "?"]);

/**
 * Normalize any text (fact source or candidate answer) to the token
 * sequence the matcher compares: lowercase words, punctuation gone,
 * number words folded to digits.
 */
export function normalizeTokens(text: string): string[] {
  const rough = rawTokens(text).filter((t) => !SENTENCE_END.has(t) && t !== "," && t !== ";" && t !== ":" && t !== "(" && t !== ")");
  const out: string[] = [];
  let i = 0;
  while (i < rough.length) {
    const tok = rough[i];
    if (tok in TENS) {
      let val = TENS[tok];
      const next = rough[i + 1];
      if (next !== undefined && next in ONES && ONES[next] > 0 && ONES[next] < 10) {
        val += ONES[next];
        i += 1;
      }
      out.push(String(val));
      i += 1;
      continue;
    }
    if (tok in ONES) {
      let val = ONES[tok];
      let consumed = 1;
      if (rough[i + 1] === "hundred") {
        val = val === 0 ? 100 : val * 100;
        consumed = 2;
        const t2 = rough[i + 2];
        if (t2 !== undefined && t2 in TENS) {
          val += TENS[t2];
          consumed = 3;
          const t3 = rough[i + 3];
          if (t3 !== undefined && t3 in ONES && ONES[t3] > 0 && ONES[t3] < 10) {
            val += ONES[t3];
            consumed = 4;
          }
        } else if (t2 !== undefined && t2 in ONES && ONES[t2] < 20) {
          val += ONES[t2];
          consumed = 3;
        }
      }
      out.push(String(val));
      i += consumed;
      continue;
    }
    if (tok === "hundred") {
      out.push("100");
      i += 1;
      continue;
    }
    out.push(tok);
    i += 1;
  }
  return out;
}

interface Run {
  display: string;
  tokens: string[];
  hasNumber: boolean;
  order: number;
}

/** Content-phrase runs of a text, ranked: number-bearing first, then
 *  longer, then earlier. Display text keeps the source's own words. */
function contentRuns(text: string): Run[] {
  const raw = rawTokens(text);
  const runs: Run[] = [];
  let current: string[] = [];
  let order = 0;
  const flush = () => {
    if (current.length >= 1 && current.length <= 6) {
      const tokens = normalizeTokens(current.join(" "));
      if (tokens.length > 0) {
        runs.push({
          display: current.join(" "),
          tokens,
          // A run is number-bearing when its SOURCE text carries a
          // literal digit — not merely a folded number word ("one
          // boss" is prose, not a measurement).
          hasNumber: current.some((t) => /\d/.test(t)),
          order,
        });
      }
    }
    order += 1;
    current = [];
  };
  for (const tok of raw) {
    if (SENTENCE_END.has(tok) || tok === "," || tok === ";" || tok === ":" || tok === "(" || tok === ")") {
      flush();
      if (SENTENCE_END.has(tok)) order += 1000; // sentence boundary marker weight
      continue;
    }
    const normalized = normalizeTokens(tok);
    const head = normalized[0];
    if (head === undefined || STOPWORDS.has(head)) {
      flush();
      continue;
    }
    current.push(tok);
    if (current.length > 6) {
      // A run longer than 6 tokens is a clause, not a fact: close the
      // run at its first 6 tokens and let the overflow token start
      // the next run.
      const overflow = current[6];
      current = current.slice(0, 6);
      flush();
      current = [overflow];
    }
  }
  flush();
  return runs.sort((a, b) =>
    Number(b.hasNumber) - Number(a.hasNumber) || b.tokens.length - a.tokens.length || a.order - b.order,
  );
}

function firstSentences(text: string, n: number): string {
  const parts = text.split(/(?<=[.!?])\s+/).slice(0, n);
  return parts.join(" ");
}

/** The minimal shape of a bank item the derivation reads. */
export interface KeyFactSource {
  options: string[];
  answerIndex: number;
  explanation: string;
}

/**
 * Derive an item's key-fact set by the rule in this file's header.
 * Returns display strings (the source's own words); matching
 * normalizes them through the same normalizeTokens().
 */
export function deriveKeyFacts(item: KeyFactSource): string[] {
  const correct = item.options[item.answerIndex] ?? "";
  const facts: Run[] = [];
  const seen = new Set<string>();
  const add = (run: Run) => {
    const key = run.tokens.join(" ");
    if (!key || seen.has(key)) return;
    // A run wholly contained in an already-kept run adds nothing.
    for (const kept of facts) {
      const keptKey = kept.tokens.join(" ");
      if (keptKey === key || ` ${keptKey} `.includes(` ${key} `)) return;
    }
    seen.add(key);
    facts.push(run);
  };

  for (const run of contentRuns(correct).slice(0, 3)) add(run);

  const firstSentence = firstSentences(item.explanation, 1);
  for (const run of contentRuns(firstSentence).slice(0, 3)) {
    if (facts.length >= 6) break;
    add(run);
  }

  // Number facts the phrase runs did not already carry: literal
  // digits in the raw source text — from the correct option (unit
  // optional) or from the explanation's first sentence (unit
  // required, so a bare chapter or count mention is not harvested).
  if (facts.length < 6) {
    const carried = new Set(facts.flatMap((f) => f.tokens.filter(isDigitToken)));
    const huntNumbers = (text: string, unitRequired: boolean, orderBase: number) => {
      const raw = rawTokens(text).filter((t) => !SENTENCE_END.has(t));
      for (let i = 0; i < raw.length && facts.length < 6; i++) {
        const m = /^\d+(?:\.\d+)?$/.test(raw[i]) ? raw[i] : null;
        if (m === null || carried.has(m)) continue;
        const unit = raw[i + 1];
        const hasUnit = unit !== undefined && UNITS.has(unit);
        if (unitRequired && !hasUnit) continue;
        carried.add(m);
        const display = hasUnit ? `${m} ${unit}` : m;
        add({ display, tokens: normalizeTokens(display), hasNumber: true, order: orderBase + i });
      }
    };
    huntNumbers(correct, false, 5000);
    if (facts.length < 6) huntNumbers(firstSentences(item.explanation, 1), true, 6000);
  }

  return facts.slice(0, 6).map((f) => f.display);
}

function tokenMatches(a: string, b: string): boolean {
  if (a === b) return true;
  const strip = (t: string) => (t.length > 3 && t.endsWith("s") ? t.slice(0, -1) : t);
  return strip(a) === strip(b) || strip(a) === b || a === strip(b);
}

export interface FactResult {
  fact: string;
  hit: boolean;
}

export interface CheckResult {
  results: FactResult[];
  hits: number;
  total: number;
}

/**
 * Check an answer (typed or transcribed — the checker cannot tell
 * the difference, by design) against an item's key-fact set.
 */
export function checkFacts(facts: string[], answer: string): CheckResult {
  const haystack = normalizeTokens(answer);
  const results = facts.map((fact) => {
    const needle = normalizeTokens(fact);
    let hit = false;
    if (needle.length > 0 && needle.length <= haystack.length) {
      outer: for (let start = 0; start + needle.length <= haystack.length; start++) {
        for (let k = 0; k < needle.length; k++) {
          if (!tokenMatches(needle[k], haystack[start + k])) continue outer;
        }
        hit = true;
        break;
      }
    }
    return { fact, hit };
  });
  return { results, hits: results.filter((r) => r.hit).length, total: results.length };
}
