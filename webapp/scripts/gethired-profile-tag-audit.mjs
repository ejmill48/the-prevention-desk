#!/usr/bin/env node
/**
 * Get Hired profile-completion Passport Tag audit (2026-10-19) —
 * Addendum B §B1 / Eric's Addendum 3 ("Get one when you make a
 * complete profile"), proven end to end on the dev store:
 *
 *  UNIT (lib/gethired.server.ts compiled standalone, isolated store
 *  seeded on disk before the seam loads):
 *    · each single checklist item missing → NO grant, and the missing
 *      item is named (4 cases: display name · career target · resume
 *      document · resume substance — the substance case saves the
 *      untouched EMPTY document, proving a saved-but-empty turn-in
 *      passes the document item's letter and fails substance);
 *    · completion via the outline OR-branch (contact basics + one
 *      certification entry, assembled text well under 300 chars)
 *      grants exactly 1 "profile" row; completion via a ≥300-char
 *      draft with an empty outline grants too (the text branch);
 *    · a second ensure never re-grants; a REVOKED profile row still
 *      counts as the once-per-account marker (no re-grant);
 *    · spend the tag through consumeUnlock (the run-submit seam) →
 *      the profile row is the one spent; completing again after the
 *      spend grants NOTHING (exactly 1 profile row, consumed);
 *    · delete the resume document after earning → the tag STAYS
 *      (no clawback; unspent count still 1, earned still true);
 *    · member isolation: another member's completion never grants
 *      the incomplete member anything;
 *    · CONCURRENCY (double-mint race fix, Oct 19, 2026): 10 parallel
 *      ensureProfileTag calls at a just-completed member mint
 *      exactly ONE profile row — exactly one call reports granted,
 *      every call reports earned, and the loop-token count is 1.
 *      The dev store's grant is one synchronous check+insert section
 *      (grantProfileUnlockIfAbsent); production's backstop is
 *      migration 0020's partial unique index, whose violation the
 *      seam re-reads as earned.
 *  HTTP (production build, `next start` on the dev store):
 *    · a fresh member's dashboard names the missing items and holds
 *      0 tokens; saving a real resume through PUT /api/career/resume
 *      leaves only the career-target item missing;
 *    · once the target is on the stored profile (store edit cycle —
 *      the dev profile has no server update route; the file IS the
 *      dev record), the SAME dashboard response that first sees the
 *      completed checklist shows profileTag.earned AND tokenCount 1
 *      (ensure runs before access is computed);
 *    · a second dashboard hit mints nothing more: the dev-store
 *      disk census shows exactly 1 "profile" row for the member,
 *      and a second member's dashboard stays at 0 (isolation);
 *    · CONCURRENCY over HTTP: a just-completed member's FIRST
 *      dashboard read is fired 10× in parallel — every response is
 *      200 with profileTag.earned and tokenCount exactly 1, and the
 *      disk census afterwards shows exactly 1 profile row for them
 *      (2 in the whole store: theirs + the sequential member's).
 *
 * Prereq: none — the HTTP phase builds with `npx next build
 * --webpack` itself (the worktree's symlinked node_modules rule out
 * Turbopack). Usage: node scripts/gethired-profile-tag-audit.mjs
 * Exit 1 on any failure. Harness hygiene per
 * scripts/harness-hygiene.mjs: pid-derived port in the 8700 block
 * (PD_PROFILE_TAG_PORT pinnable); isolated PD_DEVDB_DIR stores for
 * BOTH phases; GATE_ENABLED=0; teardown proves the port silent.
 */
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire, Module } from "node:module";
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
const STORE_DIR = isolatedStoreDir("gethired-profile-tag");
const UNIT_STORE_DIR = isolatedStoreDir("gethired-profile-tag-unit");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const PORT = batteryPort("PD_PROFILE_TAG_PORT", 8700, 97);
const BASE = `http://127.0.0.1:${PORT}`;
let hygieneFatal = null;

let passed = 0;
let failed = 0;
const failures = [];
function check(cond, label, detail = "") {
  if (cond) { passed += 1; console.log(`  ✓ ${label}`); }
  else { failed += 1; failures.push(label); console.log(`  ✗ FAIL: ${label}${detail ? ` — ${detail}` : ""}`); }
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const stamp = Date.now();

acquireBatteryLocks(WEBAPP, "gethired-profile-tag", { treeMutation: true });

/* ===================================================================== */
/* UNIT phase — ensureProfileTag on the compiled seam                    */
/* ===================================================================== */
console.log("== Unit: profile-completion checklist + ledger (standalone compile, isolated dev store) ==");

const emptyOutline = () => ({
  fullName: "", cityState: "", phone: "", email: "",
  certifications: [], experience: [], education: [], training: "", skills: "",
});
/** Outline-complete: contact basics + ONE certification entry; the
 *  assembled text is far under 300 chars, so only the OR-branch can
 *  pass substance. */
const outlineDoc = () => ({
  outline: {
    fullName: "Casey Candidate", cityState: "", phone: "", email: "casey@example.com",
    certifications: [{ name: "EMT", issuer: "NREMT", number: "", expiry: "" }],
    experience: [], education: [], training: "", skills: "",
  },
  draftText: "",
  selfCheck: { ratings: {}, fixList: "" },
});
const LONG_DRAFT =
  "Firefighter and EMT candidate. Academy graduate with ride-along time on engine and aid car rotations, " +
  "apparatus checks, station duties, and patient care under supervision. Certifications held with issuers " +
  "and expiries listed on request. References from instructors and officers available. ".repeat(2); // >300 chars
const draftDoc = () => ({ outline: emptyOutline(), draftText: LONG_DRAFT, selfCheck: { ratings: {}, fixList: "" } });
const emptyDoc = () => ({ outline: emptyOutline(), draftText: "", selfCheck: { ratings: {}, fixList: "" } });

const profileOf = (id, email, displayName, targetCerts) => ({
  id, email, displayName, targetCerts, interest: null, examDate: null,
  examEditions: {}, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
});
const U = (name) => ({ id: `pt-u-${name}-${stamp}`, email: `pt-${name}-${stamp}@example.com` });
const uName = U("name"), uTarget = U("target"), uNoDoc = U("nodoc"), uEmpty = U("empty");
const uOutline = U("outline"), uDraft = U("draft"), uSpend = U("spend"), uDelete = U("delete");
const uRace = U("race");

// Seed the unit store ON DISK before any compiled module loads it —
// the file is the dev record, exactly as the server's store reads it.
fs.writeFileSync(path.join(UNIT_STORE_DIR, ".devdb.json"), JSON.stringify({
  users: [],
  profiles: {
    [uName.id]: profileOf(uName.id, uName.email, "   ", ["ff1"]),
    [uTarget.id]: profileOf(uTarget.id, uTarget.email, "Casey Candidate", []),
    [uNoDoc.id]: profileOf(uNoDoc.id, uNoDoc.email, "Casey Candidate", ["emt"]),
    [uEmpty.id]: profileOf(uEmpty.id, uEmpty.email, "Casey Candidate", ["emt"]),
    [uOutline.id]: profileOf(uOutline.id, uOutline.email, "Casey Candidate", ["ff1"]),
    [uDraft.id]: profileOf(uDraft.id, uDraft.email, "Casey Candidate", ["ff1"]),
    [uSpend.id]: profileOf(uSpend.id, uSpend.email, "Casey Candidate", ["ff1"]),
    [uDelete.id]: profileOf(uDelete.id, uDelete.email, "Casey Candidate", ["ff1"]),
    [uRace.id]: profileOf(uRace.id, uRace.email, "Casey Candidate", ["ff1"]),
  },
  careerResumes: {
    [uName.id]: { userId: uName.id, doc: outlineDoc() },
    [uTarget.id]: { userId: uTarget.id, doc: outlineDoc() },
    // uNoDoc: deliberately NO resume row.
    [uEmpty.id]: { userId: uEmpty.id, doc: emptyDoc() },
    [uOutline.id]: { userId: uOutline.id, doc: outlineDoc() },
    [uDraft.id]: { userId: uDraft.id, doc: draftDoc() },
    [uSpend.id]: { userId: uSpend.id, doc: outlineDoc() },
    [uDelete.id]: { userId: uDelete.id, doc: outlineDoc() },
    [uRace.id]: { userId: uRace.id, doc: outlineDoc() },
  },
}));

process.env.PD_DEVDB_DIR = UNIT_STORE_DIR;
delete process.env.NEXT_PUBLIC_SUPABASE_URL;
delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
process.env.NODE_PATH = path.join(WEBAPP, "node_modules");
Module._initPaths();

const unitOut = mkdtempSync(path.join(tmpdir(), "pd-pt-unit-"));
execFileSync(
  path.join(WEBAPP, "node_modules", ".bin", "tsc"),
  [
    path.join(WEBAPP, "lib", "gethired.server.ts"),
    "--outDir", unitOut,
    "--module", "commonjs",
    "--target", "es2022",
    "--skipLibCheck",
    "--strict",
    "--esModuleInterop",
  ],
  { stdio: "pipe" },
);
check(fs.existsSync(path.join(unitOut, "gethired.server.js")), "U0: standalone compile produced gethired.server.js");
const require = createRequire(import.meta.url);
const gh = require(path.join(unitOut, "gethired.server.js"));
const career = require(path.join(unitOut, "career.js"));
const careerServer = require(path.join(unitOut, "career.server.js"));
const M = gh.PROFILE_TAG_MISSING;
const profileRows = async (user) => (await gh.listUnlocks(user)).filter((t) => t.source === "profile");

check(career.resumeTextOf(outlineDoc()).text.trim().length < 300,
  "U0: the outline fixture's assembled text is <300 chars (the OR-branch is the only way it can pass)",
  String(career.resumeTextOf(outlineDoc()).text.trim().length));
check(gh.GH_LOOP_SOURCES.includes("profile"), "U0: \"profile\" is a loop source (GH_LOOP_SOURCES)");

// --- The 4 single-missing cases: no grant, the item named --------------
{
  const r = await gh.ensureProfileTag(uName);
  check(r.granted === false && r.earned === false && r.complete === false && eq(r.missing, [M.displayName]),
    "U1: missing display name → no grant, missing = [name] only", JSON.stringify(r.missing));
  check((await profileRows(uName)).length === 0, "U1: no profile row written");
}
{
  const r = await gh.ensureProfileTag(uTarget);
  check(r.granted === false && r.complete === false && eq(r.missing, [M.targetCerts]),
    "U2: missing career target → no grant, missing = [target] only", JSON.stringify(r.missing));
  check((await profileRows(uTarget)).length === 0, "U2: no profile row written");
}
{
  const r = await gh.ensureProfileTag(uNoDoc);
  check(r.granted === false && r.complete === false && eq(r.missing, [M.resumeDoc]),
    "U3: no saved resume document → no grant, missing = [resume document] only", JSON.stringify(r.missing));
  check((await profileRows(uNoDoc)).length === 0, "U3: no profile row written");
}
{
  const r = await gh.ensureProfileTag(uEmpty);
  check(r.granted === false && r.complete === false && eq(r.missing, [M.resumeSubstance]),
    "U4: saved-but-EMPTY document → no grant, missing = [substance] only (the doc item passes, substance fails)",
    JSON.stringify(r.missing));
  check((await profileRows(uEmpty)).length === 0, "U4: no profile row written");
}

// --- Completion grants exactly once (both substance branches) ---------
{
  const r = await gh.ensureProfileTag(uOutline);
  check(r.granted === true && r.earned === true && r.complete === true && r.missing.length === 0,
    "U5: complete profile (outline OR-branch) → granted, complete, nothing missing");
  check((await profileRows(uOutline)).length === 1, "U5: exactly 1 profile row in the ledger");
  check((await gh.unspentUnlockCount(uOutline)) === 1, "U5: the tag counts as 1 unspent loop token");
  const again = await gh.ensureProfileTag(uOutline);
  check(again.granted === false && again.earned === true && (await profileRows(uOutline)).length === 1,
    "U5: second ensure → no re-grant, still exactly 1 profile row");
}
{
  const r = await gh.ensureProfileTag(uDraft);
  check(r.granted === true && r.complete === true,
    "U6: ≥300-char draft with an EMPTY outline → granted (the assembled-text branch)");
  // The marker in ANY state blocks re-grant: revoke the row, re-ensure.
  check((await gh.revokeUnspentUnlocks(uDraft, "profile")) === 1, "U6: the profile row can be revoked (setup for marker test)");
  const again = await gh.ensureProfileTag(uDraft);
  const rows = await profileRows(uDraft);
  check(again.granted === false && again.earned === true && rows.length === 1 && !!rows[0].revokedAt,
    "U6: a REVOKED profile row is still the once-per-account marker — no second grant");
}

// --- Spend the tag, complete again → NO re-grant ------------------------
{
  const r = await gh.ensureProfileTag(uSpend);
  check(r.granted === true, "U7: spender earns the tag");
  const spent = await gh.consumeUnlock(uSpend, "pt-run-spend-1");
  check(!!spent && spent.source === "profile" && spent.consumedRunId === "pt-run-spend-1",
    "U7: consumeUnlock (the submit seam) spends the PROFILE tag");
  check((await gh.unspentUnlockCount(uSpend)) === 0, "U7: loop balance is 0 after the spend");
  const again = await gh.ensureProfileTag(uSpend);
  const rows = await profileRows(uSpend);
  check(again.granted === false && again.earned === true && rows.length === 1 && !!rows[0].consumedAt,
    "U7: profile still complete after the spend → NO re-grant (1 profile row, consumed)");
}

// --- Delete the resume after earning → the tag stays --------------------
{
  const r = await gh.ensureProfileTag(uDelete);
  check(r.granted === true, "U8: deleter earns the tag");
  check((await careerServer.deleteResumeDoc(uDelete)) === true, "U8: resume document deleted through the career seam");
  const after = await gh.ensureProfileTag(uDelete);
  check(after.earned === true && after.complete === false && after.missing.includes(M.resumeDoc),
    "U8: after deletion the checklist honestly reads incomplete — but earned stays true");
  check((await profileRows(uDelete)).length === 1 && (await gh.unspentUnlockCount(uDelete)) === 1,
    "U8: NO clawback — the banked tag is still there, unspent");
}

// --- Isolation ------------------------------------------------------------
check((await profileRows(uNoDoc)).length === 0 && (await gh.unspentUnlockCount(uNoDoc)) === 0,
  "U9: isolation — the other members' completions never granted the incomplete member anything");

// --- Concurrency: 10 parallel ensures at a just-completed member ---------
// The double-mint race: every call passes the marker check before any
// grant lands unless the grant itself is atomic. The dev store's
// grantProfileUnlockIfAbsent (check + insert in one synchronous
// section after load) is what makes exactly one of these the minter.
{
  const results = await Promise.all(
    Array.from({ length: 10 }, () => gh.ensureProfileTag(uRace)),
  );
  check(results.every((r) => r.earned === true && r.complete === true),
    "U10: 10 parallel ensureProfileTag calls — EVERY call reports earned (complete)",
    JSON.stringify(results.map((r) => [r.granted, r.earned])));
  check(results.filter((r) => r.granted === true).length === 1,
    "U10: exactly 1 of the 10 parallel calls reports granted (the minter)");
  check((await profileRows(uRace)).length === 1,
    "U10: exactly 1 profile row exists after the race");
  check((await gh.unspentUnlockCount(uRace)) === 1,
    "U10: tokenCount reflects exactly 1 (the raced tag counts once)");
}

/* ===================================================================== */
/* HTTP phase — the dashboard route over a production build              */
/* ===================================================================== */
console.log("== HTTP: dashboard profileTag over HTTP (dev store, built with --webpack) ==");

execFileSync("npx", ["next", "build", "--webpack"], {
  cwd: WEBAPP,
  env: {
    ...process.env,
    NEXT_PUBLIC_SUPABASE_URL: "",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
    SUPABASE_SERVICE_ROLE_KEY: "",
    GATE_ENABLED: "0",
  PD_DEV_ROUTES: "1",
  },
  stdio: "inherit",
});
check(fs.existsSync(path.join(WEBAPP, ".next", "BUILD_ID")), "H0: production build (--webpack) produced a BUILD_ID");

const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  PD_DEVDB_DIR: STORE_DIR,
  GATE_ENABLED: "0",
  PD_DEV_ROUTES: "1",
  CAREER_REVIEW_PROVIDER: "deterministic",
};

async function call(method, p, opts = {}) {
  const hdr = opts[CK];
  const res = await fetch(`${BASE}${p}`, {
    method,
    headers: {
      ...(opts.body !== undefined ? { "content-type": "application/json" } : {}),
      ...(hdr ? { [CK]: hdr } : {}),
    },
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  const text = await res.text();
  let data = {};
  try { data = JSON.parse(text); } catch { /* status checks still apply */ }
  return { status: res.status, data };
}
const b64url = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
async function makeUser(email) {
  const res = await call("POST", "/api/dev/register", { body: { email, displayName: "Http Casey" } });
  if (res.status !== 200) throw new Error(`register ${email} → ${res.status}`);
  const userId = res.data.userId;
  const header = ["pd" + "_session", b64url({ id: userId, email })].join("=") + "; " + ["pd" + "_ent", b64url([])].join("=");
  return { userId, email, [CK]: header };
}
const asUser = (user) => ({ [CK]: user[CK] });

const serverOutput = [];
let server = null;
function startServer() {
  const child = spawn("npx", ["next", "start", "-p", String(PORT)], {
    cwd: WEBAPP,
    env: { ...process.env, ...CLEAN_ENV },
    stdio: "pipe",
    detached: true,
  });
  child.stdout.on("data", (d) => serverOutput.push(String(d)));
  child.stderr.on("data", (d) => serverOutput.push(String(d)));
  return child;
}
async function waitReady(tries = 90) {
  for (let i = 0; i < tries; i++) {
    try { const res = await fetch(`${BASE}/`); if (res.status < 500) return true; } catch { /* not up */ }
    await sleep(1000);
  }
  return false;
}
async function stopServer(child) {
  if (!child) return;
  try { process.kill(-child.pid, "SIGTERM"); } catch { try { child.kill("SIGTERM"); } catch { /* gone */ } }
  await sleep(900);
  try { process.kill(-child.pid, "SIGKILL"); } catch { /* gone */ }
  await sleep(300);
}
const readDb = () => JSON.parse(fs.readFileSync(DEV_DB, "utf8"));
const writeDb = (db) => fs.writeFileSync(DEV_DB, JSON.stringify(db, null, 2));
async function editCycle(label, mutate) {
  await stopServer(server);
  const db = readDb();
  mutate(db);
  writeDb(db);
  server = startServer();
  const up = await waitReady();
  check(up, `server reboots after edit: ${label}`);
  assertBootIdentity(server, up, "gethired-profile-tag");
}

await hygienePreflight([PORT], "set PD_PROFILE_TAG_PORT to a free port");
try {
  server = startServer();
  const up = await waitReady();
  check(up, "server boots on the dev store");
  assertBootIdentity(server, up, "gethired-profile-tag");

  check((await call("GET", "/api/gethired")).status === 401, "H1: signed-out dashboard → 401 (no grant path)");

  const A = await makeUser(`pt-http-a-${stamp}@example.com`);
  const dashA0 = await call("GET", "/api/gethired", asUser(A));
  check(dashA0.status === 200 && dashA0.data.profileTag && dashA0.data.profileTag.earned === false && dashA0.data.profileTag.complete === false,
    "H1: fresh member — profileTag present, not earned, not complete");
  check(dashA0.data.access.tokenCount === 0, "H1: fresh member holds 0 tokens");
  check(!dashA0.data.profileTag.missing.some((m) => /name/i.test(m)) &&
        dashA0.data.profileTag.missing.some((m) => /career target/i.test(m)) &&
        dashA0.data.profileTag.missing.some((m) => /resume document/i.test(m)),
    "H1: missing names the career target + resume document (the registered name is present, so it is NOT named)",
    JSON.stringify(dashA0.data.profileTag.missing));

  // Save a real, substantive resume through the member's own route.
  const put = await call("PUT", "/api/career/resume", { ...asUser(A), body: { doc: outlineDoc() } });
  check(put.status === 200, "H2: resume saved through PUT /api/career/resume", String(put.status));
  const dashA1 = await call("GET", "/api/gethired", asUser(A));
  check(dashA1.data.profileTag.earned === false && eq(dashA1.data.profileTag.missing, [M.targetCerts]) && dashA1.data.access.tokenCount === 0,
    "H2: with the resume saved, ONLY the career target is missing — still no grant",
    JSON.stringify(dashA1.data.profileTag));

  // The dev profile's career target lands on the stored profile (the
  // file is the dev record; there is no server profile-update route).
  await editCycle("set A's targetCerts on the stored profile", (db) => {
    db.profiles[A.userId].targetCerts = ["ff1"];
  });

  const dashA2 = await call("GET", "/api/gethired", asUser(A));
  check(dashA2.data.profileTag.complete === true && dashA2.data.profileTag.earned === true && dashA2.data.profileTag.missing.length === 0,
    "H3: completed checklist → profileTag { complete, earned, missing: [] } in the dashboard response",
    JSON.stringify(dashA2.data.profileTag));
  check(dashA2.data.access.tokenCount === 1,
    "H3: the freshly earned tag is in THIS response's token count (ensure ran before access)");

  const dashA3 = await call("GET", "/api/gethired", asUser(A));
  check(dashA3.data.profileTag.earned === true && dashA3.data.access.tokenCount === 1,
    "H4: second dashboard hit → earned, token count still exactly 1");

  const B = await makeUser(`pt-http-b-${stamp}@example.com`);
  const dashB = await call("GET", "/api/gethired", asUser(B));
  check(dashB.data.profileTag.earned === false && dashB.data.access.tokenCount === 0,
    "H5: isolation — member B's completion state and balance are untouched by A's grant");

  // Disk census — the ledger rows on disk are the proof.
  const db = readDb();
  const all = db.getHiredUnlocks ?? [];
  const aProfile = all.filter((t) => t.userId === A.userId && t.source === "profile");
  check(aProfile.length === 1 && !aProfile[0].consumedAt && !aProfile[0].revokedAt,
    "H6: disk census — exactly 1 profile row for A, unspent and unrevoked");
  check(all.filter((t) => t.userId === B.userId && t.source === "profile").length === 0,
    "H6: disk census — 0 profile rows for B");
  check(all.filter((t) => t.source === "profile").length === 1,
    "H6: disk census — exactly 1 profile row in the whole store");

  // Concurrency over HTTP: member C becomes just-completed WITHOUT
  // any dashboard read (resume via the resume route, target via the
  // store edit cycle), then C's FIRST dashboard read is fired 10× in
  // parallel — the exact double-mint window from the lane critique.
  const C = await makeUser(`pt-http-c-${stamp}@example.com`);
  const putC = await call("PUT", "/api/career/resume", { ...asUser(C), body: { doc: outlineDoc() } });
  check(putC.status === 200, "H7: member C's resume saved through PUT /api/career/resume", String(putC.status));
  await editCycle("set C's targetCerts on the stored profile", (db) => {
    db.profiles[C.userId].targetCerts = ["ff1"];
  });
  const race = await Promise.all(
    Array.from({ length: 10 }, () => call("GET", "/api/gethired", asUser(C))),
  );
  check(race.every((r) => r.status === 200),
    "H7: 10 parallel first dashboard GETs — all 200",
    JSON.stringify(race.map((r) => r.status)));
  check(race.every((r) => r.data.profileTag && r.data.profileTag.earned === true),
    "H7: every parallel response reports profileTag.earned",
    JSON.stringify(race.map((r) => r.data.profileTag)));
  check(race.every((r) => r.data.access && r.data.access.tokenCount === 1),
    "H7: every parallel response's tokenCount is exactly 1",
    JSON.stringify(race.map((r) => r.data.access && r.data.access.tokenCount)));
  const dbAfter = readDb();
  const allAfter = dbAfter.getHiredUnlocks ?? [];
  check(allAfter.filter((t) => t.userId === C.userId && t.source === "profile").length === 1,
    "H7: disk census — exactly 1 profile row for C after the parallel first reads");
  check(allAfter.filter((t) => t.source === "profile").length === 2,
    "H7: disk census — exactly 2 profile rows in the whole store (A's sequential grant + C's raced grant)");
} finally {
  await stopServer(server);
  try { await assertPortSilent(PORT, "gethired-profile-tag"); } catch (e) { hygieneFatal = e; }
  cleanupStoreDir(STORE_DIR);
  cleanupStoreDir(UNIT_STORE_DIR);
}

console.log(`\ngethired-profile-tag-audit: ${passed} passed, ${failed} failed`);
if (hygieneFatal) { console.error(hygieneFatal.message); process.exit(1); }
if (failures.length) {
  console.log("failures:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
