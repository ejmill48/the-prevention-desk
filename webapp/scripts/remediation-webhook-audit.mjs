#!/usr/bin/env node
/**
 * S-1/S-2 remediation audit (Oct 22, 2026) — webhook durable record +
 * retryable-failure semantics (app/api/webhooks/lemonsqueezy/route.ts).
 *
 * What the remediation changed: previously a signature-verified event
 * wrote NOTHING durable — holds lived only in console logs, and a
 * handled grant failure (grantForOrder returning null) was answered
 * 200 {granted:false}, so Lemon Squeezy stopped retrying and a paid
 * order could vanish silently. Now EVERY received event leaves a
 * scrubbed webhook_events row through lib/observability.server.ts,
 * deliberate holds keep their non-retryable 200 WITH the row, and
 * handled grant failures answer a retryable 500 WITH the row.
 *
 * This battery replicates the harness pattern + key cases of
 * scripts/webhook-cure-audit.mjs (variant-only derivation, amount
 * verification) and adds the S-1/S-2 failure-injection cases:
 *   R1. honest order grants → 200 + webhook_events row (granted),
 *       and the row carries NO buyer email / NO raw payload anywhere;
 *   R2. duplicate delivery → exactly ONE entitlement + ONE order row,
 *       and BOTH deliveries leave a webhook_events row;
 *   R3. amount mismatch → response stays 200 granted:false AND a
 *       held/amount_mismatch row exists (and still no grant-store
 *       order row — the hold convention is unchanged);
 *   R4. payment-gate hold (status "pending") → 200 + held/order_status
 *       row, nothing granted;
 *   R5. unknown variant → 200 granted:false (unmapped) + held row;
 *   R6. GRANT FAILURE INJECTION: a paid, correctly-priced order for a
 *       buyer with NO account — grantForOrder returns null, the same
 *       return the Supabase entitlement-insert-failure and
 *       service-key-unset paths produce → response is 5xx (retryable)
 *       AND a failed/grant_failed row exists, no entitlement written;
 *   R7. ignored event type → 200 + ignored row;
 *   R8. refund → 200 + revoked row, entitlement expired;
 *   SIGNED PHASE (second boot, LEMONSQUEEZY_WEBHOOK_SECRET set):
 *   R9. wrong signature → 401 + a "bad-signature" refused row with no
 *       order ref;
 *   R10. correctly-signed invalid JSON → 400 + an "unparseable"
 *       refused row;
 *   R11. correctly-signed honest order still grants in signed mode →
 *       200 + granted row.
 *   F-1 MALFORMED-BODY PHASE (Error Hunt cure, Oct 22, 2026; same
 *   signed boot, mirroring probe W07 — every body below is SIGNED
 *   correctly with the battery secret unless stated):
 *   R12–R20. rejected-body class → 400 (never 500) + exactly one new
 *       refused webhook_events row (eventType "malformed", reason
 *       naming the shape-failure class, no order ref, no event id,
 *       row keys limited to the seam's allowed fields — i.e. no
 *       fragment of the submitted body stored) + NO entitlement or
 *       order change: JSON null, array, string, number, boolean,
 *       {} (no meta/data), meta-without-data, meta+data-without-
 *       attributes; and a signed EMPTY body, which stays on the
 *       pre-existing unparseable/invalid_json path (400 + refused).
 *   R21. UNSIGNED null body → 401 + bad-signature row (guard-ordering
 *       proof: signature verification still runs before the shape
 *       guard, so an unsigned malformed body never reaches it).
 *
 * Usage: node scripts/remediation-webhook-audit.mjs
 * Prereq: `npm run build` has run. Exit 1 on any failure.
 * Harness hygiene: same discipline as webhook-cure-audit.mjs —
 * pid-derived port in its own 5400 block (PD_REMEDIATION_WEBHOOK_PORT
 * pinnable), preflight refusal, boot identity, teardown proof, and a
 * per-run isolated store dir (PD_DEVDB_DIR) that also holds the
 * observability dev store (.devdb-observability.json).
 */
import { spawn } from "node:child_process";
import { createHmac } from "node:crypto";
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
const STORE_DIR = isolatedStoreDir("remediation-webhook");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const OBS_DB = path.join(STORE_DIR, ".devdb-observability.json");
const PORT = batteryPort("PD_REMEDIATION_WEBHOOK_PORT", 5400, 97);
const BASE = `http://127.0.0.1:${PORT}`;
const SECRET = "remediation-audit-webhook-secret";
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

const VARIANTS = {
  "ff1-guide": "710059",
  "ff1-system": "710099",
  "all-access": "710499",
};

const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  LEMONSQUEEZY_WEBHOOK_SECRET: "",
  GATE_ENABLED: "0",
  // Dev-routes fence (Error Hunt F-2 cure, landed after this battery
  // was written): /api/dev/register 404s unless the fence is open.
  // Matches every sibling battery's server env.
  PD_DEV_ROUTES: "1",
  NEXT_PUBLIC_LS_VARIANTS: JSON.stringify(VARIANTS),
};

const readDb = () =>
  fs.existsSync(DEV_DB)
    ? JSON.parse(fs.readFileSync(DEV_DB, "utf8"))
    : { orders: [], entitlements: {} };
const readObs = () =>
  fs.existsSync(OBS_DB)
    ? JSON.parse(fs.readFileSync(OBS_DB, "utf8"))
    : { webhookEvents: [] };
const whRows = (orderRef) =>
  readObs().webhookEvents.filter((r) => r.orderRef === orderRef);
const allEnts = (db) => Object.values(db.entitlements).flat();
const entsFor = (db, userId) => db.entitlements[userId] ?? [];
const stamp = Date.now();

async function callRaw(rawBody, headers = {}) {
  const res = await fetch(`${BASE}/api/webhooks/lemonsqueezy`, {
    method: "POST",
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
const callJson = (body, headers) => callRaw(JSON.stringify(body), headers);
const sign = (raw) => createHmac("sha256", SECRET).update(raw).digest("hex");

/** One LS order_created delivery (same shape as webhook-cure-audit). */
const webhook = ({ email, orderId, variantId, claimedSlug, total, status = "paid", event = "order_created" }) =>
  callJson({
    meta: {
      event_name: event,
      webhook_id: "audit-wh-1",
      custom_data: claimedSlug ? { product_slug: claimedSlug } : {},
    },
    data: {
      id: 987300,
      attributes: {
        ...(email !== undefined ? { user_email: email } : {}),
        identifier: orderId,
        ...(total !== undefined ? { total } : {}),
        status,
        ...(variantId !== undefined
          ? { first_order_item: { variant_id: Number(variantId) } }
          : {}),
      },
    },
  });

async function register(email) {
  const res = await fetch(`${BASE}/api/dev/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, displayName: "Remediation Webhook Audit" }),
  });
  const data = await res.json();
  if (res.status !== 200 || !data.userId) throw new Error(`register ${email} → ${res.status}`);
  return data.userId;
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

console.log("== S-1/S-2 remediation: webhook durable record + retryable grant failures (dev store) ==");
let server = null;
acquireBatteryLocks(WEBAPP, "remediation-webhook");
await hygienePreflight([PORT], "set PD_REMEDIATION_WEBHOOK_PORT to a free port");
try {
  server = startServer(CLEAN_ENV);
  const up = await waitReady();
  check(up, "server up (dev store, unsigned phase)");
  assertBootIdentity(server, up, "remediation-webhook");

  // --- R1. honest order grants + granted row, scrubbed -----------------
  const email1 = `rem-wh-1-${stamp}@example.com`;
  const buyer1 = await register(email1);
  const honestOrder = `rem-honest-${stamp}`;
  const honest = await webhook({
    email: email1,
    orderId: honestOrder,
    variantId: VARIANTS["all-access"],
    claimedSlug: "all-access",
    total: 49900,
  });
  check(honest.status === 200 && honest.data.granted === true, "R1: honest order → 200 granted:true");
  let rows = whRows(honestOrder);
  check(
    rows.length === 1 && rows[0].outcome === "granted" && rows[0].eventType === "order_created",
    "R1: exactly one webhook_events row, outcome granted",
    JSON.stringify(rows),
  );
  check(
    fs.existsSync(OBS_DB) && !fs.readFileSync(OBS_DB, "utf8").includes(email1),
    "R1: the observability store contains NO buyer email anywhere (scrubbed record)",
  );

  // --- R2. duplicate delivery: one entitlement, BOTH deliveries rowed --
  const dupe = await webhook({
    email: email1,
    orderId: honestOrder,
    variantId: VARIANTS["all-access"],
    claimedSlug: "all-access",
    total: 49900,
  });
  check(dupe.status === 200 && dupe.data.granted === true, "R2: duplicate delivery → 200 granted:true (already granted)");
  let db = readDb();
  check(
    allEnts(db).filter((e) => e.orderId === honestOrder).length === 1,
    "R2: exactly ONE entitlement carries the duplicated order id",
  );
  check(db.orders.filter((o) => o.id === honestOrder).length === 1, "R2: exactly ONE order row");
  rows = whRows(honestOrder);
  check(rows.length === 2 && rows.every((r) => r.outcome === "granted"), "R2: BOTH deliveries left a webhook_events row", JSON.stringify(rows.map((r) => r.outcome)));

  // --- R3. amount mismatch: 200 (non-retryable) + held row -------------
  const email3 = `rem-wh-3-${stamp}@example.com`;
  const buyer3 = await register(email3);
  const mismatchOrder = `rem-amt-${stamp}`;
  const mismatch = await webhook({
    email: email3,
    orderId: mismatchOrder,
    variantId: VARIANTS["ff1-guide"],
    total: 49900,
  });
  check(
    mismatch.status === 200 && mismatch.data.granted === false && mismatch.data.reason === "amount_mismatch",
    "R3: amount mismatch → response STAYS 200 granted:false (deliberate hold is non-retryable)",
    `status=${mismatch.status} ${JSON.stringify(mismatch.data)}`,
  );
  rows = whRows(mismatchOrder);
  check(
    rows.length === 1 && rows[0].outcome === "held" && rows[0].reason === "amount_mismatch",
    "R3: a durable held/amount_mismatch webhook_events row exists",
    JSON.stringify(rows),
  );
  db = readDb();
  check(entsFor(db, buyer3).length === 0, "R3: no entitlement written for the mismatched order");
  check(!db.orders.some((o) => o.id === mismatchOrder), "R3: still NO grant-store order row (hold convention unchanged)");

  // --- R4. payment-gate hold -------------------------------------------
  const gateOrder = `rem-gate-${stamp}`;
  const gated = await webhook({
    email: email3,
    orderId: gateOrder,
    variantId: VARIANTS["ff1-guide"],
    total: 5900,
    status: "pending",
  });
  check(gated.status === 200 && gated.data.granted === false && gated.data.held === true, "R4: pending status → 200 held (non-retryable)");
  rows = whRows(gateOrder);
  check(rows.length === 1 && rows[0].outcome === "held" && rows[0].reason === "order_status", "R4: held/order_status row exists", JSON.stringify(rows));
  db = readDb();
  check(entsFor(db, buyer3).length === 0, "R4: nothing granted under the payment gate");

  // --- R5. unknown variant → unmapped hold + row ------------------------
  const unknownOrder = `rem-unknown-${stamp}`;
  const unknown = await webhook({
    email: email3,
    orderId: unknownOrder,
    variantId: "999999",
    claimedSlug: "ff1-guide",
    total: 5900,
  });
  check(unknown.status === 200 && unknown.data.granted === false && unknown.data.reason === "unmapped", "R5: unknown variant → 200 granted:false (unmapped)");
  rows = whRows(unknownOrder);
  check(rows.length === 1 && rows[0].outcome === "held" && rows[0].reason === "unmapped", "R5: held/unmapped row exists", JSON.stringify(rows));

  // --- R6. GRANT FAILURE INJECTION → 5xx + failed row -------------------
  // No account is registered for this buyer: grantForOrder resolves
  // the buyer, finds none, records the order unmatched, and returns
  // null — the exact return the Supabase entitlement-insert-failure
  // and service-key-unset paths produce. The route must NOT ack this
  // away: durable failed row + retryable 5xx.
  const ghostOrder = `rem-ghost-${stamp}`;
  const ghost = await webhook({
    email: `rem-ghost-${stamp}@example.com`,
    orderId: ghostOrder,
    variantId: VARIANTS["ff1-guide"],
    total: 5900,
  });
  check(
    ghost.status >= 500 && ghost.status < 600,
    "R6: handled grant failure (grantForOrder null) → RETRYABLE 5xx, not a silent 200",
    `status=${ghost.status} ${JSON.stringify(ghost.data)}`,
  );
  check(ghost.data.granted === false && ghost.data.reason === "grant_failed", "R6: body still names the failure honestly (granted:false, grant_failed)");
  rows = whRows(ghostOrder);
  check(
    rows.length === 1 && rows[0].outcome === "failed" && rows[0].reason === "grant_failed",
    "R6: a durable failed/grant_failed webhook_events row exists",
    JSON.stringify(rows),
  );
  db = readDb();
  check(!allEnts(db).some((e) => e.orderId === ghostOrder), "R6: no entitlement was written for the failed grant");

  // --- R7. ignored event -------------------------------------------------
  const ignoredOrder = `rem-ignored-${stamp}`;
  const ignored = await webhook({
    email: email1,
    orderId: ignoredOrder,
    event: "order_authorized",
    status: "paid",
  });
  check(ignored.status === 200 && ignored.data.ignored === "order_authorized", "R7: unhandled event type → 200 ignored");
  rows = whRows(ignoredOrder);
  check(rows.length === 1 && rows[0].outcome === "ignored", "R7: ignored row exists", JSON.stringify(rows));

  // --- R8. refund revokes + revoked row ----------------------------------
  const refundOrder = `rem-refund-${stamp}`;
  const refundBuy = await webhook({
    email: email1,
    orderId: refundOrder,
    variantId: VARIANTS["ff1-system"],
    total: 9900,
  });
  check(refundBuy.data.granted === true, "R8: setup — the order to refund grants first");
  const refund = await webhook({
    email: email1,
    orderId: refundOrder,
    event: "order_refunded",
    status: "refunded",
  });
  check(refund.status === 200 && refund.data.revoked === 1, "R8: refund → 200, one entitlement revoked", JSON.stringify(refund.data));
  rows = whRows(refundOrder);
  check(
    rows.some((r) => r.outcome === "revoked" && r.eventType === "order_refunded"),
    "R8: revoked webhook_events row exists",
    JSON.stringify(rows),
  );
  db = readDb();
  const refundEnt = allEnts(db).find((e) => e.orderId === refundOrder);
  check(
    !!refundEnt && refundEnt.expiresAt && new Date(refundEnt.expiresAt) <= new Date(),
    "R8: the refunded entitlement is expired on disk",
  );

  // --- signed phase -------------------------------------------------------
  await stopServer(server);
  server = null;
  await assertPortSilent(PORT, "remediation-webhook (phase 1)");
  server = startServer({ ...CLEAN_ENV, LEMONSQUEEZY_WEBHOOK_SECRET: SECRET });
  const up2 = await waitReady();
  check(up2, "server up (signed phase)");
  assertBootIdentity(server, up2, "remediation-webhook (signed)");

  // R9. wrong signature → 401 + bad-signature row, no order ref
  const badSigBody = JSON.stringify({
    meta: { event_name: "order_created", webhook_id: "audit-wh-1" },
    data: { id: 1, attributes: { identifier: `rem-badsig-${stamp}`, user_email: email1, status: "paid" } },
  });
  const badSig = await callRaw(badSigBody, { "x-signature": "deadbeef".repeat(8) });
  check(badSig.status === 401, "R9: wrong signature → 401", `got ${badSig.status}`);
  const badSigRows = readObs().webhookEvents.filter((r) => r.eventType === "bad-signature");
  check(
    badSigRows.length === 1 && badSigRows[0].outcome === "refused" && badSigRows[0].orderRef === null,
    "R9: a bad-signature refused row exists with NO order ref (nothing unverified is trusted)",
    JSON.stringify(badSigRows),
  );

  // R10. correctly-signed invalid JSON → 400 + unparseable row
  const garbage = "{not json";
  const badJson = await callRaw(garbage, { "x-signature": sign(garbage) });
  check(badJson.status === 400, "R10: signed but invalid JSON → 400", `got ${badJson.status}`);
  const unpRows = readObs().webhookEvents.filter((r) => r.eventType === "unparseable");
  check(
    unpRows.length === 1 && unpRows[0].outcome === "refused" && unpRows[0].orderRef === null,
    "R10: an unparseable refused row exists",
    JSON.stringify(unpRows),
  );

  // R11. correctly-signed honest order grants in signed mode
  const email11 = `rem-wh-11-${stamp}@example.com`;
  await register(email11);
  const signedOrder = `rem-signed-${stamp}`;
  const signedBodyObj = {
    meta: { event_name: "order_created", webhook_id: "audit-wh-1", custom_data: {} },
    data: {
      id: 987301,
      attributes: {
        user_email: email11,
        identifier: signedOrder,
        total: 5900,
        status: "paid",
        first_order_item: { variant_id: Number(VARIANTS["ff1-guide"]) },
      },
    },
  };
  const signedRaw = JSON.stringify(signedBodyObj);
  const signedRes = await callRaw(signedRaw, { "x-signature": sign(signedRaw) });
  check(signedRes.status === 200 && signedRes.data.granted === true, "R11: correctly-signed honest order → 200 granted in signed mode");
  rows = whRows(signedOrder);
  check(rows.length === 1 && rows[0].outcome === "granted", "R11: granted row exists for the signed delivery", JSON.stringify(rows));

  // --- F-1 malformed-body phase (signed; mirrors probe W07) ------------
  // Every body is correctly signed with the battery secret, so each
  // one passes signature verification and reaches the shape guard —
  // exactly the configuration in which a signed `null` crashed with
  // a 500 before the cure. Each case must answer 400, leave EXACTLY
  // ONE new refused row carrying no order ref / no event id and only
  // the seam's allowed fields (no fragment of the body stored), and
  // change NO entitlement and NO order.
  const ALLOWED_ROW_KEYS = ["createdAt", "eventId", "eventType", "id", "orderRef", "outcome", "reason"];
  async function rejectedBodyCase(label, raw, { signed = true, status, eventType, reason }) {
    const rowsBefore = readObs().webhookEvents.length;
    const dbBefore = readDb();
    const res = await callRaw(raw, signed ? { "x-signature": sign(raw) } : {});
    check(res.status === status && res.status !== 500, `${label}: → ${status}, never 500`, `got ${res.status} ${res.text}`);
    const allRows = readObs().webhookEvents;
    check(allRows.length === rowsBefore + 1, `${label}: exactly ONE new webhook_events row`, `rows ${rowsBefore} → ${allRows.length}`);
    const row = allRows[allRows.length - 1];
    check(
      row && row.eventType === eventType && row.outcome === "refused" && row.reason === reason &&
        row.orderRef === null && row.eventId === null,
      `${label}: row is ${eventType}/refused/${reason} with NO order ref and NO event id`,
      JSON.stringify(row),
    );
    check(
      !!row && JSON.stringify(Object.keys(row).sort()) === JSON.stringify(ALLOWED_ROW_KEYS),
      `${label}: row carries ONLY the seam's allowed fields (no body fragment stored)`,
      row ? JSON.stringify(Object.keys(row)) : "no row",
    );
    const dbAfter = readDb();
    check(
      allEnts(dbAfter).length === allEnts(dbBefore).length && dbAfter.orders.length === dbBefore.orders.length,
      `${label}: NO entitlement and NO order change`,
    );
  }

  await rejectedBodyCase("R12 null body", "null", { status: 400, eventType: "malformed", reason: "non_object_body" });
  await rejectedBodyCase("R13 array body", "[1,2,3]", { status: 400, eventType: "malformed", reason: "non_object_body" });
  await rejectedBodyCase("R14 string body", '"x"', { status: 400, eventType: "malformed", reason: "non_object_body" });
  await rejectedBodyCase("R15 number body", "42", { status: 400, eventType: "malformed", reason: "non_object_body" });
  await rejectedBodyCase("R16 boolean body", "true", { status: 400, eventType: "malformed", reason: "non_object_body" });
  await rejectedBodyCase("R17 empty object body", "{}", { status: 400, eventType: "malformed", reason: "missing_meta" });
  await rejectedBodyCase(
    "R18 meta but data missing",
    JSON.stringify({ meta: { event_name: "order_created", webhook_id: "audit-wh-malformed", custom_data: {} } }),
    { status: 400, eventType: "malformed", reason: "missing_data" },
  );
  await rejectedBodyCase(
    "R19 meta+data but attributes missing",
    JSON.stringify({ meta: { event_name: "order_created", webhook_id: "audit-wh-malformed" }, data: { id: 987302 } }),
    { status: 400, eventType: "malformed", reason: "missing_attributes" },
  );
  // Empty body: JSON.parse fails before shape validation, so it
  // stays on the pre-existing unparseable path — same contract
  // (400 + refused row, no order ref, nothing else stored).
  await rejectedBodyCase("R20 empty body", "", { status: 400, eventType: "unparseable", reason: "invalid_json" });
  // Guard ordering: an UNSIGNED malformed body fails signature
  // first — 401 + bad-signature row, never reaching the shape guard.
  await rejectedBodyCase("R21 unsigned null body", "null", {
    signed: false,
    status: 401,
    eventType: "bad-signature",
    reason: "invalid_signature",
  });
} finally {
  await stopServer(server);
  try {
    await assertPortSilent(PORT, "remediation-webhook");
  } catch (e) {
    hygieneFatal = e;
  }
  cleanupStoreDir(STORE_DIR);
}

console.log(`\nREMEDIATION-WEBHOOK AUDIT: ${passed} passed, ${failed} failed`);
if (hygieneFatal) {
  console.error(hygieneFatal.message);
  process.exit(1);
}
if (failures.length) {
  console.log("failures:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
