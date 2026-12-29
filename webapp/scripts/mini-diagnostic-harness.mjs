// Mini-check (Idea Run #1) — draw + profile harness.
// Proves: the draw is deterministic per seed · exactly 10 items, all
// from the live FI-I pool, no duplicates · the mix hits the ruled
// approximate quotas (2/5/2/1) with the actual mix reported · a second
// seed draws a different ten (visitor variance) · the result math
// (paceProfile + matchTip over graded mini telemetry) produces a
// quadrant + median-on-correct + one tip, with no prediction language
// anywhere in the composed result strings.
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
const questionsStub = `
  const fi1 = ${fi1Json};
  export const bankFor = (cert) => (cert === "fi1" ? fi1 : []);
`;
const ibcStub = `
  const ibcFi1 = ${ibcJson};
  export const ibcPool = (cert) => (cert === "fi1" ? ibcFi1 : []);
`;
const typesStub = `export {};`;
const dispStubUrl = asUrl(`export const DISPOSITIONS_2024 = []; export const DISPOSITION_COUNTS = {}; export const SERVED_2024_VARIANTS = {};`);
const diagUrl = asUrl(
  tr("diagnostic.ts", [
    ['from "@/lib/sprint-2024-dispositions"', `from "${dispStubUrl}"`],
    ['from "@/lib/types"', `from "${asUrl(typesStub)}"`],
    ['from "@/lib/questions"', `from "${asUrl(questionsStub)}"`],
    ['from "@/lib/ibc-data"', `from "${asUrl(ibcStub)}"`],
  ]),
);
const miniUrl = asUrl(
  tr("mini-diagnostic.ts", [
    ['from "./diagnostic"', `from "${diagUrl}"`],
    ['from "./types"', `from "${asUrl(typesStub)}"`],
  ]),
);
const D = await import(diagUrl);
const M = await import(miniUrl);

let pass = 0, fail = 0;
const check = (n, c, extra = "") => { if (c) { pass++; } else { fail++; } console.log(`${c ? "PASS" : "FAIL"} ${n} ${extra}`); };

const pool = D.diagnosticPool();
const poolIds = new Set(pool.map((q) => q.id));

const draw1 = M.drawMiniItems(pool, "visitor-seed-alpha");
const draw2 = M.drawMiniItems(pool, "visitor-seed-alpha");
const draw3 = M.drawMiniItems(pool, "visitor-seed-beta");
check("draw = exactly 10 items", draw1.items.length === 10);
check("draw items unique", new Set(draw1.items.map((q) => q.id)).size === 10);
check("draw items all from the live pool", draw1.items.every((q) => poolIds.has(q.id)));
check("deterministic: same seed, same ten in same order",
  JSON.stringify(draw1.items.map((q) => q.id)) === JSON.stringify(draw2.items.map((q) => q.id)));
check("visitor variance: a different seed draws a different ten",
  JSON.stringify(draw1.items.map((q) => q.id)) !== JSON.stringify(draw3.items.map((q) => q.id)));
check("mix = the ruled approximate quotas (2/5/2/1)",
  draw1.mix["General Inspection Administration"] === 2 &&
  draw1.mix["General Provisions for Fire Safety"] === 5 &&
  draw1.mix["Occupancies"] === 2 &&
  draw1.mix["Regulated Materials and Processes"] === 1,
  JSON.stringify(draw1.mix));

// Result math: grade a synthetic run against the real bank —
// 6 right (fast) + 4 wrong (slow), then read the composed result.
const byId = new Map(pool.map((q) => [q.id, q]));
const graded = draw1.items.map((q, i) => ({
  itemId: q.id,
  answerIndex: i < 6 ? q.answerIndex : (q.answerIndex + 1) % q.options.length,
  correct: i < 6,
  timeSec: i < 6 ? 80 : 190,
  firstActionSec: null,
  route: i < 6 ? "section" : "guess",
  bookChosen: null,
  firstBookRight: null,
  footnoteChecked: null,
  exceptionChecked: null,
  flagged: false,
  secondPassCorrect: null,
  confidence: i < 6 ? "sure" : "guess",
}));
const profile = D.paceProfile(graded, byId, M.MINI_BUDGET_SEC);
check("profile: 6/10 correct, pct 60", profile.correct === 6 && profile.pct === 60);
check("profile: median-on-correct = 80s", profile.medianTimeCorrectSec === 80);
check("profile: quadrant composed with its line",
  typeof profile.quadrant === "string" && typeof profile.quadrantLine === "string" && profile.quadrantLine.length > 0,
  `${profile.quadrant} — ${profile.quadrantLine}`);
const signals = D.repSetSignals(
  graded.map((g) => ({ itemId: g.itemId, correct: g.correct, timeSec: g.timeSec, route: g.route, firstBookRight: null, footnoteChecked: null, flagged: false })),
  byId, M.MINI_BUDGET_SEC,
);
const matched = D.matchTip(signals, M.MINI_BUDGET_SEC);
check("matchTip returns a tip or the content signal (never nothing)",
  matched.contentSignal === true || (matched.tip && typeof matched.tip.name === "string" && matched.tip.body.length > 0),
  matched.contentSignal ? "content signal" : matched.tip?.id);
const composed = `${profile.quadrantLine} ${matched.contentSignal ? "" : matched.tip.body}`;
check("no prediction language in the composed result",
  !/predict|will pass|guarantee|pass rate/i.test(composed));

console.log(`\nMINI HARNESS: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
