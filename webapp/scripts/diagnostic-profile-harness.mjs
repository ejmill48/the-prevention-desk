// Diagnostic Stage 1, Build 2 — pace-profile computation harness.
// Fixtures plant known patterns; every expectation is hand-computed
// from the planted values, never re-derived from the code under test.
import { readFileSync } from "node:fs";
import ts from "../node_modules/typescript/lib/typescript.js";

const W = process.cwd();
const tr = (f, reps = []) => {
  let js = ts.transpileModule(readFileSync(`${W}/lib/${f}`, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  for (const [a, b] of reps) js = js.split(a).join(b);
  return js;
};
const asUrl = (js) => `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`;
const fi1Json = readFileSync(`${W}/data/questions/fi1.json`, "utf8");
const ibcJson = readFileSync(`${W}/data/questions/ibc-fi1.json`, "utf8");
const stubs = {
  types: `export {};`,
  questions: `const fi1 = ${fi1Json}; export const bankFor = (c) => (c === "fi1" ? fi1 : []);`,
  ibc: `const ibcFi1 = ${ibcJson}; export const ibcPool = (c) => (c === "fi1" ? ibcFi1 : []);`,
};
const D = await import(asUrl(tr("diagnostic.ts", [
  ['from "@/lib/types"', `from "${asUrl(stubs.types)}"`],
  ['from "@/lib/questions"', `from "${asUrl(stubs.questions)}"`],
  ['from "@/lib/ibc-data"', `from "${asUrl(stubs.ibc)}"`],
  ['from "@/lib/sprint-2024-dispositions"', `from "${asUrl('export const DISPOSITIONS_2024 = []; export const DISPOSITION_COUNTS = {}; export const SERVED_2024_VARIANTS = {};')}"`],
])));

let pass = 0, fail = 0;
const check = (n, c, extra = "") => { if (c) { pass++; } else { fail++; } console.log(`${c ? "PASS" : "FAIL"} ${n} ${extra}`); };

const pool = D.diagnosticPool();
const byId = new Map(pool.map((q) => [q.id, q]));
const tableItem = pool.find((q) => D.tagItem(q).table);
const polarityItem = pool.find((q) => /\b(not|except|minimum|maximum)\b/i.test(q.stem) && !D.tagItem(q).table);
const sectionItems = pool.filter((q) => D.tagItem(q).lookup === "section").slice(0, 6);
const T = (itemId, over) => ({
  itemId, answerIndex: 0, correct: false, timeSec: 60, firstActionSec: 5,
  route: "index", firstBookRight: true, footnoteChecked: true,
  exceptionChecked: true, flagged: false, secondPassCorrect: null,
  confidence: "unsure", ...over,
});

// Fixture MODES: 6 items — 2 correct, one of each planted failure mode.
const modes = [
  T(sectionItems[0].id, { correct: true, timeSec: 60 }),
  T(sectionItems[1].id, { correct: true, timeSec: 90 }),
  T(sectionItems[2].id, { correct: false, timeSec: 100, firstBookRight: false }),
  T(tableItem.id, { correct: false, timeSec: 140, footnoteChecked: false, route: "table" }),
  T(polarityItem.id, { correct: false, timeSec: 12 }),
  T(sectionItems[3].id, { answerIndex: null, correct: false, timeSec: 0 }),
];
const pModes = D.paceProfile(modes, byId);
check("MODES pct = 33 (2/6)", pModes.pct === 33, `got ${pModes.pct}`);
check("MODES median-on-correct = 75 (of 60,90)", pModes.medianTimeCorrectSec === 75, `got ${pModes.medianTimeCorrectSec}`);
check("MODES quadrant = fast-wrong", pModes.quadrant === "fast-wrong", pModes.quadrant);
check("MODES failure modes each planted once",
  pModes.failureModes["wrong-book"] === 1 && pModes.failureModes["table-footnote"] === 1 &&
  pModes.failureModes["polarity-misread"] === 1 && pModes.failureModes["ran-out-of-time"] === 1,
  JSON.stringify(pModes.failureModes));
check("MODES unfinished = 1", pModes.unfinished === 1);
check("MODES leaks name the table section among the top 3",
  pModes.lookupLeaks.some((l) => l.sectionKey === D.sectionKeyOf(tableItem.citation)),
  JSON.stringify(pModes.lookupLeaks.map((l) => l.sectionKey)));
const fixModes = D.prescribeFix(pModes);
check("MODES prescription kind = mixed (fast-wrong)", fixModes.kind === "mixed", fixModes.kind);

// Fixture SLOW-RIGHT: 8 items, 7 correct at a 150s median, 1 wrong-book.
const sr = sectionItems.slice(0, 4).concat(pool.filter((q) => D.tagItem(q).lookup === "section").slice(6, 10));
const slowRight = sr.map((q, i) => T(q.id, { correct: i !== 7, timeSec: 150, firstBookRight: i !== 7 ? true : false }));
const pSR = D.paceProfile(slowRight, byId);
check("SLOW-RIGHT pct = 88 (7/8)", pSR.pct === 88, `got ${pSR.pct}`);
check("SLOW-RIGHT median-on-correct = 150", pSR.medianTimeCorrectSec === 150);
check("SLOW-RIGHT quadrant + line", pSR.quadrant === "slow-right" && /navigation training addresses this/.test(pSR.quadrantLine), pSR.quadrant);
check("SLOW-RIGHT within-budget = 0% (all corrects at 150 > 120)", pSR.withinBudgetPct === 0, `got ${pSR.withinBudgetPct}`);
check("SLOW-RIGHT prescription = sprint-drills", D.prescribeFix(pSR).kind === "sprint-drills");

// Fixture CONTENT-FIRST: 2 correct at 200s, 4 wrong → slow-wrong.
const cf = [
  T(sectionItems[0].id, { correct: true, timeSec: 200 }),
  T(sectionItems[1].id, { correct: true, timeSec: 200 }),
  T(sectionItems[2].id, { correct: false, timeSec: 180 }),
  T(sectionItems[3].id, { correct: false, timeSec: 190 }),
  T(tableItem.id, { correct: false, timeSec: 170, footnoteChecked: true }),
  T(polarityItem.id, { correct: false, timeSec: 160 }),
];
const pCF = D.paceProfile(cf, byId);
check("CONTENT-FIRST quadrant = slow-wrong", pCF.quadrant === "slow-wrong", pCF.quadrant);
const fixCF = D.prescribeFix(pCF);
check("CONTENT-FIRST prescription carries the off-ramp (content-first)", fixCF.kind === "content-first" && /study route/.test(fixCF.lines.join(" ")), fixCF.kind);
check("prescriptions name weak domains (top 2 by accuracy)", Array.isArray(fixCF.weakDomains) && fixCF.weakDomains.length >= 1);

// Delta: MODES → SLOW-RIGHT shape on shared domains is not meaningful;
// prove the arithmetic on two synthetic profiles directly.
const mkProfile = (pct, med, wb, dom) => ({
  correct: 0, total: 60, pct, medianTimeCorrectSec: med, withinBudgetPct: wb,
  p90TimeSec: null, unfinished: 0, quadrant: "slow-right", quadrantLine: "",
  byDomain: dom, failureModes: {}, lookupLeaks: [],
});
const dA = mkProfile(50, 100, 40, { D1: { n: 10, correct: 5, medianTimeCorrectSec: 100, withinBudgetPct: 40 } });
const dB = mkProfile(75, 80, 65, { D1: { n: 10, correct: 8, medianTimeCorrectSec: 80, withinBudgetPct: 65 } });
const delta = D.deltaProfile(dA, dB);
check("delta pct = +25, median = −20, within-budget = +25",
  delta.pct === 25 && delta.medianTimeCorrectSec === -20 && delta.withinBudgetPct === 25, JSON.stringify(delta));
check("delta by-domain pct = +30, median = −20",
  delta.byDomain.D1.pct === 30 && delta.byDomain.D1.medianTimeCorrectSec === -20, JSON.stringify(delta.byDomain));

// Audit F-05: leaks rank and report §3.5's statistic — median time
// on CORRECT answers — alongside the labeled all-items median.
const leakGroups = new Map();
for (const q of pool) {
  const k = D.sectionKeyOf(q.citation);
  if (!leakGroups.has(k)) leakGroups.set(k, []);
  leakGroups.get(k).push(q);
}
const leakTrio = [...leakGroups.values()].find((g) => g.length >= 3).slice(0, 3);
const leakTel = [
  T(leakTrio[0].id, { correct: true, timeSec: 100 }),
  T(leakTrio[1].id, { correct: true, timeSec: 200 }),
  T(leakTrio[2].id, { correct: false, timeSec: 999 }),
];
const leakProfile = D.paceProfile(leakTel, byId);
const leak = leakProfile.lookupLeaks.find((l) => l.sectionKey === D.sectionKeyOf(leakTrio[0].citation));
check("leak carries median-on-correct = 150 beside all-items median = 200 (F-05)",
  leak !== undefined && leak.medianTimeCorrectSec === 150 && leak.medianTimeSec === 200,
  JSON.stringify(leak));

// Small-n discipline: the profile layer reports raw numbers only —
// no trend language exists in any computed line (claims discipline).
const allLines = JSON.stringify([pModes, pSR, pCF, fixModes, fixCF]);
check("no prediction/guarantee language in any computed output",
  !/will pass|guarantee|predict/i.test(allLines));

console.log(`PROFILE HARNESS: ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
