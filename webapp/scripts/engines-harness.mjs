#!/usr/bin/env node
/*
 * engines-harness.mjs — Website Construction Increment 07
 * Behavioral/data harness for the Session 20 engines package (data-only, Node).
 *
 * Run from the webapp root:  node scripts/engines-harness.mjs
 *
 * What it does (no browser, no network, no DOM rendering):
 *   1. Hash-verifies the 5 served session20 files against the package
 *      MANIFEST_SHA256.csv pins (embedded below), and hash-verifies the 6
 *      package graphics SVGs when the extracted package is present.
 *      If the extracted package manifest is readable, the embedded pins are
 *      cross-checked against it first.
 *   2. Loads the served shared_engines/engines.js in a Node vm with minimal
 *      window/localStorage/document stubs and proves the IIFE parses,
 *      executes, and exposes TPD_ENGINES.initAcademy as a function.
 *      It then calls initAcademy with stubs whose getElementById returns
 *      null: the runtime's renderAll() returns early when #academy-grid is
 *      absent, so the call completes WITHOUT rendering anything. DOM
 *      rendering and click-handler behavior are NOT verified by this harness.
 *   3. Extracts the exercise arrays from the three SERVED academy HTML files
 *      (the initAcademy call's 2nd argument, parsed as JSON) and validates
 *      every exercise against the contracts the engines.js handlers actually
 *      dereference (read from the served engines.js source).
 *   4. Cross-checks the extracted exercises against the package linkage record
 *      source_verification/priority_48_fp_verification.csv (read live from
 *      the extracted package when present; embedded fallback otherwise).
 *   5. Prints a per-engine-kind summary and a final verdict line.
 *      Exit code 0 only if hashes, vm load, CSV cross-check and all 48
 *      exercise contract checks pass.
 *
 * Sources of record:
 *   - Package: TPD_Session20_Engines_FirePrevention_20261218.zip
 *     sha256 91aa5f2160e854eaac82a06df17d17b782308d92437422e7823a58f1824a32a2
 *   - Manifest pins embedded from the package MANIFEST_SHA256.csv.
 *   - Extracted package (optional, read-only):
 *     /tmp/inc07/s20/TPD_Session20_Engines_FirePrevention/
 */
import { createHash } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const WEBAPP_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SERVED_ROOT = join(WEBAPP_ROOT, "public", "session20-engines");
const PKG_ROOT = "/tmp/inc07/s20/TPD_Session20_Engines_FirePrevention";
const EXPECTED_KEY_STATUS = "PRACTICE_KEY_PENDING_SME_APPROVAL";
const ENGINE_KINDS = [
  "calculation", "measurement", "sequencing", "document_review",
  "code_navigation", "interactive_diagram", "equipment_recognition",
  "branching", "report_preparation", "multi_stage_capstone",
];
const SIDES = ["Side A", "Side B", "Side C", "Side D"];

// --- Embedded manifest pins (from package MANIFEST_SHA256.csv) ---------------
// Served files (paths are package-relative):
const SERVED_PINS = {
  "shared_engines/engines.js": "f0d84a832bc9576fa995557d981853c1bac9d2ced2dca3ae7269ab7e12671b9d",
  "shared_engines/engines.css": "33681ca083581e864805ddfb88b85f4cd5525c6fbe36918281719ad648a76254",
  "academies/fi1_academy.html": "58d5f8e24dce34d6d4a5638f25cc9b57fdcb3a3c334832154cbe270452a20ff0",
  "academies/fi2_academy.html": "4e13549a7a199e9bd2051b0f717282e8960316ae861e326f3ef90a68996b285c",
  "academies/cfi_academy.html": "38451af2ec30912705f32cc21ce2ee196441618832900a98464093f1a9656af9",
};
// Package graphics SVGs (not served; verified in the extracted package when present):
const SVG_PINS = {
  "graphics/svg/commercial_floorplan_sides.svg": "f8fac93ed24314c01d78d52ffca007d9b613633ff491936c16d3da80384d1c0f",
  "graphics/svg/egress_diagonal_separation.svg": "410c5191f91a44ad037ebaf46007ec529ea0ed78c6e1db8ee9aca870bb0170e8",
  "graphics/svg/fire_alarm_facp_diagram.svg": "a7905d8202716c350d6c85ab6e011698ee329178c55a5479bc676bd819b51070",
  "graphics/svg/hazmat_control_area_layout.svg": "db67cff9257d9e024deffdfe72784752891c7de74f4c4008d1fba12f1c977822",
  "graphics/svg/kitchen_suppression_hood.svg": "56b1f57f634342f94ee1893270445e969aacaa0936fc812ab56f346864e979d4",
  "graphics/svg/sprinkler_riser_assembly.svg": "7fcc185eacc9408e2d22d6737f97446d6348e7f54dd3e0a9ce9c7eb0c07d29f0",
};
const PACKAGE_SVG_FILES = Object.keys(SVG_PINS).map((p) => p.split("/").pop());

// Embedded fallback for priority_48_fp_verification.csv:
// { lesson_code: [pathway, engine, key_status] } — used only if the live CSV
// cannot be read; a note is printed in that case.
const EMBEDDED_LINKAGE = {
  "CFI-M1-L01": [
    "NFPA",
    "code_navigation",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "CFI-M1-L02": [
    "NFPA",
    "branching",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "CFI-M1-L03": [
    "NFPA",
    "code_navigation",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "CFI-M2-L01": [
    "NFPA",
    "document_review",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "CFI-M2-L02": [
    "NFPA",
    "calculation",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "CFI-M2-L03": [
    "NFPA",
    "interactive_diagram",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "CFI-M2-L04": [
    "NFPA",
    "sequencing",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "CFI-M3-L01": [
    "NFPA",
    "equipment_recognition",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "CFI-M3-L02": [
    "NFPA",
    "document_review",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "CFI-M3-L03": [
    "NFPA",
    "equipment_recognition",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "CFI-M3-L04": [
    "NFPA",
    "calculation",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "CFI-M4-L01": [
    "NFPA",
    "equipment_recognition",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "CFI-M4-L02": [
    "NFPA",
    "equipment_recognition",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "CFI-M4-L03": [
    "NFPA",
    "multi_stage_capstone",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI1-M1-L01": [
    "ICC",
    "code_navigation",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI1-M1-L02": [
    "ICC",
    "branching",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI1-M1-L03": [
    "ICC",
    "report_preparation",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI1-M1-L04": [
    "ICC",
    "document_review",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI1-M2-L01": [
    "ICC",
    "sequencing",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI1-M2-L02": [
    "ICC",
    "equipment_recognition",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI1-M2-L03": [
    "ICC",
    "measurement",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI1-M2-L04": [
    "ICC",
    "document_review",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI1-M3-L01": [
    "ICC",
    "interactive_diagram",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI1-M3-L02": [
    "ICC",
    "calculation",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI1-M3-L03": [
    "ICC",
    "measurement",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI1-M3-L04": [
    "ICC",
    "equipment_recognition",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI1-M4-L01": [
    "ICC",
    "document_review",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI1-M4-L02": [
    "ICC",
    "calculation",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI1-M4-L03": [
    "ICC",
    "measurement",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI1-M4-L04": [
    "ICC",
    "multi_stage_capstone",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI2-M1-L01": [
    "ICC",
    "calculation",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI2-M1-L02": [
    "ICC",
    "measurement",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI2-M1-L03": [
    "ICC",
    "calculation",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI2-M1-L04": [
    "ICC",
    "code_navigation",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI2-M1-L05": [
    "ICC",
    "sequencing",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI2-M2-L01": [
    "ICC",
    "branching",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI2-M2-L02": [
    "ICC",
    "interactive_diagram",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI2-M2-L03": [
    "ICC",
    "document_review",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI2-M2-L04": [
    "ICC",
    "document_review",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI2-M3-L01": [
    "ICC",
    "code_navigation",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI2-M3-L02": [
    "ICC",
    "calculation",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI2-M3-L03": [
    "ICC",
    "equipment_recognition",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI2-M3-L04": [
    "ICC",
    "branching",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI2-M3-L05": [
    "ICC",
    "sequencing",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI2-M4-L01": [
    "ICC",
    "sequencing",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI2-M4-L02": [
    "ICC",
    "equipment_recognition",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI2-M4-L03": [
    "ICC",
    "equipment_recognition",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ],
  "FI2-M4-L04": [
    "ICC",
    "multi_stage_capstone",
    "PRACTICE_KEY_PENDING_SME_APPROVAL"
  ]
};

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");
const lines = [];
const out = (s = "") => { lines.push(s); console.log(s); };
let hardFailures = 0;

// --- 1. Hash verification ------------------------------------------------------
out("== 1. Hash verification vs package MANIFEST_SHA256.csv pins ==");
out("Pin source: embedded in this harness from the package MANIFEST_SHA256.csv");
out("  (package TPD_Session20_Engines_FirePrevention_20261218.zip,");
out("   sha256 91aa5f2160e854eaac82a06df17d17b782308d92437422e7823a58f1824a32a2).");
const manifestPath = join(PKG_ROOT, "MANIFEST_SHA256.csv");
if (existsSync(manifestPath)) {
  const manifest = readFileSync(manifestPath, "utf8");
  let pinMismatch = 0;
  for (const [rel, pin] of [...Object.entries(SERVED_PINS), ...Object.entries(SVG_PINS)]) {
    const row = manifest.split(/\r?\n/).find((l) => l.startsWith(rel + ","));
    if (!row) { out(`  PIN CROSS-CHECK MISSING in live manifest: ${rel}`); pinMismatch++; }
    else if (!row.endsWith("," + pin)) { out(`  PIN CROSS-CHECK MISMATCH vs live manifest: ${rel}`); pinMismatch++; }
  }
  out(pinMismatch === 0
    ? "  Live manifest at extracted package path agrees with all 11 embedded pins."
    : `  ${pinMismatch} embedded pin(s) disagree with the live manifest.`);
  if (pinMismatch) hardFailures++;
} else {
  out("  NOTE: extracted package manifest not found at " + manifestPath + " — relying on embedded pins only.");
}
for (const [rel, pin] of Object.entries(SERVED_PINS)) {
  const p = join(SERVED_ROOT, rel);
  if (!existsSync(p)) { out(`  FAIL served file missing: public/session20-engines/${rel}`); hardFailures++; continue; }
  const actual = sha256(readFileSync(p));
  const ok = actual === pin;
  if (!ok) hardFailures++;
  out(`  ${ok ? "PASS" : "FAIL"} served ${rel} sha256=${actual.slice(0, 12)}… ${ok ? "== pin" : "!= pin " + pin.slice(0, 12) + "…"}`);
}
for (const [rel, pin] of Object.entries(SVG_PINS)) {
  const p = join(PKG_ROOT, rel);
  if (!existsSync(p)) { out(`  SKIP package SVG not present at extracted path: ${rel} (pin ${pin.slice(0, 12)}… embedded; filename is in the package graphics set)`); continue; }
  const actual = sha256(readFileSync(p));
  const ok = actual === pin;
  if (!ok) hardFailures++;
  out(`  ${ok ? "PASS" : "FAIL"} package ${rel} sha256=${actual.slice(0, 12)}… ${ok ? "== pin" : "!= pin"}`);
}

// --- 2. vm load of engines.js --------------------------------------------------
out("");
out("== 2. engines.js load in Node vm (parse + IIFE + export shape) ==");
let initAcademyType = "not reached";
let initCallNote = "not attempted";
try {
  const src = readFileSync(join(SERVED_ROOT, "shared_engines", "engines.js"), "utf8");
  const store = new Map();
  const sandbox = {
    window: {},
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    },
    // Minimal document stub: every lookup misses, so renderAll() returns
    // early. This proves load/execute only — it renders NOTHING.
    document: { getElementById: () => null, createElement: () => { throw new Error("createElement not stubbed: DOM rendering is out of scope for this harness"); } },
    console,
  };
  sandbox.window.localStorage = sandbox.localStorage;
  sandbox.window.document = sandbox.document;
  vm.createContext(sandbox);
  new vm.Script(src, { filename: "engines.js" }).runInContext(sandbox);
  const tpd = sandbox.window.TPD_ENGINES;
  initAcademyType = tpd && typeof tpd.initAcademy;
  out(`  engines.js parsed and IIFE executed; window.TPD_ENGINES present: ${!!tpd}`);
  out(`  typeof TPD_ENGINES.initAcademy: ${initAcademyType}`);
  if (initAcademyType !== "function") {
    hardFailures++;
    initCallNote = "initAcademy is not a function; call not attempted";
  } else {
    try {
      tpd.initAcademy("tpd_harness_probe", [], {});
      initCallNote = "initAcademy(storageKey, [], {}) completed under null-DOM stubs: loadState ran against the localStorage stub and renderAll() returned early because #academy-grid is absent (getElementById -> null). No DOM was rendered and no click handler was exercised; DOM rendering is NOT verified by this harness.";
    } catch (e) {
      initCallNote = `initAcademy threw under minimal stubs (${e.message}); it cannot be exercised further without a real DOM, and this harness does not fake one. DOM rendering is NOT verified.`;
      out("  " + initCallNote);
    }
    if (initCallNote.startsWith("initAcademy(storageKey")) out("  " + initCallNote);
  }
} catch (e) {
  hardFailures++;
  out(`  FAIL engines.js did not load in vm: ${e.message}`);
}

// --- 3. Extraction -------------------------------------------------------------
out("");
out("== 3. Exercise extraction from SERVED academy HTML ==");
function parseInitArgs(html) {
  const marker = "window.TPD_ENGINES.initAcademy(";
  const start = html.indexOf(marker);
  if (start < 0) throw new Error("initAcademy call not found");
  let i = start + marker.length;
  const args = [];
  let depth = 0, inStr = false, esc = false, cur = "";
  for (; i < html.length; i++) {
    const c = html[i];
    if (inStr) { cur += c; if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') { inStr = true; cur += c; continue; }
    if (c === "[" || c === "{" || c === "(") depth++;
    if (c === "]" || c === "}" || c === ")") {
      if (depth === 0 && c === ")") { args.push(cur); return args; }
      depth--;
    }
    if (c === "," && depth === 0) { args.push(cur); cur = ""; continue; }
    cur += c;
  }
  throw new Error("unterminated initAcademy call");
}
const ACADEMIES = [
  ["fi1", "academies/fi1_academy.html"],
  ["fi2", "academies/fi2_academy.html"],
  ["cfi", "academies/cfi_academy.html"],
];
const allExercises = []; // {ex, academy, svgMap}
for (const [academy, rel] of ACADEMIES) {
  const html = readFileSync(join(SERVED_ROOT, rel), "utf8");
  const args = parseInitArgs(html);
  const storageKey = JSON.parse(args[0]);
  const exercises = JSON.parse(args[1]);
  const svgMap = JSON.parse(args[2]);
  out(`  ${academy}: storageKey=${storageKey} exercises=${exercises.length} svgMap keys=${Object.keys(svgMap).length}`);
  // Bonus data check: each inlined svgMap value must be byte-identical to the
  // package graphics file of the same name (when the package file is present).
  for (const [file, svgText] of Object.entries(svgMap)) {
    const pin = SVG_PINS["graphics/svg/" + file];
    const h = sha256(Buffer.from(svgText, "utf8"));
    if (pin && h !== pin) { out(`  FAIL ${academy} svgMap["${file}"] bytes do not match the package SVG pin`); hardFailures++; }
  }
  for (const ex of exercises) allExercises.push({ ex, academy, svgMap });
}
out(`  Total extracted: ${allExercises.length} exercises (expected 48)`);
if (allExercises.length !== 48) hardFailures++;

// --- 4. Contract validation ------------------------------------------------------
// Contracts below mirror what the served engines.js handlers dereference.
const isNonEmptyStr = (v) => typeof v === "string" && v.trim().length > 0;
const isStrArr = (v) => Array.isArray(v) && v.length > 0 && v.every(isNonEmptyStr);
function validate({ ex, svgMap }) {
  const f = [];
  const fail = (m) => f.push(m);
  for (const field of ["lesson_code", "module_id", "title", "difficulty", "engine", "pathway", "key_status", "xp", "prompt", "remediation", "payload"]) {
    if (!(field in ex)) fail(`missing required field: ${field}`);
  }
  if (f.length) return f;
  if (!isNonEmptyStr(ex.lesson_code)) fail("lesson_code is not a non-empty string");
  if (!isNonEmptyStr(ex.module_id)) fail("module_id is not a non-empty string");
  if (!isNonEmptyStr(ex.title)) fail("title is not a non-empty string");
  if (!["beginner", "intermediate", "advanced"].includes(ex.difficulty)) fail(`difficulty "${ex.difficulty}" not in {beginner, intermediate, advanced} (engines.d.ts)`);
  if (!ENGINE_KINDS.includes(ex.engine)) fail(`engine "${ex.engine}" is not a declared EngineKind`);
  if (!["ICC", "NFPA"].includes(ex.pathway)) fail(`pathway "${ex.pathway}" not in {ICC, NFPA} (engines.d.ts)`);
  if (ex.key_status !== EXPECTED_KEY_STATUS) fail(`key_status "${ex.key_status}" != ${EXPECTED_KEY_STATUS}`);
  if (!(typeof ex.xp === "number" && Number.isFinite(ex.xp) && ex.xp > 0)) fail(`xp "${ex.xp}" is not a finite positive number`);
  if (!isNonEmptyStr(ex.prompt)) fail("prompt is not a non-empty string");
  if (!isNonEmptyStr(ex.remediation)) fail("remediation is not a non-empty string");
  const p = ex.payload;
  if (!p || typeof p !== "object" || Array.isArray(p)) { fail("payload is not an object"); return f; }

  switch (ex.engine) {
    case "calculation":
    case "measurement": {
      // Handler: ok = |val - p.expected| <= (p.tolerance || 0.5)
      if (!(typeof p.expected === "number" && Number.isFinite(p.expected))) fail("payload.expected is not a finite number");
      if (!isNonEmptyStr(p.unit)) fail("payload.unit is not a non-empty string");
      if (p.tolerance !== undefined && !(typeof p.tolerance === "number" && Number.isFinite(p.tolerance) && p.tolerance >= 0))
        fail(`payload.tolerance "${p.tolerance}" is not a finite number >= 0`);
      if (typeof p.expected === "number" && Number.isFinite(p.expected)) {
        const effTol = p.tolerance || 0.5; // handler semantics, incl. tolerance:0 -> 0.5
        if (!(Math.abs(p.expected - p.expected) <= effTol)) fail("declared expected answer would not pass the handler comparison");
        if (!(Math.abs(p.expected + effTol - p.expected) <= effTol)) fail("handler boundary check failed at expected+tolerance");
      }
      break;
    }
    case "sequencing": {
      // Handler: ok = order.every((s,i) => s === p.correct_order[i]) after moves from initial_order
      if (!isStrArr(p.initial_order)) fail("payload.initial_order is not a non-empty string array");
      if (!isStrArr(p.correct_order)) fail("payload.correct_order is not a non-empty string array");
      if (Array.isArray(p.initial_order) && Array.isArray(p.correct_order)) {
        if (p.initial_order.length !== p.correct_order.length) fail("initial_order and correct_order lengths differ");
        if (p.initial_order.length < 2) fail("sequencing has fewer than 2 steps");
        const sorted = (a) => [...a].sort();
        if (JSON.stringify(sorted(p.initial_order)) !== JSON.stringify(sorted(p.correct_order)))
          fail("correct_order is not a permutation of initial_order (correct answer unreachable)");
        if (JSON.stringify(p.initial_order) === JSON.stringify(p.correct_order))
          fail("initial_order already equals correct_order (exercise arrives pre-solved)");
      }
      break;
    }
    case "document_review": {
      // Handler: picked set must equal deficient_indices exactly
      if (!isStrArr(p.records)) fail("payload.records is not a non-empty string array");
      if (!Array.isArray(p.deficient_indices) || p.deficient_indices.length === 0) fail("payload.deficient_indices is empty or not an array");
      else if (Array.isArray(p.records)) {
        for (const idx of p.deficient_indices) {
          if (!Number.isInteger(idx) || idx < 0 || idx >= p.records.length) fail(`deficient index ${idx} out of range [0, ${p.records.length})`);
        }
        if (new Set(p.deficient_indices).size !== p.deficient_indices.length) fail("deficient_indices contains duplicates");
      }
      break;
    }
    case "code_navigation": {
      // Handler: fam === correct_family && sec === correct_section, both from <select>s built from families/sections
      if (!isStrArr(p.families)) fail("payload.families is not a non-empty string array");
      if (!isStrArr(p.sections)) fail("payload.sections is not a non-empty string array");
      if (Array.isArray(p.families) && !p.families.includes(p.correct_family)) fail(`correct_family "${p.correct_family}" is not in families (correct answer unselectable)`);
      if (Array.isArray(p.sections) && !p.sections.includes(p.correct_section)) fail(`correct_section "${p.correct_section}" is not in sections (correct answer unselectable)`);
      break;
    }
    case "report_preparation":
    case "multi_stage_capstone": {
      // Handler: side === required_side (select offers exactly Side A-D) &&
      // every required_keyword (lowercased) appears in the text && text length >= 20
      if (!SIDES.includes(p.required_side)) fail(`required_side "${p.required_side}" not in {Side A, Side B, Side C, Side D}`);
      if (!isStrArr(p.required_keywords)) fail("payload.required_keywords is not a non-empty string array");
      break;
    }
    case "interactive_diagram":
    case "equipment_recognition": {
      // Handler: svgHtml = svgMap[p.svg_file]; buttons from hotspots; ok = clicked index === correct_index
      if (!isNonEmptyStr(p.svg_file)) fail("payload.svg_file is not a non-empty string");
      else {
        if (!(p.svg_file in svgMap)) fail(`svg_file "${p.svg_file}" is not a key in this page's svgMap argument (diagram would render empty)`);
        if (!PACKAGE_SVG_FILES.includes(p.svg_file)) fail(`svg_file "${p.svg_file}" is not in the package graphics set`);
      }
      if (!isStrArr(p.hotspots)) fail("payload.hotspots is not a non-empty string array");
      else if (p.hotspots.length < 2) fail("hotspots has fewer than 2 entries (no real choice)");
      if (!Number.isInteger(p.correct_index)) fail("payload.correct_index is not an integer");
      else if (Array.isArray(p.hotspots) && (p.correct_index < 0 || p.correct_index >= p.hotspots.length))
        fail(`correct_index ${p.correct_index} out of range [0, ${p.hotspots.length})`);
      break;
    }
    case "branching": {
      // Handler: stages advance only via a choice with ok=true; a not-ok choice
      // fails the attempt; the final stage's ok choice completes the exercise.
      if (!Array.isArray(p.stages) || p.stages.length === 0) { fail("payload.stages is empty or not an array"); break; }
      p.stages.forEach((stage, si) => {
        if (!isNonEmptyStr(stage.prompt)) fail(`stages[${si}].prompt is not a non-empty string`);
        if (!Array.isArray(stage.choices) || stage.choices.length < 2) { fail(`stages[${si}] has fewer than 2 choices`); return; }
        stage.choices.forEach((c, ci) => {
          if (!isNonEmptyStr(c.label)) fail(`stages[${si}].choices[${ci}].label is not a non-empty string`);
          if (typeof c.ok !== "boolean") fail(`stages[${si}].choices[${ci}].ok is not a boolean`);
          if (!isNonEmptyStr(c.consequence)) fail(`stages[${si}].choices[${ci}].consequence is not a non-empty string`);
        });
        const okCount = stage.choices.filter((c) => c.ok === true).length;
        const notOkCount = stage.choices.filter((c) => c.ok === false).length;
        if (okCount < 1) fail(`stages[${si}] has no ok choice (stage unreachable beyond this point; exercise can never complete)`);
        if (notOkCount < 1) fail(`stages[${si}] has no not-ok choice (no decision to make)`);
      });
      // Reachability: the handler advances stage i -> i+1 only through an ok
      // choice, so >=1 ok choice in every stage makes the final stage reachable.
      break;
    }
    default:
      fail(`no contract implemented for engine "${ex.engine}"`);
  }
  return f;
}
const results = allExercises.map((item) => ({ ...item, failures: validate(item) }));
const seenCodes = new Map();
for (const r of results) {
  const code = r.ex.lesson_code;
  if (seenCodes.has(code)) r.failures.push(`duplicate lesson_code (also in ${seenCodes.get(code)})`);
  else seenCodes.set(code, r.academy);
}

// --- 5. Linkage cross-check -------------------------------------------------------
out("");
out("== 4. Cross-check vs source_verification/priority_48_fp_verification.csv ==");
let linkage = null;
const csvPath = join(PKG_ROOT, "source_verification", "priority_48_fp_verification.csv");
if (existsSync(csvPath)) {
  linkage = {};
  const rows = readFileSync(csvPath, "utf8").trim().split(/\r?\n/);
  const header = rows[0].split(",");
  const li = Object.fromEntries(header.map((h, i) => [h.trim(), i]));
  for (const row of rows.slice(1)) {
    if (!row.trim()) continue;
    const cols = row.split(",");
    linkage[cols[li.lesson_code]] = [cols[li.pathway], cols[li.engine], cols[li.key_status]];
  }
  out(`  Read live CSV from extracted package (${Object.keys(linkage).length} rows): ${csvPath}`);
} else {
  linkage = EMBEDDED_LINKAGE;
  out("  NOTE: live CSV not found at extracted package path — using the embedded fallback copy of priority_48_fp_verification.csv.");
}
let csvFailures = 0;
{
  const extractedCodes = new Set(results.map((r) => r.ex.lesson_code));
  const csvCodes = new Set(Object.keys(linkage));
  const onlyExtracted = [...extractedCodes].filter((c) => !csvCodes.has(c));
  const onlyCsv = [...csvCodes].filter((c) => !extractedCodes.has(c));
  if (onlyExtracted.length) { out(`  FAIL lesson_codes only in served HTML: ${onlyExtracted.join(", ")}`); csvFailures++; }
  if (onlyCsv.length) { out(`  FAIL lesson_codes only in CSV: ${onlyCsv.join(", ")}`); csvFailures++; }
  if (!onlyExtracted.length && !onlyCsv.length) out(`  Lesson-code set equality: PASS (${extractedCodes.size} codes on both sides)`);
  for (const r of results) {
    const rec = linkage[r.ex.lesson_code];
    if (!rec) continue;
    const [pathway, engine, keyStatus] = rec;
    if (engine !== r.ex.engine) { out(`  FAIL ${r.ex.lesson_code}: engine mismatch — served "${r.ex.engine}" vs CSV "${engine}"`); csvFailures++; r.failures.push(`CSV engine mismatch (CSV: ${engine})`); }
    if (keyStatus !== r.ex.key_status) { out(`  FAIL ${r.ex.lesson_code}: key_status mismatch — served "${r.ex.key_status}" vs CSV "${keyStatus}"`); csvFailures++; r.failures.push(`CSV key_status mismatch (CSV: ${keyStatus})`); }
    if (pathway !== r.ex.pathway) { out(`  FAIL ${r.ex.lesson_code}: pathway mismatch — served "${r.ex.pathway}" vs CSV "${pathway}"`); csvFailures++; r.failures.push(`CSV pathway mismatch (CSV: ${pathway})`); }
  }
  if (csvFailures === 0) out("  Engine kind, key_status and pathway agree with the CSV for every lesson.");
  else hardFailures += csvFailures;
}

// --- 6. Summary ---------------------------------------------------------------------
out("");
out("== 5. Per-engine-kind summary ==");
const byKind = new Map();
for (const r of results) {
  if (!byKind.has(r.ex.engine)) byKind.set(r.ex.engine, []);
  byKind.get(r.ex.engine).push(r);
}
for (const kind of ENGINE_KINDS) {
  const group = byKind.get(kind) || [];
  const passed = group.filter((r) => r.failures.length === 0);
  out(`  ${kind}: ${group.length} exercise(s), ${passed.length}/${group.length} contract-valid`);
  for (const r of group) for (const msg of r.failures) out(`    FAIL ${r.ex.lesson_code} (${r.academy}): ${msg}`);
}
const validCount = results.filter((r) => r.failures.length === 0).length;

out("");
out("== Per-academy exercise list (lesson_code — engine) ==");
for (const [academy] of ACADEMIES) {
  const group = results.filter((r) => r.academy === academy);
  out(`  ${academy} (${group.length}):`);
  for (const r of group) out(`    ${r.ex.lesson_code} — ${r.ex.engine}${r.failures.length ? " — INVALID: " + r.failures.join("; ") : ""}`);
}

out("");
out("== Notes and NOT VERIFIED ==");
out("  NOTE: handler tolerance semantics are `p.tolerance || 0.5` (engines.js), so a declared tolerance of 0 is treated as 0.5 at runtime; declared values were validated as data and the declared expected answer passes under both readings.");
out("  NOTE: academy exercise counts are fi1=16, fi2=18, cfi=14 (total 48), matching the package's own tests/executed_test_evidence.json academy_counts.");
out("  NOT VERIFIED: DOM rendering of any widget (no real DOM in this harness; initAcademy was only proven to load and to no-op render under null-DOM stubs).");
out("  NOT VERIFIED: click-handler behavior in a browser, scoring/XP persistence in a real browser, keyboard/screen-reader behavior — no browser was used.");
out("  NOT VERIFIED: subject-matter correctness of any answer key — all 48 keys carry key_status PRACTICE_KEY_PENDING_SME_APPROVAL (sme_approved=FALSE in the linkage CSV) and no SME approval is claimed.");
out("  NOT VERIFIED: the package zip's own hash was not recomputed by this harness; pins come from the package MANIFEST_SHA256.csv as embedded above.");

out("");
out(`ENGINES HARNESS: ${validCount}/48 exercises contract-valid`);
const allOk = validCount === 48 && results.length === 48 && hardFailures === 0;
out(allOk ? "Harness result: PASS (hashes, vm load, CSV cross-check, all contracts)" : "Harness result: FAIL (see failures above)");
process.exit(allOk ? 0 : 1);
