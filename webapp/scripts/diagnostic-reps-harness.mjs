// Diagnostic Stage 1, Build 5a — Rep Loop lib harness.
// Tip library integrity · matcher rules on planted signals ·
// rep-set construction (exclusions honoured, domain targeting,
// difficulty ladder, determinism).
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

check("tip library holds all 24 tips of record", D.TIP_LIBRARY.length === 24, `got ${D.TIP_LIBRARY.length}`);
check("tip ids unique, every tip has name + body + failure mode",
  new Set(D.TIP_LIBRARY.map((t) => t.id)).size === 24 &&
  D.TIP_LIBRARY.every((t) => t.name && t.body.length > 40 && t.fixes));

const S = (over) => ({
  total: 5, correct: 3, medianTimeSec: 90, wrongBook: 0, tableFootnoteMisses: 0,
  tableSlow: 0, polarityFastWrong: 0, stallsOverDoubleBudget: 0, flagsUsed: 1,
  indexMedianSec: null, sectionMedianSec: null, recallMisses: 0, ...over,
});
check("wrong-book splits match the book-first tip", D.matchTip(S({ wrongBook: 1 })).tip?.id === "book-first");
check("table/footnote misses match footnote-finish", D.matchTip(S({ tableFootnoteMisses: 2 })).tip?.id === "footnote-finish");
check("fast polarity misses match stem-twice", D.matchTip(S({ polarityFastWrong: 1 })).tip?.id === "stem-twice");
check("stalls with no flags match flag-and-flee", D.matchTip(S({ stallsOverDoubleBudget: 1, flagsUsed: 0 })).tip?.id === "flag-flee");
check("slow index medians match the pivot tip", D.matchTip(S({ indexMedianSec: 200 })).tip?.id === "index-pivot");
check("all-correct and slow matches the 3-hop limit", D.matchTip(S({ correct: 5, medianTimeSec: 150 })).tip?.id === "three-hop");
check("all-correct at pace matches distractor-autopsy (harder wrinkle)", D.matchTip(S({ correct: 5, medianTimeSec: 60 })).tip?.id === "distractor-autopsy");
check("recall-miss majority returns the CONTENT signal, not a tip",
  (() => { const r = D.matchTip(S({ correct: 1, recallMisses: 3 })); return r.tip === null && r.contentSignal === true; })());
check("clean mixed set falls back to two-clocks", D.matchTip(S({})).tip?.id === "two-clocks");

// Set construction against the real pool + a real candidate's forms.
const pool = D.diagnosticPool();
const byId = new Map(pool.map((q) => [q.id, q]));
const forms = D.assembleForms(pool, "cand-rep");
const excludeB = new Set(forms.B.itemIds);
const set1 = D.buildRepSet(pool, { excludeIds: excludeB, domain: "Occupancies", setNumber: 1, seed: "cand-rep" });
check("rep set = 5 items", set1.length === 5);
check("rep set honours the Form B exclusion (retest stays unseen)", set1.every((q) => !excludeB.has(q.id)));
check("rep set targets the named domain", set1.every((q) => q.domain === "Occupancies"), set1.map((q) => q.domain).join(","));
const set1b = D.buildRepSet(pool, { excludeIds: excludeB, domain: "Occupancies", setNumber: 1, seed: "cand-rep" });
check("rep set is deterministic by seed", JSON.stringify(set1b.map((q) => q.id)) === JSON.stringify(set1.map((q) => q.id)));
const set3 = D.buildRepSet(pool, { excludeIds: excludeB, domain: null, setNumber: 3, seed: "cand-rep" });
const ranks = (qs) => qs.map((q) => { const t = D.tagItem(q); return (t.lookup === "recall" ? 0 : t.lookup === "section" ? 1 : 2) + (t.book === "IFC/IBC" ? 1 : 0); });
check("later sets lean harder (set 3 mean rank >= set 1 mean rank)",
  ranks(set3).reduce((a, b) => a + b, 0) / 5 >= ranks(set1).reduce((a, b) => a + b, 0) / 5,
  `s1=${ranks(set1)} s3=${ranks(set3)}`);

// Signals computed from graded answers on real items.
const tableItem = pool.find((q) => D.tagItem(q).table && !excludeB.has(q.id));
const answers = [
  { itemId: tableItem.id, correct: false, timeSec: 100, route: "table", firstBookRight: true, footnoteChecked: false, flagged: false },
  ...set1.slice(0, 4).map((q) => ({ itemId: q.id, correct: true, timeSec: 45, route: "index", firstBookRight: true, footnoteChecked: true, flagged: false })),
];
const sig = D.repSetSignals(answers, byId);
check("signals count the table/footnote miss", sig.tableFootnoteMisses === 1, JSON.stringify(sig));
check("signals feed the matcher end-to-end (footnote-finish)", D.matchTip(sig).tip?.id === "footnote-finish");
// Audit F-07: §7's statistic rides the signals — median on CORRECT
// answers only (the four correct answers here are all 45s; the 100s
// miss must not move it), and null when nothing was correct.
check("signals carry median-on-correct (F-07)", sig.medianTimeCorrectSec === 45, JSON.stringify(sig.medianTimeCorrectSec));
const allMiss = D.repSetSignals(answers.map((a) => ({ ...a, correct: false })), byId);
check("median-on-correct is null with no correct answers (F-07)", allMiss.medianTimeCorrectSec === null);

console.log(`REPS HARNESS: ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
