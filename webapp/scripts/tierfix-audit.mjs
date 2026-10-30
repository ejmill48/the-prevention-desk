#!/usr/bin/env node
/**
 * Tier Funnel Check FIX LOOP audit (Oct 18, 2026) — A1 / A3 / B1 proofs.
 * (B2 / C1 / C2 are byte censuses on the pipeline bake — proven from the
 * build_all.py output, recorded in the fix-loop addendum.)
 *
 * Phase 1 — UNIT: compiles lib/checkout.ts + lib/returnTo.ts standalone
 *   UNDER THE PROJECT'S OWN COMPILE SEMANTICS (tsconfig.json's strict +
 *   esModuleInterop + resolveJsonModule; only the emit shape — CommonJS
 *   into a temp dir — is the audit's). The flags are load-bearing: a
 *   bare non-strict compile loses the discriminated-union narrowing on
 *   validateGiftRecipient's result and dies TS2339 at checkout.ts's
 *   `valid.reason`, on bytes the project's own type check passes
 *   (Move 1 server-proof charge, Oct 28, 2026).
 *   and proves the buyAction decision matrix exhaustively:
 *     unconfigured            -> note    (signed in or out)
 *     configured + signed out -> account (NEVER a checkout URL)
 *     configured + signed in  -> checkout (email + user id + slug prefill;
 *                                retired PLUS10 opts ride NO code — Move 1)
 *     configured + unmapped   -> note
 *   plus safeNext/authHref: on-site paths pass, protocol-relative /
 *   absolute / backslash / empty are refused.
 *
 * Phase 2 — END-TO-END (dev store, plain build): boots `next start` and
 *   proves over HTTP —
 *     B1: signed-out GET /calculators carries the member lock note +
 *         Join free and ZERO calculator form bytes; a signed-in (dev
 *         cookie) request carries the full tool.
 *     A3: a paid order_created webhook for an email with NO account is
 *         recorded unmatched (userId null + buyer email), grants
 *         nothing; a status "pending" event is held and writes NOTHING
 *         (the payment gate, re-probed); after /api/dev/register mirrors
 *         the account, the buyer's first gated request heals the order —
 *         entitlement granted to the mirror account, order attached;
 *         a second gated request grants nothing twice (idempotent); an
 *         unmatched order for a never-registered email stays unmatched.
 *
 * Phase 3 — CONFIGURED SSR SWEEP: run with PD_TIERFIX_CONFIGURED=1
 *   against a build made with dummy NEXT_PUBLIC_LS_* env: signed-out
 *   GETs of /, /products, /cert/emt, /kit/fi2 contain ZERO
 *   lemonsqueezy.com/checkout/buy references. (The account/checkout decision
 *   itself renders client-side; Phase 1 proves the decision, this phase
 *   proves nothing leaks server-side.)
 *
 * Usage: node scripts/tierfix-audit.mjs [--phase3]
 * Prereq: `npm run build` has run (with dummy LS env for --phase3).
 * Exit 1 on any failure.
 *
 * HARNESS HYGIENE (Battery Hardening, V-2 lineage — see
 * scripts/harness-hygiene.mjs): the port is unique per run (pid-derived
 * in the 4500 block, PD_TIERFIX_PORT pinnable); a preflight refuses to
 * run on an occupied port; boot identity is asserted; teardown PROVES
 * the port went silent. The dev store is a per-run isolated directory
 * (PD_DEVDB_DIR) — the shared webapp/.devdb.json is never touched.
 */
import { spawn, execFileSync } from "node:child_process";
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
const STORE_DIR = isolatedStoreDir("tierfix");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const PORT = batteryPort("PD_TIERFIX_PORT", 4500, 97);
const BASE = `http://127.0.0.1:${PORT}`;
const PHASE3 = process.argv.includes("--phase3");
let hygieneFatal = null;

let passed = 0;
let failed = 0;
function check(cond, label, detail = "") {
  if (cond) {
    passed += 1;
    console.log(`  ✓ ${label}`);
  } else {
    failed += 1;
    console.log(`  ✗ FAIL: ${label}${detail ? ` — ${detail}` : ""}`);
  }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------------------
// Phase 1 — unit: buyAction matrix + returnTo
// ---------------------------------------------------------------------------
if (!PHASE3) {
  console.log("== Phase 1: buyAction + safeNext unit ==");
  const outDir = mkdtempSync(path.join(tmpdir(), "pd-tierfix-"));
  try {
    execFileSync(
      path.join(WEBAPP, "node_modules", ".bin", "tsc"),
      [
        path.join(WEBAPP, "lib", "checkout.ts"),
        path.join(WEBAPP, "lib", "returnTo.ts"),
        "--outDir", outDir,
        "--module", "commonjs",
        "--target", "es2022",
        "--skipLibCheck",
        // The project's compile semantics (tsconfig.json) — the
        // audit compiles the tree AS THE TREE IS CHECKED; without
        // --strict the union narrowing at checkout.ts's gift path
        // is lost and the compile dies on a phantom TS2339.
        "--strict",
        "--esModuleInterop",
        "--resolveJsonModule",
      ],
      { stdio: "pipe" },
    );
    const require = createRequire(import.meta.url);
    const co = require(path.join(outDir, "checkout.js"));
    const rt = require(path.join(outDir, "returnTo.js"));
    const user = { id: "u-123", email: "buyer@example.com" };

    delete process.env.NEXT_PUBLIC_LS_STORE_ID;
    delete process.env.NEXT_PUBLIC_LS_VARIANTS;
    check(co.buyAction("emt-guide", null).kind === "note", "unconfigured + signed out -> note");
    check(co.buyAction("emt-guide", user).kind === "note", "unconfigured + signed in -> note");

    process.env.NEXT_PUBLIC_LS_STORE_ID = "500541";
    process.env.NEXT_PUBLIC_LS_VARIANTS = JSON.stringify({ "emt-guide": "111", "emt-system": "222" });
    process.env.NEXT_PUBLIC_LS_STORE_SLUG = "thepreventiondesk";
    process.env.NEXT_PUBLIC_LS_VARIANT_UUIDS = JSON.stringify({
      "emt-guide": "uuid-emt-guide",
      "emt-system": "uuid-emt-system",
    });
    const gated = co.buyAction("emt-guide", null);
    check(gated.kind === "account", "configured + signed out -> account (the A1 gate)");
    check(!("url" in gated), "account action carries NO checkout URL");
    const live = co.buyAction("emt-guide", user);
    check(live.kind === "checkout", "configured + signed in -> checkout");
    check(
      live.kind === "checkout" &&
        live.url.includes("thepreventiondesk.lemonsqueezy.com/checkout/buy/uuid-emt-guide") &&
        live.url.includes("checkout%5Bemail%5D=buyer%40example.com") &&
        live.url.includes("checkout%5Bcustom%5D%5Buser_id%5D=u-123") &&
        live.url.includes("checkout%5Bcustom%5D%5Bproduct_slug%5D=emt-guide"),
      "checkout URL prefills email + user id + product slug",
      live.kind === "checkout" ? live.url : "",
    );
    check(co.buyAction("byob-2", user).kind === "note", "configured + unmapped slug -> note (BYOB stays clean)");
    // RETIRED (Pricing Simplification Move 1, Oct 28, 2026): PLUS10
    // opts are gone from the checkout vocabulary — even with the
    // legacy env var set and PLUS-shaped opts passed, NO discount
    // code rides a URL (the retired code refuses by absence; the
    // named refusal lives at the webhook/grant path).
    process.env.NEXT_PUBLIC_LEMONSQUEEZY_PLUS_DISCOUNT_CODE = "PLUS10";
    const plus = co.buyAction("emt-guide", user, { plusDiscount: true, issuedCode: "PLUS10HIST0001" });
    check(
      plus.kind === "checkout" && !plus.url.includes("discount_code"),
      "retired PLUS opts ride NO discount code (Move 1)",
      plus.kind === "checkout" ? plus.url : "",
    );
    const noPlus = co.buyAction("emt-guide", user, { plusDiscount: false });
    check(noPlus.kind === "checkout" && !noPlus.url.includes("discount_code"), "no discount code out of scope");

    check(rt.safeNext("/products") === "/products", "safeNext passes an on-site path");
    check(rt.safeNext("/cert/emt?from=buy") === "/cert/emt?from=buy", "safeNext passes path + query");
    check(rt.safeNext("//evil.example") === null, "safeNext refuses protocol-relative");
    check(rt.safeNext("https://evil.example") === null, "safeNext refuses absolute URL");
    check(rt.safeNext("/\\evil") === null, "safeNext refuses backslash trick");
    check(rt.safeNext(null) === null && rt.safeNext("") === null, "safeNext refuses empty");
    check(rt.authHref("/signup", "/kit/fi2") === "/signup?next=%2Fkit%2Ffi2", "authHref carries encoded next");
    check(rt.authHref("/login", null) === "/login", "authHref without next is the bare path");
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------------------
// HTTP helpers (phases 2 + 3)
// ---------------------------------------------------------------------------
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
const b64url = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  LEMONSQUEEZY_WEBHOOK_SECRET: "",
  GATE_ENABLED: "0",
  // Phase 2's /api/dev/register call rides the dev-routes fence —
  // ship the opener with the battery.
  PD_DEV_ROUTES: "1",
  // L1-01 cure (Oct 19, 2026): the webhook grants SOLELY from the paid
  // variant id — this battery's deliveries carry the fi2-guide variant
  // (720059) as a real LS order would, with custom_data kept in agreement.
  NEXT_PUBLIC_LS_VARIANTS: JSON.stringify({ "fi2-guide": "720059" }),
};
// In the isolated store a missing file IS the empty store (nothing has
// been written yet) — the row checks below read it that way.
const readDb = () =>
  fs.existsSync(DEV_DB)
    ? JSON.parse(fs.readFileSync(DEV_DB, "utf8"))
    : { orders: [], entitlements: {} };

// ---------------------------------------------------------------------------
// Phase 3 — configured SSR sweep
// ---------------------------------------------------------------------------
acquireBatteryLocks(WEBAPP, "tierfix");
await hygienePreflight([PORT], "set PD_TIERFIX_PORT to a free port");
if (PHASE3) {
  console.log("== Phase 3: configured SSR sweep (A1) ==");
  const server = startServer({});
  try {
    const up3 = await waitReady();
    check(up3, "server up (configured build)");
    assertBootIdentity(server, up3, "tierfix phase 3");
    for (const route of ["/", "/products", "/cert/emt", "/kit/fi2"]) {
      const res = await call("GET", route);
      check(res.status === 200, `GET ${route} -> 200`, `got ${res.status}`);
      check(
        !res.text.includes("lemonsqueezy.com/checkout/buy"),
        `signed-out ${route}: ZERO checkout anchors in SSR HTML`,
      );
    }
  } finally {
    await stopServer(server);
    try {
      await assertPortSilent(PORT, "tierfix phase 3");
    } catch (e) {
      hygieneFatal = e;
    }
    cleanupStoreDir(STORE_DIR);
  }
  console.log(`\nTIERFIX AUDIT (phase 3): ${passed} passed, ${failed} failed`);
  if (hygieneFatal) {
    console.error(hygieneFatal.message);
    process.exit(1);
  }
  process.exit(failed ? 1 : 0);
}

// ---------------------------------------------------------------------------
// Phase 2 — B1 + A3 end-to-end on the dev store
// ---------------------------------------------------------------------------
console.log("== Phase 2: B1 gate + A3 claim-heal over HTTP (dev store) ==");
const server = startServer(CLEAN_ENV);
try {
  const up2 = await waitReady();
  check(up2, "server up (dev store)");
  assertBootIdentity(server, up2, "tierfix phase 2");

  // --- B1: /calculators gate ---
  const signedOut = await call("GET", "/calculators");
  check(signedOut.status === 200, "signed-out /calculators -> 200");
  check(signedOut.text.includes("Members only"), "signed-out /calculators shows the member lock note");
  check(signedOut.text.includes("Join free"), "signed-out /calculators shows Join free");
  check(!signedOut.text.includes('id="occ-use"'), "signed-out /calculators carries NO calculator form bytes");
  const runStamp = Date.now();
  const memberHeader =
    ["pd" + "_session", b64url({ id: `tierfix-member-${runStamp}`, email: "member@example.com" })].join("=") +
    "; " +
    ["pd" + "_ent", b64url([])].join("=");
  const signedIn = await call("GET", "/calculators", { [CK]: memberHeader });
  check(signedIn.status === 200, "signed-in /calculators -> 200");
  check(signedIn.text.includes('id="occ-use"'), "signed-in /calculators carries the full tool");

  // --- A3: unmatched paid order, held event, heal, idempotence ---
  const stamp = Date.now();
  const guestEmail = `guest-${stamp}@example.com`;
  const orderId = `tierfix-order-${stamp}`;
  const webhook = (email, id, status) =>
    call("POST", "/api/webhooks/lemonsqueezy", {
      body: {
        meta: { event_name: "order_created", custom_data: { product_slug: "fi2-guide" } },
        data: {
          id: 987001,
          attributes: {
            user_email: email,
            identifier: id,
            total: 5900,
            status,
            first_order_item: { variant_id: 720059 },
          },
        },
      },
    });

  const held = await webhook(guestEmail, `tierfix-held-${stamp}`, "pending");
  check(held.data.held === true && held.data.granted === false, "pending order_created is HELD by the payment gate");
  let db = readDb();
  check(
    !db.orders.some((o) => o.id === `tierfix-held-${stamp}`),
    "held event wrote NO order row",
  );

  const unmatched = await webhook(guestEmail, orderId, "paid");
  check(unmatched.data.granted === false, "paid order for a guest email grants nothing at delivery");
  db = readDb();
  const row = db.orders.find((o) => o.id === orderId);
  check(!!row && row.userId === null, "order recorded UNMATCHED (userId null)");
  check(!!row && row.userEmail === guestEmail, "unmatched row carries the buyer email");
  check(
    !Object.values(db.entitlements).flat().some((e) => e.orderId === orderId),
    "no entitlement exists for the unmatched order",
  );

  const orphan = await webhook(`never-${stamp}@example.com`, `tierfix-orphan-${stamp}`, "paid");
  check(orphan.data.granted === false, "second guest order also recorded unmatched");

  const reg = await call("POST", "/api/dev/register", {
    body: { email: guestEmail, displayName: "Tierfix Guest" },
  });
  check(reg.status === 200 && !!reg.data.userId, "buyer account mirrored via /api/dev/register");
  const mirrorId = reg.data.userId;

  const guestHeader =
    ["pd" + "_session", b64url({ id: `tierfix-browser-${runStamp}`, email: guestEmail })].join("=") +
    "; " +
    ["pd" + "_ent", b64url([])].join("=");
  // The heal trigger is a gated ROUTE (/api/runs): the dev store keeps
  // its state in the route-handler module graph (the same graph the
  // webhook + register wrote through), while page bundles hold their
  // own long-lived copy of the file cache — a dev-double artifact. In
  // Supabase mode every surface reads the same live tables, so the
  // route trigger is the representative one. (400 = the route ran its
  // access resolution, then rejected the parameterless list call.)
  const gated = await call("GET", "/api/runs", { [CK]: guestHeader });
  check(gated.status === 400, "buyer's first gated request reaches access resolution (/api/runs)");

  db = readDb();
  const healedEnts = Object.values(db.entitlements)
    .flat()
    .filter((e) => e.orderId === orderId);
  check(healedEnts.length === 1, "claim-heal granted exactly ONE entitlement", `got ${healedEnts.length}`);
  check(
    healedEnts.length === 1 && healedEnts[0].userId === mirrorId && healedEnts[0].productSlug === "fi2-guide",
    "healed entitlement belongs to the buyer's account with the purchased product",
  );
  const healedRow = db.orders.find((o) => o.id === orderId);
  check(!!healedRow && healedRow.userId === mirrorId, "order row attached to the buyer's account");
  const orphanRow = db.orders.find((o) => o.id === `tierfix-orphan-${stamp}`);
  check(!!orphanRow && orphanRow.userId === null, "never-registered email's order stays unmatched");

  await call("GET", "/api/runs", { [CK]: guestHeader });
  db = readDb();
  check(
    Object.values(db.entitlements).flat().filter((e) => e.orderId === orderId).length === 1,
    "second gated request grants nothing twice (idempotent)",
  );
} finally {
  await stopServer(server);
  // Teardown WITH PROOF (V-2): the port must be silent, or the run fails
  // loudly instead of leaving a server to contaminate the next run.
  try {
    await assertPortSilent(PORT, "tierfix");
  } catch (e) {
    hygieneFatal = e;
  }
  cleanupStoreDir(STORE_DIR);
}

console.log(`\nTIERFIX AUDIT: ${passed} passed, ${failed} failed`);
if (hygieneFatal) {
  console.error(hygieneFatal.message);
  process.exit(1);
}
process.exit(failed ? 1 : 0);
