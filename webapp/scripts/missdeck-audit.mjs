#!/usr/bin/env node
/**
 * missdeck-audit.mjs — deterministic fixtures for lib/missdeck.ts
 * (IBS-5 auto miss-deck · GF-2 Run Autopsy classifier · COMP2-2
 * artifact fixes). Same shape as retention-audit.mjs: compile the
 * pure TS file standalone, exercise it, exit non-zero on any failure.
 * The load-bearing fixtures: the classifier's signal discipline
 * (pacing needs the clock, lookup needs open-book + citation, misread
 * NEVER fires without distractor evidence) and the RD-3 ladder
 * semantics (advance only on a correct re-answer at the due interval;
 * dedupe = re-arm, never a second entry).
 *
 * The store functions touch localStorage — the audit stubs a minimal
 * in-memory one on globalThis before importing the compiled module.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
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

const mem = new Map();
globalThis.window = globalThis; // lib guards storage behind typeof window (SSR)
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
  key: (i) => [...mem.keys()][i] ?? null,
  get length() {
    return mem.size;
  },
};

const out = mkdtempSync(path.join(tmpdir(), "pd-missdeck-"));
try {
  execFileSync(
    tsc,
    [
      path.join(webapp, "lib", "missdeck.ts"),
      "--outDir",
      out,
      "--module",
      "commonjs",
      "--target",
      "es2022",
      "--skipLibCheck",
    ],
    { stdio: "pipe" },
  );
  const require = createRequire(import.meta.url);
  const M = require(path.join(out, "missdeck.js"));

  /* --- classifier: signals only --- */
  const C = (m, c) => M.classify(m, c);
  check(
    "unanswered in a timed run -> pacing",
    C({ answered: false, dwellSec: null }, { timed: true, paceBudgetSec: 72, openBook: true, hasCitation: true }) === "pacing",
  );
  check(
    "dwell beyond the pace budget -> pacing (beats lookup)",
    C({ answered: true, dwellSec: 200 }, { timed: true, paceBudgetSec: 72, openBook: true, hasCitation: true }) === "pacing",
  );
  check(
    "open-book + citation, inside budget -> lookup",
    C({ answered: true, dwellSec: 30 }, { timed: true, paceBudgetSec: 72, openBook: true, hasCitation: true }) === "lookup",
  );
  check(
    "open-book without citation -> unclassified (no signal, no guess)",
    C({ answered: true, dwellSec: 30 }, { timed: false, paceBudgetSec: null, openBook: true, hasCitation: false }) === "unclassified",
  );
  check(
    "closed-book answered -> knowledge",
    C({ answered: true, dwellSec: null }, { timed: false, paceBudgetSec: null, openBook: false, hasCitation: true }) === "knowledge",
  );
  check(
    "unanswered untimed -> unclassified",
    C({ answered: false, dwellSec: null }, { timed: false, paceBudgetSec: null, openBook: false, hasCitation: false }) === "unclassified",
  );
  let misreadSeen = false;
  for (const timed of [true, false])
    for (const openBook of [true, false])
      for (const hasCitation of [true, false])
        for (const answered of [true, false])
          for (const dwellSec of [null, 1, 9999])
            if (
              C(
                { answered, dwellSec },
                { timed, paceBudgetSec: 72, openBook, hasCitation },
              ) === "misread"
            )
              misreadSeen = true;
  check("misread never fires anywhere in the signal grid", !misreadSeen);

  /* --- the feed + ladder --- */
  const today = "2026-10-18";
  const item = {
    cert: "emt",
    qid: "emt-042",
    stem: "S?",
    options: ["a", "b"],
    answerIndex: 1,
    why: "w",
    citation: "c",
    domain: "D",
    cls: "knowledge",
    yourAnswer: "a",
    correctAnswer: "b",
  };
  check("first feed adds exactly 1", M.addMisses([item], today) === 1);
  check("re-feed dedupes (adds 0)", M.addMisses([item], today) === 0);
  let store = M.loadMissStore();
  const k = "emt:emt-042";
  check(
    "re-miss re-arms stage 0 / due +1d, miss count 2",
    store[k].stage === 0 && store[k].due === "2026-10-19" && store[k].misses === 2,
    JSON.stringify(store[k]),
  );
  check("not due today", M.dueCount(store, today) === 0);
  check("due tomorrow", M.dueCount(store, "2026-10-19") === 1);
  check(
    "correct BEFORE due -> early, ladder unmoved",
    M.reviewAnswer(store, k, true, today) === "early" && store[k].stage === 0 && store[k].due === "2026-10-19",
  );
  store = M.loadMissStore();
  check(
    "correct at due -> advanced, +3d, stage 1",
    M.reviewAnswer(store, k, true, "2026-10-19") === "advanced" && store[k].due === "2026-10-22" && store[k].stage === 1,
  );
  store = M.loadMissStore();
  check(
    "wrong at due -> rearmed, stage 0, +1d",
    M.reviewAnswer(store, k, false, "2026-10-22") === "rearmed" && store[k].stage === 0 && store[k].due === "2026-10-23",
  );
  check(
    "stage 0 -> 1 again",
    M.reviewAnswer(store, k, true, "2026-10-23") === "advanced",
  );
  store = M.loadMissStore();
  check(
    "stage 1 correct at due -> +7d, stage 2",
    M.reviewAnswer(store, k, true, "2026-10-26") === "advanced" && store[k].due === "2026-11-02" && store[k].stage === 2,
  );
  store = M.loadMissStore();
  check(
    "stage 2 correct at due -> graduates out of the pile",
    M.reviewAnswer(store, k, true, "2026-11-02") === "graduated" && !M.loadMissStore()[k],
  );

  /* --- fixes: cap 3, order, no paid pointer data --- */
  const links = {
    pacing: { href: "/practice/emt/sim", label: "Sim" },
    lookup: { href: "/practice/emt/system", label: "System" },
    deck: { href: "/profile#miss-deck", label: "Deck" },
  };
  const fixes = M.fixesFor(
    [{ cls: "pacing" }, { cls: "lookup" }, { cls: "knowledge" }, { cls: "unclassified" }],
    links,
    "D",
  );
  check("fixes cap at 3", fixes.length === 3, String(fixes.length));
  check(
    "fix order is pacing -> lookup -> gap",
    eq(
      fixes.map((f) => f.cls),
      ["pacing", "lookup", "knowledge"],
    ),
  );
  check(
    "no fix href is a buy/checkout path",
    fixes.every((f) => !/buy|checkout|products/.test(f.href)),
  );
  check(
    "tutor seed text is pace language, carries the class counts",
    /Re-read my run autopsy/.test(
      M.tutorSeedText({
        certName: "NREMT EMT",
        runLabel: "Sample diagnostic",
        score: 10,
        total: 15,
        weakestDomain: "Scene Size-Up & Safety",
        misses: [{ cls: "knowledge" }, { cls: "knowledge" }],
        fixes: [],
      }),
    ) && /2 knowledge/.test(
      M.tutorSeedText({
        certName: "NREMT EMT",
        runLabel: "Sample diagnostic",
        score: 10,
        total: 15,
        weakestDomain: "Scene Size-Up & Safety",
        misses: [{ cls: "knowledge" }, { cls: "knowledge" }],
        fixes: [],
      }),
    ),
  );
} finally {
  rmSync(out, { recursive: true, force: true });
}

if (failures) {
  console.log(`\nmissdeck-audit: ${failures} FAILURES`);
  process.exit(1);
}
console.log("\nmissdeck-audit: ALL GREEN");
