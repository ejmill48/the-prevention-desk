// R-7 harness (Oct 27, 2026) — proves the FSRS × Miss Deck Fusion
// retention parameters (adopted at the seat, Oct 27, 2026) end to end
// through the REAL feed paths (addMisses → reviewAnswer on
// pd_missdeck_v1), against independent replays through reviewFsrs:
//
//   P1. The resolver: retentionTargetFor across no-date / past /
//       22-out / 21-out (boundary — INSIDE) / 10-out / exam-day.
//   P2. Standing (exam 40 days out): a review schedules EXACTLY as a
//       0.90 replay — and the 0.93 replay differs, so the equality
//       is meaningful.
//   P3. Window (exam 10 days out): a review schedules EXACTLY as a
//       0.93 replay; a long interval is clamped to exam − 1 day.
//   P4. Boundary: exam exactly 21 days out schedules at 0.93;
//       22 days out schedules at 0.90.
//   P5. No exam date → 0.90, no clamp. Past exam date → 0.90, no
//       clamp (the pile is not pinned into the past).
//   P6. The graded-miss feed (addMisses) schedules new entries and
//       lapses of existing entries under the same targets.
//   P7. No-context equivalence: addMisses/reviewAnswer with NO ctx
//       reproduce the pre-fusion behavior exactly (state + due
//       deep-equal to a default-retention replay).
//
// Run: node scripts/fsrs-r7-harness.mjs
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const tmp = fs.mkdtempSync(path.join(root, ".fsrs-r7-"));
const tscBin = path.join(root, "node_modules", ".bin", "tsc");
const tscRun = spawnSync(
  tscBin,
  [
    "lib/fsrs.ts",
    "lib/retention-target.ts",
    "lib/missdeck.ts",
    "--outDir",
    tmp,
    "--module",
    "commonjs",
    "--target",
    "es2020",
    "--moduleResolution",
    "node10",
    "--skipLibCheck",
    "--esModuleInterop",
  ],
  { cwd: root, encoding: "utf8" },
);
for (const f of ["fsrs.js", "retention-target.js", "missdeck.js"]) {
  if (!fs.existsSync(path.join(tmp, f))) {
    console.error(`COMPILE FAILED — ${f} not emitted\n${tscRun.stdout}\n${tscRun.stderr}`);
    process.exit(1);
  }
}

const require = createRequire(import.meta.url);
const { reviewFsrs, nextIntervalDays } = require(path.join(tmp, "fsrs.js"));
const { retentionTargetFor, clampDueToExam, RETENTION_TARGET_STANDING, RETENTION_TARGET_FINAL_WINDOW } =
  require(path.join(tmp, "retention-target.js"));

// ── device-local storage shim (the deck's house pattern) ────────────
function makeStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    _map: m,
  };
}
global.window = global;
global.localStorage = makeStorage();
const missdeck = require(path.join(tmp, "missdeck.js"));
const { addMisses, reviewAnswer, loadMissStore, addDays, MISS_STORE_KEY } = missdeck;

const TODAY = "2026-10-27";
let pass = 0;
const failures = [];
function check(name, cond, detail = "") {
  if (cond) {
    pass++;
    console.log(`  ✓ ${name}`);
  } else {
    failures.push(name);
    console.log(`  ✗ ${name} ${detail}`);
  }
}
function eq(name, a, b) {
  check(name, a === b, `(got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`);
}

function seedStore(fsrsState) {
  global.localStorage = makeStorage();
  global.localStorage.setItem(
    MISS_STORE_KEY,
    JSON.stringify({
      "fi1:q1": {
        cert: "fi1",
        qid: "q1",
        stem: "seeded",
        options: ["a", "b"],
        answerIndex: 0,
        why: "",
        citation: null,
        domain: "D1",
        cls: "knowledge",
        stage: 1,
        due: TODAY,
        misses: 2,
        lastDay: fsrsState.lastDay,
        fsrs: fsrsState,
      },
    }),
  );
  return loadMissStore();
}

// A mid-life card: S=8, D=5, last reviewed 5 days ago. A Good review
// lands S ≈ 20.8 — interval 21d at 0.90 vs 13d at 0.93 (divergent,
// both under the 30-day retire line), so target equality is testable.
const SEED = { s: 8, d: 5, lastDay: addDays(TODAY, -5), reps: 3, lapses: 1 };
const replay90 = reviewFsrs(SEED, 3, TODAY, 0.9);
const replay93 = reviewFsrs(SEED, 3, TODAY, 0.93);

console.log("P0. Seed divergence sanity (the two targets must disagree here):");
check("interval at 0.90 ≠ interval at 0.93", replay90.intervalDays !== replay93.intervalDays,
  `(90=${replay90.intervalDays}, 93=${replay93.intervalDays})`);
check("interval at 0.93 < interval at 0.90", replay93.intervalDays < replay90.intervalDays);
check("both intervals under the retire line", replay90.intervalDays < 30 && replay93.intervalDays < 30);

console.log("P1. Resolver:");
eq("no date → standing", retentionTargetFor(null, TODAY), RETENTION_TARGET_STANDING);
eq("undefined → standing", retentionTargetFor(undefined, TODAY), 0.9);
eq("past exam → standing", retentionTargetFor(addDays(TODAY, -3), TODAY), 0.9);
eq("40 out → standing", retentionTargetFor(addDays(TODAY, 40), TODAY), 0.9);
eq("22 out → standing", retentionTargetFor(addDays(TODAY, 22), TODAY), 0.9);
eq("21 out → WINDOW (boundary inside)", retentionTargetFor(addDays(TODAY, 21), TODAY), RETENTION_TARGET_FINAL_WINDOW);
eq("10 out → window", retentionTargetFor(addDays(TODAY, 10), TODAY), 0.93);
eq("exam day → window", retentionTargetFor(TODAY, TODAY), 0.93);
eq("clamp: no date passes due through", clampDueToExam("2027-03-01", null, TODAY), "2027-03-01");
eq("clamp: past exam passes due through", clampDueToExam("2027-03-01", addDays(TODAY, -1), TODAY), "2027-03-01");
eq("clamp: due past exam−1 clamps", clampDueToExam("2027-03-01", addDays(TODAY, 10), TODAY), addDays(TODAY, 9));
eq("clamp: due inside ceiling untouched", clampDueToExam(addDays(TODAY, 5), addDays(TODAY, 10), TODAY), addDays(TODAY, 5));
eq("nextIntervalDays default = 0.90 form", nextIntervalDays(20), nextIntervalDays(20, 0.9));

console.log("P2. Standing member (exam 40 days out), correct re-answer:");
{
  const store = seedStore({ ...SEED });
  const outcome = reviewAnswer(store, "fi1:q1", true, TODAY, { examDate: addDays(TODAY, 40) });
  eq("outcome advanced", outcome, "advanced");
  eq("due = 0.90 replay", store["fi1:q1"].due, addDays(TODAY, replay90.intervalDays));
  eq("state = 0.90 replay state", JSON.stringify(store["fi1:q1"].fsrs), JSON.stringify(replay90.state));
}

console.log("P3. Window member, correct re-answer at 0.93 + the exam clamp:");
{
  // Exam 20 days out (in-window; ceiling 19d > the 13d replay
  // interval, so the due is the pure 0.93 replay, unclamped).
  const store = seedStore({ ...SEED });
  reviewAnswer(store, "fi1:q1", true, TODAY, { examDate: addDays(TODAY, 20) });
  eq("due = 0.93 replay (unclamped)", store["fi1:q1"].due, addDays(TODAY, replay93.intervalDays));
  eq("state = 0.93 replay state", JSON.stringify(store["fi1:q1"].fsrs), JSON.stringify(replay93.state));
  // Exam 10 days out: the same 13d interval runs past exam − 1
  // (9 days out) — the calendar disposes: due lands on exam − 1
  // exactly, while the recorded state stays the model's own.
  check("seed interval exceeds the 10-day ceiling", replay93.intervalDays > 9,
    `(interval=${replay93.intervalDays})`);
  const store2 = seedStore({ ...SEED });
  reviewAnswer(store2, "fi1:q1", true, TODAY, { examDate: addDays(TODAY, 10) });
  eq("due clamped to exam − 1", store2["fi1:q1"].due, addDays(TODAY, 9));
  eq("clamped entry's state still = 0.93 replay", JSON.stringify(store2["fi1:q1"].fsrs), JSON.stringify(replay93.state));
}

console.log("P4. Boundary (exam exactly 21 out → 0.93; 22 out → 0.90):");
{
  const s21 = seedStore({ ...SEED });
  reviewAnswer(s21, "fi1:q1", true, TODAY, { examDate: addDays(TODAY, 21) });
  eq("21 out schedules at 0.93", s21["fi1:q1"].due, addDays(TODAY, replay93.intervalDays));
  const s22 = seedStore({ ...SEED });
  reviewAnswer(s22, "fi1:q1", true, TODAY, { examDate: addDays(TODAY, 22) });
  eq("22 out schedules at 0.90", s22["fi1:q1"].due, addDays(TODAY, replay90.intervalDays));
}

console.log("P5. No exam date / past exam date:");
{
  const sNull = seedStore({ ...SEED });
  reviewAnswer(sNull, "fi1:q1", true, TODAY, { examDate: null });
  eq("null date → 0.90 replay, unclamped", sNull["fi1:q1"].due, addDays(TODAY, replay90.intervalDays));
  const sPast = seedStore({ ...SEED });
  reviewAnswer(sPast, "fi1:q1", true, TODAY, { examDate: addDays(TODAY, -30) });
  eq("past date → 0.90 replay, unclamped", sPast["fi1:q1"].due, addDays(TODAY, replay90.intervalDays));
}

console.log("P6. The graded-miss feed under both targets:");
{
  const item = {
    cert: "fi1", qid: "q2", stem: "new miss", options: ["a", "b"], answerIndex: 1,
    why: "", citation: null, domain: "D1", cls: "knowledge", yourAnswer: "a", correctAnswer: "b",
  };
  global.localStorage = makeStorage();
  addMisses([item], TODAY, { examDate: addDays(TODAY, 10) });
  let store = loadMissStore();
  const first93 = reviewFsrs(null, 1, TODAY, 0.93);
  eq("new miss in-window: due = first-event replay at 0.93, clamped",
    store["fi1:q2"].due, addDays(TODAY, first93.intervalDays));
  // Lapse of the seeded mid-life entry under the standing target.
  const sLapse = seedStore({ ...SEED });
  const lapse90 = reviewFsrs(SEED, 1, TODAY, 0.9);
  addMisses(
    [{ ...item, qid: "q1" }],
    TODAY,
    { examDate: addDays(TODAY, 40) },
  );
  const after = loadMissStore();
  void sLapse;
  eq("existing-entry lapse at 0.90: due", after["fi1:q1"].due, addDays(TODAY, lapse90.intervalDays));
  eq("existing-entry lapse at 0.90: state", JSON.stringify(after["fi1:q1"].fsrs), JSON.stringify(lapse90.state));
}

console.log("P7. No-context equivalence (pre-fusion behavior, byte-level):");
{
  const sNoCtx = seedStore({ ...SEED });
  reviewAnswer(sNoCtx, "fi1:q1", true, TODAY);
  eq("no-ctx review due = default replay", sNoCtx["fi1:q1"].due, addDays(TODAY, replay90.intervalDays));
  eq("no-ctx review state = default replay", JSON.stringify(sNoCtx["fi1:q1"].fsrs), JSON.stringify(replay90.state));
  const sWrong = seedStore({ ...SEED });
  const outcome = reviewAnswer(sWrong, "fi1:q1", false, TODAY);
  const lapseDefault = reviewFsrs(SEED, 1, TODAY);
  eq("no-ctx wrong answer rearms", outcome, "rearmed");
  eq("no-ctx lapse due = default replay", sWrong["fi1:q1"].due, addDays(TODAY, lapseDefault.intervalDays));
}

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`\nR-7 HARNESS: ${pass} passed / ${failures.length} failed`);
if (failures.length) {
  console.log(`FAILED: ${failures.join(" · ")}`);
  process.exit(1);
}
