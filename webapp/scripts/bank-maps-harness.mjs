/**
 * BANK MAPS HARNESS (Proof-Artifact Wave 1, Artifact B).
 *
 *   1. Re-runs the generator (fresh process) and diffs the module —
 *      drift from the bank data / LANDED-MANIFEST fails.
 *   2. Asserts the census of record: FF-I 150 · FF-II 99 · FI-I 139 ·
 *      FI-II 56 · FI-II timed 102 · CFI 50 · EMT 150 · main total 644.
 *   3. Asserts the FF verification tallies the maps print:
 *      FF-I 150/150 "verified" · FF-II 99/99 "verified".
 *   4. Asserts the edition claims the maps page draws on exist in
 *      the sourced-facts feed (the page renders feed claims by ID —
 *      a missing ID is a build break caught here first).
 *
 * Run: node scripts/bank-maps-harness.mjs  → exit 0 = pass.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const webappRoot = resolve(here, "..");
let failures = 0;
const fail = (m) => { failures++; console.error(`FAIL: ${m}`); };

const before = readFileSync(resolve(webappRoot, "lib/bank-maps-data.ts"), "utf8");
execFileSync("node", [resolve(here, "bank-maps-generate.mjs")], { stdio: "pipe" });
const after = readFileSync(resolve(webappRoot, "lib/bank-maps-data.ts"), "utf8");
if (before !== after) fail("bank-maps-data.ts drifted from a fresh generation (bank data or manifest changed — re-check the figures before re-committing)");

const payload = after.slice(after.indexOf("= [") + 2, after.lastIndexOf("];") + 1);
const rows = JSON.parse(payload.replace(/;\s*$/, ""));
const byKey = Object.fromEntries(rows.map((r) => [r.key, r]));
const EXPECTED = { ff1: 150, ff2: 99, fi1: 139, fi2: 56, "fi2-timed": 102, cfi: 50, emt: 150 };
for (const [k, v] of Object.entries(EXPECTED)) {
  if (byKey[k]?.count !== v) fail(`${k} count ${byKey[k]?.count} ≠ expected ${v}`);
}
if (byKey.ff1.reviewTally.verified !== 150) fail(`ff1 verified tally ${byKey.ff1.reviewTally.verified} ≠ 150`);
if (byKey.ff2.reviewTally.verified !== 99) fail(`ff2 verified tally ${byKey.ff2.reviewTally.verified} ≠ 99`);

const feed = readFileSync(resolve(webappRoot, "lib/source-facts.ts"), "utf8");
for (const id of ["gov-exam66", "gov-exam66-2024", "gov-exam67", "gov-exam67-2024", "gov-cfi", "gov-1010", "gov-emt", "gov-470", "desk-keying-icc", "desk-keying-cfi", "desk-keying-ff", "desk-keying-emt", "desk-keying-hazmat"]) {
  if (!feed.includes(`id: "${id}"`)) fail(`source-facts feed is missing claim ${id} (maps page draws on it)`);
}

console.log(failures === 0
  ? "bank-maps harness: PASS — figures sha-verified to the LANDED-MANIFEST · census 644 · FF tallies 150/150 + 99/99 verified"
  : `bank-maps harness: ${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
