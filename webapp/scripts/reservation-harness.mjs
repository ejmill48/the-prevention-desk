#!/usr/bin/env node
/**
 * Reservation harness (R-01 deposit test — Oct 28, 2026).
 *
 * Proves the founding-reservation intake end to end against the DEV
 * face (isolated devdb, no Supabase env): the webhook's reservation
 * arm records a paid deposit variant as a RESERVATION and grants
 * NOTHING; the amount law fails closed; a refund flips the
 * reservation row with zero grant-side effects; a redelivery
 * records nothing twice; an ordinary product order grants exactly
 * as before (regression).
 *
 * Family coverage: the harness derives its fixture variants from
 * the RESERVATION CATALOG ITSELF — it reads lib/reservations.ts's
 * RESERVATIONS table (the same source the build uses), assigns each
 * line a synthetic numeric variant id + UUID, and boots the server
 * with NEXT_PUBLIC_LS_RESERVATION_VARIANTS /
 * NEXT_PUBLIC_LS_RESERVATION_UUIDS set to those maps. Every
 * reservation line in the catalog is exercised: "for EVERY
 * reservation family" is enforced by construction — a line added to
 * the catalog is added to this proof.
 *
 * Boot recipe (the byob-provisioning-harness pattern): builds the
 * app, starts `next start` on a fixed port with the dev routes and
 * an isolated PD_DEVDB_DIR, signs payloads with the shared test
 * secret, and asserts against the devdb JSON the server wrote.
 * Server env: GATE_ENABLED=0, PD_DEV_ROUTES=1,
 * PD_DEV_GRANT_SECRET=f5key.
 *
 * Checks per family (one representative line per §2 family; the
 * per-line sweep below covers all lines at the recording leg):
 *   order_created, paid, exact deposit → 200 {reserved:true,
 *     granted:false}; exactly one orders row in
 *     reservation_deposit carrying the RESERVED catalog slug, the
 *     deposit amount, and the reservation detail; ZERO entitlement
 *     rows for the buyer.
 *   wrong amount → 200 {granted:false, reason:"amount_mismatch"};
 *     NO orders row, NO entitlements.
 *   absent total → same held outcome.
 *   order_refunded for the recorded reservation → row flipped to
 *     reservation_refunded; still zero entitlements; PLUS the F-5
 *     capture wrote exactly one refund_classifications event,
 *     class unclassified, actor webhook.
 *   redelivery of the same order_created → still exactly one row.
 *   PLUS family: subscription_created, paid, exact deposit → the
 *     same reservation outcome (a PLUS term is a subscription
 *     product at LS; the deposit is a one-time payment).
 * Per-line sweep (every catalog line): order_created, paid, exact
 * deposit → reservation row recorded, zero entitlements.
 * Regression: an ordinary fi1-guide order (catalog variant map,
 * full price) → grants exactly as before (entitlement row exists,
 * product fi1-guide), and its refund revokes through the GENERIC
 * path (the reservation intercept does not capture it).
 *
 * Usage: node scripts/reservation-harness.mjs
 * Exit code 0 = every check passed.
 */
import { spawn, execFileSync } from "node:child_process";
import { createHmac } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 3141;
const BASE = `http://localhost:${PORT}`;
const SECRET = "test-webhook-secret";
const DEV_SECRET = "f5key";

if (!process.env.TMPDIR || process.env.TMPDIR.startsWith("/tmp")) {
  // /tmp is a small tmpfs on this box — keep harness state on disk.
  process.env.TMPDIR = "/home/hatch/workspace/tmp-build";
}

let failures = 0;
let checks = 0;
function check(name, cond, extra = "") {
  checks += 1;
  if (cond) {
    console.log(`  ok  ${name}`);
  } else {
    failures += 1;
    console.log(`FAIL  ${name} ${extra}`);
  }
}

/* ---------- the reservation catalog, from the build's own source ---------- */
function readReservationCatalog() {
  const src = readFileSync(path.join(ROOT, "lib", "reservations.ts"), "utf8");
  const out = [];
  const re = /line\("([^"]+)",\s*"([^"]+)",\s*(\d+),\s*(\d+)\)/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    out.push({
      reservedSlug: m[1],
      name: m[2],
      fullPriceCents: Number(m[3]),
      depositCents: Number(m[4]),
      slug: `reserve-${m[1]}`,
    });
  }
  return out;
}
const CATALOG = readReservationCatalog();

/** Synthetic fixture variant ids: 910001+ in catalog order. UUIDs
 *  are uuid-shaped strings — the harness only needs them distinct
 *  (checkout URLs are not exercised against LS). */
const NUMERIC = {};
const UUIDS = {};
CATALOG.forEach((line, i) => {
  NUMERIC[line.slug] = String(910001 + i);
  UUIDS[line.slug] = `aaaa0000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`;
});

/** The ordinary catalog fixture (the regression leg): fi1-guide's
 *  real price from lib/products.ts isn't parsed here — the ordinary
 *  arm is configured with its own fixture map and the price the
 *  fixture declares. products.ts carries fi1-guide at 5900; the
 *  fixture mirrors it. */
const ORDINARY_VARIANT_ID = "920001";
const ORDINARY_UUID = "bbbb0000-0000-4000-8000-000000000001";

/* ---------- devdb helpers ---------- */
const DEVDB_DIR = mkdtempSync(path.join(process.env.TMPDIR, "pd-reservation-harness-"));
function dbPath() {
  // The dev store's file is `.devdb.json` inside PD_DEVDB_DIR
  // (lib/store.server.ts DB_PATH); entitlements are a per-user MAP
  // in that file, orders a flat array.
  return path.join(DEVDB_DIR, ".devdb.json");
}
function readDb() {
  return JSON.parse(readFileSync(dbPath(), "utf8"));
}
function ordersFor(db, orderId) {
  return db.orders.filter((o) => o.id === orderId);
}
function entsFor(db, userId) {
  return db.entitlements[userId] ?? [];
}
function classEventsFor(_db, orderId) {
  // The F-5 classification log keeps its own dev file beside the
  // devdb (lib/refund-class.server.ts) — read it where it lives.
  const p = path.join(DEVDB_DIR, "refund-classifications.json");
  if (!existsSync(p)) return [];
  const parsed = JSON.parse(readFileSync(p, "utf8"));
  return (parsed.events ?? []).filter((e) => e.orderId === orderId);
}

/* ---------- server lifecycle ---------- */
let server = null;
function startServer() {
  const env = {
    ...process.env,
    GATE_ENABLED: "0",
    PD_DEV_ROUTES: "1",
    PD_DEV_GRANT_SECRET: DEV_SECRET,
    PD_DEVDB_DIR: DEVDB_DIR,
    LEMONSQUEEZY_WEBHOOK_SECRET: SECRET,
    NEXT_PUBLIC_LS_STORE_ID: "500541",
    NEXT_PUBLIC_LS_STORE_SLUG: "tpreventiondesk",
    NEXT_PUBLIC_LS_VARIANTS: JSON.stringify({ "fi1-guide": ORDINARY_VARIANT_ID }),
    NEXT_PUBLIC_LS_VARIANT_UUIDS: JSON.stringify({ "fi1-guide": ORDINARY_UUID }),
    NEXT_PUBLIC_LS_RESERVATION_VARIANTS: JSON.stringify(NUMERIC),
    NEXT_PUBLIC_LS_RESERVATION_UUIDS: JSON.stringify(UUIDS),
    PORT: String(PORT),
  };
  server = spawn("npx", ["next", "start", "-p", String(PORT)], {
    cwd: ROOT,
    env,
    stdio: ["ignore", "pipe", "pipe"],
    detached: true,
  });
  server.stderr.on("data", (d) => process.stderr.write(`[server] ${d}`));
}
async function waitReady() {
  for (let i = 0; i < 120; i++) {
    try {
      const r = await fetch(`${BASE}/api/webhooks/lemonsqueezy`, { method: "GET" });
      // Any HTTP answer means the server is up (the route 405s GET).
      if (r.status > 0) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("server did not come up");
}
function stopServer() {
  if (server) {
    try {
      process.kill(-server.pid, "SIGKILL");
    } catch {
      try {
        server.kill("SIGKILL");
      } catch { /* already gone */ }
    }
    server = null;
  }
}

/* ---------- webhook delivery ---------- */
async function deliver(payload) {
  const body = JSON.stringify(payload);
  const signature = createHmac("sha256", SECRET).update(body).digest("hex");
  const res = await fetch(`${BASE}/api/webhooks/lemonsqueezy`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-signature": signature },
    body,
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch { /* leave null */ }
  return { status: res.status, json };
}

async function registerUser(email) {
  const res = await fetch(`${BASE}/api/dev/register`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-dev-secret": DEV_SECRET },
    body: JSON.stringify({ email, password: "harness-password-1" }),
  });
  const json = await res.json();
  if (!json.userId) throw new Error(`register failed for ${email}: ${JSON.stringify(json)}`);
  return json.userId;
}

let orderSeq = 0;
function orderPayload({ eventName, variantId, total, email, orderId, customData, omitTotal }) {
  const oid = orderId ?? `RH-${++orderSeq}`;
  const attributes = {
    identifier: oid,
    user_email: email,
    status: "paid",
    first_order_item: { variant_id: Number(variantId) },
  };
  if (!omitTotal) attributes.total = total;
  return {
    orderId: oid,
    payload: {
      meta: {
        event_name: eventName,
        webhook_id: `rh-${oid}`,
        ...(customData ? { custom_data: customData } : {}),
      },
      data: { id: oid, type: "orders", attributes },
    },
  };
}

/* ---------- the family runs ---------- */
const FAMILIES = [
  { label: "study guide (ff1-guide)", slug: "reserve-ff1-guide", event: "order_created" },
  { label: "exam system (fi2-system)", slug: "reserve-fi2-system", event: "order_created" },
  { label: "bundle (guides-bundle)", slug: "reserve-guides-bundle", event: "order_created" },
  { label: "track (career-track)", slug: "reserve-career-track", event: "order_created" },
  { label: "all-access", slug: "reserve-all-access", event: "order_created" },
  { label: "exam room kit (fi2-exam-room-kit)", slug: "reserve-fi2-exam-room-kit", event: "order_created" },
  { label: "voucher bundle (emt-voucher-bundle)", slug: "reserve-emt-voucher-bundle", event: "order_created" },
  { label: "packet builder (background-packet-builder)", slug: "reserve-background-packet-builder", event: "order_created" },
  // (The BYOB family retired Oct 28, 2026 — Pricing Simplification
  // Move 3: its reservation lines left the catalog with the product.)
  { label: "PLUS term (plus-6mo, subscription_created)", slug: "reserve-plus-6mo", event: "subscription_created" },
  { label: "sprint (sprint)", slug: "reserve-sprint", event: "order_created" },
  { label: "crew (crew-10)", slug: "reserve-crew-10", event: "order_created" },
];

async function familyRun(fam, idx) {
  const lineDef = CATALOG.find((l) => l.slug === fam.slug);
  const variantId = NUMERIC[fam.slug];
  const email = `rh-fam${idx}@example.com`;
  const userId = await registerUser(email);
  console.log(`\nfamily: ${fam.label}`);

  // 1. exact deposit → recorded, zero grants
  const good = orderPayload({
    eventName: fam.event,
    variantId,
    total: lineDef.depositCents,
    email,
    customData: { product_slug: fam.slug, user_id: userId },
  });
  const r1 = await deliver(good.payload);
  check("exact deposit → 200", r1.status === 200, `got ${r1.status}`);
  check("exact deposit → reserved, not granted", r1.json?.reserved === true && r1.json?.granted === false, JSON.stringify(r1.json));
  let db = readDb();
  const rows = ordersFor(db, good.orderId);
  check("exactly one orders row", rows.length === 1, `got ${rows.length}`);
  check("row status is reservation_deposit", rows[0]?.status === "reservation_deposit", rows[0]?.status);
  check("row product is the RESERVED catalog slug", rows[0]?.productSlug === lineDef.reservedSlug, rows[0]?.productSlug);
  check("row amount is the deposit", rows[0]?.amountCents === lineDef.depositCents, String(rows[0]?.amountCents));
  check("row carries the reservation detail", rows[0]?.reservation?.slug === fam.slug && rows[0]?.reservation?.depositCents === lineDef.depositCents, JSON.stringify(rows[0]?.reservation));
  check("ZERO entitlements for the buyer", entsFor(db, userId).length === 0, `got ${entsFor(db, userId).length}`);

  // 2. redelivery → still exactly one row
  const r1b = await deliver(good.payload);
  check("redelivery → 200 reserved", r1b.status === 200 && r1b.json?.reserved === true, JSON.stringify(r1b.json));
  db = readDb();
  check("redelivery → still exactly one row", ordersFor(db, good.orderId).length === 1);
  check("redelivery → still zero entitlements", entsFor(db, userId).length === 0);

  // 3. wrong amount → held, no row
  const wrong = orderPayload({
    eventName: fam.event,
    variantId,
    total: lineDef.depositCents + 100,
    email,
    customData: { product_slug: fam.slug, user_id: userId },
  });
  const r2 = await deliver(wrong.payload);
  check("wrong amount → held amount_mismatch", r2.status === 200 && r2.json?.granted === false && r2.json?.reason === "amount_mismatch", JSON.stringify(r2.json));
  db = readDb();
  check("wrong amount → no orders row", ordersFor(db, wrong.orderId).length === 0);
  check("wrong amount → still zero entitlements", entsFor(db, userId).length === 0);

  // 4. absent total → held (fail closed)
  const absent = orderPayload({
    eventName: fam.event,
    variantId,
    email,
    omitTotal: true,
    customData: { product_slug: fam.slug, user_id: userId },
  });
  const r3 = await deliver(absent.payload);
  check("absent total → held amount_mismatch", r3.status === 200 && r3.json?.granted === false && r3.json?.reason === "amount_mismatch", JSON.stringify(r3.json));
  db = readDb();
  check("absent total → no orders row", ordersFor(db, absent.orderId).length === 0);

  // 5. refund → row flipped, still zero entitlements, F-5 capture wrote
  const refund = orderPayload({
    eventName: "order_refunded",
    variantId,
    total: lineDef.depositCents,
    email,
    orderId: good.orderId,
  });
  const r4 = await deliver(refund.payload);
  check("refund → 200, reserved path", r4.status === 200 && r4.json?.reserved === true && r4.json?.revoked === 0, JSON.stringify(r4.json));
  db = readDb();
  const flipped = ordersFor(db, good.orderId);
  check("refund → row flipped to reservation_refunded", flipped.length === 1 && flipped[0]?.status === "reservation_refunded", flipped[0]?.status);
  check("refund → still zero entitlements", entsFor(db, userId).length === 0);
  const events = classEventsFor(db, good.orderId);
  check("refund → exactly one F-5 capture event", events.length === 1, `got ${events.length}`);
  check("F-5 capture is unclassified / webhook", events[0]?.refundClass === "unclassified" && events[0]?.actor === "webhook", JSON.stringify(events[0]));
}

async function perLineSweep() {
  console.log(`\nper-line sweep: all ${CATALOG.length} reservation lines`);
  for (const [i, lineDef] of CATALOG.entries()) {
    const email = `rh-sweep${i}@example.com`;
    const userId = await registerUser(email);
    const p = orderPayload({
      eventName: lineDef.slug === "reserve-plus-3mo" || lineDef.slug === "reserve-plus-6mo" || lineDef.slug === "reserve-plus-1yr"
        ? "subscription_created"
        : "order_created",
      variantId: NUMERIC[lineDef.slug],
      total: lineDef.depositCents,
      email,
      customData: { product_slug: lineDef.slug, user_id: userId },
    });
    const r = await deliver(p.payload);
    const db = readDb();
    const rows = ordersFor(db, p.orderId);
    check(
      `${lineDef.slug}: recorded as reservation, zero grants`,
      r.json?.reserved === true &&
        rows.length === 1 &&
        rows[0]?.status === "reservation_deposit" &&
        rows[0]?.productSlug === lineDef.reservedSlug &&
        entsFor(db, userId).length === 0,
      JSON.stringify({ res: r.json, rows: rows.length, status: rows[0]?.status, ents: entsFor(db, userId).length }),
    );
  }
}

async function regressionRun() {
  console.log("\nregression: ordinary product order grants as before");
  const email = "rh-ordinary@example.com";
  const userId = await registerUser(email);
  const p = orderPayload({
    eventName: "order_created",
    variantId: ORDINARY_VARIANT_ID,
    total: 5900,
    email,
    customData: { product_slug: "fi1-guide", user_id: userId },
  });
  const r = await deliver(p.payload);
  check("ordinary order → granted", r.json?.granted === true, JSON.stringify(r.json));
  let db = readDb();
  const ents = entsFor(db, userId).filter((e) => e.productSlug === "fi1-guide");
  check("ordinary order → fi1-guide entitlement exists", ents.length >= 1, `got ${ents.length}`);
  check("ordinary order → its row is a paid sale (not a reservation)", ordersFor(db, p.orderId)[0]?.status === "paid", ordersFor(db, p.orderId)[0]?.status);

  const refund = orderPayload({
    eventName: "order_refunded",
    variantId: ORDINARY_VARIANT_ID,
    total: 5900,
    email,
    orderId: p.orderId,
  });
  const rr = await deliver(refund.payload);
  check("ordinary refund → generic revoke path (not the reservation intercept)", rr.json?.reserved !== true, JSON.stringify(rr.json));
  db = readDb();
  const after = entsFor(db, userId).filter((e) => e.productSlug === "fi1-guide" && e.status === "active");
  check("ordinary refund → entitlement revoked by the generic path", after.length === 0, `active left: ${after.length}`);
}

async function main() {
  console.log(`reservation harness — catalog: ${CATALOG.length} lines`);
  check("catalog parsed (24 lines — 29 − the 5 retired BYOB lines, Pricing Simplification Move 3, Oct 28, 2026)", CATALOG.length === 24, `got ${CATALOG.length}`);
  check(
    "every deposit is exactly 50% of its full price",
    CATALOG.every((l) => l.depositCents * 2 === l.fullPriceCents),
  );
  check(
    "no excluded desk in the catalog (cfi / hazmat / cfps / diagnostic)",
    !CATALOG.some((l) => /cfi|hazmat|cfps|diagnostic/.test(l.reservedSlug)),
  );

  console.log("\nbuilding…");
  execFileSync("npm", ["run", "build"], { cwd: ROOT, stdio: "inherit" });
  writeFileSync(dbPath(), JSON.stringify({ users: [], profiles: {}, entitlements: {}, orders: [] }));
  startServer();
  try {
    await waitReady();
    for (const [i, fam] of FAMILIES.entries()) await familyRun(fam, i);
    await perLineSweep();
    await regressionRun();
  } finally {
    stopServer();
    if (!process.env.KEEP_DEVDB) rmSync(DEVDB_DIR, { recursive: true, force: true });
  }
  console.log(`\n${checks - failures}/${checks} checks passed`);
  if (failures > 0) process.exit(1);
}

main().catch((e) => {
  stopServer();
  console.error(e);
  process.exit(1);
});
