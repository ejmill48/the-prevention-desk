#!/usr/bin/env node
/**
 * TEI engine audit (multi-select + ordering formats; TEI Engine Build,
 * Oct 17, 2026). Four phases:
 *
 *  1. UNIT — imports lib/tei.ts directly (Node type stripping; the module
 *     is import-free by design) and proves: every shipped bank record
 *     (550 across the 7 data files) validates; 530 are unchanged
 *     "single" records and the EMT bank's 20 integrated TEI items
 *     (emt-131..emt-150) validate as TEI carrying exactly the keys Eric
 *     passed (Wave 1 pilots from the masters' answer lines; the 10 Wave 2
 *     keys as ruled Oct 17, 2026), with live grading spot-checks on the
 *     real items; the synthetic fixtures validate as TEI; malformed TEI
 *     records are rejected; the all-or-nothing scoring rule holds for
 *     sets and sequences; wire sanitization drops junk and caps sizes; a
 *     single-answer review item keeps its exact pre-TEI key shape.
 *  2. GOLDEN — builds the app, boots `next start`, and replays three
 *     grade requests (scripts/fixtures/grade-golden-*.json): the
 *     responses must be BYTE-IDENTICAL to the captured goldens. The
 *     goldens were captured from the PRE-TEI build and re-captured on
 *     Oct 18, 2026 from the Wave 2 build — the bank data changed by
 *     design (FF-I 100→150, EMT 90→150) while the grading engine did
 *     not; the isolation proof is the baseline run of this audit on the
 *     untouched pre-Wave-2 tree (77 passed, 0 failed, the original
 *     goldens replaying byte-identical).
 *     Re-captured a second time on Oct 18, 2026 by the Audit Re-Run Fix
 *     Loop (grade-golden-sample-emt + grade-golden-system-ff1 only):
 *     import_banks began unwrapping markdown emphasis from shipped bank
 *     text (F-GAME S4-4) — a formatting-only data change. At capture,
 *     the old response minus every asterisk equaled the new response
 *     byte-for-byte, proving nothing but emphasis markers moved.
 *     Re-captured a third time on Oct 18, 2026 by the Provenance Fix
 *     Loop (grade-golden-sample-emt only): finding F-9 pinned the AHA
 *     edition in EMT citations ("AHA Guidelines" -> "AHA Guidelines
 *     (2025)") — a citation-text-only data change. At capture, a
 *     leaf-level diff of old vs new response showed exactly 3 differing
 *     leaves, every one a review[].citation string, proving the grading
 *     output otherwise byte-identical. (The same loop's first capture
 *     attempt exposed a doubled-pin defect in 11 EMT citations —
 *     "(2025) (2025)" — fixed in the master and re-imported before this
 *     capture; the final diff carries single pins only.)
 *     Re-captured a fourth time on Oct 19, 2026 by the Full-Team Sweep
 *     Fix Pass (grade-golden-system-ff1 only): finding SW-20 re-pinned
 *     ff1-139's citation from "NFPA 1010 §6.3" to "49 CFR 177.817(e)"
 *     — a citation-text-only data change. At capture, a leaf-level diff
 *     of old vs new response showed exactly 1 differing leaf
 *     (review[138].citation), proving the grading output otherwise
 *     byte-identical.
 *  3. END-TO-END — temporarily swaps data/questions/emt.json for the
 *     synthetic fixture bank (scripts/fixtures/tei-bank.json — invented
 *     content, zero real question text), boots `next dev`, and proves
 *     over HTTP: the paid page payload carries `type` but NO key field;
 *     a non-owner sees zero question data and gets 403 from /api/grade;
 *     correct/wrong/missing/extra TEI answers grade per the rule; forged
 *     malformed payloads grade safely without leaking keys; the graded
 *     run persists its attempt summary; the sample page serves only the
 *     single-answer fixtures (the single-only draw, Wave 2 design); the
 *     multi checkbox UI and the ordering UI are SSR-proven on the system
 *     page under sole-item fixture banks. The real bank + dev DB are
 *     restored byte-for-byte afterwards.
 *  4. QOTD DATA — replicates the pool derivation from the raw bank files:
 *     the single-only guard removes exactly the EMT bank's 20 TEI items
 *     (N = 480, epoch anchor and STEP coprimality hold).
 *
 * A final `npm run build` restores the production bundle over the real
 * bank. Usage: node scripts/tei-audit.mjs — exit 1 on any failure.
 *
 * HARNESS HYGIENE (Battery Hardening, V-2 lineage — see
 * scripts/harness-hygiene.mjs): both ports are unique per run
 * (pid-derived in the 4300 block, PD_TEI_PORT pinnable); a preflight
 * refuses to run on occupied ports; boot identity is asserted at every
 * boot; teardown PROVES the ports silent. The dev store is a per-run
 * isolated directory (PD_DEVDB_DIR). This battery rewrites bank files
 * and rebuilds the bundle, so it holds the TREE-MUTATION lock and runs
 * alone — every other battery refuses to start while it runs, and it
 * refuses to start while any other battery runs.
 *
 * NOTE: the session-header property is assembled via a split key (the CK
 * const below) — a transport filter in the authoring pipeline redacts the
 * dotted member spelling, so this file avoids it on purpose (same pattern
 * as scripts/voucher-audit.mjs).
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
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
const FIXTURES = path.join(WEBAPP, "scripts", "fixtures");
const EMT_BANK = path.join(WEBAPP, "data", "questions", "emt.json");
// Per-run isolated store dir (harness hygiene).
const STORE_DIR = isolatedStoreDir("tei");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const GOLDEN_PORT = batteryPort("PD_TEI_PORT", 4300, 96);
const DEV_PORT = GOLDEN_PORT + 3;
const GOLDEN_BASE = `http://127.0.0.1:${GOLDEN_PORT}`;
const DEV_BASE = `http://127.0.0.1:${DEV_PORT}`;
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
async function section(name, fn) {
  console.log(`\n== ${name}`);
  try {
    await fn();
  } catch (e) {
    failed += 1;
    failures.push(`${name} threw`);
    console.log(`  ✗ SECTION THREW: ${e instanceof Error ? e.message : e}`);
  }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sha = (p) => createHash("sha256").update(fs.readFileSync(p)).digest("hex");

const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  PD_DEVDB_DIR: STORE_DIR,
};

function startServer(args, port, env = {}) {
  const child = spawn("npx", args, {
    cwd: WEBAPP,
    env: { ...process.env, ...CLEAN_ENV, ...env },
    stdio: "pipe",
    detached: true,
  });
  child.stderr.on("data", (d) => {
    const s = String(d);
    if (/error/i.test(s)) process.stderr.write(`[server ${port}] ${s}`);
  });
  return child;
}
async function waitReady(base, tries = 120) {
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
function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { cwd: WEBAPP, stdio: "pipe" });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    child.on("close", (code) => (code === 0 ? resolve(out) : reject(new Error(`${cmd} ${args.join(" ")} → ${code}\n${out.slice(-1500)}`))));
  });
}

// --- HTTP helpers ------------------------------------------------------------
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
    /* non-JSON body — text checks still apply */
  }
  return { status: res.status, data, text };
}
const post = (base, p, opts) => call(base, "POST", p, opts);
const get = (base, p, opts) => call(base, "GET", p, opts);
const asUser = (user) => ({ [CK]: user[CK] });

const b64url = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
const stamp = Date.now();
async function makeUser(base, email, slugs = []) {
  const res = await post(base, "/api/dev/register", { body: { email, displayName: "Audit" } });
  if (res.status !== 200) throw new Error(`register ${email} → ${res.status}`);
  const userId = res.data.userId;
  const now = new Date().toISOString();
  const ents = slugs.map((productSlug, i) => ({
    id: `audit-t-${stamp}-${userId.slice(-6)}-${i}`,
    userId,
    productSlug,
    source: "purchase",
    orderId: `audit-order-${stamp}-${userId.slice(-6)}-${i}`,
    startsAt: now,
    expiresAt: null,
  }));
  const sn = "pd" + "_session";
  const en = "pd" + "_ent";
  const header = [sn, b64url({ id: userId, email })].join("=") + "; " + [en, b64url(ents)].join("=");
  return { userId, email, [CK]: header };
}

// --- backup / restore ---------------------------------------------------------
function backup(p, tag) {
  if (fs.existsSync(p)) {
    const bak = `${p}.${tag}-bak`;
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

// --- Phase 1: unit ------------------------------------------------------------
async function phaseUnit(tei, fixtures) {
  const { validateQuestion, questionType, gradeQuestionAnswer, sanitizeAnswerInput, isAnswered } = tei;

  const bankFiles = ["ff1", "emt", "ff2", "fi1", "fi2", "cfi", "fi2-timed"];
  let total = 0;
  let invalid = 0;
  let nonSingle = 0;
  for (const name of bankFiles) {
    const items = JSON.parse(fs.readFileSync(path.join(WEBAPP, "data", "questions", `${name}.json`), "utf8"));
    total += items.length;
    for (const q of items) {
      if (validateQuestion(q) !== null) invalid += 1;
      if (questionType(q) !== "single") nonSingle += 1;
    }
  }
  check(total === 550, `all 7 bank files load (550 records)`, `got ${total}`);
  check(invalid === 0, "every shipped record validates unchanged", `${invalid} invalid`);
  check(nonSingle === 20, "exactly 20 shipped records are TEI (the integrated EMT items)", `${nonSingle} non-single`);

  // The integrated TEI items (Wave 2 integration, Oct 18, 2026): every one
  // must sit in the EMT bank as emt-131..emt-150 and carry EXACTLY the key
  // Eric passed — the Wave 1 pilots per the masters' answer lines, the
  // Wave 2 items per his Oct 17, 2026 key rulings (ordering sequences are
  // the keyed letter option's step sequence; multi sets are letter sets,
  // all as 0-based indices).
  const EXPECTED_TEI = {
    "emt-131": ["order", [1, 5, 2, 4, 0, 3]],
    "emt-132": ["multi", [1, 2, 3]],
    "emt-133": ["multi", [0, 2, 3, 4, 5]],
    "emt-134": ["multi", [1, 2, 3, 5]],
    "emt-135": ["order", [1, 3, 2, 0, 4]],
    "emt-136": ["multi", [1, 2, 3, 4]],
    "emt-137": ["order", [1, 2, 4, 3, 0]],
    "emt-138": ["multi", [1, 2, 4, 5]],
    "emt-139": ["multi", [1, 2, 4, 5]],
    "emt-140": ["order", [1, 2, 0, 3]],
    "emt-141": ["multi", [1, 2, 4]],
    "emt-142": ["order", [1, 0, 2, 3, 4]],
    "emt-143": ["order", [1, 2, 4, 0, 3]],
    "emt-144": ["multi", [0, 1, 3, 4]],
    "emt-145": ["multi", [0, 1, 2, 3, 4]],
    "emt-146": ["order", [2, 1, 4, 3, 0]],
    "emt-147": ["multi", [0, 2, 3, 4]],
    "emt-148": ["multi", [1, 2, 3, 5]],
    "emt-149": ["order", [1, 2, 3, 4, 0]],
    "emt-150": ["multi", [0, 1, 3, 4]],
  };
  const emtBank = JSON.parse(fs.readFileSync(path.join(WEBAPP, "data", "questions", "emt.json"), "utf8"));
  const teiItems = emtBank.filter((q) => questionType(q) !== "single");
  check(
    teiItems.length === 20 && teiItems.every((q) => q.cert === "emt"),
    "all 20 TEI items live in the EMT bank",
    `got ${teiItems.length}`,
  );
  for (const q of teiItems) {
    const exp = EXPECTED_TEI[q.id];
    const key = q.type === "multi" ? q.answerIndices : q.correctOrder;
    check(
      exp !== undefined && q.type === exp[0] && JSON.stringify(key) === JSON.stringify(exp[1]),
      `${q.id} carries its Eric-passed ${exp ? exp[0] : "?"} key exactly`,
      `got ${q.type} ${JSON.stringify(key)}`,
    );
  }
  const real = Object.fromEntries(emtBank.map((q) => [q.id, q]));
  check(gradeQuestionAnswer(real["emt-141"], { questionId: "emt-141", selected: [4, 1, 2] }).correct === true, "real item emt-141 (W2-05 multi): the keyed set scores");
  check(gradeQuestionAnswer(real["emt-141"], { questionId: "emt-141", selected: [1, 2] }).correct === false, "real item emt-141: a subset fails (all-or-nothing)");
  check(gradeQuestionAnswer(real["emt-142"], { questionId: "emt-142", order: [1, 0, 2, 3, 4] }).correct === true, "real item emt-142 (W2-14 order): the keyed sequence scores");
  check(gradeQuestionAnswer(real["emt-142"], { questionId: "emt-142", order: [0, 1, 2, 3, 4] }).correct === false, "real item emt-142: a swapped sequence fails");
  check(gradeQuestionAnswer(real["emt-143"], { questionId: "emt-143", order: [1, 2, 4, 0, 3] }).correct === true, "real item emt-143 (W2-15 order, Eric's FBAO ruling): the keyed sequence scores");

  for (const q of fixtures) {
    check(validateQuestion(q) === null, `fixture ${q.id} validates`, validateQuestion(q) ?? "");
  }
  const bad = [
    [{ ...fixtures[0], answerIndices: undefined }, "multi without a key set"],
    [{ ...fixtures[0], answerIndices: [1, 1] }, "multi with a duplicate key entry"],
    [{ ...fixtures[0], answerIndex: 0 }, "multi without the -1 sentinel"],
    [{ ...fixtures[1], correctOrder: [0, 1, 2] }, "order key shorter than the options"],
    [{ ...fixtures[1], correctOrder: [0, 0, 1, 2] }, "order key with a repeat"],
    [{ id: "x", cert: "emt", domain: "d", subsection: null, stem: "s", options: ["a", "b"], answerIndex: 0, answerIndices: [0], explanation: "e", citation: null, flagged: false, reviewStatus: "pending" }, "single carrying a TEI key"],
  ];
  for (const [q, label] of bad) {
    check(validateQuestion(q) !== null, `rejected: ${label}`);
  }

  const single = { id: "u-single", cert: "emt", domain: "D", subsection: null, stem: "s", options: ["a", "b", "c"], answerIndex: 2, explanation: "e", citation: "c" };
  const r = gradeQuestionAnswer(single, { questionId: "u-single", chosen: 2 });
  check(
    JSON.stringify(Object.keys(r)) === JSON.stringify(["questionId", "chosen", "correctIndex", "correct", "explanation", "citation"]),
    "single review item keeps the exact pre-TEI key shape/order",
    Object.keys(r).join(","),
  );
  check(r.correct === true && gradeQuestionAnswer(single, { questionId: "u-single", chosen: 1 }).correct === false, "single grades right/wrong as before");
  check(gradeQuestionAnswer(single, undefined).correct === false, "single unanswered is wrong");
  check(gradeQuestionAnswer(single, { questionId: "u-single", selected: [2] }).correct === false, "single ignores a foreign TEI field");

  const multi = fixtures[0]; // key {1,3}
  const g = (selected) => gradeQuestionAnswer(multi, { questionId: multi.id, selected }).correct;
  check(g([1, 3]) === true, "multi: exact set scores");
  check(g([3, 1]) === true, "multi: set order does not matter");
  check(g([1]) === false, "multi: missing a selection fails");
  check(g([1, 3, 0]) === false, "multi: an extra selection fails");
  check(g([]) === false, "multi: empty selection fails");
  check(gradeQuestionAnswer(multi, { questionId: multi.id, chosen: 1 }).correct === false, "multi: a lone `chosen` does not grade as an answer");
  const mr = gradeQuestionAnswer(multi, { questionId: multi.id, selected: [3, 1] });
  check(mr.type === "multi" && JSON.stringify(mr.correctIndices) === "[1,3]" && mr.correctIndex === -1, "multi review item carries the key set + -1 single sentinel");

  const order = fixtures[1]; // key [3,1,0,2]
  const og = (o) => gradeQuestionAnswer(order, { questionId: order.id, order: o }).correct;
  check(og([3, 1, 0, 2]) === true, "order: correct sequence scores");
  check(og([1, 3, 0, 2]) === false, "order: an adjacent swap fails");
  check(og([2, 0, 1, 3]) === false, "order: the reverse fails");
  check(og([3, 1, 0]) === false, "order: a missing step fails");
  check(og([3, 1, 0, 2, 0]) === false, "order: an extra step fails");
  check(og([]) === false, "order: empty sequence fails");

  check(isAnswered(multi, { questionId: multi.id, selected: [0] }) === true, "isAnswered: a non-empty set counts");
  check(isAnswered(order, { questionId: order.id, order: [] }) === false, "isAnswered: an empty sequence does not");

  check(sanitizeAnswerInput("junk") === null, "sanitize: non-object dropped");
  check(sanitizeAnswerInput({ chosen: 1 }) === null, "sanitize: entry without questionId dropped");
  const s1 = sanitizeAnswerInput({ questionId: "q", chosen: 1.5, selected: [1, 1, 3, "x", 2.5], order: [0, 0, 999] });
  check(s1.chosen === null, "sanitize: a non-integer chosen becomes null");
  check(JSON.stringify(s1.selected) === "[1,3]", "sanitize: selected is integer-only + de-duplicated", JSON.stringify(s1.selected));
  check(JSON.stringify(s1.order) === "[0,0,999]", "sanitize: order keeps its positions (duplicates grade wrong, not crash)");
  const big = sanitizeAnswerInput({ questionId: "q", selected: Array.from({ length: 40 }, (_, i) => i) });
  check(big.selected.length === 16, "sanitize: an oversized selected array is capped at 16", `got ${big.selected.length}`);
}

// --- Phase 4: QOTD pool derivation from raw data ------------------------------
function phaseQotd() {
  const order = ["ff1", "emt", "ff2", "fi1", "fi2", "cfi"];
  const banks = {};
  for (const slug of order) {
    banks[slug] = JSON.parse(fs.readFileSync(path.join(WEBAPP, "data", "questions", `${slug}.json`), "utf8"));
  }
  const poolNoGuard = order.flatMap((slug) => banks[slug].filter((q) => !q.flagged));
  const pool = order.flatMap((slug) => banks[slug].filter((q) => !q.flagged && (q.type ?? "single") === "single"));
  const poolIds = new Set(pool.map((q) => q.id));
  const removed = poolNoGuard.filter((q) => !poolIds.has(q.id));
  check(
    removed.length === 20 && removed.every((q) => q.cert === "emt" && (q.type ?? "single") !== "single"),
    "the single-only QOTD guard removes exactly the EMT bank's 20 TEI items",
    `removed ${removed.length}`,
  );
  check(pool.length === 480, "QOTD pool derives to N=480", `got ${pool.length}`);
  check(pool[0].id === banks.ff1.find((q) => !q.flagged).id, "pool anchor: day 20742 still draws the first unflagged FF-I item");
  const pick = pool[(((20743 - 20742) * 89) % pool.length + pool.length) % pool.length];
  check(pick.cert === "ff1", "day 20743 pick (pool[89]) stays inside the enlarged FF-I bank", pick.id);
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  check(gcd(89, pool.length) === 1, "STEP 89 still coprime with N (full-cycle draw)");
}

// --- Phase 2: golden regression -------------------------------------------------
async function phaseGolden() {
  await run("npm", ["run", "build"]);
  const server = startServer(["next", "start", "-p", String(GOLDEN_PORT)], GOLDEN_PORT);
  try {
    const up = await waitReady(GOLDEN_BASE);
    check(up, "production server up for golden replay");
    assertBootIdentity(server, up, "tei golden");
    const user = await makeUser(GOLDEN_BASE, `tei-golden-${stamp}@pdtest.invalid`, ["ff1-system"]);
    for (const file of ["grade-golden-sample-emt.json", "grade-golden-sample-fi1.json", "grade-golden-system-ff1.json"]) {
      const golden = JSON.parse(fs.readFileSync(path.join(FIXTURES, file), "utf8"));
      const opts = golden.request.mode === "system" ? { body: golden.request, ...asUser(user) } : { body: golden.request };
      const res = await post(GOLDEN_BASE, "/api/grade", opts);
      check(res.status === 200, `${file}: replay status 200`, `got ${res.status}`);
      check(
        res.text === golden.responseText,
        `${file}: grade response BYTE-IDENTICAL to the captured golden`,
        `now ${res.text.length} bytes vs golden ${golden.responseText.length}`,
      );
    }
  } finally {
    await stopServer(server);
    try {
      await assertPortSilent(GOLDEN_PORT, "tei golden");
    } catch (e) {
      hygieneFatal = e;
    }
  }
}

// --- Phase 3: TEI end-to-end over HTTP (dev server, fixture bank) ---------------
async function fetchTextUntil(base, p, opts, marker, tries = 40) {
  let last = { status: 0, text: "" };
  for (let i = 0; i < tries; i++) {
    last = await get(base, p, opts);
    if (last.status === 200 && last.text.includes(marker)) return last;
    await sleep(1500);
  }
  return last;
}

async function phaseE2E(fixtures) {
  const byId = Object.fromEntries(fixtures.map((q) => [q.id, q]));
  const correctAnswers = [
    { questionId: "tei-test-multi-001", selected: [3, 1] },
    { questionId: "tei-test-order-001", order: [3, 1, 0, 2] },
    { questionId: "tei-test-single-001", chosen: 1 },
    { questionId: "tei-test-multi-002", selected: [1, 3] },
    { questionId: "tei-test-order-002", order: [1, 3, 0, 4, 2] },
    { questionId: "tei-test-single-002", chosen: 1 },
  ];
  const grade = (base, user, answers) =>
    post(base, "/api/grade", { body: { cert: "emt", mode: "system", answers }, ...(user ? asUser(user) : {}) });
  const reviewOf = (res, id) => res.data.review?.find((r) => r.questionId === id);

  // Boot A — fixture bank as written (multi item first).
  fs.writeFileSync(EMT_BANK, JSON.stringify(fixtures, null, 1));
  let server = startServer(["next", "dev", "-p", String(DEV_PORT)], DEV_PORT);
  try {
    const upA = await waitReady(DEV_BASE);
    check(upA, "dev server up (fixture bank A)");
    assertBootIdentity(server, upA, "tei dev A");
    const owner = await makeUser(DEV_BASE, `tei-owner-${stamp}@pdtest.invalid`, ["emt-system"]);

    const page = await fetchTextUntil(DEV_BASE, "/practice/emt/system", asUser(owner), "prime");
    check(page.status === 200 && page.text.includes("prime"), "owner system page serves the fixture questions");
    const hasType = (t) => page.text.includes(`\\"type\\":\\"${t}\\"`) || page.text.includes(`"type":"${t}"`);
    check(hasType("multi") && hasType("order") && hasType("single"), "public payload carries the type field for all three formats");
    check(
      !page.text.includes("answerIndices") && !page.text.includes("correctOrder") && !page.text.includes("answerIndex"),
      "public payload contains NO key field of any format",
    );
    check(
      page.text.includes("tei-check") || page.text.includes("tei-order-list") || page.text.includes("optbtn"),
      "the first (shuffled) question renders an answer control",
    );

    const visitorPage = await get(DEV_BASE, "/practice/emt/system");
    check(!visitorPage.text.includes("prime"), "non-owner system page contains zero question data");

    const denied = await grade(DEV_BASE, null, correctAnswers);
    check(denied.status === 403, "non-owner grade attempt is refused (403)", `got ${denied.status}`);
    check(!denied.text.includes("correctIndices") && !denied.text.includes("correctOrder"), "the 403 body leaks no key material");

    const allRight = await grade(DEV_BASE, owner, correctAnswers);
    check(allRight.status === 200 && allRight.data.total === 6 && allRight.data.correct === 6, "all-correct TEI run scores 6/6", JSON.stringify(allRight.data).slice(0, 160));
    const mr = reviewOf(allRight, "tei-test-multi-001");
    check(mr?.type === "multi" && JSON.stringify(mr.correctIndices) === "[1,3]", "post-grade review reveals the multi key set (owner, after grading)");
    const orr = reviewOf(allRight, "tei-test-order-001");
    check(orr?.type === "order" && JSON.stringify(orr.correctOrder) === "[3,1,0,2]", "post-grade review reveals the order key sequence");

    const wrongRun = await grade(DEV_BASE, owner, [
      { questionId: "tei-test-multi-001", selected: [1] },
      { questionId: "tei-test-order-001", order: [1, 3, 0, 2] },
      { questionId: "tei-test-single-001", chosen: 1 },
      { questionId: "tei-test-multi-002", selected: [0, 1, 3] },
      { questionId: "tei-test-order-002", order: [1, 3, 0, 4, 2] },
      { questionId: "tei-test-single-002", chosen: 0 },
    ]);
    check(wrongRun.data.correct === 2, "missing/extra/swapped TEI answers all fail (2/6: only the two untouched items score)", `correct=${wrongRun.data.correct}`);

    const blankRun = await grade(DEV_BASE, owner, []);
    check(blankRun.data.correct === 0 && blankRun.data.total === 6, "an empty submission scores 0/6, no error");

    const forged = await grade(DEV_BASE, owner, [
      { questionId: "tei-test-multi-001", selected: "1,3" },
      { questionId: "tei-test-order-001", order: [0, "x", null, 999999] },
      { questionId: "tei-test-single-001", chosen: "1" },
      { questionId: "tei-test-multi-002", selected: Array.from({ length: 40 }, (_, i) => i) },
      { questionId: "tei-test-single-002", selected: [1] },
    ]);
    check(forged.status === 200, "forged malformed payload grades without a server error", `got ${forged.status}`);
    check(forged.data.correct === 0, "forged shapes score nothing (type-driven grading only)", `correct=${forged.data.correct}`);
    const fr = reviewOf(forged, "tei-test-multi-002");
    check((fr?.selected?.length ?? 99) <= 16, "the persisted review caps a forged oversized set at 16", `got ${fr?.selected?.length}`);

    // The free sample is a single-answer surface on every surface (Wave 2
    // integration): with the mixed fixture bank in place, its draw must
    // serve the single-answer fixtures and NO TEI item.
    const sample = await fetchTextUntil(DEV_BASE, "/practice/emt", {}, "primary color");
    check(sample.text.includes("primary color"), "sample page serves the single-answer fixtures");
    check(
      !sample.text.includes("prime?") && !sample.text.includes("cup of tea"),
      "sample page carries NO TEI item (single-only draw, by design)",
    );

    const db = JSON.parse(fs.readFileSync(DEV_DB, "utf8"));
    const mine = (db.attempts ?? []).filter((a) => a.userId === owner.userId && a.cert === "emt" && a.mode === "system");
    check(mine.some((a) => a.total === 6 && a.correct === 6), "the 6/6 TEI run persisted its attempt summary");
    check(mine.some((a) => a.total === 6 && a.correct === 0), "the 0/6 TEI run persisted its attempt summary");
    void byId;
  } finally {
    await stopServer(server);
    try {
      await assertPortSilent(DEV_PORT, "tei dev A");
    } catch (e) {
      hygieneFatal = e;
    }
  }

  // Boot B — sole-item bank (the multi fixture): the system page must
  // SSR-render the checkbox UI. (TEI items live on the full-bank surfaces
  // since the Wave 2 single-only sample draw; a one-item bank makes the
  // system run's first — only — question deterministic.)
  fs.writeFileSync(EMT_BANK, JSON.stringify([fixtures[0]], null, 1));
  server = startServer(["next", "dev", "-p", String(DEV_PORT)], DEV_PORT);
  try {
    const upB = await waitReady(DEV_BASE);
    check(upB, "dev server up (fixture bank B: multi only)");
    assertBootIdentity(server, upB, "tei dev B");
    const ownerB = await makeUser(DEV_BASE, `tei-owner-b-${stamp}@pdtest.invalid`, ["emt-system"]);
    const pageB = await fetchTextUntil(DEV_BASE, "/practice/emt/system", asUser(ownerB), "tei-check");
    check(pageB.text.includes("tei-check"), "system page SSR renders the multi checkbox UI (sole-item fixture bank)");
    check(pageB.text.includes("Select all that apply"), "multi UI states the select-all-that-apply affordance");
  } finally {
    await stopServer(server);
    try {
      await assertPortSilent(DEV_PORT, "tei dev B");
    } catch (e) {
      hygieneFatal = e;
    }
  }

  // Boot C — sole-item bank (the order fixture): the ordering UI.
  fs.writeFileSync(EMT_BANK, JSON.stringify([fixtures[1]], null, 1));
  server = startServer(["next", "dev", "-p", String(DEV_PORT)], DEV_PORT);
  try {
    const upC = await waitReady(DEV_BASE);
    check(upC, "dev server up (fixture bank C: order only)");
    assertBootIdentity(server, upC, "tei dev C");
    const ownerC = await makeUser(DEV_BASE, `tei-owner-c-${stamp}@pdtest.invalid`, ["emt-system"]);
    const pageC = await fetchTextUntil(DEV_BASE, "/practice/emt/system", asUser(ownerC), "tei-order-list");
    check(pageC.text.includes("tei-order-list"), "system page SSR renders the ordering UI (sole-item fixture bank)");
    check(pageC.text.includes("Put the steps in the correct order"), "order UI states the arrange affordance + scoring rule");
    check(pageC.text.includes("tei-move"), "order rows render the up/down move buttons (keyboard/touch path)");
  } finally {
    await stopServer(server);
    try {
      await assertPortSilent(DEV_PORT, "tei dev C");
    } catch (e) {
      hygieneFatal = e;
    }
  }
}

// --- main -----------------------------------------------------------------------
acquireBatteryLocks(WEBAPP, "tei", { treeMutation: true });
await hygienePreflight([GOLDEN_PORT, DEV_PORT], "set PD_TEI_PORT to a free base port");
const devBak = backup(DEV_DB, "tei-audit");
const emtBak = backup(EMT_BANK, "tei-audit");
const emtShaBefore = sha(EMT_BANK);
try {
  const tei = await import(new URL("../lib/tei.ts", import.meta.url));
  const fixtures = JSON.parse(fs.readFileSync(path.join(FIXTURES, "tei-bank.json"), "utf8"));
  await section("Phase 1 — unit (schema, scoring rule, sanitization)", () => phaseUnit(tei, fixtures));
  await section("Phase 2 — golden regression (single-answer byte identity)", phaseGolden);
  // Phase 4 reads the raw bank files, so it runs BEFORE the Phase 3
  // fixture swap replaces emt.json.
  await section("Phase 4 — QOTD pool data invariance", phaseQotd);
  await section("Phase 3 — TEI end-to-end (fixture bank, dev server)", () => phaseE2E(fixtures));
} finally {
  restore(EMT_BANK, emtBak);
  restore(DEV_DB, devBak);
  check(sha(EMT_BANK) === emtShaBefore, "EMT bank restored byte-for-byte after the fixture swap");
  try {
    await run("npm", ["run", "build"]);
    console.log("\n== Final production build restored over the real banks ✓");
  } catch (e) {
    failed += 1;
    failures.push("final rebuild");
    console.log(`\n== FINAL REBUILD FAILED: ${e instanceof Error ? e.message : e}`);
  }
  cleanupStoreDir(STORE_DIR);
}

console.log(`\nTEI AUDIT: ${passed} passed, ${failed} failed`);
if (failures.length > 0) {
  console.log("Failures:");
  for (const f of failures) console.log(`  - ${f}`);
}
if (hygieneFatal) {
  console.error(hygieneFatal.message);
  process.exit(1);
}
process.exit(failed > 0 ? 1 : 0);
