// Annex #11 — MEASUREMENT INTEGRITY harness (Nov 1, 2026).
// Proves, against the REAL modules and the REAL bank bytes:
//  · the reserve table + its arithmetic (recomputed independently
//    from the raw bank JSONs), incl. the named shortfalls;
//  · the reserve never intersects the pinned sample packs and is
//    excluded from practice circulation (practiceExclusions);
//  · the Form B holdout (takeable windows only) via a stubbed
//    session list over the REAL window rule;
//  · Gauge unseen-first: unseen fill, reserve-first, seen fallback
//    exactly when the unseen pool cannot fill, determinism, and
//    the basis counts — plus byte-identical draws with NO exposure
//    against the pre-Annex snapshot modules (regression proof);
//  · Sprint assembly: no-opts assembly byte-identical to the
//    pre-Annex snapshot; with exposure, both forms keep 60/60
//    disjoint, BOTH prefer unseen (the across-the-split
//    contamination shape is checked for explicitly), basis rides
//    each form;
//  · the results-face basis copy exists on every results face
//    (source assertions) and basisLine prints only counted facts.
import { readFileSync } from "node:fs";
import ts from "../node_modules/typescript/lib/typescript.js";

const W = process.cwd();
const SNAP = process.env.ANNEX11_SNAP ?? `${process.env.HOME}/workspace/tmp-build/annex11-2026-11-01`;
const tr = (src, reps = []) => {
  let js = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  for (const [a, b] of reps) js = js.split(a).join(b);
  return js;
};
const trFile = (path, reps = []) => tr(readFileSync(path, "utf8"), reps);
const asUrl = (js) => `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`;

let pass = 0, fail = 0;
const check = (n, c, extra = "") => { if (c) pass++; else fail++; console.log(`${c ? "PASS" : "FAIL"} ${n} ${extra}`); };

const typesUrl = asUrl(`export {};`);
const dispUrl = asUrl(`export const DISPOSITIONS_2024 = []; export const DISPOSITION_COUNTS = {}; export const SERVED_2024_VARIANTS = {};`);

// ── The REAL lib/questions.ts: JSON imports inlined from the bank
//    bytes; its three pure deps transpiled for real. ─────────────
const leaf = (f) => asUrl(trFile(`${W}/lib/${f}`, [[`from "./types"`, `from "${typesUrl}"`]]));
const quizrunUrl = leaf("quizrun.ts");
const citationUrl = leaf("citation.ts");
const teiUrl = leaf("tei.ts");
let qSrc = readFileSync(`${W}/lib/questions.ts`, "utf8");
qSrc = qSrc.replace(/^import (\w+) from "@\/(data\/[^"]+)";$/gm, (_, name, p) =>
  `const ${name} = ${readFileSync(`${W}/${p}`, "utf8")};`);
const questionsUrl = asUrl(tr(qSrc, [
  [`from "./types"`, `from "${typesUrl}"`],
  [`from "./citation"`, `from "${citationUrl}"`],
  [`from "./quizrun"`, `from "${quizrunUrl}"`],
  [`from "./tei"`, `from "${teiUrl}"`],
]));
const Q = await import(questionsUrl);

// ibc pool stub from the same bytes (the estate diagnostic
// harness's proven stand-in: ibc-fi1's items are the module pool).
const ibcJson = readFileSync(`${W}/data/questions/ibc-fi1.json`, "utf8");
const ibcUrl = asUrl(`const ibcFi1 = ${ibcJson}; export const ibcPool = (cert) => (cert === "fi1" ? ibcFi1 : []);`);

const diagReps = (questions) => [
  [`from "@/lib/sprint-2024-dispositions"`, `from "${dispUrl}"`],
  [`from "@/lib/types"`, `from "${typesUrl}"`],
  [`from "@/lib/questions"`, `from "${questions}"`],
  [`from "@/lib/ibc-data"`, `from "${ibcUrl}"`],
];
const diagUrl = asUrl(trFile(`${W}/lib/diagnostic.ts`, diagReps(questionsUrl)));
const D = await import(diagUrl);
const gaugeUrl = asUrl(trFile(`${W}/lib/gauge.ts`, [
  [`from "./diagnostic"`, `from "${diagUrl}"`],
  [`from "./types"`, `from "${typesUrl}"`],
]));
const G = await import(gaugeUrl);
const measUrl = asUrl(trFile(`${W}/lib/measurement.ts`, [
  [`from "./diagnostic"`, `from "${diagUrl}"`],
  [`from "./gauge"`, `from "${gaugeUrl}"`],
  [`from "./questions"`, `from "${questionsUrl}"`],
  [`from "./types"`, `from "${typesUrl}"`],
]));
const M = await import(measUrl);

// Pre-Annex snapshot modules (the regression baseline).
const snapDiagUrl = asUrl(trFile(`${SNAP}/lib/diagnostic.ts`, diagReps(questionsUrl)));
const SD = await import(snapDiagUrl);
const snapGaugeUrl = asUrl(trFile(`${SNAP}/lib/gauge.ts`, [
  [`from "./diagnostic"`, `from "${snapDiagUrl}"`],
  [`from "./types"`, `from "${typesUrl}"`],
]));
const SG = await import(snapGaugeUrl);

// ── 1. The reserve table, recomputed independently ──────────────
const rawBank = (cert) => JSON.parse(readFileSync(`${W}/data/questions/${cert}.json`, "utf8"));
const poolOf = (bank) => bank.filter((q) => (!q.type || q.type === "single") && q.answerIndex >= 0 && q.options.length >= 2);
const table = M.reserveTable();
console.log("reserve table:", JSON.stringify(table));
for (const row of table) {
  const pool = poolOf(rawBank(row.cert));
  check(`reserve[${row.cert}] pool matches the raw bank`, row.pool === pool.length, `pool=${row.pool}`);
  const want = Math.max(0, Math.min(50, pool.length - 50));
  check(`reserve[${row.cert}] = min(50, pool-50) = ${want}`, row.reserve === want);
  check(`reserve[${row.cert}] practice pool = pool - reserve`, row.practicePool === row.pool - row.reserve);
  check(`reserve[${row.cert}] shortfall named = max(0, 50 - reserve)`, row.shortfall === Math.max(0, 50 - row.reserve), `shortfall=${row.shortfall}`);
  const ids = M.reserveIdsFor(row.cert);
  const pack = new Set(Q.SAMPLE_PACK_IDS[row.cert] ?? []);
  check(`reserve[${row.cert}] ids = table size, all in pool`, ids.size === row.reserve && [...ids].every((id) => pool.some((q) => q.id === id)));
  check(`reserve[${row.cert}] never holds a pinned sample-pack item`, ![...ids].some((id) => pack.has(id)));
}

// ── 2. Practice circulation exclusions (measurement.server) ─────
const diagServerStubUrl = asUrl(`export const listDiagnosticSessions = async () => globalThis.__diagSessions ?? [];`);
const measServerUrl = asUrl(trFile(`${W}/lib/measurement.server.ts`, [
  [`from "./diagnostic"`, `from "${diagUrl}"`],
  [`from "./diagnostic.server"`, `from "${diagServerStubUrl}"`],
  [`from "./measurement"`, `from "${measUrl}"`],
  [`from "./types"`, `from "${typesUrl}"`],
]));
const MS = await import(measServerUrl);
for (const cert of ["ff1", "ff2", "emt", "fi1", "fi2"]) {
  const excl = await MS.practiceExclusions(null, cert);
  const reserve = M.reserveIdsFor(cert);
  check(`exclusions[anon ${cert}] = the reserve exactly`, excl.size === reserve.size && [...reserve].every((id) => excl.has(id)));
  const served = MS.withoutExcluded(Q.bankFor(cert), excl);
  check(`served practice[${cert}] carries zero reserve items`, !served.some((q) => reserve.has(q.id)), `served=${served.length} of ${Q.bankFor(cert).length}`);
}
// Form B holdout states (fi1, signed-in).
const user = { id: "u-harness", email: "harness@example.invalid" };
const bIds = (tag, n) => Array.from({ length: n }, (_, i) => `${tag}-${i}`);
const now = Date.now();
const iso = (ms) => new Date(ms).toISOString();
globalThis.__diagSessions = [
  { forms: { A: { itemIds: [] }, B: { itemIds: bIds("live-b", 3) } }, submissions: {} }, // B takeable, A open
  { forms: { A: { itemIds: [] }, B: { itemIds: bIds("done-b", 3) } }, submissions: { A: { submittedAt: iso(now - 86400000) }, B: { submittedAt: iso(now - 3600000) } } }, // B submitted
  { forms: { A: { itemIds: [] }, B: { itemIds: bIds("stale-b", 3) } }, submissions: { A: { submittedAt: iso(now - 20 * 86400000) } } }, // window closed
  { forms: { A: { itemIds: [] }, B: { itemIds: bIds("window-b", 3) } }, submissions: { A: { submittedAt: iso(now - 86400000) } } }, // inside window
];
const fi1Excl = await MS.practiceExclusions(user, "fi1");
check("holdout: live session's Form B excluded", bIds("live-b", 3).every((id) => fi1Excl.has(id)));
check("holdout: in-window session's Form B excluded", bIds("window-b", 3).every((id) => fi1Excl.has(id)));
check("holdout: submitted Form B returns to circulation", !bIds("done-b", 3).some((id) => fi1Excl.has(id)));
check("holdout: window-closed Form B returns to circulation", !bIds("stale-b", 3).some((id) => fi1Excl.has(id)));
check("holdout: reserve rides alongside", [...M.reserveIdsFor("fi1")].every((id) => fi1Excl.has(id)));

// ── 3. Gauge unseen-first ────────────────────────────────────────
const ff2Pool = G.gaugePool(Q.bankFor("ff2"));
const ff2Reserve = M.reserveIdsFor("ff2");
const draw = (seen) => G.drawGaugeItems(ff2Pool, "tok-harness", { seenIds: seen, reserveIds: ff2Reserve });
const dNone = draw(new Set());
check("gauge: nothing seen → 50 unseen, 0 seen", dNone.basis.unseen === 50 && dNone.basis.seen === 0 && dNone.items.length === 50, JSON.stringify(dNone.basis));
const nonReserve = ff2Pool.filter((q) => !ff2Reserve.has(q.id)).map((q) => q.id);
const dStarved = draw(new Set(nonReserve));
check("gauge: only the reserve unseen → every reserve item drawn", dStarved.basis.reserve === ff2Reserve.size, JSON.stringify(dStarved.basis));
check("gauge: seen fallback = exactly the shortfall", dStarved.basis.seen === 50 - ff2Reserve.size && dStarved.basis.unseen === ff2Reserve.size);
const dAll = draw(new Set(ff2Pool.map((q) => q.id)));
check("gauge: everything seen → 50 seen, basis honest", dAll.basis.seen === 50 && dAll.basis.unseen === 0);
const dRepeat = draw(new Set(nonReserve));
check("gauge: same seed + same sets → identical draw", JSON.stringify(dRepeat.items.map((q) => q.id)) === JSON.stringify(dStarved.items.map((q) => q.id)));
for (const cert of ["ff1", "emt", "fi1", "fi2"]) {
  const pool = G.gaugePool(Q.bankFor(cert));
  const d = G.drawGaugeItems(pool, `tok-${cert}`, { seenIds: new Set(), reserveIds: M.reserveIdsFor(cert) });
  check(`gauge[${cert}]: fresh candidate draws 50 unseen incl. reserve`, d.items.length === 50 && d.basis.unseen === 50 && d.basis.reserve > 0, JSON.stringify(d.basis));
}
// Regression: NO exposure → byte-identical to the pre-Annex draw.
for (const cert of ["ff1", "ff2", "emt", "fi1", "fi2"]) {
  const pool = G.gaugePool(Q.bankFor(cert));
  const before = SG.drawGaugeItems(pool, "tok-regression");
  const after = G.drawGaugeItems(pool, "tok-regression");
  check(`gauge[${cert}]: no-exposure draw identical to pre-Annex`, JSON.stringify(before.items.map((q) => q.id)) === JSON.stringify(after.items.map((q) => q.id)) && JSON.stringify(before.mix) === JSON.stringify(after.mix));
  check(`gauge[${cert}]: no-exposure draw carries basis null`, after.basis === null);
}

// ── 4. Sprint assembly ───────────────────────────────────────────
const pool139 = D.diagnosticPool();
const base = SD.assembleForms(pool139, "cand-harness");
const plain = D.assembleForms(pool139, "cand-harness");
check("sprint: no-opts assembly identical to pre-Annex", JSON.stringify(plain.A.itemIds) === JSON.stringify(base.A.itemIds) && JSON.stringify(plain.B.itemIds) === JSON.stringify(base.B.itemIds));
check("sprint: no-opts forms carry basis null", plain.A.basis === null && plain.B.basis === null);
const fi1Reserve = M.reserveIdsFor("fi1");
const seenAllButReserve = new Set(pool139.filter((q) => !fi1Reserve.has(q.id)).map((q) => q.id));
const pref = D.assembleForms(pool139, "cand-harness", { seenIds: seenAllButReserve, reserveIds: fi1Reserve });
check("sprint: preferred forms still 60/60 disjoint", pref.A.itemIds.length === 60 && pref.B.itemIds.length === 60 && new Set([...pref.A.itemIds, ...pref.B.itemIds]).size === 120);
check("sprint: Form A prefers the unseen reserve", pref.A.basis.unseen === pref.A.basis.reserve && pref.A.basis.unseen >= 15, JSON.stringify(pref.A.basis));
check("sprint: Form B prefers the unseen reserve TOO (no across-the-split contamination)", pref.B.basis.unseen === pref.B.basis.reserve && pref.B.basis.unseen >= 15, JSON.stringify(pref.B.basis));
const recount = (form) => D.basisOf(form.itemIds.map((id) => ({ id })), seenAllButReserve, fi1Reserve);
check("sprint: printed basis recounts exactly", JSON.stringify(recount(pref.A)) === JSON.stringify(pref.A.basis) && JSON.stringify(recount(pref.B)) === JSON.stringify(pref.B.basis));
const prefRepeat = D.assembleForms(pool139, "cand-harness", { seenIds: seenAllButReserve, reserveIds: fi1Reserve });
check("sprint: same seed + same sets → identical forms", JSON.stringify(prefRepeat.A.itemIds) === JSON.stringify(pref.A.itemIds) && JSON.stringify(prefRepeat.B.itemIds) === JSON.stringify(pref.B.itemIds));

// ── 5. Basis copy ────────────────────────────────────────────────
check("basisLine: null basis prints nothing", D.basisLine(null) === null && D.basisLine(undefined) === null);
const line = D.basisLine({ total: 50, unseen: 47, reserve: 20, seen: 3 });
check("basisLine: counts + reserve + fallback stated", line.includes("47 of the 50") && line.includes("20 of the 50") && line.includes("held-out reserve") && line.includes("other 3"), line);
const lineClean = D.basisLine({ total: 60, unseen: 60, reserve: 25, seen: 0 });
check("basisLine: clean draw claims no fallback", !lineClean.includes("could not fill") && lineClean.includes("60 of the 60"));
const src = (p) => readFileSync(`${W}/${p}`, "utf8");
check("face: GaugeRunner result prints the basis", src("components/GaugeRunner.tsx").includes("basisLine(result.basis)"));
check("face: Gauge page last-Gauge card prints the basis", src("app/gauge/[track]/page.tsx").includes("basisLine(last.basis)"));
check("face: Sprint runner done face prints the basis", src("components/DiagnosticRunner.tsx").includes("basisLine(start?.basis)"));
check("face: DiagnosticReport prints the basis per form", src("components/DiagnosticReport.tsx").includes("basisLine(form.basis)"));
for (const p of ["app/practice/[cert]/system/page.tsx", "app/practice/[cert]/cite/page.tsx", "app/practice/[cert]/ibc/page.tsx", "app/practice/[cert]/ibc/quiz/[section]/page.tsx", "app/practice/[cert]/ibc/test/page.tsx"]) {
  check(`serving: ${p.split("/").slice(-2).join("/")} applies practiceExclusions`, src(p).includes("practiceExclusions"));
}
check("routes: diagnostic start carries basis", src("app/api/diagnostic/start/route.ts").includes("basis: form.basis ?? null"));
check("routes: diagnostic state carries basis per form", src("app/api/diagnostic/state/route.ts").includes("basis: s.forms.A.basis ?? null"));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
