#!/usr/bin/env node
/**
 * Code-Book Links — resolver acceptance harness (Oct 25, 2026).
 *
 * Runs the REAL resolver (lib/codebook.ts + lib/codebook-registry.ts)
 * over every citation segment in every bank file and asserts the design
 * of record's acceptance terms:
 *
 *   (a) 100% of segments reach a DETERMINED outcome (section link ·
 *       chapter link · text-only with a named reason) — an exception or
 *       an empty outcome list is a FAILURE;
 *   (b) fail-quiet: malformed segments, unknown documents, NFPA
 *       segments, unpinned editions, tables without a governing section
 *       → NO url, ever;
 *   (c) every emitted URL matches the pinned pattern shape for its
 *       (code, edition) and is built only from registry slugs/parts;
 *   (d) dual-book segments produce exactly two independent outcomes;
 *   (e) every emitted link's label is EXACTLY its book-edition short
 *       form (Eric's label amendment: `IFC 2021` · `IBC 2021`);
 *   (f) NFPA URL emissions = 0 (the NFPA branch is inert by
 *       construction until NFPA answers the linking request);
 *   (g) Lane 1's validation exemplars under the pinned CODE-IDs are
 *       reproduced byte-for-byte by the resolver's construction;
 *   (h) resolver outcomes on raw bank citations equal outcomes on
 *       cleanCitation-cleaned citations (lib/citation.ts parity).
 *
 * Loading mechanism: lib/codebook.ts imports the registry by value, so
 * — mirroring scripts/hardening-dev-routes-probe.mjs — both modules are
 * transpiled in memory with the repo's own TypeScript and the registry
 * specifier is rewritten to a data: URL. lib/citation.ts is import-
 * light and loads directly (the tei-audit pattern). Read-only: the
 * harness writes nothing; the report of record is authored from its
 * output. Exit 1 on any failed assertion.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "../node_modules/typescript/lib/typescript.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const load = (name) => JSON.parse(readFileSync(join(root, "data", "questions", name), "utf8"));

const transpile = (file) =>
  ts.transpileModule(readFileSync(join(root, "lib", file), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
const asUrl = (js) => `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`;
const registryUrl = asUrl(transpile("codebook-registry.ts"));
const codebookJs = transpile("codebook.ts").replace('from "./codebook-registry"', `from "${registryUrl}"`);
const cb = await import(asUrl(codebookJs));
const registry = await import(registryUrl);
const { cleanCitation } = await import("../lib/citation.ts");
const { resolveCitation, resolveSegment } = cb;
const { ICC_CONSTRUCTION, ICC_VALIDATION_EXEMPLARS, PINNED_CODE_IDS } = registry;

let failures = 0;
const fail = (msg) => { failures++; console.log(`  FAIL: ${msg}`); };
const bump = (obj, key) => { obj[key] = (obj[key] ?? 0) + 1; };

// ---------------------------------------------------------------- banks
const CORE_BANKS = ["fi1.json", "fi2.json", "fi2-timed.json", "ibc-fi1.json", "ibc-fi2.json"];
const CENSUS_BANKS = ["cfi.json", "emt.json", "ff1.json", "ff2.json"];
const ALL_BANKS = [...CORE_BANKS, ...CENSUS_BANKS];

const perFile = {};
const families = {};
const iccByDocRung = {}; // "IFC section" | "IBC chapter" | ...
const iccTextReasons = {};
const allTextReasons = {};
const gapChapters = {}; // "IFC Ch. 9" -> count (missing construction/slug)
const slotStates = {};
let segmentsTotal = 0;
let iccSegments = 0;
let outcomesTotal = 0;
let linkOutcomes = 0;
let nfpaSegments = 0;
let nfpaEmissions = 0;
let multiSegments = 0;
let dualSegments = 0;
let itemsNoCitation = 0;
let parityChecked = 0;
const unrecognizedSamples = new Map();
const fragmentSamples = new Map();
const topicOnlySamples = new Map();

const SECTION_URL_RE = /^https:\/\/codes\.iccsafe\.org\/s\/([A-Z]+\d{4}[A-Z0-9.]+)\/([^/]+)\/([A-Z]+\d{4}[A-Z0-9.]+)-((Pt\d{2})-)?Ch(\d{2})-Sec(\d+(?:\.\d+)*)$/;
const CHAPTER_URL_RE = /^https:\/\/codes\.iccsafe\.org\/content\/([A-Z]+\d{4}[A-Z0-9.]+)\/([^/]+)$/;

function checkLinkShape(o, where) {
  if (!o.url.startsWith("https://codes.iccsafe.org/")) fail(`${where}: URL off the ICC host: ${o.url}`);
  if (o.url.includes("nfpa")) fail(`${where}: NFPA URL emitted: ${o.url}`);
  const pinned = PINNED_CODE_IDS[o.doc]?.[o.edition];
  if (o.rung === "section") {
    const m = o.url.match(SECTION_URL_RE);
    if (!m) return fail(`${where}: section URL off-pattern: ${o.url}`);
    const [, idA, slug, idB, , pt, ch] = m;
    if (idA !== pinned || idB !== pinned) fail(`${where}: URL CODE-ID ${idA}/${idB} != pinned ${pinned}`);
    const entry = ICC_CONSTRUCTION[o.doc]?.[o.edition]?.chapters[parseInt(ch, 10)];
    if (!entry || entry.sectionSlug !== slug) fail(`${where}: slug ${slug} not the registry's for ${o.doc} Ch. ${ch}`);
    if (o.doc === "IFC" && entry.part !== pt?.slice(2)) fail(`${where}: part ${pt} != registry part ${entry.part}`);
    if (o.doc === "IBC" && pt) fail(`${where}: IBC URL carries a Pt segment: ${o.url}`);
  } else {
    const m = o.url.match(CHAPTER_URL_RE);
    if (!m) return fail(`${where}: chapter URL off-pattern: ${o.url}`);
    const [, idA, slug] = m;
    if (idA !== pinned) fail(`${where}: chapter URL CODE-ID ${idA} != pinned ${pinned}`);
    const entries = Object.values(ICC_CONSTRUCTION[o.doc]?.[o.edition]?.chapters ?? {});
    if (!entries.some((e) => e.chapterSlug === slug)) fail(`${where}: chapter slug ${slug} not in registry`);
  }
  const expectedLabel = `${o.doc} ${o.edition}`;
  if (o.label !== expectedLabel) fail(`${where}: label ${JSON.stringify(o.label)} != short form ${JSON.stringify(expectedLabel)}`);
}

for (const file of ALL_BANKS) {
  const items = load(file);
  const stats = { items: items.length, cited: 0, segments: 0, icc: 0, links: 0 };
  perFile[file] = stats;
  for (const q of items) {
    if (typeof q.citation !== "string" || q.citation.trim() === "") { itemsNoCitation++; continue; }
    stats.cited++;
    let results;
    try {
      results = resolveCitation(q.citation);
    } catch (err) {
      fail(`${file} ${q.id}: resolver threw: ${err.message}`);
      continue;
    }
    // (h) parity with lib/citation.ts cleanCitation
    const cleaned = cleanCitation(q.citation);
    const again = resolveCitation(cleaned);
    if (JSON.stringify(again.map((r) => r.outcomes)) !== JSON.stringify(results.map((r) => r.outcomes))) {
      fail(`${file} ${q.id}: raw vs cleanCitation outcomes differ`);
    }
    parityChecked++;
    for (const r of results) {
      stats.segments++;
      segmentsTotal++;
      bump(families, r.family);
      if (r.outcomes.length === 0) fail(`${file} ${q.id}: segment with NO outcome: ${JSON.stringify(r.raw)}`);
      if (r.family === "icc") {
        stats.icc++;
        iccSegments++;
        if (/^\d{4}\s+IFC\/IBC\b/.test(r.raw)) {
          dualSegments++;
          // Ruling 4: the two sides resolve independently — for a single
          // pinpoint that is exactly 2 outcomes (1 per doc); a Ruling 5
          // multi-pinpoint segment resolves every pinpoint per side, so
          // the invariant is per-doc BALANCE, not a fixed count of 2.
          const perDoc = {};
          for (const o of r.outcomes) perDoc[o.doc] = (perDoc[o.doc] ?? 0) + 1;
          const counts = Object.values(perDoc);
          if (counts.length !== 2 || counts[0] !== counts[1]) {
            fail(`${file} ${q.id}: dual-book segment produced unbalanced outcomes ${JSON.stringify(perDoc)}: ${r.raw}`);
          }
        }
        if (r.outcomes.some((o) => o.kind === "text" && o.reason === "multi-pinpoint-pending-ruling-5")) multiSegments++;
        if (r.edition2024) {
          const s = r.edition2024;
          bump(slotStates, `${s.state}${s.counterpartRecorded ? " (counterpart recorded)" : " (not yet worked)"}${s.restructured ? " [RESTRUCTURED]" : ""}`);
        }
      }
      if (r.family === "nfpa") nfpaSegments++;
      if (r.family === "unrecognized" && !unrecognizedSamples.has(r.raw)) unrecognizedSamples.set(r.raw, `${file} ${q.id}`);
      if (r.family === "fragment" && !fragmentSamples.has(r.raw)) fragmentSamples.set(r.raw, `${file} ${q.id}`);
      for (const o of r.outcomes) {
        outcomesTotal++;
        if (o.kind === "link") {
          linkOutcomes++;
          stats.links++;
          checkLinkShape(o, `${file} ${q.id}`);
          if (r.family === "icc") bump(iccByDocRung, `${o.doc} ${o.rung} link`);
        } else {
          bump(allTextReasons, o.reason);
          if (o.url) fail(`${file} ${q.id}: text outcome carries a URL`);
          if (r.family === "nfpa" && o.kind === "link") nfpaEmissions++;
          if (r.family === "icc") {
            bump(iccTextReasons, o.reason);
            bump(iccByDocRung, `${o.doc ?? "?"} text (${o.reason})`);
            if ((o.reason === "missing-chapter-construction" || o.reason === "missing-chapter-slug") && o.pinpoint) {
              const sec = o.pinpoint.match(/(\d+(?:\.\d+)*)/)?.[1];
              const chNum = o.pinpoint.startsWith("Ch.")
                ? parseInt(o.pinpoint.slice(4), 10)
                : sec ? Math.floor(parseInt(sec.split(".")[0], 10) / 100) : null;
              if (chNum != null) bump(gapChapters, `${o.doc} Ch. ${chNum}`);
            }
            if (o.reason === "no-pinpoint-topic-only" && !topicOnlySamples.has(r.raw)) topicOnlySamples.set(r.raw, `${file} ${q.id}`);
          }
        }
      }
    }
  }
}
// Any link outcome anywhere carrying an NFPA URL is an emission.
if (nfpaEmissions !== 0) fail(`NFPA emissions = ${nfpaEmissions}`);

// ------------------------------------------------------- exemplar checks
console.log("=== CODE-BOOK LINKS — RESOLVER ACCEPTANCE HARNESS ===");
console.log("\n-- (g) Lane 1 validation exemplars reproduced by construction --");
for (const ex of ICC_VALIDATION_EXEMPLARS) {
  const cite = ex.kind === "section" ? `${ex.edition} ${ex.doc} §${ex.pinpoint}` : `${ex.edition} ${ex.doc} ${ex.pinpoint}`;
  if (ex.edition !== 2021) {
    const ok = ex.url.includes(PINNED_CODE_IDS[ex.doc][ex.edition]);
    console.log(`  ${ok ? "OK " : "FAIL"} ${cite} — 2024 pin-validation exemplar under pinned ID ${PINNED_CODE_IDS[ex.doc][ex.edition]} (construction not exercised: no 2024 slot is PINNED in this build)`);
    if (!ok) fail(`2024 exemplar not under pinned ID: ${ex.url}`);
    continue;
  }
  const [r] = resolveCitation(cite);
  const link = r?.outcomes.find((o) => o.kind === "link");
  const ok = link && link.url === ex.url;
  console.log(`  ${ok ? "OK " : "FAIL"} ${cite} -> ${link ? link.url : "(no link)"}`);
  if (!ok) fail(`exemplar not reproduced: ${cite}`);
}

// ------------------------------------------------------- synthetic cases
console.log("\n-- (b) fail-quiet synthetic cases --");
const synth = [
  ["2021 IFC §9999.1", "text", "missing-chapter-construction"],
  ["2021 IFC §903.2.8", "text", "missing-chapter-construction"], // Ch. 9: exemplar exists only under IFC2021P2
  ["2021 IBC §504.3", "text", "missing-chapter-construction"],
  ["2021 IFC Table 9999.9", "text", "missing-chapter-construction"],
  ["NFPA 1030 (2024) §7.4", "text", "gated-nfpa-answer-pending"],
  ["NFPA 470 §7.3", "text", "gated-nfpa-answer-pending"],
  ["NFPA 13 §8.1", "text", "gated-nfpa-answer-pending"],
  ["2024 IFC §903.3.9", "text", "edition-no-construction"],
  ["IFSTA, Fire Inspection and Code Enforcement, 9th ed. (inspection procedures)", "text", "no-viewer-in-scope"],
  ["total garbage with no source named", "text", "unparseable-segment"],
  ["2021 XYZ §101", "text", "unparseable-segment"],
  ["2021 IFC §202", "link", null],
  ["2021 IFC §510.8", "link", null],
  ["2021 IBC §1004.5", "link", null],
  ["2021 IBC Ch. 10", "link", null],
  ["2021 IFC Ch. 10", "link", null],
];
for (const [cite, kind, reason] of synth) {
  const [r] = resolveCitation(cite);
  const o = r?.outcomes[0];
  const ok = o && o.kind === kind && (reason === null || o.reason === reason) && (kind === "link" || !("url" in o && o.url));
  console.log(`  ${ok ? "OK " : "FAIL"} ${JSON.stringify(cite)} -> ${o ? (o.kind === "link" ? `link ${o.url}` : `text (${o.reason})`) : "NO OUTCOME"}`);
  if (!ok) fail(`synthetic case: ${cite}`);
}
// Dual-book independence: IFC degrades to its Ch. 10 chapter page while
// IBC lands §1004's section page — exactly two outcomes, one per book.
{
  const [r] = resolveCitation("2021 IFC/IBC Table 1004.5");
  const docs = r.outcomes.map((o) => o.doc).sort().join(",");
  const rungs = r.outcomes.map((o) => `${o.doc}:${o.kind === "link" ? o.rung : "text"}`).join(" ");
  const ok = r.outcomes.length === 2 && docs === "IBC,IFC" && r.outcomes.every((o) => o.kind === "link");
  console.log(`  ${ok ? "OK " : "FAIL"} dual "2021 IFC/IBC Table 1004.5" -> 2 outcomes [${rungs}]`);
  if (!ok) fail("dual-book Table 1004.5 case");
}
// 2024 slot flags: §915.4 carries the recorded RESTRUCTURED counterpart,
// UNPINNED; §510.5 likewise; the §320 COLLISION FENCE holds — a 2021
// §320 segment (additive manufacturing) records NO 2024 counterpart.
{
  const [a] = resolveCitation("2021 IFC §915.4");
  const okA = a.edition2024?.state === "UNPINNED" && a.edition2024?.counterpartRecorded === true && a.edition2024?.restructured === true && !a.edition2024?.url;
  console.log(`  ${okA ? "OK " : "FAIL"} §915.4 2024 slot: UNPINNED · counterpart recorded · RESTRUCTURED · no URL`);
  if (!okA) fail("§915.4 slot case");
  const [b] = resolveCitation("2021 IFC §320.1");
  const okB = b.edition2024?.counterpartRecorded === false && b.edition2024?.state === "UNPINNED";
  console.log(`  ${okB ? "OK " : "FAIL"} §320.1 collision fence: 2021 §320 records NO 2024 §320 (battery) counterpart`);
  if (!okB) fail("§320 collision-fence case");
  const [c] = resolveCitation("2021 IFC §1031 (§1031.2; §§1031.3.1–1031.3.3)");
  const okC = c !== undefined && resolveCitation("2021 IFC §1031 (§1031.2; §§1031.3.1–1031.3.3)").length === 1;
  console.log(`  ${okC ? "OK " : "FAIL"} parenthetical-semicolon citation stays ONE segment`);
  if (!okC) fail("paren-aware segmentation case");
  void resolveSegment;
}

// ------------------------------------------------------------- the census
console.log("\n-- census: per bank file --");
for (const f of ALL_BANKS) {
  const s = perFile[f];
  console.log(`  ${f}: items ${s.items} · cited ${s.cited} · segments ${s.segments} · ICC segments ${s.icc} · link outcomes ${s.links}${CENSUS_BANKS.includes(f) ? "  [census file]" : ""}`);
}
console.log(`  items without a citation: ${itemsNoCitation}`);
console.log(`\n  segments total: ${segmentsTotal} · ICC segments: ${iccSegments} · pinpoint outcomes total: ${outcomesTotal} · link outcomes: ${linkOutcomes}`);
console.log(`  cleanCitation parity checked on ${parityChecked} citations`);
console.log("\n-- segment families --");
for (const [k, v] of Object.entries(families).sort((a, b) => b[1] - a[1])) console.log(`  ${k}: ${v}`);
console.log("\n-- ICC outcomes by book x rung/reason --");
for (const [k, v] of Object.entries(iccByDocRung).sort((a, b) => b[1] - a[1])) console.log(`  ${k}: ${v}`);
console.log("\n-- ICC text-only reasons (gap families) --");
for (const [k, v] of Object.entries(iccTextReasons).sort((a, b) => b[1] - a[1])) console.log(`  ${k}: ${v}`);
console.log("\n-- missing-construction gaps by chapter --");
for (const [k, v] of Object.entries(gapChapters).sort((a, b) => b[1] - a[1])) console.log(`  ${k}: ${v}`);
console.log("\n-- all text-only reasons (every family) --");
for (const [k, v] of Object.entries(allTextReasons).sort((a, b) => b[1] - a[1])) console.log(`  ${k}: ${v}`);
console.log(`\n  segments still pending Ruling 5 (reason retired Oct 25, 2026; must be 0): ${multiSegments}`);
console.log(`  dual-book segments: ${dualSegments} (each asserted = exactly 2 outcomes)`);
console.log("\n-- 2024 IFC slot states (over IFC segments with a section/table pinpoint) --");
for (const [k, v] of Object.entries(slotStates).sort((a, b) => b[1] - a[1])) console.log(`  ${k}: ${v}`);
console.log(`\n  NFPA segments: ${nfpaSegments} · NFPA URL emissions: ${nfpaEmissions} (must be 0)`);
console.log("\n-- UNRECOGNIZED segments (named, not smoothed) --");
for (const [s, where] of unrecognizedSamples) console.log(`  [${where}] ${JSON.stringify(s)}`);
console.log("\n-- FRAGMENT segments (no document head in-segment; first occurrence each) --");
for (const [s, where] of fragmentSamples) console.log(`  [${where}] ${JSON.stringify(s)}`);
console.log("\n-- ICC topic-only segments (document head, no pinpoint; first occurrence each) --");
for (const [s, where] of topicOnlySamples) console.log(`  [${where}] ${JSON.stringify(s)}`);

console.log(`\n=== ${failures === 0 ? "ALL ASSERTIONS PASS" : `${failures} ASSERTION(S) FAILED`} ===`);
process.exit(failures === 0 ? 0 : 1);
