#!/usr/bin/env node
/**
 * Remediation D-1 exercise (Error Hunt Lane 3 F-A1 + Lane 4 F-3/F-1,
 * Oct 22, 2026) — the baked app's silent-save-loss cure, exercised on
 * the REAL files/app sources (no server; node:vm, the run-tests.mjs
 * pattern):
 *
 *   A. FUNCTIONAL — app.js PDStore (the baked app's system of record):
 *      shape-corrupt stored values are normalized at load and can no
 *      longer crash recordRun/bestPct; a refused (quota) write makes
 *      save() return false AND fires the pdNoteSaveFailure signal
 *      (window.PDSAVEFAILED + console warning); unknown fields ride
 *      along untouched.
 *   B. FUNCTIONAL — the QOTD streak generated-file leg: qotd-pool.js
 *      swallows its own write failure, so app.js wraps pdStreakTouch
 *      with a read-back verification. With a storage whose setItem
 *      throws, the wrapper must fire the signal; with healthy storage
 *      it must stay silent.
 *   C. CENSUS — every standalone engine carries the SAME signal copy
 *      (the three load-bearing literals, verbatim) and wires it into
 *      its data-bearing writer: tg-casebook lsSet (+ the 2000-char
 *      filing cap), dailyboard lsSet, lab lsSet, and the two engines
 *      cured at the GENERATOR level in this pass — walkpath (verdict
 *      save; the one-bit orientation flag is the named exception,
 *      documented in the generator and the build record) and watchme
 *      (save()). Inline HTML writers (demo/library/profile) call the
 *      shared window signal with a boolean return.
 *
 * Honestly bounded (the estate's standing limit): no headless browser
 * exists on this VM, so the IIFE engines' writers — reachable only
 * through DOM interaction — are proven by census + the byte-identity
 * of their signal copy with the functionally-proven app.js copy, not
 * by simulated clicks.
 *
 * Usage: node scripts/remediation-baked-storage.mjs (exit 1 on failure)
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = path.resolve(WEBAPP, "..", "files", "app");
const read = (name) => fs.readFileSync(path.join(APP, name), "utf8");

let passed = 0;
let failed = 0;
const failures = [];
function check(cond, label, detail = "") {
  if (cond) {
    passed += 1;
    console.log(`  ✓ ${label}`);
  } else {
    failed += 1;
    failures.push(label);
    console.log(`  ✗ FAIL: ${label}${detail ? ` — ${detail}` : ""}`);
  }
}
function section(name, fn) {
  console.log(`\n== ${name}`);
  try {
    fn();
  } catch (e) {
    failed += 1;
    failures.push(`${name} threw`);
    console.log(`  ✗ SECTION THREW: ${e instanceof Error ? e.stack ?? e.message : e}`);
  }
}

/** A storage stub: Map-backed, or quota-refusing when `refuse` is set. */
function storageStub(refuse = false) {
  const mem = new Map();
  return {
    mem,
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => {
      if (refuse) throw new Error("QuotaExceededError");
      mem.set(k, String(v));
    },
    removeItem: (k) => mem.delete(k),
  };
}

function loadApp(storage, { withQotd = false } = {}) {
  const warnings = [];
  const sandbox = {
    console: { warn: (...a) => warnings.push(a.map(String).join(" ")), log: () => {}, error: () => {} },
    localStorage: storage,
    navigator: {},
    // The estate harness's minimal document: no body, so the signal's
    // banner leg guardedly no-ops while the flag + warning (the parts
    // under test) still fire.
    document: { querySelectorAll: () => [], getElementById: () => null },
    addEventListener: () => {},
    removeEventListener: () => {},
    crypto: globalThis.crypto, TextEncoder, TextDecoder, atob, btoa,
    setTimeout, clearTimeout,
  };
  sandbox.window = sandbox; // window IS the global in these engines
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  if (withQotd) vm.runInContext(read("qotd-pool.js"), sandbox, { filename: "qotd-pool.js" });
  vm.runInContext(read("app.js"), sandbox, { filename: "app.js" });
  const api = vm.runInContext("({ PDStore, pdNoteSaveFailure })", sandbox);
  return { sandbox, api, warnings };
}

section("A — PDStore shape corruption: load() normalizes, nothing crashes", () => {
  const KEY = "prevention-desk-progress-v1";
  const cases = [
    ["runs is a string", JSON.stringify({ runs: "nope", cardsSeen: 3, lastStudy: null })],
    ["runs is an object", JSON.stringify({ runs: { a: 1 }, cardsSeen: 3, lastStudy: null })],
    ["cardsSeen wrong type", JSON.stringify({ runs: [], cardsSeen: "x", lastStudy: null })],
    ["top-level array", JSON.stringify([1, 2, 3])],
    ["not JSON at all", "garbage{{{"],
    ["missing key entirely", null],
  ];
  for (const [label, raw] of cases) {
    const storage = storageStub();
    if (raw !== null) storage.mem.set(KEY, raw);
    const { api } = loadApp(storage);
    const s = api.PDStore.load();
    check(Array.isArray(s.runs) && typeof s.cardsSeen === "number",
      `${label}: load returns runs[] + numeric cardsSeen`, JSON.stringify(s));
    let threw = false;
    try {
      api.PDStore.recordRun("quiz", { right: 1, total: 2, pct: 50, weak: null, domains: {}, misses: [] });
      api.PDStore.bestPct();
    } catch { threw = true; }
    check(!threw, `${label}: recordRun + bestPct complete without throwing`);
  }
  // Unknown fields ride along (the parsed object is kept, not rebuilt).
  const storage = storageStub();
  storage.mem.set(KEY, JSON.stringify({ runs: [], cardsSeen: 0, lastStudy: null, futureField: { x: 1 } }));
  const { api } = loadApp(storage);
  check(api.PDStore.load().futureField?.x === 1, "unknown fields are preserved, not stripped");
});

section("A2 — PDStore quota refusal: save() is false AND the signal fires", () => {
  const storage = storageStub(true);
  const { sandbox, api, warnings } = loadApp(storage);
  const ok = api.PDStore.save({ runs: [], cardsSeen: 0, lastStudy: null });
  check(ok === false, "save() returns false on a refused write");
  check(sandbox.PDSAVEFAILED === true, "window.PDSAVEFAILED is set");
  check(warnings.some((w) => w.includes("refused to save your progress") && w.includes("NOT stored")),
    "console warning names the loss plainly", warnings.join(" | "));
});

section("B — QOTD streak wrapper: read-back verification over the generated writer", () => {
  const healthy = storageStub();
  const h = loadApp(healthy, { withQotd: true });
  const st = h.sandbox.pdStreakTouch();
  check(st && typeof st.streak === "number", "healthy storage: touch returns the streak state");
  check(h.sandbox.PDSAVEFAILED !== true, "healthy storage: NO save-failure signal");
  check(healthy.mem.has("pd_qotd_streak_v1"), "healthy storage: the streak actually landed");

  const refusing = storageStub(true);
  const r = loadApp(refusing, { withQotd: true });
  r.sandbox.pdStreakTouch();
  check(r.sandbox.PDSAVEFAILED === true,
    "refused write: read-back disagrees → the signal fires (the generated writer itself stays silent)");
});

const SIGNAL_LITERALS = [
  'console.warn("[desk] this device refused to save " + what + " — the change is NOT stored.")',
  "window.PDSAVEFAILED = true",
  '"This device refused to save " + what + ". It is NOT stored — leaving this page loses it. Storage may be full, or blocked in private mode."',
];
section("C — census: same signal copy + writer wiring in every engine", () => {
  const engines = [
    ["tg-casebook.js", 'pdNoteSaveFailure("your Casebook")'],
    ["dailyboard.js", 'pdNoteSaveFailure("your Daily Board progress")'],
    ["lab.js", 'pdNoteSaveFailure("your Lab progress")'],
    ["walkpath.js", 'pdNoteSaveFailure("your Walk the Path result")'],
    ["watchme.js", 'pdNoteSaveFailure("your Watch Me First progress")'],
  ];
  for (const [file, call] of engines) {
    const src = read(file);
    check(SIGNAL_LITERALS.every((lit) => src.includes(lit)),
      `${file}: carries the canonical signal copy verbatim`);
    check(src.includes(call), `${file}: its writer calls the signal (${call})`);
    check(/catch \(e\) \{ pdNoteSaveFailure\(/.test(src) || /catch \(e\) \{ pdNoteSaveFailure/.test(src),
      `${file}: the call sits in the writer's catch, not dead code`);
  }
  const tg = read("tg-casebook.js");
  check(/var TEXT_MAX = 2000;/.test(tg) && /length > TEXT_MAX/.test(tg),
    "tg-casebook: the 2000-char filing cap exists and is enforced on save");
  const wp = read("walkpath.js");
  check(wp.includes("Named exception (Remediation Build Record, Oct 22, 2026)"),
    "walkpath: the orientation-flag exception is named in the generated source, not silent");
  const app = read("app.js");
  for (const what of ["your progress", "your miss deck", "your saved report", "your QOTD streak"]) {
    check(app.includes(`pdNoteSaveFailure("${what}")`), `app.js: signals "${what}"`);
  }
  const inline = [
    ["demo.html", "fcSavePiles", "your flashcard piles"],
    ["demo.html", "dgSaveRun", "your diagnostic progress"],
    ["library.html", "save(f)", "your favorites"],
    ["profile.html", "dSave", "your member dates"],
  ];
  for (const [file, fn, what] of inline) {
    const src = read(file);
    check(src.includes(`window.pdNoteSaveFailure("${what}")`),
      `${file}: ${fn} signals "${what}" on refusal`);
  }
});

console.log(`\n== RESULT: ${passed} passed, ${failed} failed`);
if (failures.length) {
  console.log("Failures:");
  for (const f of failures) console.log(`  - ${f}`);
}
process.exit(failed ? 1 : 0);
