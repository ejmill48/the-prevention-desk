// Fork 2 ARMING harness — the copy passed at the seat (Oct 25, 2026);
// both patterns transcribed live. Drives the REAL evaluateRail with
// constructed payloads and asserts the arming behavior end to end:
// non-owner → the priced BASE form as staged · system owner / upgrade
// owner / PLUS member → the OWNED free rep with cert-specific texture
// and the module href · taste gate does not hijack the rep · domain
// gaps still route to the domain patterns (regression) · R-3 still
// binds (no free alternative named → no fire) · registry state.
import { readFileSync } from "node:fs";
import ts from "../node_modules/typescript/lib/typescript.js";

const transpile = (src) => ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const asUrl = (js) => `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`;
const L = new URL("../lib/", import.meta.url).pathname;
const nrSrc = readFileSync(`${L}next-rep.ts`, "utf8");
const nrMod = await import(asUrl(transpile(nrSrc)));
const nrUrl = asUrl(transpile(nrSrc));
let engSrc = readFileSync(`${L}next-rep-engine.ts`, "utf8");
engSrc = engSrc.replace('from "./next-rep"', `from "${nrUrl}"`);
const { evaluateRail } = await import(asUrl(transpile(engSrc)));

const NOW = "2026-10-25T23:30:00.000Z";
const bookGap = { domain: "IBC-sourced items", cluster: null, metric: "book_pct", value: 40, priorValue: null, window: "last 3 runs", runsN: 3, measuredAt: NOW };
const base = (over) => ({
  examFocus: "fi1",
  gap: bookGap,
  ownershipSkus: [],
  catalog: { orderable: true, contentsLine: null, bundleComposition: null },
  contentsByTarget: { "fi1-system": "the full FI-I bank, the 2021 IBC Module, and timed runs", "fi2-system": "the full FI-II bank, the 2021 IBC Module, and timed runs" },
  prices: { "fi1-system": { base: { totalCents: 9900, termLabel: null } }, "fi2-system": { base: { totalCents: 9900, termLabel: null } } },
  plusTerm: null,
  freeAlt: { dueCount: 4, label: "4 MissDeck cards from those same misses are due today" },
  suppression: { dismissedSkus: [], lastPaidImpressionAt: null, targetImpressions30d: 0, recentPrimaryKinds: [], lastNegativeEventAt: null },
  surface: "dashboard",
  examDate: null,
  taste: { state: "taken", label: null, href: null },
  now: NOW,
  ...over,
});
let pass = 0, fail = 0;
const check = (n, c) => { if (c) { pass++; } else { fail++; console.log("FAIL:", n); } };

// 1 · Non-owner + book gap → NR-FI1-04 BASE, priced, staged text.
const d1 = evaluateRail(base({}));
check("non-owner → pattern NR-FI1-04", d1.kind === "pattern" && d1.pattern.id === "NR-FI1-04");
check("BASE text carries the numbers + price", d1.kind === "pattern" && d1.text.includes("IBC-sourced items are at 40%") && d1.text.includes("$99") && d1.text.includes("MissDeck cards from those same misses are due today"));

// 2 · System owner → the OWNED rep (FI-I texture: 44-card deck).
const d2 = evaluateRail(base({ ownershipSkus: ["fi1-system"] }));
check("owner → rep decision", d2.kind === "rep" && d2.patternId === "NR-FI1-05");
check("rep href = the module door", d2.kind === "rep" && d2.href === "/practice/fi1/ibc");
check("FI-I texture (44-card · 20-question test)", d2.kind === "rep" && d2.text.includes("44-card deck") && d2.text.includes("20-question module test"));

// 3 · Upgrade owner → the rep too (canSystem's population).
const d3 = evaluateRail(base({ ownershipSkus: ["fi1-guide", "fi1-system-upgrade"] }));
check("upgrade owner → rep", d3.kind === "rep");

// 4 · PLUS member (no system) on FI-II → the rep, FI-II texture (85-card · 25-question).
const d4 = evaluateRail(base({ examFocus: "fi2", plusTerm: { capRemainingCents: 5000, termLabel: "1-year" } }));
check("PLUS fi2 → rep NR-FI2-06", d4.kind === "rep" && d4.patternId === "NR-FI2-06" && d4.href === "/practice/fi2/ibc");
check("FI-II texture (85-card · 25-question test)", d4.kind === "rep" && d4.text.includes("85-card deck") && d4.text.includes("25-question module test"));

// 5 · Non-owner FI-II → NR-FI2-05 BASE.
const d5 = evaluateRail(base({ examFocus: "fi2" }));
check("non-owner fi2 → pattern NR-FI2-05", d5.kind === "pattern" && d5.pattern.id === "NR-FI2-05");

// 6 · Taste gate does not hijack the rep (owner, taste untaken).
const d6 = evaluateRail(base({ ownershipSkus: ["fi1-system"], taste: { state: "untaken", label: "Try the free sample", href: "/practice/fi1" } }));
check("owner + untaken taste → still the rep", d6.kind === "rep");

// 7b · Family isolation: an FI-II domain gap draws FI-II patterns only.
const d7b = evaluateRail(base({ examFocus: "fi2", gap: { ...bookGap, domain: "Means of Egress", cluster: "egress capacity", metric: "domain_pct", value: 30 } }));
check("fi2 domain gap → NR-FI2-* pattern", d7b.kind === "pattern" && d7b.pattern.id.startsWith("NR-FI2-"));

// 7 · Regression: a domain gap still routes to the domain patterns.
const d7 = evaluateRail(base({ gap: { ...bookGap, domain: "Means of Egress", metric: "domain_pct", value: 30 } }));
check("domain gap → NR-FI1-01 family pattern", d7.kind === "pattern" && d7.pattern.id.startsWith("NR-FI1-0") && d7.pattern.id !== "NR-FI1-04");

// 8 · R-3 binds: no free alternative named → no pattern fire.
const d8 = evaluateRail(base({ freeAlt: { dueCount: null, label: null } }));
check("no freeAlt label → free fallback/silent", d8.kind === "free" || d8.kind === "silent");

// 9 · Registry state: armed + ungated.
check("NR-FI1-04 live with template", nrMod.ALL_RAIL_PATTERNS.some((p) => p.id === "NR-FI1-04" && p.template && !p.gated));
check("NR-FI1-05 OWNED live", nrMod.ALL_RAIL_PATTERNS.some((p) => p.id === "NR-FI1-05" && p.variant === "OWNED"));
check("NR-FI2-05 live with template", nrMod.ALL_RAIL_PATTERNS.some((p) => p.id === "NR-FI2-05" && p.template && !p.gated));
check("NR-FI2-06 OWNED live", nrMod.ALL_RAIL_PATTERNS.some((p) => p.id === "NR-FI2-06" && p.variant === "OWNED"));
check("gated register no longer holds the book patterns", !nrSrc.match(/GATED_RAIL_FORMS[\s\S]*?NR-FI1-04/) || nrSrc.includes("no longer register here"));

console.log(`FORK2 ARMING HARNESS: ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
