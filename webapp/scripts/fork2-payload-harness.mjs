// Fork 2 payload harness — drives the REAL domainGap/bookGap from
// lib/rail-payload.server.ts (transpiled in place, imports stubbed at
// the module boundary by source rewrite of its server-only deps) with
// synthetic attempt histories. Asserts: Q2 threshold · trailing rule ·
// Q1 aging · split-run window honesty · Q3 precedence composition ·
// domain regression · registry state (book metric typed, patterns
// gated, nothing live arms on book_pct).
import { readFileSync } from "node:fs";
import ts from "../node_modules/typescript/lib/typescript.js";

const L = new URL("../lib/", import.meta.url).pathname;
const transpile = (src) => ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const asUrl = (js) => `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`;

// Minimal stubs for the payload module's server-only imports.
const stub = asUrl("export const listAttempts=async()=>[];export const getProfileForExport=async()=>null;export const getRailState=async()=>({impressions:[],dismissedSkus:[]});export const activeEntitlements=(e)=>e;export const isPlus=()=>false;export const plusSavingsCents=()=>0;export const supabaseAdmin=()=>({from:()=>({select:()=>({eq:()=>({order:()=>({limit:async()=>({data:[],error:null})})})})})});export const supabaseAdminConfigured=()=>false;export const CERTS={};export const ALL_RAIL_PATTERNS=[];export const BUNDLE_COMPONENTS={};export const bundleCompositionLine=()=>null;export const productBySlug=()=>undefined;export const resolveSkuPrice=()=>({});");
let src = readFileSync(`${L}rail-payload.server.ts`, "utf8");
// Keep ONLY the gap functions: cut everything from buildRailPayload on,
// and drop the import block (the functions need no imports but types).
src = src.slice(0, src.indexOf("export async function buildRailPayload"));
src = src.replace(/^import[\s\S]*?from "node:path";/m, "");
src = transpile(src).replace(/from\s+"[^"]*"/g, `from "${stub}"`);
const { domainGap, bookGap } = await import(asUrl(src));

// Registry truth (read the source, not a copy).
const nr = readFileSync(`${L}next-rep.ts`, "utf8");

const A = (cert, domainScores, bookSplit, createdAt) => ({ cert, domainScores, bookSplit, createdAt, mode: "system", pct: 50 });
const D = (domain, total, correct) => ({ domain, total, correct });
const S = (it, ic, ot, oc) => ({ ibc: { total: it, correct: ic }, other: { total: ot, correct: oc } });
let pass = 0, fail = 0;
const check = (name, cond) => { if (cond) pass++; else { fail++; console.log("FAIL:", name); } };

// 1 · Threshold: 4 IBC items trailing hard → silence; 5 → the finding.
const t4 = [A("fi2", [], S(4, 0, 40, 40), "2026-10-25T00:00:00Z")];
check("threshold 4 → null", bookGap(t4, "fi2") === null);
const t5 = [A("fi2", [], S(5, 1, 40, 40), "2026-10-25T00:00:00Z")];
const g5 = bookGap(t5, "fi2");
check("threshold 5 trailing → diagnosis", !!g5 && g5.metric === "book_pct" && g5.value === 20 && g5.domain === "IBC-sourced items");

// 2 · Trailing rule: IBC ahead of other → no book finding.
const ahead = [A("fi2", [], S(9, 9, 40, 20), "2026-10-25T00:00:00Z")];
check("IBC leading → null", bookGap(ahead, "fi2") === null);
const tied = [A("fi2", [], S(10, 5, 10, 5), "2026-10-25T00:00:00Z")];
check("IBC tied → null", bookGap(tied, "fi2") === null);

// 3 · Pure-IBC window (other bucket empty) → the absolute number stands.
const pure = [A("fi1", [], S(8, 2, 0, 0), "2026-10-25T00:00:00Z")];
const gp = bookGap(pure, "fi1");
check("pure IBC window → diagnosis at 25%", !!gp && gp.value === 25);

// 4 · Q1 aging: split-less runs contribute nothing; deeper splits feed priorValue only.
const aged = [
  A("fi2", [], null, "2026-10-25T00:00:00Z"),
  A("fi2", [], null, "2026-10-24T00:00:00Z"),
  A("fi2", [], null, "2026-10-23T00:00:00Z"),
  A("fi2", [], S(30, 3, 30, 30), "2026-10-20T00:00:00Z"),
];
check("window of split-less runs → null", bookGap(aged, "fi2") === null);
const withPrior = [
  A("fi2", [], S(6, 0, 20, 20), "2026-10-25T00:00:00Z"),
  A("fi2", [], null, "2026-10-24T00:00:00Z"),
  A("fi2", [], null, "2026-10-23T00:00:00Z"),
  A("fi2", [], S(10, 5, 10, 5), "2026-10-20T00:00:00Z"),
];
const gpr = bookGap(withPrior, "fi2");
check("prior window ≥5 → priorValue 50", !!gpr && gpr.priorValue === 50);
check("window honesty: runsN counts split runs (1)", !!gpr && gpr.runsN === 1 && gpr.window === "your last run" && gpr.measuredAt === "2026-10-25T00:00:00Z");

// 5 · Window cap: splits beyond the last three runs never enter the current window.
const deep = [
  A("fi2", [], S(2, 0, 10, 10), "2026-10-25T00:00:00Z"),
  A("fi2", [], S(2, 0, 10, 10), "2026-10-24T00:00:00Z"),
  A("fi2", [], null, "2026-10-23T00:00:00Z"),
  A("fi2", [], S(50, 0, 10, 10), "2026-10-20T00:00:00Z"),
];
check("4th-run splits excluded from window (4 < 5) → null", bookGap(deep, "fi2") === null);

// 6 · Q3 precedence composition (the buildRailPayload selection expression).
const both = [A("fi2", [D("Egress", 10, 3)], S(9, 1, 30, 30), "2026-10-25T00:00:00Z")];
const sel1 = domainGap(both, "fi2") ?? bookGap(both, "fi2");
check("domain present → domain wins", !!sel1 && sel1.metric === "domain_pct" && sel1.domain === "Egress");
const bookOnly = [A("fi2", [D("Egress", 3, 0)], S(9, 1, 30, 30), "2026-10-25T00:00:00Z")];
const sel2 = domainGap(bookOnly, "fi2") ?? bookGap(bookOnly, "fi2");
check("domain too thin → book serves", !!sel2 && sel2.metric === "book_pct");

// 7 · Domain regression: domainGap's known behavior is unchanged.
const dg = domainGap([A("fi1", [D("A", 10, 8), D("B", 10, 2)], null, "2026-10-25T00:00:00Z")], "fi1");
check("domainGap regression (worst = B at 20%)", !!dg && dg.domain === "B" && dg.value === 20 && dg.metric === "domain_pct");

// 8 · Cert isolation: other certs' splits never leak into the focus window.
const mixed = [A("fi1", [], S(9, 0, 9, 9), "2026-10-25T00:00:00Z")];
check("focus isolation → null for fi2", bookGap(mixed, "fi2") === null);

// 9 · Registry state: metric typed · both patterns ARMED (Eric's copy
// pass, Oct 25, 2026 — the arming harness carries the behavior proofs;
// this harness keeps the payload assertions + the registry's new state).
check("GapMetric carries book_pct", nr.includes('"book_pct"'));
check("NR-FI1-04 live in the registry", /id: "NR-FI1-04", variant: "BASE"[^}]*metrics: \["book_pct"\]/.test(nr));
check("NR-FI2-05 live in the registry", /id: "NR-FI2-05", variant: "BASE"[^}]*metrics: \["book_pct"\]/.test(nr));
check("OWNED forms registered", /id: "NR-FI1-05", variant: "OWNED"/.test(nr) && /id: "NR-FI2-06", variant: "OWNED"/.test(nr));

console.log(`FORK2 PAYLOAD HARNESS: ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
