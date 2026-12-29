#!/usr/bin/env node
/**
 * Practice-state store battery — lib/practice-state.ts (the Career
 * Passport's local practice store; candidate XP policy: first
 * finalized attempt per lesson = 1 credit, replays = 0,
 * serverVerified: false, credentialAward: false).
 *
 * Increment 04 created this suite (before: no store suite existed —
 * the candidate package's own suite tests the policy in the
 * candidate, not this store). It compiles the module standalone
 * (mirroring bundle-refunds-unit.mjs) and drives it against a fake
 * localStorage, proving:
 *
 *  A. The standing policy: once-only credit, replay = 0, boundary
 *     flags on every event, one atomic write per finalize.
 *  B. LEGACY SCALAR PRESERVATION: a bare-number XP total under the
 *     pre-store key is migrated into a preserved legacy balance,
 *     never dropped, never shown as less; the scalar key is
 *     removed only after the preserved record is durable; a failed
 *     migration write leaves the scalar in place and reads still
 *     account for it.
 *  C. CROSS-VERSION / REPLAY INTEGRITY: finalized records written
 *     in prior formats (lesson/lessonCode/id identity; credit/xp/
 *     points claims) are recognized by lesson identity; a lesson's
 *     total credit is capped at 1 across formats, so replaying
 *     after a format change credits 0 — the re-credit pattern is
 *     impossible. Prior records are never rewritten.
 *  D. FAILED-SAVE HANDLING: a throwing setItem never escapes
 *     finalize, returns { saved: false, saveError }, leaves the
 *     durable record byte-identical, and a healthy retry writes
 *     exactly one event with exactly the policy's credit.
 *  E. ATTEMPT INTERRUPTION: nothing is written before finalize;
 *     non-finalized trace records credit nothing and create no
 *     phantom finalized event.
 *  F. The reader/panel UI contract, as static source checks (the
 *     interactive browser proof is Slappy2's environment, NOT
 *     TESTED here): the finalize failure renders a visible
 *     role="alert" with a retry, and the Passport panel labels the
 *     legacy balance.
 *
 * Fixtures only — no shipped default data is touched. No server,
 * no network. Exit 1 on any failure.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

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

/* ---- fake storage + window, installed before the module loads ---- */
class FakeStorage {
  constructor() {
    this.reset();
  }
  reset() {
    this.map = new Map();
    this.setCounts = new Map();
    this.throwOnSet = false;
    this.throwOnGet = false;
  }
  getItem(k) {
    if (this.throwOnGet) throw new Error("getItem denied");
    return this.map.has(k) ? this.map.get(k) : null;
  }
  setItem(k, v) {
    if (this.throwOnSet) throw new Error("QuotaExceededError: storage full");
    this.setCounts.set(k, (this.setCounts.get(k) ?? 0) + 1);
    this.map.set(k, String(v));
  }
  removeItem(k) {
    this.map.delete(k);
  }
}
const storage = new FakeStorage();
globalThis.window = { localStorage: storage, dispatchEvent: () => true };

console.log("== Practice-state store: compiling lib/practice-state.ts standalone ==");
const outDir = mkdtempSync(path.join(tmpdir(), "pd-practice-state-"));
execFileSync(
  path.join(WEBAPP, "node_modules", ".bin", "tsc"),
  [
    path.join(WEBAPP, "lib", "practice-state.ts"),
    "--outDir", outDir,
    "--module", "commonjs",
    "--target", "es2022",
    "--skipLibCheck",
    "--resolveJsonModule",
    "--esModuleInterop",
  ],
  { stdio: "pipe" },
);
/* Increment 19: practice-state.ts no longer imports the registry
 * JSON, so tsc's inferred root is lib/ itself and the output lands
 * at the outDir root (before, the JSON import widened the root and
 * output nested under lib/). Accept either layout — the check
 * below still requires the compiled module to exist. */
const compiledPath = fs.existsSync(path.join(outDir, "lib", "practice-state.js"))
  ? path.join(outDir, "lib", "practice-state.js")
  : path.join(outDir, "practice-state.js");
check(fs.existsSync(compiledPath), "standalone compile produced practice-state.js");
const require = createRequire(import.meta.url);
const store = require(compiledPath);
const {
  PRACTICE_STATE_KEY,
  LEGACY_XP_KEY,
  loadPracticeState,
  finalizePracticeAttempt,
  practiceXp,
  legacyXp,
  finalizedLessons,
} = store;

check(PRACTICE_STATE_KEY === "tpd_practice_state_v1", "store key comes from the registry boundary (tpd_practice_state_v1)", PRACTICE_STATE_KEY);
check(LEGACY_XP_KEY === "tpd_career_passport_xp_v1", "legacy scalar key is the pre-store Passport key", LEGACY_XP_KEY);

const seedEnvelope = (envelope) =>
  storage.map.set(PRACTICE_STATE_KEY, JSON.stringify(envelope));
const rawEnvelope = () => storage.map.get(PRACTICE_STATE_KEY) ?? null;
const rawRecords = () => JSON.parse(rawEnvelope() ?? '{"events":[]}').events ?? [];

/* ================= A · standing policy ================= */
console.log("\n== A · standing once-only policy ==");
storage.reset();
{
  const s0 = loadPracticeState();
  check(s0.events.length === 0 && s0.legacy === null && practiceXp(s0) === 0, "A1 empty device loads empty (no events, no legacy, 0 XP)");
  check(storage.map.size === 0, "A1 a bare load writes nothing to storage");

  const r1 = finalizePracticeAttempt("FF1-M1-L01", "ff1");
  check(r1.saved === true && r1.credit === 1 && r1.saveError === null, "A2 first finalize: saved, credit 1, no error");
  check(storage.setCounts.get(PRACTICE_STATE_KEY) === 1, "A2 finalize is a single atomic setItem on the store key");
  const ev = rawRecords();
  check(ev.length === 1 && ev[0].lessonId === "FF1-M1-L01" && ev[0].credit === 1, "A2 exactly one event written, carrying the credit");
  check(ev[0].serverVerified === false && ev[0].credentialAward === false, "A2 event carries serverVerified:false / credentialAward:false");

  const r2 = finalizePracticeAttempt("FF1-M1-L01", "ff1");
  check(r2.saved === true && r2.credit === 0, "A3 replay of the same lesson: saved, credit 0");
  const sA = loadPracticeState();
  check(practiceXp(sA) === 1, "A3 total stays 1 after the replay");
  const fl = finalizedLessons(sA).get("FF1-M1-L01");
  check(fl && fl.attempts === 2 && fl.credit === 1, "A3 attempt history shows 2 attempts, 1 credit");

  const r3 = finalizePracticeAttempt("EMT-M1-L01", "emt");
  check(r3.credit === 1 && practiceXp(loadPracticeState()) === 2, "A4 a different lesson credits 1; total 2");
}

/* ================= B · legacy scalar preservation ================= */
console.log("\n== B · legacy scalar preservation (protection 1) ==");
storage.reset();
storage.map.set(LEGACY_XP_KEY, "120");
{
  const s = loadPracticeState();
  check(s.legacy !== null && s.legacy.value === 120, "B1 legacy scalar 120 becomes a preserved legacy balance of 120");
  check(practiceXp(s) === 120 && legacyXp(s) === 120 && s.events.length === 0, "B1 displayed total accounts for the full 120 (never 0, never less)");
  check(s.legacy.serverVerified === false && s.legacy.credentialAward === false && s.legacy.label === "legacy", "B1 legacy balance is labeled legacy, serverVerified:false, credentialAward:false");
  const env = JSON.parse(rawEnvelope() ?? "{}");
  check(env.legacy && env.legacy.value === 120, "B1 the preserved record is durable in the store envelope");
  check(storage.map.has(LEGACY_XP_KEY) === false, "B1 scalar key removed — only after the preserved record was written");

  const r = finalizePracticeAttempt("FF1-M1-L01", "ff1");
  const s2 = loadPracticeState();
  check(r.credit === 1 && practiceXp(s2) === 121 && legacyXp(s2) === 120, "B2 new credit adds on top: total 121, of which legacy stays 120");
}
storage.reset();
storage.map.set(LEGACY_XP_KEY, "120");
storage.throwOnSet = true;
{
  let threw = false;
  let s;
  try {
    s = loadPracticeState();
  } catch {
    threw = true;
  }
  check(!threw, "B3 load never throws when the migration write fails");
  check(s && practiceXp(s) === 120, "B3 total still accounts for 120 from the standing scalar");
  check(storage.map.get(LEGACY_XP_KEY) === "120", "B3 scalar key NOT deleted without a durable preserved record");
  check(rawEnvelope() === null, "B3 no partial envelope was written by the failed migration");
}
storage.reset();
storage.map.set(LEGACY_XP_KEY, "0");
check(loadPracticeState().legacy === null, "B4 a zero scalar is not a balance (nothing to preserve)");
storage.reset();
storage.map.set(LEGACY_XP_KEY, "not-a-number");
{
  let threw = false;
  let s;
  try {
    s = loadPracticeState();
  } catch {
    threw = true;
  }
  check(!threw && s.legacy === null && practiceXp(s) === 0, "B4 a non-numeric scalar is ignored without throwing");
}
storage.reset();
seedEnvelope({
  events: [],
  legacy: { value: 120, sourceKey: LEGACY_XP_KEY, label: "legacy", serverVerified: false, credentialAward: false, preservedAt: "2026-12-19T00:00:00.000Z" },
});
storage.map.set(LEGACY_XP_KEY, "150");
storage.throwOnSet = true;
{
  const s = loadPracticeState();
  check(practiceXp(s) === 150, "B5 scalar standing higher than the stored record: total reads 150, never less than the legacy value");
  check(storage.map.get(LEGACY_XP_KEY) === "150", "B5 the raise is not durable, so the scalar stays in place");
  storage.throwOnSet = false;
  const s2 = loadPracticeState();
  const env = JSON.parse(rawEnvelope() ?? "{}");
  check(practiceXp(s2) === 150 && env.legacy.value === 150 && !storage.map.has(LEGACY_XP_KEY), "B5 once writes heal, the raise persists (150) and the scalar is retired");
}

/* ================= C · cross-version / replay integrity ================= */
console.log("\n== C · cross-version / replay integrity (protection 2) ==");
storage.reset();
seedEnvelope({ events: [{ lesson: "FF1-M1-L01", xp: 1, finalized: true }] });
{
  const s = loadPracticeState();
  check(practiceXp(s) === 1 && finalizedLessons(s).get("FF1-M1-L01")?.credit === 1, "C1 prior-format finalized record (lesson/xp/finalized) is recognized: lesson credited, 1 XP");
  const r = finalizePracticeAttempt("FF1-M1-L01", "ff1");
  check(r.saved === true && r.credit === 0, "C2 replay after the format change finalizes at 0 additional credit");
  check(practiceXp(loadPracticeState()) === 1, "C2 the lesson's total credit stays 1 — re-credit is impossible");
  const recs = rawRecords();
  check(recs.length === 2 && recs[0].lesson === "FF1-M1-L01" && recs[1].credit === 0, "C2 the prior record is preserved unrewritten; exactly one current-format replay (credit 0) was appended");
}
storage.reset();
seedEnvelope({
  events: [
    { type: "attempt", lessonCode: "EMT-M2-L01", credit: 1, status: "finalized" },
    { id: "DO-M2-L01", points: 1, type: "finalized" },
  ],
});
{
  const s = loadPracticeState();
  check(practiceXp(s) === 2 && finalizedLessons(s).get("EMT-M2-L01")?.credit === 1 && finalizedLessons(s).get("DO-M2-L01")?.credit === 1, "C3 other prior shapes (lessonCode/credit/status, id/points) are recognized by lesson identity");
}
storage.reset();
seedEnvelope({
  events: [
    { lessonId: "FF1-M2-L01", xp: 25, type: "finalized" },
    { lessonId: "FF1-M2-L01", xp: 30, type: "finalized" },
  ],
});
{
  const s = loadPracticeState();
  check(practiceXp(s) === 1 && finalizedLessons(s).get("FF1-M2-L01")?.credit === 1, "C4 two hub-style credited records (25 + 30) for one lesson normalize to exactly 1 credit — not 55, not 2");
  const r = finalizePracticeAttempt("FF1-M2-L01", "ff1");
  check(r.credit === 0 && practiceXp(loadPracticeState()) === 1, "C4 a further replay still adds 0 (the 25→55→85 pattern cannot occur)");
}
storage.reset();
seedEnvelope({
  events: [
    { type: "finalized", lessonId: "FF1-M1-L04", trackId: "ff1", credit: 1, serverVerified: false, credentialAward: false, at: "2026-12-19T00:00:00.000Z" },
    { type: "finalized", lessonId: "FF1-M1-L04", trackId: "ff1", credit: 0, serverVerified: false, credentialAward: false, at: "2026-12-19T01:00:00.000Z" },
  ],
});
check(practiceXp(loadPracticeState()) === 1, "C5 current-format records (credit 1, then replay 0) still total 1 — behavior unchanged");
storage.reset();
seedEnvelope({ events: [{ lessonId: "CFI-M1-L01", credit: 0, type: "finalized" }] });
{
  const s = loadPracticeState();
  check(practiceXp(s) === 0 && finalizedLessons(s).get("CFI-M1-L01")?.credit === 0, "C6 an explicit 0-claim record alone credits nothing (a replay marker fabricates no credit)");
  const r = finalizePracticeAttempt("CFI-M1-L01", "cfi");
  check(r.credit === 1 && practiceXp(loadPracticeState()) === 1, "C6 the lesson's first real finalize still credits exactly 1");
}

/* ================= D · failed-save handling ================= */
console.log("\n== D · failed-save handling (protection 3) ==");
storage.reset();
finalizePracticeAttempt("FF1-M1-L01", "ff1");
const beforeD = rawEnvelope();
storage.throwOnSet = true;
{
  let threw = false;
  let r;
  try {
    r = finalizePracticeAttempt("EMT-M1-L01", "emt");
  } catch {
    threw = true;
  }
  check(!threw, "D1 a throwing setItem never escapes the finalize handler (no uncaught throw)");
  check(r && r.saved === false && typeof r.saveError === "string" && r.saveError.length > 0, "D1 the result reports saved:false with a saveError the UI can show");
  check(rawEnvelope() === beforeD, "D1 durable state is byte-identical after the failed write");
  const s = loadPracticeState();
  check(practiceXp(s) === 1 && !finalizedLessons(s).has("EMT-M1-L01"), "D1 the failed attempt recorded nothing: no event, no credit, render state unchanged");
  storage.throwOnSet = false;
  const retry = finalizePracticeAttempt("EMT-M1-L01", "emt");
  check(retry.saved === true && retry.credit === 1, "D2 healthy retry saves with the policy's credit (1)");
  check(rawRecords().length === 2 && practiceXp(loadPracticeState()) === 2, "D2 exactly one event was written by the retry — no duplicate from the failed attempt");
}
storage.reset();
finalizePracticeAttempt("FF1-M1-L01", "ff1");
storage.throwOnSet = true;
const failedReplay = finalizePracticeAttempt("FF1-M1-L01", "ff1");
storage.throwOnSet = false;
{
  check(failedReplay.saved === false, "D3 a failed replay-save also reports saved:false");
  const n0 = rawRecords().length;
  const retry = finalizePracticeAttempt("FF1-M1-L01", "ff1");
  const recs = rawRecords();
  check(retry.saved === true && retry.credit === 0 && recs.length === n0 + 1 && recs[recs.length - 1].credit === 0, "D3 retry of the replay writes exactly one event, at 0 credit");
}
storage.reset();
storage.throwOnGet = true;
{
  let threw = false;
  let s;
  try {
    s = loadPracticeState();
  } catch {
    threw = true;
  }
  check(!threw && s.events.length === 0 && practiceXp(s) === 0, "D4 unreadable storage loads as an empty state — cold start/render never aborts");
}

/* ================= E · attempt interruption ================= */
console.log("\n== E · attempt interruption (protection 4) ==");
storage.reset();
seedEnvelope({
  events: [
    { type: "in-progress", lessonId: "FF1-M1-L04" },
    { type: "answers", lessonId: "FF1-M1-L04", answers: { q1: 2 } },
  ],
});
{
  const s = loadPracticeState();
  check(s.events.length === 0 && practiceXp(s) === 0 && !finalizedLessons(s).has("FF1-M1-L04"), "E1 interrupted-attempt traces (in-progress / answers) credit nothing and produce no phantom finalized event");
  const r = finalizePracticeAttempt("FF1-M1-L04", "ff1");
  check(r.credit === 1 && practiceXp(loadPracticeState()) === 1, "E1 the interrupted attempt did not consume the once-only credit: a later real finalize credits 1");
}
storage.reset();
{
  loadPracticeState();
  loadPracticeState();
  check(storage.map.size === 0 && practiceXp(loadPracticeState()) === 0, "E2 reload-before-finalize leaves no record at all (nothing is written before finalize)");
}

/* ================= F · UI contract (static source checks) ================= */
console.log("\n== F · UI feedback contract (static source checks; interactive browser proof NOT TESTED) ==");
{
  const reader = fs.readFileSync(path.join(WEBAPP, "components", "CanonicalLessonReader.tsx"), "utf8");
  check(reader.includes('role="alert"') && reader.includes("This attempt could not be saved on this device"), "F1 the reader renders a visible role=alert save-failure message");
  check(reader.includes("Retry saving this attempt") && reader.includes("!finalizeResult.saved"), "F1 the reader keeps a retry act while the save is unsaved, keyed on the result contract");
  const panel = fs.readFileSync(path.join(WEBAPP, "components", "PassportPractice.tsx"), "utf8");
  check(panel.includes("legacy balance") && panel.includes("legacyXp"), "F2 the Passport panel labels the preserved legacy balance inside the total");
}

/* ================= G · Increment 09 bindings ================= */
console.log("\n== G · Increment 09 — identity validation, attempt idempotency, event bindings ==");
storage.reset();
{
  const bad = finalizePracticeAttempt("NOPE-M9-L99", "ff1");
  check(bad.saved === false && bad.credit === 0 && /Unknown lesson identity/.test(bad.saveError ?? ""), "G1 unknown lesson identity fails closed — nothing recorded, no credit");
  check(storage.map.size === 0, "G1 the rejected finalize wrote nothing to storage");

  const wrongTrack = finalizePracticeAttempt("FF1-M1-L01", "emt");
  check(wrongTrack.saved === false && /does not match/.test(wrongTrack.saveError ?? ""), "G2 a track that mismatches the canonical record is rejected (no arbitrary lesson/module combinations)");
  check(storage.map.size === 0, "G2 the mismatched finalize wrote nothing");

  const r1 = finalizePracticeAttempt("FF1-M1-L01", "ff1", { attemptId: "att-g-1", contentVersion: "abc123contentversion" });
  check(r1.saved === true && r1.credit === 1, "G3 first finalize with attempt identity: saved, credit 1");
  const ev = rawRecords();
  check(ev.length === 1 && ev[0].attemptId === "att-g-1" && ev[0].contentVersion === "abc123contentversion", "G3 the event is bound to the attempt identity and the content version");
  check(ev[0].learnerKey === PRACTICE_STATE_KEY, "G3 the event carries the store's learner identity binding (boundary key of record in this posture)");

  const r2 = finalizePracticeAttempt("FF1-M1-L01", "ff1", { attemptId: "att-g-1", contentVersion: "abc123contentversion" });
  check(r2.saved === true && r2.credit === 0, "G4 the same attempt id finalizing again is an idempotent no-op success (no second credit)");
  check(rawRecords().length === 1, "G4 no duplicate event was appended for the replayed attempt id");

  const r3 = finalizePracticeAttempt("FF1-M1-L01", "ff1", { attemptId: "att-g-2" });
  check(r3.saved === true && r3.credit === 0 && rawRecords().length === 2, "G5 a NEW attempt id on the same lesson appends a replay event with credit 0 (once-only credit intact)");

  const s = loadPracticeState();
  check(s.events[0].attemptId === "att-g-1" && s.events[0].contentVersion === "abc123contentversion" && s.events[0].learnerKey === PRACTICE_STATE_KEY, "G6 normalization preserves the bindings on load (never invents, never drops)");
  check(practiceXp(s) === 1, "G6 total XP is still exactly 1 for the lesson across all attempt records");
}

/* ================= H · Inc303 contradiction veto ================= */
console.log("\n== H · Inc303 finalized:false veto (Eric cure word Dec 27, 2026) ==");
storage.reset();
seedEnvelope({
  events: [
    { type: "finalized", lessonId: "FF1-M1-L01", trackId: "ff1", finalized: false, credit: 1 },
    { status: "finalized", lessonId: "FF1-M1-L02", trackId: "ff1", finalized: false, credit: 1 },
    { type: "attempt-finalized", lessonId: "FF1-M1-L03", trackId: "ff1", status: "in-progress", credit: 1 },
    { lessonId: "FF1-M1-L04", trackId: "ff1", finalized: true, status: "in-progress", credit: 1 },
  ],
});
{
  const before = rawEnvelope();
  const s = loadPracticeState();
  check(s.events.length === 0 && practiceXp(s) === 0,
    "H1 fixture (a) contradictory records earn no XP and create no event — finalized:false / non-finalized status vetoes every positive marker");
  check(!finalizedLessons(s).has("FF1-M1-L01") && !finalizedLessons(s).has("FF1-M1-L02") &&
    !finalizedLessons(s).has("FF1-M1-L03") && !finalizedLessons(s).has("FF1-M1-L04"),
    "H2 fixture (b) contradictory records do not mark lessons finalized — navigation does not advance on them");
  check(rawEnvelope() === before,
    "H3 historical bytes preserved — read-time veto rewrites no stored record");
  const r = finalizePracticeAttempt("FF1-M1-L01", "ff1");
  check(r.saved === true && r.credit === 1 && practiceXp(loadPracticeState()) === 1 &&
    finalizedLessons(loadPracticeState()).get("FF1-M1-L01")?.credit === 1,
    "H4 fixture (c) first genuine completion after a contradictory record still earns credit — once-only credit not consumed");
}

/* ================= I · Inc388 Inc303 three-residual cure ================= */
console.log("\n== I · Inc388 read-side identity + per-event establisher (Eric word Dec 28, 2026) ==");
storage.reset();
seedEnvelope({ events: [{ type: "finalized", lessonId: "NOT-A-LESSON", trackId: "ff1", credit: 1 }] });
{
  const before = rawEnvelope();
  const s = loadPracticeState();
  check(s.events.length === 0 && practiceXp(s) === 0 && rawEnvelope() === before,
    "I1 residual 1: unknown legacy lesson earns no XP and creates no event — historical bytes preserved, not dropped");
}
storage.reset();
seedEnvelope({ events: [{ type: "finalized", lessonId: "FF1-M1-L01", trackId: "emt", credit: 1 }] });
{
  const before = rawEnvelope();
  const s = loadPracticeState();
  check(practiceXp(s) === 0 && s.events.length === 0 && !finalizedLessons(s).has("FF1-M1-L01") && rawEnvelope() === before,
    "I2 residual 2: mismatched track earns no XP, does not mark the lesson finalized, bytes preserved");
  const r = finalizePracticeAttempt("FF1-M1-L01", "ff1");
  check(r.saved === true && r.credit === 1 && practiceXp(loadPracticeState()) === 1 &&
    finalizedLessons(loadPracticeState()).get("FF1-M1-L01")?.attempts === 1,
    "I2 positive control: same lesson under its correct track still credits 1 — mismatched record consumed nothing");
}
storage.reset();
seedEnvelope({
  events: [
    { type: "finalized", lessonId: "FF1-M1-L01", trackId: "ff1", credit: -1, attemptId: "negative" },
    { type: "finalized", lessonId: "FF1-M1-L01", trackId: "ff1", credit: 1, attemptId: "positive" },
  ],
});
{
  const before = rawEnvelope();
  const s = loadPracticeState();
  check(practiceXp(s) === 1 && s.events.length === 2 &&
    s.events[0].attemptId === "negative" && s.events[0].credit === 0 &&
    s.events[1].attemptId === "positive" && s.events[1].credit === 1 && rawEnvelope() === before,
    "I3 residual 3: -1 event credits 0, later genuine +1 credits 1, total XP 1 — genuine completion not suppressed");
}
storage.reset();
seedEnvelope({
  events: [
    { type: "finalized", lessonId: "FF1-M1-L01", trackId: "ff1", credit: 1, attemptId: "positive" },
    { type: "finalized", lessonId: "FF1-M1-L01", trackId: "ff1", credit: -1, attemptId: "negative" },
  ],
});
{
  const s = loadPracticeState();
  check(practiceXp(s) === 1 && s.events[0].credit === 1 && s.events[1].credit === 0,
    "I4 reverse order +1 then -1 stays [1, 0], total XP 1");
}
storage.reset();
seedEnvelope({
  events: [
    { type: "finalized", lessonId: "FF1-M1-L01", trackId: "ff1", credit: 0.5, attemptId: "fractional" },
    { type: "finalized", lessonId: "FF1-M1-L01", trackId: "ff1", credit: 0, attemptId: "zero" },
    { type: "finalized", lessonId: "FF1-M1-L01", trackId: "ff1", credit: 1, attemptId: "positive" },
  ],
});
{
  const s = loadPracticeState();
  check(practiceXp(s) === 1 && s.events.map((e) => e.credit).join(",") === "0,0,1",
    "I5 explicit fractional (<1) and zero claims never establish — the genuine +1 carries the credit");
}
storage.reset();
seedEnvelope({ events: [{ lesson: "FF1-M1-L01", finalized: true }] });
{
  const s = loadPracticeState();
  check(practiceXp(s) === 1 && s.events.length === 1 && s.events[0].trackId === "ff1",
    "I6 recognized legacy format (no trackId, no itemized claim) still credits 1 under the canonical track mapping");
}
storage.reset();
seedEnvelope({ events: [{ type: "finalized", lessonId: "FF1-M1-L01", trackId: "emt", credit: 1, attemptId: "same" }] });
{
  const r = finalizePracticeAttempt("FF1-M1-L01", "ff1", { attemptId: "same" });
  const retry = finalizePracticeAttempt("FF1-M1-L01", "ff1", { attemptId: "same" });
  check(r.saved === true && r.credit === 1 && retry.saved === true && retry.credit === 0 &&
    practiceXp(loadPracticeState()) === 1 && rawRecords().length === 2,
    "I7 a mismatched-track record does not consume the attempt identity — genuine same-ID finalize credits once, retry is a no-op");
}

console.log(`\n== Practice-state store battery: ${passed} passed, ${failed} failed ==`);
if (failed > 0) {
  console.log("FAILURES:\n - " + failures.join("\n - "));
  process.exit(1);
}
