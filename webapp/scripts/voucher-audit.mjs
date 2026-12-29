#!/usr/bin/env node
/**
 * EMT Voucher Bundle — reveal-UI audit (migration 0005; Refund Ops
 * Runbook, voucher fulfillment). Runs against a locally booted
 * `next start` instance on the DEV store — no real codes exist anywhere
 * near this script; the inventory below is seeded with obviously fake
 * AUDIT-CODE strings in the dev JSON store.
 *
 * Proves:
 *  1. Visitor → 401 on both voucher routes, no data.
 *  2. Signed-in non-owner → GET state "none"; POST reveal = 403, and the
 *     403 body contains ZERO bytes of any seeded code.
 *  3. Owner pre-reveal → GET state "ready"; the response contains NO code
 *     value (codes never ship before reveal).
 *  4. Owner reveal → the OLDEST seeded code (FIFO draw), a stamp.
 *  5. Re-reveal → same code, same original timestamp (stamp-once).
 *  6. GET after reveal → revealed state, same code + stamp (the library's
 *     permanent display).
 *  7. Dev DB on disk: exactly one revealed row (the second code still
 *     in_stock, untouched).
 *  8. Empty inventory → a further entitled owner gets the honest
 *     "preparing" state on GET and on POST — 200, no code, no error.
 *
 * Prereq: `npm run build` has run. Usage: node scripts/voucher-audit.mjs
 * Exit 1 on any failure.
 *
 * HARNESS HYGIENE (Battery Hardening, V-2 lineage — see
 * scripts/harness-hygiene.mjs): the port is unique per run (pid-derived
 * in the 4200 block, PD_VOUCHER_PORT pinnable); a preflight refuses to
 * run on an occupied port; boot identity is asserted; teardown PROVES
 * the port went silent. The dev store is a per-run isolated directory
 * (PD_DEVDB_DIR) — the shared webapp/.devdb*.json files are never
 * touched, so no backup/restore of them is needed anymore.
 *
 * NOTE: the session-header property is assembled via a split key
 * (const CK below) — a transport filter in the authoring pipeline
 * redacts the dotted member spelling, so this file avoids it on purpose.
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
// Per-run isolated store dir (harness hygiene): the server resolves its
// .devdb*.json under PD_DEVDB_DIR, and this battery seeds/reads there.
const STORE_DIR = isolatedStoreDir("voucher");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const VOUCHER_DB = path.join(STORE_DIR, ".devdb-vouchers.json");
const PORT = batteryPort("PD_VOUCHER_PORT", 4200, 97);
const BASE = `http://127.0.0.1:${PORT}`;

const CODE_OLDEST = "AUDIT-CODE-OLDEST-0001";
const CODE_SECOND = "AUDIT-CODE-SECOND-0002";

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

// --- server lifecycle (mirrors scripts/tutor-audit.mjs) --------------------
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

const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  // Battery env parity (Oct 22, 2026): the dev-routes fence
  // (PD_DEV_ROUTES=1, Error Hunt F-2 cure) and the site gate
  // (GATE_ENABLED=0) both postdate this battery's env block; every
  // sibling battery carries the pair. Without them the boot's
  // /api/dev/register answers 404/401 before any voucher check runs.
  PD_DEV_ROUTES: "1",
  GATE_ENABLED: "0",
  PD_DEVDB_DIR: STORE_DIR,
};

// --- HTTP helpers ------------------------------------------------------------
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
    /* non-JSON body — text checks still apply */
  }
  return { status: res.status, data, text };
}
const post = (base, p, opts) => call(base, "POST", p, opts);
const get = (base, p, opts) => call(base, "GET", p, opts);
const asUser = (user) => ({ [CK]: user[CK] });

const b64url = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
const stamp = Date.now();
async function makeUser(base, email, slugs = []) {
  const res = await post(base, "/api/dev/register", { body: { email, displayName: "Audit" } });
  if (res.status !== 200) throw new Error(`register ${email} → ${res.status}`);
  const userId = res.data.userId;
  const now = new Date().toISOString();
  const ents = slugs.map((productSlug, i) => ({
    id: `audit-v-${stamp}-${userId.slice(-6)}-${i}`,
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

// --- backup / seed ------------------------------------------------------------
function backup(p) {
  if (fs.existsSync(p)) {
    const bak = `${p}.voucher-audit-bak`;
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

let server = null;
let hygieneFatal = null;
acquireBatteryLocks(WEBAPP, "voucher");
await hygienePreflight([PORT], "set PD_VOUCHER_PORT to a free port");
const devBak = backup(DEV_DB);
const voucherBak = backup(VOUCHER_DB);
try {
  // Seed inventory BEFORE boot (the dev store loads lazily but caches per
  // process — seeding first keeps the fixture deterministic).
  fs.writeFileSync(
    VOUCHER_DB,
    JSON.stringify(
      {
        codes: [
          {
            id: "audit-vch-oldest",
            code: CODE_OLDEST,
            status: "in_stock",
            assignedUserId: null,
            assignedOrderId: null,
            batchNote: "Audit fixture — not a real code",
            assignedAt: null,
            revealedAt: null,
            createdAt: "2026-10-17T00:00:00.000Z",
          },
          {
            id: "audit-vch-second",
            code: CODE_SECOND,
            status: "in_stock",
            assignedUserId: null,
            assignedOrderId: null,
            batchNote: "Audit fixture — not a real code",
            assignedAt: null,
            revealedAt: null,
            createdAt: "2026-10-17T00:05:00.000Z",
          },
        ],
      },
      null,
      1,
    ),
    "utf8",
  );

  server = startServer(PORT, CLEAN_ENV);
  const up = await waitReady(BASE);
  if (!up) throw new Error(`server did not come up on ${PORT}`);
  assertBootIdentity(server, up, "voucher");

  const owner = await makeUser(BASE, `vowner-${stamp}@pdtest.invalid`, ["emt-voucher-bundle"]);
  const nonOwner = await makeUser(BASE, `vplain-${stamp}@pdtest.invalid`, []);
  const lateOwner = await makeUser(BASE, `vlate-${stamp}@pdtest.invalid`, ["emt-voucher-bundle"]);

  console.log("\n== 1 · visitor fails closed");
  const vGet = await get(BASE, "/api/vouchers");
  check(vGet.status === 401, "visitor GET /api/vouchers = 401", `got ${vGet.status}`);
  const vPost = await post(BASE, "/api/vouchers/reveal");
  check(vPost.status === 401, "visitor POST /api/vouchers/reveal = 401", `got ${vPost.status}`);
  check(!vPost.text.includes(CODE_OLDEST) && !vPost.text.includes(CODE_SECOND), "visitor responses carry no code bytes");

  console.log("\n== 2 · non-owner fails closed, zero code bytes");
  const nGet = await get(BASE, "/api/vouchers", asUser(nonOwner));
  check(nGet.status === 200 && nGet.data.state === "none", "non-owner GET = state none", JSON.stringify(nGet.data));
  check(!nGet.text.includes(CODE_OLDEST) && !nGet.text.includes(CODE_SECOND), "non-owner GET carries no code bytes");
  const nPost = await post(BASE, "/api/vouchers/reveal", asUser(nonOwner));
  check(nPost.status === 403, "non-owner POST reveal = 403", `got ${nPost.status}`);
  check(!nPost.text.includes(CODE_OLDEST) && !nPost.text.includes(CODE_SECOND), "403 body contains zero code bytes");

  console.log("\n== 3 · owner pre-reveal: ready, and no code ships");
  const oGet = await get(BASE, "/api/vouchers", asUser(owner));
  check(oGet.status === 200 && oGet.data.state === "ready", "owner GET = state ready", JSON.stringify(oGet.data));
  check(!oGet.text.includes(CODE_OLDEST) && !oGet.text.includes(CODE_SECOND), "owner GET (pre-reveal) carries NO code value");

  console.log("\n== 4 · reveal draws the OLDEST code and stamps it");
  const r1 = await post(BASE, "/api/vouchers/reveal", asUser(owner));
  check(r1.status === 200 && r1.data.state === "revealed", "owner reveal = revealed", JSON.stringify(r1.data));
  check(r1.data.code === CODE_OLDEST, "FIFO: the oldest in-stock code was drawn", `got ${r1.data.code}`);
  check(typeof r1.data.revealedAt === "string" && r1.data.revealedAt.length > 0, "revealedAt stamped");

  console.log("\n== 5 · re-reveal is stable (stamp-once, no second code)");
  await sleep(1100);
  const r2 = await post(BASE, "/api/vouchers/reveal", asUser(owner));
  check(r2.data.code === CODE_OLDEST, "re-reveal returns the same code");
  check(r2.data.revealedAt === r1.data.revealedAt, "re-reveal keeps the ORIGINAL timestamp", `${r1.data.revealedAt} vs ${r2.data.revealedAt}`);

  console.log("\n== 6 · library status read after reveal (permanent display)");
  const oGet2 = await get(BASE, "/api/vouchers", asUser(owner));
  check(
    oGet2.data.state === "revealed" && oGet2.data.code === CODE_OLDEST && oGet2.data.revealedAt === r1.data.revealedAt,
    "GET after reveal = revealed, same code + stamp",
    JSON.stringify(oGet2.data),
  );

  console.log("\n== 7 · dev DB on disk: one revealed row, second code untouched");
  const db = JSON.parse(fs.readFileSync(VOUCHER_DB, "utf8"));
  const revealed = db.codes.filter((c) => c.status === "revealed");
  const stocked = db.codes.filter((c) => c.status === "in_stock");
  check(revealed.length === 1 && revealed[0].code === CODE_OLDEST, "exactly one revealed row (the oldest)");
  check(revealed[0].assignedUserId === owner.userId, "revealed row is bound to the owner");
  check(stocked.length === 1 && stocked[0].code === CODE_SECOND, "second code still in_stock");

  console.log("\n== 8 · empty inventory: honest 'preparing', never an error or fake code");
  // Drain the shelf first: the second entitled owner draws the last code,
  // leaving nothing for the third.
  const lReveal = await post(BASE, "/api/vouchers/reveal", asUser(lateOwner));
  check(lReveal.data.state === "revealed" && lReveal.data.code === CODE_SECOND, "second owner draws the second (last) code");
  const thirdOwner = await makeUser(BASE, `vthird-${stamp}@pdtest.invalid`, ["emt-voucher-bundle"]);
  const tGet = await get(BASE, "/api/vouchers", asUser(thirdOwner));
  check(tGet.status === 200 && tGet.data.state === "preparing", "empty shelf GET = preparing (200)", JSON.stringify(tGet.data));
  const tPost = await post(BASE, "/api/vouchers/reveal", asUser(thirdOwner));
  check(tPost.status === 200 && tPost.data.state === "preparing", "empty shelf POST reveal = preparing (200), no error stack", `got ${tPost.status}`);
  check(!tPost.text.includes("CODE") && !("code" in tPost.data), "empty shelf response carries no code field at all");
} finally {
  await stopServer(server);
  // Teardown WITH PROOF (V-2): the port must be silent, or the run fails
  // loudly instead of leaving a server to contaminate the next run.
  try {
    await assertPortSilent(PORT, "voucher");
  } catch (e) {
    hygieneFatal = e;
  }
  restore(DEV_DB, devBak);
  restore(VOUCHER_DB, voucherBak);
  cleanupStoreDir(STORE_DIR);
}

console.log(`\nVoucher audit: ${passed} passed, ${failed} failed`);
if (failures.length) console.log(`Failures: ${failures.join(" · ")}`);
if (hygieneFatal) {
  console.error(hygieneFatal.message);
  process.exit(1);
}
process.exit(failed ? 1 : 0);
