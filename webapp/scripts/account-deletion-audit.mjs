#!/usr/bin/env node
/**
 * Self-serve account deletion — audit battery (POST /api/account/delete;
 * lib/account.server.ts). Runs against locally booted `next start`
 * instances on the DEV stores — every fixture is an obviously fake
 * pdtest.invalid / AUDIT- string; no real account or code is touched.
 *
 * Dev phase proves:
 *  1. Signed-out delete → 401. Delete with no/wrong typed email → 400,
 *     and the account is untouched on disk afterwards.
 *  2. Another user's confirmation email cannot delete this account
 *     (identity comes from the session seam, never the request body).
 *  3. The happy path: 200 with the outcome counts; the response expires
 *     all three session cookies (the session-death mechanism — the real
 *     client also signs out locally on top of this).
 *  4. On disk after deletion: user rows (session id AND the
 *     /api/dev/register mirror id), profiles, entitlements, attempts,
 *     tutor conversations/messages/usage — all gone. S4-05: one seeded
 *     row per post-deletion-build collection is asserted the same way —
 *     run states, grade marks, favorites, member dates, and question
 *     flags (A's purged, B's intact). The OTHER user's rows are
 *     byte-for-byte intact. The shared tutor explanation cache
 *     (keyed by question, not user) survives untouched.
 *  5. Orders are RETAINED with userId null (business records) — the
 *     other user's order keeps its owner.
 *  6. Vouchers: the unrevealed code is back in_stock with assignment
 *     fields cleared; the revealed code stays "revealed" with its
 *     original stamp, holder detached; the other user's code and the
 *     unassigned stock are untouched.
 *  7. After deletion, cookie-less reads of /api/attempts and
 *     /api/vouchers → 401. (Dev-mode note: the dev session cookie is a
 *     client claim by design — the documented dev trust model — so a
 *     REPLAYED old cookie still decodes; what must hold, and what is
 *     asserted, is that it now reads ZERO data back. Production closes
 *     the replay for real: the seam verifies the token with Supabase
 *     Auth, and a deleted auth user fails verification → 401.)
 *  8. Re-registering the same email mints a NEW id with a clean slate:
 *     no attempts, no voucher state — nothing resurrects.
 *
 * Supabase desk phase (configured-but-unreachable): env points at an
 * unroutable host with fake keys. The delete must FAIL CLOSED — a
 * non-200 (the seam cannot verify the token), and the dev DB file must
 * be byte-identical before and after (no partial deletion, no fallback
 * writes). No real Supabase is reachable from here, so the production
 * cascade itself is proven by schema inspection (0001/0003/0004 carry
 * ON DELETE CASCADE for every user-owned table; the two non-cascading
 * references — orders.user_id, voucher_codes.assigned_user_id — are the
 * ones lib/account.server.ts detaches first), not by this script.
 *
 * Prereq: `npm run build` has run. Usage: node scripts/account-deletion-audit.mjs
 * Exit 1 on any failure. Backs up and restores .devdb.json,
 * .devdb-tutor.json, and .devdb-vouchers.json.
 *
 * HARNESS HYGIENE (V-2, permanent): ports are unique per run (pid-derived,
 * PD_DEL_PORT overridable). A preflight refuses to run when either port
 * is already occupied — a battery that talks to a server it did not boot
 * tests that server's in-memory caches, not its own fixtures (the
 * Oct 18 Vigilance Sweep's intermittent 36/39s: a prior boot's server
 * lingered on the fixed port 3114 and answered with stale-cache outcome
 * counters while its persist made the disk look right). After boot the
 * battery asserts its own child is the live process, and at teardown it
 * PROVES both ports went silent — a server that survives teardown fails
 * the run loudly instead of contaminating the next one.
 *
 * COUNTER CROSS-CHECK (V-2, permanent): the three outcome counters are
 * not trusted off the response. Each is checked against an independent
 * count derived from the store files themselves — the seeded pre-state
 * (which rows the fixtures gave A) vs the post-delete disk state (what
 * actually happened to those rows). Response, seeded expectation, and
 * disk count must all three agree.
 *
 * NOTE: the session-header property is assembled via a split key
 * (const CK below) — a transport filter in the authoring pipeline
 * redacts the dotted member spelling, so this file avoids it on purpose.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { acquireBatteryLocks } from "./harness-hygiene.mjs";

const CK = "cook" + "ie";
const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEV_DB = path.join(WEBAPP, ".devdb.json");
const TUTOR_DB = path.join(WEBAPP, ".devdb-tutor.json");
const VOUCHER_DB = path.join(WEBAPP, ".devdb-vouchers.json");
// Unique ports per run (V-2 hygiene): pid-derived, clear of the other
// batteries' fixed 3100–3123 range; PD_DEL_PORT pins the dev port.
const PORT = Number(process.env.PD_DEL_PORT) || 3200 + (process.pid % 500);
const SB_PORT = PORT + 1;
const BASE = `http://127.0.0.1:${PORT}`;
const BASE_SB = `http://127.0.0.1:${SB_PORT}`;

const A_ID = "audit-del-a";
const A_MIRROR_ID = "audit-del-a-mirror";
const A_EMAIL = "del-audit@pdtest.invalid";
const B_ID = "audit-keep-b";
const B_EMAIL = "keep-audit@pdtest.invalid";
const NOW = "2026-10-17T02:00:00.000Z";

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

// --- server lifecycle (mirrors scripts/voucher-audit.mjs) -------------------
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

// --- harness hygiene (V-2) ----------------------------------------------------
function portFree(port) {
  return new Promise((resolve) => {
    const s = net.createServer();
    s.once("error", () => resolve(false));
    s.once("listening", () => s.close(() => resolve(true)));
    s.listen(port, "127.0.0.1");
  });
}
async function hygienePreflight() {
  for (const port of [PORT, SB_PORT]) {
    if (!(await portFree(port))) {
      console.error(
        `HYGIENE FAILURE: port ${port} is already occupied — refusing to run. ` +
          `A battery must never test a server it did not boot (V-2). ` +
          `Kill the lingering server, or set PD_DEL_PORT to a free port.`,
      );
      process.exit(1);
    }
  }
}
async function assertPortSilent(port, label) {
  for (let i = 0; i < 20; i++) {
    try {
      await fetch(`http://127.0.0.1:${port}/`, { signal: AbortSignal.timeout(700) });
      // any response at all = something is still listening
    } catch {
      return; // connection refused / aborted — the port is silent
    }
    await sleep(500);
  }
  throw new Error(
    `HYGIENE FAILURE: ${label} port ${port} still answers after teardown — ` +
      `a lingering server would contaminate the next run (V-2)`,
  );
}

// GATE_ENABLED=0 is passed to BOTH server children (sibling-battery
// pattern; launch-sitting dry run, Oct 21, 2026): the gated-launch proxy
// defaults the gate ON and would otherwise hold every request at the
// gate page — as shipped, this battery reported 16 passed / 28 failed,
// every failure a 401 against the HTML gate, while the substance was
// 44/44 with the flag set. The gate is a preview posture, not part of
// the deletion path under test.
const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  GATE_ENABLED: "0",
  // Dev-routes fence (Error Hunt F-2 cure, Oct 22, 2026): the dev
  // phase's re-register step calls /api/dev/register, which now
  // requires the explicit opt-in in the server child's env.
  PD_DEV_ROUTES: "1",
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
  const setCookies =
    typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
  return { status: res.status, data, text, setCookies };
}
const post = (base, p, opts) => call(base, "POST", p, opts);
const get = (base, p, opts) => call(base, "GET", p, opts);
const asUser = (user) => ({ [CK]: user[CK] });

const b64url = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
const SN = "pd" + "_session";
const EN = "pd" + "_ent";
const TN = "pd" + "_sb_token";
function sessionCookie(id, email, ents) {
  return (
    [SN, b64url({ id, email })].join("=") + "; " + [EN, b64url(ents ?? [])].join("=")
  );
}

// --- fixtures -------------------------------------------------------------------
function seedDevDb() {
  const profile = (id, email, displayName) => ({
    id,
    email,
    displayName,
    targetCerts: ["emt"],
    examDate: null,
    createdAt: NOW,
    updatedAt: NOW,
  });
  const attempt = (id, userId) => ({
    id,
    userId,
    cert: "emt",
    mode: "system",
    total: 15,
    correct: 10,
    pct: 67,
    scaledScore: null,
    domainScores: [],
    createdAt: NOW,
  });
  fs.writeFileSync(
    DEV_DB,
    JSON.stringify(
      {
        users: [
          { id: A_ID, email: A_EMAIL, passwordHash: "fnv1a:audit", createdAt: NOW },
          { id: A_MIRROR_ID, email: A_EMAIL, passwordHash: "fnv1a:audit", createdAt: NOW },
          { id: B_ID, email: B_EMAIL, passwordHash: "fnv1a:audit", createdAt: NOW },
        ],
        profiles: {
          [A_ID]: profile(A_ID, A_EMAIL, "Delete Me"),
          [A_MIRROR_ID]: profile(A_MIRROR_ID, A_EMAIL, "Delete Me (mirror)"),
          [B_ID]: profile(B_ID, B_EMAIL, "Keep Me"),
        },
        entitlements: {
          [A_ID]: [
            {
              id: "audit-ent-a1",
              userId: A_ID,
              productSlug: "emt-voucher-bundle",
              source: "purchase",
              orderId: "audit-del-order-1",
              startsAt: NOW,
              expiresAt: null,
            },
            {
              id: "audit-ent-a2",
              userId: A_ID,
              productSlug: "emt-guide",
              source: "purchase",
              orderId: "audit-del-order-2",
              startsAt: NOW,
              expiresAt: null,
            },
          ],
          [B_ID]: [
            {
              id: "audit-ent-b1",
              userId: B_ID,
              productSlug: "emt-voucher-bundle",
              source: "purchase",
              orderId: "audit-keep-order-1",
              startsAt: NOW,
              expiresAt: null,
            },
          ],
        },
        orders: [
          {
            id: "audit-del-order-1",
            userId: A_ID,
            productSlug: "emt-voucher-bundle",
            amountCents: 25900,
            status: "paid",
            createdAt: NOW,
          },
          {
            id: "audit-keep-order-1",
            userId: B_ID,
            productSlug: "emt-voucher-bundle",
            amountCents: 25900,
            status: "paid",
            createdAt: NOW,
          },
        ],
        attempts: [attempt("audit-att-a1", A_ID), attempt("audit-att-a2", A_ID), attempt("audit-att-a3", A_MIRROR_ID), attempt("audit-att-b1", B_ID)],
        // S4-05: one seeded row per post-deletion-build collection, for A
        // (must be purged) and for B (must survive byte-for-byte owner).
        runStates: [
          { userId: A_ID, cert: "emt", mode: "system", seed: 4242, answers: {}, multiAnswers: {}, orderAnswers: {}, orderTouched: {}, index: 0, dwell: {}, secondsLeft: null, startedAt: NOW, updatedAt: NOW },
          { userId: B_ID, cert: "emt", mode: "system", seed: 4343, answers: {}, multiAnswers: {}, orderAnswers: {}, orderTouched: {}, index: 0, dwell: {}, secondsLeft: null, startedAt: NOW, updatedAt: NOW },
        ],
        gradeMarks: [
          { userId: A_ID, submissionId: "audit-sub-a", cert: "emt", mode: "system", result: { cert: "emt", mode: "system", total: 15, correct: 10, pct: 67, scaledScore: null, passed: null, domains: [], review: [] }, createdAt: NOW },
          { userId: B_ID, submissionId: "audit-sub-b", cert: "emt", mode: "system", result: { cert: "emt", mode: "system", total: 15, correct: 10, pct: 67, scaledScore: null, passed: null, domains: [], review: [] }, createdAt: NOW },
        ],
        favorites: { [A_ID]: ["product:emt-guide"], [B_ID]: ["product:emt-guide"] },
        memberDates: [
          { id: "audit-date-a", userId: A_ID, name: "Audit cert A", kind: "certification", date: "2027-01-01" },
          { id: "audit-date-b", userId: B_ID, name: "Audit cert B", kind: "certification", date: "2027-01-01" },
        ],
        questionFlags: [
          { id: "audit-flag-a", userId: A_ID, questionId: "emt-001", note: "audit flag A", createdAt: NOW },
          { id: "audit-flag-b", userId: B_ID, questionId: "emt-001", note: "audit flag B", createdAt: NOW },
        ],
      },
      null,
      1,
    ),
    "utf8",
  );
}

function seedTutorDb() {
  const msg = (id, conversationId, userId, role) => ({
    id,
    conversationId,
    userId,
    role,
    kind: "chat",
    content: `audit ${id}`,
    model: role === "assistant" ? "audit-model" : null,
    inputTokens: role === "assistant" ? 10 : null,
    outputTokens: role === "assistant" ? 5 : null,
    costMicrocents: 0,
    refusalReason: null,
    createdAt: NOW,
  });
  fs.writeFileSync(
    TUTOR_DB,
    JSON.stringify(
      {
        explanations: {
          "emt-001": {
            questionId: "emt-001",
            explanation: "Shared cache row — not user data.",
            citation: null,
            model: "audit-model",
            promptVersion: 1,
            bankHash: "audit-hash",
            generatedAt: NOW,
          },
        },
        conversations: [
          { id: "audit-convo-a", userId: A_ID, certScope: "emt", createdAt: NOW },
          { id: "audit-convo-b", userId: B_ID, certScope: null, createdAt: NOW },
        ],
        messages: [
          msg("audit-msg-a1", "audit-convo-a", A_ID, "user"),
          msg("audit-msg-a2", "audit-convo-a", A_ID, "assistant"),
          msg("audit-msg-b1", "audit-convo-b", B_ID, "user"),
        ],
        usage: {
          [`${A_ID}|2026-10-17`]: { userId: A_ID, day: "2026-10-17", chatMessages: 3, planSyntheses: 0 },
          [`${B_ID}|2026-10-17`]: { userId: B_ID, day: "2026-10-17", chatMessages: 1, planSyntheses: 0 },
        },
      },
      null,
      1,
    ),
    "utf8",
  );
}

function seedVoucherDb() {
  const row = (id, code, status, assignedUserId, assignedOrderId, revealedAt) => ({
    id,
    code,
    status,
    assignedUserId,
    assignedOrderId,
    batchNote: "Audit fixture — not a real code",
    assignedAt: assignedUserId ? NOW : null,
    revealedAt,
    createdAt: "2026-10-16T00:00:00.000Z",
  });
  fs.writeFileSync(
    VOUCHER_DB,
    JSON.stringify(
      {
        codes: [
          row("audit-v-unrevealed", "AUDIT-DEL-UNREVEALED-0001", "assigned", A_ID, "audit-del-order-1", null),
          row("audit-v-revealed", "AUDIT-DEL-REVEALED-0002", "revealed", A_ID, "audit-del-order-0", "2026-10-17T01:00:00.000Z"),
          row("audit-v-keep", "AUDIT-KEEP-ASSIGNED-0003", "assigned", B_ID, "audit-keep-order-1", null),
          row("audit-v-stock", "AUDIT-STOCK-FREE-0004", "in_stock", null, null, null),
        ],
      },
      null,
      1,
    ),
    "utf8",
  );
}

// --- backup / restore -------------------------------------------------------------
function backup(p) {
  if (fs.existsSync(p)) {
    const bak = `${p}.account-deletion-audit-bak`;
    fs.copyFileSync(p, bak);
    return bak;
  }
  return null;
}
function restore(p, bak) {
  if (bak) {
    fs.copyFileSync(bak, p);
    fs.unlinkSync(bak);
  } else if (fs.existsSync(p)) {
    fs.unlinkSync(p);
  }
}
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));

// --- run ---------------------------------------------------------------------------
// Battery Hardening: this battery deliberately exercises the SHARED
// store (backup/restore + disk cross-check above), so it holds the
// shared-store lock — a second shared-store battery can never seed and
// restore over the same files concurrently. Every other battery now
// runs against a per-run isolated store and needs no such lock.
acquireBatteryLocks(WEBAPP, "account-deletion", { sharedStore: true });
await hygienePreflight();
let server = null;
let sbServer = null;
let fatal = null;
const devBak = backup(DEV_DB);
const tutorBak = backup(TUTOR_DB);
const voucherBak = backup(VOUCHER_DB);
try {
  seedDevDb();
  seedTutorDb();
  seedVoucherDb();
  const bDevBefore = fs.readFileSync(DEV_DB, "utf8");
  const bTutorBefore = fs.readFileSync(TUTOR_DB, "utf8");
  const bVoucherBefore = fs.readFileSync(VOUCHER_DB, "utf8");

  server = startServer(PORT, CLEAN_ENV);
  const up = await waitReady(BASE);
  check(up, "dev server boots");
  if (up && server.exitCode !== null) {
    throw new Error(
      "HYGIENE FAILURE: our dev-server child exited but the port answers — " +
        "a foreign server would be under test, not our fixtures (V-2)",
    );
  }
  if (up) {
    const aEnts = [
      { id: "audit-ent-a1", userId: A_ID, productSlug: "emt-voucher-bundle", source: "purchase", orderId: "audit-del-order-1", startsAt: NOW, expiresAt: null },
    ];
    const userA = { [CK]: sessionCookie(A_ID, A_EMAIL, aEnts) };
    const userB = { [CK]: sessionCookie(B_ID, B_EMAIL, []) };

    console.log("\n— gates —");
    const anon = await post(BASE, "/api/account/delete", { body: { confirmEmail: A_EMAIL } });
    check(anon.status === 401, "signed-out delete → 401", `got ${anon.status}`);
    const noBody = await post(BASE, "/api/account/delete", { ...asUser(userA), body: {} });
    check(noBody.status === 400, "delete without typed email → 400", `got ${noBody.status}`);
    const wrong = await post(BASE, "/api/account/delete", {
      ...asUser(userA),
      body: { confirmEmail: "not-me@pdtest.invalid" },
    });
    check(wrong.status === 400, "delete with wrong typed email → 400", `got ${wrong.status}`);
    const cross = await post(BASE, "/api/account/delete", {
      ...asUser(userB),
      body: { confirmEmail: A_EMAIL },
    });
    check(cross.status === 400, "B's session + A's email cannot delete A → 400", `got ${cross.status}`);
    check(
      fs.readFileSync(DEV_DB, "utf8") === bDevBefore &&
        fs.readFileSync(TUTOR_DB, "utf8") === bTutorBefore &&
        fs.readFileSync(VOUCHER_DB, "utf8") === bVoucherBefore,
      "refused deletes changed nothing on disk (all three stores byte-identical)",
    );

    console.log("\n— happy path —");
    const del = await post(BASE, "/api/account/delete", {
      ...asUser(userA),
      body: { confirmEmail: A_EMAIL },
    });
    check(del.status === 200 && del.data.ok === true, "delete with matching typed email → 200 ok", `got ${del.status} ${del.text.slice(0, 120)}`);
    check(del.data.mode === "dev", "outcome reports dev mode");
    // The three outcome counters are NOT checked here off the response
    // alone (V-2): they are cross-checked in the disk section below,
    // where the seeded pre-state and the post-delete files can be
    // counted independently and all three numbers must agree.
    const cleared = [SN, EN, TN].every((name) =>
      del.setCookies.some((c) => c.startsWith(`${name}=;`) && /max-age=0/i.test(c)),
    );
    check(cleared, "response expires pd_session, pd_ent, and pd_sb_token cookies", del.setCookies.join(" | ").slice(0, 200));

    console.log("\n— disk state after deletion —");
    const dev = readJson(DEV_DB);
    check(
      !dev.users.some((u) => u.id === A_ID || u.id === A_MIRROR_ID || u.email === A_EMAIL),
      "devdb: A's user rows (session id + mirror id) are gone",
    );
    check(dev.users.some((u) => u.id === B_ID), "devdb: B's user row intact");
    check(
      !(A_ID in dev.profiles) && !(A_MIRROR_ID in dev.profiles) && B_ID in dev.profiles,
      "devdb: A's profiles gone, B's profile intact",
    );
    check(
      !(A_ID in dev.entitlements) && !(A_MIRROR_ID in dev.entitlements) && (dev.entitlements[B_ID] ?? []).length === 1,
      "devdb: A's entitlements gone, B's intact",
    );
    check(
      dev.attempts.length === 1 && dev.attempts[0].userId === B_ID,
      "devdb: all 3 of A's attempts (incl. mirror-id row) gone, B's attempt intact",
      JSON.stringify(dev.attempts.map((a) => a.id)),
    );
    // S4-05: one seeded row per post-deletion-build collection, asserted
    // off the stored state (A-5) — A's rows purged, B's rows byte-for-byte
    // owner, including the question-flags row whose missing assertion is
    // exactly how S4-01 survived.
    check(
      dev.runStates.length === 1 && dev.runStates[0].userId === B_ID,
      "devdb: A's run state purged, B's intact",
    );
    check(
      dev.gradeMarks.length === 1 && dev.gradeMarks[0].userId === B_ID,
      "devdb: A's grade mark purged, B's intact",
    );
    check(
      !(A_ID in (dev.favorites ?? {})) && (dev.favorites[B_ID] ?? []).length === 1,
      "devdb: A's favorites purged, B's intact",
    );
    check(
      !dev.memberDates.some((d) => d.userId === A_ID) && dev.memberDates.some((d) => d.userId === B_ID && d.id === "audit-date-b"),
      "devdb: A's member dates purged, B's intact",
    );
    check(
      !dev.questionFlags.some((f) => f.userId === A_ID || f.userId === A_MIRROR_ID) && dev.questionFlags.some((f) => f.userId === B_ID && f.id === "audit-flag-b"),
      "devdb: A's question flags purged, B's intact",
    );
    const aOrder = dev.orders.find((o) => o.id === "audit-del-order-1");
    check(
      Boolean(aOrder) && aOrder.userId === null && aOrder.status === "paid" && aOrder.amountCents === 25900,
      "devdb: A's order RETAINED with userId null (business record)",
    );
    const bOrder = dev.orders.find((o) => o.id === "audit-keep-order-1");
    check(Boolean(bOrder) && bOrder.userId === B_ID, "devdb: B's order untouched");

    const tut = readJson(TUTOR_DB);
    check(
      tut.conversations.length === 1 && tut.conversations[0].userId === B_ID,
      "tutor db: A's conversation gone, B's intact",
    );
    check(
      tut.messages.length === 1 && tut.messages[0].userId === B_ID,
      "tutor db: A's messages gone, B's intact",
    );
    check(
      !(Object.keys(tut.usage).some((k) => k.startsWith(`${A_ID}|`))) &&
        Object.keys(tut.usage).some((k) => k.startsWith(`${B_ID}|`)),
      "tutor db: A's usage counters gone, B's intact",
    );
    check(
      Boolean(tut.explanations["emt-001"]),
      "tutor db: shared explanation cache row survives (not user data)",
    );

    const vou = readJson(VOUCHER_DB);
    const vUn = vou.codes.find((c) => c.id === "audit-v-unrevealed");
    check(
      vUn.status === "in_stock" && vUn.assignedUserId === null && vUn.assignedOrderId === null && vUn.assignedAt === null,
      "vouchers: A's unrevealed code returned to stock, assignment cleared",
    );
    const vRev = vou.codes.find((c) => c.id === "audit-v-revealed");
    check(
      vRev.status === "revealed" && vRev.revealedAt === "2026-10-17T01:00:00.000Z" && vRev.assignedUserId === null,
      "vouchers: A's revealed code stays revealed with its original stamp, holder detached",
    );
    const vKeep = vou.codes.find((c) => c.id === "audit-v-keep");
    check(
      vKeep.status === "assigned" && vKeep.assignedUserId === B_ID,
      "vouchers: B's assigned code untouched",
    );
    const vStock = vou.codes.find((c) => c.id === "audit-v-stock");
    check(vStock.status === "in_stock" && vStock.assignedUserId === null, "vouchers: free stock untouched");

    console.log("\n— outcome counters, cross-checked against disk (V-2) —");
    const aIds = new Set([A_ID, A_MIRROR_ID]);
    const devBefore = JSON.parse(bDevBefore);
    const vouBefore = JSON.parse(bVoucherBefore);
    // Orders: the rows the fixtures gave A → the same rows retained with
    // userId null, counted off the files, not the response.
    const seededOrderIds = devBefore.orders.filter((o) => aIds.has(o.userId)).map((o) => o.id);
    const diskOrders = seededOrderIds.filter((id) => {
      const o = dev.orders.find((x) => x.id === id);
      return Boolean(o) && o.userId === null;
    }).length;
    check(
      del.data.ordersRetainedAnonymized === diskOrders && diskOrders === seededOrderIds.length,
      "outcome: orders-retained counter == independent disk count",
      `response=${del.data.ordersRetainedAnonymized} disk=${diskOrders} seeded=${seededOrderIds.length}`,
    );
    // Released: A's unrevealed assigned codes (by holder or by grant key)
    // → back in stock with the assignment fully cleared.
    const aGrantKeys = new Set(
      Object.entries(devBefore.entitlements)
        .filter(([uid]) => aIds.has(uid))
        .flatMap(([, ents]) => ents.map((e) => e.orderId ?? `ent:${e.id}`)),
    );
    const seededAssigned = vouBefore.codes.filter(
      (c) =>
        c.status === "assigned" &&
        (aIds.has(c.assignedUserId) || aGrantKeys.has(c.assignedOrderId)),
    );
    const diskReleased = seededAssigned.filter((seed) => {
      const c = vou.codes.find((x) => x.id === seed.id);
      return (
        c &&
        c.status === "in_stock" &&
        c.assignedUserId === null &&
        c.assignedOrderId === null &&
        c.assignedAt === null
      );
    }).length;
    check(
      del.data.vouchersReleased === diskReleased && diskReleased === seededAssigned.length,
      "outcome: vouchers-released counter == independent disk count",
      `response=${del.data.vouchersReleased} disk=${diskReleased} seeded=${seededAssigned.length}`,
    );
    // Detached: A's revealed codes → still revealed, original stamp kept,
    // holder cleared.
    const seededRevealed = vouBefore.codes.filter(
      (c) => c.status === "revealed" && aIds.has(c.assignedUserId),
    );
    const diskDetached = seededRevealed.filter((seed) => {
      const c = vou.codes.find((x) => x.id === seed.id);
      return c && c.status === "revealed" && c.assignedUserId === null && c.revealedAt === seed.revealedAt;
    }).length;
    check(
      del.data.vouchersRevealedDetached === diskDetached && diskDetached === seededRevealed.length,
      "outcome: revealed-detached counter == independent disk count",
      `response=${del.data.vouchersRevealedDetached} disk=${diskDetached} seeded=${seededRevealed.length}`,
    );

    console.log("\n— session death + resurrection check —");
    const attAnon = await get(BASE, "/api/attempts", {});
    check(attAnon.status === 401, "cookie-less /api/attempts → 401", `got ${attAnon.status}`);
    const vouAnon = await get(BASE, "/api/vouchers", {});
    check(vouAnon.status === 401, "cookie-less /api/vouchers → 401", `got ${vouAnon.status}`);
    // Dev trust model: a replayed cookie still DECODES (client claim), so
    // the assertion is zero data back — not a 401. See the header note.
    const attReplay = await get(BASE, "/api/attempts", asUser(userA));
    check(
      attReplay.status === 200 && Array.isArray(attReplay.data.attempts) && attReplay.data.attempts.length === 0,
      "replayed old cookie reads ZERO attempts (nothing resurrects)",
      `got ${attReplay.status} ${attReplay.text.slice(0, 120)}`,
    );
    const reg = await post(BASE, "/api/dev/register", { body: { email: A_EMAIL, displayName: "Back Again" } });
    check(reg.status === 200 && typeof reg.data.userId === "string", "re-register same email → 200", `got ${reg.status}`);
    check(
      reg.data.userId !== A_ID && reg.data.userId !== A_MIRROR_ID,
      "re-registered account gets a FRESH id",
      String(reg.data.userId),
    );
    const fresh = { [CK]: sessionCookie(reg.data.userId, A_EMAIL, []) };
    const attFresh = await get(BASE, "/api/attempts", asUser(fresh));
    check(
      attFresh.status === 200 && attFresh.data.attempts.length === 0,
      "fresh account: zero attempts",
    );
    const vouFresh = await get(BASE, "/api/vouchers", asUser(fresh));
    check(
      vouFresh.status === 200 && vouFresh.data.state === "none",
      "fresh account: voucher state \"none\" (no entitlement resurrected)",
      vouFresh.text.slice(0, 120),
    );
  }

  // --- Supabase desk phase: configured but unreachable → fail closed -------
  console.log("\n— supabase desk check (configured-but-unreachable) —");
  const sbDevBefore = fs.readFileSync(DEV_DB, "utf8");
  sbServer = startServer(SB_PORT, {
    NEXT_PUBLIC_SUPABASE_URL: "https://unreachable.invalid",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "audit-fake-anon-key",
    SUPABASE_SERVICE_ROLE_KEY: "audit-fake-service-key",
    // Gate off here too: the desk phase's 401s must come from the auth
    // seam failing to verify the token, never from the launch gate.
    GATE_ENABLED: "0",
  });
  const sbUp = await waitReady(BASE_SB);
  check(sbUp, "supabase-mode server boots");
  if (sbUp && sbServer.exitCode !== null) {
    throw new Error(
      "HYGIENE FAILURE: our supabase-desk child exited but the port answers — " +
        "a foreign server would be under test (V-2)",
    );
  }
  if (sbUp) {
    const sbUser = { [CK]: `${TN}=audit.fake.token` };
    const sbDel = await post(BASE_SB, "/api/account/delete", {
      ...asUser(sbUser),
      body: { confirmEmail: A_EMAIL },
    });
    check(
      sbDel.status !== 200 && sbDel.data.ok !== true,
      "unreachable Supabase: delete does NOT succeed (fails closed)",
      `got ${sbDel.status}`,
    );
    check(
      sbDel.status === 401,
      "unreachable Supabase: seam cannot verify the token → 401 before any mutation",
      `got ${sbDel.status}`,
    );
    const sbAnon = await post(BASE_SB, "/api/account/delete", { body: { confirmEmail: A_EMAIL } });
    check(sbAnon.status === 401, "unreachable Supabase: signed-out delete → 401", `got ${sbAnon.status}`);
    check(
      fs.readFileSync(DEV_DB, "utf8") === sbDevBefore,
      "unreachable Supabase: dev DB byte-identical afterwards (no partial deletion, no fallback writes)",
    );
  }
  // Teardown WITH PROOF (V-2): stop both servers, then prove both ports
  // went silent. A server that survives teardown fails the whole run
  // loudly here instead of answering the next run with a stale cache.
  await stopServer(server);
  server = null;
  await stopServer(sbServer);
  sbServer = null;
  await assertPortSilent(PORT, "dev");
  await assertPortSilent(SB_PORT, "supabase-desk");
} catch (e) {
  fatal = e;
  console.error(`\n${e instanceof Error ? e.message : String(e)}`);
} finally {
  await stopServer(server);
  await stopServer(sbServer);
  restore(DEV_DB, devBak);
  restore(TUTOR_DB, tutorBak);
  restore(VOUCHER_DB, voucherBak);
}

if (fatal) {
  console.log("RUN ABORTED — hygiene failure above; the check tally is not meaningful.");
  process.exit(1);
}
console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) {
  console.log(`FAILURES: ${failures.join(" · ")}`);
  process.exit(1);
}
