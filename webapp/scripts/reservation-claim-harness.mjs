#!/usr/bin/env node
/**
 * Reservation-claim harness ((D) — Nov 12, 2026).
 *
 * Proves the reservation order-ID claim end to end against the
 * DEV face (isolated devdb, no Supabase env): POST
 * /api/claim/reservation behind getServerAccess, the store's
 * claimReservationByOrderId on the dev face, fixtures only —
 * every user, order, and teen record below is seeded into the
 * isolated PD_DEVDB_DIR before boot; no production data is read
 * or written.
 *
 * The law under proof (seat ruling, Nov 12, 2026; design:
 * files/Reservation Cure - BUILD RECORD (App) - 2026-11-12.md
 * §4.2–4.3): a signed-in standard account attaches an unclaimed
 * reservation row to itself by proving the receipt triple — LS
 * order id + amount paid (exact cents) + the checkout email AS
 * TYPED (compared trimmed + case-insensitively). Attach-only:
 * the row's status, amount, and recorded email never move, and
 * NO entitlement is ever written. The whole reservation family
 * is claimable (reservation_deposit · reservation_refunded ·
 * reservation_disputed — attach confers nothing; conversion
 * reads the status, and a refunded row converts nothing).
 *
 * Guards under proof: signed-out → 401 · teen kind → the generic
 * refusal (the fence) · one attempt per user per 5 minutes (the
 * heal's throttle posture) · EVERY refusal past the 401 is the
 * identical body { claimed: false } — wrong amount, wrong email,
 * unknown id, already-claimed, non-reservation, malformed body,
 * teen, and throttled are indistinguishable on the wire.
 *
 * KEYING CONFORM (seat ruling, Nov 12, 2026 — the section at the
 * tail): the typed identifier may be ANY of the order's three LS
 * identifiers — the row id (the identifier UUID) · the numeric
 * LS id (dev detail lsOrderId · Supabase raw ls_order_id) · the
 * buyer-facing order number (dev detail orderNumber · Supabase
 * raw order_number — the № form the receipt prints). Seeded rows
 * K-A…K-I carry all three keys in the exhibit's shape; the cases
 * prove each key attaches with the full triple, each key's
 * amount/email failures refuse byte-identically, a key shared by
 * two rows refuses as ambiguous, and an exact-id match outranks
 * another row's order number for the same typed string.
 *
 * Fixture note on the throttle: the 5-minute window is real, so
 * each evaluated case runs under its OWN user (an attempt
 * consumes that user's window whether it lands or not); the
 * window itself is proven by the success user's immediate
 * second attempt.
 *
 * Fixture note on the teen: the teen user's mirror row EXISTS in
 * the seeded store and the contested order's triple is correct,
 * so absent the kind fence the claim would land — and the same
 * triple under a standard account (the final case) DOES land on
 * the same row. The fence is the only differing input.
 *
 * Boot recipe (the reservation-harness pattern): builds the app,
 * seeds the isolated devdb + teen-accounts file, starts
 * `next start` on a fixed port, drives the route over HTTP with
 * hand-minted dev session cookies (pd_session = base64url JSON
 * {id, email} — the dev seam's own decode shape), and asserts
 * against the devdb JSON the server wrote.
 *
 * Usage: node scripts/reservation-claim-harness.mjs
 * Exit code 0 = every check passed.
 */
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 3147;
const BASE = `http://localhost:${PORT}`;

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

/* ---------- fixtures ---------- */

const NOW = "2026-11-12T12:00:00.000Z";

function user(id, email, birth) {
  return {
    record: { id, email, passwordHash: "harness-no-login", createdAt: NOW },
    profile: {
      id,
      email,
      displayName: "Harness",
      targetCerts: [],
      interest: null,
      examDate: null,
      examEditions: {},
      creationSignalAt: null,
      ...(birth ? { birthMonth: birth.month, birthYear: birth.year } : {}),
      createdAt: NOW,
      updatedAt: NOW,
    },
  };
}

const USERS = {
  u1: user("srv-claim-u1", "claimer-one@example.com"),
  u2: user("srv-claim-u2", "claimer-two@example.com"),
  u3: user("srv-claim-u3", "claimer-three@example.com"),
  u4: user("srv-claim-u4", "claimer-four@example.com"),
  u5: user("srv-claim-u5", "claimer-five@example.com"),
  u6: user("srv-claim-u6", "claimer-six@example.com"),
  u7: user("srv-claim-u7", "claimer-seven@example.com"),
  u8: user("srv-claim-u8", "claimer-eight@example.com"),
  // Born June 2011 → conversion month July 2029 → kind "teen" at
  // the harness's run date, with the notification record below.
  teen: user("srv-claim-teen", "teen@example.com", { month: 6, year: 2011 }),
  u10: user("srv-claim-u10", "claimer-ten@example.com"),
  u11: user("srv-claim-u11", "claimer-eleven@example.com"),
  u12: user("srv-claim-u12", "claimer-twelve@example.com"),
  u13: user("srv-claim-u13", "claimer-thirteen@example.com"),
  u14: user("srv-claim-u14", "claimer-fourteen@example.com"),
  u15: user("srv-claim-u15", "claimer-fifteen@example.com"),
  u16: user("srv-claim-u16", "claimer-sixteen@example.com"),
  u17: user("srv-claim-u17", "claimer-seventeen@example.com"),
  u18: user("srv-claim-u18", "claimer-eighteen@example.com"),
  u19: user("srv-claim-u19", "claimer-nineteen@example.com"),
  u20: user("srv-claim-u20", "claimer-twenty@example.com"),
  u21: user("srv-claim-u21", "claimer-twentyone@example.com"),
  other: user("srv-claim-other", "prior-owner@example.com"),
};

function reservationOrder(id, status, userEmail, amountCents, userId = null) {
  return {
    id,
    userId,
    userEmail,
    productSlug: "all-access",
    amountCents,
    status,
    createdAt: NOW,
    reservation: {
      slug: "reserve-all-access",
      depositCents: amountCents,
      fullPriceCents: amountCents * 2,
    },
  };
}

const ORDERS = [
  // The exhibit's shape: a deposit under a typo'd checkout email
  // that is no account's email.
  reservationOrder("9901001", "reservation_deposit", "typo-buyer@example.com", 24950),
  reservationOrder("9901002", "reservation_refunded", "refunded-buyer@example.com", 2950),
  reservationOrder("9901003", "reservation_disputed", "disputed-buyer@example.com", 2950),
  {
    id: "9901004",
    userId: null,
    userEmail: "ordinary-buyer@example.com",
    productSlug: "fi1-guide",
    amountCents: 5900,
    status: "paid",
    createdAt: NOW,
  },
  reservationOrder("9901005", "reservation_deposit", "claimed-buyer@example.com", 24950, "srv-claim-other"),
  // The contested row: refused at by wrong amount, wrong email,
  // and the teen fence — then claimed by a standard account.
  reservationOrder("9901006", "reservation_deposit", "contested-buyer@example.com", 24950),
  // The keying-conform rows (K-A…K-I): the exhibit's shape — the
  // row id is the LS identifier (UUID form) and the reservation
  // detail carries the two buyer keys recordReservation records
  // (numeric LS id · buyer-facing order number).
  keyedReservationOrder("aaaaaaaa-0001-4000-8000-000000000001", "keys-a@example.com", { lsOrderId: "8801001", orderNumber: "5008801" }),
  keyedReservationOrder("aaaaaaaa-0002-4000-8000-000000000002", "keys-b@example.com", { lsOrderId: "8801002", orderNumber: "5008802" }),
  keyedReservationOrder("aaaaaaaa-0003-4000-8000-000000000003", "keys-c@example.com", { lsOrderId: "8801003", orderNumber: "5008803" }),
  keyedReservationOrder("aaaaaaaa-0004-4000-8000-000000000004", "keys-d@example.com", { lsOrderId: "8801004", orderNumber: "5008804" }),
  keyedReservationOrder("aaaaaaaa-0005-4000-8000-000000000005", "keys-e@example.com", { lsOrderId: "8801005", orderNumber: "5008805" }),
  keyedReservationOrder("aaaaaaaa-0006-4000-8000-000000000006", "keys-f@example.com", { lsOrderId: "8801006", orderNumber: "5008806" }),
  // The ambiguity pair: two rows share ONE order number.
  keyedReservationOrder("aaaaaaaa-0007-4000-8000-000000000007", "keys-g1@example.com", { lsOrderId: "8801007", orderNumber: "5008899" }),
  keyedReservationOrder("aaaaaaaa-0008-4000-8000-000000000008", "keys-g2@example.com", { lsOrderId: "8801008", orderNumber: "5008899" }),
  // The precedence pair: K-H's exact id IS K-I's order number.
  keyedReservationOrder("5008877", "keys-h@example.com", { lsOrderId: "8801009", orderNumber: "5008810" }),
  keyedReservationOrder("aaaaaaaa-0010-4000-8000-000000000010", "keys-i@example.com", { lsOrderId: "8801010", orderNumber: "5008877" }),
];

function keyedReservationOrder(id, userEmail, keys) {
  return {
    id,
    userId: null,
    userEmail,
    productSlug: "all-access",
    amountCents: 24950,
    status: "reservation_deposit",
    createdAt: NOW,
    reservation: {
      slug: "reserve-all-access",
      depositCents: 24950,
      fullPriceCents: 49900,
      ...keys,
    },
  };
}

const TEEN_DB = {
  records: [
    {
      notificationId: "ntf-harness-teen",
      accountId: "srv-claim-teen",
      parentEmail: "parent@example.com",
      teenEmail: "teen@example.com",
      noticeVersion: "harness",
      noticeHash: "harness",
      scope: "teen-account-v1",
      notifiedAt: NOW,
      deliveryState: "delivered",
      deliveryError: null,
      status: "notified",
      statusChangedAt: NOW,
      revocationChannel: null,
      closingDueAt: null,
      preClosingStatus: null,
      createdAt: NOW,
      manageTokenHash: null,
    },
  ],
  blocks: [],
  tokens: [],
  incidents: [],
  flags: [],
  deletionRequests: [],
};

/* ---------- devdb helpers ---------- */

const DEVDB_DIR = mkdtempSync(path.join(process.env.TMPDIR, "pd-reservation-claim-harness-"));
function dbPath() {
  return path.join(DEVDB_DIR, ".devdb.json");
}
function readDb() {
  return JSON.parse(readFileSync(dbPath(), "utf8"));
}
function orderFor(db, orderId) {
  return db.orders.find((o) => o.id === orderId);
}
function totalEntitlements(db) {
  return Object.values(db.entitlements ?? {}).reduce((n, rows) => n + rows.length, 0);
}

function seed() {
  const users = Object.values(USERS);
  writeFileSync(
    dbPath(),
    JSON.stringify({
      users: users.map((u) => u.record),
      profiles: Object.fromEntries(users.map((u) => [u.record.id, u.profile])),
      entitlements: {},
      orders: ORDERS,
    }),
  );
  writeFileSync(path.join(DEVDB_DIR, ".devdb-teen-accounts.json"), JSON.stringify(TEEN_DB));
}

/* ---------- server lifecycle ---------- */

let server = null;
function startServer() {
  const env = {
    ...process.env,
    GATE_ENABLED: "0",
    PD_DEV_ROUTES: "1",
    PD_DEVDB_DIR: DEVDB_DIR,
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
      const r = await fetch(`${BASE}/api/claim/reservation`, { method: "GET" });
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

/* ---------- the claim drive ---------- */

function sessionCookie(u) {
  const payload = Buffer.from(JSON.stringify({ id: u.record.id, email: u.record.email })).toString(
    "base64url",
  );
  return `pd_session=${payload}`;
}

async function claim(u, body) {
  const res = await fetch(`${BASE}/api/claim/reservation`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(u ? { cookie: sessionCookie(u) } : {}),
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch { /* leave null */ }
  return { status: res.status, text, json };
}

const TRIPLE_9901006 = { orderId: "9901006", amountCents: 24950, checkoutEmail: "contested-buyer@example.com" };

async function main() {
  console.log("reservation-claim harness — building…");
  execFileSync("npm", ["run", "build"], { cwd: ROOT, stdio: "inherit" });
  seed();
  startServer();
  try {
    await waitReady();

    console.log("\nunauthenticated:");
    const anon = await claim(null, { orderId: "9901001", amountCents: 24950, checkoutEmail: "typo-buyer@example.com" });
    check("signed-out POST → 401", anon.status === 401, `got ${anon.status}`);
    check("the 401 wrote nothing (9901001 still unattached)", orderFor(readDb(), "9901001").userId === null);

    console.log("\nsuccess + attach-only:");
    const before1 = orderFor(readDb(), "9901001");
    const okClaim = await claim(USERS.u1, {
      orderId: "9901001",
      amountCents: 24950,
      // The as-typed proof compares trimmed + case-insensitively.
      checkoutEmail: "  Typo-Buyer@Example.COM ",
    });
    check("correct triple → 200 { claimed: true }", okClaim.status === 200 && okClaim.json?.claimed === true, okClaim.text);
    const after1 = orderFor(readDb(), "9901001");
    check("row attached to the claimer", after1.userId === "srv-claim-u1", `userId=${after1.userId}`);
    check("status unmoved", after1.status === before1.status && after1.status === "reservation_deposit");
    check("amount unmoved", after1.amountCents === 24950);
    check("recorded checkout email unmoved (as-typed audit)", after1.userEmail === "typo-buyer@example.com");
    check(
      "audit stamp present (order-id-claim)",
      after1.reservationClaim?.via === "order-id-claim" && typeof after1.reservationClaim?.claimedAt === "string",
    );
    check("attach-only: zero entitlements exist anywhere", totalEntitlements(readDb()) === 0);

    console.log("\nthrottle + second claim:");
    const stampAfterFirst = after1.reservationClaim.claimedAt;
    const second = await claim(USERS.u1, { orderId: "9901001", amountCents: 24950, checkoutEmail: "typo-buyer@example.com" });
    check("same user's immediate second claim → generic refusal", second.status === 200 && second.json?.claimed === false, second.text);
    check(
      "second claim changed nothing (stamp + owner stand)",
      orderFor(readDb(), "9901001").reservationClaim.claimedAt === stampAfterFirst &&
        orderFor(readDb(), "9901001").userId === "srv-claim-u1",
    );
    const freshSecond = await claim(USERS.u11, { orderId: "9901001", amountCents: 24950, checkoutEmail: "typo-buyer@example.com" });
    check("a fresh user's claim on the attached row → generic refusal", freshSecond.json?.claimed === false, freshSecond.text);
    check("the row still belongs to the first claimer", orderFor(readDb(), "9901001").userId === "srv-claim-u1");

    console.log("\nalready-claimed fixture:");
    const priorClaim = await claim(USERS.u4, { orderId: "9901005", amountCents: 24950, checkoutEmail: "claimed-buyer@example.com" });
    check("correct triple on an attached row → generic refusal", priorClaim.json?.claimed === false, priorClaim.text);
    const row5 = orderFor(readDb(), "9901005");
    check("attached row untouched (owner + no new stamp)", row5.userId === "srv-claim-other" && !row5.reservationClaim);

    console.log("\nproof failures on the contested row (9901006):");
    const wrongAmount = await claim(USERS.u2, { ...TRIPLE_9901006, amountCents: 24949 });
    check("wrong amount → generic refusal", wrongAmount.status === 200 && wrongAmount.json?.claimed === false, wrongAmount.text);
    const wrongEmail = await claim(USERS.u3, { ...TRIPLE_9901006, checkoutEmail: "someone-else@example.com" });
    check("wrong email → generic refusal", wrongEmail.status === 200 && wrongEmail.json?.claimed === false, wrongEmail.text);
    check(
      "refusal bodies are identical (no element leaks)",
      wrongAmount.text === wrongEmail.text && wrongAmount.text === JSON.stringify({ claimed: false }),
      `${wrongAmount.text} vs ${wrongEmail.text}`,
    );
    check("the contested row is still unattached", orderFor(readDb(), "9901006").userId === null);

    console.log("\nunknown + non-reservation:");
    const unknown = await claim(USERS.u8, { orderId: "9901999", amountCents: 24950, checkoutEmail: "typo-buyer@example.com" });
    check("unknown order id → the same generic refusal", unknown.json?.claimed === false && unknown.text === wrongAmount.text, unknown.text);
    const ordinary = await claim(USERS.u5, { orderId: "9901004", amountCents: 5900, checkoutEmail: "ordinary-buyer@example.com" });
    check("an ordinary paid order → the same generic refusal", ordinary.json?.claimed === false && ordinary.text === wrongAmount.text, ordinary.text);
    check("the ordinary order is untouched", orderFor(readDb(), "9901004").userId === null);

    console.log("\nteen fence:");
    const teen = await claim(USERS.teen, TRIPLE_9901006);
    check("teen kind with the CORRECT triple → the same generic refusal", teen.status === 200 && teen.json?.claimed === false && teen.text === wrongAmount.text, teen.text);
    check("the teen's refusal wrote nothing", orderFor(readDb(), "9901006").userId === null);

    console.log("\nthe reservation family (refunded + disputed attach too):");
    const refunded = await claim(USERS.u6, { orderId: "9901002", amountCents: 2950, checkoutEmail: "refunded-buyer@example.com" });
    check("reservation_refunded + correct triple → claimed", refunded.json?.claimed === true, refunded.text);
    const row2 = orderFor(readDb(), "9901002");
    check("refunded row attached, status unmoved", row2.userId === "srv-claim-u6" && row2.status === "reservation_refunded");
    const disputed = await claim(USERS.u7, { orderId: "9901003", amountCents: 2950, checkoutEmail: "disputed-buyer@example.com" });
    check("reservation_disputed + correct triple → claimed", disputed.json?.claimed === true, disputed.text);
    const row3 = orderFor(readDb(), "9901003");
    check("disputed row attached, status unmoved", row3.userId === "srv-claim-u7" && row3.status === "reservation_disputed");

    console.log("\nmalformed bodies:");
    const stringAmount = await claim(USERS.u12, { orderId: "9901006", amountCents: "24950", checkoutEmail: "contested-buyer@example.com" });
    check("amount as a string → the same generic refusal", stringAmount.json?.claimed === false && stringAmount.text === wrongAmount.text, stringAmount.text);
    const missingEmail = await claim(USERS.u13, { orderId: "9901006", amountCents: 24950 });
    check("missing checkout email → the same generic refusal", missingEmail.json?.claimed === false && missingEmail.text === wrongAmount.text, missingEmail.text);

    console.log("\nthe contested row still claims clean:");
    const late = await claim(USERS.u10, TRIPLE_9901006);
    check("standard account + correct triple → claimed", late.json?.claimed === true, late.text);
    check("contested row attached to the standard claimer", orderFor(readDb(), "9901006").userId === "srv-claim-u10");
    check("still zero entitlements anywhere (attach-only, whole run)", totalEntitlements(readDb()) === 0);

    console.log("\nkeying conform — each of the three identifiers attaches:");
    const byNumeric = await claim(USERS.u14, { orderId: "8801001", amountCents: 24950, checkoutEmail: "keys-a@example.com" });
    check("claim by the NUMERIC LS id → claimed", byNumeric.json?.claimed === true, byNumeric.text);
    const rowKA = orderFor(readDb(), "aaaaaaaa-0001-4000-8000-000000000001");
    check("the numeric-id claim attached the identifier-keyed row", rowKA.userId === "srv-claim-u14", `userId=${rowKA.userId}`);
    check(
      "attach-only under a buyer key (status unmoved · keys preserved)",
      rowKA.status === "reservation_deposit" && rowKA.reservation?.lsOrderId === "8801001" && rowKA.reservation?.orderNumber === "5008801",
    );
    const byNumber = await claim(USERS.u15, { orderId: "5008802", amountCents: 24950, checkoutEmail: "keys-b@example.com" });
    check("claim by the ORDER NUMBER (the receipt form) → claimed", byNumber.json?.claimed === true, byNumber.text);
    check(
      "the order-number claim attached its row",
      orderFor(readDb(), "aaaaaaaa-0002-4000-8000-000000000002").userId === "srv-claim-u15",
    );
    const byIdent = await claim(USERS.u16, { orderId: "aaaaaaaa-0003-4000-8000-000000000003", amountCents: 24950, checkoutEmail: "keys-c@example.com" });
    check("claim by the IDENTIFIER (the row id) → claimed", byIdent.json?.claimed === true, byIdent.text);
    check(
      "the identifier claim attached its row",
      orderFor(readDb(), "aaaaaaaa-0003-4000-8000-000000000003").userId === "srv-claim-u16",
    );

    console.log("\nkeying conform — each key's proof failures refuse identically:");
    const numWrongAmount = await claim(USERS.u17, { orderId: "8801004", amountCents: 24949, checkoutEmail: "keys-d@example.com" });
    check("numeric id + wrong amount → generic refusal", numWrongAmount.json?.claimed === false, numWrongAmount.text);
    check("its body is the canonical refusal", numWrongAmount.text === wrongAmount.text, numWrongAmount.text);
    check("row K-D still unattached", orderFor(readDb(), "aaaaaaaa-0004-4000-8000-000000000004").userId === null);
    const numWrongEmail = await claim(USERS.u18, { orderId: "5008805", amountCents: 24950, checkoutEmail: "not-the-buyer@example.com" });
    check("order number + wrong email → generic refusal", numWrongEmail.json?.claimed === false, numWrongEmail.text);
    check("its body is the canonical refusal", numWrongEmail.text === wrongAmount.text, numWrongEmail.text);
    check("row K-E still unattached", orderFor(readDb(), "aaaaaaaa-0005-4000-8000-000000000005").userId === null);
    const identWrongAmount = await claim(USERS.u19, { orderId: "aaaaaaaa-0006-4000-8000-000000000006", amountCents: 1, checkoutEmail: "keys-f@example.com" });
    check("identifier + wrong amount → generic refusal", identWrongAmount.json?.claimed === false, identWrongAmount.text);
    check("its body is the canonical refusal", identWrongAmount.text === wrongAmount.text, identWrongAmount.text);
    check("row K-F still unattached", orderFor(readDb(), "aaaaaaaa-0006-4000-8000-000000000006").userId === null);

    console.log("\nkeying conform — ambiguity + precedence:");
    const ambiguous = await claim(USERS.u20, { orderId: "5008899", amountCents: 24950, checkoutEmail: "keys-g1@example.com" });
    check("an order number shared by TWO rows → generic refusal (ambiguous)", ambiguous.json?.claimed === false, ambiguous.text);
    check("its body is the canonical refusal", ambiguous.text === wrongAmount.text, ambiguous.text);
    check(
      "both ambiguity rows still unattached",
      orderFor(readDb(), "aaaaaaaa-0007-4000-8000-000000000007").userId === null &&
        orderFor(readDb(), "aaaaaaaa-0008-4000-8000-000000000008").userId === null,
    );
    const precedence = await claim(USERS.u21, { orderId: "5008877", amountCents: 24950, checkoutEmail: "keys-h@example.com" });
    check("a string that is one row's id AND another's order number → claimed (id wins)", precedence.json?.claimed === true, precedence.text);
    check("the claim attached the ID row", orderFor(readDb(), "5008877").userId === "srv-claim-u21");
    check("the order-number row is untouched", orderFor(readDb(), "aaaaaaaa-0010-4000-8000-000000000010").userId === null);
    check("still zero entitlements anywhere (whole run, keying section included)", totalEntitlements(readDb()) === 0);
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
