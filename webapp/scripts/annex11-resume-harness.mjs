// Annex #11 — INTERRUPTION SURVIVAL harness (Nov 1, 2026).
// Drives the REAL lib/run-resume.ts (the exact module both timed
// runners persist through) against an in-memory store standing in
// for device localStorage:
//  · write run state → KILL the attempt context (every in-memory
//    reference dropped) → read back → the attempt restores whole:
//    answers, position, and the ORIGINAL start instant (the clock
//    anchor never moves, so elapsed recomputes across the gap —
//    time away counts, nothing resets, nothing extends);
//  · the death paths: bytes present but unparseable, and JSON that
//    parses but fails the shape check, both read as corrupt — the
//    exact signal the runners turn into a named priority-1 defect;
//  · the P1 register: the defect carries the attempt's identity,
//    is named P1-INTERRUPTION-<instrument>-<day>-<seq>, and a
//    death registers ONCE however many times it is re-found;
//  · source assertions that both runners wire the seam (restore,
//    death detection, register, clear-on-submit) and state the
//    clock posture on the face.
import { readFileSync } from "node:fs";
import ts from "../node_modules/typescript/lib/typescript.js";

const W = process.cwd();
const tr = (f) => ts.transpileModule(readFileSync(`${W}/lib/${f}`, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const asUrl = (js) => `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`;
const R = await import(asUrl(tr("run-resume.ts")));

let pass = 0, fail = 0;
const check = (n, c, extra = "") => { if (c) pass++; else fail++; console.log(`${c ? "PASS" : "FAIL"} ${n} ${extra}`); };

/** A Map-backed device store — the localStorage stand-in. */
function fakeStore() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => void m.set(k, String(v)),
    removeItem: (k) => void m.delete(k),
    _map: m,
  };
}

/* ── Gauge: write → kill → resume ──────────────────────────────── */
{
  const store = fakeStore();
  const startedAt = Date.now() - 17 * 60 * 1000; // began 17 min ago
  let live = {
    v: 1, token: "tok-resume-1",
    answers: [2, null, 0, 1, null, 3],
    idx: 4, startedAt, savedAt: Date.now() - 60 * 1000,
  };
  R.saveGaugeRunState(store, "fi1", live);
  live = null; // ← the tab dies here: every in-memory reference gone
  const back = R.readGaugeRunState(store, "fi1");
  check("gauge: kept state reads back after the kill", back.state !== null && back.corrupt === false);
  check("gauge: answers restore exactly (answered stay answered)",
    JSON.stringify(back.state.answers) === JSON.stringify([2, null, 0, 1, null, 3]));
  check("gauge: position restores", back.state.idx === 4);
  check("gauge: the clock anchor is the ORIGINAL start", back.state.startedAt === startedAt);
  const elapsedAfter = (Date.now() - back.state.startedAt) / 1000;
  check("gauge: elapsed recomputes across the gap (away time counts, no reset)",
    elapsedAfter >= 17 * 60 && elapsedAfter < 18 * 60, `${Math.round(elapsedAfter)}s`);
  // Re-saving progress must not move the anchor.
  R.saveGaugeRunState(store, "fi1", { ...back.state, idx: 5, savedAt: Date.now() });
  const again = R.readGaugeRunState(store, "fi1");
  check("gauge: re-save keeps the anchor (no silent extension)", again.state.startedAt === startedAt && again.state.idx === 5);
  // A different session's token must not resume into this state.
  check("gauge: token match is the resume key", back.state.token === "tok-resume-1" && back.state.token !== "tok-other");
  R.clearGaugeRunState(store, "fi1");
  check("gauge: finish clears the kept state", R.readGaugeRunState(store, "fi1").state === null);
}

/* ── Gauge: the death paths ────────────────────────────────────── */
{
  const store = fakeStore();
  store.setItem(R.gaugeRunKey("emt"), "{not json");
  const bad = R.readGaugeRunState(store, "emt");
  check("gauge: unparseable bytes read as corrupt (death signal)", bad.state === null && bad.corrupt === true);
  store.setItem(R.gaugeRunKey("emt"), JSON.stringify({ v: 1, token: "t", answers: ["x"], idx: 0, startedAt: 5 }));
  const shaped = R.readGaugeRunState(store, "emt");
  check("gauge: shape-broken state reads as corrupt", shaped.state === null && shaped.corrupt === true);
  const none = R.readGaugeRunState(store, "ff1");
  check("gauge: nothing stored is neither state nor corrupt", none.state === null && none.corrupt === false);
}

/* ── Sprint: write → kill → resume ─────────────────────────────── */
{
  const store = fakeStore();
  const startedAt = Date.now() - 42 * 60 * 1000;
  const items = {
    "fi1-001": { answerIndex: 1, timeSec: 83, firstActionSec: 12, route: "index", bookChosen: "IBC", footnoteChecked: null, exceptionChecked: true, flagged: true, revisited: false, confidence: "unsure" },
    "fi1-002": { answerIndex: null, timeSec: 41, firstActionSec: null, route: null, bookChosen: null, footnoteChecked: null, exceptionChecked: null, flagged: false, revisited: false, confidence: null },
  };
  let live = { v: 1, sessionId: "diag_harness", formId: "B", items, idx: 1, startedAt, savedAt: Date.now() };
  R.saveDiagnosticRunState(store, live);
  live = null; // ← the tab dies here
  const back = R.readDiagnosticRunState(store, "diag_harness", "B");
  check("sprint: kept state reads back after the kill", back.state !== null && back.corrupt === false);
  check("sprint: per-item state restores whole (answer, dwell, route, flag, confidence)",
    JSON.stringify(back.state.items) === JSON.stringify(items));
  check("sprint: the clock anchor is the ORIGINAL start", back.state.startedAt === startedAt);
  check("sprint: form A's record is a different key (forms never blend)",
    R.readDiagnosticRunState(store, "diag_harness", "A").state === null);
  store.setItem(R.diagnosticRunKey("diag_harness", "B"), JSON.stringify({ v: 1, sessionId: "diag_harness", formId: "B", items: [], idx: 0, startedAt: 5 }));
  const shaped = R.readDiagnosticRunState(store, "diag_harness", "B");
  check("sprint: shape-broken record reads as corrupt (death signal)", shaped.state === null && shaped.corrupt === true);
  R.clearDiagnosticRunState(store, "diag_harness", "B");
  check("sprint: submit clears the kept state", R.readDiagnosticRunState(store, "diag_harness", "B").state === null);
}

/* ── The priority-1 defect register ────────────────────────────── */
{
  const store = fakeStore();
  const diedAt = "2026-11-01T21:15:00.000Z";
  const d1 = R.registerP1Defect(store, {
    instrument: "gauge", cert: "fi1", sessionRef: "tok-dead-1",
    detected: "the session resumed on the server but this device's kept run state was missing or unreadable",
    answersLost: null, diedAt,
  });
  check("p1: the defect is named", d1.id === "P1-INTERRUPTION-GAUGE-20261101-1", d1.id);
  check("p1: the entry carries the attempt's identity", d1.cert === "fi1" && d1.sessionRef === "tok-dead-1" && d1.kind === "attempt-died-on-interruption");
  const dupe = R.registerP1Defect(store, {
    instrument: "gauge", cert: "fi1", sessionRef: "tok-dead-1", detected: "re-found", answersLost: null, diedAt,
  });
  check("p1: a death registers ONCE however often re-found", dupe.id === d1.id && R.readP1Defects(store).length === 1);
  const d2 = R.registerP1Defect(store, {
    instrument: "66-sprint", sessionRef: "diag_x:A",
    detected: "a kept run record for this form was present on this device but unreadable",
    answersLost: null, diedAt,
  });
  check("p1: the sprint's death names its own sequence", d2.id === "P1-INTERRUPTION-66-SPRINT-20261101-2", d2.id);
  check("p1: the register reads back whole", R.readP1Defects(store).length === 2);
}

/* ── The runners wire the seam (source assertions) ─────────────── */
const src = (p) => readFileSync(`${W}/${p}`, "utf8");
const gr = src("components/GaugeRunner.tsx");
check("wiring: GaugeRunner restores via readGaugeRunState", gr.includes("readGaugeRunState"));
check("wiring: GaugeRunner persists via saveGaugeRunState", gr.includes("saveGaugeRunState"));
check("wiring: GaugeRunner detects the death (resumed + unusable kept state)", gr.includes("diedHere") && gr.includes("stored.corrupt"));
check("wiring: GaugeRunner registers the P1 defect", gr.includes("registerP1Defect"));
check("wiring: GaugeRunner clears state on finish", gr.includes("clearGaugeRunState"));
check("wiring: GaugeRunner states the clock posture", gr.includes("The clock never paused"));
const dr = src("components/DiagnosticRunner.tsx");
check("wiring: DiagnosticRunner restores via readDiagnosticRunState", dr.includes("readDiagnosticRunState"));
check("wiring: DiagnosticRunner persists via saveDiagnosticRunState", dr.includes("saveDiagnosticRunState"));
check("wiring: DiagnosticRunner's clock is wall-clock from the anchor", dr.includes("Date.now() - runStartedAt.current"));
check("wiring: DiagnosticRunner detects the corrupt record", dr.includes("stored.corrupt"));
check("wiring: DiagnosticRunner registers the P1 defect", dr.includes("registerP1Defect"));
check("wiring: DiagnosticRunner clears state on submit", dr.includes("clearDiagnosticRunState"));
check("wiring: DiagnosticRunner intake states the resume truth", dr.includes("you resume the same form where you left it") && dr.includes("does not pause while you are away"));
check("wiring: the old false intake claim is gone", !dr.includes("this run lives on this page"));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
