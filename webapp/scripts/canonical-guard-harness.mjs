/**
 * Canonical integer-guard harness — exercises lib/canonical.ts key
 * resolution (QA-delta charge, Dec 22, 2026: a fractional keyIndex 0.5
 * passed the practiceSample validity filter and the flashcard lookup
 * yielded undefined; integer 1 passed correctly).
 * Run: node scripts/canonical-guard-harness.mjs  (Node >= 22 type stripping)
 */
import { normalizeItem, normalizeBank, practiceSample, flashcardsFor } from "../lib/canonical.ts";

let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log(`PASS ${name}`); }
  else { fail++; console.log(`FAIL ${name}`); }
}

const base = { id: "fx-1", question: "Stem?", options: { A: "one", B: "two", C: "three", D: "four" }, rationale: "why" };

// Fractional key (the QA replay case) — rejected at normalization.
check("fractional answer_index 0.5 rejected", normalizeItem({ ...base, answer_index: 0.5 }) === null);
check("fractional correct_index 2.5 rejected", normalizeItem({ ...base, correct_index: 2.5 }) === null);

// Negative key — rejected.
check("negative answer_index -1 rejected", normalizeItem({ ...base, answer_index: -1 }) === null);

// Out-of-range integer — rejected.
check("answer_index 4 (== options length) rejected", normalizeItem({ ...base, answer_index: 4 }) === null);

// Integer keys pass in every supported form.
const byNumber = normalizeItem({ ...base, answer_index: 1 });
check("integer answer_index 1 passes", !!byNumber && byNumber.keyIndex === 1);
const byLetter = normalizeItem({ ...base, correct_answer: "B" });
check("letter correct_answer B passes as 1", !!byLetter && byLetter.keyIndex === 1);
const byString = normalizeItem({ ...base, answer_index: "2" });
check("numeric-string answer_index '2' passes as 2", !!byString && byString.keyIndex === 2);

// The sample + deck over a mixed bank: fractional/negative items never
// reach the sample, and no flashcard back is ever undefined.
const mixed = [
  { ...base, id: "fx-ok-1", answer_index: 0 },
  { ...base, id: "fx-frac", answer_index: 0.5 },
  { ...base, id: "fx-neg", answer_index: -2 },
  { ...base, id: "fx-ok-2", correct_answer: "C" },
];
const normalized = normalizeBank(mixed);
check("normalizeBank keeps only the 2 valid items", normalized.length === 2);
const sample = practiceSample(normalized);
check("practiceSample carries no fractional key", sample.every((i) => Number.isInteger(i.keyIndex)));
const deck = flashcardsFor(normalized);
check("flashcardsFor yields no undefined back", deck.every((c) => typeof c.back === "string" && !c.back.startsWith("undefined")));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
