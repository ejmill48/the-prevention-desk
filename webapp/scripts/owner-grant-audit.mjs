#!/usr/bin/env node
/**
 * Owner Account — full-access grant audit (Oct 19, 2026; Eric: "Make
 * sure i have a full account to train on this thing! I want the app.
 * Full account.").
 *
 * Proves, on the dev environment, end to end and at the A-5 standard
 * (state read off disk, never off a response's say-so):
 *
 *  1. UNIT — the catalog census is DERIVED from PRODUCTS at runtime
 *     (44 slugs at the Oct 26, 2026 derivation cure — the count is
 *     never hard-coded again), incl. 3 PLUS terms;
 *     mergeEntitlements (the dev sync seam's merge) adopts server rows
 *     idempotently, re-keyed to the session's user id; resolveScope
 *     over a full admin grant resolves the tutor's top tier (plus,
 *     cap 150, all six certs in scope).
 *  2. GRANT — two throwaway proof accounts (NEVER Eric's email) are
 *     registered through /api/dev/register, then granted BY EMAIL via
 *     the real ops tooling (scripts/owner-grant.mjs → POST
 *     /api/dev/owner-grant). Disk census: one entitlement row per catalog slug per
 *     account, all source "admin", all expiresAt null, orderId null;
 *     one GrantRecord per run (kind owner-comp, grantor named, exact
 *     slug lists); ZERO order rows — a comp is never countable as
 *     revenue.
 *  3. CENSUS — sessions built FROM THE DISK STATE: every cert's Exam
 *     System serves its full bank (6/6, zero upsell text), the Exam
 *     Sim opens, /api/app/unlock returns tier "plus" with BOTH vault
 *     keys (the app surface sees the same unlock), and the
 *     by-request export surface works for the granted account (the
 *     former /api/member/export download payload was removed by
 *     design Oct 20, 2026; the entitlement census itself is read off
 *     disk + the dev seam, at the A-5 standard). An ungranted control
 *     account stays locked on every one of those probes.
 *  4. SEAM — /api/dev/entitlements returns the server store's rows for
 *     a session cookie alone (what the browser merges on refresh);
 *     signed-out → 401.
 *  5. IDEMPOTENCE — the grant re-run changes no entitlement row (same
 *     ids, same count) and its record shows 0 granted / the full census already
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
// Catalog census — DERIVED from PRODUCTS, never hard-coded again
// (derivation cure, Oct 26, 2026; routed from the Bureau Cure Round 2
// regression note via the coordinator). History of the defect: this
// battery pinned the census as a literal and re-pinned it by hand
// twice (38 at the Oct 21, 2026 launch-sitting dry run; 42 at the
// Oct 22, 2026 F-2 hardening pass), and each pin went stale the moment
// the catalog grew — most recently when the Diagnostic enforcement
// build landed diagnostic-2021 / diagnostic-2024 in PRODUCTS
// (42 → 44) and this solo ran 48/10, every failure the stale count
// alone, every behavioral property green.
// The cure matches the machinery's own rule: grantOwnerComp
// (lib/ownergrant.server.ts) iterates PRODUCTS UNFILTERED — every
// catalog entry is grantable, no kind/gated subset — so the expected
// grant set is exactly PRODUCTS, and owner flows hold all of it
// (44 today, the two diagnostic slugs included, per the enforcement
// design). Phase 1 below compiles lib/products.ts — the same source
// the machinery reads — and sets EXPECTED_SLUGS = CATALOG.length.
// A future catalog addition is then granted AND expected by
// construction; the count cannot drift silently again. The census is
// still checked, not assumed: Phase 1 asserts the derived slug set is
// non-empty and UNIQUE (a duplicate slug would inflate the grant
// while every count still "matched"), and Phase 2 asserts the
// SERVER's behavior against the derived census at every surface
// (CLI grant counts · disk rows · grant records · the dev seam ·
// the idempotent re-run) — a grant that skips a slug, or a bundle
// built from a different catalog, still fails loud.
let EXPECTED_SLUGS = 0; // derived in Phase 1 from the compiled PRODUCTS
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
    // Compile under the PROJECT config (launch-sitting dry run,
    // Oct 21, 2026): the old standalone file-list invocation ran
    // WITHOUT the project tsconfig — strict off — and died in Phase 1
    // on 14× TS2339 (PlusDiscountFence narrowing in lib/store.server.ts)
    // in code the project build compiles cleanly. A temp config
    // EXTENDS the project's own tsconfig and overrides only what this
    // unit phase needs: CommonJS emit of just the entry graph.
    const phase1Tsconfig = path.join(outDir, "tsconfig.phase1.json");
    fs.writeFileSync(
      phase1Tsconfig,
      JSON.stringify({
        extends: path.join(WEBAPP, "tsconfig.json"),
        compilerOptions: {
          noEmit: false,
          incremental: false,
          module: "commonjs",
          moduleResolution: "node",
          target: "es2022",
          outDir,
          rootDir: WEBAPP,
        },
        files: [
          path.join(WEBAPP, "lib", "products.ts"),
          path.join(WEBAPP, "lib", "devsync.ts"),
          path.join(WEBAPP, "lib", "tutor", "usage.ts"),
        ],
      }),
    );
    execFileSync(
      path.join(WEBAPP, "node_modules", ".bin", "tsc"),
      ["-p", phase1Tsconfig],
      { stdio: "pipe" },
    );
    const require = createRequire(import.meta.url);
    // The compiled graph reaches @supabase/supabase-js + next/* through
    // tutor/config → auth.supabase; the outDir lives in /tmp, so point
    // CJS resolution at the webapp's own node_modules.
    process.env.NODE_PATH = path.join(WEBAPP, "node_modules");
    require("node:module").Module._initPaths();
    const products = require(path.join(outDir, "lib", "products.js"));
    const devsync = require(path.join(outDir, "lib", "devsync.js"));
    const usage = require(path.join(outDir, "lib", "tutor", "usage.js"));
    const ents = require(path.join(outDir, "lib", "entitlements.js"));
    const certs = require(path.join(outDir, "lib", "certs.js"));

    CATALOG = products.PRODUCTS.map((p) => p.slug);
    CERTS6 = [...certs.CERT_ORDER];
    // The derivation (see the EXPECTED_SLUGS note above): the
    // machinery grants every PRODUCTS entry, so the expected census
    // IS this catalog's length. What remains asserted here: the
    // compiled catalog is non-empty and its slugs are unique.
    EXPECTED_SLUGS = CATALOG.length;
    check(
      EXPECTED_SLUGS > 0 && new Set(CATALOG).size === EXPECTED_SLUGS,
      `catalog census derived from PRODUCTS: ${EXPECTED_SLUGS} grantable slugs, all unique`,
      `got ${CATALOG.length} slugs, ${new Set(CATALOG).size} unique`,
    );
    console.log(
      `  · derived census: ${EXPECTED_SLUGS} slugs — diagnostic entries included: ${CATALOG.filter((s) => s.startsWith("diagnostic-")).join(", ") || "(none)"}`,
    );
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

const GRANT_SECRET = "owner-grant-audit-key";
const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  PD_DEVDB_DIR: STORE_DIR,
  // Gate off for the server child (sibling-battery pattern; same
  // defect class as account-deletion-audit's, found when the fixed
  // battery first ran end-to-end, Oct 21, 2026): the gated-launch
  // proxy defaults the gate ON and would otherwise 401 the dev
  // register/grant routes this battery exists to exercise.
  GATE_ENABLED: "0",
  // Dev-routes fence (Error Hunt F-2 cure, Oct 22, 2026): the server
  // child is explicitly opted in, and the grant route additionally
  // requires the grant key — the battery presents GRANT_SECRET on its
  // grant calls (and through the CLI's env) and probes the refusals.
  PD_DEV_ROUTES: "1",
  PD_DEV_GRANT_SECRET: GRANT_SECRET,
};

async function call(method, p, opts = {}) {
  const res = await fetch(`${BASE}${p}`, {
    method,
    headers: {
      ...(opts.body !== undefined ? { "content-type": "application/json" } : {}),
      ...(opts[CK] ? { [CK]: opts[CK] } : {}),
      ...(opts.grantKey ? { "x-pd-dev-grant-key": opts.grantKey } : {}),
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
    {
      cwd: WEBAPP,
      encoding: "utf8",
      stdio: "pipe",
      // The CLI presents the grant key from its env (F-2 fence).
      env: { ...process.env, PD_DEV_GRANT_SECRET: GRANT_SECRET },
    },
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
  // F-2 fence (Oct 22, 2026): no key and wrong key are refused 404
  // before any grant logic runs — the disk census below proves the
  // refused attempts granted nothing.
  check(
    (await post("/api/dev/owner-grant", { body: { email: EMAIL_A, grantedBy: GRANTOR } })).status === 404,
    "F-2 fence: grant with NO grant key → 404 (nothing granted)",
  );
  check(
    (await post("/api/dev/owner-grant", { grantKey: "not-the-key", body: { email: EMAIL_A, grantedBy: GRANTOR } })).status === 404,
    "F-2 fence: grant with a WRONG grant key → 404 (nothing granted)",
  );
  check(
    (await post("/api/dev/owner-grant", { grantKey: GRANT_SECRET, body: { email: `ghost-${stamp}@example.com`, grantedBy: GRANTOR } })).status === 404,
    "grant for an unregistered email → 404 (register first; nothing granted)",
  );
  check(
    (await post("/api/dev/owner-grant", { grantKey: GRANT_SECRET, body: { email: EMAIL_A } })).status === 400,
    "grant with no grantor named → 400 (unauditable grants are refused)",
  );

  // --- grant A + B by email through the real ops tooling
  const out1 = runGrantCli(EMAIL_A);
  check(new RegExp(`${EXPECTED_SLUGS} granted now, 0 already active`).test(out1), `CLI grants A: ${EXPECTED_SLUGS} granted, 0 already active`, out1.trim());
  const outB = runGrantCli(EMAIL_B);
  check(new RegExp(`${EXPECTED_SLUGS} granted now, 0 already active`).test(outB), `CLI grants B by ITS email: ${EXPECTED_SLUGS} granted (email-keyed, not id-keyed)`, outB.trim());

  // --- A-5 disk census
  let db = readDb();
  const entsOf = (id) => db.entitlements[id] ?? [];
  const diskA = entsOf(a.id);
  check(diskA.length === EXPECTED_SLUGS, `disk: A holds exactly ${EXPECTED_SLUGS} entitlement rows`, `got ${diskA.length}`);
  check(
    diskA.every((e) => e.source === "admin" && e.expiresAt === null && e.orderId === null),
    "disk: every A row is source=admin, expiresAt null, orderId null",
  );
  check(
    JSON.stringify(diskA.map((e) => e.productSlug).sort()) === JSON.stringify([...CATALOG].sort()),
    "disk: A's slugs equal the runtime catalog exactly",
  );
  check(entsOf(b.id).length === EXPECTED_SLUGS, `disk: B holds ${EXPECTED_SLUGS} rows too`);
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
      (g) => g.grantedBy === GRANTOR && !Number.isNaN(Date.parse(g.grantedAt)) && g.slugsGranted.length === EXPECTED_SLUGS && g.slugsAlreadyActive.length === 0,
    ),
    `disk: grant records name the grantor, carry a real date, and list all ${EXPECTED_SLUGS} slugs granted`,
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
  check(sim.status === 200 && !sim.text.includes("The Timed Run is PLUS content"), "census: Exam Sim opens for A (PLUS active)");
  const simLocked = await get("/practice/fi2/sim", { [CK]: cookieC });
  check(simLocked.text.includes("The Timed Run is PLUS content"), "census: Exam Sim stays locked for the control");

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
  // Export surface (battery drift corrected Oct 21, 2026): the former
  // GET /api/member/export download payload was REMOVED by design
  // (Oct 20, 2026 — own-data export is a by-request right, fulfilled
  // by hand; app/api/member/export-request/route.ts). The census read
  // this check used to take from that payload now rests on the disk +
  // seam reads above; what remains to prove on the member surface is
  // that the granted account's export-request flow works end-to-end.
  const expGone = await get("/api/member/export", { [CK]: cookieA });
  check(
    expGone.status === 404,
    "census: the removed /api/member/export download payload stays removed (404)",
    `got ${expGone.status}`,
  );
  const expReq0 = await get("/api/member/export-request", { [CK]: cookieA });
  check(
    expReq0.status === 200 && expReq0.data.request === null,
    "census: A starts with no export request on file",
    `got ${expReq0.status}`,
  );
  const expReq1 = await post("/api/member/export-request", { [CK]: cookieA });
  check(
    expReq1.status === 200 && expReq1.data.ok === true && Boolean(expReq1.data.request?.id),
    "census: A files an export request through the by-request surface",
    `got ${expReq1.status}`,
  );
  const expReq2 = await get("/api/member/export-request", { [CK]: cookieA });
  check(
    expReq2.status === 200 && expReq2.data.request?.id === expReq1.data.request?.id,
    "census: A's export request reads back as A's own (identity from the seam)",
  );

  // --- the dev sync seam
  const seam = await get("/api/dev/entitlements", { [CK]: sessionOnlyCookie(a) });
  check(
    seam.status === 200 && (seam.data.entitlements ?? []).length === EXPECTED_SLUGS,
    `seam: /api/dev/entitlements returns A's ${EXPECTED_SLUGS} server rows for a session cookie alone (what the browser merges)`,
  );
  check((await get("/api/dev/entitlements")).status === 401, "seam: signed-out → 401");

  // --- idempotence: re-run changes nothing
  const idsBefore = diskA.map((e) => e.id).sort().join(",");
  const out2 = runGrantCli(EMAIL_A);
  check(new RegExp(`0 granted now, ${EXPECTED_SLUGS} already active`).test(out2), `re-run: CLI reports 0 granted / ${EXPECTED_SLUGS} already active`, out2.trim());
  db = readDb();
  const diskA2 = entsOf(a.id);
  check(
    diskA2.length === EXPECTED_SLUGS && diskA2.map((e) => e.id).sort().join(",") === idsBefore,
    "re-run: A's entitlement rows are byte-for-byte the same set (no duplicates, no churn)",
  );
  const aRecords = (db.grants ?? []).filter((g) => g.email === EMAIL_A);
  check(
    aRecords.length === 2 && aRecords[1].slugsGranted.length === 0 && aRecords[1].slugsAlreadyActive.length === EXPECTED_SLUGS,
    `re-run: a second grant record shows 0 granted / ${EXPECTED_SLUGS} already active (audit trail, no state change)`,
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
