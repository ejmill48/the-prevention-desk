#!/usr/bin/env node
/**
 * test-access.mjs — the access-path tail-run. RE-AUTHORED Oct 27, 2026
 * under the §5 rebuild charge in
 * files/test-access.mjs - Whereabouts Accounting - 2026-10-27.md.
 *
 * HONESTY STATEMENT (part of the instrument, not boilerplate): the
 * original file under this name survives NOWHERE in the estate — never
 * committed, absent from every tree, lane copy, and the trash — and no
 * record specifies its assertions, its count, or its last green run
 * (the accounting's §3; QA's provenance annotation on the QA Scorecard
 * marks the in-session "172/0" attributions REPORTED, PROVENANCE
 * UNESTABLISHED). This file is therefore NEW WORK under a ruling, not
 * a recovered original: it claims no continuity beyond the name, the
 * tail-run role (the customary last harness run of a merge's in-tree
 * confirmation — QA-44), and the access-path subject. Its assertion
 * set is derived, sentence by sentence, in
 * files/test-access.mjs - Rebuild (Section 5 Charge) - Build and
 * Self-Proof Record - 2026-10-27.md (§2 S-1…S-7, §3). It proves
 * itself on its runs, like any new instrument (QA's standard).
 *
 * WHAT IT PROVES — the graded-run access matrix, exercised over HTTP
 * against a booted dev rig (the estate's standard posture:
 * GATE_ENABLED=0, PD_DEV_ROUTES=1, isolated PD_DEVDB_DIR), through the
 * dev seam exactly as a member's browser presents it (pd_session +
 * pd_ent cookies; lib/entitlements.server.ts):
 *   · /api/runs — canSystem per cert (all six) + canSim, per fixture
 *     account: 200 where the predicate opens, 403 where it refuses,
 *     401 signed-out, 400 on bad targets.
 *   · /api/grade — the same gates at the grading seam (the boundary
 *     that keeps the paid banks' keys server-side), plus the free
 *     surfaces: sample grades for anyone, simtaste is members-only.
 *   · the pages — the system page's locknote/full-bank faces and the
 *     sim page's locknote, per account.
 * Fixture accounts are hand-written entitlement row sets, one per
 * clause of lib/entitlements.ts canAccessSystem / canAccessSim (own
 * system · own upgrade · own kit · EMT bundle family · Systems
 * Bundle / Career Track scoping · PLUS · All-Access · the CFI fence)
 * plus the named negatives (guides alone, a Crew pack, an expired
 * row, a not-yet-started row). Expected values are the spec; every
 * divergence is reported as a failure, never tuned away.
 *
 * Usage: node scripts/test-access.mjs
 * Prereq: `npm run build` has run. Exit 1 on any failure.
 *
 * HARNESS HYGIENE (see scripts/harness-hygiene.mjs): pid-derived port
 * in the 5300 block (PD_TEST_ACCESS_PORT pinnable — a NEW block; the
 * hygiene header's map does not list this battery yet, GAP G-2 in the
 * build record); preflight refusal; boot identity asserted; teardown
 * proves the port silent; the dev store is a per-run isolated
 * directory (PD_DEVDB_DIR).
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  acquireBatteryLocks,
  assertBootIdentity,
  assertPortSilent,
  batteryPort,
  cleanupStoreDir,
  hygienePreflight,
  isolatedStoreDir,
  sleep,
} from "./harness-hygiene.mjs";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STORE_DIR = isolatedStoreDir("test-access");
const PORT = batteryPort("PD_TEST_ACCESS_PORT", 5300, 97);
const BASE = `http://127.0.0.1:${PORT}`;
const stamp = Date.now();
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

const CERTS = ["ff1", "ff2", "emt", "fi1", "fi2", "cfi"];
const ACTIVE = { startsAt: "2026-01-01T00:00:00.000Z", expiresAt: null };
const row = (slug, extra = {}) => ({
  id: `ta-${slug}`,
  userId: "ta-user",
  productSlug: slug,
  source: "purchase",
  orderId: `ta-order-${slug}`,
  ...ACTIVE,
  ...extra,
});

/** The fixture accounts. `sys` = the certs whose Exam System the
 *  account's rows must OPEN (hand-derived from lib/entitlements.ts);
 *  `sim` = canAccessSim (PLUS or All-Access), which also gates cite. */
const ACCOUNTS = [
  { name: "free account (no rows)", rows: [], sys: [], sim: false },
  { name: "fi1-system owner", rows: [row("fi1-system")], sys: ["fi1"], sim: false },
  { name: "fi1-system-upgrade holder (a row in hand opens)", rows: [row("fi1-system-upgrade")], sys: ["fi1"], sim: false },
  { name: "ff1-system owner", rows: [row("ff1-system")], sys: ["ff1"], sim: false },
  { name: "ff2-system owner", rows: [row("ff2-system")], sys: ["ff2"], sim: false },
  { name: "emt-system owner", rows: [row("emt-system")], sys: ["emt"], sim: false },
  { name: "cfi-system owner (own row opens under the CFI fence)", rows: [row("cfi-system")], sys: ["cfi"], sim: false },
  { name: "fi2 Exam Room Kit owner", rows: [row("fi2-exam-room-kit")], sys: ["fi2"], sim: false },
  { name: "ff1 Exam Room Kit owner", rows: [row("ff1-exam-room-kit")], sys: ["ff1"], sim: false },
  { name: "emt Voucher Bundle owner", rows: [row("emt-voucher-bundle")], sys: ["emt"], sim: false },
  { name: "emt Full-Boat Bundle owner", rows: [row("emt-full-boat-bundle")], sys: ["emt"], sim: false },
  { name: "Systems Bundle owner (FI-I/FI-II + FF-I, Nov 1 widening)", rows: [row("systems-bundle")], sys: ["ff1", "fi1", "fi2"], sim: false },
  { name: "Career Track owner (FI-I/FI-II + FF-I, Nov 1 widening)", rows: [row("career-track")], sys: ["ff1", "fi1", "fi2"], sim: false },
  { name: "PLUS member (plus-1yr) — every cert but CFI (the fence)", rows: [row("plus-1yr")], sys: ["ff1", "ff2", "emt", "fi1", "fi2"], sim: true },
  { name: "All-Access owner — every cert but CFI (the fence)", rows: [row("all-access")], sys: ["ff1", "ff2", "emt", "fi1", "fi2"], sim: true },
  { name: "Guides Bundle owner (guides open no system)", rows: [row("guides-bundle")], sys: [], sim: false },
  { name: "fi1-guide owner alone (no system)", rows: [row("fi1-guide")], sys: [], sim: false },
  { name: "Crew-5 buyer (seats are other people's)", rows: [row("crew-5")], sys: [], sim: false },
  { name: "EXPIRED fi1-system row", rows: [row("fi1-system", { expiresAt: "2020-01-01T00:00:00.000Z" })], sys: [], sim: false },
  { name: "NOT-YET-STARTED fi1-system row", rows: [row("fi1-system", { startsAt: "2999-01-01T00:00:00.000Z" })], sys: [], sim: false },
];

const b64url = (v) => Buffer.from(JSON.stringify(v), "utf8").toString("base64url");
function cookieFor(acct, idx) {
  const session = "pd_session=" + b64url({ id: `ta-user-${idx}`, email: `ta-${idx}@example.com` });
  return `${session}; pd_ent=${b64url(acct.rows)}`;
}

async function call(method, p, cookie, body) {
  const res = await fetch(`${BASE}${p}`, {
    method,
    headers: {
      ...(body !== undefined ? { "content-type": "application/json" } : {}),
      ...(cookie ? { cookie } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = {};
  try {
    data = JSON.parse(text);
  } catch {
    /* HTML pages — text checks apply */
  }
  return { status: res.status, data, text };
}

function firstSingleId(file) {
  const bank = JSON.parse(fs.readFileSync(path.join(WEBAPP, "data", "questions", file), "utf8"));
  // Single-answer items only: TEI items carry a `type` and the -1
  // answerIndex sentinel (lib/tei.ts) — excluded on both markers
  // (the upgrade-access-audit selection rule).
  const q = bank.find((x) => typeof x.answerIndex === "number" && x.answerIndex >= 0 && !x.type);
  return q?.id;
}

const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  GATE_ENABLED: "0",
  PD_DEV_ROUTES: "1",
};

function startServer() {
  const child = spawn("npx", ["next", "start", "-p", String(PORT)], {
    cwd: WEBAPP,
    env: { ...process.env, PD_DEVDB_DIR: STORE_DIR, ...CLEAN_ENV },
    stdio: "pipe",
    detached: true,
  });
  child.stderr.on("data", (d) => {
    const s = String(d);
    if (/error/i.test(s)) process.stderr.write(`[server] ${s}`);
  });
  return child;
}
async function waitReady(tries = 90) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(`${BASE}/`);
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

console.log("test-access.mjs — re-authored 2026-10-27 (§5 rebuild); the assertion set is new work, derived in the build record.");

let server = null;
acquireBatteryLocks(WEBAPP, "test-access");
await hygienePreflight([PORT], "set PD_TEST_ACCESS_PORT to a free port");
try {
  server = startServer();
  const up = await waitReady();
  check(up, "server up (dev store, landed build)");
  assertBootIdentity(server, up, "test-access");
  if (!up) throw new Error("server never came up — aborting the matrix");

  // ---------------------------------------------------------------------
  console.log("== Runs matrix — /api/runs (canSystem per cert · canSim) ==");
  for (const [idx, acct] of ACCOUNTS.entries()) {
    const cookie = cookieFor(acct, idx);
    for (const cert of CERTS) {
      const want = acct.sys.includes(cert) ? 200 : 403;
      const r = await call("GET", `/api/runs?cert=${cert}&mode=system`, cookie);
      check(r.status === want, `${acct.name}: runs system ${cert} → ${want}`, `got ${r.status}`);
    }
    const wantSim = acct.sim ? 200 : 403;
    const rs = await call("GET", "/api/runs?cert=fi2&mode=sim", cookie);
    check(rs.status === wantSim, `${acct.name}: runs sim fi2 → ${wantSim}`, `got ${rs.status}`);
  }

  // ---------------------------------------------------------------------
  console.log("== Grade gates — /api/grade (the key-keeping boundary) ==");
  for (const [idx, acct] of ACCOUNTS.entries()) {
    const cookie = cookieFor(acct, idx);
    const openCert = CERTS.find((c) => acct.sys.includes(c));
    const closedCert = CERTS.find((c) => !acct.sys.includes(c));
    if (openCert) {
      const g = await call("POST", "/api/grade", cookie, {
        cert: openCert,
        mode: "system",
        answers: [{ questionId: firstSingleId(`${openCert}.json`), chosen: 0 }],
        submissionId: `ta-${idx}-sys-open-${stamp}`,
      });
      check(
        g.status === 200 && typeof g.data.pct === "number",
        `${acct.name}: grade system ${openCert} grades (200)`,
        `got ${g.status}`,
      );
    }
    if (closedCert) {
      const g = await call("POST", "/api/grade", cookie, {
        cert: closedCert,
        mode: "system",
        answers: [{ questionId: firstSingleId(`${closedCert}.json`), chosen: 0 }],
        submissionId: `ta-${idx}-sys-closed-${stamp}`,
      });
      check(g.status === 403, `${acct.name}: grade system ${closedCert} refuses (403)`, `got ${g.status}`);
    }
    const gs = await call("POST", "/api/grade", cookie, {
      cert: "fi2",
      mode: "sim",
      answers: [{ questionId: firstSingleId("fi2-timed.json"), chosen: 0 }],
      submissionId: `ta-${idx}-sim-${stamp}`,
    });
    check(
      acct.sim ? gs.status === 200 && typeof gs.data.pct === "number" : gs.status === 403,
      `${acct.name}: grade sim fi2 → ${acct.sim ? "grades (200)" : "refuses (403)"}`,
      `got ${gs.status}`,
    );
    const gc = await call("POST", "/api/grade", cookie, {
      cert: "fi1",
      mode: "cite",
      answers: [{ questionId: firstSingleId("fi1.json"), chosen: 0 }],
      submissionId: `ta-${idx}-cite-${stamp}`,
    });
    check(
      acct.sim ? gc.status === 200 && typeof gc.data.pct === "number" : gc.status === 403,
      `${acct.name}: grade cite fi1 → ${acct.sim ? "grades (200)" : "refuses (403)"} (cite rides canSim)`,
      `got ${gc.status}`,
    );
  }

  // ---------------------------------------------------------------------
  console.log("== Pages — the member-facing faces ==");
  for (const [idx, acct] of ACCOUNTS.entries()) {
    const cookie = cookieFor(acct, idx);
    const openCert = CERTS.find((c) => acct.sys.includes(c));
    const closedCert = CERTS.find((c) => !acct.sys.includes(c));
    if (openCert) {
      const p = await call("GET", `/practice/${openCert}/system`, cookie);
      check(
        p.status === 200 && !p.text.includes("locknote") && p.text.includes("full bank"),
        `${acct.name}: /practice/${openCert}/system serves the full bank (no locknote)`,
        `status ${p.status}`,
      );
    }
    if (closedCert) {
      const p = await call("GET", `/practice/${closedCert}/system`, cookie);
      check(
        p.status === 200 && p.text.includes("locknote"),
        `${acct.name}: /practice/${closedCert}/system stays locked (locknote, zero question data)`,
        `status ${p.status}`,
      );
    }
    const ps = await call("GET", "/practice/fi2/sim", cookie);
    check(
      ps.status === 200 && (acct.sim ? !ps.text.includes("locknote") : ps.text.includes("locknote")),
      `${acct.name}: /practice/fi2/sim ${acct.sim ? "opens" : "stays locked"} (canSim face)`,
      `status ${ps.status}`,
    );
  }

  // ---------------------------------------------------------------------
  console.log("== Free surfaces · signed-out · bad targets · seam hardening ==");
  const freeCookie = cookieFor(ACCOUNTS[0], 0);
  const out1 = await call("GET", "/api/runs?cert=fi1&mode=system", null);
  check(out1.status === 401, "signed-out: runs read → 401", `got ${out1.status}`);
  const out2 = await call("POST", "/api/grade", null, {
    cert: "fi1",
    mode: "system",
    answers: [{ questionId: firstSingleId("fi1.json"), chosen: 0 }],
    submissionId: `ta-out-sys-${stamp}`,
  });
  check(out2.status === 403, "signed-out: grade system → 403 (the gate reads the access shape, no rows = no access)", `got ${out2.status}`);
  const out3 = await call("POST", "/api/grade", null, {
    cert: "fi2",
    mode: "simtaste",
    answers: [{ questionId: firstSingleId("fi2-timed.json"), chosen: 0 }],
    submissionId: `ta-out-taste-${stamp}`,
  });
  check(out3.status === 401, "signed-out: grade simtaste → 401 (the taste is a member surface)", `got ${out3.status}`);
  const out4 = await call("POST", "/api/grade", null, {
    cert: "fi1",
    mode: "sample",
    answers: [{ questionId: firstSingleId("fi1.json"), chosen: 0 }],
    submissionId: `ta-out-sample-${stamp}`,
  });
  check(out4.status === 200, "signed-out: grade sample → 200 (the free sample grades for anyone)", `got ${out4.status}`);
  const fs1 = await call("POST", "/api/grade", freeCookie, {
    cert: "fi1",
    mode: "sample",
    answers: [{ questionId: firstSingleId("fi1.json"), chosen: 0 }],
    submissionId: `ta-free-sample-${stamp}`,
  });
  check(fs1.status === 200 && typeof fs1.data.pct === "number", "free account: grade sample grades (200)", `got ${fs1.status}`);
  const fs2 = await call("POST", "/api/grade", freeCookie, {
    cert: "fi2",
    mode: "simtaste",
    answers: [{ questionId: firstSingleId("fi2-timed.json"), chosen: 0 }],
    submissionId: `ta-free-taste-${stamp}`,
  });
  check(fs2.status === 200, "free account: grade simtaste → 200 (members taste free)", `got ${fs2.status}`);
  const bad1 = await call("GET", "/api/runs?cert=nope&mode=system", freeCookie);
  check(bad1.status === 400, "bad target: runs with an unknown cert → 400", `got ${bad1.status}`);
  const bad2 = await call("GET", "/api/runs?cert=fi1&mode=sim", freeCookie);
  check(bad2.status === 400, "bad target: runs sim for FI-I → 400 (the Sim exists for FI-II only)", `got ${bad2.status}`);
  const bad3 = await call("POST", "/api/grade", freeCookie, {
    cert: "emt",
    mode: "cite",
    answers: [{ questionId: firstSingleId("emt.json"), chosen: 0 }],
    submissionId: `ta-bad-cite-${stamp}`,
  });
  check(bad3.status === 400, "bad target: grade cite for EMT → 400 (cite exists for FI-I/FI-II only)", `got ${bad3.status}`);
  const malformed =
    "pd_session=" + b64url({ id: "ta-malformed", email: "ta-malformed@example.com" }) +
    "; pd_ent=" + b64url({ not: "an array" });
  const mh = await call("GET", "/api/runs?cert=fi1&mode=system", malformed);
  check(mh.status === 403, "seam hardening: a non-array pd_ent degrades to no entitlements (403, never a 500)", `got ${mh.status}`);
  const garbage = await call("GET", "/api/runs?cert=fi1&mode=system", "pd_session=%%%not-a-session");
  check(garbage.status === 401, "seam hardening: a garbage pd_session is a signed-out visitor (401)", `got ${garbage.status}`);
} finally {
  await stopServer(server);
  try {
    await assertPortSilent(PORT, "test-access");
  } catch (e) {
    hygieneFatal = e;
  }
  cleanupStoreDir(STORE_DIR);
}

console.log(`\nTEST-ACCESS: ${passed} passed, ${failed} failed`);
if (hygieneFatal) {
  console.error(hygieneFatal.message);
  process.exit(1);
}
if (failures.length) {
  console.log("failures:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
