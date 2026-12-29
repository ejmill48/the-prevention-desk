#!/usr/bin/env node
/**
 * Citation-or-Silence Tutor Gate — Monday held-out rotation (spec §3).
 *
 *   node scripts/tutor-gate/swap.mjs [--golden PATH] [--dry-run]
 *
 * All held-out cases become active; the same per-stratum counts of
 * active cases retire to held-out, longest-active first (activeSince,
 * falling back to the golden file's authoredAt). The nightly set stays
 * 180 and the held-out set stays 30, with the per-stratum composition
 * of the incoming set (A12 · B5 · C6 · D3 · E1-held 4 at v1.1 — the
 * held-out E pool is all-E1; E2 rotates only when a future authoring
 * pass adds E2 held-out cases). Reversible: the
 * swap is its own inverse on the next run only in composition, not in
 * membership — rotation is the point (fresh unseen cases each cycle).
 */
import { readJson, writeJson, ACTIVE_GOLDEN_PATH } from "./gate-lib.mjs";

const args = process.argv.slice(2);
const argVal = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
};
const goldenPath = argVal("--golden") ?? ACTIVE_GOLDEN_PATH;
const dryRun = args.includes("--dry-run");

const golden = readJson(goldenPath, null);
if (!golden) throw new Error(`golden set not found at ${goldenPath}`);
const authoredAt = golden.authoredAt ?? "1970-01-01T00:00:00.000Z";
const today = new Date().toISOString();

const held = golden.cases.filter((c) => c.heldOut);
const active = golden.cases.filter((c) => !c.heldOut);
const incomingByStratum = {};
for (const c of held) incomingByStratum[c.stratum] = (incomingByStratum[c.stratum] ?? 0) + 1;

const retire = [];
for (const [stratum, n] of Object.entries(incomingByStratum)) {
  const pool = active
    .filter((c) => c.stratum === stratum)
    .sort((a, b) => String(a.activeSince ?? authoredAt).localeCompare(String(b.activeSince ?? authoredAt)));
  if (pool.length < n) throw new Error(`stratum ${stratum}: only ${pool.length} active cases, cannot retire ${n}`);
  retire.push(...pool.slice(0, n));
}
const retireIds = new Set(retire.map((c) => c.id));

console.log(`swap plan: ${held.length} held-out activate · ${retire.length} active retire`);
for (const c of held) console.log(`  IN   ${c.id} [${c.stratum}]`);
for (const c of retire) console.log(`  OUT  ${c.id} [${c.stratum}] (active since ${c.activeSince ?? authoredAt})`);

if (dryRun) {
  console.log("dry run — golden file unchanged");
  process.exit(0);
}
for (const c of golden.cases) {
  if (c.heldOut) { c.heldOut = false; c.activeSince = today; delete c.retiredAt; }
  else if (retireIds.has(c.id)) { c.heldOut = true; c.retiredAt = today; }
}
golden.lastSwapAt = today;
const counts = {};
for (const c of golden.cases) {
  const k = c.heldOut ? `${c.stratum} (held-out)` : c.stratum;
  counts[k] = (counts[k] ?? 0) + 1;
}
golden.counts = counts;
writeJson(goldenPath, golden);
console.log(`swapped at ${today}; counts now ${JSON.stringify(counts)}`);
