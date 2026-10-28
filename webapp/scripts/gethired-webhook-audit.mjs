#!/usr/bin/env node
/**
 * Get Hired Run Pack webhook audit (wave 2c, Oct 19, 2026) — the money
 * path for the Desk's one consumable SKU, gethired-run-pack ($29).
 *
 * What it proves:
 *   UNIT phase (lib/gethired.server.ts compiled standalone, dev store):
 *     · unspentUnlockCount counts LOOP sources only — a member holding
 *       ONLY an ai_review token has a loop count of 0;
 *     · consumeUnlock returns null on a review-only balance and never
 *       spends the review token; with loop tokens present it spends the
 *       oldest LOOP token (run_pack before grant by grant order);
 *     · revokeUnspentUnlocks revokes only unspent tokens of the named
 *       source (consumed rows and other sources untouched, idempotent);
 *     · revokeRunPackOnRefund AT ORDER GRAIN (RT-04/RT-10 re-attack):
 *       tokens carry their order id (purchaseId); a refund considers
 *       ONLY its own order's rows — zero loop use of that order →
 *       that order's unspent run_pack + ai_review revoked; ≥1 of that
 *       order's loop tokens consumed → NOTHING revoked, that order's
 *       unspent rows FROZEN, human reconciliation flagged; a second
 *       order's tokens are never touched by the first order's refund
 *       or dispute, and legacy rows with no purchase binding are
 *       never auto-revoked or auto-frozen; members isolated.
 *   HTTP phase (the cured LS webhook, dev store, signed events):
 *     · forged deliveries grant NOTHING — a wrong webhook secret (401),
 *       a variant whose paid mapping is NOT the pack while
 *       custom_data claims the pack (grants only the paid variant's
 *       product, mints zero tokens), and a $0.01 amount on the pack
 *       variant (amount_mismatch hold, no order row, no tokens);
 *     · a genuine pack order ($29.00, pack variant) mints exactly
 *       4 run_pack + 1 ai_review tokens and writes exactly one marker
 *       entitlement + one order row;
 *     · the SAME order delivered twice mints once (grants-by-order
 *       marker via the entitlement row);
 *     · order_refunded on a zero-use pack revokes all 5 unspent tokens;
 *     · order_refunded after one loop token was consumed revokes
 *       NOTHING — the consumed row stays intact, the order's unspent
 *       remainder is FROZEN, and the response flags human
 *       reconciliation (partial use is Eric's discretion);
 *     · IDENTIFIER CONSISTENCY (Lane D / RT3-LOW-1): a pack refund
 *       whose payload omits attributes.identifier (so its order key
 *       falls back to the numeric data.id — a different key than the
 *       grant recorded) performs NEITHER effect: the marker
 *       entitlement stays live AND all 5 tokens stay spendable,
 *       because entitlement and token effects now key off the SAME
 *       resolved order record; the identifier-carrying refund of
 *       the same order then lands BOTH effects;
 *     · ORDER GRAIN over HTTP (re-attack battery): a buyer with two
 *       pack orders who refunds order #1 loses ONLY order #1's
 *       tokens (order #2's 4+1 stay spendable); a dispute freezes
 *       only the disputed order's rows; heal-minted tokens carry
 *       their order id and refund correctly;
 *     · member isolation: one buyer's grants/refunds never move
 *       another buyer's ledger;
 *     · CLAIM-HEAL (wave 2c gap-fill): a pack order whose buyer is
 *       UNMATCHED at delivery grants nothing then (no marker, no
 *       tokens); once the account appears, the claim-heal (the first
 *       gated request, tierfix pattern) lands the FULL grant — the
 *       marker entitlement plus exactly 4 run_pack + 1 ai_review —
 *       and a second heal (fresh session id, so the access seam's
 *       per-user throttle does not mask the re-run) mints nothing
 *       more: the heal writes the marker, so any later heal takes
 *       the attach-only branch.
 *
 * Usage: node scripts/gethired-webhook-audit.mjs
 * Prereq: a production build exists. In the shared tree `npm run build`
 * works; in the isolated gethired worktree (node_modules is a symlink
 * outside the Turbopack root) build with `npx next build --webpack`.
 * Exit 1 on any failure.
 *
 * HARNESS HYGIENE (scripts/harness-hygiene.mjs): pid-derived port in
 * the 7700 block (PD_GETHIRED_WEBHOOK_PORT pinnable); preflight
 * refusal; boot identity asserted; teardown proves the port silent;
 * per-run isolated dev stores for BOTH phases. GATE_ENABLED=0 is
 * passed to the server child (the launch gate is not the money path).
 */
import { spawn, execFileSync } from "node:child_process";
import { createHmac } from "node:crypto";
import fs from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire, Module } from "node:module";
import {
  acquireBatteryLocks,
  assertBootIdentity,
  assertPortSilent,
  batteryPort,
  cleanupStoreDir,
  hygienePreflight,
  isolatedStoreDir,
} from "./harness-hygiene.mjs";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STORE_DIR = isolatedStoreDir("gethired-webhook");
const UNIT_STORE_DIR = isolatedStoreDir("gethired-webhook-unit");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const PORT = batteryPort("PD_GETHIRED_WEBHOOK_PORT", 7700, 97);
const BASE = `http://127.0.0.1:${PORT}`;
const SECRET = "ghwh-test-webhook-secret";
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
const stamp = Date.now();

/* ===================================================================== */
/* UNIT phase — the ledger seam, compiled standalone                     */
/* ===================================================================== */
console.log("== Get Hired webhook audit — UNIT: ledger seam (standalone compile, dev store) ==");
process.env.PD_DEVDB_DIR = UNIT_STORE_DIR;
delete process.env.NEXT_PUBLIC_SUPABASE_URL;
delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
process.env.NODE_PATH = path.join(WEBAPP, "node_modules");
Module._initPaths();

const unitOut = mkdtempSync(path.join(tmpdir(), "pd-ghwh-unit-"));
execFileSync(
  path.join(WEBAPP, "node_modules", ".bin", "tsc"),
  [
    path.join(WEBAPP, "lib", "gethired.server.ts"),
    "--outDir", unitOut,
    "--module", "commonjs",
    "--target", "es2022",
    "--skipLibCheck",
    "--strict",
    "--esModuleInterop",
  ],
  { stdio: "pipe" },
);
check(fs.existsSync(path.join(unitOut, "gethired.server.js")), "U0: standalone compile produced gethired.server.js");
const require = createRequire(import.meta.url);
const gh = require(path.join(unitOut, "gethired.server.js"));

// --- U1: a review-only balance can never pay for a run ----------------
const u1 = { id: `ghwh-u1-${stamp}`, email: `ghwh-u1-${stamp}@example.com` };
const orderU1 = `ghwh-order-u1-${stamp}`;
await gh.grantUnlocks(u1, 1, "ai_review", orderU1);
check((await gh.unspentUnlockCount(u1)) === 0, "U1: unspentUnlockCount excludes ai_review (review-only balance counts 0 loops)");
check((await gh.unspentReviewCount(u1)) === 1, "U1: the review token is counted in its own lane (unspentReviewCount = 1)");
check((await gh.consumeUnlock(u1, "ghwh-run-x")) === null, "U1: consumeUnlock returns null on a review-only balance");
check((await gh.unspentReviewCount(u1)) === 1, "U1: the failed consume did not spend the review token");

// --- U2: loop tokens spend oldest-first, review token never a candidate
await gh.grantUnlocks(u1, 2, "run_pack", orderU1);
await gh.grantUnlocks(u1, 1, "grant");
check((await gh.unspentUnlockCount(u1)) === 3, "U2: loop count = 2 run_pack + 1 grant = 3 (review token not counted)");
const spent = await gh.consumeUnlock(u1, "ghwh-run-1");
check(!!spent && spent.source === "run_pack", "U2: consumeUnlock spent the oldest LOOP token (run_pack), never the ai_review token");
check((await gh.unspentUnlockCount(u1)) === 2, "U2: loop count drops to 2 after one consume");
check((await gh.unspentReviewCount(u1)) === 1, "U2: review token still unspent after the loop consume");

// --- U3: refund after a consume revokes NOTHING (and now FREEZES
// the refunded order's unspent remainder — RT-10 re-attack) ---------
const afterConsume = await gh.revokeRunPackOnRefund(u1, orderU1);
check(
  afterConsume.consumedLoopTokens === 1 && afterConsume.revoked === 0 && afterConsume.humanReconciliation === true,
  "U3: refund with ≥1 consumed loop token revokes nothing and flags human reconciliation",
  JSON.stringify(afterConsume),
);
const u1Tokens = await gh.listUnlocks(u1);
check(
  u1Tokens.filter((t) => t.consumedAt).length === 1 && u1Tokens.every((t) => !t.revokedAt),
  "U3: consumed row intact and NO token (loop or review) was revoked",
);
check(
  afterConsume.frozen === 2 &&
    u1Tokens.filter((t) => t.purchaseId === orderU1 && !t.consumedAt).every((t) => t.frozenAt),
  "U3/RT-10-NEW: the refund FROZE the order's 2 unspent rows (1 loop + 1 review) instead of leaving them spendable",
  JSON.stringify(afterConsume),
);
check(
  u1Tokens.filter((t) => t.source === "grant").every((t) => !t.frozenAt && !t.revokedAt),
  "U3/RT-GRAIN: the unbound grant token (no purchase id) was neither frozen nor revoked by the order's refund",
);

// --- U4: zero-use refund revokes every unspent token -------------------
const u2 = { id: `ghwh-u2-${stamp}`, email: `ghwh-u2-${stamp}@example.com` };
const orderU2 = `ghwh-order-u2-${stamp}`;
await gh.grantUnlocks(u2, 4, "run_pack", orderU2);
await gh.grantUnlocks(u2, 1, "ai_review", orderU2);
const zeroUse = await gh.revokeRunPackOnRefund(u2, orderU2);
check(
  zeroUse.consumedLoopTokens === 0 && zeroUse.revoked === 5 && zeroUse.humanReconciliation === false,
  "U4: zero-use refund revokes 4 run_pack + 1 ai_review = 5",
  JSON.stringify(zeroUse),
);
check(
  (await gh.unspentUnlockCount(u2)) === 0 && (await gh.unspentReviewCount(u2)) === 0,
  "U4: both counts read 0 after the zero-use revoke",
);
check((await gh.revokeUnspentUnlocks(u2, "run_pack")) === 0, "U4: revokeUnspentUnlocks is idempotent (a second pass revokes 0)");

// --- U5: revoke is source-scoped; members are isolated -----------------
const u3 = { id: `ghwh-u3-${stamp}`, email: `ghwh-u3-${stamp}@example.com` };
await gh.grantUnlocks(u3, 1, "run_pack");
await gh.grantUnlocks(u3, 1, "ai_review");
check((await gh.revokeUnspentUnlocks(u3, "run_pack")) === 1, "U5: revokeUnspentUnlocks(run_pack) revokes exactly the 1 run_pack token");
check((await gh.unspentReviewCount(u3)) === 1, "U5: the ai_review token of the same member is untouched by a run_pack revoke");
check(
  (await gh.listUnlocks(u1)).filter((t) => !t.revokedAt).length === 4,
  "U5: member isolation — u2/u3 revokes never touched u1's ledger (4 unrevoked rows remain)",
);

// --- U6: RT-10 freeze — frozen tokens are unspendable, uncounted,
// and a later refund's revocation supersedes the freeze ------------
const u4 = { id: `ghwh-u4-${stamp}`, email: `ghwh-u4-${stamp}@example.com` };
const orderU4 = `ghwh-order-u4-${stamp}`;
await gh.grantUnlocks(u4, 4, "run_pack", orderU4);
await gh.grantUnlocks(u4, 1, "ai_review", orderU4);
check((await gh.freezeUnspentPackTokens(u4, orderU4)) === 5, "U6/RT-10: freeze stamps all 5 unspent pack-sourced tokens of the disputed order");
check((await gh.freezeUnspentPackTokens(u4, orderU4)) === 0, "U6/RT-10: a second freeze is a no-op (already frozen)");
check(
  (await gh.unspentUnlockCount(u4)) === 0 && (await gh.unspentReviewCount(u4)) === 0,
  "U6/RT-10: frozen tokens count as spendable NOWHERE (loop count 0, review count 0)",
);
check((await gh.consumeUnlock(u4, "ghwh-run-frozen")) === null, "U6/RT-10: a frozen loop token cannot be consumed");
check((await gh.consumeReviewToken(u4, "ghwh-run-frozen")) === null, "U6/RT-10: a frozen review token cannot be consumed");
const u4AfterFreeze = await gh.listUnlocks(u4);
check(
  u4AfterFreeze.every((t) => t.frozenAt && !t.consumedAt && !t.revokedAt),
  "U6/RT-10: frozen rows are unspent and unrevoked — frozen is a distinct state, not a revocation",
);
const u4Refund = await gh.revokeRunPackOnRefund(u4, orderU4);
check(
  u4Refund.revoked === 5 && u4Refund.humanReconciliation === false,
  "U6/RT-10: a REFUND after dispute revokes the frozen tokens (revocation supersedes freeze)",
  JSON.stringify(u4Refund),
);
const u4Final = await gh.listUnlocks(u4);
check(
  u4Final.every((t) => t.revokedAt && !t.frozenAt),
  "U6/RT-10: after the refund, every row is revoked and the freeze stamps are cleared",
);

// --- U7: RT-04/RT-10 RE-ATTACK — refund/dispute at ORDER grain -----
// One buyer, TWO pack orders. The re-attack proved the old
// account-wide rule revoked all 10 tokens when ONE order refunded.
const u5 = { id: `ghwh-u5-${stamp}`, email: `ghwh-u5-${stamp}@example.com` };
const grainA = `ghwh-grain-a-${stamp}`;
const grainB = `ghwh-grain-b-${stamp}`;
await gh.grantUnlocks(u5, 4, "run_pack", grainA);
await gh.grantUnlocks(u5, 1, "ai_review", grainA);
await gh.grantUnlocks(u5, 4, "run_pack", grainB);
await gh.grantUnlocks(u5, 1, "ai_review", grainB);
check(
  (await gh.listUnlocks(u5)).every((t) => t.purchaseId === grainA || t.purchaseId === grainB),
  "U7/RT-GRAIN: every minted token carries its order id (purchase binding stamped at mint)",
);
const grainRefundA = await gh.revokeRunPackOnRefund(u5, grainA);
check(
  grainRefundA.revoked === 5 && grainRefundA.humanReconciliation === false && grainRefundA.purchaseId === grainA,
  "U7/RT-GRAIN: refunding order A (zero use) revokes exactly A's 5 tokens",
  JSON.stringify(grainRefundA),
);
const u5AfterA = await gh.listUnlocks(u5);
check(
  u5AfterA.filter((t) => t.purchaseId === grainA).every((t) => t.revokedAt) &&
    u5AfterA.filter((t) => t.purchaseId === grainB).every((t) => !t.revokedAt && !t.frozenAt && !t.consumedAt),
  "U7/RT-GRAIN: order B's 5 tokens are untouched by order A's refund — unrevoked, unfrozen, unspent",
);
check(
  (await gh.unspentUnlockCount(u5)) === 4 && (await gh.unspentReviewCount(u5)) === 1,
  "U7/RT-GRAIN: order B's 4 loop + 1 review tokens still count as spendable after A's refund",
);
const grainSpent = await gh.consumeUnlock(u5, "ghwh-run-grain-b");
check(
  !!grainSpent && grainSpent.purchaseId === grainB,
  "U7/RT-GRAIN: a consume after A's refund spends an order-B token (B is genuinely spendable)",
);
const grainRefundB = await gh.revokeRunPackOnRefund(u5, grainB);
check(
  grainRefundB.consumedLoopTokens === 1 && grainRefundB.revoked === 0 && grainRefundB.frozen === 4 && grainRefundB.humanReconciliation === true,
  "U7/RT-10-NEW: refunding order B after 1 consume revokes nothing, freezes B's 4 unspent rows, flags human reconciliation",
  JSON.stringify(grainRefundB),
);
check(
  (await gh.unspentUnlockCount(u5)) === 0 && (await gh.unspentReviewCount(u5)) === 0,
  "U7/RT-10-NEW: B's frozen remainder counts as spendable NOWHERE (loop 0, review 0)",
);
check((await gh.consumeUnlock(u5, "ghwh-run-grain-b2")) === null, "U7/RT-10-NEW: a frozen loop token cannot be consumed");
check((await gh.consumeReviewToken(u5, "ghwh-run-grain-b2")) === null, "U7/RT-10-NEW: a frozen review token cannot be consumed");
// Dispute re-scoped to the disputed order the same way.
const u6 = { id: `ghwh-u6-${stamp}`, email: `ghwh-u6-${stamp}@example.com` };
const grainC = `ghwh-grain-c-${stamp}`;
const grainD = `ghwh-grain-d-${stamp}`;
await gh.grantUnlocks(u6, 4, "run_pack", grainC);
await gh.grantUnlocks(u6, 1, "ai_review", grainC);
await gh.grantUnlocks(u6, 4, "run_pack", grainD);
await gh.grantUnlocks(u6, 1, "ai_review", grainD);
check((await gh.freezeUnspentPackTokens(u6, grainC)) === 5, "U7/RT-GRAIN: a dispute on order C freezes exactly C's 5 tokens");
const u6Tokens = await gh.listUnlocks(u6);
check(
  u6Tokens.filter((t) => t.purchaseId === grainC).every((t) => t.frozenAt) &&
    u6Tokens.filter((t) => t.purchaseId === grainD).every((t) => !t.frozenAt && !t.revokedAt),
  "U7/RT-GRAIN: order D's tokens are untouched by order C's dispute",
);
check((await gh.unspentUnlockCount(u6)) === 4, "U7/RT-GRAIN: order D's 4 loop tokens remain spendable during C's dispute");
// Legacy rows (no purchase binding) are never auto-touched.
const u7 = { id: `ghwh-u7-${stamp}`, email: `ghwh-u7-${stamp}@example.com` };
await gh.grantUnlocks(u7, 4, "run_pack");
await gh.grantUnlocks(u7, 1, "ai_review");
check(
  (await gh.freezeUnspentPackTokens(u7, `ghwh-legacy-order-${stamp}`)) === 0,
  "U7/RT-GRAIN: a dispute naming an order with no stamped rows freezes NOTHING (legacy rows are unattributable)",
);
const legacyRefund = await gh.revokeRunPackOnRefund(u7, `ghwh-legacy-order-${stamp}`);
check(
  legacyRefund.revoked === 0 && legacyRefund.frozen === 0 && legacyRefund.humanReconciliation === true,
  "U7/RT-GRAIN: a refund for an unattributable order touches nothing and flags human reconciliation",
  JSON.stringify(legacyRefund),
);
check(
  (await gh.listUnlocks(u7)).every((t) => !t.revokedAt && !t.frozenAt) && (await gh.unspentUnlockCount(u7)) === 4,
  "U7/RT-GRAIN: legacy null-purchase tokens remain live and spendable after both order events",
);

/* ===================================================================== */
/* HTTP phase — the webhook over signed deliveries                       */
/* ===================================================================== */
console.log("== Get Hired webhook audit — HTTP: signed LS deliveries (dev store) ==");

// Prices (lib/products.ts): gethired-run-pack $29 (no plusPrice),
// ff1-guide $59.
const VARIANTS = { "gethired-run-pack": "710029", "ff1-guide": "710059" };
const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  LEMONSQUEEZY_WEBHOOK_SECRET: SECRET,
  GATE_ENABLED: "0",
  PD_DEV_ROUTES: "1",
  NEXT_PUBLIC_LS_VARIANTS: JSON.stringify(VARIANTS),
};

const readDb = () =>
  fs.existsSync(DEV_DB)
    ? JSON.parse(fs.readFileSync(DEV_DB, "utf8"))
    : { orders: [], entitlements: {}, getHiredUnlocks: [] };
const unlocksFor = (db, userId) => (db.getHiredUnlocks ?? []).filter((t) => t.userId === userId);
const entsFor = (db, userId) => db.entitlements[userId] ?? [];
const unspent = (list) => list.filter((t) => !t.consumedAt && !t.revokedAt);

async function rawCall(method, p, rawBody, headers = {}) {
  const res = await fetch(`${BASE}${p}`, {
    method,
    headers: { "content-type": "application/json", ...headers },
    body: rawBody,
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

const sign = (raw, secret = SECRET) => createHmac("sha256", secret).update(raw).digest("hex");

/** One signed LS delivery. secretOverride forges the signature. */
async function deliver(payload, secretOverride) {
  const raw = JSON.stringify(payload);
  return rawCall("POST", "/api/webhooks/lemonsqueezy", raw, {
    "x-signature": sign(raw, secretOverride ?? SECRET),
  });
}

const orderPayload = ({ email, orderId, variantId, claimedSlug, total, event = "order_created", userId }) => ({
  meta: {
    event_name: event,
    custom_data: {
      ...(claimedSlug ? { product_slug: claimedSlug } : {}),
      ...(userId ? { user_id: userId } : {}),
    },
  },
  data: {
    id: 987400,
    attributes: {
      user_email: email,
      identifier: orderId,
      ...(total !== undefined ? { total } : {}),
      status: "paid",
      ...(variantId !== undefined
        ? { first_order_item: { variant_id: Number(variantId) } }
        : {}),
    },
  },
});

const refundPayload = ({ email, orderId, variantId, userId }) =>
  orderPayload({ email, orderId, variantId, claimedSlug: "gethired-run-pack", event: "order_refunded", userId });

async function register(email) {
  const res = await rawCall(
    "POST",
    "/api/dev/register",
    JSON.stringify({ email, displayName: "Get Hired Webhook Audit" }),
  );
  if (res.status !== 200 || !res.data.userId) throw new Error(`register ${email} → ${res.status}`);
  return res.data.userId;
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

let server = null;
acquireBatteryLocks(WEBAPP, "gethired-webhook");
await hygienePreflight([PORT], "set PD_GETHIRED_WEBHOOK_PORT to a free port");
try {
  server = startServer(CLEAN_ENV);
  const up = await waitReady();
  check(up, "H0: server up (dev store)");
  assertBootIdentity(server, up, "gethired-webhook");

  // --- F1/F2: forged signatures grant NOTHING --------------------------
  const forgedEmail = `ghwh-forged-${stamp}@example.com`;
  const forgedPayload = orderPayload({
    email: forgedEmail,
    orderId: `ghwh-forged-${stamp}`,
    variantId: VARIANTS["gethired-run-pack"],
    claimedSlug: "gethired-run-pack",
    total: 2900,
  });
  const wrongSecret = await deliver(forgedPayload, "not-the-webhook-secret");
  check(wrongSecret.status === 401, "F1: a delivery signed with the WRONG secret is rejected 401");
  const noSigRaw = JSON.stringify(forgedPayload);
  const noSig = await rawCall("POST", "/api/webhooks/lemonsqueezy", noSigRaw, {});
  check(noSig.status === 401, "F2: a delivery with NO signature is rejected 401");
  let db = readDb();
  check(
    !db.orders.some((o) => o.id === `ghwh-forged-${stamp}`) && (db.getHiredUnlocks ?? []).length === 0,
    "F1/F2: the forged deliveries wrote no order row and minted no tokens",
  );

  // --- A1: custom_data claims the pack, the PAID variant is ff1-guide --
  const emailM = `ghwh-meta-${stamp}@example.com`;
  const buyerM = await register(emailM);
  const metaAttack = await deliver(
    orderPayload({
      email: emailM,
      orderId: `ghwh-meta-${stamp}`,
      variantId: VARIANTS["ff1-guide"],
      claimedSlug: "gethired-run-pack",
      total: 5900,
    }),
  );
  check(metaAttack.data.granted === true, "A1: the paid ff1-guide order itself grants (the cure is not a blanket refusal)");
  db = readDb();
  check(
    entsFor(db, buyerM).map((e) => e.productSlug).join(",") === "ff1-guide",
    "A1: ONLY the paid variant's product (ff1-guide) was granted, despite the pack claim",
  );
  check(unlocksFor(db, buyerM).length === 0, "A1: ZERO unlock tokens were minted — the pack follows the paid variant, never the claim");

  // --- A2: $0.01 paid on the pack variant ------------------------------
  const emailA = `ghwh-a-${stamp}@example.com`;
  const buyerA = await register(emailA);
  const cheap = await deliver(
    orderPayload({
      email: emailA,
      orderId: `ghwh-cheap-${stamp}`,
      variantId: VARIANTS["gethired-run-pack"],
      claimedSlug: "gethired-run-pack",
      total: 1, // $0.01 — the pack's only legitimate total is 2900
    }),
  );
  check(
    cheap.data.granted === false && cheap.data.reason === "amount_mismatch",
    "A2: a $0.01 total on the pack variant is held (amount_mismatch)",
    JSON.stringify(cheap.data),
  );
  db = readDb();
  check(
    unlocksFor(db, buyerA).length === 0 && entsFor(db, buyerA).length === 0 && !db.orders.some((o) => o.id === `ghwh-cheap-${stamp}`),
    "A2: the amount-forged order minted no tokens, wrote no entitlement, and wrote no order row",
  );

  // --- RT-11: a pack event with the total REMOVED grants nothing ---
  const noTotalPack = await deliver(
    orderPayload({
      email: emailA,
      orderId: `ghwh-nototal-${stamp}`,
      variantId: VARIANTS["gethired-run-pack"],
      claimedSlug: "gethired-run-pack",
      total: undefined, // correctly signed, variant correct — total absent
    }),
  );
  check(
    noTotalPack.data.granted === false && noTotalPack.data.reason === "amount_mismatch",
    "RT-11: a Run Pack event with NO total is held like a wrong amount (fail closed)",
    JSON.stringify(noTotalPack.data),
  );
  db = readDb();
  check(
    unlocksFor(db, buyerA).length === 0 && !db.orders.some((o) => o.id === `ghwh-nototal-${stamp}`),
    "RT-11: the absent-total pack event minted no tokens and wrote no order row",
  );

  // --- G1: a genuine pack order mints exactly 4 + 1 ---------------------
  const packOrderA = {
    email: emailA,
    orderId: `ghwh-pack-a-${stamp}`,
    variantId: VARIANTS["gethired-run-pack"],
    claimedSlug: "gethired-run-pack",
    total: 2900,
  };
  const genuine = await deliver(orderPayload(packOrderA));
  check(
    genuine.data.granted === true && genuine.data.unlocksGranted === 5,
    "G1: a genuine $29 pack order grants, minting 5 tokens",
    JSON.stringify(genuine.data),
  );
  db = readDb();
  const aTokens = unlocksFor(db, buyerA);
  check(
    aTokens.filter((t) => t.source === "run_pack").length === 4 && unspent(aTokens.filter((t) => t.source === "run_pack")).length === 4,
    "G1: exactly 4 unspent run_pack loop tokens landed",
  );
  check(
    aTokens.filter((t) => t.source === "ai_review").length === 1 && unspent(aTokens.filter((t) => t.source === "ai_review")).length === 1,
    "G1: exactly 1 unspent ai_review token landed — its own ledger row, not a 5th loop token",
  );
  check(
    entsFor(db, buyerA).filter((e) => e.orderId === packOrderA.orderId).length === 1 &&
      db.orders.filter((o) => o.id === packOrderA.orderId).length === 1,
    "G1: exactly one marker entitlement + one order row carry the pack order id",
  );
  check(
    aTokens.length === 5 && aTokens.every((t) => t.purchaseId === packOrderA.orderId),
    "G1/RT-GRAIN: all 5 minted tokens carry the order id as their purchase binding (purchase_id stamped at mint)",
  );

  // --- G2: the same order delivered twice mints once --------------------
  const dupe = await deliver(orderPayload(packOrderA));
  check(
    dupe.data.granted === true && dupe.data.duplicate === true && dupe.data.unlocksGranted === 0,
    "G2: the duplicate delivery is acknowledged via the grants-by-order marker and mints nothing",
    JSON.stringify(dupe.data),
  );
  db = readDb();
  check(
    unlocksFor(db, buyerA).length === 5 &&
      entsFor(db, buyerA).filter((e) => e.orderId === packOrderA.orderId).length === 1 &&
      db.orders.filter((o) => o.id === packOrderA.orderId).length === 1,
    "G2: after the duplicate, still exactly 5 tokens, 1 marker entitlement, 1 order row",
  );

  // --- R1: zero-use refund revokes every unspent token ------------------
  const emailB = `ghwh-b-${stamp}@example.com`;
  const buyerB = await register(emailB);
  const packOrderB = `ghwh-pack-b-${stamp}`;
  await deliver(
    orderPayload({ email: emailB, orderId: packOrderB, variantId: VARIANTS["gethired-run-pack"], claimedSlug: "gethired-run-pack", total: 2900 }),
  );
  db = readDb();
  check(unspent(unlocksFor(db, buyerB)).length === 5, "R1: buyer B starts the refund test holding 5 unspent tokens");
  const refundB = await deliver(refundPayload({ email: emailB, orderId: packOrderB, variantId: VARIANTS["gethired-run-pack"] }));
  check(
    refundB.data.runPack && refundB.data.runPack.revoked === 5 && refundB.data.runPack.humanReconciliation === false,
    "R1: the zero-use refund reports 5 tokens revoked, no human reconciliation",
    JSON.stringify(refundB.data),
  );
  db = readDb();
  const bTokens = unlocksFor(db, buyerB);
  check(
    bTokens.length === 5 && bTokens.every((t) => t.revokedAt) && bTokens.every((t) => !t.consumedAt),
    "R1: all 5 of B's tokens are revoked (revoked_at stamped), none consumed",
  );
  const bEnt = entsFor(db, buyerB).find((e) => e.orderId === packOrderB);
  check(!!bEnt && !!bEnt.expiresAt, "R1: the standard refund path also expired B's marker entitlement");
  check(
    unspent(unlocksFor(db, buyerA)).length === 5 && unlocksFor(db, buyerA).every((t) => !t.revokedAt),
    "R1: member isolation — B's refund left A's 5 tokens unspent and unrevoked",
  );

  // --- R2 setup: buyer C buys a pack; one loop token is then consumed --
  const emailC = `ghwh-c-${stamp}@example.com`;
  const buyerC = await register(emailC);
  const packOrderC = `ghwh-pack-c-${stamp}`;
  await deliver(
    orderPayload({ email: emailC, orderId: packOrderC, variantId: VARIANTS["gethired-run-pack"], claimedSlug: "gethired-run-pack", total: 2900 }),
  );
  db = readDb();
  check(unspent(unlocksFor(db, buyerC)).length === 5, "R2: buyer C holds 5 unspent tokens before the consume");
  await stopServer(server);
  server = null;
  await assertPortSilent(PORT, "gethired-webhook");
  // The consume itself is a run submit (the game's route, another wave);
  // the refund rule reads the LEDGER, so the battery stamps exactly the
  // pair a submit stamps, on disk, while no server holds the store.
  db = readDb();
  const cOldest = unlocksFor(db, buyerC)
    .filter((t) => t.source === "run_pack")
    .sort((a, b) => a.grantedAt.localeCompare(b.grantedAt))[0];
  cOldest.consumedRunId = `ghwh-run-c-${stamp}`;
  cOldest.consumedAt = new Date().toISOString();
  const consumedStamp = cOldest.consumedAt;
  fs.writeFileSync(DEV_DB, JSON.stringify(db, null, 1), "utf8");
  server = startServer(CLEAN_ENV);
  const up2 = await waitReady();
  check(up2, "R2: server restarted on the consumed ledger state");
  assertBootIdentity(server, up2, "gethired-webhook");

  // --- R2: refund after one consume revokes NOTHING — and (RT-10
  // re-attack) FREEZES the order's unspent remainder ---------------
  const refundC = await deliver(refundPayload({ email: emailC, orderId: packOrderC, variantId: VARIANTS["gethired-run-pack"] }));
  check(
    refundC.data.runPack && refundC.data.runPack.revoked === 0 && refundC.data.runPack.humanReconciliation === true && refundC.data.runPack.consumedLoopTokens === 1,
    "R2: the used-pack refund auto-revokes NOTHING and flags human reconciliation (Eric's discretion)",
    JSON.stringify(refundC.data),
  );
  db = readDb();
  const cTokens = unlocksFor(db, buyerC);
  const cConsumed = cTokens.find((t) => t.consumedAt);
  check(
    !!cConsumed && cConsumed.consumedAt === consumedStamp && cTokens.every((t) => !t.revokedAt) && unspent(cTokens).length === 4,
    "R2: the consumed row is intact (same stamp), no token was revoked, and the 4 unspent tokens remain unspent",
  );
  check(
    refundC.data.runPack.frozen === 4 && cTokens.filter((t) => !t.consumedAt).every((t) => t.frozenAt) &&
      cTokens.filter((t) => !t.consumedAt && !t.revokedAt && !t.frozenAt).length === 0,
    "R2/RT-10-NEW: the used-pack refund FROZE the order's 4 unspent tokens — none remains spendable pending Eric's reconciliation",
    JSON.stringify(refundC.data),
  );
  check(
    unspent(unlocksFor(db, buyerA)).length === 5 && unlocksFor(db, buyerB).every((t) => t.revokedAt),
    "R2: member isolation — C's refund changed neither A's live tokens nor B's revoked ones",
  );

  // --- RT-04: buyer authority is the ORDER RECORD, never custom_data
  // Victim V and attacker K each buy a pack genuinely. K then fires a
  // purchase + refund carrying V's id in custom_data (buyer-editable).
  const emailV = `ghwh-v-${stamp}@example.com`;
  const buyerV = await register(emailV);
  const packOrderV = `ghwh-pack-v-${stamp}`;
  await deliver(orderPayload({ email: emailV, orderId: packOrderV, variantId: VARIANTS["gethired-run-pack"], claimedSlug: "gethired-run-pack", total: 2900 }));
  const emailK = `ghwh-k-${stamp}@example.com`;
  const buyerK = await register(emailK);
  const packOrderK = `ghwh-pack-k-${stamp}`;
  await deliver(orderPayload({ email: emailK, orderId: packOrderK, variantId: VARIANTS["gethired-run-pack"], claimedSlug: "gethired-run-pack", total: 2900 }));
  db = readDb();
  check(unspent(unlocksFor(db, buyerV)).length === 5 && unspent(unlocksFor(db, buyerK)).length === 5,
    "RT-04 setup: victim and attacker each hold 5 unspent tokens from their own purchases");
  const atkOrder = `ghwh-atk-${stamp}`;
  const atkGrant = await deliver(
    orderPayload({ email: emailK, orderId: atkOrder, variantId: VARIANTS["gethired-run-pack"], claimedSlug: "gethired-run-pack", total: 2900, userId: buyerV }),
  );
  check(atkGrant.data.granted === true, "RT-04: the attacker's own paid order still grants (the cure is authority, not refusal)");
  db = readDb();
  check(unlocksFor(db, buyerV).length === 5 && unspent(unlocksFor(db, buyerV)).length === 5,
    "RT-04: the victim's ledger is UNTOUCHED by a grant carrying their id in custom_data (still exactly their own 5)");
  check(unlocksFor(db, buyerK).length === 10,
    "RT-04: the grant landed on the ORDER RECORD's buyer — the attacker, whose email the purchase carries (10 tokens)");
  check(entsFor(db, buyerK).some((e) => e.orderId === atkOrder) && !entsFor(db, buyerV).some((e) => e.orderId === atkOrder),
    "RT-04: the attack order's marker entitlement belongs to the attacker, not the victim");
  const atkRefund = await deliver(refundPayload({ email: emailK, orderId: atkOrder, variantId: VARIANTS["gethired-run-pack"], userId: buyerV }));
  db = readDb();
  const vTokensAfter = unlocksFor(db, buyerV);
  const vMarker = entsFor(db, buyerV).find((e) => e.orderId === packOrderV);
  check(
    vTokensAfter.length === 5 && vTokensAfter.every((t) => !t.revokedAt && !t.consumedAt) && !!vMarker && !vMarker.expiresAt,
    "RT-04: the refund carrying the victim's id revoked NOTHING of the victim's — tokens unspent, marker live",
  );
  // RT-04 RE-ATTACK CORRECTION: this check previously expected the
  // refund of ONE of the attacker's two orders to revoke all 10 of
  // their tokens — that WAS the account-grain bug the re-attack
  // proved. At order grain the refund revokes only the refunded
  // order's 5; the other order's 5 stay live.
  const kTokensAfter = unlocksFor(db, buyerK);
  check(
    atkRefund.data.runPack && atkRefund.data.runPack.revoked === 5 &&
      kTokensAfter.filter((t) => t.purchaseId === atkOrder).every((t) => t.revokedAt) &&
      kTokensAfter.filter((t) => t.purchaseId === packOrderK).length === 5 &&
      kTokensAfter.filter((t) => t.purchaseId === packOrderK).every((t) => !t.revokedAt && !t.frozenAt && !t.consumedAt),
    "RT-04/RT-GRAIN: the refund revoked ONLY the refunded order's 5 tokens — the buyer's OTHER order's 5 stay live and spendable",
    JSON.stringify(atkRefund.data),
  );

  // --- RT-10: disputes freeze; refunds after dispute revoke ---------
  const emailW = `ghwh-w-${stamp}@example.com`;
  const buyerW = await register(emailW);
  const packOrderW = `ghwh-pack-w-${stamp}`;
  await deliver(orderPayload({ email: emailW, orderId: packOrderW, variantId: VARIANTS["gethired-run-pack"], claimedSlug: "gethired-run-pack", total: 2900 }));
  const spendable = (list) => list.filter((t) => !t.consumedAt && !t.revokedAt && !t.frozenAt);
  const nonPackDispute = await deliver(
    orderPayload({ email: emailW, orderId: `ghwh-ff-w-${stamp}`, variantId: VARIANTS["ff1-guide"], claimedSlug: "ff1-guide", total: 5900, event: "order_disputed" }),
  );
  db = readDb();
  check(
    !("runPack" in nonPackDispute.data) && unlocksFor(db, buyerW).every((t) => !t.frozenAt) && spendable(unlocksFor(db, buyerW)).length === 5,
    "RT-10: a NON-pack dispute freezes nothing — W's 5 tokens stay spendable",
    JSON.stringify(nonPackDispute.data),
  );
  const packDispute = await deliver(
    orderPayload({ email: emailW, orderId: packOrderW, variantId: VARIANTS["gethired-run-pack"], claimedSlug: "gethired-run-pack", total: 2900, event: "order_disputed" }),
  );
  check(
    packDispute.data.runPack && packDispute.data.runPack.frozen === 5,
    "RT-10: a Run Pack dispute reports 5 tokens frozen",
    JSON.stringify(packDispute.data),
  );
  db = readDb();
  const wFrozen = unlocksFor(db, buyerW);
  check(
    wFrozen.every((t) => t.frozenAt && !t.consumedAt && !t.revokedAt) && spendable(wFrozen).length === 0,
    "RT-10: after the dispute every pack token is frozen (unspent, unrevoked) and NONE is spendable",
  );
  const refundAfterDispute = await deliver(refundPayload({ email: emailW, orderId: packOrderW, variantId: VARIANTS["gethired-run-pack"] }));
  check(
    refundAfterDispute.data.runPack && refundAfterDispute.data.runPack.revoked === 5,
    "RT-10: a REFUND after the dispute follows the revocation rules (5 revoked)",
    JSON.stringify(refundAfterDispute.data),
  );
  db = readDb();
  check(
    unlocksFor(db, buyerW).every((t) => t.revokedAt && !t.frozenAt),
    "RT-10: revocation superseded the freeze — rows revoked, freeze stamps cleared",
  );

  // --- GRAIN: two pack orders, one buyer — refund and dispute act
  // on their own order ONLY (RT-04/RT-10 re-attack battery) --------
  const emailG = `ghwh-g-${stamp}@example.com`;
  const buyerG = await register(emailG);
  const packOrderG1 = `ghwh-pack-g1-${stamp}`;
  const packOrderG2 = `ghwh-pack-g2-${stamp}`;
  await deliver(orderPayload({ email: emailG, orderId: packOrderG1, variantId: VARIANTS["gethired-run-pack"], claimedSlug: "gethired-run-pack", total: 2900 }));
  await deliver(orderPayload({ email: emailG, orderId: packOrderG2, variantId: VARIANTS["gethired-run-pack"], claimedSlug: "gethired-run-pack", total: 2900 }));
  db = readDb();
  check(unspent(unlocksFor(db, buyerG)).length === 10, "GRAIN setup: buyer G holds 10 unspent tokens across two pack orders");
  const refundG1 = await deliver(refundPayload({ email: emailG, orderId: packOrderG1, variantId: VARIANTS["gethired-run-pack"] }));
  check(
    refundG1.data.runPack && refundG1.data.runPack.revoked === 5 && refundG1.data.runPack.purchaseId === packOrderG1,
    "GRAIN: refunding order #1 (zero use) reports exactly its own 5 tokens revoked",
    JSON.stringify(refundG1.data),
  );
  db = readDb();
  const gTokens = unlocksFor(db, buyerG);
  check(
    gTokens.filter((t) => t.purchaseId === packOrderG1).every((t) => t.revokedAt) &&
      gTokens.filter((t) => t.purchaseId === packOrderG2).length === 5 &&
      gTokens.filter((t) => t.purchaseId === packOrderG2).every((t) => !t.revokedAt && !t.frozenAt && !t.consumedAt),
    "GRAIN: order #2's 4+1 tokens are untouched by order #1's refund and remain spendable",
  );
  const disputeG2 = await deliver(
    orderPayload({ email: emailG, orderId: packOrderG2, variantId: VARIANTS["gethired-run-pack"], claimedSlug: "gethired-run-pack", total: 2900, event: "order_disputed" }),
  );
  check(
    disputeG2.data.runPack && disputeG2.data.runPack.frozen === 5,
    "GRAIN: a dispute on order #2 freezes exactly order #2's 5 tokens",
    JSON.stringify(disputeG2.data),
  );
  db = readDb();
  check(
    unlocksFor(db, buyerG).filter((t) => t.purchaseId === packOrderG2).every((t) => t.frozenAt && !t.revokedAt) &&
      unlocksFor(db, buyerG).filter((t) => t.purchaseId === packOrderG1).every((t) => t.revokedAt && !t.frozenAt),
    "GRAIN: after the dispute, order #2's rows are frozen (not revoked) and order #1's revoked rows are unchanged",
  );

  // --- ID1: identifier-less refund touches NEITHER effect (Lane D /
  // RT3-LOW-1); the identifier-carrying refund lands BOTH ------------
  const emailH = `ghwh-h-${stamp}@example.com`;
  const buyerH = await register(emailH);
  const packOrderH = `ghwh-pack-h-${stamp}`;
  await deliver(
    orderPayload({ email: emailH, orderId: packOrderH, variantId: VARIANTS["gethired-run-pack"], claimedSlug: "gethired-run-pack", total: 2900 }),
  );
  db = readDb();
  check(unspent(unlocksFor(db, buyerH)).length === 5, "ID1 setup: buyer H holds 5 unspent tokens from a genuine pack order");
  const noIdentRefund = refundPayload({ email: emailH, orderId: packOrderH, variantId: VARIANTS["gethired-run-pack"] });
  delete noIdentRefund.data.attributes.identifier; // the key falls back to the numeric data.id — not the grant's key
  const noident = await deliver(noIdentRefund);
  check(
    noident.data.revoked === 0 && noident.data.runPack === null,
    "ID1/LANE-D: the identifier-less refund reports revoked 0 and runPack null (no order record resolves under the fallback key)",
    JSON.stringify(noident.data),
  );
  db = readDb();
  const hMarker = entsFor(db, buyerH).find((e) => e.orderId === packOrderH);
  check(
    !!hMarker && !hMarker.expiresAt,
    "ID1/LANE-D: the identifier-less refund left the marker entitlement LIVE (not expired)",
  );
  check(
    unlocksFor(db, buyerH).length === 5 &&
      unlocksFor(db, buyerH).every((t) => !t.revokedAt && !t.frozenAt && !t.consumedAt),
    "ID1/LANE-D: the identifier-less refund left all 5 tokens spendable (unrevoked, unfrozen, unspent)",
  );
  const identRefund = await deliver(refundPayload({ email: emailH, orderId: packOrderH, variantId: VARIANTS["gethired-run-pack"] }));
  check(
    identRefund.data.revoked === 1 && identRefund.data.runPack && identRefund.data.runPack.revoked === 5,
    "ID1/LANE-D: the identifier-carrying refund lands BOTH effects (marker revoked 1, tokens revoked 5)",
    JSON.stringify(identRefund.data),
  );
  db = readDb();
  const hMarkerAfter = entsFor(db, buyerH).find((e) => e.orderId === packOrderH);
  check(
    !!hMarkerAfter && !!hMarkerAfter.expiresAt && unlocksFor(db, buyerH).every((t) => t.revokedAt),
    "ID1/LANE-D: after the identifier-carrying refund the marker is expired and every token is revoked",
  );

  // --- C1: an unmatched pack order heals WITH its tokens ----------------
  // Buyer D checks out BEFORE any account exists: the webhook records
  // the order UNMATCHED and grants nothing — no marker, no tokens.
  const emailD = `ghwh-d-${stamp}@example.com`;
  const packOrderD = `ghwh-pack-d-${stamp}`;
  const tokensBeforeD = (readDb().getHiredUnlocks ?? []).length;
  const unmatchedPack = await deliver(
    orderPayload({ email: emailD, orderId: packOrderD, variantId: VARIANTS["gethired-run-pack"], claimedSlug: "gethired-run-pack", total: 2900 }),
  );
  check(
    unmatchedPack.data.granted === false && unmatchedPack.data.reason === "unmatched",
    "C1: a pack order with no buyer account grants nothing at delivery (unmatched)",
    JSON.stringify(unmatchedPack.data),
  );
  db = readDb();
  const dRow = db.orders.find((o) => o.id === packOrderD);
  check(
    !!dRow && dRow.userId === null && !Object.values(db.entitlements).flat().some((e) => e.orderId === packOrderD),
    "C1: the order is recorded UNMATCHED (userId null) with NO marker entitlement",
  );
  check(
    (db.getHiredUnlocks ?? []).length === tokensBeforeD,
    "C1: ZERO unlock tokens were minted at delivery for the unmatched pack order",
  );
  // The account appears; the heal trigger is the buyer's first gated
  // request (the tierfix pattern: /api/runs runs access resolution —
  // and with it claimUnmatchedOrders — then rejects the parameterless
  // list call with 400). Cookies are the dev session's client claim;
  // the heal grants to the /api/dev/register mirror account.
  const buyerD = await register(emailD);
  const b64url = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const healHeader = (sess) =>
    ["pd_session", b64url({ id: sess, email: emailD })].join("=") +
    "; " +
    ["pd_ent", b64url([])].join("=");
  const healTrigger = await rawCall("GET", "/api/runs", undefined, {
    cookie: healHeader(`ghwh-browser-d-${stamp}`),
  });
  check(healTrigger.status === 400, "C1: the healed buyer's first gated request reaches access resolution (/api/runs)");
  db = readDb();
  const dTokens = unlocksFor(db, buyerD);
  check(
    dTokens.filter((t) => t.source === "run_pack").length === 4 &&
      unspent(dTokens.filter((t) => t.source === "run_pack")).length === 4,
    "C1: the claim-heal minted exactly 4 unspent run_pack loop tokens",
  );
  check(
    dTokens.filter((t) => t.source === "ai_review").length === 1 &&
      unspent(dTokens.filter((t) => t.source === "ai_review")).length === 1,
    "C1: the claim-heal minted exactly 1 unspent ai_review token — its own ledger row, not a 5th loop token",
  );
  check(
    entsFor(db, buyerD).filter((e) => e.orderId === packOrderD).length === 1 &&
      db.orders.find((o) => o.id === packOrderD)?.userId === buyerD,
    "C1: exactly one marker entitlement landed and the order row attached to the buyer",
  );
  check(
    dTokens.length === 5 && dTokens.every((t) => t.purchaseId === packOrderD),
    "C1/RT-GRAIN: heal-minted tokens carry their order id — a later refund of the healed order acts on them at order grain",
  );

  // --- C2: a second heal mints nothing more -----------------------------
  // A FRESH browser session id: the access seam throttles the heal per
  // session user, so reusing C1's session would skip the re-run and
  // prove nothing. This call really re-runs claimUnmatchedOrders —
  // the order is already attached and the marker already exists, so
  // the heal must attach-only / skip and mint nothing.
  const healAgain = await rawCall("GET", "/api/runs", undefined, {
    cookie: healHeader(`ghwh-browser-d2-${stamp}`),
  });
  check(healAgain.status === 400, "C2: the second gated request also reaches access resolution (heal re-runs)");
  db = readDb();
  check(
    unlocksFor(db, buyerD).length === 5,
    "C2: the second heal mints nothing more — still exactly 5 tokens (4 run_pack + 1 ai_review)",
  );
  check(
    entsFor(db, buyerD).filter((e) => e.orderId === packOrderD).length === 1 &&
      db.orders.filter((o) => o.id === packOrderD).length === 1,
    "C2: still exactly one marker entitlement and one order row for the healed pack order",
  );

  // --- C3: a refund of the HEALED order revokes its heal-minted
  // tokens at order grain (the binding survived the heal) ---------
  const refundD = await deliver(refundPayload({ email: emailD, orderId: packOrderD, variantId: VARIANTS["gethired-run-pack"] }));
  check(
    refundD.data.runPack && refundD.data.runPack.revoked === 5 && refundD.data.runPack.purchaseId === packOrderD,
    "C3/RT-GRAIN: refunding the healed order revokes exactly its 5 heal-minted tokens",
    JSON.stringify(refundD.data),
  );
  db = readDb();
  check(
    unlocksFor(db, buyerD).length === 5 && unlocksFor(db, buyerD).every((t) => t.revokedAt),
    "C3/RT-GRAIN: all 5 heal-minted tokens are revoked by the healed order's refund",
  );
} finally {
  await stopServer(server);
  try {
    await assertPortSilent(PORT, "gethired-webhook");
  } catch (e) {
    hygieneFatal = e;
  }
  cleanupStoreDir(STORE_DIR);
  cleanupStoreDir(UNIT_STORE_DIR);
  fs.rmSync(unitOut, { recursive: true, force: true });
}

console.log(`\nGETHIRED-WEBHOOK AUDIT: ${passed} passed, ${failed} failed`);
if (hygieneFatal) {
  console.error(hygieneFatal.message);
  process.exit(1);
}
if (failures.length) {
  console.log("failures:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
