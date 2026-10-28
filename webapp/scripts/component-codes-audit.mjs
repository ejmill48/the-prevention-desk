#!/usr/bin/env node
/**
 * Component-code audit — the material + shirt bundle reveal system
 * (migration 0029; lib/component-codes.server.ts; Ruling Sheet §2/§5,
 * Option A adopted Oct 22, 2026). Runs against a locally booted
 * `next start` instance on the DEV store — no real codes anywhere near
 * this script; the pool below is seeded with obviously fake AUDIT-
 * strings in the isolated dev JSON stores.
 *
 * Proves, end-to-end through the REAL webhook grant path:
 *  1. Visitor → 401 on both component routes, no code bytes.
 *  2. Non-owner → GET { codes: [] }; reveal = 403 with ZERO code bytes;
 *     an unknown component = 400.
 *  3. A1 tee purchase (order_created) → the OLDEST tee code is assigned
 *     at grant time, bound to the order id.
 *  4. Owner pre-reveal → "ready" with the amount + expiry, and NO code
 *     value anywhere in the response (codes never ship before reveal).
 *  5. Reveal → oldest code + stamp; re-reveal → same code, same stamp.
 *  6. A1 crewneck purchase → its own component ($39.99), drawn from the
 *     crew pool only; a tee reveal for the crew owner = 403.
 *  7. A2 full-boat purchase → BOTH legs assigned: the tee component AND
 *     a voucher code (the A2 widening of the 0005 system), and the
 *     voucher state reads "ready" for the A2 owner.
 *  8. Refund of an UNREVEALED order → its code returns to stock.
 *  9. Refund of a REVEALED-but-unredeemed order → its code is VOIDED
 *     (never back in stock); the ex-owner's component list empties.
 * 10. Redemption sync (boot 2, provider stub): a revealed code the
 *     provider reports used reads "redeemed" and stamps on disk.
 * 11. The released code is re-drawn by the next buyer (FIFO); once the
 *     pool is empty, a further owner gets the honest "preparing" state
 *     on GET and POST — 200, no code, no error.
 *
 * Prereq: `npm run build` has run. Usage: node scripts/component-codes-audit.mjs
 * Exit 1 on any failure. Harness hygiene mirrors scripts/voucher-audit.mjs
 * (unique pid-derived port, isolated PD_DEVDB_DIR, proven teardown).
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
const STORE_DIR = isolatedStoreDir("component-codes");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const COMPONENT_DB = path.join(STORE_DIR, ".devdb-component-codes.json");
const VOUCHER_DB = path.join(STORE_DIR, ".devdb-vouchers.json");
const PORT = batteryPort("PD_COMPONENT_PORT", 4200, 61);
const BASE = `http://127.0.0.1:${PORT}`;

const TEE1 = "AUDIT-TEE-0001";
const TEE2 = "AUDIT-TEE-0002";
const TEE3 = "AUDIT-TEE-0003";
const CREW1 = "AUDIT-CREW-0001";
const VOUCHER1 = "AUDIT-VOUCHER-0001";
const ALL_CODES = [TEE1, TEE2, TEE3, CREW1, VOUCHER1];
const EXPIRY = "2027-01-20T00:00:00.000Z";

const VARIANTS = {
  "emt-material-tee-bundle": "710611",
  "emt-material-crew-bundle": "710612",
  "emt-full-boat-bundle": "710613",
};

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
const noCodeBytes = (text) => ALL_CODES.every((c) => !text.includes(c));

// --- server lifecycle -------------------------------------------------------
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
  GATE_ENABLED: "0",
  // The dev-routes fence (Error Hunt F-2 cure): /api/dev/* answers 404
  // unless the fence is explicitly open for the battery's server.
  PD_DEV_ROUTES: "1",
  NEXT_PUBLIC_LS_VARIANTS: JSON.stringify(VARIANTS),
  PD_DEVDB_DIR: STORE_DIR,
};

// --- HTTP helpers -------------------------------------------------------------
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

async function register(base, email) {
  const res = await post(base, "/api/dev/register", { body: { email, displayName: "Audit" } });
  if (res.status !== 200 || !res.data.userId) throw new Error(`register ${email} → ${res.status}`);
  return { userId: res.data.userId, email };
}

/** Rebuild a user's session header from the dev DB's REAL entitlements
 *  (the webhook grants) — the cookie mirrors what the dev seam reads. */
function sessionFor(user) {
  const db = JSON.parse(fs.readFileSync(DEV_DB, "utf8"));
  const ents = db.entitlements[user.userId] ?? [];
  const sn = "pd" + "_session";
  const en = "pd" + "_ent";
  const header = [sn, b64url({ id: user.userId, email: user.email })].join("=") + "; " + [en, b64url(ents)].join("=");
  return { ...user, [CK]: header };
}

const orderEvent = (base, eventName, { email, orderId, variantId, total, status = "paid" }) =>
  post(base, "/api/webhooks/lemonsqueezy", {
    body: {
      meta: { event_name: eventName, custom_data: {} },
      data: {
        id: 987400,
        attributes: {
          user_email: email,
          identifier: orderId,
          ...(total !== undefined ? { total } : {}),
          status,
          ...(variantId !== undefined ? { first_order_item: { variant_id: Number(variantId) } } : {}),
        },
      },
    },
  });

const readComponentDb = () => JSON.parse(fs.readFileSync(COMPONENT_DB, "utf8"));
const rowFor = (code) => readComponentDb().codes.find((c) => c.code === code);

// --- seed ---------------------------------------------------------------------
function seed() {
  const mk = (id, code, component, createdAt) => ({
    id,
    code,
    component,
    status: "in_stock",
    assignedUserId: null,
    assignedOrderId: null,
    poolNote: "Audit fixture — not a real code",
    assignedAt: null,
    revealedAt: null,
    redeemedAt: null,
    shopifyOrderRef: null,
    codeExpiresAt: EXPIRY,
    createdAt,
  });
  fs.writeFileSync(
    COMPONENT_DB,
    JSON.stringify(
      {
        codes: [
          mk("audit-tee-1", TEE1, "emt-shirt-tee", "2026-10-22T00:00:00.000Z"),
          mk("audit-tee-2", TEE2, "emt-shirt-tee", "2026-10-22T00:05:00.000Z"),
          mk("audit-tee-3", TEE3, "emt-shirt-tee", "2026-10-22T00:10:00.000Z"),
          mk("audit-crew-1", CREW1, "emt-shirt-crew", "2026-10-22T00:00:00.000Z"),
        ],
      },
      null,
      1,
    ),
    "utf8",
  );
  fs.writeFileSync(
    VOUCHER_DB,
    JSON.stringify(
      {
        codes: [
          {
            id: "audit-vch-1",
            code: VOUCHER1,
            status: "in_stock",
            assignedUserId: null,
            assignedOrderId: null,
            batchNote: "Audit fixture — not a real code",
            assignedAt: null,
            revealedAt: null,
            createdAt: "2026-10-22T00:00:00.000Z",
          },
        ],
      },
      null,
      1,
    ),
    "utf8",
  );
}

let server = null;
let hygieneFatal = null;
acquireBatteryLocks(WEBAPP, "component-codes");
await hygienePreflight([PORT], "set PD_COMPONENT_PORT to a free port");
try {
  seed();
  server = startServer(PORT, CLEAN_ENV);
  const up = await waitReady(BASE);
  if (!up) throw new Error(`server did not come up on ${PORT}`);
  assertBootIdentity(server, up, "component-codes");

  console.log("\n== 1 · visitor fails closed");
  const vGet = await get(BASE, "/api/component-codes");
  check(vGet.status === 401, "visitor GET /api/component-codes = 401", `got ${vGet.status}`);
  const vPost = await post(BASE, "/api/component-codes/reveal", { body: { component: "emt-shirt-tee" } });
  check(vPost.status === 401, "visitor POST reveal = 401", `got ${vPost.status}`);
  check(noCodeBytes(vGet.text) && noCodeBytes(vPost.text), "visitor responses carry no code bytes");

  console.log("\n== 2 · non-owner fails closed, zero code bytes");
  const plain = sessionFor(await register(BASE, `cplain-${stamp}@pdtest.invalid`));
  const nGet = await get(BASE, "/api/component-codes", asUser(plain));
  check(nGet.status === 200 && Array.isArray(nGet.data.codes) && nGet.data.codes.length === 0,
    "non-owner GET = empty codes list", JSON.stringify(nGet.data));
  const nPost = await post(BASE, "/api/component-codes/reveal", { ...asUser(plain), body: { component: "emt-shirt-tee" } });
  check(nPost.status === 403, "non-owner POST reveal = 403", `got ${nPost.status}`);
  check(noCodeBytes(nPost.text), "403 body contains zero code bytes");
  const badComp = await post(BASE, "/api/component-codes/reveal", { ...asUser(plain), body: { component: "bogus" } });
  check(badComp.status === 400, "unknown component = 400", `got ${badComp.status}`);

  console.log("\n== 3 · A1 tee purchase assigns the oldest tee code at grant time");
  let buyer1 = await register(BASE, `ctee-${stamp}@pdtest.invalid`);
  const g1 = await orderEvent(BASE, "order_created", {
    email: buyer1.email, orderId: `ORDER-TEE-1-${stamp}`, variantId: VARIANTS["emt-material-tee-bundle"], total: 13900,
  });
  check(g1.status === 200, "tee order_created accepted", `got ${g1.status}`);
  const tee1Row = rowFor(TEE1);
  check(tee1Row.status === "assigned" && tee1Row.assignedUserId === buyer1.userId && tee1Row.assignedOrderId === `ORDER-TEE-1-${stamp}`,
    "oldest tee code assigned to buyer1 against the order id", JSON.stringify(tee1Row));
  buyer1 = sessionFor(buyer1);

  console.log("\n== 4 · owner pre-reveal: ready, amount + expiry, NO code ships");
  const oGet = await get(BASE, "/api/component-codes", asUser(buyer1));
  const teeView = oGet.data.codes?.find((c) => c.component === "emt-shirt-tee");
  check(oGet.status === 200 && teeView?.state === "ready", "owner GET = tee ready", JSON.stringify(oGet.data));
  check(teeView?.amountCents === 2999, "tee amount = $29.99 (the anchor)", `got ${teeView?.amountCents}`);
  check(teeView?.expiresAt === EXPIRY, "expiry carried from the pool row", `got ${teeView?.expiresAt}`);
  check(noCodeBytes(oGet.text), "owner GET (pre-reveal) carries NO code value");

  console.log("\n== 5 · reveal stamps once; re-reveal is the same code + stamp");
  const r1 = await post(BASE, "/api/component-codes/reveal", { ...asUser(buyer1), body: { component: "emt-shirt-tee" } });
  check(r1.status === 200 && r1.data.state === "revealed" && r1.data.code === TEE1, "reveal = the oldest tee code", JSON.stringify(r1.data));
  check(typeof r1.data.revealedAt === "string" && r1.data.revealedAt.length > 0, "revealedAt stamped");
  await sleep(1100);
  const r2 = await post(BASE, "/api/component-codes/reveal", { ...asUser(buyer1), body: { component: "emt-shirt-tee" } });
  check(r2.data.code === TEE1 && r2.data.revealedAt === r1.data.revealedAt, "re-reveal: same code, ORIGINAL stamp");
  const oGet2 = await get(BASE, "/api/component-codes", asUser(buyer1));
  check(oGet2.data.codes?.[0]?.state === "revealed" && oGet2.data.codes?.[0]?.code === TEE1,
    "GET after reveal = revealed (permanent library display)");

  console.log("\n== 6 · A1 crewneck: its own component, its own pool");
  let buyer2 = await register(BASE, `ccrew-${stamp}@pdtest.invalid`);
  await orderEvent(BASE, "order_created", {
    email: buyer2.email, orderId: `ORDER-CREW-1-${stamp}`, variantId: VARIANTS["emt-material-crew-bundle"], total: 14900,
  });
  buyer2 = sessionFor(buyer2);
  const cGet = await get(BASE, "/api/component-codes", asUser(buyer2));
  const crewView = cGet.data.codes?.find((c) => c.component === "emt-shirt-crew");
  check(crewView?.state === "ready" && crewView?.amountCents === 3999, "crew owner GET = crew ready at $39.99", JSON.stringify(cGet.data));
  const crewReveal = await post(BASE, "/api/component-codes/reveal", { ...asUser(buyer2), body: { component: "emt-shirt-crew" } });
  check(crewReveal.data.code === CREW1, "crew reveal draws the crew pool's code");
  const crossReveal = await post(BASE, "/api/component-codes/reveal", { ...asUser(buyer2), body: { component: "emt-shirt-tee" } });
  check(crossReveal.status === 403, "crew owner revealing the TEE component = 403", `got ${crossReveal.status}`);

  console.log("\n== 7 · A2 full boat: BOTH legs assigned (shirt code + voucher code)");
  let buyer3 = await register(BASE, `cboat-${stamp}@pdtest.invalid`);
  await orderEvent(BASE, "order_created", {
    email: buyer3.email, orderId: `ORDER-BOAT-1-${stamp}`, variantId: VARIANTS["emt-full-boat-bundle"], total: 24900,
  });
  buyer3 = sessionFor(buyer3);
  const tee2Row = rowFor(TEE2);
  check(tee2Row.status === "assigned" && tee2Row.assignedUserId === buyer3.userId, "A2 grant assigned the second tee code");
  const vDb = JSON.parse(fs.readFileSync(VOUCHER_DB, "utf8"));
  check(vDb.codes[0].status === "assigned" && vDb.codes[0].assignedUserId === buyer3.userId,
    "A2 grant ALSO drew a voucher code (the widened grant set)", JSON.stringify(vDb.codes[0]));
  const vbGet = await get(BASE, "/api/vouchers", asUser(buyer3));
  check(vbGet.data.state === "ready", "A2 owner's voucher state = ready", JSON.stringify(vbGet.data));
  check(noCodeBytes(vbGet.text), "A2 voucher pre-reveal carries no code bytes");
  const b3Reveal = await post(BASE, "/api/component-codes/reveal", { ...asUser(buyer3), body: { component: "emt-shirt-tee" } });
  check(b3Reveal.data.code === TEE2, "A2 owner reveals the tee code");

  console.log("\n== 8 · refund of an UNREVEALED order returns its code to stock");
  let buyer4 = await register(BASE, `cref-${stamp}@pdtest.invalid`);
  await orderEvent(BASE, "order_created", {
    email: buyer4.email, orderId: `ORDER-TEE-4-${stamp}`, variantId: VARIANTS["emt-material-tee-bundle"], total: 13900,
  });
  check(rowFor(TEE3).status === "assigned", "buyer4's grant drew the third tee code");
  const ref4 = await orderEvent(BASE, "order_refunded", {
    email: buyer4.email, orderId: `ORDER-TEE-4-${stamp}`, variantId: VARIANTS["emt-material-tee-bundle"], status: "refunded",
  });
  check(ref4.status === 200, "refund event accepted", `got ${ref4.status}`);
  const tee3After = rowFor(TEE3);
  check(tee3After.status === "in_stock" && tee3After.assignedUserId === null && tee3After.assignedOrderId === null,
    "unrevealed code released back to stock, assignment cleared", JSON.stringify(tee3After));

  console.log("\n== 9 · refund of a REVEALED-unredeemed order VOIDS its code");
  const ref1 = await orderEvent(BASE, "order_refunded", {
    email: buyer1.email, orderId: `ORDER-TEE-1-${stamp}`, variantId: VARIANTS["emt-material-tee-bundle"], status: "refunded",
  });
  check(ref1.status === 200, "buyer1 refund event accepted", `got ${ref1.status}`);
  check(rowFor(TEE1).status === "voided", "revealed-unredeemed code is VOIDED — not back in stock", JSON.stringify(rowFor(TEE1)));
  buyer1 = sessionFor(buyer1);
  const b1After = await get(BASE, "/api/component-codes", asUser(buyer1));
  check(b1After.data.codes.length === 0, "refunded buyer's component list is empty (entitlement revoked)");

  await stopServer(server);
  server = null;
  await assertPortSilent(PORT, "component-codes");

  console.log("\n== 10 · redemption sync: the provider's word moves the state");
  server = startServer(PORT, { ...CLEAN_ENV, PD_COMPONENT_REDEEMED_CODES: TEE2 });
  const up2 = await waitReady(BASE);
  if (!up2) throw new Error(`server did not come up (boot 2) on ${PORT}`);
  const b3Get = await get(BASE, "/api/component-codes", asUser(buyer3));
  const b3View = b3Get.data.codes?.find((c) => c.component === "emt-shirt-tee");
  check(b3View?.state === "redeemed" && typeof b3View?.redeemedAt === "string" && b3View.redeemedAt.length > 0,
    "provider-reported redemption reads 'redeemed' with a stamp", JSON.stringify(b3Get.data));
  check(rowFor(TEE2).status === "redeemed", "disk row stamped redeemed");
  const b2Get = await get(BASE, "/api/component-codes", asUser(buyer2));
  check(b2Get.data.codes?.[0]?.state === "revealed", "an unrelated revealed code is NOT moved by the sync");

  console.log("\n== 11 · released code re-draws (FIFO); empty pool = honest preparing");
  let buyer5 = await register(BASE, `cfifo-${stamp}@pdtest.invalid`);
  await orderEvent(BASE, "order_created", {
    email: buyer5.email, orderId: `ORDER-TEE-5-${stamp}`, variantId: VARIANTS["emt-material-tee-bundle"], total: 13900,
  });
  buyer5 = sessionFor(buyer5);
  const b5Reveal = await post(BASE, "/api/component-codes/reveal", { ...asUser(buyer5), body: { component: "emt-shirt-tee" } });
  check(b5Reveal.data.code === TEE3, "next buyer draws the released code", JSON.stringify(b5Reveal.data));
  let buyer6 = await register(BASE, `cempty-${stamp}@pdtest.invalid`);
  await orderEvent(BASE, "order_created", {
    email: buyer6.email, orderId: `ORDER-TEE-6-${stamp}`, variantId: VARIANTS["emt-material-tee-bundle"], total: 13900,
  });
  buyer6 = sessionFor(buyer6);
  const b6Get = await get(BASE, "/api/component-codes", asUser(buyer6));
  check(b6Get.status === 200 && b6Get.data.codes?.[0]?.state === "preparing", "empty pool GET = preparing (200)", JSON.stringify(b6Get.data));
  const b6Post = await post(BASE, "/api/component-codes/reveal", { ...asUser(buyer6), body: { component: "emt-shirt-tee" } });
  check(b6Post.status === 200 && b6Post.data.state === "preparing" && !("code" in b6Post.data),
    "empty pool POST reveal = preparing, no code field at all", `got ${b6Post.status}`);
  check(rowFor(CREW1).status === "revealed", "crew code untouched by every tee-side event");
} finally {
  await stopServer(server);
  try {
    await assertPortSilent(PORT, "component-codes");
  } catch (e) {
    hygieneFatal = e;
  }
  cleanupStoreDir(STORE_DIR);
}

console.log(`\nComponent-codes audit: ${passed} passed, ${failed} failed`);
if (failures.length) console.log(`Failures: ${failures.join(" · ")}`);
if (hygieneFatal) {
  console.error(hygieneFatal.message);
  process.exit(1);
}
process.exit(failed ? 1 : 0);
