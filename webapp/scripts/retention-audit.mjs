#!/usr/bin/env node
/**
 * retention-audit.mjs — deterministic fixtures for lib/retention.ts
 * (RD-1 mission composition, RD-3 Desk Marks, RD-4 streak freeze,
 * RD-5 instructor-line rotation). Same shape as readiness-parity.mjs:
 * compile the pure TS files standalone, exercise them, exit non-zero
 * on any failure. The freeze matrix and the pace-flag parity check
 * (against the canonical Desk Check verdict in readiness.server.ts)
 * are the load-bearing fixtures.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const webapp = path.resolve(here, "..");
const tsc = path.join(webapp, "node_modules", ".bin", "tsc");

let failures = 0;
function check(name, cond, detail = "") {
  if (cond) {
    console.log(`  ok  ${name}`);
  } else {
    failures++;
    console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
  }
}
function eq(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

const out = mkdtempSync(path.join(tmpdir(), "pd-retention-"));
try {
  execFileSync(
    tsc,
    [
      path.join(webapp, "lib", "retention.ts"),
      path.join(webapp, "lib", "readiness.server.ts"),
      "--outDir",
      out,
      "--module",
      "commonjs",
      "--moduleResolution",
      "node",
      "--target",
      "es2022",
      "--skipLibCheck",
    ],
    { stdio: "pipe" },
  );
} catch (e) {
  console.error("tsc compile failed:\n", e.stdout?.toString() ?? e.message);
  process.exit(1);
}

const require = createRequire(import.meta.url);
const R = require(path.join(out, "retention.js"));
const RD = require(path.join(out, "readiness.server.js"));

/* ---------------- RD-4: the streak freeze matrix ---------------- */
console.log("RD-4 streak freeze (advanceStreak):");
{
  // First ever answer starts the streak.
  let r = R.advanceStreak(null, "2026-03-10");
  check("first answer starts streak 1", r.event === "started" && r.state.streak === 1 && r.state.last === "2026-03-10");

  // Same day again: unchanged.
  r = R.advanceStreak({ last: "2026-03-10", streak: 5, fzMonth: null, fzDay: null }, "2026-03-10");
  check("same day is a no-op", r.event === "already" && r.state.streak === 5);

  // Next day: +1, no freeze.
  r = R.advanceStreak({ last: "2026-03-10", streak: 5, fzMonth: null, fzDay: null }, "2026-03-11");
  check("consecutive day continues", r.event === "continued" && r.state.streak === 6 && r.state.fzDay === null);

  // One missed day, freeze fresh: streak +2 (missed + today), freeze stamped.
  r = R.advanceStreak({ last: "2026-03-10", streak: 5, fzMonth: null, fzDay: null }, "2026-03-12");
  check(
    "one miss covered by the freeze",
    r.event === "freeze" && r.state.streak === 7 && r.state.fzMonth === "2026-03" && r.state.fzDay === "2026-03-11",
    JSON.stringify(r),
  );

  // Second miss the same month: freeze spent → reset to 1, stamp kept.
  r = R.advanceStreak(
    { last: "2026-03-12", streak: 7, fzMonth: "2026-03", fzDay: "2026-03-11" },
    "2026-03-14",
  );
  check(
    "second miss same month resets",
    r.event === "reset" && r.state.streak === 1 && r.state.fzMonth === "2026-03",
    JSON.stringify(r),
  );

  // Two+ missed days: no freeze reaches that far.
  r = R.advanceStreak({ last: "2026-03-10", streak: 9, fzMonth: null, fzDay: null }, "2026-03-13");
  check("two missed days reset (freeze covers exactly one)", r.event === "reset" && r.state.streak === 1);

  // Month rollover: a Jan 31 miss answered on Feb 1 uses JANUARY's freeze…
  r = R.advanceStreak({ last: "2026-01-30", streak: 12, fzMonth: null, fzDay: null }, "2026-02-01");
  check(
    "Jan 31 miss covered on Feb 1 (January freeze)",
    r.event === "freeze" && r.state.streak === 14 && r.state.fzMonth === "2026-01" && r.state.fzDay === "2026-01-31",
    JSON.stringify(r),
  );
  // …so a February miss later that month is still covered.
  r = R.advanceStreak(r.state, "2026-02-03");
  check(
    "February miss still covered after a January freeze",
    r.event === "freeze" && r.state.streak === 16 && r.state.fzMonth === "2026-02",
    JSON.stringify(r),
  );
  // Consecutive across a month boundary (Feb 28 → Mar 1, 2026 not a leap year):
  r = R.advanceStreak({ last: "2026-02-28", streak: 3, fzMonth: "2026-02", fzDay: "2026-02-14" }, "2026-03-01");
  check("consecutive across month boundary continues", r.event === "continued" && r.state.streak === 4);

  // Clock moved backwards: no change, no crash.
  r = R.advanceStreak({ last: "2026-03-10", streak: 5, fzMonth: null, fzDay: null }, "2026-03-09");
  check("backwards clock is a no-op", r.event === "already" && r.state.streak === 5 && r.state.last === "2026-03-10");

  // Standing reads: answered / alive / held-by-freeze / broken.
  const today = "2026-03-13";
  check("standing: answered today", R.streakStanding({ last: "2026-03-13", streak: 4, fzMonth: null, fzDay: null }, today) === "answered");
  check("standing: alive (answered yesterday, due today)", R.streakStanding({ last: "2026-03-12", streak: 4, fzMonth: null, fzDay: null }, today) === "alive");
  check("standing: yesterday missed, freeze covers it", R.streakStanding({ last: "2026-03-11", streak: 4, fzMonth: null, fzDay: null }, today) === "held-by-freeze");
  check("standing: yesterday missed, freeze already spent", R.streakStanding({ last: "2026-03-11", streak: 4, fzMonth: "2026-03", fzDay: "2026-03-04" }, today) === "broken");
  check("standing: broken", R.streakStanding({ last: "2026-03-10", streak: 4, fzMonth: null, fzDay: null }, today) === "broken");

  // The rule copy is the ruled line, verbatim.
  check(
    "freeze rule copy is exact",
    R.FREEZE_RULE_LINE === "One freeze a month — life happens. It covers a missed day automatically.",
  );
}

/* ---------------- RD-3: Desk Marks from attempts ---------------- */
console.log("RD-3 marks (marksFromAttempts):");
{
  const mk = (over) => ({
    id: Math.random().toString(36).slice(2),
    userId: "u",
    cert: "fi2",
    mode: "practice",
    total: 10,
    correct: 5,
    pct: 50,
    scaledScore: null,
    domainScores: [],
    createdAt: "2026-03-01T15:00:00.000Z",
    ...over,
  });
  const day = (d) => `2026-03-${String(d).padStart(2, "0")}T15:00:00.000Z`;

  check("no attempts → no marks", R.marksFromAttempts([]).length === 0);

  const one = R.marksFromAttempts([mk({})]);
  check("first graded run earns First Rep on its own date", eq(one, [{ id: "first-rep", earnedOn: "2026-03-01" }]));

  // 100-question club: 60 + 40 across two days crosses on day two.
  const hundred = R.marksFromAttempts([
    mk({ total: 60, createdAt: day(1) }),
    mk({ total: 40, createdAt: day(3) }),
  ]);
  check(
    "q100 crosses on the run that reaches it",
    hundred.some((m) => m.id === "q100" && m.earnedOn === "2026-03-03") &&
      !hundred.some((m) => m.id === "q500"),
    JSON.stringify(hundred),
  );

  // Full Sim: a completed 50-question sim, any score.
  const sim = R.marksFromAttempts([mk({ mode: "sim", total: 50, pct: 40, createdAt: day(5) })]);
  check("50-question sim finish earns the mark at any score", sim.some((m) => m.id === "sim-finished" && m.earnedOn === "2026-03-05"));
  const smallSim = R.marksFromAttempts([mk({ mode: "sim", total: 25, createdAt: day(5) })]);
  check("a 25-question sim does not", !smallSim.some((m) => m.id === "sim-finished"));

  // A recorded sample diagnostic is a graded run like any other — the
  // canonical readiness math (readiness.server) counts every recorded
  // run, so marks do too. (Signed-out samples are never recorded and
  // never reach this function.)
  const sampleOnly = R.marksFromAttempts([mk({ mode: "sample", createdAt: day(2) })]);
  check(
    "a recorded sample earns First Rep (readiness parity)",
    sampleOnly.some((m) => m.id === "first-rep" && m.earnedOn === "2026-03-02"),
  );

  // Domain Leveled: 75% across 10+ — 6/8 then 3/4 = 9/12 (75%, 12 ≥ 10) crosses on run 2.
  const dom = (r, t) => [{ domain: "Fire Alarm Systems", correct: r, total: t, pct: Math.round((r / t) * 100) }];
  const lev = R.marksFromAttempts([
    mk({ total: 8, domainScores: dom(6, 8), createdAt: day(1) }),
    mk({ total: 4, domainScores: dom(3, 4), createdAt: day(4) }),
  ]);
  check(
    "domain levels at 75% over 10+ questions",
    lev.some((m) => m.id === "domain:fi2:Fire Alarm Systems" && m.earnedOn === "2026-03-04"),
    JSON.stringify(lev),
  );
  // 80% but only 5 questions: under the evidence floor — no mark.
  const thin = R.marksFromAttempts([mk({ total: 5, domainScores: dom(4, 5), createdAt: day(1) })]);
  check("thin evidence (5 questions) does not level a domain", !thin.some((m) => m.id.startsWith("domain:")));
  // 74% across plenty: under the mastery line — no mark.
  const under = R.marksFromAttempts([
    mk({ total: 50, domainScores: dom(37, 50), createdAt: day(1) }),
  ]);
  check("74% does not level a domain", !under.some((m) => m.id.startsWith("domain:")));

  // Weakest-domain helper: the canonical readiness aggregation has no
  // evidence floor, so the Mission's drill names the same weakest
  // domain the Desk Check shows — here the 1/2 domain, not the 9/10.
  const weak = R.weakestFromAttempts([
    mk({ domainScores: [...dom(9, 10), { domain: "Sprinklers", correct: 1, total: 2, pct: 50 }] }),
  ]);
  check("weakest matches the Desk Check aggregation (no floor)", weak?.domain === "Sprinklers" && weak.pct === 50);
}

/* ---------------- RD-1: mission composition ---------------- */
console.log("RD-1 mission (composeMission):");
{
  const fresh = R.composeMission({
    qotdDone: false,
    weakestDomain: "Field Inspection",
    drillDone: false,
    dueCount: 3,
    examDays: 23,
    plusSim: false,
    simDone: false,
    paceHolds: false,
  });
  check("segments compose in order qotd→drill→due", eq(fresh.segments.map((s) => s.kind), ["qotd", "drill", "due"]));
  check("drill label names the weakest domain", fresh.segments[1].label.includes("Field Inspection"));
  check("due label carries the count", fresh.segments[2].label.includes("3"));
  check("countdown line without pace claim", fresh.countdownLine === "Exam in 23 days");
  check("not all done", fresh.allDone === false);

  const paced = R.composeMission({
    qotdDone: true, weakestDomain: null, drillDone: true, dueCount: 0,
    examDays: 1, plusSim: true, simDone: false, paceHolds: true,
  });
  check("pace clause appears only when pace holds", paced.countdownLine === "Exam in 1 day — this pace holds");
  check("PLUS sim segment joins when the exam is near", paced.segments.some((s) => s.kind === "sim"));

  const noSim = R.composeMission({
    qotdDone: true, weakestDomain: null, drillDone: true, dueCount: null,
    examDays: 40, plusSim: false, simDone: false, paceHolds: true,
  });
  check("no sim segment outside the window / tier", !noSim.segments.some((s) => s.kind === "sim"));
  check("all-done when every segment is done", noSim.allDone === true);

  const noDue = R.composeMission({
    qotdDone: false, weakestDomain: null, drillDone: false, dueCount: null,
    examDays: null, plusSim: false, simDone: false, paceHolds: false,
  });
  check("unknown due count omits the segment (never invented)", eq(noDue.segments.map((s) => s.kind), ["qotd"]));
  check("no exam date → no countdown line", noDue.countdownLine === null);
  check("done line is the slate copy", R.MISSION_DONE_LINE === "Done for today. The standard's met — tomorrow's rep posts at 5 PM.");

  // F-GAME S2-2: a cleared due queue must be able to read as DONE, so the
  // payoff line is reachable on due days — but only from the engine's
  // completion marker (dueDone), never from a bare zero.
  const cleared = R.composeMission({
    qotdDone: true, weakestDomain: null, drillDone: true, dueCount: 0, dueDone: true,
    examDays: null, plusSim: false, simDone: false, paceHolds: false,
  });
  check("cleared queue shows the due segment as done", eq(cleared.segments.map((s) => [s.kind, s.done]), [["qotd", true], ["due", true]]));
  check("cleared queue reaches all-done (payoff line reachable)", cleared.allDone === true);
  const waitingWins = R.composeMission({
    qotdDone: true, weakestDomain: null, drillDone: true, dueCount: 2, dueDone: true,
    examDays: null, plusSim: false, simDone: false, paceHolds: false,
  });
  check("cards still waiting outrank the marker (segment stays open)", waitingWins.segments.some((s) => s.kind === "due" && s.done === false));
  const bareZero = R.composeMission({
    qotdDone: true, weakestDomain: null, drillDone: true, dueCount: 0,
    examDays: null, plusSim: false, simDone: false, paceHolds: false,
  });
  check("a bare zero without the marker still omits the segment", !bareZero.segments.some((s) => s.kind === "due"));
}

/* ---------------- pace-flag parity with the Desk Check ---------------- */
console.log("Pace flag parity vs readiness.server verdict:");
{
  const mk = (pct, doms, dayStr) => ({
    id: dayStr + pct,
    userId: "u",
    cert: "fi2",
    mode: "practice",
    total: 10,
    correct: Math.round(pct / 10),
    pct,
    scaledScore: null,
    domainScores: doms,
    createdAt: `${dayStr}T15:00:00.000Z`,
  });
  const D = (r, t) => [{ domain: "A", correct: r, total: t, pct: Math.round((r / t) * 100) }];
  const cases = [
    [], // no runs
    [mk(90, D(9, 10), "2026-03-01")], // too few runs
    [mk(80, D(8, 10), "2026-03-01"), mk(82, D(8, 10), "2026-03-02"), mk(84, D(8, 10), "2026-03-03")], // on pace
    [mk(80, D(8, 10), "2026-03-01"), mk(70, D(7, 10), "2026-03-02"), mk(72, D(7, 10), "2026-03-03")], // avg 74
    [mk(90, D(5, 10), "2026-03-01"), mk(90, D(9, 10), "2026-03-02"), mk(90, D(9, 10), "2026-03-03")], // a domain under 60
  ];
  cases.forEach((attempts, i) => {
    const verdict = RD.readinessOverall(attempts).verdict;
    const pace = R.paceHoldsFromAttempts(attempts);
    check(`case ${i}: pace flag ⇔ "On pass pace" (${verdict})`, pace === (verdict === "On pass pace"), `pace=${pace}`);
  });
}

/* ---------------- RD-5: instructor lines ---------------- */
console.log("RD-5 instructor lines:");
{
  check("bank holds 8–12 lines", R.INSTRUCTOR_LINES.length >= 8 && R.INSTRUCTOR_LINES.length <= 12);
  let neverRepeats = true;
  for (let last = 0; last < R.INSTRUCTOR_LINES.length; last++) {
    for (let seed = 0; seed < 500; seed++) {
      if (R.pickInstructorLine(last, seed) === last) neverRepeats = false;
    }
  }
  check("never repeats the previous line", neverRepeats);
  check("null last index is fine", Number.isInteger(R.pickInstructorLine(null, 42)));
  const banned = /guarantee|you will pass|you'll pass|certain to|definitely pass|assured/i;
  check("no outcome-promise language in the bank", R.INSTRUCTOR_LINES.every((l) => !banned.test(l)));
}

/* ------------- RD-4 wrapper path: QotdWidget answer persistence -------------
   The matrix above tests the pure rule. These fixtures drive the SHIPPED
   wrapper — the compiled QotdWidget component itself, rendered with a
   minimal hook harness (fake react: real useState semantics, snapshot read
   for useSyncExternalStore) over an in-memory localStorage and a controlled
   clock — and assert what answer() actually PERSISTS. Regression target
   (cross-verification §2d): the widget stored `last: today` instead of
   adv.state.last, so a rolled-back-clock answer regressed the stored day
   and the next on-time answer hit a phantom reset / freeze spend. */
console.log("RD-4 wrapper (QotdWidget answer path):");
{
  const wout = path.join(out, "widget");
  const tsconfig = {
    compilerOptions: {
      target: "es2022", module: "commonjs", jsx: "react-jsx",
      esModuleInterop: true, skipLibCheck: true, moduleResolution: "node",
      baseUrl: webapp, paths: { "@/*": ["./*"] },
      outDir: wout, rootDir: webapp,
      // Node types the way the project compile gets them: the project
      // tsconfig sits in the webapp, so its default typeRoots find
      // node_modules/@types (incl. @types/node → `process`, used by
      // lib/auth.supabase.ts / lib/auth.tsx via QotdWidget's auth import).
      // This generated tsconfig lives in a tmpdir, so the defaults never
      // reach the webapp — types:[] failed TS2591, and types:["node"]
      // alone fails TS2688. Pin both explicitly.
      types: ["node"],
      typeRoots: [path.join(webapp, "node_modules", "@types")],
    },
    files: [path.join(webapp, "components", "QotdWidget.tsx")],
  };
  writeFileSync(path.join(out, "tsconfig.widget.json"), JSON.stringify(tsconfig));
  try {
    execFileSync(tsc, ["-p", path.join(out, "tsconfig.widget.json")], { stdio: "pipe" });
  } catch (e) {
    console.error("widget tsc compile failed:\n", e.stdout?.toString() ?? e.message);
    process.exit(1);
  }
  // The emitted module specifier is the Next alias; point it at the emitted
  // lib file so plain node can load it. Harness-only rewrite — the executed
  // logic is the shipped component, byte-identical apart from the specifier.
  const widgetFile = path.join(wout, "components", "QotdWidget.js");
  writeFileSync(
    widgetFile,
    readFileSync(widgetFile, "utf8")
      .replace('require("@/lib/retention")', 'require("../lib/retention")')
      // "@/lib/auth" → the harness stub below (same treatment as react:
      // the real useAuth throws without an <AuthProvider>, which this
      // harness never mounts, and its module pulls the Supabase seam).
      .replace('require("@/lib/auth")', 'require("../harness-auth")'),
  );
  // Harness stub for lib/auth's useAuth: a signed-out, ready session.
  // The answer path under test never reads user/ready (they only gate
  // the post-answer signup invite), and the stub consumes no hook
  // slots, so the slot indices the fixtures assert (0/1/2) are unchanged.
  writeFileSync(path.join(wout, "harness-auth.js"), `"use strict";
exports.useAuth = () => ({ user: null, ready: true });
`);
  // Fake react: just enough hook semantics for the component to run, with
  // inspectable state slots (0 pickedNow, 1 streakNow, 2 freezeNow).
  const reactDir = path.join(wout, "node_modules", "react");
  mkdirSync(reactDir, { recursive: true });
  writeFileSync(path.join(reactDir, "package.json"), JSON.stringify({ name: "react", version: "19.3.0", main: "index.js" }));
  writeFileSync(path.join(reactDir, "index.js"), `"use strict";
let slots = [], cursor = 0;
function useState(init) {
  const i = cursor++;
  if (!(i in slots)) slots[i] = typeof init === "function" ? init() : init;
  return [slots[i], (v) => { slots[i] = typeof v === "function" ? v(slots[i]) : v; }];
}
function useSyncExternalStore(subscribe, getSnapshot) { return getSnapshot(); }
module.exports = { useState, useSyncExternalStore,
  __beginRender: () => { cursor = 0; },
  __reset: () => { slots = []; cursor = 0; },
  __getSlots: () => slots };
`);
  writeFileSync(path.join(reactDir, "jsx-runtime.js"), `"use strict";
const jsx = (type, props) => ({ type, props: props || {} });
exports.jsx = jsx; exports.jsxs = jsx; exports.Fragment = Symbol.for("react.fragment");
`);
  // Harness stub for next/link: the emitted component requires it at
  // load, but the real package is unreachable from the tmpdir output
  // tree (and the fake jsx runtime never invokes the component — it
  // only records it as an element type in the feedback branch).
  const nextDir = path.join(wout, "node_modules", "next");
  mkdirSync(nextDir, { recursive: true });
  writeFileSync(path.join(nextDir, "package.json"), JSON.stringify({ name: "next", version: "0.0.0-harness", main: "index.js" }));
  writeFileSync(path.join(nextDir, "link.js"), `"use strict";
function Link() { return null; }
module.exports = Link; module.exports.default = Link;
`);

  const mem = new Map();
  global.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
  };
  const RealDate = Date;
  let fakeNowMs = 0;
  class FakeDate extends RealDate {
    constructor(...args) { super(...(args.length ? args : [fakeNowMs])); }
    static now() { return fakeNowMs; }
  }
  global.Date = FakeDate;
  try {
    const fakeReact = require(path.join(reactDir, "index.js"));
    const QotdWidget = require(widgetFile).default;
    const question = {
      id: "q-fixture", domain: "Fixture", stem: "Stem?", options: ["a", "b", "c", "d"],
      answerIndex: 0, explanation: "Why.", citation: "Ref",
    };
    const setClock = (y, m, d) => { fakeNowMs = new RealDate(y, m - 1, d, 12, 0, 0).getTime(); };
    const stored = () => JSON.parse(mem.get("pd_qotd_streak_v1"));
    function answerOnce() {
      fakeReact.__reset();
      fakeReact.__beginRender();
      const tree = QotdWidget({ question });
      const clicks = [];
      (function walk(n) {
        if (!n || typeof n !== "object") return;
        if (n.type === "button" && n.props && typeof n.props.onClick === "function") clicks.push(n.props.onClick);
        const ch = n.props && n.props.children;
        (Array.isArray(ch) ? ch : [ch]).forEach(walk);
      })(tree);
      if (!clicks.length) throw new Error("no option buttons rendered");
      clicks[0]();
      return stored();
    }

    // Chain A — last answered Mar 12 (streak 7, freeze unspent) → answer
    // Mar 13 → clock BACK to Mar 12, answer → answer Mar 14.
    mem.set("pd_qotd_streak_v1", JSON.stringify({ last: "2026-03-12", streak: 7, picked: 1, qid: "prev", fzMonth: null, fzDay: null }));
    setClock(2026, 3, 13);
    let s = answerOnce();
    check("widget: Mar 13 answer persists last=2026-03-13, streak 8",
      s.last === "2026-03-13" && s.streak === 8, JSON.stringify(s));
    setClock(2026, 3, 12);
    s = answerOnce();
    check("widget: backwards-clock answer leaves stored last unchanged",
      s.last === "2026-03-13" && s.streak === 8, JSON.stringify(s));
    setClock(2026, 3, 14);
    s = answerOnce();
    check("widget: Mar 14 yields streak 9 — no reset, no freeze consumption",
      s.last === "2026-03-14" && s.streak === 9 && s.fzMonth === null && s.fzDay === null &&
        fakeReact.__getSlots()[1] === 9 && fakeReact.__getSlots()[2] === false,
      JSON.stringify(s));

    // Chain B — the verifier's reproduction: Mar 13's answer spends the
    // freeze on Mar 12's miss (last answered Mar 11, streak 6); the
    // rolled-back answer must not move `last`; Mar 14 must continue with
    // the freeze spent exactly once. (Pre-fix: Mar 14 reset 8 → 1.)
    mem.set("pd_qotd_streak_v1", JSON.stringify({ last: "2026-03-11", streak: 6, picked: 1, qid: "prev", fzMonth: null, fzDay: null }));
    setClock(2026, 3, 13);
    s = answerOnce();
    check("widget: Mar 13 answer spends the freeze (streak 8, fzDay stamped)",
      s.last === "2026-03-13" && s.streak === 8 && s.fzMonth === "2026-03" && s.fzDay === "2026-03-12" &&
        fakeReact.__getSlots()[2] === true,
      JSON.stringify(s));
    setClock(2026, 3, 12);
    s = answerOnce();
    check("widget: rolled-back answer after a freeze leaves stored last unchanged",
      s.last === "2026-03-13" && s.streak === 8 && s.fzDay === "2026-03-12", JSON.stringify(s));
    setClock(2026, 3, 14);
    s = answerOnce();
    check("widget: Mar 14 continues to 9 — no phantom reset, freeze spent exactly once",
      s.last === "2026-03-14" && s.streak === 9 && s.fzDay === "2026-03-12" &&
        fakeReact.__getSlots()[2] === false,
      JSON.stringify(s));

    // Chain C — L1-06 key unification: a streak stored ONLY under the
    // legacy un-versioned key (pd_qotd_streak, the pre-unification webapp
    // key) is migrate-read, and the next answer persists under the ONE
    // canonical key (pd_qotd_streak_v1, the static/app key).
    mem.delete("pd_qotd_streak_v1");
    mem.set("pd_qotd_streak", JSON.stringify({ last: "2026-03-13", streak: 4, picked: 1, qid: "prev", fzMonth: null, fzDay: null }));
    setClock(2026, 3, 14);
    s = answerOnce();
    check("widget: legacy-key streak migrate-reads and persists under pd_qotd_streak_v1",
      s.last === "2026-03-14" && s.streak === 5, JSON.stringify(s));
  } finally {
    global.Date = RealDate;
    delete global.localStorage;
  }
}

rmSync(out, { recursive: true, force: true });
console.log(failures === 0 ? "\nRETENTION AUDIT: ALL GREEN" : `\nRETENTION AUDIT: ${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
