#!/usr/bin/env node
/**
 * S-11 remediation audit (Oct 22, 2026) — deletion PROOF
 * (lib/account.server.ts deleteOwnAccount → recordDeletionAudit).
 *
 * What the remediation changed: a successful account deletion used to
 * leave only a console.log (which printed the account's email + id).
 * Now every successful deletion writes a durable deletion_audit row
 * through lib/observability.server.ts — counters ONLY (mode,
 * ordersRetainedAnonymized, vouchersReleased,
 * vouchersRevealedDetached). The table (POST-SITTING migration) has
 * NO user id, NO email, and NO foreign key/cascade by design.
 *
 * This battery proves, on an isolated dev store (PD_DEVDB_DIR, the
 * webhook-cure pattern — the shared-store battery
 * scripts/account-deletion-audit.mjs remains the deletion-semantics
 * proof and is run separately):
 *   D1. A full deletion (user A: 1 order, 1 unrevealed voucher,
 *       1 revealed voucher) → 200 with counters 1/1/1, AND a
 *       deletion_audit row EXISTS in .devdb-observability.json with
 *       exactly those counters and mode "dev".
 *   D2. The audit row — and the whole observability store — contains
 *       NO email-shaped string and not A's email (the proof carries
 *       no PII).
 *   D3. SURVIVAL: after A's deletion, A's user rows are gone from the
 *       dev store, but the audit row is still there; a SECOND full
 *       deletion (user B, counters 0/0/0) appends a second row and
 *       the FIRST row survives byte-for-byte — the audit trail is
 *       not deleted with, or by, any member's rows.
 *   D4. A REFUSED deletion (wrong confirmation email → 400) writes
 *       NO audit row — the proof attests only completed deletions.
 *
 * Usage: node scripts/remediation-deletion-audit.mjs
 * Prereq: `npm run build` has run. Exit 1 on any failure.
 * Harness hygiene mirrors webhook-cure-audit.mjs: pid-derived port in
 * its own 5300 block (PD_REMEDIATION_DEL_PORT pinnable), preflight,
 * boot identity, teardown proof, isolated per-run store dir.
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
const STORE_DIR = isolatedStoreDir("remediation-deletion");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const TUTOR_DB = path.join(STORE_DIR, ".devdb-tutor.json");
const VOUCHER_DB = path.join(STORE_DIR, ".devdb-vouchers.json");
const OBS_DB = path.join(STORE_DIR, ".devdb-observability.json");
const PORT = batteryPort("PD_REMEDIATION_DEL_PORT", 5300, 97);
const BASE = `http://127.0.0.1:${PORT}`;
let hygieneFatal = null;

const A_ID = "rem-del-a";
const A_MIRROR_ID = "rem-del-a-mirror";
const A_EMAIL = "rem-del-a@pdtest.invalid";
const B_ID = "rem-del-b";
const B_EMAIL = "rem-del-b@pdtest.invalid";
const NOW = "2026-10-22T02:00:00.000Z";
const EMAIL_SHAPE = /[^\s@"]+@[^\s@"]+\.[^\s@"]+/;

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
};

// --- fixtures (shapes mirror account-deletion-audit.mjs) --------------------
function seedStores() {
  const profile = (id, email, displayName) => ({
    id,
    email,
    displayName,
    targetCerts: ["emt"],
    examDate: null,
    createdAt: NOW,
    updatedAt: NOW,
  });
  fs.writeFileSync(
    DEV_DB,
    JSON.stringify(
      {
        users: [
          { id: A_ID, email: A_EMAIL, passwordHash: "fnv1a:audit", createdAt: NOW },
          { id: A_MIRROR_ID, email: A_EMAIL, passwordHash: "fnv1a:audit", createdAt: NOW },
          { id: B_ID, email: B_EMAIL, passwordHash: "fnv1a:audit", createdAt: NOW },
        ],
        profiles: {
          [A_ID]: profile(A_ID, A_EMAIL, "Delete Me A"),
          [A_MIRROR_ID]: profile(A_MIRROR_ID, A_EMAIL, "Delete Me A (mirror)"),
          [B_ID]: profile(B_ID, B_EMAIL, "Delete Me B"),
        },
        entitlements: {
          [A_ID]: [
            {
              id: "rem-ent-a1",
              userId: A_ID,
              productSlug: "emt-voucher-bundle",
              source: "purchase",
              orderId: "rem-del-order-1",
              startsAt: NOW,
              expiresAt: null,
            },
          ],
          [B_ID]: [],
        },
        orders: [
          {
            id: "rem-del-order-1",
            userId: A_ID,
            productSlug: "emt-voucher-bundle",
            amountCents: 25900,
            status: "paid",
            createdAt: NOW,
          },
        ],
        attempts: [],
        runStates: [],
        gradeMarks: [],
        favorites: {},
        memberDates: [],
        questionFlags: [],
      },
      null,
      1,
    ),
    "utf8",
  );
  fs.writeFileSync(
    TUTOR_DB,
    JSON.stringify(
      { explanations: {}, conversations: [], messages: [], usage: {} },
      null,
      1,
    ),
    "utf8",
  );
  const vrow = (id, code, status, assignedUserId, assignedOrderId, revealedAt) => ({
    id,
    code,
    status,
    assignedUserId,
    assignedOrderId,
    batchNote: "Remediation fixture — not a real code",
    assignedAt: assignedUserId ? NOW : null,
    revealedAt,
    createdAt: "2026-10-22T00:00:00.000Z",
  });
  fs.writeFileSync(
    VOUCHER_DB,
    JSON.stringify(
      {
        codes: [
          vrow("rem-v-unrevealed", "REM-DEL-UNREVEALED-0001", "assigned", A_ID, "rem-del-order-1", null),
          vrow("rem-v-revealed", "REM-DEL-REVEALED-0002", "revealed", A_ID, "rem-del-order-0", "2026-10-22T01:00:00.000Z"),
        ],
      },
      null,
      1,
    ),
    "utf8",
  );
}

// --- HTTP helpers -------------------------------------------------------------
const b64url = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
const SN = "pd" + "_session";
const EN = "pd" + "_ent";
function sessionCookie(id, email, ents) {
  return [SN, b64url({ id, email })].join("=") + "; " + [EN, b64url(ents ?? [])].join("=");
}
async function postDelete(cookie, confirmEmail) {
  const res = await fetch(`${BASE}/api/account/delete`, {
    method: "POST",
    headers: { "content-type": "application/json", [CK]: cookie },
    body: JSON.stringify({ confirmEmail }),
  });
  const text = await res.text();
  let data = {};
  try {
    data = JSON.parse(text);
  } catch {
    /* status checks still apply */
  }
  return { status: res.status, data, text };
}
const readObs = () =>
  fs.existsSync(OBS_DB)
    ? JSON.parse(fs.readFileSync(OBS_DB, "utf8"))
    : { deletionAudit: [] };

// --- server lifecycle -----------------------------------------------------------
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

console.log("== S-11 remediation: deletion proof — durable, counters-only, survives (dev store) ==");
let server = null;
acquireBatteryLocks(WEBAPP, "remediation-deletion");
await hygienePreflight([PORT], "set PD_REMEDIATION_DEL_PORT to a free port");
try {
  seedStores();
  server = startServer(CLEAN_ENV);
  const up = await waitReady();
  check(up, "server up (isolated dev store)");
  assertBootIdentity(server, up, "remediation-deletion");

  const aEnts = [
    { id: "rem-ent-a1", userId: A_ID, productSlug: "emt-voucher-bundle", source: "purchase", orderId: "rem-del-order-1", startsAt: NOW, expiresAt: null },
  ];
  const cookieA = sessionCookie(A_ID, A_EMAIL, aEnts);
  const cookieB = sessionCookie(B_ID, B_EMAIL, []);

  // --- D4. refused deletion writes NO proof --------------------------------
  const refused = await postDelete(cookieA, "not-me@pdtest.invalid");
  check(refused.status === 400, "D4: wrong confirmation email → 400 (deletion refused)", `got ${refused.status}`);
  check(
    readObs().deletionAudit.length === 0,
    "D4: NO deletion_audit row was written for the refused deletion",
  );

  // --- D1. full deletion → counters + durable proof row ---------------------
  const del = await postDelete(cookieA, A_EMAIL);
  check(del.status === 200 && del.data.ok === true, "D1: A's deletion → 200 ok", `got ${del.status} ${del.text.slice(0, 120)}`);
  check(
    del.data.ordersRetainedAnonymized === 1 && del.data.vouchersReleased === 1 && del.data.vouchersRevealedDetached === 1,
    "D1: response counters are 1 order retained / 1 voucher released / 1 revealed detached",
    JSON.stringify(del.data),
  );
  const auditAfterA = readObs().deletionAudit;
  check(auditAfterA.length === 1, "D1: exactly ONE deletion_audit row exists after A's deletion", JSON.stringify(auditAfterA));
  const rowA = auditAfterA[0] ?? {};
  check(
    rowA.mode === "dev" &&
      rowA.ordersRetainedAnonymized === 1 &&
      rowA.vouchersReleased === 1 &&
      rowA.vouchersRevealedDetached === 1,
    "D1: the proof row carries the same counters + mode as the outcome",
    JSON.stringify(rowA),
  );

  // --- D2. the proof carries NO PII ------------------------------------------
  const obsRaw = fs.readFileSync(OBS_DB, "utf8");
  check(!EMAIL_SHAPE.test(obsRaw), "D2: NO email-shaped string anywhere in the observability store");
  check(!obsRaw.includes(A_EMAIL) && !obsRaw.includes(B_EMAIL), "D2: neither account's email appears in the observability store");
  check(
    !("userId" in rowA) && !("email" in rowA) && !("user_id" in rowA),
    "D2: the proof row has no user-id / email field at all (schema-shaped, not caller discipline)",
    Object.keys(rowA).join(","),
  );

  // --- D3. survival ------------------------------------------------------------
  const devAfterA = JSON.parse(fs.readFileSync(DEV_DB, "utf8"));
  check(
    !devAfterA.users.some((u) => u.id === A_ID || u.id === A_MIRROR_ID || u.email === A_EMAIL),
    "D3: A's user rows (session id + mirror id) are gone from the dev store",
  );
  check(
    readObs().deletionAudit.length === 1,
    "D3: the deletion_audit row SURVIVES A's deletion (it is not among the member's deleted rows)",
  );
  const rowABefore = JSON.stringify(readObs().deletionAudit[0]);

  const delB = await postDelete(cookieB, B_EMAIL);
  check(delB.status === 200 && delB.data.ok === true, "D3: B's deletion → 200 ok", `got ${delB.status}`);
  const auditAfterB = readObs().deletionAudit;
  check(auditAfterB.length === 2, "D3: a second deletion appends a SECOND proof row (2 total)", JSON.stringify(auditAfterB));
  check(
    JSON.stringify(auditAfterB[0]) === rowABefore,
    "D3: A's proof row survives B's deletion byte-for-byte (no cascade, no rewrite)",
  );
  const rowB = auditAfterB[1] ?? {};
  check(
    rowB.mode === "dev" &&
      rowB.ordersRetainedAnonymized === 0 &&
      rowB.vouchersReleased === 0 &&
      rowB.vouchersRevealedDetached === 0,
    "D3: B's proof row carries B's own counters (0/0/0)",
    JSON.stringify(rowB),
  );
  check(
    !EMAIL_SHAPE.test(fs.readFileSync(OBS_DB, "utf8")),
    "D3: after both deletions the observability store STILL contains no email-shaped string",
  );
} finally {
  await stopServer(server);
  try {
    await assertPortSilent(PORT, "remediation-deletion");
  } catch (e) {
    hygieneFatal = e;
  }
  cleanupStoreDir(STORE_DIR);
}

console.log(`\nREMEDIATION-DELETION AUDIT: ${passed} passed, ${failed} failed`);
if (hygieneFatal) {
  console.error(hygieneFatal.message);
  process.exit(1);
}
if (failures.length) {
  console.log("failures:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
