#!/usr/bin/env node
/**
 * Hunt #4 fix pass audit (Oct 19, 2026) — H4-01 / H4-02 money-path proofs.
 *
 * Phase 1 — UNIT: compiles lib/entitlements.ts + lib/library.ts standalone
 *   and proves —
 *     · canAccessSystem honors every {cert}-system-upgrade entitlement for
 *       its own cert (and no other), the H4-01 predicate cure;
 *     · LADDER_RUNGS is exactly the seven ruled rungs with the right
 *       prerequisite/delivers pairs;
 *     · purchaseGate's full matrix: direct ownership, bundle/kit/voucher
 *       coverage ("Yours — via …", never a second checkout), crew packs
 *       covering NOTHING for the buyer's own account (Integrity Audit,
 *       Oct 20, 2026 — seats belong to the named holders),
 *       All-Access as the pinned 12 (ladder rungs NOT absorbed), ladder
 *       rungs locked without the prerequisite and open with it (directly
 *       or via a covering bundle), expired prerequisites do not unlock.
 *
 * Phase 2 — END-TO-END (dev store, plain build): boots `next start` and
 *   proves over HTTP, for EACH of the six certs —
 *     a guide owner's webhook-bought upgrade actually OPENS that cert's
 *     Exam System end to end: the system page serves the full bank (no
 *     lock note), run-state reads pass the gate, and a system run grades.
 *   And the H4-02 backstop, on the same surface:
 *     a paid upgrade order for an account WITHOUT the guide is REFUSED —
 *     webhook answers granted:false, zero entitlement is written, and
 *     the order is recorded on the buyer's account with status
 *     "held_ladder_prerequisite"; the refusal is sticky (redelivery and
 *     a later guide purchase do not revive that order), while a NEW
 *     upgrade order after the guide purchase grants and opens. The
 *     fi2-guide-upgrade rung is refused for a non-owner and granted to
 *     an FI-I guide owner.
 *
 * Usage: node scripts/upgrade-access-audit.mjs
 * Prereq: `npm run build` has run. Exit 1 on any failure.
 *
 * HARNESS HYGIENE (see scripts/harness-hygiene.mjs): pid-derived port in
 * the 5100 block (PD_UPGRADE_PORT pinnable); preflight refusal; boot
 * identity asserted; teardown proves the port silent; the dev store is
 * a per-run isolated directory (PD_DEVDB_DIR).
 */
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import {
  acquireBatteryLocks,
  assertBootIdentity,
  assertPortSilent,
  batteryPort,
  cleanupStoreDir,
  hygienePreflight,
  isolatedStoreDir,
} from "./harness-hygiene.mjs";

const CK = "cook" + "ie";
const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STORE_DIR = isolatedStoreDir("upgrade-access");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const PORT = batteryPort("PD_UPGRADE_PORT", 5100, 97);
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
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const CERTS = ["ff1", "emt", "ff2", "fi1", "fi2", "cfi"];
const ent = (productSlug, extra = {}) => ({
  id: `unit-${productSlug}`,
  userId: "unit-user",
  productSlug,
  source: "purchase",
  orderId: `unit-order-${productSlug}`,
  startsAt: "2026-01-01T00:00:00.000Z",
  expiresAt: null,
  ...extra,
});

// ---------------------------------------------------------------------------
// Phase 1 — unit
// ---------------------------------------------------------------------------
console.log("== Phase 1: entitlements + library purchaseGate unit ==");
{
  const outDir = mkdtempSync(path.join(tmpdir(), "pd-upgrade-"));
  try {
    execFileSync(
      path.join(WEBAPP, "node_modules", ".bin", "tsc"),
      [
        path.join(WEBAPP, "lib", "entitlements.ts"),
        path.join(WEBAPP, "lib", "library.ts"),
        "--outDir", outDir,
        "--module", "commonjs",
        "--target", "es2022",
        "--skipLibCheck",
      ],
      { stdio: "pipe" },
    );
    const require = createRequire(import.meta.url);
    const en = require(path.join(outDir, "entitlements.js"));
    const lib = require(path.join(outDir, "library.js"));
    const prod = require(path.join(outDir, "products.js"));
    const P = (slug) => prod.productBySlug(slug);
    const gate = (slugs, slug) => lib.purchaseGate(slugs.map((s) => ent(s)), P(slug));

    // H4-01 — the predicate honors the upgrade slug, per cert, exactly.
    for (const c of CERTS) {
      check(
        en.canAccessSystem([ent(`${c}-system-upgrade`)], c) === true,
        `${c}: an upgrade entitlement OPENS its own Exam System`,
      );
      const other = CERTS.find((x) => x !== c);
      check(
        en.canAccessSystem([ent(`${c}-system-upgrade`)], other) === false,
        `${c}: the upgrade opens no other cert's system`,
      );
      check(
        en.canAccessSystem([ent(`${c}-guide`)], c) === false,
        `${c}: the guide alone still does not open the system`,
      );
    }
    check(en.canAccessSystem([], "fi1") === false, "no entitlements → no system access");

    // The ladder map is exactly the seven ruled rungs.
    const rungs = en.LADDER_RUNGS;
    check(Object.keys(rungs).length === 7, "LADDER_RUNGS carries exactly 7 rungs", `got ${Object.keys(rungs).length}`);
    for (const c of CERTS) {
      check(
        eq(rungs[`${c}-system-upgrade`], { prerequisite: `${c}-guide`, delivers: `${c}-system` }),
        `${c}-system-upgrade rung: prerequisite ${c}-guide → delivers ${c}-system`,
      );
    }
    check(
      eq(rungs["fi2-guide-upgrade"], { prerequisite: "fi1-guide", delivers: "fi2-guide" }),
      "fi2-guide-upgrade rung: prerequisite fi1-guide → delivers fi2-guide",
    );
    check(en.ladderRung("fi1-guide") === null && en.ladderRung("plus-3mo") === null, "non-ladder slugs are not rungs");

    // purchaseGate — nobody owns anything.
    for (const slug of Object.keys(rungs)) {
      const g = gate([], slug);
      check(
        g.state === "ladder-locked" && g.prerequisiteSlug === rungs[slug].prerequisite,
        `no entitlements: ${slug} is ladder-locked behind ${rungs[slug].prerequisite}`,
      );
    }
    check(gate([], "fi1-guide").state === "open", "no entitlements: a plain packet is a normal purchase");
    check(gate([], "all-access").state === "open", "no entitlements: All-Access is a normal purchase");

    // purchaseGate — owners.
    check(eq(gate(["fi1-guide"], "fi1-guide"), { state: "owned", via: null }), "direct owner: owned, no via");
    check(gate(["fi1-guide"], "fi1-system-upgrade").state === "open", "guide owner: own upgrade is purchasable");
    check(gate(["fi1-guide"], "fi2-guide-upgrade").state === "open", "FI-I guide owner: the $39 FI-II guide rung is purchasable");
    check(gate(["fi1-guide"], "ff1-system-upgrade").state === "ladder-locked", "guide owner: another cert's upgrade stays locked");
    const expiredGuide = lib.purchaseGate(
      [ent("fi1-guide", { expiresAt: "2020-01-01T00:00:00.000Z" })],
      P("fi1-system-upgrade"),
    );
    check(expiredGuide.state === "ladder-locked", "an EXPIRED guide does not unlock the rung");

    const gb = gate(["guides-bundle"], "fi1-guide");
    check(gb.state === "owned" && gb.via === P("guides-bundle").name, "Guides Bundle owner: FI-I guide is Yours — via the bundle");
    check(gate(["guides-bundle"], "fi1-system-upgrade").state === "open", "Guides Bundle owner: the FI-I upgrade rung unlocks (prerequisite covered)");
    check(gate(["guides-bundle"], "fi2-system-upgrade").state === "open", "Guides Bundle owner: the FI-II upgrade rung unlocks too");
    check(gate(["guides-bundle"], "ff1-system-upgrade").state === "ladder-locked", "Guides Bundle owner: the FF-I rung stays locked");

    const track = gate(["career-track"], "fi2-system");
    check(track.state === "owned" && track.via === P("career-track").name, "Career Track owner: FI-II system is Yours — via the Track");
    const trackRung = gate(["career-track"], "fi1-system-upgrade");
    check(trackRung.state === "owned" && trackRung.via === P("career-track").name, "Career Track owner: the FI-I upgrade would re-sell held content → owned via the Track");

    const kit2 = gate(["fi2-exam-room-kit"], "fi2-guide");
    check(kit2.state === "owned" && kit2.via === P("fi2-exam-room-kit").name, "FI-II Kit owner: the guide is Yours — via the Kit (H4-04)");
    const kit2s = gate(["fi2-exam-room-kit"], "fi2-system");
    check(kit2s.state === "owned" && kit2s.via === P("fi2-exam-room-kit").name, "FI-II Kit owner: the system is Yours — via the Kit (H4-04)");
    const kit1 = gate(["ff1-exam-room-kit"], "ff1-guide");
    check(kit1.state === "owned" && kit1.via === P("ff1-exam-room-kit").name, "FF-I Kit owner: the guide is Yours — via the Kit (H4-04)");
    const kit1s = gate(["ff1-exam-room-kit"], "ff1-system");
    check(kit1s.state === "owned" && kit1s.via === P("ff1-exam-room-kit").name, "FF-I Kit owner: the system is Yours — via the Kit (H4-04)");

    const vb = gate(["emt-voucher-bundle"], "emt-system");
    check(vb.state === "owned" && vb.via === P("emt-voucher-bundle").name, "Voucher Bundle owner: the EMT system is Yours — via the bundle");
    // Integrity Audit (Oct 20, 2026): a crew pack covers NOTHING for
    // the buyer's own account — seats belong to the named holders and
    // are granted into their accounts at activation. The pack owner
    // can still buy a system for themselves, and coveringSlug never
    // reports crew coverage.
    check(gate(["crew-5"], "cfi-system").state === "open", "Crew owner: a system is NOT covered by the pack (seats are other people's) — buy stays open");
    check(gate(["crew-10"], "emt-system").state === "open", "Crew-10 owner: same — no self-coverage from the pack");
    check(lib.coveringSlug("cfi-system", new Set(["crew-5"])) === null, "coveringSlug: crew-5 covers no system slug");

    // H4-05 — All-Access is the pinned snapshot of 12.
    check(
      eq([...lib.ALL_ACCESS_PACKET_SLUGS].sort(), [
        "cfi-guide", "cfi-system", "emt-guide", "emt-system", "ff1-guide", "ff1-system",
        "ff2-guide", "ff2-system", "fi1-guide", "fi1-system", "fi2-guide", "fi2-system",
      ].sort()),
      "ALL_ACCESS_PACKET_SLUGS is exactly the ruled 12 packets",
    );
    check(
      lib.coveringSlug("fi2-guide-upgrade", new Set(["all-access"])) === null &&
        CERTS.every((c) => lib.coveringSlug(`${c}-system-upgrade`, new Set(["all-access"])) === null),
      "All-Access absorbs NO ladder rung (the kind-filter leak is pinned shut)",
    );
    const aa = gate(["all-access"], "cfi-guide");
    check(aa.state === "owned" && aa.via === P("all-access").name, "All-Access owner: every packet is Yours — via All-Access");
    const aaRung = gate(["all-access"], "fi2-guide-upgrade");
    check(aaRung.state === "owned" && aaRung.via === P("all-access").name, "All-Access owner: the $39 rung would re-sell a held guide → owned via All-Access");
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------------------
// Phase 2 — HTTP end-to-end on the dev store
// ---------------------------------------------------------------------------
console.log("== Phase 2: upgrade opens the system + ladder backstop over HTTP (dev store) ==");

// L1-01 cure (Oct 19, 2026): the webhook grants SOLELY from the paid
// variant id — every delivery below carries the variant for its slug, as
// a real LS order would, with custom_data kept in agreement. Test ids
// are assigned per slug here and handed to the server at boot via
// NEXT_PUBLIC_LS_VARIANTS (read server-side at runtime).
const VARIANT_IDS = {};
{
  let nextId = 730100;
  for (const c of CERTS) {
    VARIANT_IDS[`${c}-guide`] = String(nextId++);
    VARIANT_IDS[`${c}-system-upgrade`] = String(nextId++);
  }
  VARIANT_IDS["fi2-guide-upgrade"] = String(nextId++);
}
const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  LEMONSQUEEZY_WEBHOOK_SECRET: "",
  GATE_ENABLED: "0",
  NEXT_PUBLIC_LS_VARIANTS: JSON.stringify(VARIANT_IDS),
};
const readDb = () =>
  fs.existsSync(DEV_DB) ? JSON.parse(fs.readFileSync(DEV_DB, "utf8")) : { orders: [], entitlements: {} };
const b64url = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
const stamp = Date.now();

async function call(method, p, opts = {}) {
  const res = await fetch(`${BASE}${p}`, {
    method,
    headers: {
      ...(opts.body !== undefined ? { "content-type": "application/json" } : {}),
      ...(opts[CK] ? { [CK]: opts[CK] } : {}),
    },
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  const text = await res.text();
  let data = {};
  try {
    data = JSON.parse(text);
  } catch {
    /* HTML pages — text checks apply */
  }
  return { status: res.status, data, text };
}
const webhook = (email, orderId, slug, total) =>
  call("POST", "/api/webhooks/lemonsqueezy", {
    body: {
      meta: { event_name: "order_created", custom_data: { product_slug: slug } },
      data: {
        id: 987100,
        attributes: {
          user_email: email,
          identifier: orderId,
          total,
          status: "paid",
          first_order_item: { variant_id: Number(VARIANT_IDS[slug]) },
        },
      },
    },
  });
async function register(email) {
  const res = await call("POST", "/api/dev/register", { body: { email, displayName: "Upgrade Audit" } });
  if (res.status !== 200 || !res.data.userId) throw new Error(`register ${email} → ${res.status}`);
  return res.data.userId;
}
/** The browser's view after the dev entitlement sync: session cookie +
 *  the pd_ent cookie the /api/dev/entitlements rows produce. */
async function syncHeader(email, browserId) {
  const session = ["pd" + "_session", b64url({ id: browserId, email })].join("=");
  const res = await call("GET", "/api/dev/entitlements", { [CK]: session });
  const ents = res.data.entitlements ?? [];
  return session + "; " + ["pd" + "_ent", b64url(ents)].join("=");
}
function firstSingleId(cert) {
  const bank = JSON.parse(fs.readFileSync(path.join(WEBAPP, "data", "questions", `${cert}.json`), "utf8"));
  // Single-answer items only: TEI items carry a `type` and the -1
  // answerIndex sentinel (lib/tei.ts) — excluded on both markers.
  const q = bank.find((x) => typeof x.answerIndex === "number" && x.answerIndex >= 0 && !x.type);
  return q?.id;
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

let server = null;
acquireBatteryLocks(WEBAPP, "upgrade-access");
await hygienePreflight([PORT], "set PD_UPGRADE_PORT to a free port");
try {
  server = startServer(CLEAN_ENV);
  const up = await waitReady();
  check(up, "server up (dev store)");
  assertBootIdentity(server, up, "upgrade-access");

  // --- the headline cure, per cert: guide → upgrade → the system OPENS ---
  for (const c of CERTS) {
    const email = `upg-${c}-${stamp}@example.com`;
    const browserId = `upg-browser-${c}-${stamp}`;
    const mirrorId = await register(email);
    const g = await webhook(email, `upg-guide-${c}-${stamp}`, `${c}-guide`, 5900);
    check(g.data.granted === true, `${c}: guide purchase grants`);
    const u = await webhook(email, `upg-upg-${c}-${stamp}`, `${c}-system-upgrade`, 6900);
    check(u.data.granted === true, `${c}: guide owner's upgrade purchase grants (the ladder fence passes an owner)`);
    const db = readDb();
    const rows = (db.entitlements[mirrorId] ?? []).map((e) => e.productSlug);
    check(rows.includes(`${c}-guide`) && rows.includes(`${c}-system-upgrade`), `${c}: both entitlements are on the buyer's account`);
    const hdr = await syncHeader(email, browserId);
    const page = await call("GET", `/practice/${c}/system`, { [CK]: hdr });
    check(page.status === 200 && !page.text.includes("locknote"), `${c}: the Exam System page OPENS for the upgrade buyer (no lock note)`);
    check(page.text.includes("full bank"), `${c}: the page serves the full bank`);
    const runs = await call("GET", `/api/runs?cert=${c}&mode=system`, { [CK]: hdr });
    check(runs.status === 200, `${c}: run-state read passes the system gate`, `got ${runs.status}`);
    const qid = firstSingleId(c);
    check(!!qid, `${c}: bank yields a single-answer item for the grade probe`);
    const grade = await call("POST", "/api/grade", {
      [CK]: hdr,
      body: { cert: c, mode: "system", answers: [{ questionId: qid, chosen: 0 }], submissionId: `upg-sub-${c}-${stamp}` },
    });
    check(grade.status === 200 && typeof grade.data.pct === "number", `${c}: a system run GRADES for the upgrade buyer`, `got ${grade.status}`);
  }

  // --- the backstop: an upgrade bought without the guide is refused ---
  const emailB = `upg-bad-${stamp}@example.com`;
  const browserB = `upg-browser-bad-${stamp}`;
  const mirrorB = await register(emailB);
  const badOrder = `upg-bad-fi1-${stamp}`;
  const refused = await webhook(emailB, badOrder, "fi1-system-upgrade", 6900);
  check(refused.data.granted === false, "backstop: a non-owner's paid upgrade order is REFUSED (granted:false)");
  let db = readDb();
  check(
    !(db.entitlements[mirrorB] ?? []).some((e) => e.productSlug === "fi1-system-upgrade"),
    "backstop: NO upgrade entitlement was written for the non-owner",
  );
  const heldRow = db.orders.find((o) => o.id === badOrder);
  check(
    !!heldRow && heldRow.status === "held_ladder_prerequisite" && heldRow.userId === mirrorB,
    "backstop: the paid order is recorded HELD on the buyer's own account (visible, reconcilable)",
    heldRow ? `status=${heldRow.status}` : "no order row",
  );
  const hdrB = await syncHeader(emailB, browserB);
  const lockedPage = await call("GET", "/practice/fi1/system", { [CK]: hdrB });
  check(lockedPage.text.includes("locknote"), "backstop: the refused buyer's system page stays locked");
  const lockedRuns = await call("GET", "/api/runs?cert=fi1&mode=system", { [CK]: hdrB });
  check(lockedRuns.status === 403, "backstop: run-state read refuses the non-owner (403)");
  const lockedGrade = await call("POST", "/api/grade", {
    [CK]: hdrB,
    body: { cert: "fi1", mode: "system", answers: [{ questionId: firstSingleId("fi1"), chosen: 0 }], submissionId: `upg-sub-bad-${stamp}` },
  });
  check(lockedGrade.status === 403, "backstop: grading refuses the non-owner (403)");

  const redelivered = await webhook(emailB, badOrder, "fi1-system-upgrade", 6900);
  check(redelivered.data.granted === false, "backstop: redelivery of the refused order grants nothing (sticky)");
  const guideB = await webhook(emailB, `upg-guide-b-${stamp}`, "fi1-guide", 5900);
  check(guideB.data.granted === true, "backstop buyer then buys the guide — granted");
  const revived = await webhook(emailB, badOrder, "fi1-system-upgrade", 6900);
  check(revived.data.granted === false, "backstop: completing the ladder does NOT revive the held order (reconciliation is a named human act)");
  db = readDb();
  check(
    !(db.entitlements[mirrorB] ?? []).some((e) => e.orderId === badOrder),
    "backstop: still no entitlement carries the held order id",
  );
  const freshUpgrade = await webhook(emailB, `upg-upg-b-${stamp}`, "fi1-system-upgrade", 6900);
  check(freshUpgrade.data.granted === true, "backstop: a NEW upgrade order after the guide purchase grants");
  const hdrB2 = await syncHeader(emailB, browserB);
  const openedPage = await call("GET", "/practice/fi1/system", { [CK]: hdrB2 });
  check(openedPage.status === 200 && !openedPage.text.includes("locknote"), "backstop: after the ladder is completed honestly, the system opens");

  // --- the $39 rung: refused for a stranger, granted to the FI-I owner ---
  const emailC = `upg-c-${stamp}@example.com`;
  await register(emailC);
  const refused39 = await webhook(emailC, `upg-39-bad-${stamp}`, "fi2-guide-upgrade", 3900);
  check(refused39.data.granted === false, "$39 rung: refused for an account with no FI-I guide");
  db = readDb();
  const held39 = db.orders.find((o) => o.id === `upg-39-bad-${stamp}`);
  check(!!held39 && held39.status === "held_ladder_prerequisite", "$39 rung: the refused order is recorded held");
  const emailD = `upg-d-${stamp}@example.com`;
  await register(emailD);
  await webhook(emailD, `upg-guide-d-${stamp}`, "fi1-guide", 5900);
  const granted39 = await webhook(emailD, `upg-39-ok-${stamp}`, "fi2-guide-upgrade", 3900);
  check(granted39.data.granted === true, "$39 rung: granted to the FI-I guide owner");
} finally {
  await stopServer(server);
  try {
    await assertPortSilent(PORT, "upgrade-access");
  } catch (e) {
    hygieneFatal = e;
  }
  cleanupStoreDir(STORE_DIR);
}

console.log(`\nUPGRADE-ACCESS AUDIT: ${passed} passed, ${failed} failed`);
if (hygieneFatal) {
  console.error(hygieneFatal.message);
  process.exit(1);
}
if (failures.length) {
  console.log("failures:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
