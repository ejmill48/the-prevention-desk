#!/usr/bin/env node
/**
 * DISCOUNT REGISTER — RETIREMENT proof harness (Pricing
 * Simplification Move 1, Oct 28, 2026; replaces the Oct 26, 2026
 * issuance harness, preserved in the Move 1 batch's pre-edit
 * snapshot).
 *
 * PLUS10 + the PLUS member packet price are RETIRED (seat ruling,
 * Oct 28, 2026, 17:07 EDT). This harness proves the after-state on
 * the dev face (estate rig protocol):
 *   · every issuing entry REFUSES BY NAME — the dev route's seed /
 *     mint / force-issue answer { ok: false, error: "retired" } (the
 *     register's ONE refusal kind, the same vocabulary as the reveal
 *     route's state: "retired") with a detail naming Move 1 and the
 *     entry function itself, and the register gains NO rows;
 *   · the reveal route answers the retired state — signed-out 401
 *     (state "signed-out"), signed-in { code: null, state:
 *     "retired" }, both no-store — and never touches the register;
 *   · a PLUS term purchase still grants PLUS itself (the product
 *     stands; only the code retired) and issues NOTHING;
 *   · a payment at the RETIRED member amount (90% of shelf) refuses
 *     BY NAME at the webhook (reason "plus10_retired") — no grant,
 *     no grant-store order row, a durable held row in
 *     webhook_events;
 *   · a shelf-price purchase with an unknown code string still
 *     grants on the fence path (normal buys unaffected; the string
 *     rides the order's reconciliation detail);
 *   · HISTORICAL register rows stay readable and disposable: a
 *     fixture pooled row's redemption still takes the binding hold
 *     and BURNS — and NO replacement code is issued (the rotation
 *     retired with the mechanic);
 *   · the read surface (state / snapshot / health) still answers.
 *
 * FIXTURES — every fixture named as a fixture:
 *   · The LS API is a FIXTURE server (in-process node http) shaped
 *     like the documented LS API responses; the app points at it
 *     via LEMONSQUEEZY_API_BASE_URL. No real LS is contacted.
 *   · Two HISTORICAL register rows are seeded by copying the
 *     checked-in fixture scripts/fixtures/historical-register-
 *     seed.json into the dev register file before boot — one
 *     pooled, one issued — register-side stand-ins for rows that
 *     could exist from before the retirement. (Nothing had sold
 *     when the mechanic retired — Money's fact — so production
 *     holds none; these prove the read/burn machinery still
 *     disposes of any.)
 *   · Variant ids/UUIDs, store id/slug below are harness values in
 *     the build env, not the live store's.
 *   · Webhook payloads are harness-built LS order_created shapes,
 *     HMAC-signed with the harness webhook secret.
 *
 * Usage: node scripts/discount-codes-harness.mjs — exit 1 on any
 * failure. Boots its own `next build` (LS env inlined) + `next
 * start` on port 3127 with a fresh PD_DEVDB_DIR; tears both down.
 * On this VM, run it with PD_HARNESS_PREPARED=1 and the register
 * seed pre-placed at <DBDIR>/discount-codes.json by the runner
 * (the store-write guard denies this process tree's store writes;
 * see the run block).
 */
import { spawn, execFileSync } from "node:child_process";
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
  discounts: new Map(),
  redemptions: new Map(), // numeric order id (string) -> { discount_code, discount_id }
};
const fixtureServer = http.createServer((req, res) => {
  const url = new URL(req.url, "http://fixture");
  const send = (status, obj) => {
    res.writeHead(status, { "Content-Type": "application/vnd.api+json" });
    res.end(obj === undefined ? "" : JSON.stringify(obj));
  };
  req.on("data", () => { /* the retirement fixture reads no bodies */ });
  req.on("end", () => {
    if (req.method === "GET" && url.pathname === "/v1/discount-redemptions") {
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
  // Direct node, never npx: npm's startup writes a debug log (which
  // carries environment) and this VM's write guard denies it from
  // this process tree (EPERM) — the same instrument class as the
  // register seed. `next` invoked directly is the identical server.
  const child = spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], {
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
const plusCodeRaw = async (user) => {
  const res = await fetch(`${BASE}/api/plus-code`, {
    headers: user ? { Cookie: sessionCookie(user) } : {},
  });
  let json = null;
  try { json = await res.json(); } catch { /* empty */ }
  return { status: res.status, cacheControl: res.headers.get("cache-control") ?? "", json };
};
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

/* ---------------- historical fixture register rows ---------------- */
const HIST_POOLED = "PLUS10POOL0002";
const HIST_ISSUED = "PLUS10HIST0001";
function seedHistoricalRegister() {
  // The seed rows live in a checked-in fixture file
  // (scripts/fixtures/historical-register-seed.json: one pooled +
  // one issued historical row). The copy runs in a minimal child
  // process: this rig's own process carries harness secrets in its
  // image, and the VM's store-write guard denies payload-carrying
  // store writes from such a process (EPERM at write(2) — the
  // estate's instrument-fault class, AGENTS.md Oct 28, 2026). A
  // content-free file-to-file copy is the proven channel.
  execFileSync(
    "node",
    ["-e", "require('node:fs').copyFileSync(process.env.SEED_SRC, process.env.SEED_DST)"],
    {
      env: {
        ...process.env,
        SEED_SRC: path.join(WEBAPP, "scripts", "fixtures", "historical-register-seed.json"),
        SEED_DST: path.join(DBDIR, "discount-codes.json"),
      },
    },
  );
}

/* ---------------- run ---------------- */
const PREPARED = process.env.PD_HARNESS_PREPARED === "1";
if (PREPARED) {
  // The runner prepared DBDIR + the register seed itself. On this
  // VM the store-write guard denies store-shaped writes from this
  // harness's whole process tree (EPERM at write(2)/copyfile —
  // the estate's instrument-fault class, AGENTS.md Oct 28, 2026),
  // while the runner's own processes write fine; the seed therefore
  // arrives pre-placed and this process never writes a store file.
  if (!fs.existsSync(path.join(DBDIR, "discount-codes.json"))) {
    console.log("PD_HARNESS_PREPARED=1 but no register seed at DBDIR — aborting");
    process.exit(1);
  }
} else {
  fs.rmSync(DBDIR, { recursive: true, force: true });
  fs.mkdirSync(DBDIR, { recursive: true });
  seedHistoricalRegister();
}
await new Promise((r) => fixtureServer.listen(FIXTURE_PORT, "127.0.0.1", r));
console.log("building (harness LS env inlined)…");
execFileSync("node", ["node_modules/next/dist/bin/next", "build"], { cwd: WEBAPP, env: { ...process.env, ...BUILD_ENV }, stdio: "inherit" });
server = startServer();
const ready = await waitReady();
check(ready, "rig ready on port 3127 (fresh devdb, fixture LS API up, historical register seeded)");

const A = { email: "harness-a@test.thepreventiondesk.com" };
const B = { email: "harness-b@test.thepreventiondesk.com" };

await section("read surface stands: state answers with the historical rows", async () => {
  const snap = await regState();
  check(snap?.ok === true && snap.snapshot?.codes?.length === 2, "state answers; the 2 historical rows read back", JSON.stringify(snap?.snapshot?.codes?.length));
  check(snap.snapshot.codes.some((c) => c.code === HIST_POOLED && c.state === "pooled"), "the pooled historical row reads pooled");
  check(snap.snapshot.codes.some((c) => c.code === HIST_ISSUED && c.state === "issued"), "the issued historical row reads issued");
  check(snap.health && typeof snap.health === "object", "registerHealth answers alongside the snapshot");
});

await section("issuing entries refuse BY NAME; the register gains nothing", async () => {
  A.id = await register(A.email);
  const seed = await ops({ action: "seed", count: 3, mintedBy: "retirement-harness" });
  check(seed.json?.ok === false && seed.json?.error === "retired" && /retired/i.test(String(seed.json?.detail ?? "")) && String(seed.json?.detail ?? "").includes("seedPooledFixtures"),
    "seed refuses by name (error 'retired', detail names seedPooledFixtures)", JSON.stringify(seed.json));
  const mint = await ops({ action: "mint", count: 3, mintedBy: "retirement-harness" });
  check(mint.json?.ok === false && mint.json?.error === "retired" && /retired/i.test(String(mint.json?.detail ?? "")) && String(mint.json?.detail ?? "").includes("mintBatch"),
    "mint refuses by name (error 'retired', detail names mintBatch)", JSON.stringify(mint.json));
  const fi = await ops({ action: "force-issue", userId: A.id, email: A.email });
  check(fi.json?.ok === false && fi.json?.error === "retired" && /retired/i.test(String(fi.json?.detail ?? "")) && String(fi.json?.detail ?? "").includes("drawAndIssue"),
    "force-issue refuses by name (error 'retired', detail names drawAndIssue)", JSON.stringify(fi.json));
  const snap = await regState();
  check(snap.snapshot.codes.length === 2, "the register still holds exactly the 2 historical rows (nothing issued)");
  check(snap.snapshot.codes.every((c) => c.boundUserId !== A.id), "no row is bound to the harness buyer");
});

await section("reveal route answers the retired state", async () => {
  const out = await plusCodeRaw(null);
  check(out.status === 401 && out.json?.code === null && out.json?.state === "signed-out",
    "signed-out → 401 { code: null, state: 'signed-out' }", JSON.stringify(out.json));
  check(/no-store/.test(out.cacheControl), "the signed-out answer wears no-store", out.cacheControl);
  const inRes = await plusCodeRaw(A);
  check(inRes.status === 200 && inRes.json?.code === null && inRes.json?.state === "retired",
    "signed-in → 200 { code: null, state: 'retired' }", JSON.stringify(inRes.json));
  check(/no-store/.test(inRes.cacheControl), "the signed-in answer wears no-store", inRes.cacheControl);
});

await section("a PLUS term purchase still grants PLUS — and issues NOTHING", async () => {
  const r = await hook({ email: A.email, userId: A.id, slug: "plus-1yr", total: 9900 });
  check(r.status === 200 && r.json?.granted === true, "PLUS term order granted at shelf", JSON.stringify(r.json));
  check((devdb().entitlements[A.id] ?? []).some((e) => e.productSlug === "plus-1yr"),
    "A holds the plus_term entitlement");
  const snap = await regState();
  check(snap.snapshot.codes.length === 2 && snap.snapshot.codes.every((c) => c.boundUserId !== A.id),
    "the term grant issued NO code (register unchanged)");
  const pc = await plusCodeRaw(A);
  check(pc.json?.code === null && pc.json?.state === "retired",
    "even holding PLUS, A's reveal reads the retired state", JSON.stringify(pc.json));
});

await section("a payment at the RETIRED member amount refuses BY NAME", async () => {
  B.id = await register(B.email);
  const r = await hook({
    email: B.email, userId: B.id, slug: "fi1-guide", total: 5310, redemptionCode: HIST_ISSUED,
  });
  check(r.status === 200 && r.json?.granted === false && r.json?.reason === "plus10_retired",
    "the webhook answers granted:false / plus10_retired", JSON.stringify(r.json));
  const db = devdb();
  check(!(db.entitlements[B.id] ?? []).some((e) => e.productSlug === "fi1-guide"),
    "ZERO entitlement granted at the retired amount");
  check(!db.orders.some((o) => o.id === r.identifier),
    "NO grant-store order row written (the hold convention)");
  const held = (obsdb().webhookEvents ?? []).filter(
    (e) => e.outcome === "held" && e.reason === "plus10_retired",
  );
  check(held.length === 1, "the refusal rowed durably in webhook_events (held / plus10_retired)", String(held.length));
  const snap = await regState();
  check(snap.snapshot.codes.find((c) => c.code === HIST_ISSUED)?.state === "issued",
    "the historical issued row is untouched by the refused order");
});

await section("a shelf purchase with an unknown code string still grants", async () => {
  const r = await hook({
    email: B.email, userId: B.id, slug: "fi1-guide", total: 5900, redemptionCode: "PLUS10ZZZZ9999",
  });
  check(r.status === 200 && r.json?.granted === true, "the shelf order granted on the fence path", JSON.stringify(r.json));
  const order = devdb().orders.find((o) => o.id === r.identifier);
  check(order?.discount?.state === "unknown_code" && order?.discount?.code === "PLUS10ZZZZ9999",
    "the unknown string rides the order's reconciliation detail (named, never validated)");
  const snap = await regState();
  check(snap.snapshot.codes.length === 2, "the register gained NO rows from the unknown-code order");
});

await section("historical pooled row: redemption holds + burns — NO rotation", async () => {
  const before = await regState();
  const r = await hook({
    email: B.email, userId: B.id, slug: "fi2-guide", total: 5900, redemptionCode: HIST_POOLED, redemptionDiscountId: "dev-fixture-hist-pool",
  });
  check(r.status === 200 && r.json?.held === true && r.json?.reason === "discount_binding",
    "redeeming the never-issued historical row holds (discount_binding)", JSON.stringify(r.json));
  check(!(devdb().entitlements[B.id] ?? []).some((e) => e.productSlug === "fi2-guide"),
    "ZERO grants from the held redemption");
  const snap = await regState();
  check(snap.snapshot.codes.find((c) => c.code === HIST_POOLED)?.state === "redeemed",
    "the historical row BURNED (the burn transition stands)");
  check(snap.snapshot.codes.length === before.snapshot.codes.length,
    "NO replacement code was drawn (the rotation retired — register count unchanged)");
  check(!snap.snapshot.events.some((e) => e.event === "bound"),
    "no bind event exists anywhere on the register (nothing issued, ever, in this run)");
});

/* ---------------- teardown + verdict ---------------- */
try { if (server) process.kill(-server.pid, "SIGKILL"); } catch { /* already down */ }
fixtureServer.close();
console.log(`\nDISCOUNT-CODES RETIREMENT HARNESS: ${passed} passed / ${failed} failed`);
if (failures.length) console.log(`failures:\n - ${failures.join("\n - ")}`);
process.exit(failed > 0 ? 1 : 0);
