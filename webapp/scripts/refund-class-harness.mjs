#!/usr/bin/env node
/**
 * Refund-class harness — the F-5 record end-to-end on the dev face
 * (D-5 Leg Census item F-5 · Money's sharpening, Oct 27, 2026: the
 * class record is written BY the refund act itself, not reconciled
 * after).
 *
 * Boots the estate rig in dev mode (GATE_ENABLED=0 · PD_DEV_ROUTES=1
 * · PD_DEV_GRANT_SECRET set · isolated PD_DEVDB_DIR · NO Supabase
 * env, so every store is its dev face) against a hand-seeded devdb,
 * and proves:
 *
 *  A. THE INSEPARABLE CAPTURE (webhook door). A signed
 *     order_refunded webhook for a seeded paid order — with NO
 *     classification call made by anyone — flips the order to
 *     refunded AND the classification log gains exactly one event
 *     for the order: class unclassified, actor "webhook", act_ref
 *     naming the event. A REDELIVERY of the same webhook appends
 *     nothing (capture is ensure-semantics, not per-delivery).
 *  B. THE HUMAN CLASSIFICATION SUPERSEDES. Eric's determination
 *     (POST /api/dev/refund-class {action:"classify"}) lands as a
 *     second event; the effective class becomes the human one.
 *     A classification recorded BEFORE the webhook (the act
 *     outruns its webhook) is never overwritten by the capture:
 *     the later webhook appends nothing and the human class stands.
 *  C. A DISPUTE IS NOT A REFUND. A signed order_disputed webhook
 *     marks the order disputed and writes NO classification event.
 *  D. THE HUMAN IN-ESTATE ACT (hold closure). A seeded
 *     held_discount_binding order closed with closeAction "refund"
 *     + refundClass "d4_removal" through the dev discount-codes
 *     route flips to refunded AND its classification event is
 *     written inside that same act (class d4_removal, actor the
 *     operator, act_ref "hold-closure").
 *  E. APPEND-ONLY SURFACE. The dev refund-class route refuses
 *     every mutation-shaped action (delete/update/remove → 400);
 *     bad class / bad actor writes are refused and append nothing;
 *     the fence refuses keyless and wrong-key calls (404); and the
 *     log's earlier events are byte-identical after every later
 *     write — appends only, never edits.
 *
 * Prereq: `npm run build` has run in this tree. Exit 1 on failure.
 */
import { spawn } from "node:child_process";
import { createHmac } from "node:crypto";
import fs from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PD_REFUND_CLASS_PORT ?? 5400 + (process.pid % 90));
const BASE = `http://127.0.0.1:${PORT}`;
const GRANT_KEY = "f5-harness-key";
const WEBHOOK_SECRET = "f5-harness-webhook-secret";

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

const devdbDir = mkdtempSync(path.join(tmpdir(), "pd-refund-class-"));
const NOW = "2026-10-27T00:00:00.000Z";

/* Seed the devdb: three buyers' orders + one held order.
 * parseDb shape-coerces the rest. */
const seed = {
  users: [
    { id: "u-wh", email: "wh@example.com", passwordHash: "x", createdAt: NOW },
    { id: "u-pre", email: "pre@example.com", passwordHash: "x", createdAt: NOW },
    { id: "u-disp", email: "disp@example.com", passwordHash: "x", createdAt: NOW },
  ],
  profiles: {},
  entitlements: {
    "u-wh": [
      { id: "e-wh", userId: "u-wh", productSlug: "all-access", source: "purchase", orderId: "LS-WH-1", startsAt: NOW, expiresAt: null },
    ],
    "u-pre": [
      { id: "e-pre", userId: "u-pre", productSlug: "fi1-guide", source: "purchase", orderId: "LS-PRE-1", startsAt: NOW, expiresAt: null },
    ],
    "u-disp": [
      { id: "e-disp", userId: "u-disp", productSlug: "fi1-guide", source: "purchase", orderId: "LS-DISP-1", startsAt: NOW, expiresAt: null },
    ],
  },
  orders: [
    { id: "LS-WH-1", userId: "u-wh", productSlug: "all-access", amountCents: 49900, status: "paid", createdAt: NOW },
    { id: "LS-PRE-1", userId: "u-pre", productSlug: "fi1-guide", amountCents: 5900, status: "paid", createdAt: NOW },
    { id: "LS-DISP-1", userId: "u-disp", productSlug: "fi1-guide", amountCents: 5900, status: "paid", createdAt: NOW },
    { id: "LS-HOLD-1", userId: "u-wh", productSlug: "fi1-guide", amountCents: 5900, status: "held_discount_binding", createdAt: NOW },
  ],
};
fs.writeFileSync(path.join(devdbDir, ".devdb.json"), JSON.stringify(seed, null, 1));
/* The discount register's dev face: the held order's binding event,
 * so closeDiscountBindingHold sees a genuine hold to close. */
fs.writeFileSync(
  path.join(devdbDir, "discount-codes.json"),
  JSON.stringify({
    batches: [],
    codes: [
      {
        id: "code-seed", batchId: "batch-seed", scope: "plus10",
        code: "PLUS10SEEDHOLD", lsDiscountId: "dev-fixture-seed",
        state: "redeemed", boundUserId: "u-wh", boundEmail: "wh@example.com",
        context: "plus_term:plus-1yr", issuedAt: NOW, redeemedAt: NOW,
        redeemedOrderId: "LS-HOLD-1", createdAt: NOW, updatedAt: NOW,
      },
    ],
    events: [
      {
        id: "dce_seed_hold",
        codeId: "code-seed",
        event: "held_binding",
        actor: "webhook",
        orderId: "LS-HOLD-1",
        detail: { orderId: "LS-HOLD-1" },
        createdAt: NOW,
      },
    ],
  }, null, 1),
);

const env = { ...process.env };
for (const k of Object.keys(env)) {
  if (k.startsWith("NEXT_PUBLIC_SUPABASE") || k.startsWith("SUPABASE")) delete env[k];
}
Object.assign(env, {
  GATE_ENABLED: "0",
  PD_DEV_ROUTES: "1",
  PD_DEV_GRANT_SECRET: GRANT_KEY,
  PD_DEVDB_DIR: devdbDir,
  LEMONSQUEEZY_WEBHOOK_SECRET: WEBHOOK_SECRET,
  NODE_ENV: "production",
});

console.log(`== Refund class harness: booting rig on :${PORT} (devdb ${devdbDir}) ==`);
const server = spawn(
  process.execPath,
  [path.join(WEBAPP, "node_modules", "next", "dist", "bin", "next"), "start", "-p", String(PORT)],
  { cwd: WEBAPP, env, stdio: ["ignore", "pipe", "pipe"] },
);
let serverLog = "";
server.stdout.on("data", (d) => (serverLog += d));
server.stderr.on("data", (d) => (serverLog += d));

async function waitReady() {
  for (let i = 0; i < 90; i++) {
    try {
      const r = await fetch(`${BASE}/`, { redirect: "manual" });
      if (r.status > 0) return true;
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}

async function postJson(url, body, headers = {}) {
  const r = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
  let json = null;
  try { json = await r.json(); } catch { /* non-json */ }
  return { status: r.status, json };
}

const keyHeaders = { "x-pd-dev-grant-key": GRANT_KEY };
const classFile = () => path.join(devdbDir, "refund-classifications.json");
const readClassLog = () => {
  try {
    return JSON.parse(fs.readFileSync(classFile(), "utf8")).events ?? [];
  } catch {
    return [];
  }
};
const readDevdb = () => JSON.parse(fs.readFileSync(path.join(devdbDir, ".devdb.json"), "utf8"));
const orderStatus = (id) => (readDevdb().orders.find((o) => o.id === id) ?? {}).status;

function signedWebhook(eventName, orderId, email) {
  const body = JSON.stringify({
    meta: { event_name: eventName, webhook_id: `wh-${orderId}-${eventName}` },
    data: {
      id: 987650,
      attributes: {
        identifier: orderId,
        user_email: email,
        first_order_item: { variant_id: 424242 },
      },
    },
  });
  const signature = createHmac("sha256", WEBHOOK_SECRET).update(body).digest("hex");
  return fetch(`${BASE}/api/webhooks/lemonsqueezy`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-signature": signature },
    body,
  });
}

try {
  check(await waitReady(), "rig boots and answers");

  /* ---- B (first half): classify BEFORE the webhook ------------- */
  console.log("== Human classification lands first (LS-PRE-1) ==");
  {
    const r = await postJson(`${BASE}/api/dev/refund-class`, {
      action: "classify", orderId: "LS-PRE-1", class: "d4_removal",
      actor: "ops:eric", actRef: "ls:refund-pre · ledger 2026-10-27",
    }, keyHeaders);
    check(r.status === 200 && r.json?.ok === true, "classify (pre-webhook) accepted");
    const log = readClassLog();
    check(log.length === 1 && log[0].orderId === "LS-PRE-1" && log[0].refundClass === "d4_removal" && log[0].actor === "ops:eric",
      "exactly one event: LS-PRE-1 = d4_removal by ops:eric");
  }

  /* ---- A: the inseparable webhook capture ---------------------- */
  console.log("== order_refunded fires the capture inside the act (LS-WH-1) ==");
  {
    const r = await signedWebhook("order_refunded", "LS-WH-1", "wh@example.com");
    check(r.status === 200, "signed order_refunded accepted", `status ${r.status}`);
    check(orderStatus("LS-WH-1") === "refunded", "order flipped to refunded by the act");
    const mine = readClassLog().filter((e) => e.orderId === "LS-WH-1");
    check(mine.length === 1, "capture wrote exactly one event — no classify call was made", `got ${mine.length}`);
    check(mine[0]?.refundClass === "unclassified" && mine[0]?.actor === "webhook" && mine[0]?.actRef === "order_refunded",
      "capture event: unclassified · actor webhook · act_ref names the event");
    const snapshotAfterFirst = JSON.stringify(readClassLog());
    const r2 = await signedWebhook("order_refunded", "LS-WH-1", "wh@example.com");
    check(r2.status === 200, "redelivery accepted (idempotent revoke)");
    check(JSON.stringify(readClassLog()) === snapshotAfterFirst, "redelivery appends NOTHING — capture is ensure-semantics");
  }

  /* ---- B (second half): classify AFTER capture supersedes ------ */
  console.log("== Human classification supersedes the capture (LS-WH-1) ==");
  {
    const before = JSON.stringify(readClassLog().slice(0, 2));
    const r = await postJson(`${BASE}/api/dev/refund-class`, {
      action: "classify", orderId: "LS-WH-1", class: "ordinary",
      actor: "ops:eric", actRef: "ls:refund-wh · ledger 2026-10-27",
    }, keyHeaders);
    check(r.status === 200 && r.json?.ok === true, "classify (post-capture) accepted");
    const log = readClassLog();
    check(log.filter((e) => e.orderId === "LS-WH-1").length === 2, "LS-WH-1 now carries 2 events (capture + classification)");
    check(JSON.stringify(log.slice(0, 2)) === before, "earlier events BYTE-IDENTICAL after the later write (append-only)");
    const st = await postJson(`${BASE}/api/dev/refund-class`, { action: "state" }, keyHeaders);
    const eff = (st.json?.effective ?? []).find((e) => e.orderId === "LS-WH-1");
    check(eff?.refundClass === "ordinary" && eff?.eventCount === 2, "effective class for LS-WH-1 = ordinary (the human determination)");
  }

  /* ---- A/B boundary: the pre-classified order's webhook -------- */
  console.log("== The pre-classified order's webhook overwrites nothing (LS-PRE-1) ==");
  {
    const r = await signedWebhook("order_refunded", "LS-PRE-1", "pre@example.com");
    check(r.status === 200, "signed order_refunded accepted");
    check(orderStatus("LS-PRE-1") === "refunded", "order flipped to refunded");
    const mine = readClassLog().filter((e) => e.orderId === "LS-PRE-1");
    check(mine.length === 1 && mine[0].refundClass === "d4_removal",
      "capture appended NOTHING over a standing human classification — d4_removal stands");
  }

  /* ---- C: dispute is not a refund ------------------------------- */
  console.log("== order_disputed writes no classification (LS-DISP-1) ==");
  {
    const before = readClassLog().length;
    const r = await signedWebhook("order_disputed", "LS-DISP-1", "disp@example.com");
    check(r.status === 200, "signed order_disputed accepted");
    check(orderStatus("LS-DISP-1") === "disputed", "order marked disputed");
    check(readClassLog().length === before, "NO classification event for a dispute");
  }

  /* ---- D: the hold-closure refund act captures inside itself --- */
  console.log("== Hold closure (refund) captures inside the act (LS-HOLD-1) ==");
  {
    const r = await postJson(`${BASE}/api/dev/discount-codes`, {
      action: "close-hold", orderId: "LS-HOLD-1", closeAction: "refund",
      mintedBy: "eric", refundClass: "d4_removal",
    }, keyHeaders);
    check(r.status === 200 && r.json?.closed === true, "hold closure (refund) closed", JSON.stringify(r.json));
    check(orderStatus("LS-HOLD-1") === "refunded", "held order flipped to refunded by the closure");
    const mine = readClassLog().filter((e) => e.orderId === "LS-HOLD-1");
    check(mine.length === 1 && mine[0].refundClass === "d4_removal" && mine[0].actor === "ops:eric" && mine[0].actRef === "hold-closure",
      "closure's own capture: d4_removal · actor ops:eric · act_ref hold-closure — written BY the act");
  }

  /* ---- E: append-only surface ---------------------------------- */
  console.log("== Append-only surface ==");
  {
    const before = fs.readFileSync(classFile(), "utf8");
    for (const action of ["delete", "update", "remove"]) {
      const r = await postJson(`${BASE}/api/dev/refund-class`, { action, orderId: "LS-WH-1" }, keyHeaders);
      check(r.status === 400 && r.json?.ok === false, `mutation action "${action}" refused 400`);
    }
    const badClass = await postJson(`${BASE}/api/dev/refund-class`, {
      action: "classify", orderId: "LS-WH-1", class: "bogus", actor: "ops:eric",
    }, keyHeaders);
    check(badClass.status === 400 && badClass.json?.reason === "bad_class", "bad class refused (bad_class), nothing appended");
    const badActor = await postJson(`${BASE}/api/dev/refund-class`, {
      action: "classify", orderId: "LS-WH-1", class: "ordinary", actor: "eric",
    }, keyHeaders);
    check(badActor.status === 400 && badActor.json?.reason === "bad_actor", "actor without ops: provenance refused (bad_actor)");
    const noKey = await postJson(`${BASE}/api/dev/refund-class`, { action: "state" });
    check(noKey.status === 404, "keyless call refused by the fence (404)");
    const wrongKey = await postJson(`${BASE}/api/dev/refund-class`, { action: "state" }, { "x-pd-dev-grant-key": "nope" });
    check(wrongKey.status === 404, "wrong-key call refused by the fence (404)");
    check(fs.readFileSync(classFile(), "utf8") === before, "log byte-identical after every refused mutation");
  }
} finally {
  server.kill("SIGTERM");
  await new Promise((r) => setTimeout(r, 800));
  try { server.kill("SIGKILL"); } catch { /* already gone */ }
}

console.log(`\n== Refund class harness: ${passed} passed / ${failed} failed ==`);
if (failed > 0) {
  console.log(`FAILURES: ${failures.join(" · ")}`);
  console.log(`--- server log tail ---\n${serverLog.slice(-3000)}`);
  process.exit(1);
}
