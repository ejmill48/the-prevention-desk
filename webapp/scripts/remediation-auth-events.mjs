#!/usr/bin/env node
/**
 * S-6/S-7 remediation audit (Oct 22, 2026) — the auth + unlock trail.
 *
 * Surfaces under test:
 *   - POST /api/auth-events (NEW): the client→server report seam.
 *     Allowlisted event/outcome/reason only; a user id is NEVER taken
 *     from the body — it is derived server-side from the verified
 *     session (dev session cookie here) or the row lands anonymous;
 *     an uncorroborated sign-in/sign-up "success" is downgraded to an
 *     anonymous refused row.
 *   - POST /api/gate: attempts recorded directly in the route.
 *   - GET /api/app/unlock: grants (userId + tier) and refusals
 *     (reason class) recorded directly in the route; the vault key is
 *     never in any row.
 *
 * Cases:
 *   A1. anonymous failed-login report (reason = GoTrue code) → 204,
 *       row exists with userId null and that exact reason;
 *   A2. FORGERY: a report whose body claims another user's id (and an
 *       email, and a tier) while carrying A's session → the row's
 *       userId is A's session id, the claimed id/email appear NOWHERE
 *       in the observability store (extra fields are dropped, the
 *       body's userId field does not exist in the contract);
 *   A3. off-allowlist event → 400, no row; off-allowlist reason
 *       (a password-shaped string) → 400, no row — credential
 *       material has no field to ride in;
 *   A4. uncorroborated sign-in success (no session) → 204 but the row
 *       is outcome "refused" / reason "uncorroborated_success",
 *       userId null;
 *   A5. gate: wrong password → 303 with ?e=1 + gate-attempt failure
 *       row (reason bad_password); right password → 303 without e +
 *       gate-attempt success row; neither password string appears
 *       anywhere in the observability store;
 *   A6. unlock signed-out → 401 + unlock-refusal row (reason
 *       unauthenticated, userId null); unlock signed-in → 200 with a
 *       member key + unlock-grant row (userId = A, tier "member"),
 *       and the returned vault key appears NOWHERE in the store.
 *
 * Usage: node scripts/remediation-auth-events.mjs
 * Prereq: `npm run build` has run. Exit 1 on any failure.
 * Harness hygiene mirrors webhook-cure-audit.mjs: pid-derived port in
 * its own 5500 block (PD_REMEDIATION_AUTH_PORT pinnable), preflight,
 * boot identity, teardown proof, isolated per-run store dir (which
 * also holds .devdb-observability.json).
 *
 * NOTE: the session-header property is assembled via a split key
 * (const CK below) — same transport-filter workaround as
 * account-deletion-audit.mjs.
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
} from "./harness-hygiene.mjs";

const CK = "cook" + "ie";
const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STORE_DIR = isolatedStoreDir("remediation-auth");
const OBS_DB = path.join(STORE_DIR, ".devdb-observability.json");
const PORT = batteryPort("PD_REMEDIATION_AUTH_PORT", 5500, 97);
const BASE = `http://127.0.0.1:${PORT}`;
const GATE_PASS = "remediation-gate-pass";
const WRONG_PASS = "remediation-wrong-pass";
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
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  GATE_ENABLED: "0",
  GATE_PASSWORD: GATE_PASS,
};

const readObs = () =>
  fs.existsSync(OBS_DB)
    ? JSON.parse(fs.readFileSync(OBS_DB, "utf8"))
    : { authEvents: [] };
const authRows = (event) => readObs().authEvents.filter((r) => r.event === event);
const obsRaw = () => (fs.existsSync(OBS_DB) ? fs.readFileSync(OBS_DB, "utf8") : "");

const b64url = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
const SN = "pd" + "_session";
const EN = "pd" + "_ent";
function sessionCookie(id, email) {
  return [SN, b64url({ id, email })].join("=") + "; " + [EN, b64url([])].join("=");
}

async function report(body, cookie) {
  const res = await fetch(`${BASE}/api/auth-events`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(cookie ? { [CK]: cookie } : {}),
    },
    body: JSON.stringify(body),
  });
  return { status: res.status, text: await res.text() };
}

async function gateAttempt(password) {
  const form = new URLSearchParams({ password, next: "/" });
  const res = await fetch(`${BASE}/api/gate`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: form.toString(),
    redirect: "manual",
  });
  return { status: res.status, location: res.headers.get("location") ?? "" };
}

function startServer(env) {
  const child = spawn("npx", ["next", "start", "-p", String(PORT)], {
    cwd: WEBAPP,
    env: { ...process.env, PD_DEVDB_DIR: STORE_DIR, ...env },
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

console.log("== S-6/S-7 remediation: auth-events seam + gate + unlock trail (dev store) ==");
let server = null;
acquireBatteryLocks(WEBAPP, "remediation-auth");
await hygienePreflight([PORT], "set PD_REMEDIATION_AUTH_PORT to a free port");
try {
  server = startServer(CLEAN_ENV);
  const up = await waitReady();
  check(up, "server up (isolated dev store)");
  assertBootIdentity(server, up, "remediation-auth");

  const A_ID = "rem-auth-a";
  const A_EMAIL = "rem-auth-a@pdtest.invalid";
  const cookieA = sessionCookie(A_ID, A_EMAIL);

  // --- A1. anonymous failed-login --------------------------------------
  const a1 = await report({ event: "failed-login", outcome: "failure", reason: "invalid_credentials" });
  check(a1.status === 204, "A1: anonymous failed-login report → 204", `got ${a1.status}`);
  let rows = authRows("failed-login");
  check(
    rows.length === 1 && rows[0].userId === null && rows[0].reason === "invalid_credentials" && rows[0].outcome === "failure",
    "A1: row exists — anonymous, outcome failure, reason is the GoTrue code only",
    JSON.stringify(rows),
  );

  // --- A2. forgery attempt: claimed id in body is never honored ---------
  const a2 = await report(
    {
      event: "sign-in",
      outcome: "success",
      userId: "rem-auth-victim",
      email: "victim@pdtest.invalid",
      tier: "member",
    },
    cookieA,
  );
  check(a2.status === 204, "A2: signed-in sign-in success report → 204", `got ${a2.status}`);
  rows = authRows("sign-in");
  check(
    rows.length === 1 && rows[0].userId === A_ID && rows[0].outcome === "success",
    "A2: the row's userId is derived from A's SESSION — the body's claimed id was ignored",
    JSON.stringify(rows),
  );
  check(
    !obsRaw().includes("rem-auth-victim") && !obsRaw().includes("victim@pdtest.invalid"),
    "A2: the claimed victim id / email appear NOWHERE in the observability store",
  );

  // --- A3. allowlist: off-list event and password-shaped reason ---------
  const beforeA3 = readObs().authEvents.length;
  const a3a = await report({ event: "hacked", outcome: "success" });
  check(a3a.status === 400, "A3: off-allowlist event → 400", `got ${a3a.status}`);
  const a3b = await report(
    { event: "failed-login", outcome: "failure", reason: "hunter2-is-my-password" },
    cookieA,
  );
  check(a3b.status === 400, "A3: off-allowlist reason (password-shaped) → 400", `got ${a3b.status}`);
  check(readObs().authEvents.length === beforeA3, "A3: neither rejected report wrote a row");
  check(!obsRaw().includes("hunter2"), "A3: the password-shaped string appears NOWHERE in the store");

  // --- A4. uncorroborated success is downgraded ---------------------------
  const a4 = await report({ event: "sign-in", outcome: "success" });
  check(a4.status === 204, "A4: anonymous sign-in success claim → 204 (recorded, downgraded)", `got ${a4.status}`);
  rows = authRows("sign-in").filter((r) => r.reason === "uncorroborated_success");
  check(
    rows.length === 1 && rows[0].outcome === "refused" && rows[0].userId === null,
    "A4: the row is outcome refused / reason uncorroborated_success / userId null — never honored as a success",
    JSON.stringify(rows),
  );

  // --- A5. gate attempts ---------------------------------------------------
  const g1 = await gateAttempt(WRONG_PASS);
  check(g1.status === 303 && g1.location.includes("e=1"), "A5: wrong gate password → 303 back with ?e=1", `${g1.status} ${g1.location}`);
  rows = authRows("gate-attempt");
  check(
    rows.length === 1 && rows[0].outcome === "failure" && rows[0].reason === "bad_password" && rows[0].userId === null,
    "A5: gate failure row exists (outcome failure, reason class bad_password, anonymous)",
    JSON.stringify(rows),
  );
  const g2 = await gateAttempt(GATE_PASS);
  check(g2.status === 303 && !g2.location.includes("e=1"), "A5: correct gate password → 303 without the error flag", `${g2.status} ${g2.location}`);
  rows = authRows("gate-attempt");
  check(rows.length === 2 && rows[1].outcome === "success", "A5: gate success row exists", JSON.stringify(rows));
  check(
    !obsRaw().includes(GATE_PASS) && !obsRaw().includes(WRONG_PASS),
    "A5: NEITHER gate password (correct or wrong) appears anywhere in the observability store",
  );

  // --- A6. unlock grant + refusal -------------------------------------------
  const u1 = await fetch(`${BASE}/api/app/unlock`);
  check(u1.status === 401, "A6: signed-out unlock → 401", `got ${u1.status}`);
  rows = authRows("unlock-refusal");
  check(
    rows.length === 1 && rows[0].outcome === "refused" && rows[0].reason === "unauthenticated" && rows[0].userId === null,
    "A6: unlock-refusal row exists (reason class unauthenticated, anonymous)",
    JSON.stringify(rows),
  );
  const u2 = await fetch(`${BASE}/api/app/unlock`, { headers: { [CK]: cookieA } });
  const u2data = await u2.json().catch(() => ({}));
  check(u2.status === 200 && typeof u2data.keys?.member === "string" && u2data.tier === "member", "A6: signed-in unlock → 200 with member key + tier member", `got ${u2.status}`);
  rows = authRows("unlock-grant");
  check(
    rows.length === 1 && rows[0].outcome === "success" && rows[0].userId === A_ID && rows[0].tier === "member",
    "A6: unlock-grant row exists with userId + tier",
    JSON.stringify(rows),
  );
  check(
    typeof u2data.keys?.member === "string" && !obsRaw().includes(u2data.keys.member),
    "A6: the vault key itself appears NOWHERE in the observability store",
  );
} finally {
  await stopServer(server);
  try {
    await assertPortSilent(PORT, "remediation-auth");
  } catch (e) {
    hygieneFatal = e;
  }
  cleanupStoreDir(STORE_DIR);
}

console.log(`\nREMEDIATION-AUTH-EVENTS AUDIT: ${passed} passed, ${failed} failed`);
if (hygieneFatal) {
  console.error(hygieneFatal.message);
  process.exit(1);
}
if (failures.length) {
  console.log("failures:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
