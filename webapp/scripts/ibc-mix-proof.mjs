#!/usr/bin/env node
/**
 * IBC Module — Phase 3 mix proof (Oct 21, 2026).
 *
 * Exercises the REAL selection logic in lib/ibc.ts (imported directly,
 * Node type stripping — the tei-audit pattern) against the real data:
 *
 *   - 200 seeded sim draws per track over the sim universe (bank ∪ pool)
 *     at the ruled sizes (FI-I 60 Q @ 15% IBC · FI-II 50 Q @ 25% IBC),
 *     plus 200 over the FI-II timed universe (timed bank ∪ pool).
 *     Reports the OBSERVED IBC-share distribution — min / max / mean,
 *     % of draws exactly on target, % within the ±2-item tolerance.
 *   - Section mapping: every pool item resolves to a chapter + section;
 *     per-section counts printed; each section quiz assembles to
 *     min(5, available) items, all from its own section.
 *   - Module tests: FI-I 20 Q / FI-II 25 Q, 100% pool items, unique,
 *     with the chapter split + unfilled chapters printed.
 *
 * Exit 1 on any failed assertion. Read-only: writes nothing.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const load = (name) => JSON.parse(readFileSync(join(root, "data", "questions", name), "utf8"));

const ibc = await import("../lib/ibc.ts");
const {
  IBC_SHARE, MIX_TOLERANCE_ITEMS, SIM_COUNT, TEST_COUNT,
  assembleSimDraw, assembleSectionQuiz, assembleModuleTest,
  chapterOf, sectionForItem, isIBCItem, mixCheck, IBC_SECTIONS,
} = ibc;

const pools = { fi1: load("ibc-fi1.json"), fi2: load("ibc-fi2.json") };
const banks = { fi1: load("fi1.json"), fi2: load("fi2.json") };
const timed = load("fi2-timed.json");

let failures = 0;
const fail = (msg) => { failures++; console.log(`  FAIL: ${msg}`); };
const universe = (bank, pool) => {
  const seen = new Set(bank.map((q) => q.id));
  return [...bank, ...pool.filter((q) => !seen.has(q.id))];
};

console.log("=== IBC MODULE PHASE 3 — MIX PROOF ===");
console.log(`pools: FI-I ${pools.fi1.length} · FI-II ${pools.fi2.length} (expect 44 / 85)`);
// FI-II expectation is 85 since the Session-1 merge (Oct 24, 2026) landed
// 33 pool-only items into ibc-fi2.json; Verify Pass 1 (Oct 25) caught this
// gate still reading the pre-merge 52 — see files/IBC Module - Verify
// Pass 1 - 2026-10-25.md, Item 3.
if (pools.fi1.length !== 44 || pools.fi2.length !== 85) fail("pool sizes drifted");

function runSims(label, cert, univ, runs = 200) {
  const count = SIM_COUNT[cert];
  const target = Math.round(count * IBC_SHARE[cert]);
  const counts = [];
  let exact = 0, within = 0;
  for (let seed = 1; seed <= runs; seed++) {
    const draw = assembleSimDraw({ universe: univ, cert, count, seed });
    if (draw.items.length !== count) fail(`${label} seed ${seed}: drew ${draw.items.length} != ${count}`);
    if (new Set(draw.items.map((q) => q.id)).size !== count) fail(`${label} seed ${seed}: duplicate ids`);
    if (!draw.items.every((q) => univ.some((u) => u.id === q.id))) fail(`${label} seed ${seed}: item outside universe`);
    const check = mixCheck(cert, draw.items);
    if (check.observedIBC !== draw.ibcCount) fail(`${label} seed ${seed}: ibcCount mismatch`);
    counts.push(draw.ibcCount);
    if (draw.ibcCount === target) exact++;
    if (Math.abs(draw.ibcCount - target) <= MIX_TOLERANCE_ITEMS) within++;
  }
  // Determinism: same seed, same draw.
  const a = assembleSimDraw({ universe: univ, cert, count, seed: 42 }).items.map((q) => q.id).join(",");
  const b = assembleSimDraw({ universe: univ, cert, count, seed: 42 }).items.map((q) => q.id).join(",");
  if (a !== b) fail(`${label}: seed 42 not deterministic`);
  const min = Math.min(...counts), max = Math.max(...counts);
  const mean = counts.reduce((x, y) => x + y, 0) / counts.length;
  const hist = {};
  for (const c of counts) hist[c] = (hist[c] ?? 0) + 1;
  console.log(`\n${label}: ${runs} sims × ${count} Q · universe ${univ.length} (${univ.filter(isIBCItem).length} IBC-labeled)`);
  console.log(`  target IBC = ${target} (${IBC_SHARE[cert] * 100}%) · tolerance ±${MIX_TOLERANCE_ITEMS} items`);
  console.log(`  observed IBC count: min ${min} · max ${max} · mean ${mean.toFixed(2)} · share mean ${(mean / count * 100).toFixed(1)}%`);
  console.log(`  exact-on-target: ${exact}/${runs} (${(exact / runs * 100).toFixed(0)}%) · within tolerance: ${within}/${runs} (${(within / runs * 100).toFixed(0)}%)`);
  console.log(`  histogram (IBC count × draws): ${Object.entries(hist).sort((x, y) => x[0] - y[0]).map(([k, v]) => `${k}×${v}`).join("  ")}`);
  if (within !== runs) fail(`${label}: ${runs - within} draws outside tolerance`);
  return { min, max, mean, exact, within, runs };
}

const results = {};
results.fi1 = runSims("FI-I Exam 66 sim (bank ∪ pool)", "fi1", universe(banks.fi1, pools.fi1));
results.fi2timed = runSims("FI-II Exam 67 sim (timed bank ∪ pool)", "fi2", universe(timed, pools.fi2));

// Feasibility diagnostic (NOT a gate): a hypothetical FI-II sim drawn
// from the system bank ∪ pool. Two regimes, both asserted so neither
// an impossible mix nor a silent regime change can pass:
//  · At fi2 = 50 (Phase 3 §8(c), through Oct 25, 2026): the universe
//    held only 34 non-IBC items, so any 50-Q draw carried at least 16
//    IBC items (32%) — the target was unreachable and draws pinned to
//    the floor with a named note.
//  · At fi2 = 56 (the U-3 re-land, Oct 25, 2026 — the six Session-1
//    items restored under the coordinator's adjudication): non-IBC is
//    40, the floor is 10, and a from-bank draw now reaches the 13-item
//    target EXACTLY. The §8(c) floor finding is retired by the re-land;
//    the sim's ruled universe remains the timed bank
//    (bankForMode "sim" → TIMED_FI2) regardless.
{
  const univ = universe(banks.fi2, pools.fi2);
  const nonIBC = univ.filter((q) => !isIBCItem(q)).length;
  const floor = SIM_COUNT.fi2 - nonIBC;
  const target = 13; // round(50 × 25%) — the ruled FI-II center
  const draw = assembleSimDraw({ universe: univ, cert: "fi2", count: SIM_COUNT.fi2, seed: 7 });
  console.log(`\nFI-II from-bank diagnostic: universe ${univ.length} (non-IBC ${nonIBC}) → IBC floor for a 50-Q draw = ${floor} (${(floor / 50 * 100).toFixed(0)}%)`);
  console.log(`  draw: ibcCount ${draw.ibcCount} · exact ${draw.exact} · note: ${draw.note}`);
  if (floor > target) {
    if (draw.ibcCount !== floor || draw.exact !== false || !draw.note) {
      fail("from-bank diagnostic: infeasible regime — draw did not pin to the floor with a named note");
    }
  } else {
    if (draw.ibcCount !== target || draw.exact !== true) {
      fail("from-bank diagnostic: feasible regime — draw did not land exactly on the target");
    }
  }
}

// The shipped FI-II sim serve (pool landing, Oct 22, 2026): the timed
// bank now holds the landed pool (102 items, 63 IBC-labeled), and the
// sim page draws its ruled 50-question set from it through
// assembleSimDraw — the serve must land EXACTLY on the 13-IBC target,
// not merely within tolerance. (Before the landing the serve was the
// whole 50-item bank at 11/50, delta −2, inside tolerance.)
{
  const census = mixCheck("fi2", timed);
  console.log(`\nLanded FI-II timed bank census: ${census.observedIBC}/${census.count} IBC-labeled`);
  const serve = assembleSimDraw({ universe: timed, cert: "fi2", count: SIM_COUNT.fi2, seed: 42 });
  const shipped = mixCheck("fi2", serve.items);
  console.log(`Shipped FI-II sim serve (50-Q draw from the landed bank): ${shipped.observedIBC}/${shipped.count} IBC vs target ${shipped.targetIBC} → delta ${shipped.deltaItems} → exact: ${serve.exact}`);
  if (shipped.observedIBC !== shipped.targetIBC || !serve.exact) fail("shipped sim serve not exact on the IBC target after the landing");
}

console.log("\n=== SECTION MAPPING + QUIZZES ===");
for (const cert of ["fi1", "fi2"]) {
  const pool = pools[cert];
  const unmapped = pool.filter((q) => chapterOf(q) == null);
  if (unmapped.length) fail(`${cert}: ${unmapped.length} pool items with no chapter: ${unmapped.map((q) => q.id).join(", ")}`);
  console.log(`${cert.toUpperCase()} pool by section:`);
  for (const s of IBC_SECTIONS) {
    const quiz = assembleSectionQuiz(pool, s.id);
    const okSection = quiz.items.every((q) => sectionForItem(q) === s.id);
    if (!okSection) fail(`${cert} ${s.id}: quiz contains an item from another section`);
    if (quiz.items.length !== Math.min(5, quiz.available)) fail(`${cert} ${s.id}: quiz size ${quiz.items.length} != min(5, ${quiz.available})`);
    console.log(`  S${s.n} (Ch. ${s.chapter ?? "—"}) ${s.titles[cert]}: ${quiz.available} items → quiz ${quiz.items.length}${quiz.short ? " (SHORT)" : ""}`);
  }
}

console.log("\n=== MODULE TESTS ===");
for (const cert of ["fi1", "fi2"]) {
  const test = assembleModuleTest(pools[cert], cert);
  const poolIds = new Set(pools[cert].map((q) => q.id));
  if (test.items.length !== TEST_COUNT[cert]) fail(`${cert}: test has ${test.items.length} != ${TEST_COUNT[cert]}`);
  if (!test.items.every((q) => poolIds.has(q.id))) fail(`${cert}: test contains a non-pool item`);
  if (new Set(test.items.map((q) => q.id)).size !== test.items.length) fail(`${cert}: test has duplicates`);
  console.log(`${cert.toUpperCase()} module test: ${test.items.length} Q · ${test.timeLimitSec}s (${test.timeLimitSec / 60} min @ 2 min/Q)`);
  console.log(`  chapter split: ${Object.entries(test.chapterSplit).map(([ch, n]) => `Ch.${ch}=${n}`).join(" · ")}`);
  console.log(`  unfilled §1.4 chapters (no pool items): ${test.unfilledChapters.length ? test.unfilledChapters.map((c) => `Ch.${c}`).join(", ") : "none"}`);
}

console.log(failures === 0 ? "\nMIX PROOF: ALL ASSERTIONS PASS" : `\nMIX PROOF: ${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
