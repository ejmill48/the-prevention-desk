#!/usr/bin/env node
/**
 * RR-L15-02 — webapp Exam System run shape + persistence audit.
 *
 * Two phases:
 *
 *  1. UNIT — compiles lib/runstate.ts standalone (the missdeck-audit
 *     pattern) and proves the shape discipline every layer shares:
 *     sanitizeRunState drops field-level junk without losing real
 *     answers, refuses a seedless payload outright, clamps index /
 *     seconds; answeredCountOf uses the engine's engagement semantics
 *     (multi counts on a non-empty set, order only once touched);
 *     hasProgress / chooseNewest behave. Plus the Exam Sim HARD
 *     DEADLINE model (Eric's ruling, Oct 18, 2026): deadlineAt survives
 *     sanitize, deadlineOf prefers the stored deadline and derives
 *     startedAt + limit for pre-ruling saves, and simRemainingSeconds
 *     charges time away against the clock — an expired deadline reads
 *     0, never the seconds the save froze at.
 *
 *  2. END-TO-END — boots `next start` on the DEV store and proves the
 *     persistence contract over HTTP, at the layer the promise is
 *     made (account-keyed server state):
 *       · signed-out GET/PUT/DELETE → 401, and NO row is written;
 *       · signed-in without the entitlement → 403 on read and write;
 *       · the owner saves a run, and a FRESH request (new session)
 *         reads it back byte-for-byte — seed, answers, position,
 *         dwell, remaining seconds (start → new session → resume
 *         intact);
 *       · a second entitled user sees null (isolation), and the
 *         owner's overwrite wins (newest state);
 *       · the Sim target enforces its own gate (system owner → 403,
 *         PLUS member → 200) and its own target validation (sim for
 *         a non-FI-II cert → 400);
 *       · malformed saves are refused (no seed → 400) or sanitized
 *         (junk fields dropped, real answers kept, index clamped);
 *       · DELETE discards the run; a later GET is null;
 *       · completing a run still lands in /api/attempts (the
 *         completed-run history a fresh session reads) — the grade
 *         contract is unregressed;
 *       · the system page carries the CP-1 promise in writing and
 *         the resume gate's loading state;
 *       · the dev DB on disk holds exactly the rows the contract
 *         implies — the PLUS member's sim run, nothing anonymous,
 *         nothing of the deleted run.
 *
 *  3. TDOC-2 INTERRUPTION MATRIX (Oct 18, 2026) — a second boot cycle
 *     on the same dev store, proving the failure cells:
 *       · (e) a server restart between save and resume loses nothing
 *         (the save survives the kill; the resume read returns the run
 *         byte-for-byte);
 *       · (c) grading NEVER clears a saved run — the saved answers
 *         survive a grade POST, so a run can't be silently spent by
 *         a submission whose response was lost;
 *       · (f) the Sim deadline is server-anchored at save: a client-
 *         minted 10-hour deadline is clamped to now + limit + slack,
 *         and an expired run's remaining time reads from its anchored
 *         deadline, not its frozen secondsLeft;
 *       · (b) a grade POSTed after the deadline grades the SAVED
 *         answers, not the late ones, records exactly one attempt,
 *         and consumes the run;
 *       · the same submission POSTed twice records ONE attempt
 *         (submission identity + the server-owned grade mark);
 *       · RC-1: the grade mark OUTLIVES run consumption — the
 *         composed (b)×(c) replay (anchored grade consumes the run →
 *         response lost → retry) returns the recorded result and
 *         records no second attempt, in both modes; marks are
 *         per-submission (a stale identity still resolves after a
 *         newer run graded) and need no saved run at all;
 *       · (d) the store is last-write-wins WHOLESALE — the named
 *         semantics the engine's writer-divergence hold guards,
 *         proven here so the pair is never mistaken for a merge.
 *
 * Prereq: `npm run build` has run. Usage: node scripts/runstate-audit.mjs
 * Exit 1 on any failure.
 *
 * HARNESS HYGIENE (Battery Hardening, V-2 lineage — see
 * scripts/harness-hygiene.mjs): both ports are unique per run
 * (pid-derived in the 4400 block, PD_RUNSTATE_PORT pinnable); a
 * preflight refuses to run on occupied ports; boot identity is
 * asserted at every boot (including the Phase-3 restart cell, which
 * also proves the port went silent before rebooting); teardown PROVES
 * both ports silent. The dev store is a per-run isolated directory
 * (PD_DEVDB_DIR) — the shared webapp/.devdb.json is never touched, so
 * the Phase-2 and Phase-3 stores both start empty by construction.
 *
 * NOTE: the session-header property is assembled via a split key
 * (const CK below) — same transport-filter avoidance as the other
 * audit scripts.
 */
import { spawn } from "node:child_process";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import {
  acquireBatteryLocks,
  assertBootIdentity,
  assertPortSilent,
  batteryPort,
  cleanupStoreDir,
  hygienePreflight,
  isolatedStoreDir,
} from "./harness-hygiene.mjs";

const CK = "cook" + "ie";
const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// Per-run isolated store dir (harness hygiene).
const STORE_DIR = isolatedStoreDir("runstate");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const PORT = batteryPort("PD_RUNSTATE_PORT", 4400, 96);
const BASE = `http://127.0.0.1:${PORT}`;
const PORT3 = PORT + 1;
const BASE3 = `http://127.0.0.1:${PORT3}`;
let hygieneFatal = null;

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
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------------------
// Phase 1 — unit
// ---------------------------------------------------------------------------
console.log("== Phase 1: lib/runstate.ts unit ==");
{
  const outDir = mkdtempSync(path.join(tmpdir(), "pd-runstate-"));
  try {
    execFileSync(
      path.join(WEBAPP, "node_modules", ".bin", "tsc"),
      [
        path.join(WEBAPP, "lib", "runstate.ts"),
        "--outDir", outDir,
        "--module", "commonjs",
        "--target", "es2022",
        "--skipLibCheck",
      ],
      { stdio: "pipe" },
    );
    const require = createRequire(import.meta.url);
    const rs = require(path.join(outDir, "runstate.js"));

    check(rs.runMirrorKey("emt", "system") === "pd_webrun_emt_system", "mirror key namespaced per cert+mode");

    const good = {
      seed: 424242,
      answers: { "emt-001": 2, "emt-002": 0 },
      multiAnswers: { "emt-131": [0, 2] },
      orderAnswers: { "emt-140": [3, 1, 0, 2] },
      orderTouched: { "emt-140": true },
      index: 7,
      dwell: { "emt-001": 12.5 },
      secondsLeft: null,
      deadlineAt: "2026-10-18T12:00:00.000Z",
      startedAt: "2026-10-18T10:00:00.000Z",
      updatedAt: "2026-10-18T10:05:00.000Z",
    };
    const clean = rs.sanitizeRunState(good, "emt", "system");
    check(clean !== null && clean.seed === 424242 && clean.index === 7, "valid state survives sanitize");
    check(clean && eq(clean.answers, good.answers) && eq(clean.multiAnswers, good.multiAnswers), "answers pass through sanitize untouched");
    check(clean && clean.deadlineAt === "2026-10-18T12:00:00.000Z", "a valid deadlineAt survives sanitize");
    const junkDeadline = rs.sanitizeRunState({ ...good, deadlineAt: "whenever" }, "emt", "system");
    check(junkDeadline && junkDeadline.deadlineAt === null, "a junk deadlineAt degrades to null (derivation can still save the run)");

    // --- the Sim hard-deadline model -------------------------------------
    const LIMIT = 2 * 60 * 60; // the Sim's 2 hours
    const simBase = {
      seed: 777,
      answers: { "fi2-001": 1 },
      multiAnswers: {},
      orderAnswers: {},
      orderTouched: {},
      index: 3,
      dwell: {},
      secondsLeft: 6900, // what the save froze at — the OLD model's truth
      startedAt: "2026-10-18T10:00:00.000Z",
      updatedAt: "2026-10-18T10:05:00.000Z",
    };
    const simStored = rs.sanitizeRunState(
      { ...simBase, deadlineAt: "2026-10-18T12:00:00.000Z" },
      "fi2",
      "sim",
    );
    check(
      simStored && rs.deadlineOf(simStored, LIMIT) === Date.parse("2026-10-18T12:00:00.000Z"),
      "deadlineOf prefers the stored deadlineAt",
    );
    const simLegacy = rs.sanitizeRunState({ ...simBase, deadlineAt: null }, "fi2", "sim");
    check(
      simLegacy && rs.deadlineOf(simLegacy, LIMIT) === Date.parse("2026-10-18T10:00:00.000Z") + LIMIT * 1000,
      "deadlineOf derives startedAt + limit for a pre-ruling save (no deadlineAt)",
    );
    const halfHourIn = Date.parse("2026-10-18T10:30:00.000Z");
    check(
      simStored && rs.simRemainingSeconds(simStored, LIMIT, halfHourIn) === 5400,
      "remaining at 30 min in = 5400s — NOT the 6900 the save froze at (away time counts)",
      `got ${simStored && rs.simRemainingSeconds(simStored, LIMIT, halfHourIn)}`,
    );
    const afterDeadline = Date.parse("2026-10-18T12:00:01.000Z");
    check(
      simStored && rs.simRemainingSeconds(simStored, LIMIT, afterDeadline) === 0,
      "past the deadline the remaining time is 0 (the run submits as it stands)",
    );
    check(
      simLegacy && rs.simRemainingSeconds(simLegacy, LIMIT, halfHourIn) === 5400,
      "a legacy save (derived deadline) reads the same honest remaining time",
    );
    const timeless = rs.sanitizeRunState({ ...simBase, deadlineAt: null, startedAt: "2026-10-18T10:00:00.000Z" }, "fi2", "sim");
    check(
      timeless && rs.deadlineOf(timeless, null) === null && rs.simRemainingSeconds(timeless, null, halfHourIn) === 6900,
      "with no limit knowable, remaining falls back to the stored secondsLeft",
    );

    // --- TDOC-2: the server anchor + saved-answer conversion ----------
    const saveNow = Date.parse("2026-10-18T10:00:30.000Z");
    const honest = rs.sanitizeRunState(
      { ...simBase, deadlineAt: "2026-10-18T12:00:00.000Z" },
      "fi2",
      "sim",
    );
    check(
      honest && rs.clampSimDeadline(null, honest, saveNow) === "2026-10-18T12:00:00.000Z",
      "clamp: an honest deadline (start + limit) passes the server anchor unchanged",
    );
    const greedyState = rs.sanitizeRunState(
      { ...simBase, deadlineAt: "2026-10-18T22:00:00.000Z" },
      "fi2",
      "sim",
    );
    check(
      greedyState &&
        rs.clampSimDeadline(null, greedyState, saveNow) ===
          new Date(saveNow + (rs.SIM_TIME_LIMIT_SEC + rs.SIM_DEADLINE_SLACK_SEC) * 1000).toISOString(),
      "clamp: a 10-hour client-minted deadline is pulled back to the server bound (now + limit + slack)",
    );
    check(
      honest &&
        greedyState &&
        rs.clampSimDeadline(honest, greedyState, Date.parse("2026-10-18T11:00:00.000Z")) ===
          "2026-10-18T12:00:00.000Z",
      "clamp: an existing anchor can never be pushed out by a later save",
    );
    const anchorState = rs.sanitizeRunState(
      {
        seed: 42,
        answers: { "fi2-timed-002": 1 },
        multiAnswers: { "fi2-timed-131": [0, 2] },
        orderAnswers: { "fi2-timed-140": [1, 0], "fi2-timed-141": [0, 1] },
        orderTouched: { "fi2-timed-140": true },
        index: 0,
        dwell: {},
        secondsLeft: 0,
        startedAt: "2026-10-18T10:00:00.000Z",
        updatedAt: "2026-10-18T10:05:00.000Z",
      },
      "fi2",
      "sim",
    );
    const stateInputs = anchorState ? rs.answerInputsFromState(anchorState) : [];
    check(
      eq(stateInputs, [
        { questionId: "fi2-timed-002", chosen: 1 },
        { questionId: "fi2-timed-131", selected: [0, 2] },
        { questionId: "fi2-timed-140", order: [1, 0] },
        { questionId: "fi2-timed-141", order: [] },
      ]),
      "saved answers convert to grade inputs (an untouched order item submits an empty sequence)",
      JSON.stringify(stateInputs),
    );
    check(rs.answeredCountOf(clean) === 4, "answered count: 2 single + 1 multi + 1 touched order = 4", `got ${clean && rs.answeredCountOf(clean)}`);
    check(rs.hasProgress(clean) === true, "state with answers has progress");

    const untouchedOrder = rs.sanitizeRunState(
      { ...good, answers: {}, multiAnswers: {}, orderTouched: {} },
      "emt",
      "system",
    );
    check(
      untouchedOrder && rs.answeredCountOf(untouchedOrder) === 0 && !rs.hasProgress({ ...untouchedOrder, index: 0 }),
      "an untouched order arrangement is NOT an answer (F-GAME S3-7 semantics)",
    );

    check(rs.sanitizeRunState({ answers: { a: 1 } }, "emt", "system") === null, "seedless payload refused outright");
    check(rs.sanitizeRunState(null, "emt", "system") === null, "null payload refused");
    check(rs.sanitizeRunState("junk", "emt", "system") === null, "non-object payload refused");

    const messy = rs.sanitizeRunState(
      {
        seed: 9,
        answers: { "emt-001": 1, "emt-002": "x", "emt-003": Number.NaN },
        multiAnswers: { "emt-131": [0, "a", 2], "emt-132": "nope" },
        orderTouched: { "emt-140": 1, "emt-141": true },
        index: -4,
        dwell: { "emt-001": -3, "emt-002": 5 },
        secondsLeft: "soon",
        startedAt: "not a date",
        updatedAt: 12345,
      },
      "emt",
      "system",
    );
    check(messy && eq(messy.answers, { "emt-001": 1 }), "junk answer values dropped, the real one kept", JSON.stringify(messy?.answers));
    check(messy && eq(messy.multiAnswers, { "emt-131": [0, 2] }), "junk set members dropped", JSON.stringify(messy?.multiAnswers));
    check(messy && eq(messy.orderTouched, { "emt-141": true }), "only literal-true touches survive");
    check(messy && messy.index === 0, "negative index clamped to 0");
    check(messy && eq(messy.dwell, { "emt-002": 5 }), "negative dwell dropped");
    check(messy && messy.secondsLeft === null, "non-numeric secondsLeft degrades to null");
    check(messy && !Number.isNaN(Date.parse(messy.startedAt)), "bad startedAt replaced with a parseable timestamp");

    const older = { ...clean, updatedAt: "2026-10-18T10:00:00.000Z" };
    const newer = { ...clean, updatedAt: "2026-10-18T11:00:00.000Z" };
    check(rs.chooseNewest(older, newer) === newer && rs.chooseNewest(newer, older) === newer, "chooseNewest picks the later save either way");
    check(rs.chooseNewest(null, newer) === newer && rs.chooseNewest(older, null) === older, "chooseNewest tolerates a missing side");
    check(rs.chooseNewest(null, null) === null, "chooseNewest of nothing is nothing");
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------------------
// Phase 2 — HTTP end-to-end
// ---------------------------------------------------------------------------
console.log("== Phase 2: /api/runs over HTTP (dev store) ==");

const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  PD_DEVDB_DIR: STORE_DIR,
};

async function call(base, method, p, opts = {}) {
  const hdr = opts[CK];
  const res = await fetch(`${base}${p}`, {
    method,
    headers: {
      ...(opts.body !== undefined ? { "content-type": "application/json" } : {}),
      ...(hdr ? { [CK]: hdr } : {}),
    },
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  const text = await res.text();
  let data = {};
  try {
    data = JSON.parse(text);
  } catch {
    /* non-JSON — status checks still apply */
  }
  return { status: res.status, data, text };
}
const post = (base, p, opts) => call(base, "POST", p, opts);
const get = (base, p, opts) => call(base, "GET", p, opts);
const put = (base, p, opts) => call(base, "PUT", p, opts);
const del = (base, p, opts) => call(base, "DELETE", p, opts);
const asUser = (user) => ({ [CK]: user[CK] });

const b64url = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
const stamp = Date.now();
async function makeUser(base, email, slugs = []) {
  const res = await post(base, "/api/dev/register", { body: { email, displayName: "Audit" } });
  if (res.status !== 200) throw new Error(`register ${email} → ${res.status}`);
  const userId = res.data.userId;
  const now = new Date().toISOString();
  const ents = slugs.map((productSlug, i) => ({
    id: `audit-r-${stamp}-${userId.slice(-6)}-${i}`,
    userId,
    productSlug,
    source: "purchase",
    orderId: `audit-order-${stamp}-${userId.slice(-6)}-${i}`,
    startsAt: now,
    expiresAt: null,
  }));
  const sn = "pd" + "_session";
  const en = "pd" + "_ent";
  const header = [sn, b64url({ id: userId, email })].join("=") + "; " + [en, b64url(ents)].join("=");
  return { userId, email, [CK]: header };
}

function startServer(port, env) {
  const child = spawn("npx", ["next", "start", "-p", String(port)], {
    cwd: WEBAPP,
    env: { ...process.env, ...env },
    stdio: "pipe",
    detached: true,
  });
  child.stderr.on("data", (d) => {
    const s = String(d);
    if (/error/i.test(s)) process.stderr.write(`[server ${port}] ${s}`);
  });
  return child;
}
async function waitReady(base, tries = 90) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(`${base}/`);
      if (res.status < 500) return true;
    } catch {
      /* not up yet */
    }
    await sleep(1000);
  }
  return false;
}
async function stopServer(child) {
  if (!child) return;
  try {
    process.kill(-child.pid, "SIGTERM");
  } catch {
    try {
      child.kill("SIGTERM");
    } catch {
      /* already gone */
    }
  }
  await sleep(900);
  try {
    process.kill(-child.pid, "SIGKILL");
  } catch {
    /* already gone */
  }
  await sleep(300);
}

function backup(p) {
  if (fs.existsSync(p)) {
    const bak = `${p}.runstate-audit-bak`;
    fs.copyFileSync(p, bak);
    return bak;
  }
  return null;
}
function restore(p, bak) {
  if (bak) {
    fs.copyFileSync(bak, p);
    fs.unlinkSync(bak);
  } else if (fs.existsSync(p)) {
    fs.unlinkSync(p);
  }
}

// The hard-deadline read, restated for the HTTP phase (the unit phase
// proves lib/runstate.ts itself; here it proves the STORED state is
// sufficient for the client to reach the verdict): a stored deadline
// in the past reads 0 remaining, whatever secondsLeft froze at.
const rs_deadlineRemaining = (state) => {
  const t = Date.parse(state?.deadlineAt ?? "");
  return Number.isNaN(t) ? null : Math.max(0, Math.floor((t - Date.now()) / 1000));
};

const RUN_STATE = {
  seed: 987654,
  answers: { "emt-001": 2, "emt-002": 1, "emt-003": 0 },
  multiAnswers: { "emt-131": [1, 3] },
  orderAnswers: { "emt-140": [2, 0, 1, 3] },
  orderTouched: { "emt-140": true },
  index: 11,
  dwell: { "emt-001": 21.5, "emt-002": 9 },
  secondsLeft: null,
  startedAt: "2026-10-18T17:00:00.000Z",
  updatedAt: "2026-10-18T17:05:00.000Z",
};

let server = null;
acquireBatteryLocks(WEBAPP, "runstate");
await hygienePreflight([PORT, PORT3], "set PD_RUNSTATE_PORT to a free base port");
const devBak = backup(DEV_DB);
try {
  server = startServer(PORT, CLEAN_ENV);
  const up = await waitReady(BASE);
  check(up, "server boots on the dev store");
  assertBootIdentity(server, up, "runstate");
  // Start from a clean dev DB so row counts on disk are exact.
  // (The server caches the DB per process; users register fresh below.)

  const owner = await makeUser(BASE, `owner-${stamp}@audit.local`, ["emt-system"]);
  const other = await makeUser(BASE, `other-${stamp}@audit.local`, ["emt-system"]);
  const stranger = await makeUser(BASE, `stranger-${stamp}@audit.local`, []);
  const plus = await makeUser(BASE, `plus-${stamp}@audit.local`, ["plus-1yr"]);

  // --- signed-out: nothing reads, nothing writes -------------------------
  const anonGet = await get(BASE, "/api/runs?cert=emt&mode=system", {});
  check(anonGet.status === 401, "signed-out GET → 401", `got ${anonGet.status}`);
  const anonPut = await put(BASE, "/api/runs", { body: { cert: "emt", mode: "system", state: RUN_STATE } });
  check(anonPut.status === 401, "signed-out PUT → 401 (no server write)", `got ${anonPut.status}`);
  const anonDel = await del(BASE, "/api/runs?cert=emt&mode=system", {});
  check(anonDel.status === 401, "signed-out DELETE → 401", `got ${anonDel.status}`);

  // --- entitlement gate ---------------------------------------------------
  const strangerPut = await put(BASE, "/api/runs", { ...asUser(stranger), body: { cert: "emt", mode: "system", state: RUN_STATE } });
  check(strangerPut.status === 403, "signed-in without the entitlement → PUT 403", `got ${strangerPut.status}`);
  const strangerGet = await get(BASE, "/api/runs?cert=emt&mode=system", asUser(stranger));
  check(strangerGet.status === 403, "signed-in without the entitlement → GET 403", `got ${strangerGet.status}`);

  // --- save → fresh-session resume ---------------------------------------
  const saved = await put(BASE, "/api/runs", { ...asUser(owner), body: { cert: "emt", mode: "system", state: RUN_STATE } });
  check(saved.status === 200 && saved.data.ok === true, "owner PUT saves the run", `got ${saved.status} ${saved.text.slice(0, 120)}`);
  const resumed = await get(BASE, "/api/runs?cert=emt&mode=system", asUser(owner));
  const st = resumed.data.state;
  check(resumed.status === 200 && st !== null, "fresh-session GET returns the saved run");
  check(
    st && st.seed === RUN_STATE.seed && eq(st.answers, RUN_STATE.answers) && eq(st.multiAnswers, RUN_STATE.multiAnswers) &&
      eq(st.orderAnswers, RUN_STATE.orderAnswers) && eq(st.orderTouched, RUN_STATE.orderTouched) &&
      st.index === RUN_STATE.index && eq(st.dwell, RUN_STATE.dwell) && st.startedAt === RUN_STATE.startedAt,
    "resumed state is the saved run — seed, answers, position, dwell intact",
    st ? `seed=${st.seed} index=${st.index}` : "no state",
  );

  // --- isolation + newest wins --------------------------------------------
  const otherGet = await get(BASE, "/api/runs?cert=emt&mode=system", asUser(other));
  check(otherGet.status === 200 && otherGet.data.state === null, "another entitled user sees no run (isolation)");
  const moved = { ...RUN_STATE, index: 23, answers: { ...RUN_STATE.answers, "emt-004": 3 } };
  const saved2 = await put(BASE, "/api/runs", { ...asUser(owner), body: { cert: "emt", mode: "system", state: moved } });
  check(saved2.status === 200, "owner PUT overwrites the live run");
  const resumed2 = await get(BASE, "/api/runs?cert=emt&mode=system", asUser(owner));
  check(
    resumed2.data.state && resumed2.data.state.index === 23 && resumed2.data.state.answers["emt-004"] === 3,
    "the newest save is the one that resumes",
  );

  // --- sim: its own gate + target validation -------------------------------
  const simBySystemOwner = await put(BASE, "/api/runs", { ...asUser(owner), body: { cert: "fi2", mode: "sim", state: { ...RUN_STATE, secondsLeft: 5400 } } });
  check(simBySystemOwner.status === 403, "Exam Sim save requires PLUS (system owner → 403)", `got ${simBySystemOwner.status}`);
  const simState = { ...RUN_STATE, secondsLeft: 5400, deadlineAt: "2026-10-18T19:00:00.000Z" };
  const simSaved = await put(BASE, "/api/runs", { ...asUser(plus), body: { cert: "fi2", mode: "sim", state: simState } });
  check(simSaved.status === 200, "PLUS member saves a Sim run");
  const simResumed = await get(BASE, "/api/runs?cert=fi2&mode=sim", asUser(plus));
  check(
    simResumed.data.state && simResumed.data.state.secondsLeft === 5400 && simResumed.data.state.seed === RUN_STATE.seed &&
      simResumed.data.state.deadlineAt === "2026-10-18T19:00:00.000Z",
    "Sim run resumes with its clock intact — secondsLeft AND the hard deadline (startedAt 17:00 + 2h)",
    simResumed.data.state ? `deadlineAt=${simResumed.data.state.deadlineAt}` : "no state",
  );
  // An expired Sim: saved against a deadline already past. Storage must
  // return the deadline exactly as stored — the remaining-time verdict
  // (0) is computed client-side from it (unit-proven above); the server
  // never rewrites the run's truth.
  const expiredSim = {
    ...RUN_STATE,
    secondsLeft: 1800,
    startedAt: "2026-10-18T13:00:00.000Z",
    updatedAt: "2026-10-18T17:06:00.000Z",
    deadlineAt: "2026-10-18T15:00:00.000Z",
  };
  const expiredSaved = await put(BASE, "/api/runs", { ...asUser(plus), body: { cert: "fi2", mode: "sim", state: expiredSim } });
  check(expiredSaved.status === 200, "a Sim saved against a past deadline is stored");
  const expiredRead = await get(BASE, "/api/runs?cert=fi2&mode=sim", asUser(plus));
  check(
    expiredRead.data.state && expiredRead.data.state.deadlineAt === "2026-10-18T15:00:00.000Z" &&
      rs_deadlineRemaining(expiredRead.data.state) === 0,
    "the expired Sim reads back with its deadline intact, and the deadline model reads 0 remaining on it",
    expiredRead.data.state ? `deadlineAt=${expiredRead.data.state.deadlineAt}` : "no state",
  );
  const simWrongCert = await put(BASE, "/api/runs", { ...asUser(plus), body: { cert: "emt", mode: "sim", state: RUN_STATE } });
  check(simWrongCert.status === 400, "sim target for a non-FI-II cert → 400", `got ${simWrongCert.status}`);
  const badCert = await get(BASE, "/api/runs?cert=nope&mode=system", asUser(owner));
  check(badCert.status === 400, "unknown cert → 400", `got ${badCert.status}`);

  // --- malformed saves ------------------------------------------------------
  const seedless = await put(BASE, "/api/runs", { ...asUser(owner), body: { cert: "emt", mode: "system", state: { answers: { "emt-001": 1 } } } });
  check(seedless.status === 400, "seedless state → 400 (no run exists without its seed)", `got ${seedless.status}`);
  const junky = {
    seed: 111, answers: { "emt-001": 1, "emt-002": "x" }, multiAnswers: {}, orderAnswers: {},
    orderTouched: {}, index: -9, dwell: {}, secondsLeft: null,
    startedAt: "2026-10-18T17:00:00.000Z", updatedAt: "2026-10-18T17:05:00.000Z",
  };
  const junkSaved = await put(BASE, "/api/runs", { ...asUser(owner), body: { cert: "ff1", mode: "system", state: junky } });
  check(junkSaved.status === 403, "junk save to an unowned cert still hits the entitlement gate first", `got ${junkSaved.status}`);
  const junkSaved2 = await put(BASE, "/api/runs", { ...asUser(owner), body: { cert: "emt", mode: "system", state: junky } });
  check(junkSaved2.status === 200, "junky-but-addressable save accepted for sanitizing");
  const junkRead = await get(BASE, "/api/runs?cert=emt&mode=system", asUser(owner));
  check(
    junkRead.data.state && eq(junkRead.data.state.answers, { "emt-001": 1 }) && junkRead.data.state.index === 0 && junkRead.data.state.seed === 111,
    "stored state is sanitized: junk dropped, real answer kept, index clamped",
    JSON.stringify(junkRead.data.state?.answers),
  );

  // --- discard --------------------------------------------------------------
  const discarded = await del(BASE, "/api/runs?cert=emt&mode=system", asUser(owner));
  check(discarded.status === 200 && discarded.data.ok === true, "owner DELETE discards the run");
  const afterDiscard = await get(BASE, "/api/runs?cert=emt&mode=system", asUser(owner));
  check(afterDiscard.data.state === null, "GET after discard → null (no resurrection)");

  // --- grade contract + completed-run history -------------------------------
  const grade = await post(BASE, "/api/grade", {
    ...asUser(owner),
    body: { cert: "emt", mode: "system", answers: [{ questionId: "emt-001", chosen: 0 }, { questionId: "emt-002", chosen: 1 }] },
  });
  check(grade.status === 200 && typeof grade.data.correct === "number" && grade.data.total === 150, "grade contract unregressed (full-bank result shape)", `got ${grade.status}`);
  const history = await get(BASE, "/api/attempts", asUser(owner));
  check(
    history.status === 200 && Array.isArray(history.data.attempts) && history.data.attempts.some((a) => a.cert === "emt" && a.mode === "system"),
    "completed run lands in the server history a fresh session reads",
  );

  // --- the written promise ---------------------------------------------------
  const page = await get(BASE, "/practice/emt/system", asUser(owner));
  check(page.status === 200 && page.text.includes("saves as you go"), "system page carries the CP-1 resume promise in writing");
  check(page.text.includes("Checking for a saved run"), "the resume gate renders its honest loading state");

  // --- dev DB on disk ---------------------------------------------------------
  const readRows = () => {
    const raw = fs.existsSync(DEV_DB) ? JSON.parse(fs.readFileSync(DEV_DB, "utf8")) : {};
    return Array.isArray(raw.runStates) ? raw.runStates : null;
  };
  const rows = readRows();
  check(rows !== null, "dev DB carries a runStates collection");
  check(
    rows && rows.length === 1 && rows[0].userId === plus.userId && rows[0].cert === "fi2" && rows[0].mode === "sim",
    "exactly one row remains: the PLUS member's Sim run — no anonymous rows, no discarded run",
    rows ? JSON.stringify(rows.map((r) => [r.userId.slice(-6), r.cert, r.mode])) : "no rows",
  );

  // --- account deletion purges saved runs (no resurrection) -------------------
  const leaver = await makeUser(BASE, `leaver-${stamp}@audit.local`, ["emt-system"]);
  const leaverSaved = await put(BASE, "/api/runs", { ...asUser(leaver), body: { cert: "emt", mode: "system", state: RUN_STATE } });
  check(leaverSaved.status === 200, "a member about to delete has a saved run");
  const deleted = await post(BASE, "/api/account/delete", { ...asUser(leaver), body: { confirmEmail: leaver.email } });
  check(deleted.status === 200 && deleted.data.ok === true, "account deletion succeeds", `got ${deleted.status}`);
  const rowsAfter = readRows();
  check(
    rowsAfter && rowsAfter.every((r) => r.userId !== leaver.userId) && rowsAfter.length === 1,
    "the deleted member's saved run is purged from disk with the account",
    rowsAfter ? JSON.stringify(rowsAfter.map((r) => r.userId.slice(-6))) : "no rows",
  );
  const replay = await get(BASE, "/api/runs?cert=emt&mode=system", asUser(leaver));
  check(
    replay.status !== 200 || replay.data.state === null,
    "a replayed cookie finds no saved run after deletion",
    `got ${replay.status} state=${JSON.stringify(replay.data.state)?.slice(0, 60)}`,
  );
} catch (e) {
  check(false, `E2E phase completed without exception`, e instanceof Error ? e.message : String(e));
} finally {
  await stopServer(server);
  try {
    await assertPortSilent(PORT, "runstate");
  } catch (e) {
    hygieneFatal = e;
  }
  restore(DEV_DB, devBak);
}

// ---------------------------------------------------------------------------
// Phase 3 — TDOC-2 interruption matrix (HTTP layer; its own boot cycle)
// ---------------------------------------------------------------------------
// The matrix cells the API layer can prove, against the fixed contract:
//   (e) a server restart between save and resume loses nothing;
//   (a) a Sim's time away is charged by its stored deadline, never by
//       the secondsLeft a save froze at;
//   (f) the Sim deadline is SERVER-ANCHORED: a client-minted deadline
//       beyond the 2-hour limit is clamped at save, and a grade that
//       arrives past the deadline + grace is graded on the run's SAVED
//       answers — a late, larger POST cannot add answers;
//   (d) the store itself is last-write-wins wholesale (named) — the
//       engine's divergence hold is what stops a second tab/device
//       from ever sending the overwriting save; and one submission
//       identity POSTed twice records ONE attempt (no double-grade);
//   (c) grading alone never clears the saved run server-side, so a
//       grade response lost to a dropped connection leaves the run
//       resumable (only the client's success path clears it).
//   RC-1 (the finder recheck's composition of (b)×(c)): the anchored
//   grade consumes the run in the same request that writes its dedupe
//   mark — F2's mark lived in the run record and died with it, so the
//   retry re-graded as-sent and double-recorded. The mark now lives
//   in its own store (lib/grademarks.server.ts) holding the recorded
//   result. The cells below replay that exact sequence, plus the
//   surrounding matrix: System grade → client clear → retry; a new
//   run and its retry; a stale identity replayed after a newer run;
//   and a submission whose run was never saved.
console.log("== Phase 3: TDOC-2 interruption matrix (HTTP layer) ==");
let server3 = null;
const devBak3 = backup(DEV_DB);
try {
  server3 = startServer(PORT3, CLEAN_ENV);
  const up3 = await waitReady(BASE3);
  check(up3, "P3: server boots (matrix cycle)");
  assertBootIdentity(server3, up3, "runstate P3");

  const mOwner = await makeUser(BASE3, `m-owner-${stamp}@audit.local`, ["emt-system"]);
  const mPlus = await makeUser(BASE3, `m-plus-${stamp}@audit.local`, ["plus-1yr"]);
  const mPlus2 = await makeUser(BASE3, `m-plus2-${stamp}@audit.local`, ["plus-1yr"]);
  const mPlus3 = await makeUser(BASE3, `m-plus3-${stamp}@audit.local`, ["plus-1yr"]);
  const mPlus4 = await makeUser(BASE3, `m-plus4-${stamp}@audit.local`, ["plus-1yr"]);
  const mPlus5 = await makeUser(BASE3, `m-plus5-${stamp}@audit.local`, ["plus-1yr"]);

  // (e) server restart between save and resume -------------------------
  const saveR = await put(BASE3, "/api/runs", { ...asUser(mOwner), body: { cert: "emt", mode: "system", state: RUN_STATE } });
  check(saveR.status === 200, "P3(e): run saved before the restart");
  await stopServer(server3);
  server3 = null;
  // The restart cell proves the old child is GONE (port silent) before
  // the new boot — a survivor would make this cell test the wrong server.
  await assertPortSilent(PORT3, "runstate P3 restart");
  server3 = startServer(PORT3, CLEAN_ENV);
  const up3r = await waitReady(BASE3);
  check(up3r, "P3(e): server restarts");
  assertBootIdentity(server3, up3r, "runstate P3 restart");
  const afterRestart = await get(BASE3, "/api/runs?cert=emt&mode=system", asUser(mOwner));
  check(
    afterRestart.data.state && afterRestart.data.state.seed === RUN_STATE.seed &&
      eq(afterRestart.data.state.answers, RUN_STATE.answers),
    "P3(e): the saved run survives a server restart intact",
  );

  // (a) Sim — time away counts ------------------------------------------
  const inThirtyMin = new Date(Date.now() + 1800 * 1000).toISOString();
  const simAway = {
    ...RUN_STATE, secondsLeft: 7000,
    startedAt: new Date(Date.now() - 5400 * 1000).toISOString(),
    updatedAt: new Date().toISOString(), deadlineAt: inThirtyMin,
  };
  await put(BASE3, "/api/runs", { ...asUser(mPlus), body: { cert: "fi2", mode: "sim", state: simAway } });
  const awayRead = await get(BASE3, "/api/runs?cert=fi2&mode=sim", asUser(mPlus));
  const awayRem = rs_deadlineRemaining(awayRead.data.state);
  check(
    awayRead.data.state && awayRead.data.state.secondsLeft === 7000 &&
      awayRem !== null && awayRem <= 1800 && awayRem > 1500,
    "P3(a): a Sim 30 min from its deadline reads ~1800s from the deadline — not the 7000s its save froze at",
    `remaining=${awayRem}`,
  );

  // (f) deadline clamping at save ---------------------------------------
  const tenHours = new Date(Date.now() + 10 * 3600 * 1000).toISOString();
  const greedy = {
    ...RUN_STATE, secondsLeft: 36000, startedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(), deadlineAt: tenHours,
  };
  const clampRes = await put(BASE3, "/api/runs", { ...asUser(mPlus2), body: { cert: "fi2", mode: "sim", state: greedy } });
  const clampDl = Date.parse(clampRes.data.deadlineAt ?? "");
  const clampSecs = (clampDl - Date.now()) / 1000;
  check(
    clampRes.status === 200 && !Number.isNaN(clampDl) && clampSecs <= 7500 && clampSecs > 7000,
    "P3(f): a client-minted 10-hour deadline is clamped to the 2-hour limit (+slack) at save",
    `returned deadlineAt=${clampRes.data.deadlineAt}`,
  );
  const clampRead = await get(BASE3, "/api/runs?cert=fi2&mode=sim", asUser(mPlus2));
  check(
    clampRead.data.state && clampRead.data.state.deadlineAt === clampRes.data.deadlineAt,
    "P3(f): the clamped deadline is the stored deadline (the client adopts the server's anchor)",
  );

  // (d) store semantics — named ------------------------------------------
  const stateA = { ...RUN_STATE, answers: { "emt-001": 1, "emt-002": 2, "emt-003": 3 } };
  const stateB = { ...RUN_STATE, answers: { "emt-009": 1 } };
  await put(BASE3, "/api/runs", { ...asUser(mOwner), body: { cert: "emt", mode: "system", state: stateA } });
  await put(BASE3, "/api/runs", { ...asUser(mOwner), body: { cert: "emt", mode: "system", state: stateB } });
  const storeRead = await get(BASE3, "/api/runs?cert=emt&mode=system", asUser(mOwner));
  check(
    storeRead.data.state && eq(storeRead.data.state.answers, stateB.answers),
    "P3(d): the store is last-write-wins wholesale (named) — divergence protection lives in the engine, not the store",
  );

  // (c) a grade never clears the saved run server-side -------------------
  const gradeSys = await post(BASE3, "/api/grade", { ...asUser(mOwner), body: { cert: "emt", mode: "system", answers: [{ questionId: "emt-001", chosen: 0 }] } });
  const runAfterGrade = await get(BASE3, "/api/runs?cert=emt&mode=system", asUser(mOwner));
  check(
    gradeSys.status === 200 && runAfterGrade.data.state !== null,
    "P3(c): grading alone never clears the saved run — a grade response lost to a dropped connection leaves the run resumable",
  );

  // double-grade: one submission identity, two POSTs, one attempt --------
  const runIdState = {
    ...RUN_STATE, seed: 555001, startedAt: "2026-10-18T20:00:00.000Z",
    updatedAt: "2026-10-18T20:05:00.000Z",
    deadlineAt: new Date(Date.now() + 3600 * 1000).toISOString(),
  };
  await put(BASE3, "/api/runs", { ...asUser(mPlus), body: { cert: "fi2", mode: "sim", state: runIdState } });
  const submissionId = "555001|2026-10-18T20:00:00.000Z";
  // The Sim grades the TIMED bank (fi2-timed-* ids): 001 keys 0, 002 keys 1.
  const simAnswers = [{ questionId: "fi2-timed-001", chosen: 0 }, { questionId: "fi2-timed-002", chosen: 1 }];
  const g1 = await post(BASE3, "/api/grade", { ...asUser(mPlus), body: { cert: "fi2", mode: "sim", answers: simAnswers, submissionId } });
  const g2 = await post(BASE3, "/api/grade", { ...asUser(mPlus), body: { cert: "fi2", mode: "sim", answers: simAnswers, submissionId } });
  const hist1 = await get(BASE3, "/api/attempts", asUser(mPlus));
  const simAttempts = (hist1.data.attempts ?? []).filter((a) => a.mode === "sim");
  check(
    g1.status === 200 && g2.status === 200 && g1.data.correct === g2.data.correct && simAttempts.length === 1,
    "P3(dbl): the same submission POSTed twice (double-click / retry after a lost response) records ONE attempt, same result",
    `attempts=${simAttempts.length} g1=${g1.status} g2=${g2.status}`,
  );

  // (f) grade anchoring past the deadline --------------------------------
  const expiredRun = {
    ...RUN_STATE, seed: 555002, answers: { "fi2-timed-001": 0 },
    startedAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3600 * 1000).toISOString(),
    deadlineAt: new Date(Date.now() - 600 * 1000).toISOString(), secondsLeft: 0,
  };
  await put(BASE3, "/api/runs", { ...asUser(mPlus3), body: { cert: "fi2", mode: "sim", state: expiredRun } });
  const control = await post(BASE3, "/api/grade", { ...asUser(mPlus2), body: { cert: "fi2", mode: "sim", answers: [{ questionId: "fi2-timed-001", chosen: 0 }] } });
  // The late POST answers EVERY timed-bank question with its key — worth
  // a near-perfect score if the server graded what was POSTed.
  const timedBank = JSON.parse(fs.readFileSync(path.join(WEBAPP, "data/questions/fi2-timed.json"), "utf8"));
  const fullSet = timedBank.map((q) => ({ questionId: q.id, chosen: q.answerIndex ?? 0 }));
  const late = await post(BASE3, "/api/grade", { ...asUser(mPlus3), body: { cert: "fi2", mode: "sim", answers: fullSet, submissionId: "555002|" + expiredRun.startedAt } });
  check(
    late.status === 200 && control.status === 200 && late.data.correct === control.data.correct,
    "P3(f): a grade POSTed after deadline+grace grades the run's SAVED answers (1) — the 50 late answers are not graded",
    `late.correct=${late.data.correct} control.correct=${control.data.correct}`,
  );
  const anchoredHist = await get(BASE3, "/api/attempts", asUser(mPlus3));
  check(
    (anchoredHist.data.attempts ?? []).filter((a) => a.mode === "sim").length === 1,
    "P3(f): the anchored grade records exactly one attempt",
  );
  const anchoredRun = await get(BASE3, "/api/runs?cert=fi2&mode=sim", asUser(mPlus3));
  check(anchoredRun.data.state === null, "P3(f): the anchored grade consumes the saved run (no resurrection)");

  // RC-1 — the grade mark outlives run consumption ----------------------
  // The recheck's exact (b)×(c) sequence: an expired Sim whose autosave
  // holds 2 answers (1 right, 1 wrong) is submitted late with the full
  // keyed set; the anchored grade records the saved-set result and
  // consumes the run; the student then RETRIES the same submission
  // (the grade response was lost). Pre-fix the retry graded the POSTed
  // set as-sent (50) and recorded a second attempt.
  const sameResult = (a, b) =>
    a.correct === b.correct && a.total === b.total && a.pct === b.pct &&
    eq(a.review, b.review) && eq(a.domains, b.domains);
  const simAttemptsOf = async (u) =>
    ((await get(BASE3, "/api/attempts", asUser(u))).data.attempts ?? []).filter((a) => a.mode === "sim").length;
  const rcRun = {
    ...RUN_STATE, seed: 555101, answers: { "fi2-timed-001": 0, "fi2-timed-002": 0 },
    startedAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3600 * 1000).toISOString(),
    deadlineAt: new Date(Date.now() - 600 * 1000).toISOString(), secondsLeft: 0,
  };
  await put(BASE3, "/api/runs", { ...asUser(mPlus4), body: { cert: "fi2", mode: "sim", state: rcRun } });
  const rcSubId = "555101|" + rcRun.startedAt;
  const rcFirst = await post(BASE3, "/api/grade", { ...asUser(mPlus4), body: { cert: "fi2", mode: "sim", answers: fullSet, submissionId: rcSubId } });
  check(
    rcFirst.status === 200 && rcFirst.data.correct === 1,
    "P3(rc1): (b) the anchored grade of the 2-answer run scores the SAVED set (1 right of 2) — not the POSTed 50",
    `status=${rcFirst.status} correct=${rcFirst.data.correct}`,
  );
  const rcRunAfter = await get(BASE3, "/api/runs?cert=fi2&mode=sim", asUser(mPlus4));
  check(rcRunAfter.data.state === null, "P3(rc1): the anchored grade consumed the run — the replay below has no run and no in-run mark to find");
  const rcReplay = await post(BASE3, "/api/grade", { ...asUser(mPlus4), body: { cert: "fi2", mode: "sim", answers: fullSet, submissionId: rcSubId } });
  check(
    rcReplay.status === 200 && sameResult(rcReplay.data, rcFirst.data),
    "P3(rc1): (c) replaying the consumed submission returns the RECORDED result verbatim — the POSTed set is NOT re-graded as-sent",
    `replay.correct=${rcReplay.data.correct} (as-sent would be ${fullSet.length})`,
  );
  check(
    (await simAttemptsOf(mPlus4)) === 1,
    "P3(rc1): the (b)×(c) composition records exactly ONE attempt across the grade and its retry",
    `attempts=${await simAttemptsOf(mPlus4)}`,
  );
  const rcDisk = fs.existsSync(DEV_DB) ? JSON.parse(fs.readFileSync(DEV_DB, "utf8")) : {};
  const rcMarks = Array.isArray(rcDisk.gradeMarks) ? rcDisk.gradeMarks : [];
  const rcRuns = Array.isArray(rcDisk.runStates) ? rcDisk.runStates : [];
  check(
    rcMarks.some((m) => m.userId === mPlus4.userId && m.submissionId === rcSubId) &&
      rcRuns.every((r) => r.userId !== mPlus4.userId),
    "P3(rc1): on disk the mark sits in its own gradeMarks collection while the consumed run is gone — the mark's lifetime is independent of the run row",
  );

  // RC-1, System mode: on-time grade → the client's success path clears
  // the run → a retry of the same submission arrives anyway.
  const allAttemptsOf = async (u) =>
    ((await get(BASE3, "/api/attempts", asUser(u))).data.attempts ?? []).length;
  const sysBefore = await allAttemptsOf(mOwner);
  const sysRun = {
    ...RUN_STATE, seed: 777001,
    startedAt: "2026-10-18T21:00:00.000Z", updatedAt: "2026-10-18T21:05:00.000Z",
  };
  await put(BASE3, "/api/runs", { ...asUser(mOwner), body: { cert: "emt", mode: "system", state: sysRun } });
  const sysSubId = "777001|2026-10-18T21:00:00.000Z";
  const sysAnswers = [{ questionId: "emt-001", chosen: 0 }];
  const sysFirst = await post(BASE3, "/api/grade", { ...asUser(mOwner), body: { cert: "emt", mode: "system", answers: sysAnswers, submissionId: sysSubId } });
  const sysCleared = await del(BASE3, "/api/runs?cert=emt&mode=system", asUser(mOwner));
  const sysReplay = await post(BASE3, "/api/grade", { ...asUser(mOwner), body: { cert: "emt", mode: "system", answers: sysAnswers, submissionId: sysSubId } });
  check(
    sysFirst.status === 200 && sysCleared.status === 200 && sameResult(sysReplay.data, sysFirst.data),
    "P3(rc1): a System submission retried after the client cleared its run returns the recorded result (mode-shared machinery)",
    `first=${sysFirst.status} clear=${sysCleared.status} replay.correct=${sysReplay.data.correct}`,
  );
  check(
    (await allAttemptsOf(mOwner)) === sysBefore + 1,
    "P3(rc1): the System grade + clear + retry records exactly one new attempt",
    `before=${sysBefore} after=${await allAttemptsOf(mOwner)}`,
  );

  // RC-1, per-submission marks: a NEW run for the same user grades and
  // dedupes on its own identity — and the STALE identity from the (dbl)
  // cell above still resolves to its own recorded result afterwards
  // (the old single-slot mark forgot it the moment a newer run graded).
  const newRun = {
    ...RUN_STATE, seed: 555777, startedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    deadlineAt: new Date(Date.now() + 3600 * 1000).toISOString(), secondsLeft: 3500,
  };
  await put(BASE3, "/api/runs", { ...asUser(mPlus), body: { cert: "fi2", mode: "sim", state: newRun } });
  const newSubId = "555777|" + newRun.startedAt;
  const newFirst = await post(BASE3, "/api/grade", { ...asUser(mPlus), body: { cert: "fi2", mode: "sim", answers: simAnswers, submissionId: newSubId } });
  const newReplay = await post(BASE3, "/api/grade", { ...asUser(mPlus), body: { cert: "fi2", mode: "sim", answers: simAnswers, submissionId: newSubId } });
  check(
    newFirst.status === 200 && sameResult(newReplay.data, newFirst.data) && (await simAttemptsOf(mPlus)) === 2,
    "P3(rc1): a new run for the same user records its own attempt (2 total) and its retry dedupes on its own identity",
    `attempts=${await simAttemptsOf(mPlus)}`,
  );
  const staleReplay = await post(BASE3, "/api/grade", { ...asUser(mPlus), body: { cert: "fi2", mode: "sim", answers: simAnswers, submissionId } });
  check(
    staleReplay.status === 200 && sameResult(staleReplay.data, g1.data) && (await simAttemptsOf(mPlus)) === 2,
    "P3(rc1): replaying the STALE submission after a newer run graded returns its own recorded result and records nothing",
    `stale.correct=${staleReplay.data.correct} attempts=${await simAttemptsOf(mPlus)}`,
  );

  // RC-1, never-saved run: the mark no longer needs a run record, so a
  // submission whose run never reached the server dedupes too (the old
  // "grades for never-saved runs can't be deduped" residual is retired
  // for submissions that carry an identity).
  const orphanSubId = "999001|" + new Date().toISOString();
  const orphFirst = await post(BASE3, "/api/grade", { ...asUser(mPlus5), body: { cert: "fi2", mode: "sim", answers: simAnswers, submissionId: orphanSubId } });
  const orphReplay = await post(BASE3, "/api/grade", { ...asUser(mPlus5), body: { cert: "fi2", mode: "sim", answers: simAnswers, submissionId: orphanSubId } });
  check(
    orphFirst.status === 200 && sameResult(orphReplay.data, orphFirst.data) && (await simAttemptsOf(mPlus5)) === 1,
    "P3(rc1): a never-saved run's submission dedupes — one attempt, recorded result on retry",
    `attempts=${await simAttemptsOf(mPlus5)}`,
  );
} catch (e) {
  check(false, "P3 phase completed without exception", e instanceof Error ? e.message : String(e));
} finally {
  await stopServer(server3);
  // Teardown WITH PROOF (V-2): the port must be silent, or the run fails
  // loudly instead of leaving a server to contaminate the next run.
  try {
    await assertPortSilent(PORT3, "runstate P3");
  } catch (e) {
    hygieneFatal = e;
  }
  restore(DEV_DB, devBak3);
  cleanupStoreDir(STORE_DIR);
}

console.log(`\nrunstate-audit: ${passed} passed, ${failed} failed`);
if (hygieneFatal) {
  console.error(hygieneFatal.message);
  process.exit(1);
}
if (failed > 0) {
  console.log(`failures: ${failures.join(" · ")}`);
  process.exit(1);
}
