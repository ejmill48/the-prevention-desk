/**
 * Canonical integer-guard test suite — the harness cases of record
 * (scripts/canonical-guard-harness.mjs, QA-delta charge Dec 22, 2026)
 * in node:test form, so the repo carries a real coverage-producing
 * test step (Codecov wiring, Dec 23, 2026). The harness remains the
 * standalone fixture; this suite is the CI form of the same checks.
 * Run: npm test  ·  Coverage: npm run test:coverage (Node >= 22).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeItem, normalizeBank, practiceSample, flashcardsFor } from "../lib/canonical.ts";

const base = { id: "fx-1", question: "Stem?", options: { A: "one", B: "two", C: "three", D: "four" }, rationale: "why" };

test("fractional answer_index 0.5 rejected", () => {
  assert.equal(normalizeItem({ ...base, answer_index: 0.5 }), null);
});

test("fractional correct_index 2.5 rejected", () => {
  assert.equal(normalizeItem({ ...base, correct_index: 2.5 }), null);
});

test("negative answer_index -1 rejected", () => {
  assert.equal(normalizeItem({ ...base, answer_index: -1 }), null);
});

test("answer_index 4 (== options length) rejected", () => {
  assert.equal(normalizeItem({ ...base, answer_index: 4 }), null);
});

test("integer answer_index 1 passes", () => {
  const item = normalizeItem({ ...base, answer_index: 1 });
  assert.ok(item);
  assert.equal(item.keyIndex, 1);
});

test("letter correct_answer B passes as 1", () => {
  const item = normalizeItem({ ...base, correct_answer: "B" });
  assert.ok(item);
  assert.equal(item.keyIndex, 1);
});

test("numeric-string answer_index '2' passes as 2", () => {
  const item = normalizeItem({ ...base, answer_index: "2" });
  assert.ok(item);
  assert.equal(item.keyIndex, 2);
});

const mixed = [
  { ...base, id: "fx-ok-1", answer_index: 0 },
  { ...base, id: "fx-frac", answer_index: 0.5 },
  { ...base, id: "fx-neg", answer_index: -2 },
  { ...base, id: "fx-ok-2", correct_answer: "C" },
];

test("normalizeBank keeps only the 2 valid items", () => {
  assert.equal(normalizeBank(mixed).length, 2);
});

test("practiceSample carries no fractional key", () => {
  const sample = practiceSample(normalizeBank(mixed));
  assert.ok(sample.every((i) => Number.isInteger(i.keyIndex)));
});

test("flashcardsFor yields no undefined back", () => {
  const deck = flashcardsFor(normalizeBank(mixed));
  assert.ok(deck.every((c) => typeof c.back === "string" && !c.back.startsWith("undefined")));
});
