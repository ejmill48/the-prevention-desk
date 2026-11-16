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
 * SEC-DF-01 suite (Oct 30, 2026 — the tax-inclusive cure): LS's
 * real order envelope carries the amount siblings (subtotal ·
 * discount_total · tax · total) on every order, so fixtures model
 * that shape by default (an untaxed order carries tax 0 and
 * subtotal === total); an ABSENT tax is a probe shape, never a
 * fixture default — the cured arm holds it. The suite replays
 * Rec 1's REAL event verbatim (T1: scripts/fixtures/
 * rec1-ls-order-9906915.json — LS order 9906915, the taxed FI-II
 * guide reservation, subtotal 2950 · tax 277 · total 3227, which
 * production HELD pre-cure), the untaxed twin (T2), six
 * fail-closed boundary probes (T3, doubling as T4's zero-width
 * evidence), and the recorded-amount assertions + refund flip on
 * the taxed row (T5). The fi2-guide door resolves under its REAL
 * LS variant id in this harness — since the Oct 31, 2026 LS
 * restoration that is 2323952 (Rec 1's original variant was
 * deleted with its product; the delivered copy of the fixture is
 * re-keyed to the restored variant — see secDf01Run — while the
 * fixture file itself stands byte-verbatim as the Rec 1 record).
 *
 * Nov 12, 2026 AMENDMENT (seat ruling on LS order 10018662):
 * the SEC-DF-01 law (total − tax === deposit) is SUPERSEDED.
 * Live evidence falsified its premise: this store's LS totals
 * are tax-INCLUSIVE — order 10018662 read total 24950 ==
 * subtotal 24950 with tax 2144 carried INSIDE the total, so
 * total − tax computed 22806 and the arm HELD a legitimate
 * paid deposit. The law of record is now subtotal-keyed:
 * accept exactly when subtotal === deposit with total ≥
 * subtotal and tax ≥ 0, all three present as integer cents;
 * anything else holds amount_mismatch. Consequences in this
 * harness: T1/T2 outcomes are unchanged (their subtotals equal
 * the deposit); T3(f) — total 3227 · tax 278 · subtotal 2950 —
 * FLIPS from held to recorded (the tax component no longer
 * gates) and is re-expected as the supersession exhibit; the
 * new T6 suite replays the exhibit's own shape on the
 * all-access door (total == subtotal · tax inside) plus the
 * new law's fail-closed probes (total < subtotal · absent
 * subtotal · non-integer subtotal).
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

/* SEC-DF-01 gold fixture: Rec 1's real event paid the FI-II
 * guide reservation variant on the original Study Guide product
 * ("ICC Fire Inspector II"); that variant was deleted with its
 * product on Oct 31, 2026 and restored the same day as variant
 * 2323952 (product 1491669) — the fi2-guide door resolves under
 * its LIVE variant id here, and T1's delivered copy of the
 * fixture is re-keyed to it (amounts/tax verbatim; the fixture
 * file stands untouched). (The UUID stays synthetic; checkout
 * URLs are not exercised against LS.) */
NUMERIC["reserve-fi2-guide"] = "2323952";
const GOLD_FIXTURE_PATH = path.join(ROOT, "scripts", "fixtures", "rec1-ls-order-9906915.json");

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
function webhookEventsFor(orderRef) {
  // The observability writer keeps its OWN dev file beside the
  // devdb (.devdb-observability.json — lib/observability.server.ts);
  // its `webhookEvents` collection carries the scrubbed rows.
  const p = path.join(DEVDB_DIR, ".devdb-observability.json");
  if (!existsSync(p)) return [];
  const parsed = JSON.parse(readFileSync(p, "utf8"));
  return (parsed.webhookEvents ?? []).filter((e) => e.orderRef === orderRef);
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
function orderPayload({ eventName, variantId, total, email, orderId, customData, omitTotal, tax, omitTax, subtotal, omitSubtotal, discountTotal }) {
  const oid = orderId ?? `RH-${++orderSeq}`;
  const attributes = {
    identifier: oid,
    user_email: email,
    status: "paid",
    first_order_item: { variant_id: Number(variantId) },
  };
  if (!omitTotal) attributes.total = total;
  // LS's real envelope carries the amount siblings on every order
  // (Rec 1's gold fixture proves the shape): fixtures model it by
  // default — untaxed means tax 0 and subtotal === total. omitTax
  // builds the absent-tax probe, which the cured arm must hold.
  if (!omitTax) attributes.tax = tax ?? 0;
  if (subtotal !== undefined) attributes.subtotal = subtotal;
  else if (!omitTotal && !omitSubtotal) attributes.subtotal = total;
  attributes.discount_total = discountTotal ?? 0;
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

/* ---------- SEC-DF-01: the tax-inclusive cure, T1–T5 ---------- */
async function secDf01Run() {
  console.log("\nSEC-DF-01 suite: T1–T5 on the fi2-guide door (real variant 2323952)");
  const lineDef = CATALOG.find((l) => l.slug === "reserve-fi2-guide");
  const variantId = NUMERIC["reserve-fi2-guide"];

  /* T1 — the gold fixture: Rec 1's real event, attributes verbatim
   * from the LS order object. The real delivery's meta.custom_data
   * is not recoverable from production (no payload is stored
   * there) and is omitted: derivation is variant-only (L1-01) and
   * buyer resolution falls to the email, so the fixture proves the
   * arm without it. The buyer has no harness account — the row
   * must record under the checkout email with user_id null. */
  const gold = JSON.parse(readFileSync(GOLD_FIXTURE_PATH, "utf8"));
  const goldAttrs = gold.data.attributes;
  check(
    "gold fixture is Rec 1's taxed event (subtotal 2950 · discount_total 0 · tax 277 · total 3227)",
    goldAttrs.subtotal === 2950 && goldAttrs.discount_total === 0 && goldAttrs.tax === 277 && goldAttrs.total === 3227,
    JSON.stringify({ subtotal: goldAttrs.subtotal, discount_total: goldAttrs.discount_total, tax: goldAttrs.tax, total: goldAttrs.total }),
  );
  /* LS RESTORATION CONFORM (Oct 31, 2026): the fixture's
   * first_order_item carries Rec 1's original variant id, which
   * was deleted with its product; the restored fi2-guide variant
   * is the pin above (2323952). The DELIVERED COPY is re-keyed to
   * the live variant so the door resolves under today's
   * production map; every amount/tax attribute rides verbatim —
   * the SEC-DF-01 substance is the tax-inclusive amount law, not
   * the dead id. The fixture file is never written. */
  const deliveredAttrs = JSON.parse(JSON.stringify(goldAttrs));
  deliveredAttrs.first_order_item.variant_id = Number(variantId);
  const goldPayload = {
    meta: { event_name: "order_created", webhook_id: 146444 },
    data: { id: gold.data.id, type: "orders", attributes: deliveredAttrs },
  };
  const t1 = await deliver(goldPayload);
  check("T1 taxed payload → 200 {received, reserved:true, granted:false}",
    t1.status === 200 && t1.json?.received === true && t1.json?.reserved === true && t1.json?.granted === false,
    JSON.stringify(t1.json));
  let db = readDb();
  const t1rows = ordersFor(db, goldAttrs.identifier);
  check("T1 exactly one orders row, id = the LS identifier", t1rows.length === 1, `got ${t1rows.length}`);
  check("T1 row status is reservation_deposit", t1rows[0]?.status === "reservation_deposit", t1rows[0]?.status);
  check("T1 row product is the reserved catalog slug (fi2-guide)", t1rows[0]?.productSlug === lineDef.reservedSlug, t1rows[0]?.productSlug);
  check("T1 row carries the reservation detail (slug + full price)",
    t1rows[0]?.reservation?.slug === "reserve-fi2-guide" && t1rows[0]?.reservation?.fullPriceCents === lineDef.fullPriceCents,
    JSON.stringify(t1rows[0]?.reservation));
  check("T1 buyer unresolved in the harness → row user_id null, email as placed",
    t1rows[0]?.userId === null && t1rows[0]?.userEmail === goldAttrs.user_email.toLowerCase(),
    JSON.stringify({ userId: t1rows[0]?.userId, userEmail: t1rows[0]?.userEmail }));
  check("T1 zero entitlements bound to the gold order, estate-wide",
    Object.values(db.entitlements).flat().filter((e) => e.orderId === goldAttrs.identifier).length === 0);
  check("T1 webhookEvents row outcome reserved",
    webhookEventsFor(goldAttrs.identifier).some((e) => e.eventType === "order_created" && e.outcome === "reserved"),
    JSON.stringify(webhookEventsFor(goldAttrs.identifier)));

  /* T5 — the recorded amount stays the deposit (asserted on T1's
   * row; in production these are orders.amount_cents,
   * raw.deposit_cents, raw.full_price_cents — recordReservation
   * fills all three from the same amountCents/fullPriceCents
   * inputs the devdb row projects as amountCents /
   * reservation.depositCents / reservation.fullPriceCents). */
  check("T5 recorded amount is the deposit: amountCents 2950 while the fixture total is 3227",
    t1rows[0]?.amountCents === 2950 && goldAttrs.total === 3227, String(t1rows[0]?.amountCents));
  check("T5 recorded deposit_cents 2950 and full_price_cents 5900",
    t1rows[0]?.reservation?.depositCents === 2950 && t1rows[0]?.reservation?.fullPriceCents === 5900,
    JSON.stringify(t1rows[0]?.reservation));

  /* T5 flip regression — the refund leg re-run on the TAXED row. */
  const t1refund = orderPayload({
    eventName: "order_refunded",
    variantId,
    total: goldAttrs.total,
    tax: goldAttrs.tax,
    email: goldAttrs.user_email,
    orderId: goldAttrs.identifier,
  });
  const t1r = await deliver(t1refund.payload);
  check("T5 refund of the taxed row → 200, reserved flip path", t1r.status === 200 && t1r.json?.reserved === true && t1r.json?.revoked === 0, JSON.stringify(t1r.json));
  db = readDb();
  const t1flipped = ordersFor(db, goldAttrs.identifier);
  check("T5 row flipped to reservation_refunded, recorded amount still the deposit",
    t1flipped.length === 1 && t1flipped[0]?.status === "reservation_refunded" && t1flipped[0]?.amountCents === 2950,
    JSON.stringify({ status: t1flipped[0]?.status, amountCents: t1flipped[0]?.amountCents }));
  check("T5 flip → still zero entitlements bound to the gold order",
    Object.values(db.entitlements).flat().filter((e) => e.orderId === goldAttrs.identifier).length === 0);
  check("T5 flip → exactly one F-5 capture event", classEventsFor(db, goldAttrs.identifier).length === 1,
    `got ${classEventsFor(db, goldAttrs.identifier).length}`);

  /* T2 — the untaxed twin: same door, tax 0, total === deposit →
   * records with the identical row shape (the predicate reduces
   * to the pre-cure exact check). */
  const t2email = "rh-sec-t2@example.com";
  const t2user = await registerUser(t2email);
  const t2 = orderPayload({
    eventName: "order_created",
    variantId,
    total: lineDef.depositCents,
    tax: 0,
    subtotal: lineDef.depositCents,
    discountTotal: 0,
    email: t2email,
    customData: { product_slug: "reserve-fi2-guide", user_id: t2user },
  });
  const t2r = await deliver(t2.payload);
  check("T2 untaxed exact deposit → 200 {reserved:true, granted:false}",
    t2r.status === 200 && t2r.json?.reserved === true && t2r.json?.granted === false, JSON.stringify(t2r.json));
  db = readDb();
  const t2rows = ordersFor(db, t2.orderId);
  check("T2 row shape identical to T1's (status · product · amount · detail · buyer)",
    t2rows.length === 1 &&
      t2rows[0]?.status === "reservation_deposit" &&
      t2rows[0]?.productSlug === lineDef.reservedSlug &&
      t2rows[0]?.amountCents === lineDef.depositCents &&
      t2rows[0]?.reservation?.depositCents === lineDef.depositCents &&
      t2rows[0]?.reservation?.fullPriceCents === lineDef.fullPriceCents &&
      t2rows[0]?.userId === t2user,
    JSON.stringify(t2rows[0]));
  check("T2 zero entitlements for the buyer", entsFor(db, t2user).length === 0);

  /* T3 — genuinely wrong amounts still hold fail-closed (five
   * held probes + the supersession exhibit). Under the Nov 12,
   * 2026 subtotal-keyed law the acceptance region has zero width
   * around subtotal = deposit: probes (a) and (c) double as
   * T4(i), one cent off the legitimate SUBTOTAL line on both
   * sides. Probe (f) is the SUPERSESSION EXHIBIT: under the
   * Oct 30 law (total − tax === deposit) it held (net =
   * deposit − 1); under the law of record the tax component no
   * longer gates — subtotal 2950 IS the deposit, total ≥
   * subtotal, tax ≥ 0 — so it RECORDS. Its expectation flipped
   * with the ruling, not with a code drift: see the header
   * amendment. */
  const t3email = "rh-sec-t3@example.com";
  const t3user = await registerUser(t3email);
  const probes = [
    { label: "T3(a) total 3227, tax 0, subtotal 3227 — subtotal = deposit + tax [T4(i)]", body: { total: 3227, tax: 0, subtotal: 3227 }, expect: "held" },
    { label: "T3(b) total 3000, tax 277, subtotal 3000 — subtotal over the deposit", body: { total: 3000, tax: 277, subtotal: 3000 }, expect: "held" },
    { label: "T3(c) total 2951, tax 0, subtotal 2951 — subtotal = deposit + 1 [T4(i)]", body: { total: 2951, tax: 0, subtotal: 2951 }, expect: "held" },
    { label: "T3(d) total absent, tax 277, subtotal 2950", body: { omitTotal: true, tax: 277, subtotal: 2950 }, expect: "held" },
    { label: "T3(e) total 3227, tax absent, subtotal 2950 — the sanity-bound field must be present", body: { total: 3227, omitTax: true, subtotal: 2950 }, expect: "held" },
    { label: "T3(f) total 3227, tax 278, subtotal 2950 — SUPERSESSION EXHIBIT: records under the Nov 12 law", body: { total: 3227, tax: 278, subtotal: 2950 }, expect: "records" },
  ];
  for (const probe of probes) {
    const p = orderPayload({
      eventName: "order_created",
      variantId,
      email: t3email,
      customData: { product_slug: "reserve-fi2-guide", user_id: t3user },
      ...probe.body,
    });
    const r = await deliver(p.payload);
    if (probe.expect === "records") {
      check(`${probe.label} → 200 {reserved:true, granted:false}`,
        r.status === 200 && r.json?.reserved === true && r.json?.granted === false, JSON.stringify(r.json));
      db = readDb();
      const rows = ordersFor(db, p.orderId);
      check(`${probe.label} → one reservation row at the deposit, zero entitlements`,
        rows.length === 1 && rows[0]?.status === "reservation_deposit" && rows[0]?.amountCents === lineDef.depositCents && entsFor(db, t3user).length === 0,
        JSON.stringify(rows[0]));
      check(`${probe.label} → webhookEvents row outcome reserved`,
        webhookEventsFor(p.orderId).some((e) => e.outcome === "reserved"),
        JSON.stringify(webhookEventsFor(p.orderId)));
      continue;
    }
    check(`${probe.label} → held amount_mismatch`,
      r.status === 200 && r.json?.granted === false && r.json?.reason === "amount_mismatch", JSON.stringify(r.json));
    db = readDb();
    check(`${probe.label} → no orders row, zero entitlements`,
      ordersFor(db, p.orderId).length === 0 && entsFor(db, t3user).length === 0);
    check(`${probe.label} → webhookEvents row held / amount_mismatch`,
      webhookEventsFor(p.orderId).some((e) => e.outcome === "held" && e.reason === "amount_mismatch"),
      JSON.stringify(webhookEventsFor(p.orderId)));
  }
}

/* ---------- Nov 12, 2026: the tax-INCLUSIVE exhibit shape (T6) ---------- */
async function nov12Run() {
  console.log("\nNov 12 suite: T6 on the all-access door (the LS order 10018662 shape)");
  const lineDef = CATALOG.find((l) => l.slug === "reserve-all-access");
  const variantId = NUMERIC["reserve-all-access"];

  /* T6(a) — the exhibit itself, amounts verbatim from the live
   * LS order 10018662: total 24950 == subtotal 24950, tax 2144
   * carried INSIDE the total. The Oct 30 law (total − tax)
   * computed 22806 and held this paid deposit in production;
   * the subtotal-keyed law of record records it. The buyer is a
   * stranger (no harness account, no custom_data — the real
   * order's shape): the row records under the as-typed email
   * with user_id null. */
  const t6email = "rh-sec-t6@example.com";
  const t6 = orderPayload({
    eventName: "order_created",
    variantId,
    total: 24950,
    subtotal: 24950,
    tax: 2144,
    email: t6email,
  });
  const t6r = await deliver(t6.payload);
  check("T6(a) tax-inclusive exhibit shape → 200 {reserved:true, granted:false}",
    t6r.status === 200 && t6r.json?.reserved === true && t6r.json?.granted === false, JSON.stringify(t6r.json));
  let db = readDb();
  const t6rows = ordersFor(db, t6.orderId);
  check("T6(a) exactly one row — reservation_deposit · the reserved catalog slug · amount is the 24950 deposit",
    t6rows.length === 1 && t6rows[0]?.status === "reservation_deposit" &&
      t6rows[0]?.productSlug === lineDef.reservedSlug && t6rows[0]?.amountCents === 24950,
    JSON.stringify(t6rows[0]));
  check("T6(a) stranger buyer → row user_id null, email as typed",
    t6rows[0]?.userId === null && t6rows[0]?.userEmail === t6email, JSON.stringify(t6rows[0]));
  check("T6(a) zero entitlements estate-wide bound to the exhibit order",
    Object.values(db.entitlements).flat().filter((e) => e.orderId === t6.orderId).length === 0);
  check("T6(a) webhookEvents row outcome reserved",
    webhookEventsFor(t6.orderId).some((e) => e.eventType === "order_created" && e.outcome === "reserved"),
    JSON.stringify(webhookEventsFor(t6.orderId)));

  /* T6(b–d) — the new law's fail-closed probes on the same door. */
  const probes = [
    { label: "T6(b) total 24000 < subtotal 24950 (subtotal exact)", body: { total: 24000, subtotal: 24950, tax: 0 } },
    { label: "T6(c) subtotal absent, total 24950, tax 2144", body: { total: 24950, omitSubtotal: true, tax: 2144 } },
    { label: "T6(d) subtotal 24950.5 (non-integer), total 24950, tax 0", body: { total: 24950, subtotal: 24950.5, tax: 0 } },
  ];
  for (const probe of probes) {
    const p = orderPayload({
      eventName: "order_created",
      variantId,
      email: t6email,
      ...probe.body,
    });
    const r = await deliver(p.payload);
    check(`${probe.label} → held amount_mismatch`,
      r.status === 200 && r.json?.granted === false && r.json?.reason === "amount_mismatch", JSON.stringify(r.json));
    db = readDb();
    check(`${probe.label} → no orders row`,
      ordersFor(db, p.orderId).length === 0);
    check(`${probe.label} → webhookEvents row held / amount_mismatch`,
      webhookEventsFor(p.orderId).some((e) => e.outcome === "held" && e.reason === "amount_mismatch"),
      JSON.stringify(webhookEventsFor(p.orderId)));
  }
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
    await secDf01Run();
    await nov12Run();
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
