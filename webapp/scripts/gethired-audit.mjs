#!/usr/bin/env node
/**
 * Get Hired Wave 2a audit (2026-10-19) — the core loop, proven end to
 * end: bank + access + adapter + APIs + run room data + inbox, plus
 * Addendum 2 (trend + restart/weakest-dimension) and the wave-2c
 * review-token wiring (consumeReviewToken + the eligibility ladder).
 *
 *  1. UNIT — compiles the pure libs standalone:
 *       · bank: 12 postings, unique ids, fictional line, gates
 *         evaluate (incl. certification-gate currency, Fix 2), and
 *         the NO-ATTACHMENTS removal checks (Eric's ruling, Oct 20,
 *         2026 — this section previously classified attachment
 *         findings + the Wrong-Envelope Drill; that surface is
 *         removed entire and the checks now prove the removal);
 *       · weakestDimension: resume / mechanics / application /
 *         interview each win their constructed case; null on empty.
 *  2. HTTP — boots `next start` on the DEV store and drives the FULL
 *     loop on test accounts: signed-out 401s · draw pool exclusion ·
 *     autosave + attempt binding · proofread mechanics-only keys ·
 *     clean submit → passed with NO score/band keys anywhere in the
 *     response · double-submit → one consumption · sealed GET ·
 *     inbox pre-reveal has no kind · store-edited reveal → resume
 *     round → band equals the engine's own computation · screen-fail
 *     and integrity letters after reveal · stage-gating denials ·
 *     the practice tool untouched · TWO-LOOP trend + restart routing
 *     · review-token: a review token can never pay for a run; the
 *     second review consumes exactly one ai_review row (basis
 *     "token"); PLUS basis beats the token; review absence never
 *     changes the band (basis "none", identical band).
 *
 * Store edits (reveal backdating, token seeding, cooldown backdating)
 * happen with the server STOPPED — the dev store caches in memory,
 * so each edit rides a stop → mutate → restart cycle, which is also
 * the honest rehearsal of "the file is the record."
 *
 * Prereq: `npm run build` has run. Usage: node scripts/gethired-audit.mjs
 * Exit 1 on any failure. Harness hygiene per scripts/harness-hygiene.mjs
 * (pid-derived port in the 5700 block, PD_GETHIRED_PORT pinnable;
 * isolated PD_DEVDB_DIR store; teardown proves the port silent).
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
const STORE_DIR = isolatedStoreDir("gethired");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const PORT = batteryPort("PD_GETHIRED_PORT", 5700, 97);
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
const deepKeys = (v, acc = new Set()) => {
  if (Array.isArray(v)) v.forEach((x) => deepKeys(x, acc));
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) { acc.add(k); deepKeys(x, acc); }
  return acc;
};

// ---------------------------------------------------------------------------
// Phase 1 — unit
// ---------------------------------------------------------------------------
console.log("== Phase 1: bank + weakest-dimension unit ==");
let career, fixtures, gh, ghfx, bank, view;
{
  const outDir = mkdtempSync(path.join(tmpdir(), "pd-gh-audit-"));
  execFileSync(
    path.join(WEBAPP, "node_modules", ".bin", "tsc"),
    [
      path.join(WEBAPP, "lib", "career.ts"),
      path.join(WEBAPP, "lib", "career-fixtures.ts"),
      path.join(WEBAPP, "lib", "gethired.ts"),
      path.join(WEBAPP, "lib", "gethired-fixtures.ts"),
      path.join(WEBAPP, "lib", "gethired-bank.ts"),
      path.join(WEBAPP, "lib", "gethired-view.ts"),
      "--outDir", outDir,
      "--module", "commonjs",
      "--target", "es2022",
      "--skipLibCheck",
      "--strict",
      // The view adapter's TYPE-only imports pull the server seam's
      // module graph into the type check (erased at runtime — the
      // emitted view requires only ./gethired).
      "--esModuleInterop",
    ],
    { stdio: "pipe" },
  );
  const require = createRequire(import.meta.url);
  career = require(path.join(outDir, "career.js"));
  fixtures = require(path.join(outDir, "career-fixtures.js"));
  gh = require(path.join(outDir, "gethired.js"));
  ghfx = require(path.join(outDir, "gethired-fixtures.js"));
  bank = require(path.join(outDir, "gethired-bank.js"));
  view = require(path.join(outDir, "gethired-view.js"));

  check(bank.GH_POSTINGS.length === 12, "bank holds exactly 12 postings", String(bank.GH_POSTINGS.length));
  check(new Set(bank.GH_POSTINGS.map((p) => p.id)).size === 12, "posting ids are unique");
  check(bank.GH_POSTINGS.every((p) => p.department && p.instructions.length >= 5 && p.gates.length >= 1), "every posting carries instructions + at least one gate");
  check(bank.FICTIONAL_LINE.includes("fictional department"), "the fictional line exists and says so");
  const clean = fixtures.cleanApplication();
  const p01 = bank.postingById("gh-p01-alder-creek");
  const p06 = bank.postingById("gh-p06-bay-shore");
  check(bank.evaluatePosting(clean, p01).gate.failed === false, "clean answers pass the Alder Creek gates (EMT + license)");
  check(bank.evaluatePosting(clean, p06).gate.failed === true, "clean answers FAIL the Bay Shore paramedic gate (a gate is a fact, not a vibe)");
  const noLicense = fixtures.cleanApplication(); noLicense.hasLicense = false;
  check(bank.evaluatePosting(noLicense, p01).gate.failed === true, "the license gate fails when the answer is No");
  const gateFiring = bank.evaluatePosting(noLicense, p01).gate.findings[0];
  check(gateFiring && gateFiring.fieldClass === "B" && gateFiring.severity === "major", "gate findings are Class B majors (cap-only input)");

  // Certification gates are CURRENCY facts (Fix 2, Oct 20, 2026 —
  // panel E-2: name-presence let a disclosed-expired required EMT
  // pass the gate, so the Band-2 cap never engaged). An expired
  // required credential fails the gate; the same credential current
  // passes it.
  const expiredEmt = fixtures.cleanApplication(); expiredEmt.certs[0].expiry = "2024-03";
  check(bank.evaluatePosting(expiredEmt, p01).gate.failed === true, "Fix 2: an EXPIRED required EMT fails the Alder Creek gate (currency, not name presence)");
  check(bank.evaluatePosting(expiredEmt, p01).gate.findings.some((f) => f.fieldClass === "B"), "Fix 2: the currency failure fires as a Class B gate finding (the cap input)");

  // NO ATTACHMENTS (Eric's ruling, Oct 20, 2026): the application has
  // no attachments at all. The Wave 2a checks that stood here
  // classified attachment findings (required major / forbidden major /
  // requested minor) and the Wrong-Envelope Drill; that surface is
  // REMOVED, and these checks prove the removal instead.
  check(bank.GH_POSTINGS.every((p) => !("attachments" in p) && !("wrongEnvelopeDrill" in p)), "removal: no posting carries an attachment schedule or a drill flag");
  check(!("attachments" in bank.postingPublic(p01)) && !("wrongEnvelopeDrill" in bank.postingPublic(p01)), "removal: the public posting shape carries no attachment schedule");
  check(!("attachmentFindings" in bank.evaluatePosting(clean, p01)), "removal: evaluatePosting returns the gate only — no attachment findings surface");
  check(typeof bank.sanitizeAttachments === "undefined", "removal: the attachments sanitizer is gone");

  // weakestDimension — one constructed win per dimension.
  const today = new Date();
  const cleanResult = gh.judgeGameApplication(fixtures.cleanApplication(), today, null, undefined, { failed: false, findings: [] });
  const bandRoundOf = (result, rs) => ({ result, resumeScoreValue: rs, crossCheckFindings: [], review: null });
  const wResume = view.weakestDimension({ screen: cleanResult, bandRound: bandRoundOf(cleanResult, 30), interviewScore: null });
  check(wResume && wResume.dimension === "resume" && wResume.helpHref === "/profile/resume", "weakest: a collapsed resume names the resume dimension + Resume Builder door");
  const mechAnswers = fixtures.cleanApplication();
  mechAnswers.gapExplanation = "My exprience in servise work helped me recieve seperate honors that occured last year.";
  const mechResult = gh.judgeGameApplication(mechAnswers, today, null, undefined, { failed: false, findings: [] });
  check(mechResult.mechanics.totalDeduction > 0 && mechResult.baseApplicationScore === 100, "mechanics fixture: deduction lands, content score stays 100");
  const wMech = view.weakestDimension({ screen: mechResult, bandRound: bandRoundOf(mechResult, 95), interviewScore: null });
  check(wMech && wMech.dimension === "mechanics", "weakest: surface deductions on strong content name mechanics", JSON.stringify(wMech));
  const blockerAnswers = fixtures.cleanApplication(); blockerAnswers.attested = false;
  const blockerResult = gh.judgeGameApplication(blockerAnswers, today, null, undefined, { failed: false, findings: [] });
  const wApp = view.weakestDimension({ screen: blockerResult, bandRound: null, interviewScore: null });
  check(wApp && wApp.dimension === "application", "weakest: a blocker-heavy application names the application dimension");
  const wInt = view.weakestDimension({ screen: cleanResult, bandRound: bandRoundOf(cleanResult, 95), interviewScore: { totalScore: 40 } });
  check(wInt && wInt.dimension === "interview", "weakest: a collapsed panel names the interview dimension");
  check(view.weakestDimension({ screen: null, bandRound: null, interviewScore: null }) === null, "weakest: nothing scored → null");

  // F-3 census (coordinator ruling on the QA recheck, Oct 19, 2026):
  // the band page is a VERDICT surface — its restart block names no
  // product, even factually. The dashboard (a non-verdict surface)
  // keeps its factual economy copy and is NOT censused here.
  const clientSrc = fs.readFileSync(path.join(WEBAPP, "app", "profile", "get-hired", "[runId]", "run-room-client.tsx"), "utf8");
  const restartBlock = clientSrc.slice(clientSrc.indexOf("{restart &&"));
  check(!/PLUS|Run Pack/.test(restartBlock), "F-3 census: the band page's restart block contains NO \"PLUS\" / \"Run Pack\" strings", (restartBlock.match(/PLUS|Run Pack/g) ?? []).join(","));
  check(/banked tag/.test(restartBlock) && /next loop opens/.test(restartBlock), "F-3: the restart block uses the neutral form (next loop opens [date]; banked tag → dashboard)");
  check(!/integrityFail/.test(clientSrc.slice(clientSrc.indexOf("const [provisional"), clientSrc.indexOf("const [proof"))),
    "RT-03 census: the run room's post-submit state carries no integrity flag (provisional is { passed, letterDate } only)");
}

/** The engine's own expectation for a resume round — the HTTP band
 *  must equal this, computed here from the same inputs. */
function expectedBand(answers, resumeText, posting) {
  const today = new Date();
  const evaluation = bank.evaluatePosting(answers, posting);
  const facts = career.checkResumeText(resumeText, today).facts;
  const rs = gh.resumeScore(facts);
  const result = gh.judgeGameApplication(answers, today, rs, resumeText, evaluation.gate);
  return result.finalBand ? result.finalBand.band : null;
}

// ---------------------------------------------------------------------------
// Phase 2 — HTTP end-to-end
// ---------------------------------------------------------------------------
console.log("== Phase 2: the core loop over HTTP (dev store) ==");

const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  PD_DEVDB_DIR: STORE_DIR,
  GATE_ENABLED: "0",
  PD_DEV_ROUTES: "1",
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
  try { data = JSON.parse(text); } catch { /* status checks still apply */ }
  return { status: res.status, data, text };
}
const post = (base, p, opts) => call(base, "POST", p, opts);
const get = (base, p, opts) => call(base, "GET", p, opts);
const patch = (base, p, opts) => call(base, "PATCH", p, opts);
const put = (base, p, opts) => call(base, "PUT", p, opts);
const asUser = (user) => ({ [CK]: user[CK] });

const b64url = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
const stamp = Date.now();
async function makeUser(base, email, entitlements = []) {
  const res = await post(base, "/api/dev/register", { body: { email, displayName: "Audit" } });
  if (res.status !== 200) throw new Error(`register ${email} → ${res.status}`);
  const userId = res.data.userId;
  const sn = "pd" + "_session";
  const en = "pd" + "_ent";
  const header = [sn, b64url({ id: userId, email })].join("=") + "; " + [en, b64url(entitlements)].join("=");
  return { userId, email, [CK]: header };
}
const plusEntitlement = () => [{
  id: "ent-battery-plus", userId: "", productSlug: "plus-3mo", source: "purchase",
  orderId: null, startsAt: new Date(Date.now() - 86400000).toISOString(),
  expiresAt: new Date(Date.now() + 90 * 86400000).toISOString(),
}];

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
async function waitReady(base, tries = 90) {
  for (let i = 0; i < tries; i++) {
    try { const res = await fetch(`${base}/`); if (res.status < 500) return true; } catch { /* not up */ }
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
const PAST = new Date(Date.now() - 3600000).toISOString();

/** Stop the server, mutate the store file, restart, prove identity. */
async function editCycle(label, mutate) {
  await stopServer(server);
  const db = readDb();
  mutate(db);
  writeDb(db);
  server = startServer();
  const up = await waitReady(BASE);
  check(up, `server reboots after edit: ${label}`);
  assertBootIdentity(server, up, "gethired");
}
const backdateLetters = (db, userId) => {
  for (const l of db.getHiredLetters ?? []) if (l.userId === userId) l.revealAt = PAST;
  for (const r of db.getHiredRuns ?? []) if (r.userId === userId && r.letter1RevealAt) r.letter1RevealAt = PAST;
};
const backdateConsumed = (db, userId, days) => {
  const t = new Date(Date.now() - days * 86400000).toISOString();
  for (const r of db.getHiredRuns ?? []) if (r.userId === userId && r.consumedAt) r.consumedAt = t;
};
const seedUnlock = (db, userId, source, id) => {
  (db.getHiredUnlocks ??= []).push({ id, userId, source, grantedAt: new Date().toISOString() });
};

const todayStr = () => new Date().toISOString().slice(0, 10);
const wireClean = () => { const a = fixtures.cleanApplication(); a.signedDate = todayStr(); return a; };

async function drawAndSubmit(user, answers, postingHint) {
  const draw = await post(BASE, "/api/gethired/draw", { ...asUser(user), body: {} });
  if (draw.status !== 200) throw new Error(`draw → ${draw.status}: ${JSON.stringify(draw.data).slice(0, 200)}`);
  const runId = draw.data.runId;
  const posting = draw.data.posting;
  if (postingHint) check(posting.id === postingHint, `draw lands on ${postingHint}`, posting.id);
  const saved = await patch(BASE, `/api/gethired/run/${runId}`, { ...asUser(user), body: { practice: answers } });
  check(saved.status === 200, `autosave lands for run ${runId.slice(-6)}`, JSON.stringify(saved.data).slice(0, 160));
  const submit = await post(BASE, `/api/gethired/run/${runId}/submit`, { ...asUser(user), body: {} });
  return { runId, posting, submit };
}
async function seedResume(user, text) {
  const doc = { outline: { fullName: "", cityState: "", phone: "", email: "", certifications: [], experience: [], education: [], training: "", skills: "" }, draftText: text, selfCheck: { ratings: {}, fixList: "" } };
  const res = await put(BASE, "/api/career/resume", { ...asUser(user), body: { doc } });
  check(res.status === 200, "resume seeded through the career API", JSON.stringify(res.data).slice(0, 120));
}

acquireBatteryLocks(WEBAPP, "gethired");
await hygienePreflight([PORT], "set PD_GETHIRED_PORT to a free port");
try {
  server = startServer();
  const up = await waitReady(BASE);
  check(up, "server boots on the dev store");
  assertBootIdentity(server, up, "gethired");

  // --- signed-out posture
  check((await get(BASE, "/api/gethired")).status === 401, "signed-out dashboard → 401");
  check((await post(BASE, "/api/gethired/draw", { body: {} })).status === 401, "signed-out draw → 401");
  check((await get(BASE, "/api/gethired/run/nope")).status === 401, "signed-out run GET → 401");
  check((await get(BASE, "/api/gethired/inbox")).status === 401, "signed-out inbox → 401");

  const A = await makeUser(BASE, `gh-a-${stamp}@example.com`);
  const B = await makeUser(BASE, `gh-b-${stamp}@example.com`);

  // --- User A, loop 1: draw, autosave, proofread, submit
  const drawA = await post(BASE, "/api/gethired/draw", { ...asUser(A), body: {} });
  check(drawA.status === 200 && drawA.data.runId, "A draws a run", JSON.stringify(drawA.data).slice(0, 160));
  const runA1 = drawA.data.runId;
  const postingA1 = drawA.data.posting;
  check(!!bank.postingById(postingA1.id), "A's first draw is a bank posting (RT-08: the draw is a true random draw — no fixed first posting)", postingA1.id);
  check((await post(BASE, "/api/gethired/draw", { ...asUser(A), body: {} })).status === 409, "second draw with a live run → 409");

  const answersA = wireClean();
  // "Another posting" must be chosen against the ACTUAL draw (RT-08
  // made draws random; the hardcoded gh-p02 this used to name is
  // sometimes the run's own posting, which the route correctly
  // accepts — determinism census, Lane A's evolution note).
  const otherPosting = bank.GH_POSTINGS.find((p) => p.id !== postingA1.id);
  const bindTry = await patch(BASE, `/api/gethired/run/${runA1}`, { ...asUser(A), body: { postingId: otherPosting.id, practice: answersA } });
  check(bindTry.status === 400, "attempt binding: a PATCH naming another posting is rejected", String(bindTry.status));
  const saveA = await patch(BASE, `/api/gethired/run/${runA1}`, { ...asUser(A), body: { practice: answersA } });
  check(saveA.status === 200, "autosave lands (practice envelope)");

  const proof = await post(BASE, `/api/gethired/run/${runA1}/proofread`, { ...asUser(A), body: { practice: answersA } });
  check(proof.status === 200 && proof.data.preview, "proofread returns a preview");
  const proofKeys = Object.keys(proof.data.preview ?? {}).sort();
  check(eq(proofKeys, ["backgroundDeduction", "findings", "grammarDeduction", "layoutDeduction", "mechanicsCombinedDeduction", "spellingDeduction", "totalDeduction"]),
    "proofread preview is mechanics-only keys, structurally", proofKeys.join(","));
  check(!/fabrication|integrity/i.test(JSON.stringify(proof.data)), "proofread output never mentions fabrication or integrity");

  const submitA1 = await post(BASE, `/api/gethired/run/${runA1}/submit`, { ...asUser(A), body: {} });
  check(submitA1.status === 200 && submitA1.data.passed === true, "clean fixture application → passed:true (the §3.2 provisional)", JSON.stringify(submitA1.data).slice(0, 200));
  const FORBIDDEN = ["band", "bandLabel", "applicationScore", "resumeScore", "compositeScore", "totalScore", "verdict", "score", "outcome", "subject", "body"];
  const leaked = FORBIDDEN.filter((k) => deepKeys(submitA1.data).has(k));
  check(leaked.length === 0, "submit response carries NO score/band/verdict keys (recursive census)", leaked.join(","));
  const submitA1again = await post(BASE, `/api/gethired/run/${runA1}/submit`, { ...asUser(A), body: {} });
  check(submitA1again.status === 200 && submitA1again.data.alreadySubmitted === true, "double-submit returns the stored state (idempotent)");
  {
    const db = readDb();
    const consumed = (db.getHiredRuns ?? []).filter((r) => r.userId === A.userId && r.consumedAt);
    check(consumed.length === 1, "exactly ONE consumption in the store after double-submit", String(consumed.length));
    check((db.getHiredLetters ?? []).filter((l) => l.userId === A.userId).length === 1, "exactly ONE Letter 1 after double-submit");
  }
  const sealedGet = await get(BASE, `/api/gethired/run/${runA1}`, asUser(A));
  check(sealedGet.status === 200 && sealedGet.data.view.screening && eq(Object.keys(sealedGet.data.view.screening), ["revealAt"]),
    "sealed GET: screening is { revealAt } only — no verdict keys");
  check(!("attachmentFindings" in (sealedGet.data ?? {})) && !("attachments" in (sealedGet.data?.envelope ?? {})),
    "removal (Eric's ruling, Oct 20, 2026): the run GET carries no attachment findings and the envelope carries no attachments");
  check((await post(BASE, `/api/gethired/run/${runA1}/resume`, { ...asUser(A), body: {} })).status === 409, "resume POST before reveal → 409");
  check((await patch(BASE, `/api/gethired/run/${runA1}`, { ...asUser(A), body: { practice: answersA } })).status === 409, "PATCH after submit → 409");
  check((await get(BASE, `/api/gethired/run/${runA1}`, asUser(B))).status === 404, "another member's run id → 404");
  check((await post(BASE, `/api/gethired/run/${runA1}/proofread`, { ...asUser(A), body: { practice: answersA } })).status === 409,
    "RT-13: proofread AFTER submit → 409 (the Proofread Pass is bound to the pre-submit state)");
  const inboxPre = await get(BASE, "/api/gethired/inbox", asUser(A));
  check(inboxPre.data.letters.length === 1 && inboxPre.data.letters[0].revealed === false && !("kind" in inboxPre.data.letters[0]) && !("subject" in inboxPre.data.letters[0]),
    "inbox pre-reveal: the letter exists with NO kind and NO subject");
  const dashA1 = await get(BASE, "/api/gethired", asUser(A));
  // RE-ANCHORED 2026-10-23 (coordinator reconciliation, P5 record §1):
  // this check previously expected nextFreeDate to be a DATE right
  // after submit — the Wave-2a expectation that a bare submit starts
  // the cadence clock. Eric's Oct 20, 2026 cadence ruling (MC-03,
  // lib/gethired-access.server.ts) anchors the clock at COMPLETION of
  // a full run: a consumed-but-ungraded run starts no clock, so after
  // submit (no finalBand yet) nextFreeDate is null and the free door
  // stands open on paper while the live run holds the slot. The
  // engine follows the ruling; the battery now asserts the ruling.
  // The complementary half — a DATE appears once loop 1 completes —
  // is asserted at dashA2 below.
  // SERVED-CONTRACT note (2026-10-23, records lane): the dashboard
  // route serves access WITHOUT nextFreeAt (the seam returns it; the
  // route drops it). The battery asserts the SERVED contract only —
  // nextFreeDate + tokenCount — in both halves of this pair.
  check(dashA1.data.access.nextFreeDate === null && dashA1.data.access.tokenCount === 0,
    "dashboard after submit: NO free-loop date yet (clock starts at completion, MC-03 ruling); token count 0");

  // --- User B: screen-fail (blocker answers)
  const blockerAnswers = wireClean(); blockerAnswers.attested = false;
  const { runId: runB1, submit: submitB1 } = await drawAndSubmit(B, blockerAnswers);
  check(submitB1.status === 200 && submitB1.data.passed === false, "blocker application → passed:false (letter still seals)");

  // --- Edit cycle 1: reveal A1 + B letters; seed A's ai_review token
  await editCycle("reveal A1+B letters, seed A review token", (db) => {
    backdateLetters(db, A.userId);
    backdateLetters(db, B.userId);
    seedUnlock(db, A.userId, "ai_review", "ghunl-battery-review-a");
  });

  const inboxA = await get(BASE, "/api/gethired/inbox", asUser(A));
  check(inboxA.data.letters[0].revealed === true && inboxA.data.letters[0].kind === "resume_invite" && /resume/i.test(inboxA.data.letters[0].body),
    "after reveal: A's letter is the resume invitation, body rendered");
  const inboxB = await get(BASE, "/api/gethired/inbox", asUser(B));
  check(inboxB.data.letters[0].kind === "not_selected", "after reveal: B's letter kind is not_selected");
  check((await post(BASE, `/api/gethired/run/${runB1}/resume`, { ...asUser(B), body: {} })).status === 409, "resume POST on a screen-failed run → 409");
  const runB = await get(BASE, `/api/gethired/run/${runB1}`, asUser(B));
  check(runB.data.restart && runB.data.restart.reason === "screen_out", "B's terminal loop carries a restart block (screen_out)", JSON.stringify(runB.data.restart).slice(0, 160));

  // A's resume round — GAP resume → weaker round, free_first review.
  await seedResume(A, fixtures.GAP_RESUME_TEXT);
  const resumeA1 = await post(BASE, `/api/gethired/run/${runA1}/resume`, { ...asUser(A), body: {} });
  const expectA1 = expectedBand(answersA, fixtures.GAP_RESUME_TEXT, bank.postingById(postingA1.id));
  check(resumeA1.status === 200 && resumeA1.data.view.finalBand?.band === expectA1,
    "A loop 1: band issued and equals the engine's own computation", `got ${resumeA1.data.view?.finalBand?.band}, engine ${expectA1}`);
  check(resumeA1.data.reviewBasis === "free_first" && resumeA1.data.review, "A loop 1: first in-game review is free (basis free_first, review present)");
  const runA1After = await get(BASE, `/api/gethired/run/${runA1}`, asUser(A));
  check(runA1After.data.restart && runA1After.data.restart.weakest?.dimension === "resume" && runA1After.data.restart.weakest?.helpHref === "/profile/resume",
    "A loop 1 restart: weakest dimension is the RESUME, routed to the Resume Builder", JSON.stringify(runA1After.data.restart).slice(0, 200));
  const dashA2 = await get(BASE, "/api/gethired", asUser(A));
  const trendA = (dashA2.data.history ?? []).find((h) => h.view.id === runA1);
  check(!!trendA && trendA.view.finalBand?.band === expectA1 && typeof trendA.view.finalBand?.resumeScore === "number" && typeof trendA.view.finalBand?.applicationScore === "number",
    "dashboard trend: loop 1 is KEPT with band + application + resume scores, PRACTICE-shaped");
  check(dashA2.data.access.tokenCount === 0, "dashboard token count reads LOOP tokens only — the seeded ai_review token does not count");
  check(typeof dashA2.data.access.nextFreeDate === "string",
    "dashboard after loop 1 COMPLETES: next free loop IS a DATE (the MC-03 clock, anchored at completion — the dashA1 check's other half)");

  // A review token can never pay for a run: free loop is cooling, the
  // only token A holds is ai_review → draw must refuse.
  check((await post(BASE, "/api/gethired/draw", { ...asUser(A), body: {} })).status === 409,
    "draw with ONLY an ai_review token (free loop cooling) → 409: a review token never pays for a run");

  // --- User A, loop 2: the token-holder's second review
  await editCycle("open A's free loop (backdate loop-1 consumption)", (db) => backdateConsumed(db, A.userId, 8));
  const { runId: runA2, posting: postingA2, submit: submitA2 } = await drawAndSubmit(A, wireClean());
  check(postingA2.id !== postingA1.id, "draw-without-replacement: loop 2's posting differs from loop 1's", postingA2.id);
  check(submitA2.status === 200 && submitA2.data.passed === true, "A loop 2: clean application passes");
  await editCycle("reveal A loop-2 letter", (db) => backdateLetters(db, A.userId));
  const resumeA2 = await post(BASE, `/api/gethired/run/${runA2}/resume`, { ...asUser(A), body: {} });
  const expectA2 = expectedBand(wireClean(), fixtures.GAP_RESUME_TEXT, bank.postingById(postingA2.id));
  check(resumeA2.status === 200 && resumeA2.data.view.finalBand?.band === expectA2, "A loop 2: band equals the engine computation");
  check(resumeA2.data.reviewBasis === "token" && resumeA2.data.review, "A loop 2: second review pays by TOKEN (basis token)");
  {
    const db = readDb();
    const reviewRows = (db.getHiredUnlocks ?? []).filter((t) => t.userId === A.userId && t.source === "ai_review");
    check(reviewRows.length === 1 && reviewRows[0].consumedAt && reviewRows[0].consumedRunId === runA2,
      "exactly ONE ai_review row consumed, stamped with loop 2's run id");
    const dash = await get(BASE, "/api/gethired", asUser(A));
    const loops = (dash.data.history ?? []).map((h) => h.view.loopNumber).sort();
    check(eq(loops, [1, 2]), "dashboard trend keeps BOTH rounds (loops 1 and 2)", loops.join(","));
  }

  // --- User D: review absence never changes the band (basis "none")
  const D = await makeUser(BASE, `gh-d-${stamp}@example.com`);
  const { runId: runD1, posting: postingD1, submit: submitD1 } = await drawAndSubmit(D, wireClean());
  check(submitD1.data.passed === true, "D loop 1 passes screening");
  await editCycle("reveal D loop-1 letter", (db) => backdateLetters(db, D.userId));
  await seedResume(D, fixtures.GAP_RESUME_TEXT);
  const resumeD1 = await post(BASE, `/api/gethired/run/${runD1}/resume`, { ...asUser(D), body: {} });
  const expectD = expectedBand(wireClean(), fixtures.GAP_RESUME_TEXT, bank.postingById(postingD1.id));
  check(resumeD1.data.reviewBasis === "free_first" && resumeD1.data.view.finalBand?.band === expectD,
    "D loop 1: free_first review ran; band = engine");
  await editCycle("open D's free loop", (db) => backdateConsumed(db, D.userId, 8));
  const { runId: runD2, posting: postingD2, submit: submitD2 } = await drawAndSubmit(D, wireClean());
  check(submitD2.data.passed === true, "D loop 2 passes screening");
  await editCycle("reveal D loop-2 letter", (db) => backdateLetters(db, D.userId));
  const resumeD2 = await post(BASE, `/api/gethired/run/${runD2}/resume`, { ...asUser(D), body: {} });
  const expectD2 = expectedBand(wireClean(), fixtures.GAP_RESUME_TEXT, bank.postingById(postingD2.id));
  check(resumeD2.data.reviewBasis === "none" && resumeD2.data.review === null,
    "D loop 2: no allowance left and no token → NO review (basis none)");
  // RT-08 maintenance: the two loops now draw DIFFERENT postings at
  // random, and a posting whose gate the clean answers fail (the
  // paramedic / CDL postings) legitimately caps its loop at Band 2.
  // The invariant under test — a review's absence never changes a
  // band — is per-loop (each band == its own engine computation,
  // asserted above and below); the cross-loop equality is asserted
  // only when both postings' gates evaluate the same for these
  // answers, which is the only case where it can honestly hold.
  const gateD1 = bank.evaluatePosting(wireClean(), bank.postingById(postingD1.id)).gate.failed;
  const gateD2 = bank.evaluatePosting(wireClean(), bank.postingById(postingD2.id)).gate.failed;
  check(resumeD2.data.view.finalBand?.band === expectD2 && (gateD1 !== gateD2 || expectD2 === expectD),
    gateD1 === gateD2
      ? "review absence never changes the band: loop 2 (no review) == loop 1 (review) == engine"
      : "review absence never changes the band: each loop == its own engine computation (postings' gates differ under the random draw, so the bands legitimately differ)",
    `D1 ${expectD} (gate failed: ${gateD1}) D2 ${expectD2} (gate failed: ${gateD2})`);

  // --- User P: PLUS basis beats the token; term-month via backdated reveal
  const P = await makeUser(BASE, `gh-p-${stamp}@example.com`, plusEntitlement());
  const { runId: runP1, submit: submitP1 } = await drawAndSubmit(P, wireClean());
  check(submitP1.data.passed === true, "P loop 1 passes screening");
  await editCycle("reveal P loop-1 letter + seed P review token", (db) => {
    backdateLetters(db, P.userId);
    seedUnlock(db, P.userId, "ai_review", "ghunl-battery-review-p");
  });
  await seedResume(P, fixtures.GAP_RESUME_TEXT);
  const resumeP1 = await post(BASE, `/api/gethired/run/${runP1}/resume`, { ...asUser(P), body: {} });
  check(resumeP1.data.reviewBasis === "free_first", "P loop 1: even PLUS takes the free first review first");
  await editCycle("age P's first review a month + open the loop", (db) => {
    backdateConsumed(db, P.userId, 8);
    for (const r of db.getHiredRuns ?? []) if (r.userId === P.userId && r.resumeRevealAt) r.resumeRevealAt = new Date(Date.now() - 40 * 86400000).toISOString();
  });
  const { runId: runP2, submit: submitP2 } = await drawAndSubmit(P, wireClean());
  check(submitP2.data.passed === true, "P loop 2 passes screening (PLUS 48h window)");
  await editCycle("reveal P loop-2 letter", (db) => backdateLetters(db, P.userId));
  const resumeP2 = await post(BASE, `/api/gethired/run/${runP2}/resume`, { ...asUser(P), body: {} });
  check(resumeP2.data.reviewBasis === "plus" && resumeP2.data.review, "P loop 2: PLUS monthly inclusion pays (basis plus) — ahead of the token");
  {
    const db = readDb();
    const pToken = (db.getHiredUnlocks ?? []).find((t) => t.userId === P.userId && t.source === "ai_review");
    check(pToken && !pToken.consumedAt, "P's ai_review token is UNTOUCHED — the PLUS basis spent nothing from the token ledger");
  }

  // --- User C: the integrity path (pattern-of-two fixture)
  const C = await makeUser(BASE, `gh-c-${stamp}@example.com`);
  const patternFx = ghfx.FABRICATION_FIXTURES.find((f) => f.name === "fabrication-pattern-of-two-fails");
  const patternRaw = patternFx.make();
  const patternAnswers = patternRaw.answers ?? patternRaw;
  patternAnswers.signedDate = todayStr();
  const { runId: runC1, submit: submitC1 } = await drawAndSubmit(C, patternAnswers);
  // RT-03 (Foundation Amendment governs): the submit response carries
  // ONLY the provisional advancement fact. An integrity fail reports
  // passed:false — true and complete — with NO integrity flag,
  // reason, or vocabulary distinguishing it from an ordinary
  // screen-out, in the response or anywhere in its shape.
  check(submitC1.status === 200 && submitC1.data.passed === false,
    "RT-03: pattern-of-two application → passed:false (the provisional fact, nothing more)");
  check(!("integrityFail" in submitC1.data) && !deepKeys(submitC1.data).has("integrityFail") && !deepKeys(submitC1.data).has("integrityReason"),
    "RT-03: NO integrity-distinguishing key anywhere in the submit response (recursive census)");
  check(!/integrity/i.test(JSON.stringify({ ...submitC1.data, view: undefined })),
    "RT-03: no integrity vocabulary in the submit response outside the sealed view's stage shape");
  check(eq([...deepKeys(submitC1.data)].sort(), [...deepKeys(submitB1.data)].sort()),
    "RT-03: an integrity-fail and a screen-fail submit response are INDISTINGUISHABLE in shape (same recursive key census)",
    `integrity keys: ${[...deepKeys(submitC1.data)].sort().join(",")} | screen keys: ${[...deepKeys(submitB1.data)].sort().join(",")}`);
  await editCycle("reveal C's letter", (db) => backdateLetters(db, C.userId));
  const inboxC = await get(BASE, "/api/gethired/inbox", asUser(C));
  check(inboxC.data.letters[0].kind === "integrity" && /defeated by your application/.test(inboxC.data.letters[0].body),
    "after reveal: C's letter is the integrity letter (Foundation §4 draft body)");
  const runC = await get(BASE, `/api/gethired/run/${runC1}`, asUser(C));
  check(runC.data.restart && runC.data.restart.reason === "integrity", "C's terminal loop carries the integrity restart block");

  // --- User E: draw exclusion across abandon
  const E = await makeUser(BASE, `gh-e-${stamp}@example.com`);
  const drawE1 = await post(BASE, "/api/gethired/draw", { ...asUser(E), body: {} });
  check(drawE1.status === 200, "E draws");
  check((await post(BASE, `/api/gethired/run/${drawE1.data.runId}/abandon`, { ...asUser(E), body: {} })).status === 200, "E abandons pre-submit (free)");
  const drawE2 = await post(BASE, "/api/gethired/draw", { ...asUser(E), body: {} });
  check(drawE2.status === 200 && drawE2.data.posting.id !== drawE1.data.posting.id,
    "draw → abandon → draw ≠ same posting (abandoned postings stay out until the pool cycles)");

  // --- RT-08: draws differ across accounts (true random draw)
  // The old build served pool[0] in bank order: every account's
  // loop 1 was gh-p01, and a revealed perfect packet transplanted
  // verbatim into any other account. The battery asserts on the
  // DISTRIBUTION (never exact values): 8 fresh first draws must not
  // collapse onto one posting.
  const rt08Ids = [];
  for (let i = 0; i < 8; i++) {
    const u = await makeUser(BASE, `gh-rt08-${i}-${stamp}@example.com`);
    const d = await post(BASE, "/api/gethired/draw", { ...asUser(u), body: {} });
    check(d.status === 200 && !!d.data.posting, `RT-08: fresh account ${i + 1} draws a posting`, JSON.stringify(d.data).slice(0, 120));
    if (d.data.posting) rt08Ids.push(d.data.posting.id);
  }
  check(rt08Ids.every((id) => !!bank.postingById(id)), "RT-08: every first draw is a real bank posting");
  check(new Set(rt08Ids).size >= 3, "RT-08: 8 fresh accounts' first draws are NOT all identical (≥3 distinct postings)", rt08Ids.join(","));

  // --- RT-09: abandon budget + abandoned postings stay out
  const F = await makeUser(BASE, `gh-rt09-${stamp}@example.com`);
  const seenF = [];
  for (let i = 0; i < 3; i++) {
    const d = await post(BASE, "/api/gethired/draw", { ...asUser(F), body: {} });
    check(d.status === 200, `RT-09: cycle ${i + 1} draws`, JSON.stringify(d.data).slice(0, 120));
    if (d.data.posting) seenF.push(d.data.posting.id);
    check((await post(BASE, `/api/gethired/run/${d.data.runId}/abandon`, { ...asUser(F), body: {} })).status === 200, `RT-09: cycle ${i + 1} abandons (free, pre-submit)`);
  }
  check(new Set(seenF).size === 3, "RT-09(a): three draw→abandon cycles serve three DIFFERENT postings — abandoned postings stay out of the pool", seenF.join(","));
  const d4 = await post(BASE, "/api/gethired/draw", { ...asUser(F), body: {} });
  check(d4.status === 409 && typeof d4.data.nextDrawAt === "string" && Date.parse(d4.data.nextDrawAt) > Date.now(),
    "RT-09(b): the 4th draw inside 24h is REFUSED, with the reopen instant as a DATE/time", JSON.stringify(d4.data).slice(0, 220));
  check(typeof d4.data.nextDrawDate === "string" && d4.data.nextDrawDate.length > 0 && !/\b(in|after) \d+ (hour|minute|second)/i.test(JSON.stringify(d4.data)),
    "RT-09(b): the refusal prints a DATE/time label — never a countdown", String(d4.data.nextDrawDate));
  await editCycle("age F's abandons past the 24h window", (db) => {
    const t = new Date(Date.now() - 25 * 3600000).toISOString();
    for (const r of db.getHiredRuns ?? []) if (r.userId === F.userId && r.status === "abandoned") r.updatedAt = t;
  });
  const d5 = await post(BASE, "/api/gethired/draw", { ...asUser(F), body: {} });
  check(d5.status === 200 && !!d5.data.posting && !seenF.includes(d5.data.posting.id),
    "RT-09: after the window the draw works again — and the abandoned postings STILL stay out (the pool has not cycled)", d5.data.posting?.id);

  // --- RT-09(a) cycle rule: once every posting has been drawn, a
  // fresh cycle opens (seeded history: 11 postings abandoned >24h
  // ago, so the budget is clear and only one posting remains).
  const H = await makeUser(BASE, `gh-rt09c-${stamp}@example.com`);
  const allIds = bank.GH_POSTINGS.map((p) => p.id);
  const missingId = allIds[allIds.length - 1];
  await editCycle("seed H with 11 of 12 postings already drawn+abandoned", (db) => {
    const old = new Date(Date.now() - 48 * 3600000).toISOString();
    (db.getHiredRuns ??= []).push(...allIds.filter((id) => id !== missingId).map((pid, i) => ({
      id: `ghrun-rt09-seed-${i}`, userId: H.userId, createdAt: old, updatedAt: old,
      postingId: pid, loop: i + 1, status: "abandoned", access: "free", classBGateFailure: false,
    })));
  });
  const drawH1 = await post(BASE, "/api/gethired/draw", { ...asUser(H), body: {} });
  check(drawH1.status === 200 && drawH1.data.posting?.id === missingId,
    "RT-09(a): with 11 postings excluded, the draw serves the one remaining posting (exclusion is exact)", drawH1.data.posting?.id);
  check((await post(BASE, `/api/gethired/run/${drawH1.data.runId}/abandon`, { ...asUser(H), body: {} })).status === 200, "RT-09(a): H abandons the last posting of the cycle");
  const drawH2 = await post(BASE, "/api/gethired/draw", { ...asUser(H), body: {} });
  check(drawH2.status === 200 && allIds.includes(drawH2.data.posting?.id),
    "RT-09(a): after the full pool has cycled, a fresh cycle opens (a repeat is legal again)", drawH2.data.posting?.id);

  // --- RT-05: an expired Band 4 interview closes not-taken; the
  // member is NOT locked out of the game forever.
  const G = await makeUser(BASE, `gh-rt05-${stamp}@example.com`);
  const gAnswers = wireClean();
  gAnswers.licenseClass = "B"; // gate-proofed for every posting:
  gAnswers.certs.push({ name: "Paramedic", issuer: "National Registry of EMTs", expiry: "2028-06" }); // the paramedic + CDL gates included
  const { runId: runG1, posting: postingG1, submit: submitG1 } = await drawAndSubmit(G, gAnswers);
  check(submitG1.status === 200 && submitG1.data.passed === true, "RT-05 setup: G's gate-proof application passes screening");
  await editCycle("reveal G loop-1 letter", (db) => backdateLetters(db, G.userId));
  await seedResume(G, fixtures.CLEAN_RESUME_TEXT);
  const resumeG1 = await post(BASE, `/api/gethired/run/${runG1}/resume`, { ...asUser(G), body: {} });
  const expectG = expectedBand(gAnswers, fixtures.CLEAN_RESUME_TEXT, bank.postingById(postingG1.id));
  check(resumeG1.status === 200 && expectG === 4 && resumeG1.data.view.finalBand?.band === 4,
    "RT-05 setup: G reaches Band 4 (engine agrees)", `got ${resumeG1.data.view?.finalBand?.band}, engine ${expectG}`);
  const ivG = await post(BASE, "/api/gethired/interview", { ...asUser(G), body: { runId: runG1 } });
  check(ivG.status === 200 && !!ivG.data.session, "RT-05 setup: G's interview session opens");
  await editCycle("expire G's interview session, unsubmitted", (db) => {
    for (const iv of db.getHiredInterviews ?? []) {
      if (iv.userId === G.userId && iv.runId === runG1) iv.questionsJson = { ...iv.questionsJson, expiresAt: PAST };
    }
  });
  const dashG = await get(BASE, "/api/gethired", asUser(G));
  check(dashG.data.activeRun === null, "RT-05: after the lapse, the dashboard holds NO live run (read-time reconcile closed it)");
  const histG = (dashG.data.history ?? []).find((h) => h.view.id === runG1);
  check(!!histG && histG.view.status === "completed" && histG.view.finalBand?.band === 4,
    "RT-05: history shows the closed run — completed, and the Band 4 stands", JSON.stringify(histG?.view?.status));
  check(!!histG && !!histG.view.interview && histG.view.interview.score === null && histG.view.interview.submittedAt === null,
    "RT-05: history's interview stage is the not-taken close (present, never submitted, no score)", JSON.stringify(histG?.view?.interview).slice(0, 200));
  const ivGetG = await get(BASE, `/api/gethired/interview?runId=${runG1}`, asUser(G));
  check(ivGetG.data.notTaken === true || ivGetG.data.session?.status === "not_taken", "RT-05: the interview reads back as not taken, band unchanged", JSON.stringify(ivGetG.data).slice(0, 160));
  check((await post(BASE, "/api/gethired/interview", { ...asUser(G), body: { runId: runG1 } })).status === 410,
    "RT-05: no interview can be created for the closed run → 410");
  {
    const db = readDb();
    const run = (db.getHiredRuns ?? []).find((r) => r.id === runG1);
    const iv = (db.getHiredInterviews ?? []).find((r) => r.runId === runG1);
    check(run?.status === "completed" && iv?.questionsJson?.status === "not_taken",
      "RT-05 store: run completed + session stamped not_taken (one record, every surface)");
  }
  await editCycle("open G's next free loop (backdate consumption)", (db) => backdateConsumed(db, G.userId, 8));
  const drawG2 = await post(BASE, "/api/gethired/draw", { ...asUser(G), body: {} });
  check(drawG2.status === 200 && !!drawG2.data.runId, "RT-05: G can draw again — the deadlock is gone");

  // --- RT-01 + F-2: parallel submits on a TOKEN-backed run --------
  // QA's exact shape (qa-probe2): twin racers on a token run — race
  // tests assert BOTH twin RESPONSES are true, not just the store.
  const R = await makeUser(BASE, `gh-r-${stamp}@example.com`);
  const { runId: runR1, submit: submitR1 } = await drawAndSubmit(R, wireClean());
  check(submitR1.data.passed === true, "RT-01 setup: R loop 1 passes on the free door");
  await seedResume(R, fixtures.GAP_RESUME_TEXT);
  await editCycle("reveal R loop-1 letter + seed R's Run Pack tokens", (db) => {
    backdateLetters(db, R.userId);
    for (let i = 1; i <= 4; i++) seedUnlock(db, R.userId, "run_pack", `ghunl-battery-r${i}`);
  });
  const resumeR1 = await post(BASE, `/api/gethired/run/${runR1}/resume`, { ...asUser(R), body: {} });
  check(resumeR1.status === 200 && resumeR1.data.view.finalBand, "RT-01 setup: R loop 1 completes (band issued) — cooldown now active, pack is the door");
  const drawR2 = await post(BASE, "/api/gethired/draw", { ...asUser(R), body: {} });
  check(drawR2.status === 200, "RT-01 setup: R draws loop 2 against the pack");
  const runR2 = drawR2.data.runId;
  await patch(BASE, `/api/gethired/run/${runR2}`, { ...asUser(R), body: { practice: wireClean() } });
  const raceSubmits = await Promise.all(
    Array.from({ length: 6 }, () => post(BASE, `/api/gethired/run/${runR2}/submit`, { ...asUser(R), body: {} })),
  );
  check(raceSubmits.every((s) => s.status === 200), "RT-01: all 6 parallel submits return 200 (no false 409s)", raceSubmits.map((s) => s.status).join(","));
  check(raceSubmits.every((s) => s.data.passed === true && s.data.view.status === "awaiting_letter"),
    "F-2: EVERY twin response is truthful about the final store (submitted, passed) — winner and losers alike");
  check(eq(raceSubmits[0].data.view, raceSubmits[1].data.view) && raceSubmits[0].data.letterDate === raceSubmits[1].data.letterDate,
    "F-2: the two twin responses carry the SAME submitted run state");
  {
    const db = readDb();
    const spent = (db.getHiredUnlocks ?? []).filter((t) => t.userId === R.userId && t.consumedRunId === runR2);
    check(spent.length === 1, "RT-01: exactly ONE token consumed by 6 parallel submits", String(spent.length));
    check((db.getHiredUnlocks ?? []).filter((t) => t.userId === R.userId && !t.consumedAt).length === 3,
      "RT-01: exactly 3 of R's 4 pack tokens remain unspent");
    check((db.getHiredLetters ?? []).filter((l) => l.runId === runR2).length === 1,
      "RT-01: exactly ONE Letter 1 for the raced run");
  }

  // --- RT-07: parallel resume submits on a revealed passing run ---
  const U = await makeUser(BASE, `gh-u-${stamp}@example.com`);
  const { runId: runU1, submit: submitU1 } = await drawAndSubmit(U, wireClean());
  check(submitU1.data.passed === true, "RT-07 setup: U passes screening");
  await editCycle("reveal U's letter", (db) => backdateLetters(db, U.userId));
  const raceResumes = await Promise.all(
    Array.from({ length: 4 }, () => post(BASE, `/api/gethired/run/${runU1}/resume`, { ...asUser(U), body: { text: fixtures.GAP_RESUME_TEXT } })),
  );
  check(raceResumes.every((s) => s.status === 200), "RT-07: all 4 parallel resume submits return 200", raceResumes.map((s) => s.status).join(","));
  const raceBands = raceResumes.map((s) => s.data.view?.finalBand?.band);
  check(raceBands.every((b) => b !== undefined) && new Set(raceBands).size === 1,
    "RT-07: every racer sees the SAME single band", raceBands.join(","));
  check(raceResumes.filter((s) => s.data.review).length === 1,
    "RT-07: exactly ONE review ran across the 4 racers (the winner's; losers serve the stored round)");
  {
    const db = readDb();
    check((db.getHiredLetters ?? []).filter((l) => l.runId === runU1).length === 2,
      "RT-07: exactly ONE Letter 2 (2 letters total: Letter 1 + Letter 2, no duplicates)");
  }

  // --- RT-06: a resume-stage integrity pattern completes honestly -
  const T = await makeUser(BASE, `gh-t-${stamp}@example.com`);
  const { runId: runT1, submit: submitT1 } = await drawAndSubmit(T, wireClean());
  check(submitT1.data.passed === true, "RT-06 setup: T passes screening cleanly");
  await editCycle("reveal T's letter", (db) => backdateLetters(db, T.userId));
  const rt06Resume = fixtures.CLEAN_RESUME_TEXT
    .replace("Firefighter/EMT — Snohomish", "Captain — Snohomish")
    .replace("Alex Rivera", "Jordan Ellis");
  const resumeT = await post(BASE, `/api/gethired/run/${runT1}/resume`, { ...asUser(T), body: { text: rt06Resume } });
  check(resumeT.status === 200, "RT-06: the resume-stage integrity pattern returns 200, never a 409 loop", String(resumeT.status));
  check(resumeT.data.view?.finalBand?.band === 1 && resumeT.data.view?.integrity?.integrityFail === true,
    "RT-06: forced Band 1 + the integrity verdict revealed on the band surface (resume reveal = now)",
    JSON.stringify(resumeT.data.view?.integrity).slice(0, 160));
  {
    const db = readDb();
    const tRun = (db.getHiredRuns ?? []).find((r) => r.id === runT1);
    check((db.getHiredLetters ?? []).filter((l) => l.runId === runT1 && l.kind === "integrity").length === 1,
      "RT-06: exactly ONE integrity letter exists for the run");
    check(tRun && (tRun.status === "completed" || tRun.status === "screened_out"),
      "RT-06: the run is TERMINAL — its loop slot is released", tRun?.status);
  }
  const inboxT = await get(BASE, "/api/gethired/inbox", asUser(T));
  check(inboxT.data.letters.some((l) => l.kind === "integrity" && /defeated by your application/.test(l.body ?? "")),
    "RT-06: the integrity letter renders in the inbox with the run's real findings");
  await editCycle("open T's next free loop", (db) => backdateConsumed(db, T.userId, 8));
  check((await post(BASE, "/api/gethired/draw", { ...asUser(T), body: {} })).status === 200,
    "RT-06: draw is unblocked — the member's next loop starts");

  // --- RT-01 crash bound: a stale claim is re-claimable; a fresh
  // claim blocks (and spends/judges nothing) -----------------------
  const S = await makeUser(BASE, `gh-s-${stamp}@example.com`);
  const drawS = await post(BASE, "/api/gethired/draw", { ...asUser(S), body: {} });
  const runS1 = drawS.data.runId;
  await patch(BASE, `/api/gethired/run/${runS1}`, { ...asUser(S), body: { practice: wireClean() } });
  await editCycle("backdate S's submit claim past the stale bound", (db) => {
    const r = (db.getHiredRuns ?? []).find((x) => x.id === runS1);
    if (r) r.submitClaimedAt = new Date(Date.now() - 11 * 60000).toISOString();
  });
  const submitS = await post(BASE, `/api/gethired/run/${runS1}/submit`, { ...asUser(S), body: {} });
  check(submitS.status === 200 && submitS.data.passed === true,
    "RT-01 crash bound: a claim older than 10 minutes whose step never completed is re-claimed — the submit lands");
  const S2 = await makeUser(BASE, `gh-s2-${stamp}@example.com`);
  const drawS2 = await post(BASE, "/api/gethired/draw", { ...asUser(S2), body: {} });
  const runS2 = drawS2.data.runId;
  await patch(BASE, `/api/gethired/run/${runS2}`, { ...asUser(S2), body: { practice: wireClean() } });
  await editCycle("stamp a FRESH submit claim on S2's run (a winner mid-step)", (db) => {
    const r = (db.getHiredRuns ?? []).find((x) => x.id === runS2);
    if (r) r.submitClaimedAt = new Date().toISOString();
  });
  const submitS2 = await post(BASE, `/api/gethired/run/${runS2}/submit`, { ...asUser(S2), body: {} });
  check(submitS2.status === 200 && submitS2.data.passed !== true,
    "RT-01: a fresh claim held by a mid-step winner blocks the racer — it returns the current state and does NOT submit");
  {
    const db = readDb();
    const r2 = (db.getHiredRuns ?? []).find((x) => x.id === runS2);
    check(r2 && !r2.consumedAt && (db.getHiredLetters ?? []).filter((l) => l.runId === runS2).length === 0,
      "RT-01: the blocked racer consumed nothing and wrote no letter");
  }

  // --- The standalone practice tool is untouched
  const practice = await post(BASE, "/api/career/practice-application", { ...asUser(A), body: { answers: wireClean() } });
  check(practice.status === 200 && practice.data.submission?.verdict?.band === "interview",
    "practice tool untouched: identical answers still return the instant verdict (You got an interview)");

  // --- Mark-read round trip
  const letterId = inboxA.data.letters[0].id;
  check((await post(BASE, "/api/gethired/inbox/read", { ...asUser(A), body: { letterId } })).status === 200, "mark-read lands");
  const inboxA2 = await get(BASE, "/api/gethired/inbox", asUser(A));
  check(inboxA2.data.letters.find((l) => l.id === letterId)?.read === true, "the letter reads back as read");

  check(!serverOutput.join("").includes("Advanced Firefighter"), "no fabricated-credential text in server output (document text is never logged)");
} finally {
  await stopServer(server);
  try { await assertPortSilent(PORT, "gethired"); } catch (e) { hygieneFatal = e; }
  cleanupStoreDir(STORE_DIR);
}

console.log(`\ngethired-audit: ${passed} passed, ${failed} failed`);
if (hygieneFatal) { console.error(hygieneFatal.message); process.exit(1); }
if (failures.length) {
  console.log("failures:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
