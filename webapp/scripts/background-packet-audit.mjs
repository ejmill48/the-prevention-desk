#!/usr/bin/env node
/**
 * Background Packet Builder — INDEPENDENT RECHECK battery (2026-10-19).
 *
 * Written and run by QA & Integrity, who built none of this — nobody
 * verifies their own work. Governing record: hidden_files/Background
 * Packet Builder - Build - 2026-10-19.md (§3 privacy posture is the
 * checklist). Mirrors scripts/career-path-audit.mjs's battery pattern.
 *
 *  1. UNIT — compiles lib/packet.ts + lib/packet-fixtures.ts +
 *     lib/career.ts standalone (and lib/library.ts for the door cure):
 *       · every PACKET_FIXTURES entry reproduces its pinned
 *         completeness count and its exact sorted ruleId multiset,
 *         three runs in a row, byte-identical reports;
 *       · every CROSS_FIXTURES entry reproduces its pinned sorted
 *         cross ruleIds;
 *       · the sanitizer survives abuse (caps, unknown keys dropped,
 *         disclosures re-emitted as exactly the 5 areas in order,
 *         document checklist filtered to known boolean ids,
 *         non-objects refused);
 *       · boundary mutations of the clean-complete fixture sit on the
 *         right side of every threshold (residence gap 3 vs 4 months,
 *         job gap 6 vs 7, cert expiry this month vs last, one
 *         reference stripped of phone+email → exactly one C-REF-ROW);
 *       · the banned-language census (career.ts patterns) over every
 *         fixture's generated findings + full worksheet text is zero;
 *       · the library door cure: studyLinksFor resolves the packet
 *         door and the catalog labels the product a Tool.
 *       · NAMED DESIGN PROBE (reported, never fixed here): the
 *         trailing-employment-gap question — see the probe section.
 *
 *  2. END-TO-END — boots `next start` on an isolated dev store:
 *       · signed-out → 401 on every packet route, nothing written;
 *       · signed-in without the product → locked (owned:false, 403s);
 *       · the entitled owner round-trips a planted document
 *         byte-identically, runs the checks over the wire (gaps +
 *         cross-document contradictions), exports it, deletes it;
 *       · a second entitled member sees none of it (isolation);
 *       · account deletion purges the packet from DISK (the A-5 law);
 *       · the planted marker string NEVER appears in server output;
 *       · the products surface carries the career-tools shelf at $45.
 *
 * Prereq: `npm run build` has run. Usage: node scripts/background-packet-audit.mjs
 * Exit 1 on any failure. Harness hygiene per scripts/harness-hygiene.mjs
 * (pid-derived port in the 4700 block, PD_PACKET_PORT pinnable; isolated
 * PD_DEVDB_DIR store "background-packet"; GATE_ENABLED=0; teardown
 * proves the port silent).
 */
import { spawn } from "node:child_process";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { mkdtempSync } from "node:fs";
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
const STORE_DIR = isolatedStoreDir("background-packet");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const PORT = batteryPort("PD_PACKET_PORT", 4700, 43);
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
const clone = (o) => JSON.parse(JSON.stringify(o));
const sortedIds = (findings) => findings.map((f) => f.ruleId).sort();

// ---------------------------------------------------------------------------
// Phase 1 — unit
// ---------------------------------------------------------------------------
console.log("== Phase 1: packet.ts unit (fixtures, sanitizer, boundaries, census, doors, probe) ==");
let packet;
let fixtures;
let career;
let phase1StartPassed = passed;
let phase1StartFailed = failed;
{
  const outDir = mkdtempSync(path.join(tmpdir(), "pd-packet-"));
  execFileSync(
    path.join(WEBAPP, "node_modules", ".bin", "tsc"),
    [
      path.join(WEBAPP, "lib", "packet.ts"),
      path.join(WEBAPP, "lib", "packet-fixtures.ts"),
      path.join(WEBAPP, "lib", "career.ts"),
      "--outDir", outDir,
      "--module", "commonjs",
      "--target", "es2022",
      "--skipLibCheck",
    ],
    { stdio: "pipe" },
  );
  const require = createRequire(import.meta.url);
  packet = require(path.join(outDir, "packet.js"));
  fixtures = require(path.join(outDir, "packet-fixtures.js"));
  career = require(path.join(outDir, "career.js"));
  const TODAY = fixtures.PACKET_FIXTURE_TODAY;

  // --- 1. Packet fixtures: pinned completeness + ruleId multiset, 3× stable
  for (const fx of fixtures.PACKET_FIXTURES) {
    const reports = [0, 1, 2].map(() => packet.checkPacket(clone(fx.doc), TODAY));
    check(
      reports.every((r) => r.completeness.complete === fx.expectComplete),
      `fixture ${fx.name} → completeness ${fx.expectComplete}`,
      `got ${reports.map((r) => r.completeness.complete).join(",")}`,
    );
    check(
      reports.every((r) => eq(sortedIds(r.findings), [...fx.expectRuleIds].sort())),
      `fixture ${fx.name} → ruleIds [${fx.expectRuleIds.join(",")}]`,
      `got [${sortedIds(reports[0].findings).join(",")}]`,
    );
    check(
      eq(reports[0], reports[1]) && eq(reports[1], reports[2]),
      `fixture ${fx.name} reports byte-identical across 3 runs`,
    );
  }

  // --- 2. Cross fixtures: pinned sorted ruleIds
  for (const fx of fixtures.CROSS_FIXTURES) {
    const got = packet.crossCheckPacket(
      clone(fx.doc),
      { resume: clone(fx.resume), practice: clone(fx.practice) },
      TODAY,
    );
    check(
      eq(sortedIds(got), [...fx.expectRuleIds].sort()),
      `cross fixture ${fx.name} → ruleIds [${fx.expectRuleIds.join(",")}]`,
      `got [${sortedIds(got).join(",")}]`,
    );
  }

  // --- 3. Sanitizer abuse
  const S = packet.sanitizePacketDoc;
  check(S(null) === null, "sanitize(null) → null");
  check(S("x") === null, "sanitize(\"x\") → null");
  check(S(42) === null, "sanitize(42) → null");
  const big = S({
    identity: { legalName: "N".repeat(5000), otherNames: "", email: "", phone: "", city: "", state: "", dob: "", ssn: "000-00-0000" },
    otherInfo: "O".repeat(9000),
    bogusTopLevel: "drop me",
    residences: [{ address: "A".repeat(900), city: "", state: "", from: "", to: "", current: false, note: "", evilRowKey: 1 }],
    disclosures: [
      { area: "legal", state: "disclosed", summary: "s".repeat(4000), explanation: "e".repeat(5000) },
      { area: "bogus-area", state: "none", summary: "x", explanation: "x" },
    ],
    documents: { "photo-id": true, "dd-214": false, transcripts: "yes", "bogus-id": true },
  });
  check(big.identity.legalName.length === 120, "sanitizer caps identity.legalName at 120", String(big.identity.legalName.length));
  check(big.otherInfo.length === 4000, "sanitizer caps otherInfo at 4000", String(big.otherInfo.length));
  check(big.residences[0].address.length === 120, "sanitizer caps residence address at 120", String(big.residences[0].address.length));
  check(
    big.disclosures.find((d) => d.area === "legal").summary.length === 1500 &&
      big.disclosures.find((d) => d.area === "legal").explanation.length === 2000,
    "sanitizer caps disclosure summary 1500 / explanation 2000",
  );
  check(!("bogusTopLevel" in big), "sanitizer drops unknown top-level keys");
  check(!("evilRowKey" in big.residences[0]), "sanitizer drops unknown row keys");
  check(
    !("ssn" in big.identity) && !JSON.stringify(big).includes("000-00-0000"),
    "sanitizer drops a planted SSN-shaped field entirely (minimization, §3.2)",
  );
  check(
    eq(big.disclosures.map((d) => d.area), ["driving", "financial", "legal", "substances", "other"]),
    "disclosures re-emitted as exactly the 5 areas in order",
    big.disclosures.map((d) => d.area).join(","),
  );
  check(
    big.disclosures.find((d) => d.area === "legal").state === "disclosed" &&
      big.disclosures.filter((d) => d.state === "unanswered").length === 4,
    "known disclosure area survives; missing areas re-emitted unanswered",
  );
  const noDisc = S({ identity: {} });
  check(
    eq(noDisc.disclosures.map((d) => d.area), ["driving", "financial", "legal", "substances", "other"]) &&
      noDisc.disclosures.every((d) => d.state === "unanswered"),
    "missing disclosures payload → the 5 areas, all unanswered, in order",
  );
  const badState = S({ disclosures: [{ area: "driving", state: "maybe", summary: "", explanation: "" }] });
  check(
    badState.disclosures.find((d) => d.area === "driving").state === "unanswered",
    "invalid disclosure state coerces to unanswered",
  );
  check(
    eq(big.documents, { "photo-id": true, "dd-214": false }),
    "documents keep only known ids with boolean values",
    JSON.stringify(big.documents),
  );
  const manyRes = S({ residences: Array.from({ length: 30 }, () => ({ address: "x" })) });
  check(manyRes.residences.length === 24, "sanitizer caps residences at 24 rows", String(manyRes.residences.length));

  // --- 4. Boundary mutations of the clean-complete fixture
  const cleanFx = fixtures.PACKET_FIXTURES.find((f) => f.name === "clean-complete");
  const idsOf = (doc) => sortedIds(packet.checkPacket(doc, TODAY).findings);

  const res3 = clone(cleanFx.doc);
  res3.residences[1].from = "2022-10"; // prev to 2022-06 → Jul/Aug/Sep uncovered = exactly 3
  check(!idsOf(res3).includes("X-RES-GAP"), "boundary: residence gap of exactly 3 uncovered months → NO X-RES-GAP", idsOf(res3).join(","));
  const res4 = clone(cleanFx.doc);
  res4.residences[1].from = "2022-11"; // 4 uncovered months
  check(eq(idsOf(res4), ["X-RES-GAP"]), "boundary: residence gap of 4 uncovered months → X-RES-GAP fires (and nothing else)", idsOf(res4).join(","));

  const job6 = clone(cleanFx.doc);
  job6.jobs[1].start = "2023-12"; // prev end 2023-05 → Jun..Nov uncovered = exactly 6
  check(!idsOf(job6).includes("X-JOB-GAP"), "boundary: job gap of exactly 6 uncovered months → NO X-JOB-GAP", idsOf(job6).join(","));
  const job7 = clone(cleanFx.doc);
  job7.jobs[1].start = "2024-01"; // 7 uncovered months
  check(eq(idsOf(job7), ["X-JOB-GAP"]), "boundary: job gap of 7 uncovered months → X-JOB-GAP fires (and nothing else)", idsOf(job7).join(","));

  const certNow = clone(cleanFx.doc);
  certNow.certifications[0].expiry = "2026-10"; // == PACKET_FIXTURE_TODAY's month
  check(!idsOf(certNow).includes("X-CERT-EXPIRED"), "boundary: cert expiry == today's month → NO X-CERT-EXPIRED", idsOf(certNow).join(","));
  const certPrev = clone(cleanFx.doc);
  certPrev.certifications[0].expiry = "2026-09"; // previous month
  check(eq(idsOf(certPrev), ["X-CERT-EXPIRED"]), "boundary: cert expiry in previous month → X-CERT-EXPIRED fires (and nothing else)", idsOf(certPrev).join(","));

  const refStrip = clone(cleanFx.doc);
  refStrip.references[0].phone = "";
  refStrip.references[0].email = "";
  check(
    eq(idsOf(refStrip), ["C-REF-ROW"]),
    "boundary: one reference stripped of phone AND email → exactly one new finding, C-REF-ROW",
    idsOf(refStrip).join(","),
  );

  // --- 5. Banned-language census over fixture findings + worksheet text
  const corpus = [];
  for (const fx of fixtures.PACKET_FIXTURES) {
    const report = packet.checkPacket(clone(fx.doc), TODAY);
    for (const f of report.findings) corpus.push(`[${fx.name}] ${f.text}`);
    corpus.push(packet.packetWorksheet(clone(fx.doc), report, [], TODAY));
  }
  for (const fx of fixtures.CROSS_FIXTURES) {
    const cross = packet.crossCheckPacket(clone(fx.doc), { resume: clone(fx.resume), practice: clone(fx.practice) }, TODAY);
    const report = packet.checkPacket(clone(fx.doc), TODAY);
    for (const f of cross) corpus.push(`[${fx.name}] ${f.text}`);
    corpus.push(packet.packetWorksheet(clone(fx.doc), report, cross, TODAY));
  }
  const hits = [];
  for (const text of corpus) {
    for (const h of career.bannedOutcomeHits(text)) hits.push(`${h} in: ${text.slice(0, 90)}`);
  }
  check(hits.length === 0, `banned-language census over ${corpus.length} fixture findings/worksheets → zero hits`, hits.join(" | "));

  // --- 6. Library door cure (coordinator's edit, verified independently)
  let libCompiled = null;
  try {
    const libDir = mkdtempSync(path.join(tmpdir(), "pd-packet-lib-"));
    execFileSync(
      path.join(WEBAPP, "node_modules", ".bin", "tsc"),
      [
        path.join(WEBAPP, "lib", "library.ts"),
        "--outDir", libDir,
        "--module", "commonjs",
        "--target", "es2022",
        "--skipLibCheck",
      ],
      { stdio: "pipe" },
    );
    libCompiled = require(path.join(libDir, "library.js"));
  } catch (e) {
    console.log(`  NOTE: library.ts standalone compile resisted (${e instanceof Error ? e.message.split("\n")[0] : e}) — falling back to code-read + regression.`);
  }
  if (libCompiled) {
    const doors = libCompiled.studyLinksFor("background-packet-builder");
    check(
      doors.length === 1 && doors[0].href === "/profile/background-packet",
      "library door cure (compiled): studyLinksFor returns the /profile/background-packet door",
      JSON.stringify(doors),
    );
    const item = libCompiled.buildLibraryCatalog().find((i) => i.productSlug === "background-packet-builder");
    check(
      !!item && item.type === "Tool",
      "library KIND_TYPE label resolves: background-packet-builder catalog item is a Tool",
      item ? item.type : "item missing",
    );
    check(
      !!item && item.doors[0]?.href === "/profile/background-packet",
      "library catalog item carries the packet door",
      JSON.stringify(item?.doors),
    );
  } else {
    const src = fs.readFileSync(path.join(WEBAPP, "lib", "library.ts"), "utf8");
    check(
      src.includes('case "background-packet-builder"') && src.includes('"/profile/background-packet"'),
      "library door cure (code-read fallback): studyLinksFor case + door href present in lib/library.ts",
    );
    check(
      src.includes('tool: "Tool"'),
      "library KIND_TYPE label (code-read fallback): tool → \"Tool\" present in lib/library.ts",
    );
  }

  // --- NAMED DESIGN PROBE (evidence only — no check() calls, no fix) ---
  // The practice judge (career.ts) carries a trailing-employment-gap
  // rule: most recent role ended >6 months before signing, no current
  // role, no explanation → major. Does the packet engine name an
  // unaccounted TRAILING employment period the same way?
  const probeBase = clone(cleanFx.doc);
  probeBase.jobs = [{ ...clone(cleanFx.doc.jobs[0]), end: "2025-12", current: false }];
  // Variant A — exactly as specified: otherInfo empty, nothingFurther off.
  const probeA = clone(probeBase);
  probeA.otherInfo = "";
  probeA.nothingFurther = false;
  const repA = packet.checkPacket(probeA, TODAY);
  // Variant B — control: the member checks "nothing further" instead.
  const probeB = clone(probeBase);
  probeB.otherInfo = "";
  probeB.nothingFurther = true;
  const repB = packet.checkPacket(probeB, TODAY);
  console.log("  PROBE (trailing employment gap — last job ended 2025-12, 10 months before PACKET_FIXTURE_TODAY 2026-10-19; no current job):");
  console.log(`  PROBE A (otherInfo empty, nothingFurther=false): findings=[${sortedIds(repA.findings).join(",")}] completeness=${repA.completeness.complete}/${repA.completeness.total}`);
  for (const f of repA.findings) console.log(`  PROBE A finding ${f.ruleId} (${f.section}/${f.severity}): ${f.text}`);
  console.log(`  PROBE B (otherInfo empty, nothingFurther=true): findings=[${sortedIds(repB.findings).join(",")}] completeness=${repB.completeness.complete}/${repB.completeness.total}`);
  console.log(`  PROBE: X-JOB-GAP fired in either variant: ${[...repA.findings, ...repB.findings].some((f) => f.ruleId === "X-JOB-GAP")}`);
}
console.log(`-- Phase 1 subtotal: ${passed - phase1StartPassed} passed, ${failed - phase1StartFailed} failed --`);

// ---------------------------------------------------------------------------
// Phase 2 — HTTP end-to-end
// ---------------------------------------------------------------------------
console.log("== Phase 2: /api/career/background-packet over HTTP (dev store) ==");
const phase2StartPassed = passed;
const phase2StartFailed = failed;

const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  PD_DEVDB_DIR: STORE_DIR,
  GATE_ENABLED: "0",
};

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
    /* non-JSON — status checks still apply */
  }
  return { status: res.status, data, text };
}
const post = (base, p, opts) => call(base, "POST", p, opts);
const get = (base, p, opts) => call(base, "GET", p, opts);
const put = (base, p, opts) => call(base, "PUT", p, opts);
const del = (base, p, opts) => call(base, "DELETE", p, opts);
const asUser = (user) => ({ [CK]: user[CK] });

const b64url = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
const stamp = Date.now();
async function makeUser(base, email, slugs = []) {
  const res = await post(base, "/api/dev/register", { body: { email, displayName: "Audit" } });
  if (res.status !== 200) throw new Error(`register ${email} → ${res.status}`);
  const userId = res.data.userId;
  const now = new Date().toISOString();
  const ents = slugs.map((productSlug, i) => ({
    id: `audit-bp-${stamp}-${userId.slice(-6)}-${i}`,
    userId,
    productSlug,
    source: "purchase",
    orderId: `audit-order-bp-${stamp}-${userId.slice(-6)}-${i}`,
    startsAt: now,
    expiresAt: null,
  }));
  const sn = "pd" + "_session";
  const en = "pd" + "_ent";
  const header = [sn, b64url({ id: userId, email })].join("=") + "; " + [en, b64url(ents)].join("=");
  return { userId, email, [CK]: header };
}

const serverOutput = [];
function startServer(port, env) {
  const child = spawn("npx", ["next", "start", "-p", String(port)], {
    cwd: WEBAPP,
    env: { ...process.env, ...env },
    stdio: "pipe",
    detached: true,
  });
  child.stdout.on("data", (d) => serverOutput.push(String(d)));
  child.stderr.on("data", (d) => serverOutput.push(String(d)));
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
function backup(p) {
  if (fs.existsSync(p)) {
    const bak = `${p}.packet-audit-bak`;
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
const readDb = () => JSON.parse(fs.readFileSync(DEV_DB, "utf8"));
const readDbOrNull = () => (fs.existsSync(DEV_DB) ? readDb() : null);

const MARKER = "PACKET-MARKER-7f3a";
const SLUG = "background-packet-builder";
let server = null;
acquireBatteryLocks(WEBAPP, "background-packet");
await hygienePreflight([PORT], "set PD_PACKET_PORT to a free port");
const devBak = backup(DEV_DB);
try {
  server = startServer(PORT, CLEAN_ENV);
  const up = await waitReady(BASE);
  check(up, "server boots on the dev store");
  assertBootIdentity(server, up, "background-packet");

  // --- 7. signed-out posture: 401 everywhere, nothing written
  check((await get(BASE, "/api/career/background-packet")).status === 401, "signed-out packet GET → 401");
  check((await put(BASE, "/api/career/background-packet", { body: { doc: {} } })).status === 401, "signed-out packet PUT → 401");
  check((await del(BASE, "/api/career/background-packet")).status === 401, "signed-out packet DELETE → 401");
  check((await post(BASE, "/api/career/background-packet/check", { body: { doc: {} } })).status === 401, "signed-out packet check POST → 401");
  const db0 = readDbOrNull();
  check(
    !db0 || !db0.backgroundPackets || Object.keys(db0.backgroundPackets).length === 0,
    "signed-out: the store gains no backgroundPackets entries",
    db0 ? `keys present: ${Object.keys(db0).join(",")}` : "no store file yet",
  );

  // --- 8. non-owner member: locked state, nothing stored
  const nonOwner = await makeUser(BASE, `packet-nonowner-${stamp}@example.com`, []);
  const noGet = await get(BASE, "/api/career/background-packet", asUser(nonOwner));
  check(
    noGet.status === 200 && noGet.data.owned === false && noGet.data.doc === null,
    "non-owner GET → {owned:false, doc:null}",
    JSON.stringify(noGet.data).slice(0, 160),
  );
  check((await put(BASE, "/api/career/background-packet", { ...asUser(nonOwner), body: { doc: {} } })).status === 403, "non-owner PUT → 403");
  check((await del(BASE, "/api/career/background-packet", asUser(nonOwner))).status === 403, "non-owner DELETE → 403");
  check((await post(BASE, "/api/career/background-packet/check", { ...asUser(nonOwner), body: { doc: {} } })).status === 403, "non-owner check POST → 403");
  const dbNo = readDbOrNull();
  check(
    !dbNo?.backgroundPackets?.[nonOwner.userId],
    "non-owner: nothing stored for them on disk",
  );

  // --- 9. owner member, entitled via the dev pd_ent cookie seam
  // SEAM (reported): in dev mode getServerAccess() reads entitlements
  // from the pd_ent cookie (base64url JSON of Entitlement rows —
  // lib/entitlements.server.ts decodeEntitlements; shape per
  // lib/types.ts Entitlement). makeUser above mints that cookie the
  // same way scripts/profile-library-audit.mjs does. No store seeding.
  const owner = await makeUser(BASE, `packet-owner-${stamp}@example.com`, [SLUG]);
  const oGet0 = await get(BASE, "/api/career/background-packet", asUser(owner));
  check(
    oGet0.status === 200 && oGet0.data.owned === true && oGet0.data.doc === null,
    "owner GET before any save → {owned:true, doc:null}",
    JSON.stringify(oGet0.data).slice(0, 160),
  );

  // Planted doc: the cross-contradictions fixture's packet, carrying
  // the marker in otherInfo (cross checks never read otherInfo, so one
  // planted document serves the round-trip, marker, and cross proofs).
  const crossFx = fixtures.CROSS_FIXTURES.find((f) => f.name === "cross-contradictions");
  const planted = clone(crossFx.doc);
  planted.otherInfo = MARKER;
  const putRes = await put(BASE, "/api/career/background-packet", { ...asUser(owner), body: { doc: planted } });
  check(putRes.status === 200 && putRes.data.ok === true, "owner PUT saves the planted packet", JSON.stringify(putRes.data).slice(0, 160));
  const getRes = await get(BASE, "/api/career/background-packet", asUser(owner));
  check(
    getRes.status === 200 && getRes.data.doc && getRes.data.doc.otherInfo === MARKER,
    "owner GET returns the planted document with the marker intact",
  );
  check(
    !!getRes.data.doc && eq(getRes.data.doc, putRes.data.doc),
    "planted document round-trips byte-identical (PUT response === GET)",
  );

  // Checks over the wire with an explicit doc: the gaps fixture.
  const gapsFx = fixtures.PACKET_FIXTURES.find((f) => f.name === "gaps");
  const chkGaps = await post(BASE, "/api/career/background-packet/check", { ...asUser(owner), body: { doc: clone(gapsFx.doc) } });
  const gapIds = chkGaps.data.report ? sortedIds(chkGaps.data.report.findings) : [];
  check(
    chkGaps.status === 200 && gapIds.includes("X-RES-GAP") && gapIds.includes("X-JOB-GAP"),
    "wire check {doc: gaps fixture} → ruleIds include X-RES-GAP + X-JOB-GAP",
    `got [${gapIds.join(",")}] status ${chkGaps.status}`,
  );

  // Plant the cross-contradictions resume + practice application
  // through their own APIs (shapes pass their sanitizers unchanged —
  // the fixtures were authored against the same schemas).
  const resPut = await put(BASE, "/api/career/resume", { ...asUser(owner), body: { doc: clone(crossFx.resume) } });
  check(resPut.status === 200, "owner plants the cross fixture's resume via PUT /api/career/resume", `status ${resPut.status}`);
  const pracPost = await post(BASE, "/api/career/practice-application", { ...asUser(owner), body: { answers: clone(crossFx.practice.answers) } });
  check(pracPost.status === 200, "owner plants the cross fixture's practice application via POST /api/career/practice-application", `status ${pracPost.status}`);

  const chkCross = await post(BASE, "/api/career/background-packet/check", asUser(owner));
  const crossIds = Array.isArray(chkCross.data.cross) ? sortedIds(chkCross.data.cross) : [];
  check(
    chkCross.status === 200 &&
      ["K-NAME", "K-CERT-EXPIRY", "K-JOB-MISSING", "K-TERM"].every((id) => crossIds.includes(id)),
    "wire check (no body, saved doc) → cross ruleIds include K-NAME/K-CERT-EXPIRY/K-JOB-MISSING/K-TERM",
    `got [${crossIds.join(",")}] status ${chkCross.status}`,
  );

  // --- 10. isolation: a second entitled member sees none of it
  const ownerB = await makeUser(BASE, `packet-ownerb-${stamp}@example.com`, [SLUG]);
  const bGet = await get(BASE, "/api/career/background-packet", asUser(ownerB));
  check(
    bGet.status === 200 && bGet.data.owned === true && bGet.data.doc === null,
    "second entitled member's GET → doc null while the first member's doc exists",
    JSON.stringify(bGet.data).slice(0, 160),
  );
  const expB = await get(BASE, "/api/member/export", asUser(ownerB));
  check(
    expB.status === 200 && expB.data.backgroundPacket === null,
    "second member's export: backgroundPacket is null",
  );
  const expA = await get(BASE, "/api/member/export", asUser(owner));
  check(
    expA.status === 200 && !!expA.data.backgroundPacket && JSON.stringify(expA.data.backgroundPacket).includes(MARKER),
    "owner's export carries backgroundPacket with the marker",
  );

  // --- 9 (cont). owner deletes the packet
  const delRes = await del(BASE, "/api/career/background-packet", asUser(owner));
  check(delRes.status === 200 && delRes.data.ok === true, "owner DELETE removes the packet", `status ${delRes.status}`);
  const getAfterDel = await get(BASE, "/api/career/background-packet", asUser(owner));
  check(
    getAfterDel.status === 200 && getAfterDel.data.doc === null,
    "owner GET after DELETE → doc null",
  );

  // --- 13. products surface
  const prod = await get(BASE, "/products");
  check(prod.status === 200 && prod.text.includes('id="career-tools"'), "products page carries the #career-tools shelf");
  check(prod.text.includes("Background Packet Builder"), "products page names the Background Packet Builder");
  check(prod.text.includes("$45"), "products page prices it at $45");

  // --- 11. deletion proof on STORED STATE (the A-5 law)
  const rePut = await put(BASE, "/api/career/background-packet", { ...asUser(owner), body: { doc: planted } });
  check(rePut.status === 200, "owner re-saves the packet ahead of the account-deletion proof");
  const delAcct = await post(BASE, "/api/account/delete", { ...asUser(owner), body: { confirmEmail: owner.email } });
  check(delAcct.status === 200, "owner's account deletion succeeds", `status ${delAcct.status}`);
  const rawAfter = fs.readFileSync(DEV_DB, "utf8");
  const dbAfter = JSON.parse(rawAfter);
  check(
    !(dbAfter.backgroundPackets ?? {})[owner.userId],
    "deletion proof (disk): no backgroundPackets entry for the deleted user id remains",
  );
  check(
    !rawAfter.includes(MARKER),
    "deletion proof (disk): the marker string is absent from the store file entirely",
  );
  check(
    (dbAfter.users ?? []).some((u) => u.id === ownerB.userId),
    "the surviving member's account is untouched by the deletion",
  );

  // --- 12. log census
  const logs = serverOutput.join("");
  check(!logs.includes(MARKER), "planted packet marker never appears in server output (packet text is never logged)");
} finally {
  await stopServer(server);
  try {
    await assertPortSilent(PORT, "background-packet");
  } catch (e) {
    hygieneFatal = e;
  }
  restore(DEV_DB, devBak);
  cleanupStoreDir(STORE_DIR);
}
console.log(`-- Phase 2 subtotal: ${passed - phase2StartPassed} passed, ${failed - phase2StartFailed} failed --`);

console.log(`\nbackground-packet-audit: ${passed} passed, ${failed} failed`);
if (hygieneFatal) {
  console.error(hygieneFatal.message);
  process.exit(1);
}
if (failures.length) {
  console.log("failures:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
