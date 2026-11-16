#!/usr/bin/env node
/**
 * THE QOTD PIN CHECK (Panel 3 finding P1-1 cure, Oct 22, 2026).
 *
 * The Question of the Day invariant is ONE question everywhere: the
 * webapp, the baked app, and the canonical generator
 * (tmp-build/qotd_pool.py over the sample-pack masters) must serve the
 * same question on the same UTC day. The webapp pool is PINNED —
 * data/qotd-pool.json is the generator's 480-item canonical pool as an
 * ordered list of question ids, and lib/questions.ts resolves picks
 * from it. Deriving the pool from the live banks broke the invariant
 * silently when bank growth landed (derived N reached 618 vs the
 * canonical 480); this check is the mechanism that keeps the pin true:
 *
 *   - exactly 608 ids, unique: the canonical cert-block order for the
 *     master 480 (ff1 149 · emt 130 · ff2 50 · fi1 50 · fi2 50 · cfi 50),
 *     then the Fork 1 appendix (Oct 25, 2026 — GROW, no master slots
 *     taken): fi1-ibc 44 + fi2-ibc 85, each in bank order;
 *   - every id resolves in the bank JSONs, is unflagged, and is a
 *     single-answer item (the generator's single-only rule);
 *   - anchors: day 20742 (EPOCH) → ff1-001; day 20748 → fi2-ibc-012 —
 *     the canonical generator's own picks for those days under N = 608
 *     (day 20748 picked fi2-ibc-011 under the N = 609 pin, and ff1-055
 *     under the N = 480 pin);
 *   - STEP 89 is coprime with 608 and the draw cycles all 608 ids
 *     before repeating.
 *
 * The N = 608 pin is the FF1-143 HOLD re-pin (Oct 31, 2026): ff1-143
 * is HELD OUT of the live bank by Eric's ruling at the CEO seat
 * (11:41 PDT) until a book pinpoint exists, so the pool — an ordered
 * resolution over the live banks — re-pins without it (609 → 608,
 * order otherwise preserved). The item is not deleted: it survives
 * verbatim in the superseded ff1 landed artifact and in the hold
 * record (files/ff1-143 - HELD BY ERIC - Hold Record - 2026-10-31.md).
 * On its readmission the pool re-pins back through the same form.
 *
 * If the masters or banks change deliberately, re-pin (re-run the
 * generator, re-map stems to ids, replace the file) and update the
 * anchors here in the same change — never edit the pin by hand.
 *
 * Usage: node scripts/check-qotd-pool.mjs
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));

const EPOCH = 20742;
const STEP = 89;
const CERT_ORDER = ["ff1", "emt", "ff2", "fi1", "fi2", "cfi"];
const EXPECTED_BLOCKS = { ff1: 149, emt: 130, ff2: 50, fi1: 50, fi2: 50, cfi: 50 };

const failures = [];
const fail = (msg) => failures.push(msg);

const ids = readJson("data/qotd-pool.json");
if (!Array.isArray(ids)) fail("data/qotd-pool.json is not an array");
if (ids.length !== 608) fail(`pool length ${ids.length} !== 608`);
if (new Set(ids).size !== ids.length) fail("pool contains duplicate ids");

const banks = {};
const byId = new Map();
for (const slug of CERT_ORDER) {
  banks[slug] = readJson(`data/questions/${slug}.json`);
  for (const q of banks[slug]) byId.set(q.id, { ...q, cert: slug });
}
for (const fname of ["ibc-fi1", "ibc-fi2"]) {
  for (const q of readJson(`data/questions/${fname}.json`)) byId.set(q.id, q);
}

// Cert-block order + per-cert counts.
let cursor = 0;
for (const slug of CERT_ORDER) {
  const n = EXPECTED_BLOCKS[slug];
  const block = ids.slice(cursor, cursor + n);
  if (block.some((id) => !id.startsWith(`${slug}-`) || byId.get(id)?.cert !== slug)) {
    fail(`pool block for ${slug} (entries ${cursor}…${cursor + n - 1}) is not ${n} ${slug} ids in order`);
  }
  cursor += n;
}

// Fork 1 appendix: fi1-ibc 44 then fi2-ibc 85, each in bank order.
const appendix = [
  ["ibc-fi1", "fi1", 44],
  ["ibc-fi2", "fi2", 85],
];
for (const [fname, cert, n] of appendix) {
  const want = readJson(`data/questions/${fname}.json`).map((q) => q.id);
  const block = ids.slice(cursor, cursor + n);
  if (JSON.stringify(block) !== JSON.stringify(want)) {
    fail(`pool appendix for ${fname} (entries ${cursor}…${cursor + n - 1}) is not its ${n} ids in bank order`);
  }
  if (block.some((id) => byId.get(id)?.cert !== cert)) fail(`pool appendix ${fname} carries a non-${cert} item`);
  cursor += n;
}
if (cursor !== ids.length) fail(`block accounting consumed ${cursor} of ${ids.length} ids`);

// Every id resolves, unflagged, single-answer.
for (const id of ids) {
  const q = byId.get(id);
  if (!q) { fail(`unknown question id in pool: ${id}`); continue; }
  if (q.flagged) fail(`flagged question in pool: ${id}`);
  if ((q.type ?? "single") !== "single") fail(`non-single question in pool: ${id}`);
}

// Anchors + draw.
const pick = (day) => ids[(((day - EPOCH) * STEP) % ids.length + ids.length) % ids.length];
if (pick(20742) !== "ff1-001") fail(`anchor day 20742 → ${pick(20742)}, expected ff1-001`);
if (pick(20748) !== "fi2-ibc-012") fail(`anchor day 20748 → ${pick(20748)}, expected fi2-ibc-012`);

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
if (gcd(STEP, ids.length) !== 1) fail(`STEP ${STEP} not coprime with N=${ids.length}`);
const cycle = new Set();
for (let d = EPOCH; d < EPOCH + ids.length; d++) cycle.add(pick(d));
if (cycle.size !== ids.length) fail(`draw repeats inside one cycle (${cycle.size}/${ids.length} distinct)`);

if (failures.length) {
  console.error(`QOTD pin check FAILED (${failures.length}):`);
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log(`QOTD pin ✓ — 608 ids · master blocks ff1 149/emt 130/ff2 50/fi1 50/fi2 50/cfi 50 + Fork 1 appendix fi1-ibc 44/fi2-ibc 85 · anchors 20742→ff1-001, 20748→fi2-ibc-012 · full-cycle draw verified`);
