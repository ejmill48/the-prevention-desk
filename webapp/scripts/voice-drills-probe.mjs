#!/usr/bin/env node
/**
 * VOICE DRILLS PROBE (Phase A build battery, Nov 1, 2026).
 *
 * Proves the Voice Drills key-fact core (lib/voice-drill-core.ts) does
 * what its header states, on the REAL banks, deterministically:
 *   1. Derivation census — every eligible single-answer item in the
 *      six cert banks derives a non-empty fact set; distribution and
 *      the zero-fact remainder are counted, not assumed.
 *   2. Scripted transcripts against ff1-001 (the unity-of-command
 *      item): a full-hit answer (built from the derived facts) hits
 *      every fact; a partial answer hits exactly the facts it carries;
 *      an unrelated answer hits none.
 *   3. Number folding — an item carrying an integer number fact still
 *      hits when the number is spoken as words ("thirty five" for 35),
 *      the recognizer-variance case the folding exists for.
 *   4. The rewording limit, proven not hidden: a semantically right
 *      paraphrase in different words misses the facts it rewords —
 *      the probe prints the outcome; the drill face prints the same
 *      limit beside every result.
 *   5. Privacy census on the new code: the client component carries
 *      no fetch, no storage API, no getUserMedia / MediaRecorder /
 *      AudioContext (no audio capture or analysis at the Desk at
 *      all), and the core module imports nothing.
 *
 * Run: node scripts/voice-drills-probe.mjs → exit 0 = pass.
 */
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const webapp = resolve(here, "..");
const require = createRequire(join(webapp, "package.json"));
const ts = require("typescript");

function loadTs(absPath) {
  const src = readFileSync(absPath, "utf8");
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    fileName: absPath,
  });
  const mod = { exports: {} };
  new Function("module", "exports", "require", outputText)(mod, mod.exports, require);
  return mod.exports;
}

const core = loadTs(join(webapp, "lib/voice-drill-core.ts"));
const { deriveKeyFacts, checkFacts, normalizeTokens } = core;

let pass = 0, fail = 0;
const lines = [];
function check(name, cond, detail = "") {
  if (cond) { pass++; lines.push(`PASS  ${name}${detail ? " — " + detail : ""}`); }
  else { fail++; lines.push(`FAIL  ${name}${detail ? " — " + detail : ""}`); }
}
function section(t) { lines.push(`\n== ${t} ==`); }

const CERTS = ["fi1", "fi2", "cfi", "ff1", "ff2", "emt"];
const banks = {};
for (const cert of CERTS) {
  banks[cert] = JSON.parse(readFileSync(join(webapp, `data/questions/${cert}.json`), "utf8"));
}
const eligible = (q) =>
  (q.type === undefined || q.type === "single") &&
  q.answerIndex >= 0 && q.answerIndex < q.options.length &&
  q.options.length >= 2 && q.explanation.trim().length > 0;

/* == 1. Derivation census == */
section("Derivation census (real banks)");
let totalEligible = 0, zeroFact = 0;
const factCounts = [];
for (const cert of CERTS) {
  const pool = banks[cert].filter(eligible);
  totalEligible += pool.length;
  let certZero = 0;
  for (const q of pool) {
    const facts = deriveKeyFacts(q);
    factCounts.push(facts.length);
    if (facts.length === 0) { zeroFact++; certZero++; }
  }
  lines.push(`  ${cert}: ${pool.length} eligible, ${certZero} zero-fact`);
}
check("every eligible item derives at least one key fact", zeroFact === 0, `${totalEligible} eligible, ${zeroFact} zero-fact`);
const avg = factCounts.reduce((a, b) => a + b, 0) / Math.max(1, factCounts.length);
check("mean fact-set size is drill-sized (2–6)", avg >= 2 && avg <= 6, `mean ${avg.toFixed(2)}, max ${Math.max(...factCounts)}`);

/* == 2. Scripted transcripts: ff1-001 == */
section("Scripted transcripts — ff1-001 (unity of command)");
const item = banks.ff1.find((q) => q.id === "ff1-001");
const facts = deriveKeyFacts(item);
lines.push(`  correct option: ${item.options[item.answerIndex]}`);
lines.push(`  derived facts: ${JSON.stringify(facts)}`);
check("ff1-001 derives a fact set", facts.length >= 2, `${facts.length} facts`);

const fullHit = `well, ${facts.join(", and also ")} — that is the answer`;
const full = checkFacts(facts, fullHit);
check("full-hit transcript hits every fact", full.hits === full.total, `${full.hits}/${full.total}`);

const partial = checkFacts(facts, facts[0]);
check("partial transcript hits exactly the fact it carries", partial.hits === 1 && partial.results[0].hit,
  `${partial.hits}/${partial.total}, fact[0] hit=${partial.results[0].hit}`);

const miss = checkFacts(facts, "the hydrant wrench hangs beside the pump panel and we check the oil every morning");
check("unrelated transcript hits no fact", miss.hits === 0, `${miss.hits}/${miss.total}`);

/* == 3. Number folding == */
section("Number folding (digits ↔ words)");
let numCase = null;
outer: for (const cert of CERTS) {
  for (const q of banks[cert].filter(eligible)) {
    const fs = deriveKeyFacts(q);
    const numFact = fs.find((f) => normalizeTokens(f).some((t) => /^\d+$/.test(t)));
    if (numFact) { numCase = { q, facts: fs, numFact }; break outer; }
  }
}
check("a bank item with an integer number fact exists for the leg", numCase !== null,
  numCase ? `${numCase.q.id}: "${numCase.numFact}"` : "none found");
if (numCase) {
  const ONES = ["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
  const TENS = { 2: "twenty", 3: "thirty", 4: "forty", 5: "fifty", 6: "sixty", 7: "seventy", 8: "eighty", 9: "ninety" };
  const toWords = (n) => {
    if (n < 20) return ONES[n];
    const t = Math.floor(n / 10), r = n % 10;
    return r === 0 ? TENS[t] : `${TENS[t]} ${ONES[r]}`;
  };
  const digitTok = normalizeTokens(numCase.numFact).find((t) => /^\d+$/.test(t));
  const spoken = numCase.numFact.replace(new RegExp(`\\b${digitTok}\\b`), toWords(Number(digitTok)));
  const res = checkFacts([numCase.numFact], `the answer is ${spoken}`);
  check("the number fact hits when the number is spoken as words", res.hits === 1,
    `"${numCase.numFact}" vs spoken "${spoken}"`);
}

/* == 4. The rewording limit, on the record == */
section("The rewording limit (proven, not hidden)");
const paraphrase = "each firefighter answers to just one officer and takes their assignments only from that officer, never from several bosses at once";
const para = checkFacts(facts, paraphrase);
lines.push(`  paraphrase of ff1-001's answer hits ${para.hits}/${para.total} facts: ${JSON.stringify(para.results)}`);
check("the paraphrase outcome is bounded by the fact terms (mechanical check, honestly limited)",
  para.hits < para.total,
  "a right answer in different words misses reworded facts — the limit the face prints");

/* == 5. Privacy census on the new code == */
section("Privacy census (new code)");
const component = readFileSync(join(webapp, "components/VoiceDrills.tsx"), "utf8");
const coreSrc = readFileSync(join(webapp, "lib/voice-drill-core.ts"), "utf8");
const pageSrc = readFileSync(join(webapp, "app/lab/voice-drills/page.tsx"), "utf8");
const deckSrc = readFileSync(join(webapp, "lib/voice-drills.ts"), "utf8");
check("client component carries no fetch", !/fetch\(/.test(component));
check("client component touches no storage API", !/localStorage|sessionStorage|indexedDB/.test(component));
check("no audio capture or analysis anywhere in the new code",
  !/getUserMedia|MediaRecorder|AudioContext|createAnalyser/.test(component + coreSrc + pageSrc + deckSrc));
check("the core module imports nothing", !/^import\s/m.test(coreSrc));
check("no transcript leaves through the deck builder or page", !/fetch\(|recordAttempt|recordScenario/.test(deckSrc + pageSrc));

console.log(lines.join("\n"));
console.log(`\nVOICE DRILLS PROBE: ${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
