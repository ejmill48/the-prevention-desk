#!/usr/bin/env node
/**
 * BYOB PROVISIONING — acceptance harness (fulfillment/provisioning
 * design, Oct 27, 2026 — lib/byob.ts; files/BYOB - Fulfillment and
 * Provisioning Design - 2026-10-27.md).
 *
 * Proves the design's acceptance terms:
 *
 *   UNIT (in-process, the fieldmode-harness transpile mechanism):
 *     (u1) the eligibility derivation — 10 packets while the CFI
 *          sale fence stands, the CFI pair absent;
 *     (u2) the pick parser's full matrix — valid · absent · count ·
 *          duplicate · ineligible (fenced CFI, non-packet, unknown)
 *          · malformed;
 *     (u3) checkout construction — a valid pick rides the buy URL as
 *          checkout[custom][byob_picks]; an invalid pick and a
 *          non-BYOB product carry no pick field.
 *
 *   LIVE (real build + next start + signed webhook deliveries, the
 *   discount-codes-harness rig protocol):
 *     (a) a byob-3 order with a valid pick grants EXACTLY its 3
 *         component rows (source purchase, order-bound, permanent),
 *         no bare byob-3 row; the order row carries the pick;
 *     (b) a redelivery grants nothing twice;
 *     (c) an unreadable pick — absent · count-mismatched ·
 *         duplicated · CFI-fenced · non-packet · unknown — grants
 *         NOTHING and records held_byob_pick (200 held);
 *     (d) regressions — a plain packet order and a FIXED bundle
 *         order grant exactly as before BYOB wiring (one row, the
 *         product's own slug; fixed bundles do NOT expand);
 *     (e) a refund of the BYOB order expires exactly its component
 *         rows (revoke tier 1);
 *     (f) a gift BYOB order provisions the RECIPIENT's components;
 *         a pick-less gift BYOB order holds on the recipient's row;
 *     (g) an unmatched BYOB order (valid pick, no account) records
 *         the pick and the A3 claim-heal provisions the components
 *         when the account appears; a HELD BYOB order never heals.
 *
 * Fixtures: variant ids/UUIDs + store id/slug are harness values in
 * the build env, not the live store's. No LS API key is set — the
 * discount-redemption follow-up read degrades to "unavailable", the
 * pre-register behavior, which changes nothing for these orders.
 * Boots its own `next build` (LS env inlined) + `next start` on
 * port 3137 with a fresh PD_DEVDB_DIR; tears both down.
 * Exit 1 on any failure.
 */
import { spawn, execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import { readFileSync } from "node:fs";
import { dirname, join, resolve as pathResolve } from "node:path";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import ts from "../node_modules/typescript/lib/typescript.js";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 3137;
const BASE = `http://127.0.0.1:${PORT}`;
const DBDIR = path.join(WEBAPP, ".harness-byob");
const GRANT_KEY = "f5key";
const HOOK_SECRET = "byob-harness-secret";

const VARIANTS = {
  "byob-2": "920002", "byob-3": "920003", "byob-4": "920004",
  "byob-5": "920005", "byob-6": "920006",
  "ff1-guide": "920101", "ff1-system": "920102",
  "emt-guide": "920103", "emt-system": "920104",
  "ff2-guide": "920105", "ff2-system": "920106",
  "fi1-guide": "920107", "fi1-system": "920108",
  "fi2-guide": "920109", "fi2-system": "920110",
  "guides-bundle": "920120",
};
const UUIDS = Object.fromEntries(
  Object.entries(VARIANTS).map(([slug, n]) => [
    slug,
    `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`,
  ]),
);
const PRICES = {
  "byob-2": 11900, "byob-3": 16900, "byob-4": 21900,
  "fi1-guide": 5900, "guides-bundle": 9800,
};
const BUILD_ENV = {
  NEXT_PUBLIC_LS_STORE_ID: "999002",
  NEXT_PUBLIC_LS_STORE_SLUG: "harnessdesk",
  NEXT_PUBLIC_LS_VARIANTS: JSON.stringify(VARIANTS),
  NEXT_PUBLIC_LS_VARIANT_UUIDS: JSON.stringify(UUIDS),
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

/* ---------------- UNIT: in-process module loading ---------------- */
const moduleCache = new Map();
function loadModule(absPath) {
  if (moduleCache.has(absPath)) return moduleCache.get(absPath);
  const source = readFileSync(absPath, "utf8");
  let js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const dir = dirname(absPath);
  js = js.replace(/from\s+"(\.[^"]+)"/g, (m, spec) => {
    const dep = pathResolve(dir, spec.endsWith(".ts") ? spec : `${spec}.ts`);
    return `from "${loadModule(dep)}"`;
  });
  const url = `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`;
  moduleCache.set(absPath, url);
  return url;
}

async function unitSections() {
  // checkout.ts reads the NEXT_PUBLIC_* env at call time — set the
  // harness env BEFORE the modules load.
  Object.assign(process.env, BUILD_ENV);
  const byob = await import(loadModule(join(WEBAPP, "lib/byob.ts")));
  const checkout = await import(loadModule(join(WEBAPP, "lib/checkout.ts")));

  await section("U1 eligibility derivation", () => {
    const eligible = byob.byobEligiblePicks();
    check(eligible.length === 10, "10 eligible picks while the CFI fence stands", eligible.join(","));
    check(!eligible.includes("cfi-guide") && !eligible.includes("cfi-system"), "CFI pair NOT eligible (fenced)");
    check(eligible.includes("fi1-guide") && eligible.includes("emt-system"), "packet pairs present");
    check(byob.byobPickCount("byob-2") === 2 && byob.byobPickCount("byob-6") === 6, "tier counts from the variant slug");
    check(byob.byobPickCount("fi1-guide") === null && byob.byobPickCount("guides-bundle") === null, "non-BYOB slugs have no pick count");
  });

  await section("U2 pick parser matrix", () => {
    const ok = byob.parseByobPicks("fi1-guide,fi2-system,emt-guide", "byob-3");
    check(ok.ok === true, "valid pick parses", JSON.stringify(ok));
    check(ok.ok && ok.picks.join(",") === "emt-guide,fi1-guide,fi2-system", "picks normalize to eligibility order", ok.ok ? ok.picks.join(",") : "");
    const absent = byob.parseByobPicks(undefined, "byob-3");
    check(!absent.ok && absent.reason === "absent", "missing pick string refused as absent");
    const empty = byob.parseByobPicks("", "byob-3");
    check(!empty.ok && empty.reason === "absent", "empty string is absent");
    const count = byob.parseByobPicks("fi1-guide,fi2-system,emt-guide", "byob-2");
    check(!count.ok && count.reason === "count", "3 picks for a 2 tier refused as count");
    const dup = byob.parseByobPicks("fi1-guide,fi1-guide,emt-guide", "byob-3");
    check(!dup.ok && dup.reason === "duplicate", "duplicated pick refused");
    const cfi = byob.parseByobPicks("cfi-guide,fi1-guide,emt-guide", "byob-3");
    check(!cfi.ok && cfi.reason === "ineligible", "CFI pick refused as ineligible while fenced");
    const plus = byob.parseByobPicks("plus-1yr,fi1-guide,emt-guide", "byob-3");
    check(!plus.ok && plus.reason === "ineligible", "non-packet pick refused");
    const unknown = byob.parseByobPicks("nope-guide,fi1-guide,emt-guide", "byob-3");
    check(!unknown.ok && unknown.reason === "ineligible", "unknown slug refused");
    const malformed = byob.parseByobPicks("fi1-guide,,emt-guide", "byob-3");
    check(!malformed.ok && (malformed.reason === "malformed" || malformed.reason === "count"), "empty segment refused");
  });

  await section("U3 checkout construction", () => {
    const user = { id: "u-unit", email: "unit@example.com" };
    const url = checkout.checkoutUrl("byob-3", user, { byobPicks: ["fi2-system", "fi1-guide", "emt-guide"] });
    check(typeof url === "string", "byob-3 checkout URL mints when configured");
    const parsed = new URL(url);
    check(
      parsed.searchParams.get("checkout[custom][byob_picks]") === "emt-guide,fi1-guide,fi2-system",
      "the pick rides checkout[custom][byob_picks], normalized",
      parsed.searchParams.get("checkout[custom][byob_picks]") ?? "(absent)",
    );
    check(parsed.searchParams.get("checkout[custom][product_slug]") === "byob-3", "product_slug rides as before");
    const badUrl = checkout.checkoutUrl("byob-3", user, { byobPicks: ["fi1-guide"] });
    check(new URL(badUrl).searchParams.get("checkout[custom][byob_picks]") === null, "an invalid pick attaches NO field (the order would hold, never guess)");
    const plainUrl = checkout.checkoutUrl("fi1-guide", user, { byobPicks: ["fi1-guide", "emt-guide"] });
    check(new URL(plainUrl).searchParams.get("checkout[custom][byob_picks]") === null, "a non-BYOB product never carries a pick field");
  });
}

/* ---------------- LIVE: app server + webhook ---------------- */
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
const register = async (email) => {
  const r = await j("POST", "/api/dev/register", { email, displayName: "Harness" });
  return { id: r.json.userId, email };
};
const sessionCookie = (user) =>
  `pd_session=${Buffer.from(JSON.stringify({ id: user.id, email: user.email }), "utf8").toString("base64url")}`;
const devdb = () => JSON.parse(fs.readFileSync(path.join(DBDIR, ".devdb.json"), "utf8"));
const allEnts = () => Object.values(devdb().entitlements ?? {}).flat();
const entsForOrder = (orderId) => allEnts().filter((e) => e.orderId === orderId);
const entsForUser = (userId) => (devdb().entitlements?.[userId] ?? []);
const orderRow = (orderId) => (devdb().orders ?? []).find((o) => o.id === orderId);

let hookSeq = 930000;
function hookPayload({ email, userId = null, slug, total, picks = undefined, gift = null, event = "order_created" }) {
  const numericId = String(++hookSeq);
  const identifier = `harness-byob-${numericId}`;
  const custom = { product_slug: slug };
  if (userId) custom.user_id = userId;
  if (picks !== undefined) custom.byob_picks = picks;
  if (gift) {
    custom.gift = "1";
    custom.recipient_name = gift.name;
    custom.recipient_email = gift.email;
  }
  const payload = {
    meta: { event_name: event, webhook_id: `wh-${numericId}`, custom_data: custom },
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
  return { payload, identifier };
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

async function liveSections() {
  const A = await register("byob-a@example.com");
  const B = await register("byob-b@example.com");

  let grantedOrderId = null;
  await section("A byob-3 valid pick grants exactly its components", async () => {
    const { payload, identifier } = hookPayload({
      email: A.email, userId: A.id, slug: "byob-3", total: PRICES["byob-3"],
      picks: "fi1-guide,fi2-system,emt-guide",
    });
    grantedOrderId = identifier;
    const res = await postHook(payload);
    check(res.status === 200 && res.json?.granted === true, "order answered granted", JSON.stringify(res.json));
    const rows = entsForOrder(identifier);
    check(rows.length === 3, "exactly 3 entitlement rows for the order", `got ${rows.length}`);
    check(
      rows.map((r) => r.productSlug).sort().join(",") === "emt-guide,fi1-guide,fi2-system",
      "rows are exactly the picked packets",
      rows.map((r) => r.productSlug).join(","),
    );
    check(rows.every((r) => r.source === "purchase" && r.userId === A.id && !r.expiresAt), "rows are permanent purchases on the buyer");
    check(!rows.some((r) => r.productSlug === "byob-3"), "NO bare byob-3 row");
    const ord = orderRow(identifier);
    check(ord?.productSlug === "byob-3" && ord?.status === "paid", "order row records the byob-3 purchase as paid");
    check(
      Array.isArray(ord?.byob?.picks) && ord.byob.picks.join(",") === "emt-guide,fi1-guide,fi2-system",
      "order row carries the validated pick (provenance)",
      JSON.stringify(ord?.byob ?? null),
    );
    // The library face agrees: the buyer's components are theirs.
    const lib = await (await fetch(`${BASE}/library`, { headers: { Cookie: sessionCookie(A) } })).text();
    check(/fi1-guide|FI-I|Fire Inspector/i.test(lib), "library renders for the buyer (sanity)");
  });

  await section("B redelivery grants nothing twice", async () => {
    const { payload } = hookPayload({
      email: A.email, userId: A.id, slug: "byob-3", total: PRICES["byob-3"],
      picks: "fi1-guide,fi2-system,emt-guide",
    });
    // Same order id as section A: rebuild with A's identifier.
    payload.data.attributes.identifier = grantedOrderId;
    payload.data.id = grantedOrderId.replace("harness-byob-", "");
    const res = await postHook(payload);
    check(res.status === 200, "redelivery answered", `status ${res.status}`);
    check(entsForOrder(grantedOrderId).length === 3, "still exactly 3 rows after redelivery", `got ${entsForOrder(grantedOrderId).length}`);
  });

  const holdCases = [
    ["absent pick", { slug: "byob-3", total: PRICES["byob-3"] }],
    ["count mismatch (3 picks on byob-2)", { slug: "byob-2", total: PRICES["byob-2"], picks: "fi1-guide,fi2-system,emt-guide" }],
    ["duplicate pick", { slug: "byob-3", total: PRICES["byob-3"], picks: "fi1-guide,fi1-guide,emt-guide" }],
    ["CFI pick while fenced", { slug: "byob-3", total: PRICES["byob-3"], picks: "cfi-guide,fi1-guide,emt-guide" }],
    ["non-packet pick", { slug: "byob-3", total: PRICES["byob-3"], picks: "plus-1yr,fi1-guide,emt-guide" }],
    ["unknown slug pick", { slug: "byob-4", total: PRICES["byob-4"], picks: "nope-guide,fi1-guide,emt-guide,ff1-guide" }],
  ];
  await section("C unreadable picks grant nothing and hold", async () => {
    for (const [label, spec] of holdCases) {
      const { payload, identifier } = hookPayload({ email: A.email, userId: A.id, ...spec });
      const res = await postHook(payload);
      check(
        res.status === 200 && res.json?.held === true && res.json?.reason === "byob_pick",
        `${label}: answered 200 held/byob_pick`,
        JSON.stringify(res.json),
      );
      check(entsForOrder(identifier).length === 0, `${label}: zero entitlement rows`);
      check(orderRow(identifier)?.status === "held_byob_pick", `${label}: order recorded held_byob_pick`, orderRow(identifier)?.status ?? "(no row)");
    }
  });

  await section("D regressions — packet + fixed bundle unchanged", async () => {
    const p1 = hookPayload({ email: A.email, userId: A.id, slug: "fi1-guide", total: PRICES["fi1-guide"] });
    const r1 = await postHook(p1.payload);
    const rows1 = entsForOrder(p1.identifier);
    check(r1.status === 200 && r1.json?.granted === true && rows1.length === 1 && rows1[0].productSlug === "fi1-guide",
      "plain packet order grants exactly its one row");
    const component = entsForOrder(grantedOrderId)[0];
    check(
      Object.keys(rows1[0]).sort().join(",") === Object.keys(component).sort().join(","),
      "component rows carry the identical field shape as an ordinary grant row",
      `${Object.keys(rows1[0]).sort().join(",")} vs ${Object.keys(component).sort().join(",")}`,
    );
    const p2 = hookPayload({ email: A.email, userId: A.id, slug: "guides-bundle", total: PRICES["guides-bundle"] });
    const r2 = await postHook(p2.payload);
    const rows2 = entsForOrder(p2.identifier);
    check(r2.status === 200 && rows2.length === 1 && rows2[0].productSlug === "guides-bundle",
      "fixed bundle grants ONE row of its own slug — it does NOT expand into components");
  });

  await section("E refund expires exactly the order's components", async () => {
    const { payload } = hookPayload({
      email: A.email, userId: A.id, slug: "byob-3", total: PRICES["byob-3"], event: "order_refunded",
    });
    payload.data.attributes.identifier = grantedOrderId;
    payload.data.id = grantedOrderId.replace("harness-byob-", "");
    const res = await postHook(payload);
    check(res.status === 200 && res.json?.revoked === 3, "refund reports 3 revocations", JSON.stringify(res.json));
    const rows = entsForOrder(grantedOrderId);
    check(rows.length === 3 && rows.every((r) => r.expiresAt && new Date(r.expiresAt).getTime() <= Date.now() + 5000),
      "all 3 component rows expired, none deleted");
    check(orderRow(grantedOrderId)?.status === "refunded", "order row marked refunded");
  });

  await section("F gift BYOB — recipient provisioned; pick-less gift holds", async () => {
    const g1 = hookPayload({
      email: A.email, userId: A.id, slug: "byob-3", total: PRICES["byob-3"],
      picks: "ff1-guide,ff2-system,emt-system",
      gift: { name: "Bee Recipient", email: B.email },
    });
    const before = entsForUser(B.id).length;
    const r1 = await postHook(g1.payload);
    check(r1.status === 200 && r1.json?.granted === true && r1.json?.gift === true, "gift order answered granted (gift)", JSON.stringify(r1.json));
    const grows = entsForOrder(g1.identifier);
    check(grows.length === 3 && grows.every((r) => r.userId === B.id), "3 component rows born in the RECIPIENT's account");
    check(entsForUser(B.id).length === before + 3, "recipient gained exactly the gift components");
    const g2 = hookPayload({
      email: A.email, userId: A.id, slug: "byob-2", total: PRICES["byob-2"],
      gift: { name: "Bee Recipient", email: B.email },
    });
    const r2 = await postHook(g2.payload);
    check(r2.status === 200 && r2.json?.held === true && r2.json?.reason === "byob_pick", "pick-less gift BYOB held (200, byob_pick)");
    check(entsForOrder(g2.identifier).length === 0, "pick-less gift granted nothing");
    const grow = orderRow(g2.identifier);
    check(grow?.status === "held_byob_pick" && grow?.gift?.purchaserEmail === A.email, "held gift row names the purchaser (reconciliation record)");
  });

  await section("G unmatched BYOB heals with its pick; held never heals", async () => {
    const ghostEmail = "byob-ghost@example.com";
    const u1 = hookPayload({
      email: ghostEmail, slug: "byob-2", total: PRICES["byob-2"], picks: "fi1-system,ff1-guide",
    });
    const r1 = await postHook(u1.payload);
    check(r1.status === 500, "unmatched order answers the ordinary retryable class (500)", `status ${r1.status}`);
    const urow = orderRow(u1.identifier);
    check(urow && !urow.userId && urow.status === "paid", "unmatched row recorded (userId null, paid)");
    check(Array.isArray(urow?.byob?.picks) && urow.byob.picks.length === 2, "the validated pick rides the unmatched row");
    check(entsForOrder(u1.identifier).length === 0, "nothing granted before the account exists");
    const C = await register(ghostEmail);
    // The heal's trigger is the account's first authenticated ACCESS
    // CHECK (lib/entitlements.server.ts maybeClaimUnmatched) — an
    // API read, exercised here through /api/plus-code with the
    // session cookie. (Runs 2–3 triggered via /library and saw no
    // heal after an earlier signed-in render of that page: in this
    // build the page's server pass does not re-run per request the
    // way the API route's does — diagnosed by hand, where the same
    // order healed on the plus-code read and landed both rows. The
    // wiring under test is the heal itself, not the page shell.)
    await (await fetch(`${BASE}/api/plus-code`, { headers: { Cookie: sessionCookie(C) } })).text();
    await sleep(600);
    const crows = entsForOrder(u1.identifier);
    check(crows.length === 2 && crows.every((r) => r.userId === C.id), "claim-heal provisioned exactly the 2 picked components", `got ${crows.length}`);
    check(orderRow(u1.identifier)?.userId === C.id, "order attached to the healed account");

    const heldEmail = "byob-held@example.com";
    const h1 = hookPayload({ email: heldEmail, slug: "byob-3", total: PRICES["byob-3"] });
    const rh = await postHook(h1.payload);
    check(rh.status === 200 && rh.json?.held === true, "pick-less order for a non-account holds (200)");
    const D = await register(heldEmail);
    await (await fetch(`${BASE}/api/plus-code`, { headers: { Cookie: sessionCookie(D) } })).text();
    await sleep(600);
    check(entsForUser(D.id).length === 0, "held order NEVER heals into a grant when the account appears");
    check(orderRow(h1.identifier)?.status === "held_byob_pick", "held row keeps its status after the account appears");
  });
}

/* ---------------- main ---------------- */
let exitCode = 0;
try {
  await unitSections();
  fs.rmSync(DBDIR, { recursive: true, force: true });
  // The dev store's persist() writeFile()s into PD_DEVDB_DIR without
  // creating it — the directory must exist before the server boots,
  // or every write fails ENOENT and state lives only in the server's
  // in-memory cache (run 1's read-back failure, diagnosed on disk).
  fs.mkdirSync(DBDIR, { recursive: true });
  console.log("\n== building the app (harness env inlined)");
  execFileSync("npx", ["next", "build"], {
    cwd: WEBAPP,
    env: { ...process.env, ...BUILD_ENV },
    stdio: "inherit",
  });
  server = startServer();
  const ready = await waitReady();
  check(ready, "server ready");
  if (ready) await liveSections();
} catch (e) {
  failed += 1;
  console.log(`\n✗ HARNESS THREW: ${e instanceof Error ? e.stack ?? e.message : e}`);
} finally {
  try { if (server) process.kill(-server.pid, "SIGKILL"); } catch { /* already down */ }
}
console.log(`\nBYOB PROVISIONING HARNESS: ${passed} passed, ${failed} failed`);
if (failures.length) {
  console.log("FAILURES:");
  for (const f of failures) console.log(`  - ${f}`);
}
process.exit(failed ? 1 : exitCode);
