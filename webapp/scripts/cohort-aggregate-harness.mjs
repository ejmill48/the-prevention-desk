// Cohort Aggregate + Sponsor Continuation (§5.1) — harness (Oct 26, 2026).
// Proves: aggregate math (hand-computed) · aggregate-only under attack
// (smuggled identifiers never reach the output) · §8.3 suppression
// incl. the validation-gate edges (cohort of 1 · 9 completers ·
// dropouts) · §9 budget-mode partition · the copy gate default ·
// copy fences (figures, claims, urgency) · one-ask census.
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
  disp: `export const DISPOSITIONS_2024 = []; export const DISPOSITION_COUNTS = {}; export const SERVED_2024_VARIANTS = {};`,
};
const diagUrl = asUrl(tr("diagnostic.ts", [
  ['from "@/lib/types"', `from "${asUrl(stubs.types)}"`],
  ['from "@/lib/questions"', `from "${asUrl(stubs.questions)}"`],
  ['from "@/lib/ibc-data"', `from "${asUrl(stubs.ibc)}"`],
  ['from "@/lib/sprint-2024-dispositions"', `from "${asUrl(stubs.disp)}"`],
]));
const D = await import(diagUrl);
const pitchUrl = asUrl(tr("continuation-pitch.ts", [
  ['from "@/lib/diagnostic"', `from "${diagUrl}"`],
]));
const aggUrl = asUrl(tr("cohort-aggregate.ts", [
  ['from "@/lib/diagnostic"', `from "${diagUrl}"`],
]));
const A = await import(aggUrl);
const S = await import(asUrl(tr("sponsor-continuation.ts", [
  ['from "@/lib/continuation-pitch"', `from "${pitchUrl}"`],
])));
const P = await import(pitchUrl);

let pass = 0, fail = 0;
const check = (n, c, extra = "") => { if (c) { pass++; } else { fail++; } console.log(`${c ? "PASS" : "FAIL"} ${n} ${extra}`); };

// ── fixtures ─────────────────────────────────────────────────────
const prof = (pct, medTime, quadrant, domains = {}) => ({
  correct: Math.round(pct * 0.6), total: 60, pct, medianTimeCorrectSec: medTime,
  withinBudgetPct: 50, p90TimeSec: 200, unfinished: 0, quadrant,
  quadrantLine: D.QUADRANT_LINES[quadrant],
  byDomain: domains,
  failureModes: { "wrong-book": 0, "table-footnote": 0, "polarity-misread": 0, "ran-out-of-time": 0 },
  lookupLeaks: [],
});
const dom = (n, correct, med) => ({ n, correct, medianTimeCorrectSec: med, withinBudgetPct: 50 });
const sess = (i, a, b, budget = 120) => ({
  createdAt: `2026-10-${String(1 + (i % 28)).padStart(2, "0")}T00:00:00Z`,
  budgetSecPerQ: budget,
  formA: a, formB: b,
  formASubmittedAt: a ? "2026-10-07T00:00:00Z" : null,
  formBSubmittedAt: b ? "2026-10-20T00:00:00Z" : null,
});

// 12 completers: pct deltas 0,2,4,...,22 → median (10+12)/2 = 11.
// Time deltas all -10 → median -10. GP domain (n=100) deltas 0..11 → 5.5.
const cohort12 = Array.from({ length: 12 }, (_, i) =>
  sess(i,
    prof(50, 100, "slow-wrong", { "General Provisions": dom(100, 50, 100), "Administration": dom(10, 5, 100) }),
    prof(50 + i * 2, 90, i < 10 ? "fast-right" : "slow-right", { "General Provisions": dom(100, 50 + i, 90), "Administration": dom(10, 5, 90) }),
  ));
const agg12 = A.aggregateCohort(cohort12);
check("12 completers: state complete", agg12.state === "complete");
check("counts: 12 enrolled / 12 measured / 12 completed",
  agg12.nEnrolled === 12 && agg12.nMeasured === 12 && agg12.nCompleted === 12);
check("headline NOT suppressed at n=12", agg12.headlineSuppressed === false);
check("headline median pct delta = 11", agg12.medianPctDelta === 11, `got ${agg12.medianPctDelta}`);
check("time partition: one mode (120s), median -10",
  agg12.timeByBudget.length === 1 && agg12.timeByBudget[0].medianTimeDeltaSec === -10);
const gp = agg12.domains.find((d) => d.domain === "General Provisions");
check("GP cell prints at n=12 with median 5.5", gp && !gp.suppressed && gp.pctDeltaMedian === 5.5, `got ${gp?.pctDeltaMedian}`);
const fr = agg12.quadrants.find((q) => q.quadrant === "fast-right");
check("quadrant cell prints count 10 at the floor", fr && !fr.suppressed && fr.count === 10);
const sr = agg12.quadrants.find((q) => q.quadrant === "slow-right");
check("quadrant cell at n=2 is suppressed with NO count", sr && sr.suppressed && sr.count === null);

// ── ATTACK: cohort of 1 — the median would BE the candidate ─────
const oneAgg = A.aggregateCohort([sess(0, prof(10, 300, "slow-wrong"), prof(90, 60, "fast-right"))]);
check("cohort of 1: headline suppressed", oneAgg.headlineSuppressed === true && oneAgg.medianPctDelta === null);
check("cohort of 1: every cell suppressed, no counts leak",
  oneAgg.domains.every((d) => d.pctDeltaMedian === null) &&
  oneAgg.quadrants.every((q) => q.count === null) &&
  oneAgg.timeByBudget.every((t) => t.medianTimeDeltaSec === null));
check("cohort of 1: no delta figure of the candidate's (+80 / -240s) in the output",
  oneAgg.medianPctDelta === null &&
  oneAgg.timeByBudget.every((t) => t.medianTimeDeltaSec === null));

// ── ATTACK: 9 completers — one below the floor ──────────────────
const nineAgg = A.aggregateCohort(cohort12.slice(0, 9));
check("9 completers: headline suppressed", nineAgg.headlineSuppressed === true && nineAgg.medianPctDelta === null);

// ── dropouts: A-only candidates never enter deltas ───────────────
const dropAgg = A.aggregateCohort([...cohort12, sess(20, prof(50, 100, "slow-wrong"), null), sess(21, null, null)]);
check("dropouts counted as enrolled/measured, not completed",
  dropAgg.nEnrolled === 14 && dropAgg.nMeasured === 13 && dropAgg.nCompleted === 12);
check("dropouts do not move the headline", dropAgg.medianPctDelta === 11);

// ── §9 ATTACK: two budget modes must never pool time ────────────
const twoMode = [
  ...Array.from({ length: 10 }, (_, i) => sess(i, prof(50, 100, "slow-wrong"), prof(60, 80, "fast-right"), 120)),
  ...Array.from({ length: 10 }, (_, i) => sess(10 + i, prof(50, 100, "slow-wrong"), prof(60, 130, "fast-right"), 180)),
];
const twoAgg = A.aggregateCohort(twoMode);
check("two budget modes → two partitions", twoAgg.timeByBudget.length === 2);
check("120s partition median -20 · 180s partition median +30 (not pooled)",
  twoAgg.timeByBudget[0].medianTimeDeltaSec === -20 && twoAgg.timeByBudget[1].medianTimeDeltaSec === 30,
  JSON.stringify(twoAgg.timeByBudget));

// ── ATTACK: smuggled identifiers in the input never reach output ─
const canary = sess(0, prof(50, 100, "slow-wrong"), prof(70, 90, "fast-right"));
Object.assign(canary, { userId: "cand-CANARY-7731", seed: "seed-CANARY", orgId: "org-CANARY", seatId: "seat-CANARY" });
canary.formA.lookupLeaks = [{ sectionKey: "§1.1", citation: "CANARY-CITATION", domain: "General Provisions", n: 3, correct: 0 }];
const canaryOut = JSON.stringify(A.aggregateCohort([canary, ...cohort12.slice(0, 11)]));
check("canary identifiers absent from aggregate output",
  !canaryOut.includes("CANARY") && !canaryOut.includes("userId") && !canaryOut.includes("seed") &&
  !canaryOut.includes("lookupLeaks") && !canaryOut.includes("quadrantLine"));

// ── empty state ──────────────────────────────────────────────────
const emptyAgg = A.aggregateCohort([]);
check("empty input → honest empty state", emptyAgg.state === "empty" && emptyAgg.nEnrolled === 0 && emptyAgg.medianPctDelta === null);

// ── copy gate: default OFF ───────────────────────────────────────
check("SPONSOR_CONTINUATION_ENABLED is false with no env set", S.SPONSOR_CONTINUATION_ENABLED === false);
const srcSponsor = readFileSync(`${W}/lib/sponsor-continuation.ts`, "utf8");
check("gate compares the env var to exactly \"1\"",
  srcSponsor.includes('process.env.PD_SPONSOR_CONTINUATION === "1"'));

// ── copy fences over the draft block ─────────────────────────────
const block = S.SPONSOR_BLOCK_LINES.join("\n");
check("opener labels the offer in its first line", S.SPONSOR_OPENER.includes("What follows is an offer"));
check("founding line verbatim (single-sourced)", S.FOUNDING_LINE === P.FOUNDING_LINE &&
  S.FOUNDING_LINE === "Founding prices — for the founders who join now and grow with us. When prices step up, founders keep theirs.");
const figures = [...block.matchAll(/\$(\d+)/g)].map((m) => m[1]);
check("prices are exactly the Q4/study figures {99, 119, 59, 99}",
  JSON.stringify(figures) === JSON.stringify(["99", "119", "59", "99"]), figures.join(","));
check("pilot $495 and retail $149 never print", !block.includes("$495") && !block.includes("$149"));
check("no pass promise / guarantee / prediction", !/guarantee|you will pass|pass rate|predict/i.test(block));
check("no urgency / scarcity", !/expires|limited|only \d+ (left|remain)|hurry|act now/i.test(block));
check("closing negates a deadline instead of inventing one", S.SPONSOR_CLOSING.includes("no deadline"));
check("no capital-S 'Sprint' product naming in sponsor copy", (block.match(/Sprint/g) ?? []).length === 0);

// ── one-ask census: the block has exactly one mounting path ─────
const reportSrc = readFileSync(`${W}/components/DiagnosticReport.tsx`, "utf8");
check("candidate report never imports the sponsor block",
  !reportSrc.includes("SponsorContinuation") && !reportSrc.includes("sponsor-continuation"));
const aggReportSrc = readFileSync(`${W}/components/CohortAggregateReport.tsx`, "utf8");
check("aggregate report mounts the block once, after the results",
  (aggReportSrc.match(/<SponsorContinuation \/>/g) ?? []).length === 1 &&
  aggReportSrc.indexOf("<SponsorContinuation />") > aggReportSrc.indexOf("How this was measured"));

// ── no purchase/refund machinery in the new modules ──────────────
check("sponsor module exports are copy + flag only",
  Object.keys(S).every((k) => k.startsWith("SPONSOR_") || k === "FOUNDING_LINE"),
  Object.keys(S).join(","));
check("aggregate module exports no claim/grant/purchase function",
  Object.keys(A).every((k) => !/claim|grant|purchase|refund|checkout/i.test(k)),
  Object.keys(A).join(","));

// ── V-1 CURE (QA attack, Oct 26 2026): a suppressed cell carries
// NO count in ANY field — the fence is in the data ───────────────
// 13 completers: 10 fast-right + 3 slow-wrong; Administration
// standing on 4 contributors; a 180s time partition standing on 3.
const v1cohort = [
  ...Array.from({ length: 10 }, (_, i) => sess(30 + i,
    prof(50, 100, "slow-right", { "General Provisions": dom(100, 50, 100), ...(i < 4 ? { "Administration": dom(10, 5, 100) } : {}) }),
    prof(60, 90, "fast-right", { "General Provisions": dom(100, 56, 90), ...(i < 4 ? { "Administration": dom(10, 6, 90) } : {}) }))),
  ...Array.from({ length: 3 }, (_, i) => sess(40 + i,
    prof(50, 100, "slow-right", { "General Provisions": dom(100, 50, 100) }),
    prof(55, 110, "slow-wrong", { "General Provisions": dom(100, 52, 110) }), 180)),
];
const v1agg = A.aggregateCohort(v1cohort);
const carriesValue = (cell, v) => Object.values(cell).some((x) => x === v);
const swCell = v1agg.quadrants.find((q) => q.quadrant === "slow-wrong");
check("V-1: quadrant on 3 — suppressed, n AND count null",
  swCell.suppressed && swCell.n === null && swCell.count === null, JSON.stringify(swCell));
check("V-1: no field of the suppressed quadrant carries the true count 3",
  !carriesValue(swCell, 3), JSON.stringify(swCell));
const admCell = v1agg.domains.find((d) => d.domain === "Administration");
check("V-1: domain cell on 4 — suppressed, n null, figure null",
  admCell.suppressed && admCell.n === null && admCell.pctDeltaMedian === null, JSON.stringify(admCell));
check("V-1: no field of the suppressed domain cell carries the true count 4",
  !carriesValue(admCell, 4), JSON.stringify(admCell));
const part180 = v1agg.timeByBudget.find((t) => t.budgetSecPerQ === 180);
check("V-1: time partition on 3 — suppressed, n null, figure null",
  part180.suppressed && part180.n === null && part180.medianTimeDeltaSec === null, JSON.stringify(part180));
check("V-1: no field of the suppressed partition carries the true count 3",
  !carriesValue(part180, 3), JSON.stringify(part180));
check("V-1: serialized aggregate carries no \"n\":3 / \"n\":4 count leak",
  !JSON.stringify(v1agg).includes('"n":3') && !JSON.stringify(v1agg).includes('"n":4'));
// No over-correction: published cells keep their count + figures.
const frCell = v1agg.quadrants.find((q) => q.quadrant === "fast-right");
check("V-1: published quadrant keeps n=10 + count=10",
  !frCell.suppressed && frCell.n === 10 && frCell.count === 10);
const gpCell = v1agg.domains.find((d) => d.domain === "General Provisions");
check("V-1: published domain cell keeps n=13 + its median",
  !gpCell.suppressed && gpCell.n === 13 && gpCell.pctDeltaMedian === 6, `got n=${gpCell.n} med=${gpCell.pctDeltaMedian}`);
const part120 = v1agg.timeByBudget.find((t) => t.budgetSecPerQ === 120);
check("V-1: published partition keeps n=10 + its median",
  part120 && !part120.suppressed && part120.n === 10 && part120.medianTimeDeltaSec === -10,
  JSON.stringify(part120));

// ── V-2 CURE (QA attack, Oct 26 2026): telemetry floor predicates
// + the aggregate input test ─────────────────────────────────────
const poolV = D.diagnosticPool();
const byIdV = new Map(poolV.map((q) => [q.id, q]));
const formsV = D.assembleForms(poolV, "v2-fixtures");
const blankTele = (ids) => ids.map((id) => ({
  itemId: id, answerIndex: null, correct: false, timeSec: 0, firstActionSec: null,
  route: null, bookChosen: null, firstBookRight: null, footnoteChecked: null,
  exceptionChecked: null, flagged: false, secondPassCorrect: null, confidence: null,
}));
check("V-2: telemetryEngagement flags all-blank telemetry degenerate",
  D.telemetryEngagement(blankTele(formsV.A.itemIds)).degenerate === true);
check("V-2: telemetryEngagement flags answered-but-untimed telemetry degenerate",
  D.telemetryEngagement(blankTele(formsV.A.itemIds).map((t, i) => (i < 30 ? { ...t, answerIndex: 1 } : t))).degenerate === true);
check("V-2: telemetryEngagement passes engaged telemetry",
  D.telemetryEngagement(blankTele(formsV.A.itemIds).map((t) => ({ ...t, answerIndex: 1, timeSec: 60 }))).degenerate === false);
const blankProfile = D.paceProfile(blankTele(formsV.A.itemIds), byIdV, 120);
check("V-2(c) fixture: the blank-telemetry profile IS the degenerate signature",
  D.isDegenerateProfile(blankProfile) === true,
  JSON.stringify({ total: blankProfile.total, unfinished: blankProfile.unfinished, p90: blankProfile.p90TimeSec }));
check("V-2(c): a genuine profile is NOT degenerate",
  D.isDegenerateProfile(prof(50, 100, "slow-wrong")) === false);
const fabSess = sess(50, blankProfile, blankProfile);
const mixAgg = A.aggregateCohort([...cohort12, fabSess]);
check("V-2(c): fabricated session excluded — 13 enrolled, still 12 measured / 12 completed",
  mixAgg.nEnrolled === 13 && mixAgg.nMeasured === 12 && mixAgg.nCompleted === 12,
  JSON.stringify({ e: mixAgg.nEnrolled, m: mixAgg.nMeasured, c: mixAgg.nCompleted }));
check("V-2(c): fabricated session does not move the headline median",
  mixAgg.medianPctDelta === 11, `got ${mixAgg.medianPctDelta}`);
const fabOnly = A.aggregateCohort([fabSess]);
check("V-2(c): a fabricated-only cohort reads empty — never measured, never complete",
  fabOnly.state === "empty" && fabOnly.nMeasured === 0 && fabOnly.nCompleted === 0);

console.log(`\n${pass} passed / ${fail} failed`);
process.exit(fail ? 1 : 0);
