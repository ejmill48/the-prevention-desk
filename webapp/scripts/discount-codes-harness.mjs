#!/usr/bin/env node
/**
 * DISCOUNT CODE REGISTER — dev-face proof harness (Oct 26, 2026).
 *
 * Proves the PLUS10 pool & binding register end to end on the dev
 * face (estate rig protocol): issuance at the PLUS term grant ·
 * one-live-code enforcement · reveal isolation · clean redemption
 * (grant + burn + rotate) · redelivery idempotence · mismatch
 * bound-to-another (held_discount_binding, zero grants, holder
 * re-issued) · pooled-code redemption (auto-mismatch) · unknown
 * code (fence path, register untouched) · pool-empty issuance
 * (term grants, no code, ops record, sign-in retry after refill) ·
 * the mint routine · checkout URLs (member rides the issued code,
 * PLUS member without a code rides none at shelf price, non-member
 * rides none).
 *
 * AUDIT CURE SECTIONS (Oct 26, 2026 — files/Discount Code Register -
 * Audit Record - 2026-10-26.md): N-6 no-store on the reveal read ·
 * N-1 redelivered mismatch answers held · S-2 concurrent duplicate
 * deliveries burn once + stale-snapshot expiry refused · S-3 shape
 * drift degrades loudly + read-none contradiction recorded + the
 * §3.5 aggregate burn-down · S-4 hold closure (grant-by-hand act,
 * refund act, LS refund webhook) with register events + batch void
 * · S-1 account deletion with issued/redeemed/held codes completes
 * and anonymizes the register footprint.
 *
 * FIXTURES — every fixture named as a fixture:
 *   · The LS API is a FIXTURE server (in-process node http) shaped
 *     exactly like the documented LS API responses; the app points
 *     at it via LEMONSQUEEZY_API_BASE_URL. No real LS is contacted.
 *     Its discount-create fails every 3rd create (422) to prove
 *     failed creates are never pooled.
 *   · Pooled rows seeded via the dev route are DEV FIXTURES
 *     (ls_discount_id "dev-fixture-*") — register-side stand-ins;
 *     family pools wait for live variant IDs.
 *   · Variant ids/UUIDs, store id/slug below are harness values in
 *     the build env, not the live store's.
 *   · Webhook payloads are harness-built LS order_created shapes,
 *     HMAC-signed with the harness webhook secret.
 *
 * Usage: node scripts/discount-codes-harness.mjs — exit 1 on any
 * failure. Boots its own `next build` (LS env inlined) + `next
 * start` on port 3127 with a fresh PD_DEVDB_DIR; tears both down.
 */
import { spawn, execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 3127;
const FIXTURE_PORT = 3199;
const BASE = `http://127.0.0.1:${PORT}`;
const DBDIR = path.join(WEBAPP, ".harness-discount-codes");
const GRANT_KEY = "f5key";
const HOOK_SECRET = "harness-hook-secret";

/* Harness LS catalog (fixture values, self-consistent). */
const VARIANTS = {
  "plus-1yr": "910001", "fi1-guide": "910002", "fi1-system": "910003",
  "ff1-guide": "910101", "emt-guide": "910102", "ff2-guide": "910103",
  "fi2-guide": "910104", "cfi-guide": "910105", "ff1-system": "910106",
  "emt-system": "910107", "ff2-system": "910108", "fi2-system": "910109",
  "cfi-system": "910110", "career-track": "910111",
  "plus-3mo": "910112", "plus-6mo": "910113",
};
const UUIDS = Object.fromEntries(
  Object.entries(VARIANTS).map(([slug, n]) => [
    slug,
    `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`,
  ]),
);
const BUILD_ENV = {
  NEXT_PUBLIC_LS_STORE_ID: "999001",
  NEXT_PUBLIC_LS_STORE_SLUG: "harnessdesk",
  NEXT_PUBLIC_LS_VARIANTS: JSON.stringify(VARIANTS),
  NEXT_PUBLIC_LS_VARIANT_UUIDS: JSON.stringify(UUIDS),
  NEXT_PUBLIC_LEMONSQUEEZY_PLUS_DISCOUNT_CODE: "PLUS10",
};

let passed = 0;
let failed = 0;
const failures = [];
function check(cond, label, detail = "") {
  if (cond) { passed += 1; console.log(`  ✓ ${label}`); }
  else { failed += 1; failures.push(label); console.log(`  ✗ FAIL: ${label}${detail ? ` — ${detail}` : ""}`); }
}
async function section(name, fn) {
  console.log(`\n== ${name}`);
  try { await fn(); } catch (e) {
    failed += 1; failures.push(`${name} threw`);
    console.log(`  ✗ SECTION THREW: ${e instanceof Error ? e.stack ?? e.message : e}`);
  }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------------- FIXTURE LS API server ---------------- */
const fixture = {
  discounts: new Map(), // id -> attributes
  redemptions: new Map(), // numeric order id (string) -> { discount_code, discount_id }
  createCount: 0,
  nextId: 770000,
  // "ok" serves the documented shape; "drift" answers the
  // redemptions list with a 200 whose payload fails that shape
  // (rows nested under `results`, `data` not an array) — the S-3
  // drift fixture. The harness flips it per section.
  shape: "ok",
};
const fixtureServer = http.createServer((req, res) => {
  const url = new URL(req.url, "http://fixture");
  const send = (status, obj) => {
    res.writeHead(status, { "Content-Type": "application/vnd.api+json" });
    res.end(obj === undefined ? "" : JSON.stringify(obj));
  };
  let body = "";
  req.on("data", (d) => { body += d; });
  req.on("end", () => {
    if (req.method === "POST" && url.pathname === "/v1/discounts") {
      fixture.createCount += 1;
      if (fixture.createCount % 3 === 0) {
        return send(422, { errors: [{ detail: "fixture-forced create failure (every 3rd)" }] });
      }
      let posted;
      try { posted = JSON.parse(body); } catch { return send(400, {}); }
      const a = posted?.data?.attributes ?? {};
      const id = String(++fixture.nextId);
      const attrs = {
        code: a.code, amount: a.amount, amount_type: a.amount_type, duration: a.duration,
        is_limited_to_products: a.is_limited_to_products,
        is_limited_redemptions: a.is_limited_redemptions,
        max_redemptions: a.max_redemptions, status: "active",
      };
      fixture.discounts.set(id, attrs);
      return send(201, { data: { id, type: "discounts", attributes: attrs } });
    }
    const dm = url.pathname.match(/^\/v1\/discounts\/(\d+)$/);
    if (req.method === "GET" && dm) {
      const attrs = fixture.discounts.get(dm[1]);
      if (!attrs) return send(404, {});
      return send(200, { data: { id: dm[1], type: "discounts", attributes: attrs } });
    }
    if (req.method === "DELETE" && dm) {
      fixture.discounts.delete(dm[1]);
      return send(204);
    }
    if (req.method === "GET" && url.pathname === "/v1/discount-redemptions") {
      if (fixture.shape === "drift") {
        // A 200 with a payload that fails the documented shape:
        // `data` is an object, rows nested where nothing reads.
        return send(200, { data: { results: [{ attributes: { discount_code: "PLUS10DRIFTED" } }] } });
      }
      const oid = url.searchParams.get("filter[order_id]");
      if (oid) {
        const row = fixture.redemptions.get(oid);
        return send(200, {
          data: row
            ? [{ id: `red-${oid}`, type: "discount-redemptions", attributes: { discount_id: row.discount_id, discount_code: row.discount_code, order_id: Number(oid) } }]
            : [],
        });
      }
      const did = url.searchParams.get("filter[discount_id]");
      if (did) {
        const rows = [...fixture.redemptions.entries()]
          .filter(([, r]) => String(r.discount_id) === String(did))
          .map(([orderId, r]) => ({
            id: `red-${orderId}`,
            type: "discount-redemptions",
            attributes: { discount_id: r.discount_id, discount_code: r.discount_code, order_id: Number(orderId) },
          }));
        return send(200, { data: rows });
      }
      return send(200, { data: [] });
    }
    return send(404, {});
  });
});

/* ---------------- app server ---------------- */
let server = null;
function startServer() {
  const child = spawn("npx", ["next", "start", "-p", String(PORT)], {
    cwd: WEBAPP,
    env: {
      ...process.env,
      ...BUILD_ENV,
      GATE_ENABLED: "0",
      PD_DEV_ROUTES: "1",
      PD_DEV_GRANT_SECRET: GRANT_KEY,
      PD_DEVDB_DIR: DBDIR,
      LEMONSQUEEZY_WEBHOOK_SECRET: HOOK_SECRET,
      LEMONSQUEEZY_API_KEY: "fixture-key",
      LEMONSQUEEZY_API_BASE_URL: `http://127.0.0.1:${FIXTURE_PORT}/v1`,
    },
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
      const r = await fetch(`${BASE}/api/plus-code`);
      if (r.status === 401) return true;
    } catch { /* not up yet */ }
    await sleep(1000);
  }
  return false;
}

/* ---------------- drivers ---------------- */
async function j(method, p, body, headers = {}) {
  const res = await fetch(`${BASE}${p}`, {
    method,
    headers: { "Content-Type": "application/json", ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let json = null;
  try { json = await res.json(); } catch { /* empty */ }
  return { status: res.status, json };
}
const ops = (body) => j("POST", "/api/dev/discount-codes", body, { "x-pd-dev-grant-key": GRANT_KEY });
const regState = async () => (await ops({ action: "state" })).json;
const register = async (email) => (await j("POST", "/api/dev/register", { email, displayName: "Harness" })).json.userId;
const sessionCookie = (user) =>
  `pd_session=${Buffer.from(JSON.stringify({ id: user.id, email: user.email }), "utf8").toString("base64url")}`;
const plusCodeFor = async (user) =>
  (await j("GET", "/api/plus-code", undefined, { Cookie: sessionCookie(user) })).json;
const devdb = () => JSON.parse(fs.readFileSync(path.join(DBDIR, ".devdb.json"), "utf8"));
const obsdb = () => JSON.parse(fs.readFileSync(path.join(DBDIR, ".devdb-observability.json"), "utf8"));

let hookSeq = 700000;
function buildHookPayload({ email, userId, slug, total }) {
  const numericId = String(++hookSeq);
  const identifier = `harness-ord-${numericId}`;
  const payload = {
    meta: {
      event_name: "order_created",
      webhook_id: `wh-${numericId}`,
      custom_data: { user_id: userId, product_slug: slug },
    },
    data: {
      id: numericId,
      type: "orders",
      attributes: {
        status: "paid",
        user_email: email,
        identifier,
        total,
        first_order_item: { variant_id: Number(VARIANTS[slug]) },
      },
    },
  };
  return { payload, numericId, identifier };
}
async function postHook(payload) {
  const raw = JSON.stringify(payload);
  const sig = crypto.createHmac("sha256", HOOK_SECRET).update(raw).digest("hex");
  const res = await fetch(`${BASE}/api/webhooks/lemonsqueezy`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-signature": sig },
    body: raw,
  });
  let json = null;
  try { json = await res.json(); } catch { /* empty */ }
  return { status: res.status, json };
}
async function hook({ email, userId, slug, total, redemptionCode = null, redemptionDiscountId = null }) {
  const { payload, numericId, identifier } = buildHookPayload({ email, userId, slug, total });
  if (redemptionCode) {
    fixture.redemptions.set(numericId, {
      discount_code: redemptionCode,
      discount_id: redemptionDiscountId ?? 555001,
    });
  }
  const r = await postHook(payload);
  return { ...r, identifier, numericId, payload };
}
/** An order_refunded delivery for an order a prior hook() created. */
async function refundHook({ identifier, email, userId, slug }) {
  const payload = {
    meta: {
      event_name: "order_refunded",
      webhook_id: `wh-ref-${identifier}`,
      custom_data: { user_id: userId, product_slug: slug },
    },
    data: {
      id: `refund-of-${identifier}`,
      type: "orders",
      attributes: {
        status: "refunded",
        user_email: email,
        identifier,
        first_order_item: { variant_id: Number(VARIANTS[slug]) },
      },
    },
  };
  return postHook(payload);
}
const plusCodeRaw = async (user) => {
  const res = await fetch(`${BASE}/api/plus-code`, {
    headers: user ? { Cookie: sessionCookie(user) } : {},
  });
  let json = null;
  try { json = await res.json(); } catch { /* empty */ }
  return { status: res.status, cacheControl: res.headers.get("cache-control") ?? "", json };
};
const deleteAccount = async (user) =>
  j("POST", "/api/account/delete", { confirmEmail: user.email }, { Cookie: sessionCookie(user) });

const liveCodesOf = (snap, userId) =>
  snap.snapshot.codes.filter((c) => c.boundUserId === userId && c.state === "issued");
const pooledOf = (snap) => snap.snapshot.codes.filter((c) => c.state === "pooled");

/* ---------------- run ---------------- */
fs.rmSync(DBDIR, { recursive: true, force: true });
fs.rmSync(`${DBDIR}-chrome`, { recursive: true, force: true });
fs.mkdirSync(DBDIR, { recursive: true });
await new Promise((r) => fixtureServer.listen(FIXTURE_PORT, "127.0.0.1", r));
console.log("building (harness LS env inlined)…");
execFileSync("npx", ["next", "build"], { cwd: WEBAPP, env: { ...process.env, ...BUILD_ENV }, stdio: "inherit" });
server = startServer();
const ready = await waitReady();
check(ready, "rig ready on port 3127 (fresh devdb, fixture LS API up)");

const A = { email: "harness-a@test.thepreventiondesk.com" };
const B = { email: "harness-b@test.thepreventiondesk.com" };
let codeA1 = null;
let codeA2 = null;
let redemptionPayload = null;
let mismatchPayload = null;
let mismatchOrderId = null;
let pooledHeldOrderId = null;

await section("pool-empty issuance: term grants, no code, ops record", async () => {
  A.id = await register(A.email);
  check(typeof A.id === "string" && A.id.length > 0, "buyer A registered on the dev face");
  const r = await hook({ email: A.email, userId: A.id, slug: "plus-1yr", total: 9900 });
  check(r.status === 200 && r.json?.granted === true, "PLUS term order granted with an EMPTY pool", JSON.stringify(r.json));
  const db = devdb();
  check(
    (db.entitlements[A.id] ?? []).some((e) => e.productSlug === "plus-1yr"),
    "A holds the plus_term entitlement (the grant did not fail)",
  );
  const snap = await regState();
  check(liveCodesOf(snap, A.id).length === 0, "A holds NO issued code (fail-closed, design §5.1)");
  const opsErrors = (obsdb().opsErrors ?? []).filter(
    (e) => e.scope === "discount-codes" && e.operation === "pool-empty-draw",
  );
  check(opsErrors.length >= 1, "pool-empty draw left an ops-visible record", JSON.stringify(obsdb().opsErrors ?? []).slice(0, 200));
  // NOTE (sequencing, by design): no reveal read for A here. The
  // §5.1 retry's failed draws are throttled per account (the estate
  // claim-heal pattern), so a doomed reveal read now would throttle
  // the post-refill retry this harness exercises next. The grant
  // path's own failure does NOT throttle — that asymmetry is what
  // makes refill-then-sign-in work. The reveal route's null shape is
  // proven on B (no PLUS) and D (PLUS, drained pool) below.
});

await section("seed fixtures + sign-in retry draws", async () => {
  const seeded = await ops({ action: "seed", count: 6, mintedBy: "discount-harness" });
  check(seeded.json?.ok === true && seeded.json?.seeded === 6, "6 dev-fixture pooled rows seeded", JSON.stringify(seeded.json));
  let snap = await regState();
  check(pooledOf(snap).length === 6, "pool count = 6");
  check(
    pooledOf(snap).every((c) => String(c.lsDiscountId).startsWith("dev-fixture-")),
    "seeded rows carry dev-fixture ls ids (named fixtures)",
  );
  const pc = await plusCodeFor(A);
  codeA1 = pc.code;
  check(typeof codeA1 === "string" && /^PLUS10[A-Z0-9]{8}$/.test(codeA1), "sign-in retry issued A's code", String(codeA1));
  snap = await regState();
  const mine = liveCodesOf(snap, A.id);
  check(mine.length === 1 && mine[0].code === codeA1, "exactly one live code for A");
  check(mine[0]?.context === "plus_term:plus-1yr", "issuance context names the term grant", mine[0]?.context ?? "");
  check(mine[0].boundEmail === A.email, "bound_email = the email at issuance");
  check(pooledOf(snap).length === 5, "pool decremented to 5 (FIFO draw)");
});

await section("one-live-code enforcement", async () => {
  const again = await ops({ action: "force-issue", userId: A.id, email: A.email });
  check(
    again.json?.ok === false && again.json?.error === "one_live_code_per_account",
    "second bind attempt refused with the named error (dev twin of the DB partial unique index)",
    JSON.stringify(again.json),
  );
  const pc = await plusCodeFor(A);
  check(pc.code === codeA1, "A's live code is unchanged after the refused draw");
});

await section("reveal isolation", async () => {
  B.id = await register(B.email);
  const pcB = await plusCodeFor(B);
  check(pcB.code === null, "B's reveal read returns no code (B holds no PLUS, no code)");
  const libA = await (await fetch(`${BASE}/library`, { headers: { Cookie: sessionCookie(A) } })).text();
  check(libA.includes(codeA1), "/library renders A's code to A");
  const libB = await (await fetch(`${BASE}/library`, { headers: { Cookie: sessionCookie(B) } })).text();
  check(!libB.includes(codeA1), "/library NEVER renders A's code to B");
  check(!/PLUS10[A-Z0-9]{8}/.test(libB), "/library renders no register code to B at all");
  const libAnon = await (await fetch(`${BASE}/library`)).text();
  check(!libAnon.includes(codeA1), "/library renders no code to a signed-out visitor");
});

await section("clean redemption: grant + burn + rotate", async () => {
  redemptionPayload = await hook({
    email: A.email, userId: A.id, slug: "fi1-guide", total: 5310, redemptionCode: codeA1,
  });
  check(redemptionPayload.status === 200 && redemptionPayload.json?.granted === true,
    "A's PLUS-priced fi1-guide order granted", JSON.stringify(redemptionPayload.json));
  const db = devdb();
  check(
    (db.entitlements[A.id] ?? []).some((e) => e.productSlug === "fi1-guide"),
    "A owns fi1-guide after the redemption",
  );
  const snap = await regState();
  const burned = snap.snapshot.codes.find((c) => c.code === codeA1);
  check(burned?.state === "redeemed" && burned?.redeemedOrderId === redemptionPayload.identifier,
    "the redeemed code burned WITH the order link");
  const live = liveCodesOf(snap, A.id);
  check(live.length === 1 && live[0].code !== codeA1, "rotation issued A a DIFFERENT live code (exactly one live)");
  codeA2 = live[0]?.code ?? null;
  check(
    snap.snapshot.events.some((e) => e.event === "redeemed") &&
      snap.snapshot.events.some((e) => e.event === "bound"),
    "register events carry the redemption + the rotation bind",
  );
});

await section("redelivery idempotence", async () => {
  const before = await regState();
  const raw = JSON.stringify(redemptionPayload.payload);
  const sig = crypto.createHmac("sha256", HOOK_SECRET).update(raw).digest("hex");
  const res = await fetch(`${BASE}/api/webhooks/lemonsqueezy`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-signature": sig },
    body: raw,
  });
  check(res.status === 200, "redelivered payload answered 200");
  const after = await regState();
  check(after.snapshot.codes.length === before.snapshot.codes.length, "no new code rows on redelivery");
  check(after.snapshot.events.length === before.snapshot.events.length, "no new register events on redelivery");
  check(liveCodesOf(after, A.id).length === 1 && liveCodesOf(after, A.id)[0].code === codeA2,
    "no second rotation — A still holds exactly the rotated code");
  const orders = devdb().orders.filter((o) => o.id === redemptionPayload.identifier);
  check(orders.length === 1, "the order row was not duplicated");
});

await section("mismatch bound-to-another: hold, zero grants, holder re-issued", async () => {
  const r = await hook({
    email: B.email, userId: B.id, slug: "fi1-guide", total: 5310, redemptionCode: codeA2,
  });
  mismatchPayload = r.payload;
  mismatchOrderId = r.identifier;
  check(r.status === 200 && r.json?.held === true && r.json?.reason === "discount_binding",
    "B's order answered held / discount_binding", JSON.stringify(r.json));
  const db = devdb();
  const held = db.orders.find((o) => o.id === r.identifier);
  check(held?.status === "held_discount_binding" && held?.userId === B.id,
    "the order sits held_discount_binding on B's account");
  check(held?.discount?.boundEmail === A.email, "the hold's ops detail names the binding of record");
  check(!(db.entitlements[B.id] ?? []).some((e) => e.productSlug === "fi1-guide"),
    "ZERO grants to B from the mismatched redemption");
  const snap = await regState();
  const burned = snap.snapshot.codes.find((c) => c.code === codeA2);
  check(burned?.state === "redeemed", "A's stolen code is burned");
  const live = liveCodesOf(snap, A.id);
  check(live.length === 1 && live[0].code !== codeA2 && live[0].code !== codeA1,
    "the legitimate holder was auto-re-issued a fresh code");
  codeA2 = live[0]?.code ?? codeA2;
  check(
    snap.snapshot.events.some((e) => e.event === "held_binding"),
    "a held_binding event is on the register (both emails in ops detail only)",
  );
});

await section("pooled-code redemption: auto-mismatch", async () => {
  const snap0 = await regState();
  const pooled = pooledOf(snap0)[0];
  check(Boolean(pooled), "a pooled code exists to steal");
  const r = await hook({
    email: B.email, userId: B.id, slug: "fi1-guide", total: 5310, redemptionCode: pooled.code,
  });
  pooledHeldOrderId = r.identifier;
  check(r.json?.held === true && r.json?.reason === "discount_binding",
    "redeeming a never-issued pooled code holds the same way", JSON.stringify(r.json));
  const snap = await regState();
  check(snap.snapshot.codes.find((c) => c.code === pooled.code)?.state === "redeemed",
    "the pooled code burned");
  check(!(devdb().entitlements[B.id] ?? []).some((e) => e.productSlug === "fi1-guide"),
    "still zero grants to B");
});

await section("unknown code: fence path decides, register untouched", async () => {
  const before = await regState();
  const r = await hook({
    email: A.email, userId: A.id, slug: "fi1-system", total: 8910, redemptionCode: "PLUS10ZZZZ9999",
  });
  check(r.status === 200 && r.json?.granted === true,
    "member A's order at the PLUS price granted on the fence path", JSON.stringify(r.json));
  const order = devdb().orders.find((o) => o.id === r.identifier);
  check(order?.discount?.state === "unknown_code" && order?.discount?.code === "PLUS10ZZZZ9999",
    "the unknown string is recorded in the order's reconciliation detail");
  const after = await regState();
  check(after.snapshot.codes.length === before.snapshot.codes.length, "register gained NO code rows");
  check(after.snapshot.events.length === before.snapshot.events.length, "register gained NO events");
});

await section("mint routine against the fixture LS API", async () => {
  const before = await regState();
  const pooledBefore = pooledOf(before).length;
  const minted = await ops({ action: "mint", count: 5, mintedBy: "discount-harness" });
  check(minted.json?.ok === true && minted.json?.created === 4 && minted.json?.failed === 1,
    "mint of 5: 4 created, 1 failed (the fixture's forced 422)", JSON.stringify(minted.json));
  const snap = await regState();
  check(pooledOf(snap).length === pooledBefore + 4, "pool grew by exactly the 4 successes");
  const batch = snap.snapshot.batches.find((b) => b.id === minted.json.batchId);
  check(batch?.mintedCount === 4, "the batch row carries the ACTUAL minted count (4, not 5)");
  const fresh = snap.snapshot.codes.filter((c) => c.batchId === minted.json.batchId);
  check(fresh.length === 4 && fresh.every((c) => /^\d+$/.test(String(c.lsDiscountId))),
    "minted rows carry fixture-API discount ids (not dev-fixture ids)");
  check(fresh.every((c) => /^PLUS10[A-Z0-9]{8}$/.test(c.code)), "minted codes are PLUS10 + 8 CSPRNG alphanumerics");
});

/* ============ AUDIT CURES (Oct 26, 2026) ============ */

await section("cure N-6: the reveal read wears Cache-Control: no-store", async () => {
  const inRes = await plusCodeRaw(A);
  check(inRes.status === 200 && /no-store/.test(inRes.cacheControl),
    "signed-in /api/plus-code answer carries no-store", inRes.cacheControl);
  const outRes = await plusCodeRaw(null);
  check(outRes.status === 401 && /no-store/.test(outRes.cacheControl),
    "signed-out 401 answer carries no-store too", outRes.cacheControl);
});

await section("cure N-1: a redelivered mismatch answers as the hold it is", async () => {
  const before = await regState();
  const heldEventsBefore = (obsdb().webhookEvents ?? []).filter(
    (e) => e.outcome === "held" && e.reason === "discount_binding",
  ).length;
  const failedBefore = (obsdb().webhookEvents ?? []).filter(
    (e) => e.outcome === "failed" && e.reason === "grant_failed",
  ).length;
  const r = await postHook(mismatchPayload);
  check(r.status === 200 && r.json?.held === true && r.json?.reason === "discount_binding" && r.json?.duplicate === true,
    "redelivered mismatch answered 200 held / discount_binding (NOT 500 grant_failed)", JSON.stringify(r.json));
  const after = await regState();
  check(after.snapshot.events.length === before.snapshot.events.length, "no new register events on the mismatch redelivery");
  const heldEventsAfter = (obsdb().webhookEvents ?? []).filter(
    (e) => e.outcome === "held" && e.reason === "discount_binding",
  ).length;
  const failedAfter = (obsdb().webhookEvents ?? []).filter(
    (e) => e.outcome === "failed" && e.reason === "grant_failed",
  ).length;
  check(heldEventsAfter === heldEventsBefore + 1, "the redelivery rowed HELD in webhook_events");
  check(failedAfter === failedBefore, "no grant_failed row for the held order");
});

await section("cure S-2: concurrent duplicate mismatch deliveries burn ONCE", async () => {
  const H = { email: "harness-h@test.thepreventiondesk.com" };
  H.id = await register(H.email);
  const G = { email: "harness-g@test.thepreventiondesk.com" };
  G.id = await register(G.email);
  const th = await hook({ email: H.email, userId: H.id, slug: "plus-1yr", total: 9900 });
  check(th.json?.granted === true, "holder H's PLUS term granted");
  const pcH = await plusCodeFor(H);
  check(typeof pcH.code === "string", "H holds a live code", String(pcH.code));
  const built = buildHookPayload({ email: G.email, userId: G.id, slug: "fi2-guide", total: 5310 });
  fixture.redemptions.set(built.numericId, { discount_code: pcH.code, discount_id: 555001 });
  const [r1, r2] = await Promise.all([postHook(built.payload), postHook(built.payload)]);
  check(r1.status === 200 && r2.status === 200, "both concurrent deliveries answered 200", `${r1.status}/${r2.status}`);
  const snap = await regState();
  const heldEvents = snap.snapshot.events.filter((e) => e.event === "held_binding" && e.orderId === built.identifier);
  check(heldEvents.length === 1, "exactly ONE held_binding event for the raced order", String(heldEvents.length));
  const heldOrders = devdb().orders.filter((o) => o.id === built.identifier);
  check(heldOrders.length === 1 && heldOrders[0].status === "held_discount_binding",
    "exactly ONE held order row from the race");
  check(liveCodesOf(snap, H.id).length === 1, "holder H rotated exactly once (one live code)");
  check(!(devdb().entitlements[G.id] ?? []).some((e) => e.productSlug === "fi2-guide"),
    "ZERO grants to the racing buyer G");
});

await section("cure S-2: a stale-snapshot expiry cannot overwrite a landed burn", async () => {
  const M2 = { email: "harness-m2@test.thepreventiondesk.com" };
  M2.id = await register(M2.email);
  await hook({ email: M2.email, userId: M2.id, slug: "plus-1yr", total: 9900 });
  const snap0 = await regState();
  const stale = snap0.snapshot.codes.find((c) => c.boundUserId === M2.id && c.state === "issued");
  check(Boolean(stale), "M2 holds an issued code (the snapshot the race will reuse)");
  const r = await hook({
    email: M2.email, userId: M2.id, slug: "fi1-guide", total: 5310, redemptionCode: stale.code,
  });
  check(r.json?.granted === true, "M2's clean redemption landed (the burn wins the race)");
  const staleCopy = JSON.parse(JSON.stringify(stale));
  const res = await ops({ action: "expire-stale", snapshot: staleCopy });
  check(res.json?.ok === true && res.json?.applied === false,
    "the stale-snapshot expiry was REFUSED by the state guard", JSON.stringify(res.json));
  check(res.json?.state === "redeemed" && res.json?.redeemedOrderId === r.identifier,
    "the fresh row still reads redeemed WITH its order link (never nulled)");
  const snap = await regState();
  const row = snap.snapshot.codes.find((c) => c.id === stale.id);
  check(row?.state === "redeemed" && row?.redeemedOrderId === r.identifier,
    "register truth: the code stayed redeemed against the order");
  check(!snap.snapshot.events.some((e) => e.codeId === stale.id && e.event === "expired"),
    "no expired event was appended over the burn");
});

await section("cure S-3: shape drift degrades LOUDLY, never as 'none'", async () => {
  fixture.shape = "drift";
  try {
    const opsBefore = (obsdb().opsErrors ?? []).filter((e) => e.operation === "redemption-read-drift").length;
    const r = await hook({
      email: A.email, userId: A.id, slug: "emt-guide", total: 5310, redemptionCode: codeA2,
    });
    check(r.status === 200 && r.json?.granted === true,
      "under drift the amount/fence path still decides (order granted)", JSON.stringify(r.json));
    const opsAfter = (obsdb().opsErrors ?? []).filter((e) => e.operation === "redemption-read-drift").length;
    check(opsAfter === opsBefore + 1, "the drift left a LOUD ops record under its own operation");
    const order = devdb().orders.find((o) => o.id === r.identifier);
    check(order?.status === "paid", "the drifted order was NOT held (no register act on an untrusted read)");
    const snap = await regState();
    check(snap.snapshot.codes.find((c) => c.code === codeA2)?.state === "issued",
      "A's code was NOT burned on a drifted read (it stays issued)");
  } finally {
    fixture.shape = "ok";
  }
});

await section("cure S-3: read-none at a PLUS price records the contradiction", async () => {
  const opsBefore = (obsdb().opsErrors ?? []).filter(
    (e) => e.operation === "redemption-read-contradiction",
  ).length;
  // No fixture redemption is set for this order: the read validates
  // and honestly finds none, while the total is the PLUS price.
  const r = await hook({ email: A.email, userId: A.id, slug: "ff1-guide", total: 5310 });
  check(r.status === 200 && r.json?.granted === true, "the fence path granted the order", JSON.stringify(r.json));
  const all = (obsdb().opsErrors ?? []).filter((e) => e.operation === "redemption-read-contradiction");
  check(all.length === opsBefore + 1, "exactly one new contradiction record", `${opsBefore} -> ${all.length}`);
  check(all.some((e) => String(e.detail ?? "").includes(r.identifier)),
    "the contradiction record names this order");
});

await section("cure S-4: hold closure by grant-by-hand — paper trail + row moves", async () => {
  const r = await ops({ action: "close-hold", orderId: mismatchOrderId, closeAction: "grant", mintedBy: "cure-harness" });
  check(r.json?.ok === true && r.json?.closed === true, "the grant closure act closed the hold", JSON.stringify(r.json));
  const db = devdb();
  check((db.entitlements[B.id] ?? []).some((e) => e.productSlug === "fi1-guide" && e.orderId === mismatchOrderId),
    "B now owns fi1-guide through the closure grant (order-linked)");
  const order = db.orders.find((o) => o.id === mismatchOrderId);
  check(order?.status === "paid" && order?.discount?.state === "reconciled_grant",
    "the order row moved OFF held_discount_binding to its granted state");
  const snap = await regState();
  const grants = snap.snapshot.events.filter((e) => e.event === "reconciled_grant" && e.orderId === mismatchOrderId);
  check(grants.length === 1, "exactly ONE reconciled_grant event on the register");
  const again = await ops({ action: "close-hold", orderId: mismatchOrderId, closeAction: "grant", mintedBy: "cure-harness" });
  check(again.json?.closed === true && again.json?.already === true,
    "re-closing answers already-closed (idempotent)", JSON.stringify(again.json));
  const snap2 = await regState();
  check(snap2.snapshot.events.filter((e) => e.event === "reconciled_grant" && e.orderId === mismatchOrderId).length === 1,
    "the re-close appended NO second event");
  check((devdb().entitlements[B.id] ?? []).filter((e) => e.orderId === mismatchOrderId).length === 1,
    "the re-close granted NO second entitlement");
});

await section("cure S-4: hold closure by refund act — paper trail + row moves", async () => {
  const r = await ops({ action: "close-hold", orderId: pooledHeldOrderId, closeAction: "refund", mintedBy: "cure-harness" });
  check(r.json?.ok === true && r.json?.closed === true, "the refund closure act closed the pooled-code hold", JSON.stringify(r.json));
  const order = devdb().orders.find((o) => o.id === pooledHeldOrderId);
  check(order?.status === "refunded" && order?.discount?.state === "reconciled_refund",
    "the order row moved to refunded with the closure recorded");
  const snap = await regState();
  check(snap.snapshot.events.some((e) => e.event === "reconciled_refund" && e.orderId === pooledHeldOrderId),
    "a reconciled_refund event is on the register");
});

await section("cure S-4: an LS refund webhook closes a hold with the same event", async () => {
  const pcA = await plusCodeFor(A);
  check(typeof pcA.code === "string", "A holds a live code to be stolen for this leg");
  const r = await hook({
    email: B.email, userId: B.id, slug: "cfi-guide", total: 5310, redemptionCode: pcA.code,
  });
  check(r.json?.held === true, "the fresh mismatch held", JSON.stringify(r.json));
  const rr = await refundHook({ identifier: r.identifier, email: B.email, userId: B.id, slug: "cfi-guide" });
  check(rr.status === 200, "the refund delivery answered 200", JSON.stringify(rr.json));
  const order = devdb().orders.find((o) => o.id === r.identifier);
  check(order?.status === "refunded", "the held order row flipped to refunded by the revoke path");
  const snap = await regState();
  const evs = snap.snapshot.events.filter((e) => e.event === "reconciled_refund" && e.orderId === r.identifier);
  check(evs.length === 1, "the webhook appended exactly ONE reconciled_refund for the closure");
  const rr2 = await refundHook({ identifier: r.identifier, email: B.email, userId: B.id, slug: "cfi-guide" });
  check(rr2.status === 200, "a duplicate refund delivery answered 200");
  const snap2 = await regState();
  check(snap2.snapshot.events.filter((e) => e.event === "reconciled_refund" && e.orderId === r.identifier).length === 1,
    "the duplicate refund appended NO second closure event");
  check(!(devdb().entitlements[B.id] ?? []).some((e) => e.productSlug === "cfi-guide"),
    "B never gained cfi-guide through hold or refund");
});

await section("cure S-4: void — single code + the §5.2 batch leak response", async () => {
  const seeded = await ops({ action: "seed", count: 3, mintedBy: "cure-harness" });
  check(seeded.json?.ok === true && seeded.json?.seeded === 3, "a fresh batch of 3 pooled fixtures seeded");
  const batchId = seeded.json.batchId;
  const r = await ops({ action: "void-batch", batchId, mintedBy: "cure-harness" });
  check(r.json?.ok === true && r.json?.voided === 3, "batch void killed all 3 pooled codes", JSON.stringify(r.json));
  const snap = await regState();
  const batchCodes = snap.snapshot.codes.filter((c) => c.batchId === batchId);
  check(batchCodes.length === 3 && batchCodes.every((c) => c.state === "void"),
    "every batch code reads void in the register");
  check(snap.snapshot.events.filter((e) => e.event === "voided" && batchCodes.some((c) => c.id === e.codeId)).length === 3,
    "each void carries its voided event");
  const again = await ops({ action: "void-batch", batchId, mintedBy: "cure-harness" });
  check(again.json?.voided === 0, "re-voiding the dead batch voids nothing twice");
  const pooled = pooledOf(snap)[0];
  check(Boolean(pooled), "a pooled code remains for the single-void leg");
  const one = await ops({ action: "void-code", code: pooled.code, mintedBy: "cure-harness" });
  check(one.json?.ok === true && one.json?.already === false, "single-code void applied", JSON.stringify(one.json));
  const snap2 = await regState();
  check(snap2.snapshot.codes.find((c) => c.code === pooled.code)?.state === "void",
    "the single voided code reads void");
});

await section("cure S-3: the §3.5 aggregate burn-down on the ops surface", async () => {
  await ops({ action: "seed", count: 4, mintedBy: "cure-harness" });
  const M = { email: "harness-m@test.thepreventiondesk.com" };
  M.id = await register(M.email);
  await hook({ email: M.email, userId: M.id, slug: "plus-1yr", total: 9900 });
  const pcM = await plusCodeFor(M);
  check(typeof pcM.code === "string", "M holds a live code");
  const snapM = await regState();
  const mRow = snapM.snapshot.codes.find((c) => c.code === pcM.code);
  const r = await hook({
    email: M.email, userId: M.id, slug: "fi1-guide", total: 5310,
    redemptionCode: pcM.code, redemptionDiscountId: mRow.lsDiscountId,
  });
  check(r.json?.granted === true, "M's redemption (LS discount id aligned to the register row) granted");
  const health = (await regState()).health;
  check(health?.burnDown && typeof health.burnDown.registerRedeemed === "number",
    "registerHealth carries the burn-down", JSON.stringify(health?.burnDown ?? null));
  check(health.burnDown.lsRedemptions === 1,
    "LS counts exactly the one redemption whose discount id matches a register row", JSON.stringify(health.burnDown));
  check(!health.burnDown.divergent.includes(pcM.code),
    "M's consistently-burned code is NOT flagged divergent");
  check(health.burnDown.divergent.includes(codeA1),
    "A's first burn IS flagged: the register burned it, LS counts no redemption under its discount id (the S-3 divergence, surfaced)");
  // Now the other direction: LS counts a redemption against a code
  // the register still shows LIVE (M's rotated code).
  const snapM2 = await regState();
  const mLive = liveCodesOf(snapM2, M.id)[0];
  check(Boolean(mLive), "M rotated to a fresh live code");
  fixture.redemptions.set("999999001", { discount_code: mLive.code, discount_id: mLive.lsDiscountId });
  const health2 = (await regState()).health;
  check(health2.burnDown.divergent.includes(mLive.code),
    "a live code LS counts as redeemed is flagged divergent too");
});

await section("cure S-1: account deletion with issued + redeemed + held codes", async () => {
  await ops({ action: "seed", count: 3, mintedBy: "cure-harness" });
  const E = { email: "harness-e@test.thepreventiondesk.com" };
  E.id = await register(E.email);
  const F = { email: "harness-f@test.thepreventiondesk.com" };
  F.id = await register(F.email);
  await hook({ email: E.email, userId: E.id, slug: "plus-1yr", total: 9900 });
  const codeE1 = (await plusCodeFor(E)).code;
  check(typeof codeE1 === "string", "E issued a code at term grant");
  const clean = await hook({
    email: E.email, userId: E.id, slug: "fi1-guide", total: 5310, redemptionCode: codeE1,
  });
  check(clean.json?.granted === true, "E's clean redemption landed (codeE1 → redeemed)");
  const codeE2 = (await plusCodeFor(E)).code;
  check(typeof codeE2 === "string" && codeE2 !== codeE1, "E rotated to a second code");
  const steal = await hook({
    email: F.email, userId: F.id, slug: "fi2-guide", total: 5310, redemptionCode: codeE2,
  });
  check(steal.json?.held === true, "F's misuse of E's code held (codeE2 → redeemed via hold)");
  const codeE3 = (await plusCodeFor(E)).code;
  check(typeof codeE3 === "string" && codeE3 !== codeE2, "E was re-issued a third, LIVE code");
  const heldEvent = (await regState()).snapshot.events.find(
    (e) => e.event === "held_binding" && e.orderId === steal.identifier,
  );
  check(heldEvent?.detail?.bound_email === E.email && heldEvent?.detail?.buyer_email === F.email,
    "pre-deletion: the held_binding detail carries both emails (the pair deletion must anonymize)");

  const del = await deleteAccount(E);
  check(del.status === 200 && del.json?.ok === true, "E's deletion COMPLETED (no FK block)", JSON.stringify(del.json));
  check(del.json?.discountCodesAnonymized === 3, "all 3 of E's bound rows were anonymized", JSON.stringify(del.json));
  check(del.json?.discountCodesVoided === 1, "E's one live code was voided at deletion");
  const snap = await regState();
  const eCodes = snap.snapshot.codes.filter((c) => [codeE1, codeE2, codeE3].includes(c.code));
  check(eCodes.length === 3, "all 3 code ROWS survive as ledger entries (none deleted)");
  check(eCodes.every((c) => c.boundUserId === null && c.boundEmail === null),
    "every surviving row is detached + email-scrubbed");
  check(eCodes.find((c) => c.code === codeE1)?.state === "redeemed", "the clean-burned code stays redeemed");
  check(eCodes.find((c) => c.code === codeE2)?.state === "redeemed" &&
    eCodes.find((c) => c.code === codeE2)?.redeemedOrderId === steal.identifier,
    "the held-burned code stays redeemed WITH its order link");
  check(eCodes.find((c) => c.code === codeE3)?.state === "void", "the live code reads void");
  check(snap.snapshot.events.some((e) => e.event === "voided" && e.actor === "system:account-deletion"),
    "the deletion void carries its event");
  const eEvents = snap.snapshot.events.filter((e) => eCodes.some((c) => c.id === e.codeId));
  check(eEvents.length >= 4, "the events ledger SURVIVED deletion (bound/redeemed/held/voided rows present)", String(eEvents.length));
  check(!JSON.stringify(eEvents.map((e) => e.detail)).includes(E.email),
    "no event detail on E's codes carries E's email anymore");
  const heldAfter = snap.snapshot.events.find((e) => e.event === "held_binding" && e.orderId === steal.identifier);
  check(heldAfter?.detail?.bound_email === null && heldAfter?.detail?.buyer_email === F.email,
    "the held pair is anonymized on E's side only — F's email (not deleting) is untouched");
  check(!devdb().users.some((u) => u.email === E.email), "E's user rows are gone");
  const pcE = await plusCodeRaw(E);
  // The dev seam trusts the cookie's shape (its known dev-face
  // shape); what deletion must guarantee is that NO code is served
  // or drawn for the gone account — 401 (no session) or an empty
  // 200 both prove it; a code in the answer would fail.
  check((pcE.status === 401 || (pcE.status === 200 && pcE.json?.code === null)) && pcE.json?.code !== codeE3,
    "E's reveal read serves NO code after deletion", JSON.stringify(pcE.json));
});

await section("checkout URLs (browser drive)", async () => {
  // Refresh A's live code first: the cure sections above burned
  // and rotated A's code twice more after codeA2 was captured
  // (the S-4 webhook-refund leg stole it last) — the anchor must
  // ride A's CURRENT issued code, which is what the register's
  // reveal read is the authority for.
  codeA2 = (await plusCodeFor(A)).code ?? codeA2;
  // Drain the pool, then grant D a term — D becomes the PLUS member
  // WITHOUT an issued code (the L1-05 fallback population).
  const D = { email: "harness-d@test.thepreventiondesk.com" };
  D.id = await register(D.email);
  let guard = 0;
  for (;;) {
    const snap = await regState();
    if (pooledOf(snap).length === 0 || guard++ > 40) break;
    const drainer = { email: `harness-drain-${guard}@test.thepreventiondesk.com` };
    drainer.id = await register(drainer.email);
    await ops({ action: "force-issue", userId: drainer.id, email: drainer.email });
  }
  const rd = await hook({ email: D.email, userId: D.id, slug: "plus-1yr", total: 9900 });
  check(rd.json?.granted === true, "D's PLUS term granted on the drained pool");
  const pcD = await plusCodeFor(D);
  check(pcD.code === null, "D holds PLUS but NO issued code");

  const requireFromTools = createRequire(path.join(process.env.HOME ?? "/home/hatch", "workspace/tools/rendering/package.json"));
  const puppeteer = requireFromTools("puppeteer-core");
  const browser = await puppeteer.launch({
    executablePath: "/opt/hatch/assets/artifacts/headless-shell/chrome-headless-shell",
    args: ["--no-sandbox", "--disable-dev-shm-usage", `--user-data-dir=${path.join(WEBAPP, ".harness-discount-codes-chrome")}`],
  });
  try {
    const drive = async (user) => {
      const page = await browser.newPage();
      await page.setBypassServiceWorker(true);
      await page.evaluateOnNewDocument((u) => {
        try { localStorage.setItem("pd_session_user", JSON.stringify(u)); } catch { /* first load */ }
      }, { id: user.id, email: user.email });
      await page.setCookie({
        name: "pd_session",
        value: Buffer.from(JSON.stringify({ id: user.id, email: user.email }), "utf8").toString("base64url"),
        url: BASE,
      });
      await page.goto(`${BASE}/products`, { waitUntil: "networkidle2", timeout: 60000 });
      await sleep(2500);
      const anchors = await page.$$eval("a[href*='lemonsqueezy.com/checkout/buy']", (els) =>
        els.map((a) => ({ href: a.getAttribute("href") ?? "", text: a.textContent ?? "" })),
      );
      await page.close();
      // fi2-guide: in PLUS scope, owned by NONE of A/B/D (A bought
      // fi1-guide + fi1-system above), so all three render a buy
      // anchor for it.
      return anchors.find((a) => a.href.includes(UUIDS["fi2-guide"])) ?? null;
    };
    // The serialized href URL-encodes the parameter brackets
    // (checkout%5Bdiscount_code%5D=…), so match the code string and
    // the parameter NAME, never the literal "discount_code=".
    const anchorA = await drive(A);
    check(Boolean(anchorA), "member A's fi2-guide buy anchor rendered");
    check(anchorA ? anchorA.href.includes(codeA2) : false,
      "A's checkout URL rides A's ISSUED code", anchorA?.href ?? "(none)");
    check(anchorA ? !anchorA.href.includes("discount_code%5D=PLUS10&") && !anchorA.href.endsWith("=PLUS10") : false,
      "the shared env code PLUS10 does NOT ride a member checkout");
    check(/53\.10/.test(anchorA?.text ?? ""), "A sees the PLUS price ($53.10)", anchorA?.text ?? "");
    const anchorD = await drive(D);
    check(Boolean(anchorD), "codeless PLUS member D's buy anchor rendered");
    check(anchorD ? !anchorD.href.includes("discount_code") : false,
      "D's checkout URL carries NO code (no issued code → no code rides)", anchorD?.href ?? "(none)");
    check(/\$59/.test(anchorD?.text ?? ""), "D sees the SHELF price ($59) — shown = charged (L1-05)", anchorD?.text ?? "");
    const anchorB = await drive(B);
    check(Boolean(anchorB), "non-member B's buy anchor rendered");
    check(anchorB ? !anchorB.href.includes("discount_code") : false,
      "non-member B's checkout URL carries NO code", anchorB?.href ?? "(none)");
  } finally {
    await browser.close();
  }
});

/* ---------------- teardown + verdict ---------------- */
try { if (server) process.kill(-server.pid, "SIGKILL"); } catch { /* already down */ }
fixtureServer.close();
console.log(`\nDISCOUNT-CODES HARNESS: ${passed} passed / ${failed} failed`);
if (failures.length) console.log(`failures:\n - ${failures.join("\n - ")}`);
process.exit(failed > 0 ? 1 : 0);
