#!/usr/bin/env node
/**
 * SOURCE-ITEM ID SET — generator + sync check (soft-404 extension,
 * Oct 22, 2026; see lib/route-validity.ts and the EXTENSION ADDENDUM
 * in hidden_files/wave-2026-10-22/CURE LANE B RECORD - 2026-10-22.md).
 *
 * /source/[questionId] resolves through questionById() in
 * lib/questions.ts, whose QUESTION_BY_ID map is folded from exactly
 * seven bank files: BANKS (fi1 · fi2 · cfi · ff1 · ff2 · emt) plus
 * TIMED_FI2 (fi2-timed). The proxy's slug guard needs that same id
 * set to answer a true 404 for an unknown id — but the proxy bundle
 * must never pull the banks themselves (they carry stems, options,
 * and answer keys). This script derives the IDS ONLY from the same
 * seven files and writes them to data/source-question-ids.json,
 * which lib/route-validity.ts imports.
 *
 * Discipline (the Lane B lab-id rule, mechanized): the committed
 * JSON is generated, never hand-edited. `npm run prebuild` re-runs
 * this generator, so a bank change refreshes the set in the build
 * path itself; `--check` re-derives and fails on any drift, the
 * same proof shape as the lab-id sync in the Lane B exercise.
 *
 * Usage:
 *   node scripts/build-source-question-ids.mjs          regenerate
 *   node scripts/build-source-question-ids.mjs --check  verify only
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "data", "source-question-ids.json");

// Exactly the files lib/questions.ts folds into QUESTION_BY_ID.
const BANK_FILES = ["fi1", "fi2", "cfi", "ff1", "ff2", "emt", "fi2-timed"];

function derive() {
  const ids = new Set();
  for (const name of BANK_FILES) {
    const bank = JSON.parse(
      readFileSync(join(ROOT, "data", "questions", `${name}.json`), "utf8"),
    );
    for (const q of bank) {
      if (typeof q?.id !== "string" || q.id.length === 0) {
        throw new Error(`${name}.json: a question row carries no string id`);
      }
      ids.add(q.id);
    }
  }
  return [...ids].sort();
}

const derived = derive();
const rendered = `${JSON.stringify(derived, null, 1)}\n`;

if (process.argv.includes("--check")) {
  let committed;
  try {
    committed = JSON.parse(readFileSync(OUT, "utf8"));
  } catch {
    console.error("FAIL: data/source-question-ids.json is missing or unreadable — run the generator.");
    process.exit(1);
  }
  const committedSet = new Set(committed);
  const missing = derived.filter((id) => !committedSet.has(id));
  const extra = committed.filter((id) => !derived.includes(id));
  if (missing.length || extra.length || committed.length !== derived.length) {
    console.error(
      `FAIL: source-question-ids drift — derived ${derived.length}, committed ${committed.length}, ` +
        `missing ${missing.length} (e.g. ${missing.slice(0, 3).join(", ")}), ` +
        `extra ${extra.length} (e.g. ${extra.slice(0, 3).join(", ")}). Regenerate; never hand-edit.`,
    );
    process.exit(1);
  }
  console.log(`PASS: source-question-ids in sync — ${derived.length} ids derived from ${BANK_FILES.length} bank files, committed set identical.`);
} else {
  writeFileSync(OUT, rendered);
  console.log(`WROTE data/source-question-ids.json — ${derived.length} ids from ${BANK_FILES.length} bank files.`);
}
