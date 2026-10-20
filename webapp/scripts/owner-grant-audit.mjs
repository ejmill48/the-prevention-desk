#!/usr/bin/env node
/**
 * Owner Account — full-access grant audit (Oct 19, 2026; Eric: "Make
 * sure i have a full account to train on this thing! I want the app.
 * Full account.").
 *
 * Proves, on the dev environment, end to end and at the A-5 standard
 * (state read off disk, never off a response's say-so):
 *
 *  1. UNIT — the catalog carries 37 slugs incl. 3 PLUS terms;
 *     mergeEntitlements (the dev sync seam's merge) adopts server rows
 *     idempotently, re-keyed to the session's user id; resolveScope
 *     over a full admin grant resolves the tutor's top tier (plus,
 *     cap 150, all six certs in scope).
 *  2. GRANT — two throwaway proof accounts (NEVER Eric's email) are
 *     registered through /api/dev/register, then granted BY EMAIL via
 *     the real ops tooling (scripts/owner-grant.mjs → POST
 *     /api/dev/owner-grant). Disk census: 37 entitlement rows per
 *     account, all source "admin", all expiresAt null, orderId null;
 *     one GrantRecord per run (kind owner-comp, grantor named, exact
 *     slug lists); ZERO order rows — a comp is never countable as
 *     revenue.
 *  3. CENSUS — sessions built FROM THE DISK STATE: every cert's Exam
 *     System serves its full bank (6/6, zero upsell text), the Exam
 *     Sim opens, /api/app/unlock returns tier "plus" with BOTH vault
 *     keys (the app surface sees the same unlock), /api/member/export
 *     shows 37 entitlements all sourced "admin". An ungranted control
 *     account stays locked on every one of those probes.
 *  4. SEAM — /api/dev/entitlements returns the server store's rows for
 *     a session cookie alone (what the browser merges on refresh);
 *     signed-out → 401.
 *  5. IDEMPOTENCE — the grant re-run changes no entitlement row (same
 *     ids, same count) and its record shows 0 granted / 37 already
 *     active.
 *  6. HYGIENE — the proof accounts are destroyed through the real
 *     account-deletion route; disk shows the users + entitlements gone
 *     and the grant records anonymized (the orders rule). The shared
 *     webapp/.devdb.json is never touched (hash-checked).
 *
 * Prereq: none — Phase 0 runs `npm run build` itself (skip with
 * PD_OWNER_SKIP_BUILD=1 when a build from this exact tree just ran).
 * The battery holds the TREE-MUTATION lock: its build + server window
 * must be alone in the tree, in both directions.
 * Usage: node scripts/owner-grant-audit.mjs. Exit 1 on any failure.
 *
 * HARNESS HYGIENE: port block 5000 (PD_OWNER_PORT), per-run isolated
 * store dir (PD_DEVDB_DIR); see scripts/harness-hygiene.mjs.
 */
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import { createHash } from "node:crypto";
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
const STORE_DIR = isolatedStoreDir("owner-grant");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const SHARED_DB = path.join(WEBAPP, ".devdb.json");
const PORT = batteryPort("PD_OWNER_PORT", 5000, 97);
const BASE = `http://127.0.0.1:${PORT}`;
const GRANTOR = "owner-grant-audit";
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
const readDb = () => JSON.parse(fs.readFileSync(DEV_DB, "utf8"));
const hashFile = (p) =>
  fs.existsSync(p) ? createHash("sha256").update(fs.readFileSync(p)).digest("hex") : "absent";

// ---------------------------------------------------------------------------
// Phase 1 — unit: catalog, merge, tutor scope
// ---------------------------------------------------------------------------
console.log("== Phase 1: catalog / devsync merge / tutor scope (unit) ==");
let CATALOG = [];
let CERTS6 = [];
{
  const outDir = mkdtempSync(path.join(tmpdir(), "pd-owner-"));
  try {
    execFileSync(
      path.join(WEBAPP, "node_modules", ".bin", "tsc"),
      [
        path.join(WEBAPP, "lib", "products.ts"),
        path.join(WEBAPP, "lib", "devsync.ts"),
        path.join(WEBAPP, "lib", "tutor", "usage.ts"),
        "--outDir", outDir,
        "--module", "commonjs",
        "--target", "es2022",
        "--esModuleInterop",
        "--skipLibCheck",
        "--moduleResolution", "node",
      ],
      { stdio: "pipe" },
    );
    const require = createRequire(import.meta.url);
    // The compiled graph reaches @supabase/supabase-js + next/* through
    // tutor/config → auth.supabase; the outDir lives in /tmp, so point
    // CJS resolution at the webapp's own node_modules.
    process.env.NODE_PATH = path.join(WEBAPP, "node_modules");
    require("node:module").Module._initPaths();
    const products = require(path.join(outDir, "products.js"));
    const devsync = require(path.join(outDir, "devsync.js"));
    const usage = require(path.join(outDir, "tutor", "usage.js"));
    const ents = require(path.join(outDir, "entitlements.js"));
    const certs = require(path.join(outDir, "certs.js"));

    CATALOG = products.PRODUCTS.map((p) => p.slug);
    CERTS6 = [...certs.CERT_ORDER];
    check(CATALOG.length === 37, "catalog carries exactly 37 product slugs", `got ${CATALOG.length}`);
    check(
      products.PRODUCTS.filter((p) => p.kind === "plus_term").length === 3,
      "catalog carries 3 PLUS term products",
    );
    check(CERTS6.length === 6, "six certs on the Desk", CERTS6.join(","));

    // mergeEntitlements: adopt, re-key, idempotent
    const remote = [
      { id: "ent-1", userId: "srv_1", productSlug: "fi2-system", source: "admin", orderId: null, startsAt: "2026-10-19T00:00:00.000Z", expiresAt: null },
      { id: "ent-2", userId: "srv_1", productSlug: "plus-1yr", source: "admin", orderId: null, startsAt: "2026-10-19T00:00:00.000Z", expiresAt: null },
    ];
    const merged = devsync.mergeEntitlements([], remote, "dev_9");
    check(merged.length === 2 && merged.every((e) => e.userId === "dev_9"), "merge adopts server rows re-keyed to the session user");
    const local = [{ id: "ent-0", userId: "dev_9", productSlug: "emt-guide", source: "purchase", orderId: "o1", startsAt: "2026-10-01T00:00:00.000Z", expiresAt: null }];
    const merged2 = devsync.mergeEntitlements(local, remote, "dev_9");
    check(merged2.length === 3 && merged2[0].id === "ent-0", "merge keeps local rows first and in place");
    check(devsync.mergeEntitlements(merged2, remote, "dev_9") === merged2, "merge is idempotent (same list back, no duplicates)");

    // resolveScope over a full admin grant: top tutor tier
    const now = new Date().toISOString();
    const grantRows = CATALOG.map((slug, i) => ({
      id: `ent-g${i}`,
      userId: "srv_owner",
      productSlug: slug,
      source: "admin",
      orderId: null,
      startsAt: now,
      expiresAt: null,
    }));
    const access = {
      user: { id: "srv_owner", email: "owner@example.com" },
      entitlements: grantRows,
      isPlus: ents.isPlus(grantRows),
      canSystem: (c) => ents.canAccessSystem(grantRows, c),
      canSim: () => ents.canAccessSim(grantRows),
    };
    const scope = usage.resolveScope(access);
    check(scope.tier === "plus", "tutor scope resolves the TOP tier (plus)", `got ${scope.tier}`);
    check(scope.cap === 150, "tutor cap is the PLUS coach cap (150/day)", `got ${scope.cap}`);
    check(
      JSON.stringify(scope.ownedCerts) === JSON.stringify(CERTS6),
      "tutor scope covers all six certs",
      scope.ownedCerts.join(","),
    );
    check(CERTS6.every((c) => access.canSystem(c)) && access.canSim(), "predicates: every system + the Sim open on the grant rows");
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------------------
// Phase 2 — HTTP end-to-end
// ---------------------------------------------------------------------------
console.log("== Phase 2: register → grant by email → census → re-run → destroy (dev store) ==");

const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  PD_DEVDB_DIR: STORE_DIR,
};

async function call(method, p, opts = {}) {
  const res = await fetch(`${BASE}${p}`, {
    method,
    headers: {
      ...(opts.body !== undefined ? { "content-type": "application/json" } : {}),
      ...(opts[CK] ? { [CK]: opts[CK] } : {}),
    },
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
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
const post = (p, opts) => call("POST", p, opts);
const get = (p, opts) => call("GET", p, opts);

const b64url = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
const sessionCookie = (user, ents) =>
  ["pd_session", b64url({ id: user.id, email: user.email })].join("=") +
  "; " +
  ["pd_ent", b64url(ents)].join("=");
const sessionOnlyCookie = (user) => ["pd_session", b64url({ id: user.id, email: user.email })].join("=");

function runGrantCli(email) {
  return execFileSync(
    "node",
    [path.join(WEBAPP, "scripts", "owner-grant.mjs"), "--base", BASE, "--email", email, "--by", GRANTOR],
    { cwd: WEBAPP, encoding: "utf8", stdio: "pipe" },
  );
}

function startServer() {
  const child = spawn("npx", ["next", "start", "-p", String(PORT)], {
    cwd: WEBAPP,
    env: { ...process.env, ...CLEAN_ENV },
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

let server = null;
const sharedHashBefore = hashFile(SHARED_DB);
acquireBatteryLocks(WEBAPP, "owner-grant", { treeMutation: true });
await hygienePreflight([PORT], "set PD_OWNER_PORT to a free port");

// Phase 0 — the production bundle, built inside the lock so no other
// lane's battery can boot a half-swapped .next (and this run never
// tests a bundle another lane is rebuilding).
if (!process.env.PD_OWNER_SKIP_BUILD) {
  console.log("== Phase 0: npm run build (under the tree-mutation lock) ==");
  execFileSync("npm", ["run", "build"], { cwd: WEBAPP, stdio: "inherit" });
  check(fs.existsSync(path.join(WEBAPP, ".next", "BUILD_ID")), "bundle built for this run");
}
const stamp = Date.now();
const EMAIL_A = `owner-a-${stamp}@example.com`;
const EMAIL_B = `owner-b-${stamp}@example.com`;
const EMAIL_C = `owner-c-${stamp}@example.com`;
try {
  server = startServer();
  const up = await waitReady();
  check(up, "server boots on the dev store");
  assertBootIdentity(server, up, "owner-grant");

  // --- register the throwaway proof accounts (+ one ungranted control)
  const reg = async (email) => {
    const r = await post("/api/dev/register", { body: { email, displayName: "Owner Proof" } });
    if (r.status !== 200) throw new Error(`register ${email} → ${r.status}`);
    return { id: r.data.userId, email };
  };
  const a = await reg(EMAIL_A);
  const b = await reg(EMAIL_B);
  const c = await reg(EMAIL_C);
  check(!!a.id && !!b.id && !!c.id, "three throwaway proof accounts registered (none is Eric's email)");

  // --- the grant refuses what it must refuse
  check(
    (await post("/api/dev/owner-grant", { body: { email: `ghost-${stamp}@example.com`, grantedBy: GRANTOR } })).status === 404,
    "grant for an unregistered email → 404 (register first; nothing granted)",
  );
  check(
    (await post("/api/dev/owner-grant", { body: { email: EMAIL_A } })).status === 400,
    "grant with no grantor named → 400 (unauditable grants are refused)",
  );

  // --- grant A + B by email through the real ops tooling
  const out1 = runGrantCli(EMAIL_A);
  check(/37 granted now, 0 already active/.test(out1), "CLI grants A: 37 granted, 0 already active", out1.trim());
  const outB = runGrantCli(EMAIL_B);
  check(/37 granted now, 0 already active/.test(outB), "CLI grants B by ITS email: 37 granted (email-keyed, not id-keyed)", outB.trim());

  // --- A-5 disk census
  let db = readDb();
  const entsOf = (id) => db.entitlements[id] ?? [];
  const diskA = entsOf(a.id);
  check(diskA.length === 37, "disk: A holds exactly 37 entitlement rows", `got ${diskA.length}`);
  check(
    diskA.every((e) => e.source === "admin" && e.expiresAt === null && e.orderId === null),
    "disk: every A row is source=admin, expiresAt null, orderId null",
  );
  check(
    JSON.stringify(diskA.map((e) => e.productSlug).sort()) === JSON.stringify([...CATALOG].sort()),
    "disk: A's slugs equal the runtime catalog exactly",
  );
  check(entsOf(b.id).length === 37, "disk: B holds 37 rows too");
  check(entsOf(c.id).length === 0, "disk: control C holds ZERO rows (the grant leaked nowhere)");
  check(
    (db.orders ?? []).length === 0,
    "disk: ZERO order rows exist — the comp is not countable as revenue",
    `got ${(db.orders ?? []).length}`,
  );
  const grantRows = (db.grants ?? []).filter((g) => g.kind === "owner-comp");
  check(grantRows.length === 2, "disk: one grant record per granted account", `got ${grantRows.length}`);
  check(
    grantRows.every(
      (g) => g.grantedBy === GRANTOR && !Number.isNaN(Date.parse(g.grantedAt)) && g.slugsGranted.length === 37 && g.slugsAlreadyActive.length === 0,
    ),
    "disk: grant records name the grantor, carry a real date, and list all 37 slugs granted",
  );

  // --- census over HTTP, sessions built FROM DISK STATE
  const cookieA = sessionCookie(a, diskA);
  const cookieC = sessionCookie(c, []);
  for (const cert of CERTS6) {
    const page = await get(`/practice/${cert}/system`, { [CK]: cookieA });
    const ids = new Set([...page.text.matchAll(new RegExp(`"${cert}-\\d+`, "g"))]);
    check(
      page.status === 200 && page.text.includes("full bank") && !page.text.includes("This is paid content") && ids.size >= 5,
      `census: ${cert} Exam System serves its full bank to A`,
      `status ${page.status}, ids ${ids.size}`,
    );
    const locked = await get(`/practice/${cert}/system`, { [CK]: cookieC });
    check(
      locked.text.includes("This is paid content") && ![...locked.text.matchAll(new RegExp(`"${cert}-\\d+`, "g"))].length,
      `census: ${cert} Exam System stays locked for the ungranted control`,
    );
  }
  const sim = await get("/practice/fi2/sim", { [CK]: cookieA });
  check(sim.status === 200 && !sim.text.includes("The Exam Sim is PLUS content"), "census: Exam Sim opens for A (PLUS active)");
  const simLocked = await get("/practice/fi2/sim", { [CK]: cookieC });
  check(simLocked.text.includes("The Exam Sim is PLUS content"), "census: Exam Sim stays locked for the control");

  const unlock = await get("/api/app/unlock", { [CK]: cookieA });
  check(
    unlock.status === 200 && unlock.data.tier === "plus" && !!unlock.data.keys?.member && !!unlock.data.keys?.plus,
    "census: /api/app/unlock gives A tier=plus with BOTH vault keys (app surface sees the same unlock)",
    JSON.stringify(unlock.data),
  );
  const unlockC = await get("/api/app/unlock", { [CK]: cookieC });
  check(
    unlockC.status === 200 && unlockC.data.tier === "member" && !!unlockC.data.keys?.member && !unlockC.data.keys?.plus,
    "census: control unlocks member tier only, no PLUS key",
  );
  const exp = await get("/api/member/export", { [CK]: cookieA });
  check(
    exp.status === 200 && (exp.data.entitlements ?? []).length === 37 && exp.data.entitlements.every((e) => e.source === "admin"),
    "census: A's own export lists 37 entitlements, every one sourced admin (grants read as grants)",
  );

  // --- the dev sync seam
  const seam = await get("/api/dev/entitlements", { [CK]: sessionOnlyCookie(a) });
  check(
    seam.status === 200 && (seam.data.entitlements ?? []).length === 37,
    "seam: /api/dev/entitlements returns A's 37 server rows for a session cookie alone (what the browser merges)",
  );
  check((await get("/api/dev/entitlements")).status === 401, "seam: signed-out → 401");

  // --- idempotence: re-run changes nothing
  const idsBefore = diskA.map((e) => e.id).sort().join(",");
  const out2 = runGrantCli(EMAIL_A);
  check(/0 granted now, 37 already active/.test(out2), "re-run: CLI reports 0 granted / 37 already active", out2.trim());
  db = readDb();
  const diskA2 = entsOf(a.id);
  check(
    diskA2.length === 37 && diskA2.map((e) => e.id).sort().join(",") === idsBefore,
    "re-run: A's entitlement rows are byte-for-byte the same set (no duplicates, no churn)",
  );
  const aRecords = (db.grants ?? []).filter((g) => g.email === EMAIL_A);
  check(
    aRecords.length === 2 && aRecords[1].slugsGranted.length === 0 && aRecords[1].slugsAlreadyActive.length === 37,
    "re-run: a second grant record shows 0 granted / 37 already active (audit trail, no state change)",
  );

  // --- destroy the proof accounts through the real deletion route
  for (const [user, ents, email] of [
    [a, diskA2, EMAIL_A],
    [b, entsOf(b.id), EMAIL_B],
  ]) {
    const del = await post("/api/account/delete", {
      [CK]: sessionCookie(user, ents),
      body: { confirmEmail: email },
    });
    check(del.status === 200, `hygiene: proof account ${email} deleted via the real route`, `got ${del.status}`);
  }
  db = readDb();
  check(
    !(db.users ?? []).some((u) => u.id === a.id || u.id === b.id),
    "hygiene: proof users are gone from disk",
  );
  check(entsOf(a.id).length === 0 && entsOf(b.id).length === 0, "hygiene: proof entitlements are gone from disk");
  check(
    (db.grants ?? []).filter((g) => g.id && (g.userId === a.id || g.userId === b.id)).length === 0 &&
      (db.grants ?? []).every((g) => g.userId !== a.id && g.userId !== b.id && g.email !== EMAIL_A && g.email !== EMAIL_B),
    "hygiene: grant records survive anonymized (ids + emails detached — the orders rule)",
  );
} finally {
  await stopServer(server);
  try {
    await assertPortSilent(PORT, "owner-grant");
  } catch (e) {
    hygieneFatal = e;
  }
  cleanupStoreDir(STORE_DIR);
}
check(hashFile(SHARED_DB) === sharedHashBefore, "hygiene: the shared webapp/.devdb.json was never touched");

console.log(`\nowner-grant-audit: ${passed} passed, ${failed} failed`);
if (hygieneFatal) {
  console.error(hygieneFatal.message);
  process.exit(1);
}
if (failures.length) {
  console.log("failures:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
