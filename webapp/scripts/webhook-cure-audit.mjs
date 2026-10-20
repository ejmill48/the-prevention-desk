#!/usr/bin/env node
/**
 * L1-01 cure audit (Oct 19, 2026) — webhook product-derivation proofs.
 *
 * The defect (Forensic Sweep L1-01): the Lemon Squeezy webhook granted
 * `meta.custom_data.product_slug` — a buyer-editable checkout field —
 * in precedence over the paid variant mapping, with no amount check.
 * A $59 payment claiming "all-access" granted the $499 product on a
 * validly signed webhook.
 *
 * The cure (app/api/webhooks/lemonsqueezy/route.ts): the grant derives
 * SOLELY from the paid variant id via productSlugForVariant();
 * custom_data is never used for grants (a disagreeing claim is logged
 * and the variant's product is still the only one granted); a present
 * attrs.total that does not equal the derived product's price (catalog
 * price, or the catalog PLUS-member price where one exists) grants
 * nothing and writes nothing; an unknown variant id grants nothing.
 *
 * This battery proves, over HTTP against the dev store with a test
 * variant map (NEXT_PUBLIC_LS_VARIANTS is read by the server at boot):
 *   1. cheap variant + custom_data claiming all-access → ONLY the
 *      cheap variant's entitlement is granted;
 *   2. custom_data claiming an unpurchased unrelated slug → only the
 *      paid variant's product is granted;
 *   3. amount mismatch (paid total ≠ derived product's price) → no
 *      grant, no entitlement, no order row;
 *   3b. a PLUS-discounted total (the catalog plusPrice) IS accepted,
 *      and a total-absent event still grants (the "if present" rule);
 *   4. honest order (custom_data agrees with the variant) → grants
 *      normally;
 *   5. duplicate delivery of the honest order → exactly ONE
 *      entitlement and ONE order row;
 *   6. unknown variant id + a custom_data claim → no grant at all.
 *
 * Usage: node scripts/webhook-cure-audit.mjs
 * Prereq: `npm run build` has run. Exit 1 on any failure.
 *
 * HARNESS HYGIENE (see scripts/harness-hygiene.mjs): pid-derived port
 * in the 5200 block (PD_WEBHOOK_CURE_PORT pinnable); preflight
 * refusal; boot identity asserted; teardown proves the port silent;
 * the dev store is a per-run isolated directory (PD_DEVDB_DIR).
 * GATE_ENABLED=0 is passed to the server child: the gated-launch proxy
 * would otherwise hold the webhook itself at the gate page (the gate
 * is a preview posture, not part of the money path under test).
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

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STORE_DIR = isolatedStoreDir("webhook-cure");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const PORT = batteryPort("PD_WEBHOOK_CURE_PORT", 5200, 97);
const BASE = `http://127.0.0.1:${PORT}`;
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

// Test variant map: numeric LS variant ids for three catalog products.
// Prices (lib/products.ts): ff1-guide $59 (PLUS $53.10), ff1-system $99,
// all-access $499.
const VARIANTS = { "ff1-guide": "710059", "ff1-system": "710099", "all-access": "710499" };

const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  LEMONSQUEEZY_WEBHOOK_SECRET: "",
  GATE_ENABLED: "0",
  NEXT_PUBLIC_LS_VARIANTS: JSON.stringify(VARIANTS),
};

const readDb = () =>
  fs.existsSync(DEV_DB) ? JSON.parse(fs.readFileSync(DEV_DB, "utf8")) : { orders: [], entitlements: {} };
const allEnts = (db) => Object.values(db.entitlements).flat();
const entsFor = (db, userId) => db.entitlements[userId] ?? [];
const stamp = Date.now();

async function call(method, p, opts = {}) {
  const res = await fetch(`${BASE}${p}`, {
    method,
    headers: { ...(opts.body !== undefined ? { "content-type": "application/json" } : {}) },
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

/** One LS order_created delivery. claimedSlug rides meta.custom_data
 *  exactly as the buyer-editable checkout field would; variantId is the
 *  variant actually paid for; total omitted entirely when undefined. */
const webhook = ({ email, orderId, variantId, claimedSlug, total, status = "paid" }) =>
  call("POST", "/api/webhooks/lemonsqueezy", {
    body: {
      meta: {
        event_name: "order_created",
        custom_data: claimedSlug ? { product_slug: claimedSlug } : {},
      },
      data: {
        id: 987300,
        attributes: {
          user_email: email,
          identifier: orderId,
          ...(total !== undefined ? { total } : {}),
          status,
          ...(variantId !== undefined
            ? { first_order_item: { variant_id: Number(variantId) } }
            : {}),
        },
      },
    },
  });

async function register(email) {
  const res = await call("POST", "/api/dev/register", { body: { email, displayName: "Webhook Cure Audit" } });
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

console.log("== L1-01 cure: variant-only derivation + amount verification (dev store) ==");
let server = null;
acquireBatteryLocks(WEBAPP, "webhook-cure");
await hygienePreflight([PORT], "set PD_WEBHOOK_CURE_PORT to a free port");
try {
  server = startServer(CLEAN_ENV);
  const up = await waitReady();
  check(up, "server up (dev store)");
  assertBootIdentity(server, up, "webhook-cure");

  // --- 1. cheap variant + custom_data claiming all-access -------------
  const email1 = `cure-1-${stamp}@example.com`;
  const buyer1 = await register(email1);
  const atk = await webhook({
    email: email1,
    orderId: `cure-atk-${stamp}`,
    variantId: VARIANTS["ff1-guide"],
    claimedSlug: "all-access",
    total: 5900,
  });
  check(atk.data.granted === true, "1: the paid (cheap) order itself grants — the cure is not a blanket refusal");
  let db = readDb();
  check(
    entsFor(db, buyer1).map((e) => e.productSlug).join(",") === "ff1-guide",
    "1: ONLY the cheap variant's entitlement (ff1-guide) was granted",
    JSON.stringify(entsFor(db, buyer1).map((e) => e.productSlug)),
  );
  check(
    !allEnts(db).some((e) => e.productSlug === "all-access"),
    "1: NO all-access entitlement exists anywhere, despite the custom_data claim",
  );
  const atkOrder = db.orders.find((o) => o.id === `cure-atk-${stamp}`);
  check(!!atkOrder && atkOrder.productSlug === "ff1-guide", "1: the order row records the variant's product, not the claim");

  // --- 2. custom_data claiming an unpurchased unrelated slug ----------
  const unrelated = await webhook({
    email: email1,
    orderId: `cure-unrel-${stamp}`,
    variantId: VARIANTS["ff1-system"],
    claimedSlug: "emt-guide",
    total: 9900,
  });
  check(unrelated.data.granted === true, "2: the second paid order grants");
  db = readDb();
  const slugs1 = entsFor(db, buyer1).map((e) => e.productSlug).sort();
  check(
    JSON.stringify(slugs1) === JSON.stringify(["ff1-guide", "ff1-system"]),
    "2: only the paid variant (ff1-system) was added — the claimed emt-guide was NOT granted",
    slugs1.join(","),
  );

  // --- 3. amount mismatch → no grant ----------------------------------
  const email3 = `cure-3-${stamp}@example.com`;
  const buyer3 = await register(email3);
  const mismatch = await webhook({
    email: email3,
    orderId: `cure-amt-${stamp}`,
    variantId: VARIANTS["ff1-guide"],
    claimedSlug: "ff1-guide",
    total: 49900, // the all-access amount on a $59 variant
  });
  check(
    mismatch.data.granted === false && mismatch.data.reason === "amount_mismatch",
    "3: paid total ≠ derived product's price → granted:false (amount_mismatch)",
    JSON.stringify(mismatch.data),
  );
  db = readDb();
  check(entsFor(db, buyer3).length === 0, "3: NO entitlement was written for the mismatched order");
  check(!db.orders.some((o) => o.id === `cure-amt-${stamp}`), "3: NO order row was written (held convention — a corrected redelivery can still grant)");

  // --- 3b. PLUS-discounted total accepted; absent total still grants --
  const plusPriced = await webhook({
    email: email3,
    orderId: `cure-plus-${stamp}`,
    variantId: VARIANTS["ff1-guide"],
    total: 5310, // ff1-guide's catalog PLUS-member price, $53.10
  });
  check(plusPriced.data.granted === true, "3b: a total equal to the catalog PLUS-member price grants (legitimate discount, not a mismatch)");
  const noTotal = await webhook({
    email: email3,
    orderId: `cure-nototal-${stamp}`,
    variantId: VARIANTS["ff1-system"],
    total: undefined,
  });
  check(noTotal.data.granted === true, "3b: an event with NO total still grants (the amount rule fires only when total is present)");

  // --- 4. honest order: custom_data agrees with the variant -----------
  const email4 = `cure-4-${stamp}@example.com`;
  const buyer4 = await register(email4);
  const honestPayload = {
    email: email4,
    orderId: `cure-honest-${stamp}`,
    variantId: VARIANTS["all-access"],
    claimedSlug: "all-access",
    total: 49900,
  };
  const honest = await webhook(honestPayload);
  check(honest.data.granted === true, "4: honest order (claim agrees with paid variant, amount matches) grants normally");
  db = readDb();
  check(
    entsFor(db, buyer4).map((e) => e.productSlug).join(",") === "all-access",
    "4: the buyer holds exactly the all-access entitlement they paid for",
  );

  // --- 5. duplicate delivery → exactly one entitlement ----------------
  const dupe = await webhook(honestPayload);
  check(dupe.data.granted === true, "5: duplicate delivery is acknowledged as already granted");
  db = readDb();
  check(
    allEnts(db).filter((e) => e.orderId === `cure-honest-${stamp}`).length === 1,
    "5: exactly ONE entitlement carries the duplicated order id",
  );
  check(
    db.orders.filter((o) => o.id === `cure-honest-${stamp}`).length === 1,
    "5: exactly ONE order row carries the duplicated order id",
  );

  // --- 6. unknown variant id + a custom_data claim → no grant ---------
  const email6 = `cure-6-${stamp}@example.com`;
  const buyer6 = await register(email6);
  const unknown = await webhook({
    email: email6,
    orderId: `cure-unknown-${stamp}`,
    variantId: "999999",
    claimedSlug: "ff1-guide",
    total: 5900,
  });
  check(
    unknown.data.granted === false && unknown.data.reason === "unmapped",
    "6: unknown variant id grants NOTHING, even with a plausible custom_data claim",
    JSON.stringify(unknown.data),
  );
  db = readDb();
  check(entsFor(db, buyer6).length === 0, "6: no entitlement was written for the unknown-variant order");
} finally {
  await stopServer(server);
  try {
    await assertPortSilent(PORT, "webhook-cure");
  } catch (e) {
    hygieneFatal = e;
  }
  cleanupStoreDir(STORE_DIR);
}

console.log(`\nWEBHOOK-CURE AUDIT: ${passed} passed, ${failed} failed`);
if (hygieneFatal) {
  console.error(hygieneFatal.message);
  process.exit(1);
}
if (failures.length) {
  console.log("failures:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
