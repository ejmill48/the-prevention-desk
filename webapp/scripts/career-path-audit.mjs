#!/usr/bin/env node
/**
 * Career Path Deep Build audit (2026-10-19) — the resume path + the
 * practice application judge, proven end to end.
 *
 *  1. UNIT — compiles lib/career.ts + lib/career-fixtures.ts standalone:
 *       · every judge fixture returns its pinned band, three runs in a
 *         row, with byte-identical verdicts (same answers → same band);
 *       · the boundary fixtures land exactly on the waitlist ceiling
 *         (weighted score 6 → waitlist, 7 → missed);
 *       · the deterministic resume checks catch every planted gap in
 *         the gap fixture (expired cert quoted verbatim, photo mention,
 *         missing education, unquantified bullets) and clear the clean
 *         fixture;
 *       · the AI fences hold at the validator: fabricated quotes are
 *         dropped, banned outcome language is dropped, unknown rubric
 *         ids are dropped, honest findings survive — and the judge's
 *         own correction templates are census-clean.
 *
 *  2. END-TO-END — boots `next start` on the DEV store and proves the
 *     account contract over HTTP:
 *       · signed-out → 401 on every career route, nothing written;
 *       · resume turn-in round trip (PUT → GET identical);
 *       · review round trip: the deterministic provider's findings
 *         catch the planted gaps and quote the member's own text;
 *       · practice submissions judge to the pinned bands over the
 *         wire, and a resubmission of identical answers returns the
 *         identical band (consistency across the seam);
 *       · a second member sees none of it (isolation);
 *       · the export carries the owner's career data and none of it
 *         leaks into the second member's export;
 *       · account deletion purges the career collections from disk;
 *       · the planted resume marker string NEVER appears in the
 *         server's captured output (document text is never logged).
 *
 * Prereq: `npm run build` has run. Usage: node scripts/career-path-audit.mjs
 * Exit 1 on any failure. Harness hygiene per scripts/harness-hygiene.mjs
 * (pid-derived port in the 4700 block, PD_CAREER_PORT pinnable; isolated
 * PD_DEVDB_DIR store; teardown proves the port silent).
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
const STORE_DIR = isolatedStoreDir("career-path");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const PORT = batteryPort("PD_CAREER_PORT", 4700, 37);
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
console.log("== Phase 1: career.ts unit (judge fixtures, fences, checks) ==");
let career;
let fixtures;
{
  const outDir = mkdtempSync(path.join(tmpdir(), "pd-career-"));
  execFileSync(
    path.join(WEBAPP, "node_modules", ".bin", "tsc"),
    [
      path.join(WEBAPP, "lib", "career.ts"),
      path.join(WEBAPP, "lib", "career-fixtures.ts"),
      "--outDir", outDir,
      "--module", "commonjs",
      "--target", "es2022",
      "--skipLibCheck",
    ],
    { stdio: "pipe" },
  );
  const require = createRequire(import.meta.url);
  career = require(path.join(outDir, "career.js"));
  fixtures = require(path.join(outDir, "career-fixtures.js"));

  for (const fx of fixtures.JUDGE_FIXTURES) {
    const verdicts = [0, 1, 2].map(() =>
      career.judgePracticeApplication(fx.make(), fixtures.FIXTURE_TODAY),
    );
    check(
      verdicts.every((v) => v.band === fx.expectBand),
      `fixture ${fx.name} → ${fx.expectBand}`,
      `got ${verdicts.map((v) => v.band).join(",")}`,
    );
    check(
      eq(verdicts[0], verdicts[1]) && eq(verdicts[1], verdicts[2]),
      `fixture ${fx.name} is deterministic across 3 runs`,
    );
    for (const field of fx.expectFields ?? []) {
      const fields = [...verdicts[0].blockers, ...verdicts[0].corrections].map((c) => c.field);
      check(fields.includes(field), `fixture ${fx.name} flags field "${field}"`, fields.join(","));
    }
    const allText = [...verdicts[0].blockers, ...verdicts[0].corrections].map((c) => c.text).join(" ");
    check(
      career.bannedOutcomeHits(allText).length === 0,
      `fixture ${fx.name} corrections are banned-language clean`,
    );
  }
  const b6 = fixtures.JUDGE_FIXTURES.find((f) => f.name === "waitlist-boundary-score-6");
  const b7 = fixtures.JUDGE_FIXTURES.find((f) => f.name === "missed-boundary-score-7");
  check(
    career.judgePracticeApplication(b6.make(), fixtures.FIXTURE_TODAY).score === 6,
    "boundary: score exactly 6 sits on the waitlist ceiling",
  );
  check(
    career.judgePracticeApplication(b7.make(), fixtures.FIXTURE_TODAY).score === 7,
    "boundary: score 7 crosses to missed (no blocker fired)",
  );

  // Deterministic resume checks — planted gaps caught, clean clears.
  const gap = career.checkResumeText(fixtures.GAP_RESUME_TEXT, fixtures.FIXTURE_TODAY);
  const expiredLine = "EMT — National Registry of EMTs, No. E1111111, expires 03/2024";
  check(
    gap.findings.some((f) => f.quote === expiredLine && f.rubricId === "credentials-as-evidence"),
    "gap resume: expired certification caught and quoted verbatim",
  );
  check(
    gap.findings.some((f) => f.rubricId === "built-for-the-reader" && /photo/i.test(f.text)),
    "gap resume: photo mention caught",
  );
  check(
    gap.findings.some((f) => f.rubricId === "education-training" && f.section === "education"),
    "gap resume: missing education cited by section (not invented)",
  );
  check(
    gap.findings.some((f) => f.rubricId === "department-language"),
    "gap resume: unquantified experience flagged",
  );
  check(
    gap.findings.every((f) => !f.quote || fixtures.GAP_RESUME_TEXT.includes(f.quote)),
    "gap resume: every quote is a verbatim substring of the member text",
  );
  const clean = career.checkResumeText(fixtures.CLEAN_RESUME_TEXT, fixtures.FIXTURE_TODAY);
  check(
    clean.findings.filter((f) => f.kind === "strength").length >= 2,
    "clean resume: strengths recognized",
    JSON.stringify(clean.findings),
  );
  check(
    !clean.findings.some((f) => /expiry in the past/i.test(f.text)),
    "clean resume: no false expired-cert flag",
  );
  const ranged = career.checkResumeText(fixtures.YEAR_RANGE_RESUME_TEXT, fixtures.FIXTURE_TODAY);
  check(
    ranged.findings.some((f) => /expiry in the past/i.test(f.text) && f.quote === "Certified EMT 2019-2024"),
    "year-range certification (2019-2024) reads as expired, quoted verbatim (recheck cure)",
    JSON.stringify(ranged.findings),
  );

  // The AI validator fences.
  const v = career.validateAiFindings(
    [
      { rubricId: "credentials-as-evidence", kind: "fix", text: "Fabricated evidence.", quote: "a line that is not in the resume" },
      { rubricId: "department-language", kind: "fix", text: "This resume will get you an interview." },
      { rubricId: "not-a-rubric-item", kind: "fix", text: "Off-rubric." },
      { rubricId: "department-language", kind: "fix", text: "This could really help you land the job." },
      { rubricId: "department-language", kind: "strength", text: "Panels will love this line." },
      { rubricId: "department-language", kind: "strength", text: "Your experience is rated gold-standard, top tier nationally.", quote: "about 900 calls a year" },
      { rubricId: "department-language", kind: "strength", text: "Quantified line.", quote: "about 900 calls a year" },
    ],
    fixtures.CLEAN_RESUME_TEXT,
  );
  check(v.kept.length === 1 && v.dropped === 6, "validator drops fabricated quote + banned language (direct AND softened) + invented rating + unknown rubric id", JSON.stringify(v));
  check(
    career.bannedOutcomeHits("This will get you an interview, guaranteed.").length >= 2,
    "banned-language census catches prediction + guarantee",
  );
  check(
    career.bannedOutcomeHits("This could really help you land the job.").length >= 1 &&
      career.bannedOutcomeHits("Panels will love this.").length >= 1 &&
      career.bannedOutcomeHits("Fix the dates and this section reads the way panels score it.").length === 0,
    "banned-language census catches softened outcome claims without flagging plain coaching",
  );

  // Sanitizers + text assembly.
  check(career.sanitizePracticeAnswers("junk") === null, "practice sanitizer refuses non-object");
  check(career.sanitizeResumeDoc(null) === null, "resume sanitizer refuses null");
  const doc = career.sanitizeResumeDoc({
    outline: { fullName: "Alex Rivera", certifications: [{ name: "EMT", issuer: "NREMT", number: "E1", expiry: "2028-03" }] },
    draftText: "",
    selfCheck: { ratings: { "credentials-as-evidence": "have", bogus: "have" }, fixList: "x" },
  });
  check(doc.selfCheck.ratings["credentials-as-evidence"] === "have" && !("bogus" in doc.selfCheck.ratings),
    "self-check ratings validate against the rubric ids");
  const assembled = career.resumeTextOf(doc);
  check(assembled.source === "outline" && assembled.text.includes("EMT"), "outline assembles to reviewable text");
  const drafted = career.resumeTextOf({ ...doc, draftText: "  pasted words  " });
  check(drafted.source === "draft" && drafted.text === "pasted words", "pasted draft wins over the outline");
}

// ---------------------------------------------------------------------------
// Phase 2 — HTTP end-to-end
// ---------------------------------------------------------------------------
console.log("== Phase 2: /api/career/* over HTTP (dev store) ==");

const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  PD_DEVDB_DIR: STORE_DIR,
  // The password gate (proxy.ts) defaults ON; batteries run with it off,
  // per the standing battery discipline.
  GATE_ENABLED: "0",
  // Pin the deterministic review provider regardless of the caller's
  // shell: the round trip below asserts its real name.
  CAREER_REVIEW_PROVIDER: "deterministic",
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
const asUser = (user) => ({ [CK]: user[CK] });

const b64url = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
const stamp = Date.now();
async function makeUser(base, email) {
  const res = await post(base, "/api/dev/register", { body: { email, displayName: "Audit" } });
  if (res.status !== 200) throw new Error(`register ${email} → ${res.status}`);
  const userId = res.data.userId;
  const sn = "pd" + "_session";
  const en = "pd" + "_ent";
  const header = [sn, b64url({ id: userId, email })].join("=") + "; " + [en, b64url([])].join("=");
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
    const bak = `${p}.career-audit-bak`;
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

const MARKER = "ZXQWMARKER9911";
let server = null;
acquireBatteryLocks(WEBAPP, "career-path");
await hygienePreflight([PORT], "set PD_CAREER_PORT to a free port");
const devBak = backup(DEV_DB);
try {
  server = startServer(PORT, CLEAN_ENV);
  const up = await waitReady(BASE);
  check(up, "server boots on the dev store");
  assertBootIdentity(server, up, "career-path");

  // --- signed-out posture: 401 everywhere, nothing written
  check((await get(BASE, "/api/career/resume")).status === 401, "signed-out resume GET → 401");
  check((await put(BASE, "/api/career/resume", { body: { doc: {} } })).status === 401, "signed-out resume PUT → 401");
  check((await get(BASE, "/api/career/resume/review")).status === 401, "signed-out reviews GET → 401");
  check((await post(BASE, "/api/career/resume/review", { body: {} })).status === 401, "signed-out review POST → 401");
  check((await get(BASE, "/api/career/practice-application")).status === 401, "signed-out practice GET → 401");
  check((await post(BASE, "/api/career/practice-application", { body: { answers: {} } })).status === 401, "signed-out practice POST → 401");
  check((await get(BASE, "/api/member/export")).status === 401, "signed-out export → 401");

  const a = await makeUser(BASE, `career-a-${stamp}@example.com`);
  const b = await makeUser(BASE, `career-b-${stamp}@example.com`);

  // --- resume turn-in round trip
  const gapDoc = {
    outline: {
      fullName: "Jordan Ellis",
      cityState: "Everett, WA",
      phone: "(425) 555-0109",
      email: "jordan.ellis@example.com",
      certifications: [
        { name: "EMT", issuer: "National Registry of EMTs", number: MARKER, expiry: "2024-03" },
        { name: "CPR", issuer: "American Heart Association", number: "", expiry: "" },
      ],
      experience: [
        { title: "Firefighter (volunteer)", org: "County Fire District 12", start: "2022-01", end: "present",
          bullets: "Responded to calls and helped the crew with tasks\nDid station duties and checks" },
      ],
      education: [],
      training: "",
      skills: "Engines, ladders. Photo available on request.",
    },
    draftText: "",
    selfCheck: { ratings: { "credentials-as-evidence": "partial" }, fixList: "Renew the EMT cert." },
  };
  const putRes = await put(BASE, "/api/career/resume", { ...asUser(a), body: { doc: gapDoc } });
  check(putRes.status === 200 && putRes.data.ok === true, "owner turns in a resume document");
  const getRes = await get(BASE, "/api/career/resume", asUser(a));
  check(
    getRes.status === 200 && getRes.data.doc.outline.certifications[0].number === MARKER,
    "turned-in document reads back to its owner",
  );
  const bDoc = await get(BASE, "/api/career/resume", asUser(b));
  check(
    bDoc.status === 200 && bDoc.data.doc.outline.fullName === "" && bDoc.data.doc.draftText === "",
    "second member's resume is the empty document (isolation)",
  );

  // --- review round trip: planted gaps caught, member's words quoted
  const rev = await post(BASE, "/api/career/resume/review", { ...asUser(a), body: {} });
  check(rev.status === 200 && rev.data.review, "review runs on the saved document", JSON.stringify(rev.data).slice(0, 200));
  if (rev.data.review) {
    const r = rev.data.review;
    check(r.provider === "deterministic-rubric", "dev review names its real provider", r.provider);
    check(
      r.findings.some((f) => /expiry in the past/i.test(f.text) && typeof f.quote === "string" && f.quote.length > 0),
      "review catches the planted expired certification",
      JSON.stringify(r.findings).slice(0, 300),
    );
    const assembledText = career.resumeTextOf(career.sanitizeResumeDoc(gapDoc)).text;
    check(
      r.findings.every((f) => !f.quote || assembledText.includes(f.quote)),
      "every review quote is a verbatim substring of the member's assembled text",
    );
    check(
      r.findings.some((f) => f.rubricId === "education-training"),
      "review flags the missing education section",
    );
  }
  const bReviews = await get(BASE, "/api/career/resume/review", asUser(b));
  check(eq(bReviews.data.reviews, []), "second member has no reviews (isolation)");

  // --- practice judging over the wire + resubmission consistency
  const todayStr = new Date().toISOString().slice(0, 10);
  const wire = (fxName) => {
    const fx = fixtures.JUDGE_FIXTURES.find((f) => f.name === fxName);
    const answers = fx.make();
    answers.signedDate = todayStr;
    return answers;
  };
  const p1 = await post(BASE, "/api/career/practice-application", { ...asUser(a), body: { answers: wire("clean-complete") } });
  check(p1.status === 200 && p1.data.submission.verdict.band === "interview", "wire: clean application → You got an interview", JSON.stringify(p1.data).slice(0, 200));
  const p2 = await post(BASE, "/api/career/practice-application", { ...asUser(a), body: { answers: wire("waitlist-boundary-score-6") } });
  check(p2.status === 200 && p2.data.submission.verdict.band === "waitlist", "wire: boundary-6 application → On the waitlist", JSON.stringify(p2.data?.submission?.verdict ?? {}).slice(0, 200));
  const p3 = await post(BASE, "/api/career/practice-application", { ...asUser(a), body: { answers: wire("missed-no-attestation") } });
  check(p3.status === 200 && p3.data.submission.verdict.band === "missed", "wire: unattested application → Missed the list");
  const p1again = await post(BASE, "/api/career/practice-application", { ...asUser(a), body: { answers: wire("clean-complete") } });
  check(
    p1again.data.submission.verdict.band === p1.data.submission.verdict.band &&
      eq(p1again.data.submission.verdict, p1.data.submission.verdict),
    "wire: identical resubmission → identical verdict (consistency)",
  );
  const hist = await get(BASE, "/api/career/practice-application", asUser(a));
  check(hist.data.submissions.length === 4, "practice history holds all four submissions", String(hist.data.submissions?.length));
  const bHist = await get(BASE, "/api/career/practice-application", asUser(b));
  check(eq(bHist.data.submissions, []), "second member's practice history is empty (isolation)");

  // --- export scoping
  const expA = await get(BASE, "/api/member/export", asUser(a));
  check(
    expA.data.careerResume?.outline?.certifications?.[0]?.number === MARKER &&
      Array.isArray(expA.data.practiceApplications) && expA.data.practiceApplications.length === 4 &&
      Array.isArray(expA.data.careerReviews) && expA.data.careerReviews.length === 1,
    "owner's export carries their career data",
  );
  const expB = await get(BASE, "/api/member/export", asUser(b));
  check(
    (expB.data.careerResume === null || expB.data.careerResume === undefined) &&
      eq(expB.data.practiceApplications ?? [], []) &&
      !JSON.stringify(expB.data).includes(MARKER),
    "second member's export holds none of it",
  );

  // --- disk state: owner-keyed rows only
  const db = readDb();
  check(
    Object.keys(db.careerResumes ?? {}).length === 1 && !!db.careerResumes[a.userId],
    "dev store holds exactly the owner's resume row",
  );
  check(
    (db.practiceApplications ?? []).every((r) => r.userId === a.userId),
    "every practice row on disk is keyed to its owner",
  );

  // --- deletion purges the career collections (proof off stored state)
  const c = await makeUser(BASE, `career-c-${stamp}@example.com`);
  await put(BASE, "/api/career/resume", { ...asUser(c), body: { doc: gapDoc } });
  await post(BASE, "/api/career/practice-application", { ...asUser(c), body: { answers: wire("clean-complete") } });
  const delRes = await post(BASE, "/api/account/delete", { ...asUser(c), body: { confirmEmail: c.email } });
  check(delRes.status === 200, "third member's account deletion succeeds");
  const dbAfter = readDb();
  check(
    !(dbAfter.careerResumes ?? {})[c.userId] &&
      (dbAfter.careerReviews ?? []).every((r) => r.userId !== c.userId) &&
      (dbAfter.practiceApplications ?? []).every((r) => r.userId !== c.userId),
    "deletion purges the career collections from the dev store",
  );
  check(
    !!dbAfter.careerResumes[a.userId],
    "the surviving member's career data is untouched by another's deletion",
  );

  // --- document text never reaches the server logs
  const logs = serverOutput.join("");
  check(!logs.includes(MARKER), "planted resume marker never appears in server output (no document text in logs)");
} finally {
  await stopServer(server);
  try {
    await assertPortSilent(PORT, "career-path");
  } catch (e) {
    hygieneFatal = e;
  }
  restore(DEV_DB, devBak);
  cleanupStoreDir(STORE_DIR);
}

console.log(`\ncareer-path-audit: ${passed} passed, ${failed} failed`);
if (hygieneFatal) {
  console.error(hygieneFatal.message);
  process.exit(1);
}
if (failures.length) {
  console.log("failures:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
