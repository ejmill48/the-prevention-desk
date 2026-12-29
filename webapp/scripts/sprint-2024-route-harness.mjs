// Sprint 2024 Route harness (Run #9, Oct 26, 2026).
// Proves: disposition table completeness · route pool isolation
// (a 2024 route can only ever serve CARRIES/RE-KEY items) · forms
// disjoint per route · the 2024 route REFUSES assembly while not
// cleared (blockers named) · rep sets keyed to the route pool.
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
const questionsStub = `const fi1 = ${fi1Json}; export const bankFor = (c) => (c === "fi1" ? fi1 : []);`;
const ibcStub = `const ibcFi1 = ${ibcJson}; export const ibcPool = (c) => (c === "fi1" ? ibcFi1 : []);`;
const typesStub = `export {};`;
const dispUrl = asUrl(tr("sprint-2024-dispositions.ts"));
const diagUrl = asUrl(
  tr("diagnostic.ts", [
    ['from "@/lib/types"', `from "${asUrl(typesStub)}"`],
    ['from "@/lib/questions"', `from "${asUrl(questionsStub)}"`],
    ['from "@/lib/ibc-data"', `from "${asUrl(ibcStub)}"`],
    ['from "@/lib/sprint-2024-dispositions"', `from "${dispUrl}"`],
  ]),
);
const D = await import(diagUrl);
const { DISPOSITIONS_2024, DISPOSITION_COUNTS, SERVED_2024_VARIANTS } = await import(dispUrl);

let pass = 0, fail = 0;
const check = (n, c, extra = "") => { if (c) { pass++; } else { fail++; } console.log(`${c ? "PASS" : "FAIL"} ${n} ${extra}`); };

const pool = D.diagnosticPool();
const poolIds = new Set(pool.map((q) => q.id));
const dispIds = DISPOSITIONS_2024.map((d) => d.id);
check("disposition table accounts for every pool item exactly once (zero unaccounted)",
  dispIds.length === pool.length && new Set(dispIds).size === pool.length && dispIds.every((id) => poolIds.has(id)),
  `${dispIds.length}/${pool.length}`);
console.log("counts:", JSON.stringify(DISPOSITION_COUNTS));
// v2 invariants: counts are COMPUTED from the evidence state, not
// hard-coded — the table must account for the pool, every RE-KEY
// must carry a served variant, and every evidence disposition must
// name its read sources.
check("counts: table accounts for the whole pool (CARRIES + RE-KEY + RETIRE + HELD = 139)",
  (DISPOSITION_COUNTS.CARRIES ?? 0) + (DISPOSITION_COUNTS["RE-KEY"] ?? 0) + (DISPOSITION_COUNTS.RETIRE ?? 0) + (DISPOSITION_COUNTS.HELD ?? 0) === pool.length,
  JSON.stringify(DISPOSITION_COUNTS));
check("every RE-KEY row carries a served variant (a re-key is never a label)",
  DISPOSITIONS_2024.filter((d) => d.disposition === "RE-KEY").every((d) => !!SERVED_2024_VARIANTS[d.id]));
check("every evidence CARRIES/RE-KEY row names its read sources",
  DISPOSITIONS_2024.filter((d) => (d.disposition === "CARRIES" || d.disposition === "RE-KEY") && d.sources !== undefined && !/^IFSTA/.test(d.citation2021)).every((d) => d.sources.length > 0 || /^IFSTA/.test(d.citation2021)));
check("every HELD row names its settling source", DISPOSITIONS_2024.filter((d) => d.disposition === "HELD").every((d) => d.settlingSource.length > 20));
check("FICE-only carries stay exact (governing source identical at both years)",
  DISPOSITIONS_2024.filter((d) => d.disposition === "CARRIES" && d.sources.length === 0).every((d) => /^IFSTA/.test(d.citation2021) && !/§|IFC|IBC/.test(d.citation2021)));

const pool24 = D.diagnosticPoolForRoute(2024);
const clearedIds = new Set(DISPOSITIONS_2024.filter((d) => d.disposition === "CARRIES" || d.disposition === "RE-KEY").map((d) => d.id));
check("2024 route pool = cleared set only", pool24.length === clearedIds.size && pool24.every((q) => clearedIds.has(q.id)), `${pool24.length} items`);
check("2024 route pool carries no 2021-keyed citation", pool24.every((q) => !/2021/.test(q.citation ?? "")));
check("2024 served forms use their 2024 citations (variant applied, bank untouched)",
  DISPOSITIONS_2024.filter((d) => d.citation2024).every((d) => pool24.find((q) => q.id === d.id)?.citation === d.citation2024));
const rk031 = pool24.find((q) => q.id === "fi1-ibc-031");
check("RE-KEY fi1-ibc-031 serves its 2024 form (stem excludes R-2; the R-2 rule lives in its explanation)",
  !!rk031 && /other than a Group R-2/.test(rk031.stem) && /45 feet/.test(rk031.explanation) && rk031.answerIndex === 2);
const rk041 = pool24.find((q) => q.id === "fi1-ibc-041");
check("RE-KEY fi1-ibc-041 serves the 2024 definition (occupiable roof in the keyed option)",
  !!rk041 && /occupiable roof/.test(rk041.options[rk041.answerIndex]));
const pool21 = D.diagnosticPoolForRoute(2021);
check("2021 route pool = the built pool", pool21.length === pool.length);
check("2021 route serves bank items untouched (ibc-031 still 2021-formed)",
  /2021 edition/.test(pool21.find((q) => q.id === "fi1-ibc-031")?.stem ?? ""));

const blockers = D.assemblyBlockers(2024);
console.log("2024 assembly blockers:", JSON.stringify(blockers, null, 1));
const expectedBlockers = (pool24.length < 120 ? 1 : 0) + (D.WEIGHTS_66_2024 ? 0 : 1);
check("2024 assembly blockers COMPUTE from state (pool shortfall iff cleared < 120; weights iff U-4 open)",
  blockers.length === expectedBlockers, `${blockers.length} blockers vs ${expectedBlockers} expected`);
check("2021 route has no assembly blockers", D.assemblyBlockers(2021).length === 0);
let threw = null;
try { D.assembleFormsForRoute(2024, "cand-x"); } catch (e) { threw = e; }
check("2024 form assembly REFUSES while any assembly blocker stands (RouteNotClearedError)",
  expectedBlockers === 0 ? threw === null : threw instanceof D.RouteNotClearedError && threw.blockers.length === expectedBlockers);

// SF-1 separation: assembly blockers are NOT route clearance. The
// clearance checklist is a distinct list; its pipeline and
// selling-gate items can never read cleared from code state, and
// fi1-059 stays separately visible while HELD.
const clearance = D.routeClearance(2024);
const byId = Object.fromEntries(clearance.map((c) => [c.id, c]));
check("route clearance is a distinct six-item checklist (assembly is one item on it)",
  clearance.length === 6 && !!byId.assembly && !!byId["early-training-anchors"] && !!byId.tips && !!byId["fi1-059"] && !!byId.pipeline && !!byId["selling-gate"]);
check("clearance: assembly item mirrors the assembly blockers", byId.assembly.cleared === (blockers.length === 0));
check("clearance: pipeline + selling gate NEVER clear from code state",
  byId.pipeline.cleared === false && byId.pipeline.codeClearable === false && byId["selling-gate"].cleared === false && byId["selling-gate"].codeClearable === false);
check("clearance: fi1-059 not cleared until cited AND dispositioned (two-step bar)", byId["fi1-059"].cleared === false);
check("clearance: 2021 route carries no 2024 checklist", D.routeClearance(2021).length === 0);

// Tip route filter (§9.3): across a battery of signal shapes, the
// 2024 matcher never returns a HELD tip, and the 2021 matcher is
// unchanged on the same shapes.
const baseSignals = { total: 5, correct: 2, medianTimeSec: 90, medianTimeCorrectSec: 80, wrongBook: 0, tableFootnoteMisses: 0, tableSlow: 0, polarityFastWrong: 0, stallsOverDoubleBudget: 0, flagsUsed: 0, indexMedianSec: null, sectionMedianSec: null, recallMisses: 0 };
const shapes = [
  baseSignals,
  { ...baseSignals, wrongBook: 2 },
  { ...baseSignals, tableFootnoteMisses: 1 },
  { ...baseSignals, polarityFastWrong: 1 },
  { ...baseSignals, stallsOverDoubleBudget: 2 },
  { ...baseSignals, stallsOverDoubleBudget: 2, flagsUsed: 1 },
  { ...baseSignals, indexMedianSec: 999 },
  { ...baseSignals, tableSlow: 1 },
  { ...baseSignals, sectionMedianSec: 999 },
  { ...baseSignals, correct: 5, medianTimeSec: 999 },
  { ...baseSignals, correct: 5, medianTimeSec: 30 },
];
check("held-tip set names only real library entries, all from the §9.3 pair",
  [...D.TIPS_HELD_2024].every((id) => D.tipById(id) !== null) && [...D.TIPS_HELD_2024].every((id) => id === "definitions-ch2" || id === "two-book-egress"),
  [...D.TIPS_HELD_2024].join(","));
check("tip match on the 2024 route never returns a HELD tip (11 signal shapes)",
  shapes.every((s) => { const m = D.matchTip(s, 120, 2024); return m.tip === null || !D.TIPS_HELD_2024.has(m.tip.id); }));
check("tip match on the 2021 route unchanged across the same shapes",
  shapes.every((s) => D.matchTip(s, 120, 2021).tip?.id === D.matchTip(s, 120).tip?.id));
const forms21 = D.assembleFormsForRoute(2021, "cand-x");
check("2021 forms assemble 60/60 disjoint through the route entry",
  forms21.A.itemIds.length === 60 && forms21.B.itemIds.length === 60 && new Set([...forms21.A.itemIds, ...forms21.B.itemIds]).size === 120);

// Rep sets keyed to the route pool: a 2024 set can only draw CARRIES.
const set24 = D.buildRepSet(pool24, { excludeIds: new Set(), setNumber: 1, seed: "cand-x", size: 5 });
check("rep set over the 2024 pool serves only cleared items", set24.length > 0 && set24.every((q) => clearedIds.has(q.id)), set24.map((q) => q.id).join(","));
// Prescription machinery is route-agnostic text over the profile —
// prove it consumes a 2024-pool profile without edition leakage.
const byId24 = new Map(pool24.map((q) => [q.id, q]));
const tel = pool24.slice(0, 5).map((q) => ({ itemId: q.id, answerIndex: 0, correct: true, timeSec: 200, firstActionSec: 10, route: "section", bookChosen: null, firstBookRight: null, footnoteChecked: null, exceptionChecked: null, flagged: false, secondPassCorrect: null, confidence: "sure" }));
const prof = D.paceProfile(tel, byId24);
const fix = D.prescribeFix(prof);
check("prescription computes over a 2024-route profile", typeof fix.headline === "string" && fix.headline.length > 0 && !/2021|2024/.test(fix.headline + fix.lines.join(" ")));

console.log(`SPRINT 2024 ROUTE HARNESS: ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
