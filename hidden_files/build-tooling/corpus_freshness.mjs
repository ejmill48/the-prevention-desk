#!/usr/bin/env node
/**
 * Corpus-freshness gate — FAIL-CLOSED pipeline step (Oct 19, 2026).
 *
 * Wired into build_all.py immediately after import_banks, on the Combined
 * Recheck's §4 recommendation (hidden_files/Combined Recheck - H4 RC
 * EMT062 - 2026-10-19.md). The mechanism it closes: the pipeline refreshes
 * the banks (import_banks.py) but never rebuilds the tutor corpus, so any
 * bank-touching pass that did not separately remember the corpus left the
 * tutor teaching stale content while every battery stayed green — the
 * Oct 18→19 window in which 4 chunks (q:emt-062, q:emt-140, q:ff1-139,
 * q:ff2-025) silently predated their bank cures. bankHash was only ever
 * verified against runtime cache rows, never against the bank files, so
 * the stale chunks were internally consistent and invisible.
 *
 * This gate recomputes every question chunk's bankHash from the CURRENT
 * bank files (the canonical spec-§2.4 hash — identical code lives in
 * webapp/scripts/build-tutor-corpus.mjs and webapp/lib/questions.ts) and
 * fails the build on ANY mismatch, naming the offending chunk ids:
 *   - a chunk whose stored bankHash differs from its bank record's hash;
 *   - a chunk whose question no longer exists in the banks;
 *   - a chunk for a bank question now flagged (the corpus excludes
 *     flagged items by rule — a surviving chunk is stale by definition);
 *   - an unflagged bank question with no chunk (corpus left behind).
 * Glossary/doc chunks carry no bankHash and are out of scope here.
 *
 * Exit 0 = fresh. Exit 1 = stale; the cure is to rebuild the corpus
 * (node webapp/scripts/build-tutor-corpus.mjs) and re-run — never to
 * hand-edit corpus.json or waive this gate.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const HOME = "/home/hatch";
const GOAL = path.join(HOME, "workspace/goals/side-business-red-tag-prep-exam-products");
const WEBAPP = path.join(GOAL, "webapp");
const sha256 = (s) => createHash("sha256").update(s, "utf8").digest("hex");

/** Canonical bank-record hash (spec §2.4) — kept byte-identical to
 *  build-tutor-corpus.mjs bankHashOf / lib/questions.ts bankHashOf. */
function bankHashOf(q) {
  return sha256(
    JSON.stringify([
      q.stem,
      q.options,
      q.answerIndex,
      q.explanation,
      q.citation ?? null,
      q.answerIndices ?? null,
      q.correctOrder ?? null,
    ]),
  );
}

const BANK_FILES = ["fi1", "fi2", "cfi", "ff1", "ff2", "emt", "fi2-timed"];
const bankById = new Map();
for (const name of BANK_FILES) {
  const bank = JSON.parse(
    fs.readFileSync(path.join(WEBAPP, "data", "questions", `${name}.json`), "utf8"),
  );
  for (const q of bank) bankById.set(q.id, q);
}

const corpus = JSON.parse(
  fs.readFileSync(path.join(WEBAPP, "data", "tutor", "corpus.json"), "utf8"),
);
const questionChunks = corpus.filter((c) => c.kind === "question");

const problems = [];
const chunkedIds = new Set();
for (const chunk of questionChunks) {
  chunkedIds.add(chunk.questionId);
  const q = bankById.get(chunk.questionId);
  if (!q) {
    problems.push(`${chunk.id} — question ${chunk.questionId} no longer exists in the banks`);
    continue;
  }
  if (q.flagged) {
    problems.push(`${chunk.id} — bank question ${q.id} is flagged; flagged items are excluded from the corpus, so this chunk is stale`);
    continue;
  }
  if (!chunk.bankHash) {
    problems.push(`${chunk.id} — chunk carries no bankHash`);
    continue;
  }
  const expected = bankHashOf(q);
  if (chunk.bankHash !== expected) {
    problems.push(`${chunk.id} — bankHash mismatch (corpus ${chunk.bankHash.slice(0, 12)}… ≠ bank ${expected.slice(0, 12)}…)`);
  }
}
for (const q of bankById.values()) {
  if (!q.flagged && !chunkedIds.has(q.id)) {
    problems.push(`q:${q.id} — unflagged bank question has NO corpus chunk (corpus left behind)`);
  }
}

if (problems.length > 0) {
  console.error(`\n*** CORPUS FRESHNESS GATE — ${problems.length} stale chunk(s) ***`);
  for (const p of problems) console.error(`  ${p}`);
  console.error(
    "The tutor corpus does not match the current banks. Rebuild it\n" +
      "(node webapp/scripts/build-tutor-corpus.mjs) and re-run the pipeline.\n" +
      "Never hand-edit corpus.json and never waive this gate.",
  );
  process.exit(1);
}
console.log(
  `corpus freshness: ${questionChunks.length} question chunks verified against the current banks — all bankHash values match, no orphans, no gaps.`,
);
