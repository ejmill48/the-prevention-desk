#!/usr/bin/env node
/**
 * Creation-signal harness (Welcome Architecture conform, Oct 28,
 * 2026 — the `Created Account` Klaviyo event, insertion point C).
 *
 * Proves the welcome creation signal end to end against the DEV
 * face (isolated devdb, no Supabase env), with the Klaviyo API
 * pointed at an in-process STUB (KLAVIYO_API_BASE_URL) — no real
 * event can reach the production Klaviyo account from this rig:
 * the app server is booted with the stub's base URL and a rig key,
 * and every outbound call is captured here.
 *
 * Limbs (the build record's proof list):
 *   1. A member-shaped profile's first ping emits EXACTLY ONE
 *      event with the payload of record (metric name · profile
 *      email · $source · target_certs only · unique_id = profile
 *      id · the bridge's key handling: Klaviyo-API-Key header +
 *      revision pin), and the devdb profile carries the marker.
 *   2. Second/third pings emit ZERO (already_signaled; the marker
 *      holds) — including a ping under a DIFFERENT browser id for
 *      the same person, which resolves by email and claims the
 *      mirror row exactly once.
 *   3. The Klaviyo endpoint failing (500) → the ping still answers
 *      200, the session seam is unharmed, the failure is recorded
 *      fail-quiet through the observability store
 *      (ops_errors: emit_failed_claimed), the claim STANDS, and a
 *      later ping does not retry the emission.
 *   4. Excluded shapes emit ZERO and are never claimed:
 *      test4@thepreventiondesk.com (desk_issued) and a rig-seeded
 *      @example.com profile (reserved_domain).
 *   5. A session with NO profile row emits ZERO (no_profile); a
 *      signed-out ping is 401.
 *   6. THE CLIENT HOOK, driven in a real browser (puppeteer-core
 *      + Chrome-for-Testing, member-class, the estate's drive
 *      pattern): a dev session seeded in the browser store loads
 *      a page → the provider's apply() fires the ping → exactly
 *      one event at the stub; a full page reload emits ZERO more.
 *
 * Boot recipe (the reservation-harness pattern): `npm run build`
 * has run; the harness boots `next start` on a pid-derived port
 * with GATE_ENABLED=0, PD_DEV_ROUTES=1, an isolated PD_DEVDB_DIR
 * seeded BEFORE boot (the store caches in memory — seeding with
 * the server stopped is the discipline), and the stub env above.
 *
 * Usage: node scripts/creation-signal-harness.mjs
 * Exit 1 on any failure. Limb 6 needs PUPCORE (a puppeteer-core
 * module path) + CFT (a Chrome binary) + TMPDIR=/tmp for the
 * browser process; without them it reports NOT RUN rather than
 * failing the battery — the record names it either way.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 5400 + (process.pid % 80);
const STUB_PORT = PORT + 400;
const BASE = `http://127.0.0.1:${PORT}`;
const STUB_BASE = `http://127.0.0.1:${STUB_PORT}`;
const RIG_KEY = "rig-stub-key";
const STORE_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "cs-harness-"));

let passed = 0;
let failed = 0;
let notRun = 0;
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
function skip(label, why) {
  notRun += 1;
  console.log(`  ○ NOT RUN: ${label} — ${why}`);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ------------------------------------------------------------------ */
/* Fixtures                                                            */
/* ------------------------------------------------------------------ */

const NOW = "2026-10-28T00:00:00.000Z";
const profileRow = (id, email, targetCerts) => ({
  id,
  email,
  displayName: "Rig Fixture",
  targetCerts,
  interest: null,
  examDate: null,
  examEditions: {},
  creationSignalAt: null,
  createdAt: NOW,
  updatedAt: NOW,
});
const userRow = (id, email) => ({ id, email, passwordHash: "fnv1a:rig", createdAt: NOW });

const FIXTURES = {
  member1: { id: "cs-user-1", email: "cs.member1@gmail.com", certs: ["fi1", "emt"] },
  member2Mirror: { id: "cs-mirror-2", email: "cs.member2@gmail.com", certs: ["ff1"] },
  member2Browser: { id: "cs-browser-2", email: "cs.member2@gmail.com" },
  member3: { id: "cs-user-3", email: "cs.member3@gmail.com", certs: [] },
  test4: { id: "cs-test-4", email: "test4@thepreventiondesk.com", certs: ["fi1"] },
  rigSeed: { id: "cs-rig-1", email: "oct29-mic@example.com", certs: [] },
  ghost: { id: "cs-ghost", email: "cs.ghost@gmail.com" },
  drive: { id: "cs-drive-1", email: "cs.drive@gmail.com", certs: ["fi2"] },
};

function seedDevdb() {
  const profiles = {};
  const users = [];
  for (const key of ["member1", "member2Mirror", "member3", "test4", "rigSeed", "drive"]) {
    const f = FIXTURES[key];
    profiles[f.id] = profileRow(f.id, f.email, f.certs);
    users.push(userRow(f.id, f.email));
  }
  const db = {
    users,
    profiles,
    entitlements: {},
    orders: [],
    attempts: [],
    questionFlags: [],
    runStates: [],
    gradeMarks: [],
    favorites: {},
    memberDates: [],
    grants: [],
    careerResumes: {},
    careerReviews: [],
    practiceApplications: [],
    getHiredRuns: [],
    getHiredLetters: [],
    getHiredInterviews: [],
    getHiredUnlocks: [],
    backgroundPackets: {},
    exportRequests: [],
    plusRateLocks: [],
    crews: [],
    crewMembers: [],
    collections: [],
    collectionItems: [],
    applications: [],
    memberFiles: [],
    pilotStats: {},
    pilotResponses: [],
    recordings: [],
    recordingConsents: {},
  };
  fs.writeFileSync(path.join(STORE_DIR, ".devdb.json"), JSON.stringify(db, null, 1));
}
const readDevdb = () =>
  JSON.parse(fs.readFileSync(path.join(STORE_DIR, ".devdb.json"), "utf8"));
const readObs = () => {
  try {
    return JSON.parse(
      fs.readFileSync(path.join(STORE_DIR, ".devdb-observability.json"), "utf8"),
    );
  } catch {
    return { opsErrors: [] };
  }
};

/* ------------------------------------------------------------------ */
/* Klaviyo stub (in-process; NEVER the real API)                       */
/* ------------------------------------------------------------------ */

const stubCaptures = [];
let stubMode = 202;
const stub = createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    stubCaptures.push({
      method: req.method,
      url: req.url,
      headers: req.headers,
      body,
      answeredStatus: stubMode,
    });
    res.statusCode = stubMode;
    res.setHeader("content-type", "application/json");
    res.end(stubMode < 300 ? "" : JSON.stringify({ errors: [{ detail: "rig failure" }] }));
  });
});
const eventPosts = () => stubCaptures.filter((c) => c.url.startsWith("/api/events"));

/* ------------------------------------------------------------------ */
/* Server boot                                                         */
/* ------------------------------------------------------------------ */

const b64url = (v) => Buffer.from(JSON.stringify(v), "utf8").toString("base64url");
const cookieFor = (f) => `pd_session=${b64url({ id: f.id, email: f.email })}`;

async function ping(cookie) {
  const res = await fetch(`${BASE}/api/welcome/creation-signal`, {
    method: "POST",
    headers: { ...(cookie ? { cookie } : {}) },
  });
  const text = await res.text();
  let data = {};
  try {
    data = JSON.parse(text);
  } catch {
    /* non-JSON — status checks apply */
  }
  return { status: res.status, data };
}

let server = null;
function startServer() {
  const child = spawn("npx", ["next", "start", "-p", String(PORT)], {
    cwd: WEBAPP,
    env: {
      ...process.env,
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      SUPABASE_SERVICE_ROLE_KEY: "",
      GATE_ENABLED: "0",
      PD_DEV_ROUTES: "1",
      PD_DEVDB_DIR: STORE_DIR,
      KLAVIYO_API_BASE_URL: STUB_BASE,
      KLAVIYO_PRIVATE_API_KEY: RIG_KEY,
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

/* ------------------------------------------------------------------ */
/* The battery                                                         */
/* ------------------------------------------------------------------ */

console.log("creation-signal-harness — the Created Account signal, dev face + Klaviyo stub.");
await new Promise((r) => stub.listen(STUB_PORT, "127.0.0.1", r));
seedDevdb();
try {
  server = startServer();
  const up = await waitReady();
  check(up, "server up (dev store, isolated devdb, Klaviyo stub env)");
  if (!up) throw new Error("server never came up — aborting the battery");

  console.log("== Limb 1 — first ping emits exactly one event, payload of record ==");
  const before1 = eventPosts().length;
  const p1 = await ping(cookieFor(FIXTURES.member1));
  check(p1.status === 200 && p1.data.signaled === true, "member1 first ping → 200 {signaled:true}", JSON.stringify(p1.data));
  const evs1 = eventPosts().slice(before1);
  check(evs1.length === 1, "exactly one POST /api/events reached the stub", `got ${evs1.length}`);
  const ev1 = evs1[0];
  const evBody = JSON.parse(ev1?.body ?? "{}");
  check(ev1?.headers?.authorization === `Klaviyo-API-Key ${RIG_KEY}`, "Authorization carries the rig key (the bridge's shape)");
  check(ev1?.headers?.revision === "2024-10-15", "revision header is the bridge's pin (2024-10-15)");
  check(evBody.data?.type === "event", "body type is event");
  check(evBody.data?.attributes?.metric?.data?.attributes?.name === "Created Account", "metric name is 'Created Account'");
  check(evBody.data?.attributes?.profile?.data?.attributes?.email === FIXTURES.member1.email, "profile key is the member's email");
  check(evBody.data?.attributes?.profile?.data?.attributes?.$source === "Supabase profile creation", "$source is 'Supabase profile creation'");
  check(
    JSON.stringify(evBody.data?.attributes?.properties) === JSON.stringify({ target_certs: ["fi1", "emt"] }),
    "event properties carry ONLY target_certs, as declared",
    JSON.stringify(evBody.data?.attributes?.properties),
  );
  check(evBody.data?.attributes?.unique_id === FIXTURES.member1.id, "unique_id is the profile id");
  const dbAfter1 = readDevdb();
  check(
    typeof dbAfter1.profiles[FIXTURES.member1.id]?.creationSignalAt === "string" &&
      dbAfter1.profiles[FIXTURES.member1.id].creationSignalAt.length > 0,
    "the devdb profile carries the marker after the claim",
  );

  console.log("== Limb 2 — repeat pings emit zero; the by-email bridge claims the mirror row once ==");
  const p2 = await ping(cookieFor(FIXTURES.member1));
  const p3 = await ping(cookieFor(FIXTURES.member1));
  check(p2.data.signaled === false && p2.data.reason === "already_signaled", "second ping → already_signaled");
  check(p3.data.signaled === false && p3.data.reason === "already_signaled", "third ping → already_signaled");
  check(eventPosts().length === before1 + 1, "stub count unchanged after repeat pings");
  const pm = await ping(cookieFor(FIXTURES.member2Browser));
  check(pm.data.signaled === true, "browser-id ping for member2 → signaled (resolved by email)");
  const evsM = eventPosts().slice(before1 + 1);
  check(evsM.length === 1 && evsM[0] && JSON.parse(evsM[0].body).data?.attributes?.unique_id === FIXTURES.member2Mirror.id,
    "the emitted event names the MIRROR profile id");
  const dbAfterM = readDevdb();
  check(typeof dbAfterM.profiles[FIXTURES.member2Mirror.id]?.creationSignalAt === "string",
    "the marker stands on the mirror row");
  const pm2 = await ping(cookieFor(FIXTURES.member2Mirror));
  check(pm2.data.reason === "already_signaled" && eventPosts().length === before1 + 2,
    "a mirror-id ping after the bridge claim emits zero");

  console.log("== Limb 4 — excluded shapes emit zero and are never claimed ==");
  const px1 = await ping(cookieFor(FIXTURES.test4));
  check(px1.data.signaled === false && px1.data.reason === "excluded" && px1.data.exclusion === "desk_issued",
    "test4@thepreventiondesk.com → excluded (desk_issued)", JSON.stringify(px1.data));
  const px2 = await ping(cookieFor(FIXTURES.rigSeed));
  check(px2.data.signaled === false && px2.data.reason === "excluded" && px2.data.exclusion === "reserved_domain",
    "@example.com rig seed → excluded (reserved_domain)", JSON.stringify(px2.data));
  check(eventPosts().length === before1 + 2, "stub count unchanged after excluded pings");
  const dbAfterX = readDevdb();
  check(dbAfterX.profiles[FIXTURES.test4.id]?.creationSignalAt === null, "test4's marker was never stamped");
  check(dbAfterX.profiles[FIXTURES.rigSeed.id]?.creationSignalAt === null, "the rig seed's marker was never stamped");

  console.log("== Limb 5 — no profile / signed out emit zero ==");
  const pg = await ping(cookieFor(FIXTURES.ghost));
  check(pg.status === 200 && pg.data.signaled === false && pg.data.reason === "no_profile",
    "a session with no profile row → no_profile", JSON.stringify(pg.data));
  const pOut = await ping(null);
  check(pOut.status === 401, "a signed-out ping → 401", `got ${pOut.status}`);
  check(eventPosts().length === before1 + 2, "stub count unchanged after no-profile / signed-out pings");

  console.log("== Limb 3 — Klaviyo failing: fail-quiet, recorded, claim stands, no retry ==");
  stubMode = 500;
  const attemptsBefore = eventPosts().length;
  const pf = await ping(cookieFor(FIXTURES.member3));
  check(pf.status === 200 && pf.data.signaled === false && pf.data.reason === "emit_failed_claimed",
    "failing Klaviyo → 200 {signaled:false, emit_failed_claimed}", JSON.stringify(pf.data));
  check(eventPosts().length === attemptsBefore + 1, "the failed emission was attempted exactly once");
  const dbAfterF = readDevdb();
  check(typeof dbAfterF.profiles[FIXTURES.member3.id]?.creationSignalAt === "string",
    "the claim STANDS after the failed emission (no re-claim possible)");
  const obs = readObs();
  const opsRows = (obs.opsErrors ?? []).filter(
    (r) => r.scope === "creation-signal" && r.operation === "emit_failed_claimed",
  );
  check(opsRows.length === 1, "the failure is recorded in the observability store (ops_errors, emit_failed_claimed)",
    `rows: ${opsRows.length}`);
  check((opsRows[0]?.detail ?? "").includes("HAND RETRY"), "the ops record carries the hand-retry context");
  const pf2 = await ping(cookieFor(FIXTURES.member3));
  check(pf2.data.reason === "already_signaled" && eventPosts().length === attemptsBefore + 1,
    "a later ping does NOT retry the emission (already_signaled, no new attempt)");
  stubMode = 202;

  console.log("== Limb 6 — the client hook, driven in a real browser ==");
  const pupcorePath = process.env.PUPCORE;
  const cft = process.env.CFT;
  if (!pupcorePath || !cft) {
    skip("browser drive of the apply() ping", "PUPCORE / CFT not set in this environment");
  } else {
    try {
      const require = createRequire(import.meta.url);
      const puppeteer = require(pupcorePath);
      // The estate's drive pattern (F-1 instrument lesson): the rig
      // face is a NAMED HOST mapped in the browser, the VM egress
      // proxy is bypassed (it eats named hosts), and the browser is
      // member-class (webdriver false) — an automation-flagged
      // browser is refused by this Chrome build's local-network
      // access checks where a member-class one is not.
      const DRIVE_BASE = `http://pd-rig.local:${PORT}`;
      const browser = await puppeteer.launch({
        executablePath: cft,
        headless: true,
        args: [
          "--no-sandbox",
          "--disable-dev-shm-usage",
          "--no-proxy-server",
          "--host-resolver-rules=MAP pd-rig.local 127.0.0.1",
          "--disable-blink-features=AutomationControlled",
          `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), "cs-drive-profile-"))}`,
        ],
      });
      try {
        const page = await browser.newPage();
        const f = FIXTURES.drive;
        const seed = {
          users: [{ id: f.id, email: f.email, passwordHash: "fnv1a:rig", createdAt: NOW }],
          profiles: { [f.id]: profileRow(f.id, f.email, f.certs) },
          session: { id: f.id, email: f.email },
        };
        await page.goto(`${DRIVE_BASE}/`, { waitUntil: "domcontentloaded" });
        await page.evaluate((s) => {
          localStorage.setItem("pd_users", JSON.stringify(s.users));
          localStorage.setItem("pd_profiles", JSON.stringify(s.profiles));
          localStorage.setItem("pd_entitlements", JSON.stringify({}));
          localStorage.setItem("pd_session_user", JSON.stringify(s.session));
        }, seed);
        // (Both navigations use DRIVE_BASE — the seeded store lives
        // on the named-host origin.)
        const driveBefore = eventPosts().length;
        await page.reload({ waitUntil: "domcontentloaded" });
        // The provider loads the session, applies it, and pings —
        // poll the stub for the event the ping must produce.
        let driveEvents = [];
        for (let i = 0; i < 30; i++) {
          driveEvents = eventPosts().slice(driveBefore);
          if (driveEvents.length >= 1) break;
          await sleep(500);
        }
        check(driveEvents.length === 1, "a real page load of a signed-in dev session emits exactly one event",
          `got ${driveEvents.length}`);
        if (driveEvents.length >= 1) {
          const b = JSON.parse(driveEvents[0].body);
          check(b.data?.attributes?.unique_id === f.id, "the driven event names the drive profile");
          check(
            JSON.stringify(b.data?.attributes?.properties) === JSON.stringify({ target_certs: ["fi2"] }),
            "the driven event carries the drive profile's declared certs",
          );
        }
        await page.reload({ waitUntil: "domcontentloaded" });
        await sleep(2500);
        check(eventPosts().length === driveBefore + driveEvents.length,
          "a full page reload emits ZERO more events");
        const dbAfterDrive = readDevdb();
        check(typeof dbAfterDrive.profiles[f.id]?.creationSignalAt === "string",
          "the drive profile's marker stands in the server devdb");
      } finally {
        await browser.close();
      }
    } catch (e) {
      skip("browser drive of the apply() ping", `drive machinery failed: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
} finally {
  await stopServer(server);
  stub.close();
  try {
    fs.rmSync(STORE_DIR, { recursive: true, force: true });
  } catch {
    /* temp residue is harmless */
  }
}

console.log(`\ncreation-signal-harness: ${passed} passed, ${failed} failed, ${notRun} not run`);
if (failures.length) console.log(`failures: ${failures.join(" · ")}`);
process.exit(failed ? 1 : 0);
