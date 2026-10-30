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
 * attrs.total that does not equal the derived product's price (the
 * catalog shelf price — or the Training Division member seat price
 * on a crew variant) grants nothing and writes nothing; a total at
 * the RETIRED PLUS10 member price refuses by name (Move 1, Oct 28,
 * 2026); an unknown variant id grants nothing.
 *
 * This battery proves, over HTTP against the dev store with a test
 * variant map (NEXT_PUBLIC_LS_VARIANTS is read by the server at boot):
 *   1. cheap variant + custom_data claiming all-access → ONLY the
 *      cheap variant's entitlement is granted;
 *   2. custom_data claiming an unpurchased unrelated slug → only the
 *      paid variant's product is granted;
 *   3. amount mismatch (paid total ≠ derived product's price) → no
 *      grant, no entitlement, no order row;
 *   3b. a total at the RETIRED PLUS10 member price (Pricing
 *      Simplification Move 1, Oct 28, 2026) is refused BY NAME
 *      (reason "plus10_retired") — no grant, no entitlement, no
 *      grant-store order row — and a total-absent event still
 *      grants (the "if present" rule);
 *   3c. a PLUS term purchase itself still grants; the same member
 *      paying the retired member price is refused by name; the
 *      same member at full price grants normally;
 *   3d. the Training Division member seat price (the estate's SOLE
 *      member price after Move 1): a membership purchase grants,
 *      the member's crew purchase at the member price grants, a
 *      NON-member's crew purchase at the member price is held
 *      (held_td_seat_discount), and shelf grants for anyone;
 *   4. honest order (custom_data agrees with the variant) → grants
 *      normally;
 *   5. duplicate delivery of the honest order → exactly ONE
 *      entitlement and ONE order row;
 *   6. unknown variant id + a custom_data claim → no grant at all.
 *
 * Usage: node scripts/webhook-cure-audit.mjs — self-contained:
 * the audit BUILDS the app itself (fixture env inlined, below)
 * before booting it. Exit 1 on any failure.
 *
 * THE VARIANT-MAP FIXTURE (Move 1 server-proof charge, Oct 28,
 * 2026): the variant ids this battery pays against live in
 * scripts/fixtures/webhook-cure-variant-map.json — synthetic LS
 * variant ids (710xxx) mapped to real catalog slugs, invented for
 * this audit and existing in no LS store. The fixture matters
 * because NEXT_PUBLIC_LS_VARIANTS is INLINED into the server
 * bundle at `next build` (lib/checkout.ts's variantMap reads the
 * literal member expression by design): a build made without it
 * bakes an EMPTY map, no `next start` env can restore it, and
 * every order then answers reason:"unmapped" before any amount
 * logic runs (QA's Move 1 battery hit exactly this — 11/21 with
 * every grant-positive case unmapped). So the audit loads the
 * fixture, builds with it inlined (the discount-codes harness's
 * pattern), and boots THAT build. Production never reads the
 * fixture: production builds inline the real store's map from
 * the launch-sitting env, and the fixture file is test
 * scaffolding under scripts/ only.
 *
 * HARNESS HYGIENE (see scripts/harness-hygiene.mjs): pid-derived port
 * in the 5200 block (PD_WEBHOOK_CURE_PORT pinnable); preflight
 * refusal; boot identity asserted; teardown proves the port silent;
 * the dev store is a per-run isolated directory (PD_DEVDB_DIR).
 * GATE_ENABLED=0 is passed to the server child: the gated-launch proxy
 * would otherwise hold the webhook itself at the gate page (the gate
 * is a preview posture, not part of the money path under test).
 */
import { spawn, execFileSync } from "node:child_process";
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

// Test variant map: numeric LS variant ids for catalog products,
// loaded from the audit's fixture (see the header's fixture
// paragraph): scripts/fixtures/webhook-cure-variant-map.json.
// Prices (lib/products.ts): guides $59, ff1-system $99, all-access
// $499, plus-3mo $39, crew-5 $345 (TD member price $293.25),
// training-division-membership $199. (The retired PLUS10 member
// prices — $53.10 / $89.10 — exist nowhere in the catalog after
// Move 1; the audits below use 5310 as the RETIRED amount.)
const VARIANTS = JSON.parse(
  fs.readFileSync(
    path.join(WEBAPP, "scripts", "fixtures", "webhook-cure-variant-map.json"),
    "utf8",
  ),
);

const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  LEMONSQUEEZY_WEBHOOK_SECRET: "",
  GATE_ENABLED: "0",
  // The audit's own /api/dev/register calls ride the dev-routes
  // fence — ship the opener with the battery (QA's Move 1 run had
  // to supply it by hand before any register call answered).
  PD_DEV_ROUTES: "1",
  NEXT_PUBLIC_LS_VARIANTS: JSON.stringify(VARIANTS),
};

const readDb = () =>
  fs.existsSync(DEV_DB) ? JSON.parse(fs.readFileSync(DEV_DB, "utf8")) : { orders: [], entitlements: {} };
const OBS_DB = path.join(STORE_DIR, ".devdb-observability.json");
const readObs = () =>
  fs.existsSync(OBS_DB) ? JSON.parse(fs.readFileSync(OBS_DB, "utf8")) : { webhookEvents: [] };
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
  // Build with the fixture variant map INLINED (NEXT_PUBLIC_ vars
  // bake at build time — a start-time env cannot restore a map
  // the build never carried). Direct node, never npx, per the
  // discount-codes harness's write-guard rationale.
  console.log("building (fixture variant map inlined)…");
  execFileSync("node", ["node_modules/next/dist/bin/next", "build"], {
    cwd: WEBAPP,
    env: { ...process.env, NEXT_PUBLIC_LS_VARIANTS: JSON.stringify(VARIANTS) },
    stdio: "inherit",
  });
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

  // --- 3b. RETIRED PLUS10 total → refused BY NAME (Move 1) -----------
  // PLUS10 + the PLUS member packet price retired Oct 28, 2026: a
  // total equal to the retired member price (90% of shelf) is the
  // retired code's charge signature. The amount check refuses it
  // by name BEFORE the grant store — no grant, no entitlement, no
  // grant-store order row; the refusal rows durably in
  // webhook_events (held / plus10_retired).
  const plusPriced = await webhook({
    email: email3,
    orderId: `cure-plus-${stamp}`,
    variantId: VARIANTS["ff1-guide"],
    total: 5310, // the RETIRED member price of ff1-guide ($53.10)
  });
  check(
    plusPriced.data.granted === false && plusPriced.data.reason === "plus10_retired",
    "3b: a total at the RETIRED PLUS10 member price refuses BY NAME (plus10_retired)",
    JSON.stringify(plusPriced.data),
  );
  db = readDb();
  check(entsFor(db, buyer3).length === 0, "3b: NO entitlement was written for the retired-price order");
  check(
    !db.orders.some((o) => o.id === `cure-plus-${stamp}`),
    "3b: NO grant-store order row was written (the amount-check hold convention)",
  );
  check(
    (readObs().webhookEvents ?? []).some((e) => e.outcome === "held" && e.reason === "plus10_retired"),
    "3b: the refusal rowed durably in webhook_events (held / plus10_retired)",
  );
  const noTotal = await webhook({
    email: email3,
    orderId: `cure-nototal-${stamp}`,
    variantId: VARIANTS["ff1-system"],
    total: undefined,
  });
  check(noTotal.data.granted === true, "3b: an event with NO total still grants (the amount rule fires only when total is present)");

  // --- 3c. PLUS member: the term grants; the retired price refuses ---
  const email7 = `cure-7-${stamp}@example.com`;
  const buyer7 = await register(email7);
  const plusBuy = await webhook({
    email: email7,
    orderId: `cure-plusbuy-${stamp}`,
    variantId: VARIANTS["plus-3mo"],
    total: 3900,
  });
  check(plusBuy.data.granted === true, "3c: the PLUS term purchase itself grants (PLUS the product stands)");
  const memberRetired = await webhook({
    email: email7,
    orderId: `cure-member-retired-${stamp}`,
    variantId: VARIANTS["ff1-guide"],
    total: 5310,
  });
  check(
    memberRetired.data.granted === false && memberRetired.data.reason === "plus10_retired",
    "3c: even a PLUS member paying the retired member price is refused BY NAME (the price no longer exists)",
    JSON.stringify(memberRetired.data),
  );
  db = readDb();
  check(
    !entsFor(db, buyer7).some((e) => e.productSlug === "ff1-guide"),
    "3c: NO ff1-guide entitlement was written for the member's retired-price order",
  );
  // The same member at FULL price grants normally (the retirement
  // prices the mechanic, never the product or the member).
  const fullPrice = await webhook({
    email: email7,
    orderId: `cure-fullprice-${stamp}`,
    variantId: VARIANTS["ff1-system"],
    total: 9900,
  });
  check(fullPrice.data.granted === true, "3c: the same member buying at full price grants normally");

  // --- 3d. TD member seat price: the SOLE surviving member price -----
  const email8 = `cure-8-${stamp}@example.com`;
  await register(email8);
  const tdBuy = await webhook({
    email: email8,
    orderId: `cure-tdbuy-${stamp}`,
    variantId: VARIANTS["training-division-membership"],
    total: 19900,
  });
  check(tdBuy.data.granted === true, "3d: the Training Division membership purchase grants");
  const crewMember = await webhook({
    email: email8,
    orderId: `cure-crew-member-${stamp}`,
    variantId: VARIANTS["crew-5"],
    total: 29325, // the TD member seat price of crew-5 ($293.25)
  });
  check(crewMember.data.granted === true, "3d: the member's crew purchase at the member seat price grants (TD 15% composes alone)");
  const email9 = `cure-9-${stamp}@example.com`;
  const buyer9 = await register(email9);
  const crewStranger = await webhook({
    email: email9,
    orderId: `cure-crew-stranger-${stamp}`,
    variantId: VARIANTS["crew-5"],
    total: 29325,
  });
  check(crewStranger.data.granted === false, "3d: a NON-member's crew purchase at the member seat price does NOT grant");
  db = readDb();
  check(
    !entsFor(db, buyer9).some((e) => e.productSlug === "crew-5"),
    "3d: NO crew-5 entitlement was written for the non-member",
  );
  const tdHeldRow = db.orders.find((o) => o.id === `cure-crew-stranger-${stamp}`);
  check(
    !!tdHeldRow && tdHeldRow.status === "held_td_seat_discount",
    "3d: the non-member's order is recorded held_td_seat_discount for human reconciliation",
    JSON.stringify(tdHeldRow),
  );
  const crewShelf = await webhook({
    email: email9,
    orderId: `cure-crew-shelf-${stamp}`,
    variantId: VARIANTS["crew-5"],
    total: 34500,
  });
  check(crewShelf.data.granted === true, "3d: the same non-member at the shelf seat price grants normally");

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
