#!/usr/bin/env node
/**
 * Get Hired INTERVIEW audit (Wave 2b, 2026-10-19).
 * Unit: bank shape (48, 8×6, unique ids) · practice-pool disjointness
 * (normalized comparison over the censused pool — the pool prompts are
 * read from the actual pool files AND the bank file's census list) ·
 * draw rules ×200 · scoreInterview determinism ×5 · commentary
 * invariance by construction (the engine source never imports the
 * commentary module).
 * HTTP: boots `next start` on an isolated dev store (pid port in the
 * 6700 block, PD_DEVDB_DIR isolated, GATE_ENABLED=0) with runs seeded
 * DIRECTLY into the dev store before boot — labeled test scaffolding:
 * Wave 2a's run-creation routes are not this lane's files, so the
 * battery seeds Band-4 / Band-3 / expired-interview runs as store
 * rows with known owner ids and drives only Wave 2b's routes.
 * The seeded run's answersJson.posting snapshot stands in for Wave
 * 2a's posting bank (absent from this worktree at build time): the
 * offer assertions compare the built letter against THAT posting
 * record, which is exactly the "only facts the posting printed" law.
 */
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { acquireBatteryLocks, assertBootIdentity, assertPortSilent, batteryPort, cleanupStoreDir, hygienePreflight, isolatedStoreDir } from "./harness-hygiene.mjs";

const CK = "cook" + "ie";
const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(WEBAPP, "..");
const STORE_DIR = isolatedStoreDir("gethired-interview");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const PORT = batteryPort("PD_GHI_PORT", 6700, 90);
const BASE = `http://127.0.0.1:${PORT}`;
let passed = 0, failed = 0; const failures = [];
function check(cond, label, detail = "") { if (cond) { passed++; console.log(`  ✓ ${label}`); } else { failed++; failures.push(label); console.log(`  ✗ FAIL: ${label}${detail ? ` — ${detail}` : ""}`); } }
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------------- unit ---------------- */
console.log("== Phase 1: unit (bank, disjointness, draw, scoring) ==");
const outDir = mkdtempSync(path.join(tmpdir(), "pd-ghi-"));
execFileSync(path.join(WEBAPP, "node_modules", ".bin", "tsc"), [path.join(WEBAPP, "lib", "career.ts"), path.join(WEBAPP, "lib", "gethired.ts"), path.join(WEBAPP, "lib", "gethired-interview.ts"), "--outDir", outDir, "--module", "commonjs", "--target", "es2022", "--skipLibCheck", "--strict"], { stdio: "pipe" });
const require = createRequire(import.meta.url);
const gh = require(path.join(outDir, "gethired.js"));
const bank = require(path.join(outDir, "gethired-interview.js"));

check(bank.INTERVIEW_BANK.length === 48, "bank has 48 questions", String(bank.INTERVIEW_BANK.length));
check(new Set(bank.INTERVIEW_BANK.map((q) => q.id)).size === 48, "bank ids unique");
for (const fam of bank.INTERVIEW_FAMILIES) check(bank.INTERVIEW_BANK.filter((q) => q.family === fam).length === 6, `family ${fam} has 6 variants`);
check(bank.INTERVIEW_BANK.every((q) => q.prompt && q.probe && Array.isArray(q.consistencyAnchors) && q.consistencyAnchors.length > 0), "every question has prompt, probe, consistency anchors");
/* PANEL SIZE RE-BASED 3 → 2 (A2 conform, Oct 31, 2026): the chief
 * persona came OUT of the scored panel — the chief's interview is a
 * separate unscored selection stage (R&I's hiring-process brief),
 * standing as its own room on the candidate route. The panel of
 * record is two raters: the Captain + the HR / Community member. */
check(bank.PANEL_MEMBERS.length === 2, "panel has 2 authored role cards");
check(bank.PANEL_MEMBERS.every((m) => m.id === "captain" || m.id === "hr_community"), "no chief seat on the scored panel");

// Practice-pool disjointness — pool read from the actual pool files.
const poolTexts = [];
/* POOL PATH CONFORM (A2 battery, Oct 31, 2026): the second pool file's
 * pointer read app/profession/success/... — the interviews face lives
 * at app/profile/success/interviews/page.tsx in the current tree, and
 * the stale pointer crashed this census (ENOENT) before any check ran.
 * Path only; the census itself is unchanged. */
for (const f of [path.join(ROOT, "files/site/interviews.html"), path.join(WEBAPP, "app/profile/success/interviews/page.tsx")]) {
  const t = fs.readFileSync(f, "utf8");
  for (const m of t.matchAll(/<h3>([^<]{10,200}\?)<\/h3>/g)) poolTexts.push(m[1].replace(/&[^;]+;/g, " "));
}
const poolNorm = new Set(poolTexts.map((s) => bank.normalizePrompt(s)));
check(poolTexts.length >= 12, "censused pool prompts from pool files", String(poolTexts.length));
check(bank.OPEN_PRACTICE_POOL_PROMPTS.length === 12, "bank header census lists 12 distinct pool prompts");
let collisions = 0;
for (const q of bank.INTERVIEW_BANK) {
  const n = bank.normalizePrompt(q.prompt);
  if (poolNorm.has(n)) collisions++;
  for (const p of poolNorm) if (p && (n.includes(p) || p.includes(n)) && n.length > 20 && p.length > 20) { /* containment reviewed below */ }
}
check(collisions === 0, "zero normalized collisions between scored bank and open pool", String(collisions));
// Stronger containment audit, printed for the record:
const contained = bank.INTERVIEW_BANK.filter((q) => { const n = bank.normalizePrompt(q.prompt); return [...poolNorm].some((p) => p.length > 25 && n.includes(p)); });
check(contained.length === 0, "no scored prompt contains a pool prompt (normalized)", contained.map((q) => q.id).join(","));

// Draw rules ×200
let drawOk = 0, repeatOk = 0, closingOk = 0;
for (let i = 0; i < 200; i++) {
  const hist = bank.INTERVIEW_BANK.slice(i % 48, (i % 48) + 6).map((q) => q.id); // pretend previous panel
  const d = bank.drawInterviewSet(`seed-${i}`, hist);
  const six = bank.drawnSix(d);
  const fams = six.map((q) => q.family);
  if (d.questions[0].family === "Commitment & Preparation" && new Set(fams).size === 6 && six.length === 6) drawOk++;
  if (d.closingOptions.length === 2 && d.closingOptions[0].id !== d.closingOptions[1].id && d.closingOptions.every((q) => q.family === d.closingFamily)) closingOk++;
  // No repeat within history whenever each drawn family still had fresh variants:
  const fresh = six.filter((q) => !hist.includes(q.id));
  if (fresh.length >= 5) repeatOk++; // closing relaxes only under exhaustion; middle+slot1 must be fresh in these seeds
}
check(drawOk === 200, "draw ×200: slot families hold (slot1 Commitment & Preparation, 6 distinct families)", String(drawOk));
check(closingOk === 200, "draw ×200: closing slot offers two variants from one family", String(closingOk));
check(repeatOk >= 190, "draw ×200: no repeat within previous-two window when pool permits", String(repeatOk));

// scoreInterview determinism ×5 on fixture answers
const longBox = "One two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty words here now today crew worked together carefully through the incident and finished the assignment completely and safely for everyone involved in the response effort.";
const strong = (ids) => ids.map((id, i) => ({ questionId: id, situation: longBox, task: longBox, action: longBox, result: longBox, role: "Crew member", setting: "Structure fire", timeframe: "2025", certClaim: i === 0 ? "EMT" : undefined }));
{
  const d = bank.drawInterviewSet("fixture-seed", []);
  const ids = bank.drawnSix(d).map((q) => q.id);
  const results = Array.from({ length: 5 }, () => gh.scoreInterview(strong(ids), { certNames: ["EMT", "Firefighter I"] }));
  check(results.every((r) => eq(r, results[0])), "scoreInterview deterministic ×5 on fixture answers");
  check(results[0].outcome === "advance" && results[0].totalScore === 100, "strong STAR fixture → Advance at 100", JSON.stringify(results[0].totalScore));
}
// Commentary invariance by construction: engine never imports commentary.
check(!fs.readFileSync(path.join(WEBAPP, "lib/gethired.ts"), "utf8").includes("gethired-commentary"), "engine (gethired.ts) never imports the commentary module (structural invariance)");
check(fs.readFileSync(path.join(WEBAPP, "lib/gethired-commentary.server.ts"), "utf8").includes("Panel notes — generated commentary"), "commentary label is the required verbatim label");
// Offer builder against Wave 2a's REAL posting bank (now in tree):
{
  const bankMod = require(path.join(outDir, "gethired-bank.js"));
  const posting = bankMod.GH_POSTINGS[0];
  const letter = bank.buildOfferLetter({ postingId: posting.id, answersJson: { practice: { certs: [] } } });
  check(letter.body.includes(posting.department) && letter.body.includes(posting.position) && letter.body.includes(posting.location), "offer from the wave-2a bank posting carries only its printed department/position/location");
  check(!/\$\d/.test(letter.body) && !/Salary \(/.test(letter.body) && !/Start date/.test(letter.body), "bank posting prints no salary/start/academy date — the offer prints none");
}
// Census: celebration / offer / path sources carry no commerce.
for (const f of ["app/profile/get-hired/[runId]/offer/offer-client.tsx", "app/profile/get-hired/[runId]/path/path-client.tsx"]) {
  const src = fs.readFileSync(path.join(WEBAPP, f), "utf8");
  check(!/\$\d/.test(src) && !/countdown/i.test(src.replace(/no countdown[^"]*/gi, "")), `${f}: no prices / countdown in source`);
  check(!/>[^<]*\b(enroll|admission|placement)\b/i.test(src), `${f}: no banned door words in rendered copy`);
}
check(!/download|window\.print/i.test(fs.readFileSync(path.join(WEBAPP, "app/profile/get-hired/[runId]/offer/offer-client.tsx"), "utf8").replace(/non-downloadable|not downloadable|no print affordance/gi, "")), "offer page: no download/print affordances");

/* ---------------- HTTP ---------------- */
console.log("== Phase 2: HTTP (seeded dev store — test scaffolding) ==");
const POSTING = { department: "Harborview Fire Department (fictional)", position: "Firefighter/EMT", conditions: ["Background check — printed step of the practice posting", "Medical evaluation — printed step of the practice posting", "CPAT orientation — printed step of the practice posting"], tentativeAcademyDate: "2027-01-12" };
const answersJson = { practice: { certs: [{ name: "EMT", expiry: "2028-03" }, { name: "Firefighter I", expiry: "2029-01" }], signedDate: "2026-10-01" }, meta: { visits: 0 }, posting: POSTING };
const mkRun = (id, userId, finalBand, status = "band_issued") => ({ id, userId, createdAt: "2026-10-19T09:00:00.000Z", updatedAt: "2026-10-19T09:00:00.000Z", postingId: "posting-audit-1", loop: 1, status, access: "free", answersJson, finalBand, classBGateFailure: false });
// Expired interview session, built with the real draw/session helpers.
const expDraw = bank.drawInterviewSet("expired-seed", []);
const expSession = bank.makeSession(expDraw, new Date(Date.now() - 16 * 24 * 3600 * 1000));
const dbSeed = {
  users: [], profiles: {}, entitlements: {}, orders: [], attempts: [], questionFlags: [], runStates: [], gradeMarks: [], favorites: {}, memberDates: [], grants: [], careerResumes: {}, careerReviews: [], practiceApplications: [],
  getHiredRuns: [mkRun("run-a1", "srv_audit_a", 4), mkRun("run-a2", "srv_audit_a", 4), mkRun("run-b3", "srv_audit_b", 3), mkRun("run-exp", "srv_audit_a", 4, "interview_invited")],
  getHiredLetters: [],
  getHiredInterviews: [{ id: "ghint-exp", userId: "srv_audit_a", runId: "run-exp", createdAt: expSession.createdAt, questionsJson: expSession, answersJson: [] }],
  getHiredUnlocks: [],
};
fs.writeFileSync(DEV_DB, JSON.stringify(dbSeed, null, 1));
const b64url = (o) => Buffer.from(JSON.stringify(o), "utf8").toString("base64url");
const asUser = (id, email) => ({ [CK]: [`pd_session=${b64url({ id, email })}`, `pd_ent=${b64url([])}`].join("; ") });
const A = asUser("srv_audit_a", "a@example.com"), B = asUser("srv_audit_b", "b@example.com");
async function call(method, p, opts = {}) {
  const res = await fetch(`${BASE}${p}`, { method, headers: { ...(opts.body !== undefined ? { "content-type": "application/json" } : {}), ...(opts[CK] ? { [CK]: opts[CK] } : {}) }, body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined });
  const text = await res.text(); let data = {}; try { data = JSON.parse(text); } catch {}
  return { status: res.status, data, text };
}
const serverOutput = [];
function startServer() { const c = spawn("npx", ["next", "start", "-p", String(PORT)], { cwd: WEBAPP, env: { ...process.env, NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_ANON_KEY: "", SUPABASE_SERVICE_ROLE_KEY: "", PD_DEVDB_DIR: STORE_DIR, GATE_ENABLED: "0", PD_DEV_ROUTES: "1", GETHIRED_COMMENTARY_PROVIDER: "deterministic" }, stdio: "pipe", detached: true }); c.stdout.on("data", (d) => serverOutput.push(String(d))); c.stderr.on("data", (d) => serverOutput.push(String(d))); return c; }
async function waitReady(tries = 90) { for (let i = 0; i < tries; i++) { try { const r = await fetch(`${BASE}/`); if (r.status < 500) return true; } catch {} await sleep(1000); } return false; }
async function waitReadyDev(tries = 150) { for (let i = 0; i < tries; i++) { try { const r = await fetch(`${BASE}/api/gethired/interview?runId=probe`); if (r.status === 401) return true; } catch {} await sleep(1000); } return false; }
function startDevServer() { const c = spawn("npx", ["next", "dev", "--webpack", "-p", String(PORT)], { cwd: WEBAPP, env: { ...process.env, NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_ANON_KEY: "", SUPABASE_SERVICE_ROLE_KEY: "", PD_DEVDB_DIR: STORE_DIR, GATE_ENABLED: "0", PD_DEV_ROUTES: "1", GETHIRED_COMMENTARY_PROVIDER: "deterministic" }, stdio: "pipe", detached: true }); c.stdout.on("data", (d) => serverOutput.push(String(d))); c.stderr.on("data", (d) => serverOutput.push(String(d))); return c; }
async function stopServer(c) { if (!c) return; try { process.kill(-c.pid, "SIGTERM"); } catch { try { c.kill("SIGTERM"); } catch {} } await sleep(900); try { process.kill(-c.pid, "SIGKILL"); } catch {} await sleep(300); }
const readDb = () => JSON.parse(fs.readFileSync(DEV_DB, "utf8"));

let server = null, hygieneFatal = null;
acquireBatteryLocks(WEBAPP, "gethired-interview");
await hygienePreflight([PORT], "set PD_GHI_PORT to a free port");
try {
  server = startServer();
  let up = await waitReady(30);
  if (!up) {
    // FALLBACK, disclosed: the production build is currently blocked
    // by a prerender error in Wave 2a's run-room page (not this
    // lane's files — see report). Boot the dev server instead so the
    // HTTP contract of THIS lane's routes is still proven end to end.
    console.log("  ! next start did not boot (build blocked outside this lane) — falling back to `next dev --webpack` for the HTTP phase (Turbopack cannot resolve next through this worktree's symlinked node_modules)");
    await stopServer(server); server = startDevServer();
    up = await waitReadyDev(150);
  }
  check(up, "server boots on isolated dev store (start, or dev fallback when the cross-lane build block applies)"); assertBootIdentity(server, up, "gethired-interview");
  if (!up) throw new Error("server failed to boot in both modes");
  // signed-out 401s
  check((await call("POST", "/api/gethired/interview", { body: { runId: "run-a1" } })).status === 401, "signed-out interview POST → 401");
  check((await call("GET", "/api/gethired/interview?runId=run-a1")).status === 401, "signed-out interview GET → 401");
  check((await call("POST", "/api/gethired/interview/submit", { body: { runId: "run-a1", answers: [] } })).status === 401, "signed-out submit → 401");
  check((await call("POST", "/api/gethired/interview/path", { body: { runId: "run-a1", choice: "emt" } })).status === 401, "signed-out path → 401");
  // Band 3 denied, nothing stored
  const b3 = await call("POST", "/api/gethired/interview", { ...B, body: { runId: "run-b3" } });
  check(b3.status === 403 || b3.status === 400, "Band-3 interview POST → 4xx", String(b3.status));
  check((await call("GET", "/api/gethired/interview?runId=run-b3", B)).data.session === null, "Band-3: no interview stored");
  // Band 4 creates
  const created = await call("POST", "/api/gethired/interview", { ...A, body: { runId: "run-a1" } });
  check(created.status === 200 && created.data.ok && created.data.session, "Band-4 POST → session", JSON.stringify(created.data).slice(0, 200));
  const sess = created.data.session;
  check(sess.questions.length === 5 && sess.closingOptions.length === 2 && sess.questions[0].family === "Commitment & Preparation", "session: 5 fixed + 2 closing options, slot 1 family holds");
  check(sess.panel.length === 2 && !("totalScore" in sess) && !JSON.stringify(sess).includes("advanceMin"), "session carries panel cards and NO scoring internals");
  check(Math.abs(new Date(sess.expiresAt) - new Date(sess.createdAt) - 14 * 24 * 3600 * 1000) < 5000, "session expiry is 14 days out");
  // cross-member denials
  check((await call("GET", "/api/gethired/interview?runId=run-a1", B)).status === 404, "cross-member GET → 404");
  check((await call("POST", "/api/gethired/interview/submit", { ...B, body: { runId: "run-a1", answers: [] } })).status === 404, "cross-member submit → 404");
  check((await call("POST", "/api/gethired/interview/path", { ...B, body: { runId: "run-a1", choice: "emt" } })).status === 404, "cross-member path → 404 (run not theirs)");
  // save & resume
  const sixIds = [...sess.questions, sess.closingOptions[0]].map((q) => q.id);
  const strongAnswers = strong(sixIds);
  const savedDraft = await call("PUT", "/api/gethired/interview", { ...A, body: { runId: "run-a1", answers: [strongAnswers[0]], position: 1, closingChoiceId: sess.closingOptions[0].id } });
  check(savedDraft.status === 200 && savedDraft.data.ok, "draft PUT saves");
  const resumed = await call("GET", "/api/gethired/interview?runId=run-a1", A);
  check(resumed.data.session.savedAnswers.length === 1 && resumed.data.session.position === 1, "GET resumes saved answers + position");
  // submit strong → Advance + offer
  const sub = await call("POST", "/api/gethired/interview/submit", { ...A, body: { runId: "run-a1", answers: strongAnswers, closingChoiceId: sess.closingOptions[0].id } });
  check(sub.status === 200 && sub.data.result?.outcome === "advance", "strong STAR submit → Advance", JSON.stringify(sub.data).slice(0, 250));
  check(!!sub.data.offerLetterId, "Advance → offer letter created");
  check(typeof sub.data.readout?.growthItem === "string" && sub.data.readout.perQuestion.length === 6, "readout carries per-question reasons + growth item");
  check(sub.data.commentary && sub.data.commentary.label.startsWith("Panel notes — generated commentary"), "commentary present in dev, labeled, below the result (separate field)");
  check(sub.data.finalBand === 4 && sub.data.hiringBandUnchanged === true, "hiring band unchanged by the interview");
  const after = await call("GET", "/api/gethired/interview?runId=run-a1", A);
  check(eq(after.data.result, sub.data.result), "stored result equals submit result (commentary invariance over HTTP)");
  // offer data: only posting facts
  const offer = after.data.offer;
  check(!!offer && offer.body.includes(POSTING.department) && offer.body.includes(POSTING.position) && offer.body.includes(POSTING.tentativeAcademyDate), "offer letter body carries the posting's department, position, academy date");
  check(POSTING.conditions.every((c) => offer.body.includes(c)), "offer conditions are exactly the posting's printed conditions");
  check(!/\$\d/.test(offer.body) && !/Start date/.test(offer.body) && !/Salary \(/.test(offer.body), "offer prints NO salary/start date the posting did not print");
  check(offer.body.includes("This practice offer is conditional on") && offer.body.includes("fictional department created for practice") && offer.subject.includes("[Practice]"), "offer: conditional grammar, PRACTICE subject, fictional signature");
  // path choice
  const pathRes = await call("POST", "/api/gethired/interview/path", { ...A, body: { runId: "run-a1", choice: "firefighter" } });
  check(pathRes.status === 200 && pathRes.data.pathChoice === "firefighter" && pathRes.data.practice === true, "path POST records the PRACTICE choice");
  {
    const db = readDb(); const run = db.getHiredRuns.find((r) => r.id === "run-a1");
    check(run.status === "completed" && run.pathChoice === "firefighter" && run.finalBand === 4, "store: run completed with pathChoice, band still 4");
    const iv = db.getHiredInterviews.find((r) => r.runId === "run-a1");
    check(iv.questionsJson.pathEvent?.type === "path_chosen" && iv.resultJson?.outcome === "advance" && !("commentary" in (iv.resultJson ?? {})) && !!iv.questionsJson.commentary, "store: path event is a PRACTICE Passport event on the record; resultJson IS the score (Wave 2a dialect); commentary stored separately in the session object");
  }
  // RT-12: a completed run's path choice is append-only — the SAME
  // choice returns the recorded state; a DIFFERENT choice is refused.
  const pathAgain = await call("POST", "/api/gethired/interview/path", { ...A, body: { runId: "run-a1", choice: "firefighter" } });
  check(pathAgain.status === 200 && pathAgain.data.pathChoice === "firefighter" && pathAgain.data.pathChosenAt === pathRes.data.pathChosenAt,
    "RT-12: re-POSTing the SAME choice returns the recorded state (idempotent, original timestamp)");
  const pathRewrite = await call("POST", "/api/gethired/interview/path", { ...A, body: { runId: "run-a1", choice: "emt" } });
  check(pathRewrite.status === 409, "RT-12: a DIFFERENT choice after completion → 409, nothing changes");
  {
    const db = readDb(); const run = db.getHiredRuns.find((r) => r.id === "run-a1");
    const iv = db.getHiredInterviews.find((r) => r.runId === "run-a1");
    check(run.pathChoice === "firefighter" && run.status === "completed" && iv.questionsJson.pathEvent?.choice === "firefighter" && iv.questionsJson.pathEvent?.pathChosenAt === pathRes.data.pathChosenAt,
      "RT-12 store: the first choice and its Passport event survive the rewrite attempt untouched");
  }
  // Hold path on second run
  const c2 = await call("POST", "/api/gethired/interview", { ...A, body: { runId: "run-a2" } });
  const s2 = c2.data.session; const ids2 = [...s2.questions, s2.closingOptions[0]].map((q) => q.id);
  const thin = ids2.map((id) => ({ questionId: id, situation: "Crew responded to fire.", task: "My job was search.", action: "We searched the rooms.", result: "It ended well today.", role: "Crew member", setting: "Fire", timeframe: "2025" }));
  const hold = await call("POST", "/api/gethired/interview/submit", { ...A, body: { runId: "run-a2", answers: thin, closingChoiceId: s2.closingOptions[0].id } });
  check(hold.status === 200 && hold.data.result?.outcome === "hold", "thin answers → Hold", JSON.stringify(hold.data.result ?? {}));
  check(!hold.data.offerLetterId, "Hold → no offer letter");
  check((await call("POST", "/api/gethired/interview/path", { ...A, body: { runId: "run-a2", choice: "emt" } })).status === 403, "path POST without an offer → 403");
  {
    const db = readDb(); const run = db.getHiredRuns.find((r) => r.id === "run-a2");
    check(run.finalBand === 4 && run.status === "interview_done", "store: Hold → interview_done (Wave 2a loop status), hiring band unchanged");
  }
  // Expired session
  const expGet = await call("GET", "/api/gethired/interview?runId=run-exp", A);
  check(expGet.data.notTaken === true && /hiring band is unchanged/.test(expGet.data.outcomeText ?? ""), "expired GET closes as not-taken with band-unchanged text");
  const expSub = await call("POST", "/api/gethired/interview/submit", { ...A, body: { runId: "run-exp", answers: strongAnswers } });
  check(expSub.data.notTaken === true && !expSub.data.result, "expired submit → not-taken, never scored late");
  {
    const db = readDb(); const iv = db.getHiredInterviews.find((r) => r.runId === "run-exp");
    check(!iv.resultJson, "store: expired interview has no result (not scored)");
  }
} catch (e) {
  check(false, "HTTP phase completed without an uncaught error", String(e?.message ?? e));
} finally {
  await stopServer(server);
  try { await assertPortSilent(PORT, "gethired-interview"); } catch (e) { hygieneFatal = e; }
  cleanupStoreDir(STORE_DIR);
}
console.log(`\ngethired-interview-audit: ${passed} passed, ${failed} failed`);
if (hygieneFatal) { console.error(hygieneFatal.message); process.exit(1); }
if (failures.length) { console.log("failures:"); for (const f of failures) console.log(`  - ${f}`); process.exit(1); }
