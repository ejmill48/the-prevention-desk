/**
 * WORKED SAMPLE HARNESS (Proof-Artifact Wave 1, Artifact C).
 *
 * Proves the worked-sample surface can only ever print the pack of
 * record, in full:
 *   1. SAMPLE_PACK_IDS parsed from lib/questions.ts: 6 tracks × 15
 *      IDs = 90; every ID resolves in its bank data file.
 *   2. Every pack item is single-form (answerIndex a valid option
 *      index) — the worked page renders one keyed answer per item;
 *      a TEI pack item would fail here, loudly, before it rendered
 *      wrong.
 *   3. Every pack item carries a non-empty explanation AND a
 *      citation (the surface promises "full explanations, live
 *      citations" for all 90 — no exceptions).
 *   4. The APPLIED classification (lib/worked-sample.ts) is a
 *      subset of each pack, with the counts of record
 *      (FI-II 4 · FI-I 9 · CFI 5 · FF-I 2 · FF-II 11 · EMT 14 = 45;
 *      CFI 5 since cure F-C1, Oct 26, 2026 — cfi-005 untagged as a
 *      governing-document recall; see lib/worked-sample.ts).
 *
 * Run: node scripts/worked-sample-harness.mjs  → exit 0 = pass.
 */
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const webappRoot = resolve(here, "..");
let failures = 0;
const fail = (m) => { failures++; console.error(`FAIL: ${m}`); };

const questionsSrc = readFileSync(resolve(webappRoot, "lib/questions.ts"), "utf8");
const packBlock = questionsSrc.match(/SAMPLE_PACK_IDS[^=]*=\s*\{([\s\S]*?)\n\};/);
if (!packBlock) { console.error("FAIL: SAMPLE_PACK_IDS block not found"); process.exit(1); }
const packs = {};
for (const m of packBlock[1].matchAll(/(\w+):\s*\[([^\]]*)\]/g)) {
  packs[m[1]] = [...m[2].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
}
const CERTS = ["fi1", "fi2", "cfi", "ff1", "ff2", "emt"];
let total = 0;
for (const cert of CERTS) {
  const ids = packs[cert] ?? [];
  if (ids.length !== 15) fail(`${cert}: pack has ${ids.length} IDs ≠ 15`);
  total += ids.length;
  const bank = new Map(JSON.parse(readFileSync(resolve(webappRoot, `data/questions/${cert}.json`), "utf8")).map((q) => [q.id, q]));
  for (const id of ids) {
    const q = bank.get(id);
    if (!q) { fail(`${cert}: pack ID ${id} missing from bank`); continue; }
    if (!(Number.isInteger(q.answerIndex) && q.answerIndex >= 0 && q.answerIndex < q.options.length)) {
      fail(`${cert}: ${id} is not single-form (answerIndex ${q.answerIndex})`);
    }
    if (!q.explanation || q.explanation.trim().length === 0) fail(`${cert}: ${id} has no explanation`);
    if (!q.citation || q.citation.trim().length === 0) fail(`${cert}: ${id} has no citation`);
  }
}
if (total !== 90) fail(`pack total ${total} ≠ 90`);

const workedSrc = readFileSync(resolve(webappRoot, "lib/worked-sample.ts"), "utf8");
const appliedBlock = workedSrc.match(/APPLIED_SAMPLE_IDS[^=]*=\s*\{([\s\S]*?)\n\};/);
if (!appliedBlock) { console.error("FAIL: APPLIED_SAMPLE_IDS block not found"); process.exit(1); }
const EXPECTED_APPLIED = { fi2: 4, fi1: 9, cfi: 5, ff1: 2, ff2: 11, emt: 14 };
let appliedTotal = 0;
for (const m of appliedBlock[1].matchAll(/(\w+):\s*\[([^\]]*)\]/g)) {
  const cert = m[1];
  const ids = [...m[2].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
  appliedTotal += ids.length;
  if (ids.length !== EXPECTED_APPLIED[cert]) fail(`${cert}: applied count ${ids.length} ≠ ${EXPECTED_APPLIED[cert]}`);
  for (const id of ids) if (!packs[cert]?.includes(id)) fail(`${cert}: applied ID ${id} is not in the pack`);
}
if (appliedTotal !== 45) fail(`applied total ${appliedTotal} ≠ 45`);

console.log(failures === 0
  ? "worked-sample harness: PASS — 90/90 pack items resolve, single-form, explained + cited · applied 45 (4·9·5·2·11·14)"
  : `worked-sample harness: ${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
