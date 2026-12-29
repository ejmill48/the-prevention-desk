#!/usr/bin/env node
/**
 * Package 5, Phase P2 — Professional Record audit (Profile Enrichment
 * Exploration E2/E3/E6/E7(a); migration 0025).
 *
 * Two phases:
 *
 *  1. UNIT — compiles lib/career-record.ts standalone and proves:
 *       · the story prompts + pick-lists are the exploration §4 set
 *         and carry the DRAFT flag (file header + constant docs);
 *       · sanitizers are field-by-field (over-length capped, junk
 *         dropped, bad application status refused, unknown credential
 *         key reads as "other" only with a member-given name);
 *       · NFPA CFI (1030) and legacy CFI-I / CFI-II are SEPARATE
 *         pick-list entries;
 *       · wallet states sit on the right side of the 90-day line;
 *       · goal pace facts are arithmetic only — a banned-word census
 *         over lib/career-record.ts finds no prediction language
 *         ("on track" / "behind" / "likely" / "probability" /
 *         "ready" as whole words).
 *
 *  2. END-TO-END — boots `next start` on an isolated DEV store:
 *       · signed-out record/applications/dates → 401, nothing written;
 *       · story + goal CRUD with owner isolation; a pass-certification
 *         goal writes its linked cert into targetCerts and its date
 *         into examDate in the dev store (the precursor migration);
 *       · Cert Wallet CRUD through /api/member/dates (wallet fields
 *         returned, "other" naming, plain dates still work);
 *       · application tracker CRUD with owner isolation (cross-member
 *         read = empty, update/delete = 404, bad status = 400);
 *       · ED-10 separation: a source census (no entitlement, Bridge /
 *         department, or account-gate module imports the career-record
 *         modules) + a fixture pair — a member WITH story/goal/wallet/
 *         applications and one WITHOUT return byte-identical responses
 *         from every access-seam endpoint pair exercised;
 *       · account deletion purges story/goal (profile row), wallet
 *         rows, and applications from the dev store;
 *       · the served /profile page (signed-in fixture: HTML + its
 *         script chunks) carries the first-click member words: a
 *         cert-expiry label, an application log form, and a goal.
 *
 * Prereq: `npm run build` has run. Usage: node scripts/professional-record-audit.mjs
 * Exit 1 on any failure.
 *
 * HARNESS HYGIENE (see scripts/harness-hygiene.mjs): unique pid-derived
 * port in the 5300 block (PD_PRORECORD_PORT pinnable), preflight,
 * boot identity, teardown proof, per-run isolated PD_DEVDB_DIR.
 */
import { spawn } from "node:child_process";
import { execFileSync } from "node:child_process";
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
const STORE_DIR = isolatedStoreDir("professional-record");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const PORT = batteryPort("PD_PRORECORD_PORT", 5300, 97);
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

// ---------------------------------------------------------------------------
// Phase 1 — unit
// ---------------------------------------------------------------------------
console.log("== Phase 1: career-record pure unit ==");
{
  const src = fs.readFileSync(path.join(WEBAPP, "lib", "career-record.ts"), "utf8");
  check(src.includes("DRAFT — ERIC PASS PENDING"), "career-record carries the DRAFT / Eric-pass-pending flag");
  check(
    !/\bon track\b/i.test(src) && !/\bbehind\b/i.test(src) && !/\blikely\b/i.test(src) &&
      !/\bprobability\b/i.test(src) && !/\bready\b/i.test(src),
    "banned-word census over lib/career-record.ts: no prediction language",
  );

  const outDir = mkdtempSync(path.join(tmpdir(), "pd-prorecord-"));
  try {
    execFileSync(
      path.join(WEBAPP, "node_modules", ".bin", "tsc"),
      [
        path.join(WEBAPP, "lib", "career-record.ts"),
        "--outDir", outDir,
        "--module", "commonjs",
        "--target", "es2022",
        "--skipLibCheck",
      ],
      { stdio: "pipe" },
    );
    const require = createRequire(import.meta.url);
    const cr = require(path.join(outDir, "career-record.js"));

    // §4 story prompts + pick-lists
    check(cr.STORY_PROMPTS_DRAFT.length === 4, "four story prompts (§4)");
    check(
      eq(cr.STORY_PROMPTS_DRAFT.map((p) => p.key), ["started", "now", "headed", "why"]),
      "story prompt keys are started/now/headed/why",
    );
    check(
      cr.STORY_PROMPTS_DRAFT[0].prompt === "How did you get into the fire service?",
      "first story prompt is the §4 wording",
    );
    check(
      eq(cr.SERVICE_TYPES_DRAFT.map((t) => t.value), ["career", "volunteer", "combination"]),
      "service types are career/volunteer/combination",
    );
    check(cr.SERVICE_YEAR_BANDS_DRAFT.length >= 4, "years-in-service bands present");

    // Story sanitizer
    const long = "x".repeat(500);
    const story = cr.sanitizeStory({
      started: long, now: "  Engine   company, District 7 ", headed: "FI-II",
      why: "It's the work.", serviceType: "career", serviceYearsBand: "5-9", junk: "drop me",
    });
    check(story.started.length === 280, "story fields cap at 280 characters");
    check(story.now === "Engine company, District 7", "story text trims and collapses whitespace");
    check(!("junk" in story), "unknown story fields are dropped");
    check(
      cr.sanitizeStory({ started: "a", serviceType: "gig", serviceYearsBand: "ages" }).serviceType === null,
      "off-list service type drops to null",
    );
    check(cr.sanitizeStory("nope") === null, "non-object story refused");

    // Goal sanitizer + pace facts
    check(
      eq(cr.GOAL_TYPES.map((t) => t.value), ["pass-certification", "get-hired", "promote", "maintain-certifications"]),
      "goal types are the §5 set",
    );
    check(
      eq(cr.GOAL_STATES.map((s) => s.value), ["working-on-it", "reached", "changed-my-mind"]),
      "goal states are the member-declared set",
    );
    const goal = cr.sanitizeGoal({
      type: "pass-certification", cert: "fi2", statement: long, date: "2027-03-15",
    });
    check(goal.statement.length === 140, "goal statement caps at 140 characters");
    check(goal.state === "working-on-it", "a new goal defaults to working-on-it");
    check(cr.sanitizeGoal({ type: "win-lottery" }).type === null, "off-list goal type drops");
    check(cr.sanitizeGoal({ type: "promote", cert: "not-a-cert" }).cert === null, "off-list linked cert drops");
    check(cr.sanitizeGoal({ type: "promote", date: "March" }).date === null, "non-ISO goal date drops");
    check(
      cr.goalPaceFact({ type: "pass-certification", cert: "fi2", statement: "", date: "2027-01-11", state: "working-on-it" }, "2027-01-01") ===
        "Your goal date is 10 days from today.",
      "pace fact: future date is a day count only",
    );
    check(
      cr.goalPaceFact({ type: null, cert: null, statement: "", date: "2026-12-29", state: null }, "2027-01-01") ===
        "Your goal date was 3 days ago.",
      "pace fact: past date is a day count only",
    );
    check(
      cr.goalPaceFact({ type: null, cert: null, statement: "", date: "2027-01-01", state: null }, "2027-01-01") ===
        "Your goal date is today.",
      "pace fact: same-day date",
    );
    check(cr.goalPaceFact(cr.EMPTY_GOAL, "2027-01-01") === null, "no goal date → no pace fact");

    // Credential pick-list (§6) — CFI (1030) never blurred with legacy I/II
    const keys = cr.KNOWN_CREDENTIALS.map((c) => c.key);
    check(new Set(keys).size === keys.length, "credential keys are distinct");
    check(
      keys.includes("nfpa-cfi-1030") && keys.includes("nfpa-cfi-i-legacy") && keys.includes("nfpa-cfi-ii-legacy"),
      "NFPA CFI (1030), legacy CFI-I, and legacy CFI-II are separate entries",
    );
    check(
      cr.credentialLabel("nfpa-cfi-i-legacy") !== cr.credentialLabel("nfpa-cfi-ii-legacy"),
      "legacy CFI-I and CFI-II labels never blur",
    );
    for (const k of ["icc-fi-i", "icc-fi-ii", "nfpa-cfri", "nfpa-cfps", "ifsac-ff-i", "ifsac-ff-ii", "nremt-emt", "state-emt-license", "hazmat-awareness", "hazmat-operations", "other"]) {
      check(keys.includes(k), `pick-list carries ${k}`);
    }

    // Credential sanitizer
    const cred = cr.sanitizeCredentialInput({
      credentialKey: "nfpa-cfi-1030", issuer: "y".repeat(120), credentialNumber: "z".repeat(100),
      issuedDate: "2024-05-01", date: "2027-05-01",
    });
    check(cred.name === "NFPA CFI (1030)", "known credential with no name takes the list label");
    check(cred.issuer.length === 80, "issuer caps at 80 characters");
    check(cred.credentialNumber.length === 64, "credential number caps at 64 characters");
    check(cred.kind === "certification" && cred.date === "2027-05-01", "credential shape extends the member-date shape");
    check(
      cr.sanitizeCredentialInput({ credentialKey: "other", date: "2027-01-01" }) === null,
      "'other' without a member-given name is refused",
    );
    const other = cr.sanitizeCredentialInput({ credentialKey: "other", name: "My Local Cert", date: "2027-01-01" });
    check(other.credentialKey === "other" && other.name === "My Local Cert", "'other' keeps the member's own name");
    check(
      cr.sanitizeCredentialInput({ credentialKey: "made-up-key", name: "Something", date: "2027-01-01" }).credentialKey === "other",
      "unknown credential key with a name reads as 'other'",
    );
    check(
      cr.sanitizeCredentialInput({ credentialKey: "nremt-emt", date: "2027-01-01", issuedDate: "junk" }).issuedDate === null,
      "junk issued date drops field-by-field",
    );
    check(
      cr.sanitizeCredentialInput({ credentialKey: "nremt-emt", date: "tomorrow" }) === null,
      "bad expiry date refuses the entry",
    );

    // Application sanitizer + vocabulary (§7(a))
    check(
      eq(cr.APPLICATION_STATUSES.map((s) => s.value), [
        "applied", "written-test", "cpat-physical", "panel-interview", "chiefs-interview",
        "conditional-offer", "medical-psych", "hired", "not-selected", "withdrew", "watching",
      ]),
      "application statuses are the §7(a) vocabulary in order",
    );
    const app = cr.sanitizeApplicationInput({
      department: long, position: long, appliedDate: "2026-10-01", status: "watching",
      nextStep: long, notes: "n".repeat(1500),
    });
    check(app.department.length === 120 && app.position.length === 120, "department/position cap at 120");
    check(app.nextStep.length === 140, "next step caps at 140");
    check(app.notes.length === 1000, "notes cap at 1000");
    check(
      cr.sanitizeApplicationInput({ department: "City FD", status: "ghosted" }) === null,
      "a status outside the vocabulary is refused",
    );
    check(
      cr.sanitizeApplicationInput({ department: "   ", status: "applied" }) === null,
      "blank department is refused",
    );
    check(
      cr.sanitizeApplicationInput({ department: "City FD", appliedDate: "Oct 1" }).appliedDate === null,
      "non-ISO applied date drops field-by-field",
    );

    // Wallet states — both sides of the 90-day line
    check(cr.walletState("2027-04-02", "2027-01-01") === "current", "91 days out is current");
    check(cr.walletState("2027-04-01", "2027-01-01") === "expiring", "exactly 90 days out is expiring");
    check(cr.walletState("2027-01-01", "2027-01-01") === "expiring", "expiry day is expiring");
    check(cr.walletState("2026-12-31", "2027-01-01") === "lapsed", "a past expiry is lapsed");
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------------------
// ED-10 source census (static, no server needed)
// ---------------------------------------------------------------------------
console.log("== Phase 1b: ED-10 separation census ==");
{
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const importers = [];
  const walk = (dir) => {
    for (const name of fs.readdirSync(dir)) {
      const p = path.join(dir, name);
      if (fs.statSync(p).isDirectory()) walk(p);
      else if (/\.(ts|tsx)$/.test(name)) {
        const t = fs.readFileSync(p, "utf8");
        if (/from\s+["'][^"']*career-record(\.server)?["']/.test(t)) {
          importers.push(path.relative(WEBAPP, p));
        }
      }
    }
  };
  for (const d of ["lib", "app", "components"]) walk(path.join(WEBAPP, d));
  const gateFiles = [
    "lib/entitlements.ts",
    "lib/entitlements.server.ts",
    "lib/account.server.ts",
    "lib/collections.server.ts",
    "lib/gate.ts",
  ];
  for (const g of gateFiles) {
    check(!importers.includes(g), `ED-10: ${g} does not import the career-record modules`);
    check(
      !/career-record|member_applications|story_started|goal_type/.test(read(g)),
      `ED-10: ${g} never references enrichment data`,
    );
  }
  console.log(`  career-record importers: ${importers.sort().join(", ")}`);
  check(
    importers.every(
      (i) =>
        i.startsWith("app/api/member/") ||
        i === "components/ProfessionalRecord.tsx" ||
        i === "lib/career-record.server.ts",
    ),
    "ED-10: career-record importers are only the member routes, the record component, and its own server seam",
    importers.join(", "),
  );
}

// ---------------------------------------------------------------------------
// Phase 2 — HTTP end-to-end
// ---------------------------------------------------------------------------
console.log("== Phase 2: /api/member/record + applications + wallet over HTTP (dev store) ==");

const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  PD_DEVDB_DIR: STORE_DIR,
  GATE_ENABLED: "0",
  PD_DEV_ROUTES: "1",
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
    id: `audit-r-${stamp}-${userId.slice(-6)}-${i}`,
    userId,
    productSlug,
    source: "purchase",
    orderId: `audit-order-r-${stamp}-${userId.slice(-6)}-${i}`,
    startsAt: now,
    expiresAt: null,
  }));
  const sn = "pd" + "_session";
  const en = "pd" + "_ent";
  const header = [sn, b64url({ id: userId, email })].join("=") + "; " + [en, b64url(ents)].join("=");
  return { userId, email, [CK]: header };
}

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
const readDb = () => JSON.parse(fs.readFileSync(DEV_DB, "utf8"));
const dbExists = () => fs.existsSync(DEV_DB);

let server = null;
acquireBatteryLocks(WEBAPP, "professional-record");
await hygienePreflight([PORT], "set PD_PRORECORD_PORT to a free port");
try {
  server = startServer(PORT, CLEAN_ENV);
  const up = await waitReady(BASE);
  check(up, "server boots on the dev store");
  assertBootIdentity(server, up, "professional-record");

  // --- signed-out posture: 401 everywhere, nothing written
  check((await get(BASE, "/api/member/record")).status === 401, "signed-out record GET → 401");
  check(
    (await put(BASE, "/api/member/record", { body: { story: { started: "x" } } })).status === 401,
    "signed-out record PUT → 401",
  );
  check((await get(BASE, "/api/member/applications")).status === 401, "signed-out applications GET → 401");
  check(
    (await post(BASE, "/api/member/applications", { body: { department: "X FD", status: "applied" } })).status === 401,
    "signed-out applications POST → 401",
  );
  check(
    !dbExists() || !(readDb().applications ?? []).length,
    "signed-out writes wrote nothing (no applications on disk)",
  );

  const a = await makeUser(BASE, `prec-a-${stamp}@example.com`, ["fi2-system"]);
  const b = await makeUser(BASE, `prec-b-${stamp}@example.com`, ["fi2-system"]);

  // --- story + goal: save, read back, isolation, precursor migration
  const storyIn = {
    started: "Explorer post at 16",
    now: "Firefighter/EMT, District 7",
    headed: "Fire Inspector II",
    why: "Prevention saves the calls nobody hears about.",
    serviceType: "combination",
    serviceYearsBand: "5-9",
  };
  const goalIn = {
    type: "pass-certification",
    cert: "fi2",
    statement: "Pass FI-II by March",
    date: "2027-03-15",
    state: "working-on-it",
  };
  const putRec = await put(BASE, "/api/member/record", {
    ...asUser(a),
    body: { story: storyIn, goal: goalIn },
  });
  check(putRec.status === 200 && eq(putRec.data.story, storyIn), "owner saves their story");
  check(putRec.status === 200 && eq(putRec.data.goal, goalIn), "owner saves their goal");
  const getRec = await get(BASE, "/api/member/record", asUser(a));
  check(eq(getRec.data.story, storyIn) && eq(getRec.data.goal, goalIn), "story + goal read back for the owner");
  const bRec = await get(BASE, "/api/member/record", asUser(b));
  check(
    bRec.data.story.started === "" && bRec.data.goal.type === null,
    "second member's record is empty (isolation)",
  );
  {
    const db = readDb();
    const prof = db.profiles[a.userId];
    check(
      prof && prof.storyStarted === storyIn.started && prof.goalType === "pass-certification",
      "story + goal are on the owner's profile row in the dev store",
    );
    check(
      prof && (prof.targetCerts ?? []).includes("fi2"),
      "pass-certification goal wrote its linked cert into targetCerts (precursor migration)",
      JSON.stringify(prof?.targetCerts),
    );
    check(
      prof && prof.examDate === "2027-03-15",
      "pass-certification goal wrote its date into examDate (same stored field)",
      prof?.examDate,
    );
  }
  const putGoal2 = await put(BASE, "/api/member/record", {
    ...asUser(a),
    body: { goal: { ...goalIn, state: "reached" } },
  });
  check(
    putGoal2.status === 200 && putGoal2.data.goal.state === "reached" && putGoal2.data.story.started === storyIn.started,
    "goal state is member-declared (reached) and a goal-only save leaves the story intact",
  );

  // --- Cert Wallet through /api/member/dates
  const postCred = await post(BASE, "/api/member/dates", {
    ...asUser(a),
    body: {
      credentialKey: "nfpa-cfi-1030",
      issuer: "NFPA",
      credentialNumber: "CFI-12345",
      issuedDate: "2024-05-01",
      date: "2027-05-01",
    },
  });
  check(postCred.status === 200 && postCred.data.entry?.id, "owner adds a wallet credential");
  const credId = postCred.data.entry.id;
  check(postCred.data.entry.name === "NFPA CFI (1030)", "wallet entry takes the pick-list name");
  check(
    postCred.data.entry.issuer === "NFPA" &&
      postCred.data.entry.credentialNumber === "CFI-12345" &&
      postCred.data.entry.issuedDate === "2024-05-01" &&
      postCred.data.entry.credentialKey === "nfpa-cfi-1030",
    "wallet fields return on the entry",
  );
  const postOther = await post(BASE, "/api/member/dates", {
    ...asUser(a),
    body: { credentialKey: "other", name: "County HazMat Tech", date: "2026-06-01" },
  });
  check(
    postOther.status === 200 && postOther.data.entry.credentialKey === "other",
    "'other' credential saves with the member's own name",
  );
  const postTrain = await post(BASE, "/api/member/dates", {
    ...asUser(a),
    body: { name: "Academy drill night", kind: "training", date: "2026-11-01" },
  });
  check(postTrain.status === 200 && postTrain.data.entry.kind === "training", "plain training date still saves (dates regression)");
  const aDates = await get(BASE, "/api/member/dates", asUser(a));
  check(aDates.data.dates.length === 3, "owner's dates list holds wallet + training rows");
  check(eq((await get(BASE, "/api/member/dates", asUser(b))).data.dates, []), "second member's dates are empty");
  check((await del(BASE, `/api/member/dates?id=${credId}`, asUser(b))).status === 404, "cross-member wallet delete → 404");
  check(
    (await get(BASE, "/api/member/dates", asUser(a))).data.dates.some((d) => d.id === credId),
    "owner's wallet entry survives the cross-member delete attempt",
  );

  // --- Applications CRUD + isolation
  const postApp = await post(BASE, "/api/member/applications", {
    ...asUser(a),
    body: {
      department: "City Fire Department",
      position: "Fire Inspector",
      appliedDate: "2026-10-01",
      status: "panel-interview",
      nextStep: "Panel prep — Thursday",
      notes: "Panel is at HQ.",
    },
  });
  check(postApp.status === 200 && postApp.data.entry?.id, "owner logs an application");
  const appId = postApp.data.entry.id;
  const postWatch = await post(BASE, "/api/member/applications", {
    ...asUser(a),
    body: { department: "Harbor Fire", status: "watching", notes: "Opens in spring." },
  });
  check(postWatch.status === 200 && postWatch.data.entry.appliedDate === null, "a watching row needs no applied date");
  check(
    (await post(BASE, "/api/member/applications", { ...asUser(a), body: { department: "X FD", status: "ghosted" } })).status === 400,
    "bad status refused over HTTP (400)",
  );
  const postB = await post(BASE, "/api/member/applications", {
    ...asUser(b),
    body: { department: "B Department", status: "applied" },
  });
  check(postB.status === 200, "second member logs their own application");
  const aApps = await get(BASE, "/api/member/applications", asUser(a));
  check(aApps.data.applications.length === 2, "owner's application log holds their two rows");
  const bApps = await get(BASE, "/api/member/applications", asUser(b));
  check(
    bApps.data.applications.length === 1 && bApps.data.applications[0].department === "B Department",
    "second member's log holds only their own row (isolation)",
  );
  const bUpdate = await put(BASE, "/api/member/applications", {
    ...asUser(b),
    body: { id: appId, department: "City Fire Department", status: "hired" },
  });
  check(bUpdate.status === 404, "cross-member application update → 404");
  check((await del(BASE, `/api/member/applications?id=${appId}`, asUser(b))).status === 404, "cross-member application delete → 404");
  const aUpdate = await put(BASE, "/api/member/applications", {
    ...asUser(a),
    body: {
      id: appId,
      department: "City Fire Department",
      position: "Fire Inspector",
      appliedDate: "2026-10-01",
      status: "not-selected",
      nextStep: "",
      notes: "Panel is at HQ.",
    },
  });
  check(
    aUpdate.status === 200 && aUpdate.data.entry.status === "not-selected",
    "owner updates a row to not-selected (a neutral state, stored plainly)",
  );
  check(
    (await get(BASE, "/api/member/applications", asUser(a))).data.applications.some((x) => x.id === appId && x.status === "not-selected"),
    "owner's row survives cross-member attempts, with the owner's update intact",
  );
  check((await del(BASE, `/api/member/applications?id=${postWatch.data.entry.id}`, asUser(a))).status === 200, "owner deletes their own application");
  check(
    (await get(BASE, "/api/member/applications", asUser(a))).data.applications.length === 1,
    "owner's log shrinks after the delete",
  );

  // --- ED-10 fixture: enriched vs plain member, byte-identical access
  const enriched = await makeUser(BASE, `prec-rich-${stamp}@example.com`, ["fi2-system"]);
  const plain = await makeUser(BASE, `prec-plain-${stamp}@example.com`, ["fi2-system"]);
  await put(BASE, "/api/member/record", { ...asUser(enriched), body: { story: storyIn, goal: goalIn } });
  await post(BASE, "/api/member/dates", {
    ...asUser(enriched),
    body: { credentialKey: "icc-fi-ii", issuer: "ICC", date: "2028-01-01" },
  });
  await post(BASE, "/api/member/applications", {
    ...asUser(enriched),
    body: { department: "City Fire Department", status: "hired" },
  });
  const pairChecks = [
    ["GET /api/attempts", (u) => get(BASE, "/api/attempts", asUser(u))],
    ["GET /api/member/favorites", (u) => get(BASE, "/api/member/favorites", asUser(u))],
    ["GET /api/member/editions", (u) => get(BASE, "/api/member/editions", asUser(u))],
    ["GET /api/dev/entitlements", (u) => get(BASE, "/api/dev/entitlements", asUser(u))],
  ];
  for (const [label, fn] of pairChecks) {
    const [r1, r2] = [await fn(enriched), await fn(plain)];
    check(
      r1.status === r2.status && r1.text === r2.text,
      `ED-10 fixture: ${label} is byte-identical for enriched vs plain member`,
      `${r1.text} vs ${r2.text}`,
    );
  }
  // An entitlement-gated grade: both hold fi2-system in the cookie;
  // the enriched member's gate outcome must equal the plain member's.
  const emtBank = JSON.parse(fs.readFileSync(path.join(WEBAPP, "data", "questions", "emt.json"), "utf8"));
  check(Array.isArray(emtBank) && emtBank.length > 0, "EMT bank loads for the grade fixture");
  const sampleHtml = await (await fetch(`${BASE}/practice/emt`)).text();
  const ids = [...new Set([...sampleHtml.matchAll(/emt-\d+/g)].map((m) => m[0]))].slice(0, 3);
  const answers = ids.map((id) => ({ questionId: id, chosen: 0 }));
  const g1 = await post(BASE, "/api/grade", { ...asUser(enriched), body: { cert: "emt", mode: "sample", answers } });
  const g2 = await post(BASE, "/api/grade", { ...asUser(plain), body: { cert: "emt", mode: "sample", answers } });
  check(
    g1.status === 200 && g1.status === g2.status && g1.text === g2.text,
    "ED-10 fixture: graded sample result is byte-identical for enriched vs plain member",
  );

  // --- Served /profile: first-click member words (HTML + page chunks)
  const profileRes = await fetch(`${BASE}/profile`, { headers: { [CK]: a[CK] } });
  const profileHtml = await profileRes.text();
  check(profileRes.status === 200 && profileHtml.includes("My Career"), "/profile serves for the signed-in fixture");
  const chunkSrcs = [...profileHtml.matchAll(/src="([^"]+\.js)"/g)].map((m) => m[1]);
  let bundleText = profileHtml;
  for (const src of chunkSrcs) {
    try {
      bundleText += await (await fetch(new URL(src, BASE))).text();
    } catch {
      /* a missing chunk just narrows the census */
    }
  }
  for (const needle of [
    "Your professional record",
    "Cert Wallet",
    "when your cert expires",
    "Self-reported",
    "Log an application",
    "Your goal",
    "declared by you",
    "professional-record",
  ]) {
    check(bundleText.includes(needle), `served /profile carries the member words: "${needle}"`);
  }

  // --- Account deletion purges the professional record
  const d = await makeUser(BASE, `prec-del-${stamp}@example.com`, []);
  await put(BASE, "/api/member/record", { ...asUser(d), body: { story: storyIn, goal: goalIn } });
  await post(BASE, "/api/member/dates", {
    ...asUser(d),
    body: { credentialKey: "nremt-emt", issuer: "NREMT", date: "2028-03-31" },
  });
  await post(BASE, "/api/member/applications", {
    ...asUser(d),
    body: { department: "Delete-Me Fire", status: "applied" },
  });
  const delRes = await post(BASE, "/api/account/delete", { ...asUser(d), body: { confirmEmail: d.email } });
  check(delRes.status === 200, "fixture member's account deletion succeeds");
  const dbAfter = readDb();
  check(!(dbAfter.users ?? []).some((u) => u.id === d.userId), "deletion removes the user row");
  check(!(dbAfter.profiles ?? {})[d.userId], "deletion purges story + goal with the profile row");
  check(
    !(dbAfter.memberDates ?? []).some((x) => x.userId === d.userId),
    "deletion purges wallet / member-date rows",
  );
  check(
    !(dbAfter.applications ?? []).some((x) => x.userId === d.userId),
    "deletion purges application tracker rows",
  );
  check(
    (dbAfter.applications ?? []).some((x) => x.userId === a.userId),
    "another member's applications survive the deletion",
  );
} finally {
  await stopServer(server);
  try {
    await assertPortSilent(PORT, "professional-record");
  } catch (e) {
    hygieneFatal = e;
  }
  cleanupStoreDir(STORE_DIR);
}

console.log(`\nprofessional-record-audit: ${passed} passed, ${failed} failed`);
if (hygieneFatal) {
  console.error(hygieneFatal.message);
  process.exit(1);
}
if (failures.length) {
  console.log("failures:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
