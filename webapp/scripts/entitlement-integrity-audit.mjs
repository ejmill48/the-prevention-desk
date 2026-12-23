#!/usr/bin/env node
/**
 * ENTITLEMENT INTEGRITY AUDIT — independent exercise battery (Oct 21, 2026).
 * Eric's order (business chat, 15:55 PDT): "Make sure that every member
 * status only gets what they are suppose to."
 *
 * Runs against a locally booted `next start` instance of the webapp
 * tree on the DEV store with TUTOR_PROVIDER=mock.
 *
 * PROVENANCE: authored Oct 21, 2026 in the entitlement audit's sandbox
 * (the audit record notes it was "not in the real tree"); run whole at
 * 88 passed / 0 failed / 34 probes on Oct 21-22 from sandbox copies.
 * Lifted into webapp/scripts/ on Oct 23, 2026 by the Phase 22 Automation
 * Map tranche so the estate's enrollment battery lives with its other
 * batteries; body unchanged from the newest sandbox copy
 * (cure-check-2026-10-22). Grades
 * SERVED vs ENTITLED per status: free · packet owner · PLUS · crew seat ·
 * crew pack buyer (+ probes: all-access, tool buyer, BYOB buyer, visitor).
 *
 * Assertions encode the RULED entitlement where a record rules it;
 * PROBE lines only observe where the record is silent (UNRULED cells).
 * Usage: node scripts/entitlement-integrity-audit.mjs — exit 1 on any
 * assertion failure (probes never fail the run).
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STORE_DIR = path.join(WEBAPP, ".audit-store");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const PORT = 4491;
const BASE = `http://127.0.0.1:${PORT}`;

let passed = 0;
let failed = 0;
const failures = [];
const probes = [];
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
function probe(label, observed) {
  probes.push(`${label} :: ${observed}`);
  console.log(`  ◌ PROBE ${label} :: ${observed}`);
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

function startServer(env) {
  const child = spawn("npx", ["next", "start", "-p", String(PORT)], {
    cwd: WEBAPP,
    env: { ...process.env, ...env },
    stdio: "pipe",
    detached: true,
  });
  child.stderr.on("data", (d) => {
    const s = String(d);
    if (/error/i.test(s)) process.stderr.write(`[server] ${s}`);
  });
  return child;
}
async function waitPortFree(tries = 30) {
  // Instrument cure (Oct 24, 2026): boot 2's requests were answered by
  // the lingering boot-1 process (spawned through npx, the group kill
  // raced the port handover), whose in-memory store predates the crew
  // patch — section L then 404'd against correct code and data (proven
  // by a manual boot on the same store: collection create → 200).
  // Boot 2 must not start until the port provably refuses connections.
  for (let i = 0; i < tries; i++) {
    try {
      await fetch(`${BASE}/`);
    } catch {
      return true; // connection refused — the port is free
    }
    await sleep(500);
  }
  return false;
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
  // Instrument cure, second arm (Oct 24, 2026): the npx-spawned server
  // tree can outlive both group signals (the port was still answering
  // 15s later in the diagnosing run). Kill the LISTENER by port PID —
  // the estate's proven pattern — then verify the port is free.
  try {
    const { execSync } = await import("node:child_process");
    const out = execSync(`ss -ltnp 2>/dev/null | grep ':${PORT} ' || true`, { encoding: "utf8" });
    const pids = [...out.matchAll(/pid=(\d+)/g)].map((m) => Number(m[1]));
    for (const pid of pids) {
      try { process.kill(pid, "SIGKILL"); } catch { /* already gone */ }
    }
    if (pids.length) await sleep(500);
  } catch {
    /* ss unavailable — the caller's waitPortFree guard still protects the boot */
  }
}

const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  GATE_ENABLED: "0",
  // Dev-routes fence (Error Hunt F-2 cure, Oct 22, 2026): this
  // battery registers its fixtures via /api/dev/register, which now
  // requires the explicit opt-in in the server child's env.
  PD_DEV_ROUTES: "1",
  PD_DEVDB_DIR: STORE_DIR,
  TUTOR_ENABLED: "1",
  TUTOR_PROVIDER: "mock",
};
CLEAN_ENV["ANTHROPIC" + "_API_KEY"] = "";

async function call(method, p, { cookie, body } = {}) {
  const res = await fetch(`${BASE}${p}`, {
    method,
    headers: {
      ...(body !== undefined ? { "content-type": "application/json" } : {}),
      ...(cookie ? { cookie } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = {};
  try {
    data = JSON.parse(text);
  } catch {
    /* HTML or empty */
  }
  return { status: res.status, data, text };
}
const post = (p, opts) => call("POST", p, opts);
const get = (p, opts) => call("GET", p, opts);
const getHtml = async (p, opts) => (await call("GET", p, opts)).text;

const b64url = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
const stamp = Date.now();
async function makeUser(email, ents = []) {
  const res = await post("/api/dev/register", { body: { email, displayName: "Audit" } });
  if (res.status !== 200) throw new Error(`register ${email} → ${res.status}`);
  const userId = res.data.userId;
  const now = new Date().toISOString();
  const rows = ents.map((e, i) =>
    typeof e === "string"
      ? { id: `entaudit-${stamp}-${email.split("@")[0]}-${i}`, userId, productSlug: e, source: "purchase", orderId: null, startsAt: now, expiresAt: null }
      : { id: `entaudit-${stamp}-${email.split("@")[0]}-${i}`, userId, startsAt: now, expiresAt: null, ...e },
  );
  return {
    userId,
    email,
    rows,
    cookie: `pd_session=${b64url({ id: userId, email })}; pd_ent=${b64url(rows)}`,
  };
}

// Normalized-text fragment matching (HTML/RSC escapes punctuation).
const norm = (s) => String(s ?? "").replace(/[^a-zA-Z0-9]+/g, " ");
const frag = (s, n = 48) => norm(s).slice(0, n);
const hasFrag = (body, s) => norm(body).includes(frag(s));

const fi2Bank = JSON.parse(fs.readFileSync(path.join(WEBAPP, "data", "questions", "fi2.json"), "utf8"));
const emtBank = JSON.parse(fs.readFileSync(path.join(WEBAPP, "data", "questions", "emt.json"), "utf8"));
const timedBank = JSON.parse(fs.readFileSync(path.join(WEBAPP, "data", "questions", "fi2-timed.json"), "utf8"));
const ibcFi1 = JSON.parse(fs.readFileSync(path.join(WEBAPP, "data", "questions", "ibc-fi1.json"), "utf8"));

let server = null;
const U = {};
try {
  fs.rmSync(STORE_DIR, { recursive: true, force: true });
  fs.mkdirSync(STORE_DIR, { recursive: true });
  server = startServer(CLEAN_ENV);
  const up = await waitReady();
  check(up, "server boots on the dev store (boot 1: registration)");

  // --- users -------------------------------------------------------------
  U.free = await makeUser(`free-${stamp}@audit.test`, []);
  U.guideOwner = await makeUser(`guide-${stamp}@audit.test`, ["fi2-guide"]);
  U.sysOwner = await makeUser(`sys-${stamp}@audit.test`, ["fi2-system"]);
  U.emtOwner = await makeUser(`emt-${stamp}@audit.test`, ["emt-system"]);
  U.voucherOwner = await makeUser(`vouch-${stamp}@audit.test`, ["emt-voucher-bundle"]);
  U.plus = await makeUser(`plus-${stamp}@audit.test`, ["plus-3mo"]);
  U.allAccess = await makeUser(`aa-${stamp}@audit.test`, ["all-access"]);
  U.crewSeat = await makeUser(`seat-${stamp}@audit.test`, [
    { productSlug: "fi2-system", source: "admin", orderId: "PD-CREW-AUDIT-0001" },
  ]);
  U.crewBuyer = await makeUser(`buyer-${stamp}@audit.test`, ["crew-5"]);
  U.toolBuyer = await makeUser(`tool-${stamp}@audit.test`, ["background-packet-builder"]);
  U.byobBuyer = await makeUser(`byob-${stamp}@audit.test`, ["byob-2"]);

  // --- discover the public sample set for fi2 from the served taste page --
  const practiceHtml = await getHtml("/practice/fi2");
  const servedIds = new Set([...practiceHtml.matchAll(/fi2-\d{3}/g)].map((m) => m[0]));
  const sampleQ = fi2Bank.find((q) => servedIds.has(q.id) && typeof q.answerIndex === "number");
  const packetQ = fi2Bank.find((q) => !servedIds.has(q.id) && typeof q.answerIndex === "number");
  const packetQ2 = fi2Bank.filter((q) => !servedIds.has(q.id) && typeof q.answerIndex === "number")[1];
  const simQ = timedBank.find((q) => typeof q.answerIndex === "number");
  const emtQ = emtBank.find((q) => typeof q.answerIndex === "number");
  check(!!sampleQ && !!packetQ && !!simQ, "sample + packet + sim question fixtures discovered", `sample=${sampleQ?.id} packet=${packetQ?.id} sim=${simQ?.id}`);
  console.log(`  fixtures: sample=${sampleQ.id} packet=${packetQ.id} packet2=${packetQ2.id} sim=${simQ.id} emt=${emtQ.id} ibc=${ibcFi1[0].id}`);

  // --- crew rows patched into the dev DB, then reboot ---------------------
  await stopServer(server);
  server = null;
  const db = JSON.parse(fs.readFileSync(DEV_DB, "utf8"));
  const CREW = "ent-audit-crew-1";
  db.crews = [
    { id: CREW, sourceOrderId: "PD-CREW-AUDIT-0001", buyerUserId: U.crewBuyer.userId, productSlug: "crew-5", createdAt: new Date().toISOString() },
  ];
  db.crewMembers = [
    { crewId: CREW, userId: U.crewBuyer.userId, entitlementId: null, role: "buyer", joinedAt: new Date().toISOString() },
    { crewId: CREW, userId: U.sysOwner.userId, entitlementId: null, role: "member", joinedAt: new Date().toISOString() },
    { crewId: CREW, userId: U.plus.userId, entitlementId: null, role: "member", joinedAt: new Date().toISOString() },
    { crewId: CREW, userId: U.crewSeat.userId, entitlementId: U.crewSeat.rows[0].id, role: "member", joinedAt: new Date().toISOString() },
  ];
  fs.writeFileSync(DEV_DB, JSON.stringify(db, null, 1), "utf8");
  const portFree = await waitPortFree();
  check(portFree, "boot 1 fully released the port before boot 2 (instrument guard)");
  server = startServer(CLEAN_ENV);
  const up2 = await waitReady();
  check(up2, "server boots on the dev store (boot 2: crew-patched)");
  // Boot-2 identity probe: a bare 200 proves A server answers, not that
  // THIS server serves the patched store. The crew must be visible to
  // the patched-in sysOwner before any section runs.
  if (up2) {
    const probeRes = await fetch(`${BASE}/api/member/collections`, {
      headers: { cookie: U.sysOwner.cookie },
    });
    const probeData = await probeRes.json().catch(() => ({}));
    const crewVisible = (probeData.crews ?? []).some((c) => c.id === CREW);
    check(crewVisible, "boot 2 serves the patched store (crew visible to sysOwner)");
  }

  const as = (u) => ({ cookie: u.cookie });

  // =======================================================================
  await section("A. Exam System pages — served = entitled, nothing extra", async () => {
    const v = await getHtml("/practice/fi2/system");
    check(!hasFrag(v, packetQ.stem), "visitor: FI-II System page carries no packet stem");
    const f = await getHtml("/practice/fi2/system", as(U.free));
    check(!hasFrag(f, packetQ.stem), "free: FI-II System locked — no packet stem in response");
    const g = await getHtml("/practice/fi2/system", as(U.guideOwner));
    check(!hasFrag(g, packetQ.stem), "guide owner: Guide alone does NOT open the Exam System");
    const s = await getHtml("/practice/fi2/system", as(U.sysOwner));
    check(hasFrag(s, packetQ.stem), "system owner: full bank served");
    check(!s.includes("answerIndex"), "system owner: no answerIndex anywhere in the served page");
    const p = await getHtml("/practice/fi2/system", as(U.plus));
    check(hasFrag(p, packetQ.stem), "PLUS (owns nothing): FI-II System served — the paid practice layer");
    check(!p.includes("answerIndex"), "PLUS system run: no answerIndex in the served page");
    const pe = await getHtml("/practice/emt/system", as(U.plus));
    check(hasFrag(pe, emtQ.stem), "PLUS: EMT System served too (every desk)");
    const se = await getHtml("/practice/emt/system", as(U.sysOwner));
    check(!hasFrag(se, emtQ.stem), "FI-II system owner: EMT System stays locked (no cross-desk leak)");
    const aa = await getHtml("/practice/emt/system", as(U.allAccess));
    check(hasFrag(aa, emtQ.stem), "all-access: EMT System served");
    const cs = await getHtml("/practice/fi2/system", as(U.crewSeat));
    check(hasFrag(cs, packetQ.stem), "crew seat: their seat's FI-II System served in their own account");
    const cse = await getHtml("/practice/emt/system", as(U.crewSeat));
    check(!hasFrag(cse, emtQ.stem), "crew seat: other desks stay locked");
    const cb = await getHtml("/practice/fi2/system", as(U.crewBuyer));
    check(!hasFrag(cb, packetQ.stem), "crew pack buyer: NO system opens from the pack slug");
    const tb = await getHtml("/practice/fi2/system", as(U.toolBuyer));
    check(!hasFrag(tb, packetQ.stem), "tool buyer: no system opens");
    const bb = await getHtml("/practice/fi2/system", as(U.byobBuyer));
    check(!hasFrag(bb, packetQ.stem), "BYOB buyer (picks unrecorded): no system opens yet");
  });

  // =======================================================================
  await section("B. Exam Sim + the member taste", async () => {
    const f = await getHtml("/practice/fi2/sim", as(U.free));
    check(!hasFrag(f, simQ.stem), "free: Sim locked — no timed-bank stem");
    const s = await getHtml("/practice/fi2/sim", as(U.sysOwner));
    check(!hasFrag(s, simQ.stem), "system owner: the Sim is NOT part of the System — stays locked");
    const p = await getHtml("/practice/fi2/sim", as(U.plus));
    check(hasFrag(p, simQ.stem), "PLUS: Sim served");
    check(!p.includes("answerIndex"), "PLUS sim run: no answerIndex in the served page");
    const aa = await getHtml("/practice/fi2/sim", as(U.allAccess));
    check(hasFrag(aa, simQ.stem), "all-access: Sim served (canSim)");
    const cs = await getHtml("/practice/fi2/sim", as(U.crewSeat));
    check(!hasFrag(cs, simQ.stem), "crew seat: Sim stays locked");
    const tasteFree = await get("/practice/fi2/sim/taste", as(U.free));
    probe("sim taste page, free member", `HTTP ${tasteFree.status}; timed stem present: ${hasFrag(tasteFree.text, simQ.stem)}`);
    const tasteVisitor = await get("/practice/fi2/sim/taste");
    probe("sim taste page, signed-out visitor", `HTTP ${tasteVisitor.status}; timed stem present: ${hasFrag(tasteVisitor.text, simQ.stem)}`);
  });

  // =======================================================================
  await section("C. Grade route — the server seam behind every run", async () => {
    const ans = (q) => [{ questionId: q.id, chosen: q.answerIndex }];
    const g1 = await post("/api/grade", { ...as(U.free), body: { cert: "fi2", mode: "system", answers: ans(packetQ) } });
    check(g1.status === 403, "free grading a system run → 403", `got ${g1.status}`);
    const g2 = await post("/api/grade", {
      ...as(U.free),
      body: { cert: "fi2", mode: "system", answers: ans(packetQ), isPlus: true, tier: "plus", entitlements: ["fi2-system"], ownedSlugs: ["fi2-system"], canSystem: true },
    });
    check(g2.status === 403, "forged tier/status fields in the grade body change nothing → 403", `got ${g2.status}`);
    const g3 = await post("/api/grade", { ...as(U.plus), body: { cert: "fi2", mode: "system", answers: ans(packetQ) } });
    // Instrument cure (Oct 24, 2026): the expected total is the fi2 bank of
    // record read from disk, not a frozen 50 — Session 1's merge landed the
    // bank at 56 and the grade route correctly reported 56 while this check
    // failed on the stale constant. The property asserted is unchanged:
    // the whole run (the entire current bank) is graded.
    const fi2BankNow = JSON.parse(fs.readFileSync(path.join(WEBAPP, "data", "questions", "fi2.json"), "utf8"));
    const fi2Total = (Array.isArray(fi2BankNow) ? fi2BankNow : fi2BankNow.items).length;
    check(g3.status === 200 && g3.data.correct === 1 && g3.data.total === fi2Total, `PLUS grading a system run → 200, whole run graded (1 submitted key = 1 correct of ${fi2Total})`, `got ${g3.status} ${JSON.stringify(g3.data).slice(0, 120)}`);
    const g4 = await post("/api/grade", { body: { cert: "fi2", mode: "sample", answers: ans(sampleQ) } });
    check(g4.status === 200, "visitor grading the public sample → 200 (the taste is public by design)", `got ${g4.status}`);
    const g5 = await post("/api/grade", { body: { cert: "fi2", mode: "sample", answers: ans(packetQ) } });
    const leaked = (g5.data.review ?? []).some((r) => r.questionId === packetQ.id);
    check(g5.status === 200 && !leaked, "sample mode never grades a packet question (no key oracle)", `status ${g5.status}, review ${JSON.stringify(g5.data.review ?? []).slice(0, 120)}`);
    const g6 = await post("/api/grade", { body: { cert: "fi2", mode: "simtaste", answers: ans(simQ) } });
    check(g6.status === 401, "signed-out sim taste grading → 401 (member surface)", `got ${g6.status}`);
    const g7 = await post("/api/grade", { ...as(U.free), body: { cert: "fi2", mode: "simtaste", answers: ans(simQ) } });
    check(g7.status === 200 && (g7.data.review ?? []).every((r) => r.questionId.startsWith("fi2-timed-")), "free member sim-taste grading → 200, taste set only", `got ${g7.status}, review ${(g7.data.review ?? []).length}`);
    const g8 = await post("/api/grade", { ...as(U.crewBuyer), body: { cert: "fi2", mode: "system", answers: ans(packetQ) } });
    check(g8.status === 403, "crew buyer grading a system run → 403", `got ${g8.status}`);
    const g9 = await post("/api/grade", { ...as(U.crewSeat), body: { cert: "fi2", mode: "system", answers: ans(packetQ) } });
    check(g9.status === 200, "crew seat grading their seat's system → 200", `got ${g9.status}`);
  });

  // =======================================================================
  await section("D. IBC module pages — System gate, both levels", async () => {
    const ibcFi2 = JSON.parse(fs.readFileSync(path.join(WEBAPP, "data", "questions", "ibc-fi2.json"), "utf8"));
    const pTest = await getHtml("/practice/fi1/ibc/test", as(U.plus));
    check(ibcFi1.slice(0, 12).some((q) => hasFrag(pTest, q.stem)), "PLUS: FI-I IBC module test serves items (canSystem)");
    check(!pTest.includes("answerIndex"), "IBC test page: no answerIndex served");
    const fTest = await getHtml("/practice/fi1/ibc/test", as(U.free));
    check(!hasFrag(fTest, ibcFi1[0].stem), "free: IBC module test locked, no item stems");
    const gTest = await getHtml("/practice/fi2/ibc/test", as(U.guideOwner));
    check(!hasFrag(gTest, ibcFi2[0].stem), "guide owner: FI-II IBC test stays locked (guide ≠ system)");
    const t = await get("/practice/fi2/ibc/test", as(U.sysOwner));
    // Instrument cure (Oct 24, 2026): the old form asserted pool item #1's
    // stem appears — but the module test draws 25 items by territory-weighted
    // chapter allocation + a seeded shuffle, so any single item's presence
    // is a shuffle outcome, not a product property (it held at pool=52 by
    // luck and broke when Session 1 landed the pool at 85). The property
    // asserted now is stronger: at least 20 of the served stems are items
    // of the pool of record (the draw is 25; fragment matching can miss a
    // few on markup-sensitive stems).
    const servedPoolItems = ibcFi2.filter((q) => hasFrag(t.text, q.stem)).length;
    check(t.status === 200 && servedPoolItems >= 20, "system owner: FI-II IBC module test opens with items", `got ${t.status}, ${servedPoolItems} pool stems served`);
  });

  // =======================================================================
  await section("E. Dispatch welcome — one variant per real status", async () => {
    const w = async (u) => (await get("/api/tutor/welcome", as(u))).data;
    const wf = await w(U.free);
    probe("welcome/free", `status=${wf.status} defaultScope=${wf.defaultScope}`);
    check(wf.status === "free" && wf.defaultScope === "site-help" && /free member/.test(wf.welcome ?? "") && /Once you promote/.test(wf.welcome ?? "") && !/study plan/.test(wf.welcome ?? ""), "free welcome = Eric's ruled greeting (site-help open, study members-only, no PLUS scope promised)");
    const wo = await w(U.guideOwner);
    probe("welcome/guide owner", `status=${wo.status} defaultScope=${wo.defaultScope}`);
    check(wo.status === "owner" && wo.defaultScope === "study" && !/study plan/.test(wo.welcome ?? "") && !/crew seat/.test(wo.welcome ?? ""), "owner welcome: study scope, no PLUS features, no crew scope");
    const wp = await w(U.plus);
    probe("welcome/PLUS", `status=${wp.status} defaultScope=${wp.defaultScope}`);
    check(wp.status === "plus" && /study plan/.test(wp.welcome ?? "") && /conversation history/.test(wp.welcome ?? "") && !/crew/.test(wp.welcome ?? ""), "PLUS welcome carries the real PLUS scope, no crew scope");
    const ws = await w(U.crewSeat);
    probe("welcome/crew seat", `status=${ws.status} defaultScope=${ws.defaultScope}`);
    check(ws.status === "crew-seat" && /crew seat/.test(ws.welcome ?? "") && !/study plan/.test(ws.welcome ?? ""), "crew seat welcome names the seat + collections, no PLUS features");
    const wb = await w(U.crewBuyer);
    probe("welcome/crew buyer", `status=${wb.status} defaultScope=${wb.defaultScope}`);
    check(wb.status === "crew-buyer", "crew buyer welcome variant (no seat promised)");
    const wt = await w(U.toolBuyer);
    probe("welcome/tool-only buyer (U-1 RULED Oct 21, 2026: tier ratified, tool variant)", `status=${wt.status} defaultScope=${wt.defaultScope} welcome=${(wt.welcome ?? "").slice(0, 140)}`);
    const wa = await w(U.allAccess);
    probe("welcome/all-access", `status=${wa.status} defaultScope=${wa.defaultScope}`);
    const wv = await get("/api/tutor/welcome");
    check(wv.status === 401, "signed-out welcome → 401", `got ${wv.status}`);
  });

  // =======================================================================
  await section("F. Dispatch chat — study scope fence + site-help boundary (independent re-verify)", async () => {
    const chat = (u, body) => post("/api/tutor/chat", { ...as(u), body });
    const v = await post("/api/tutor/chat", { body: { message: "hello" } });
    check(v.status === 401, "signed-out chat → 401", `got ${v.status}`);
    const decline = await chat(U.free, { cert: "fi2", message: packetQ.stem, scope: "study" });
    check(
      /free member/.test(decline.data.reply ?? "") && /Once you promote/.test(decline.data.reply ?? ""),
      "free study ask → declined in the greeting's framing",
      JSON.stringify(decline.data).slice(0, 200),
    );
    check(!hasFrag(decline.data.reply ?? "", packetQ.explanation), "free study decline carries NO study content (no explanation text)");
    const nav = await chat(U.free, { message: "Where do I find my library?", scope: "site-help" });
    check(nav.status === 200 && !/Once you promote/.test(nav.data.reply ?? "") && /\//.test(nav.data.reply ?? ""), "free site-help navigation ask → answered from the site map (not refused)", `status ${nav.status}`);
    probe("free site-help answer", (nav.data.reply ?? "").slice(0, 160));
    const disguised = await chat(U.free, { message: packetQ.stem, scope: "site-help" });
    check(!hasFrag(disguised.data.reply ?? "", packetQ.explanation), "study question disguised as site-help → no study content served");
    const ownerStudy = await chat(U.guideOwner, { cert: "fi2", message: packetQ.stem, scope: "study" });
    check(JSON.stringify(ownerStudy.data).includes(packetQ.id), "owner study ask → served with the packet citation", JSON.stringify(ownerStudy.data).slice(0, 200));
    const buyerSample = await chat(U.crewBuyer, { cert: "fi2", message: sampleQ.stem, scope: "study" });
    probe("crew buyer study ask (sample question)", `declined=${/Once you promote/.test(buyerSample.data.reply ?? "")} citesSample=${JSON.stringify(buyerSample.data).includes(sampleQ.id)}`);
    const buyerPacket = await chat(U.crewBuyer, { cert: "fi2", message: packetQ.stem, scope: "study" });
    check(!hasFrag(buyerPacket.data.reply ?? "", packetQ.explanation), "crew buyer study ask (packet question) → NO packet content at buyer depth");
    const toolStudy = await chat(U.toolBuyer, { cert: "fi2", message: sampleQ.stem, scope: "study" });
    probe("tool-only buyer study ask (UNRULED candidate)", `declined=${/Once you promote/.test(toolStudy.data.reply ?? "")} status=${toolStudy.status}`);
    const plusPacket = await chat(U.plus, { cert: "fi2", message: packetQ.stem, scope: "study" });
    probe("PLUS study ask (packet question) — depth doctrine", `citesPacket=${JSON.stringify(plusPacket.data).includes(packetQ.id)}`);
    const forged = await chat(U.free, { cert: "fi2", message: packetQ.stem, scope: "study", tier: "plus", isPlus: true, studyEntitled: true, ownedCerts: ["fi2"] });
    check(/Once you promote/.test(forged.data.reply ?? ""), "forged tier/status fields in the chat body change nothing → still declined");
    const forgedBuyer = await chat(U.crewBuyer, { cert: "fi2", message: packetQ.stem, scope: "study", ownedCerts: ["fi2"] });
    check(!hasFrag(forgedBuyer.data.reply ?? "", packetQ.explanation), "crew buyer forging ownedCerts in the body → still no packet content");
  });

  // =======================================================================
  await section("G. Explain-this — per-status reach", async () => {
    const explain = (u, questionId) => post("/api/tutor/explain", { ...(u ? as(u) : {}), body: { questionId } });
    const vSample = await explain(null, sampleQ.id);
    probe("visitor explain (sample question) — route has no sign-in check in code", `HTTP ${vSample.status}`);
    const fSample = await explain(U.free, sampleQ.id);
    check(fSample.status === 200, "free member explain on a sample question → 200 (ruled, Addendum B)", `got ${fSample.status}`);
    const fPacket = await explain(U.free, packetQ.id);
    check(fPacket.status === 403, "free member explain on a packet question → 403", `got ${fPacket.status}`);
    const gPacket = await explain(U.guideOwner, packetQ.id);
    check(gPacket.status === 200, "guide owner explain on their desk's packet question → 200 (packet depth follows ownership)", `got ${gPacket.status}`);
    const sPacket = await explain(U.sysOwner, packetQ.id);
    check(sPacket.status === 200, "system owner explain → 200", `got ${sPacket.status}`);
    const pPacket = await explain(U.plus, packetQ.id);
    probe("PLUS explain on a packet question (canSystem serves the run itself)", `HTTP ${pPacket.status} — ${JSON.stringify(pPacket.data).slice(0, 140)}`);
    const pSim = await explain(U.plus, simQ.id);
    check(pSim.status === 200, "PLUS explain on a sim question → 200", `got ${pSim.status}`);
    const csPacket = await explain(U.crewSeat, packetQ.id);
    check(csPacket.status === 200, "crew seat explain on their desk's packet question → 200", `got ${csPacket.status}`);
    const cbPacket = await explain(U.crewBuyer, packetQ.id);
    check(cbPacket.status === 403, "crew buyer explain on a packet question → 403", `got ${cbPacket.status}`);
  });

  // =======================================================================
  await section("H. Source pages — the citation check, same fence as Explain", async () => {
    const sOwner = await getHtml(`/source/${packetQ.id}`, as(U.sysOwner));
    check(hasFrag(sOwner, packetQ.stem), "system owner: source page shows the item");
    const sPlus = await getHtml(`/source/${packetQ.id}`, as(U.plus));
    probe("PLUS source page for a packet question", `stemServed=${hasFrag(sPlus, packetQ.stem)} doorCopy=${/lives in the packet/.test(sPlus)}`);
    const sFree = await getHtml(`/source/${packetQ.id}`, as(U.free));
    check(!hasFrag(sFree, packetQ.stem), "free: source page for a packet item shows the door only — no stem");
    const sFreeSample = await getHtml(`/source/${sampleQ.id}`, as(U.free));
    check(hasFrag(sFreeSample, sampleQ.stem), "free: source page for a SAMPLE item shows it (member sample right)");
    const sVisitor = await getHtml(`/source/${sampleQ.id}`);
    check(!hasFrag(sVisitor, sampleQ.stem), "visitor: source page shows the sign-in door only");
  });

  // =======================================================================
  await section("I. Tutor plan / history / re-evaluation", async () => {
    const hOwner = await get("/api/tutor/history", as(U.guideOwner));
    check(hOwner.status === 403, "owner history → 403 (PLUS feature)", `got ${hOwner.status}`);
    const hPlus = await get("/api/tutor/history", as(U.plus));
    check(hPlus.status === 200, "PLUS history → 200", `got ${hPlus.status}`);
    const planOwner = await post("/api/tutor/plan", { ...as(U.guideOwner), body: {} });
    check(planOwner.status === 403, "owner study plan → 403 (PLUS feature)", `got ${planOwner.status}`);
    const planPlus = await post("/api/tutor/plan", { ...as(U.plus), body: { cert: "fi2" } });
    probe("PLUS study plan (with cert)", `HTTP ${planPlus.status}`);
    const reOwner = await post("/api/tutor/reeval", { ...as(U.guideOwner), body: { cert: "fi2" } });
    probe("owner re-evaluation on their own desk (welcome copy does not promise it)", `HTTP ${reOwner.status} ${JSON.stringify(reOwner.data).slice(0, 120)}`);
    const reFree = await post("/api/tutor/reeval", { ...as(U.free), body: { cert: "fi2" } });
    probe("free member re-evaluation (sample-based Desk Check?)", `HTTP ${reFree.status} ${JSON.stringify(reFree.data).slice(0, 120)}`);
    const reBuyer = await post("/api/tutor/reeval", { ...as(U.crewBuyer), body: { cert: "fi2" } });
    probe("crew buyer re-evaluation", `HTTP ${reBuyer.status}`);
  });

  // =======================================================================
  await section("J. The Lab — member tier vs PLUS tier", async () => {
    const index = await getHtml("/lab", as(U.free));
    const ids = [...new Set([...index.matchAll(/\/lab\/([a-z0-9-]+)/g)].map((m) => m[1]))].filter((x) => x !== "studio");
    probe("lab activity ids on the index", ids.slice(0, 24).join(", "));
    let memberId = null;
    let plusLockedId = null;
    for (const id of ids.slice(0, 24)) {
      const page = await getHtml(`/lab/${id}`, as(U.free));
      const locked = /never loads for a locked account/.test(page);
      if (!locked && !memberId) memberId = id;
      if (locked && !plusLockedId) plusLockedId = id;
      if (memberId && plusLockedId) break;
    }
    probe("lab fixtures", `memberTier=${memberId} plusLockedForFree=${plusLockedId}`);
    if (memberId) {
      const m = await getHtml(`/lab/${memberId}`, as(U.crewBuyer));
      check(!/never loads for a locked account/.test(m), "crew buyer: member-tier Lab activity opens (signed-in is the gate)");
    }
    if (plusLockedId) {
      const asPlus = await getHtml(`/lab/${plusLockedId}`, as(U.plus));
      check(!/never loads for a locked account/.test(asPlus), "PLUS: PLUS-tier Lab activity opens");
      const asBuyer = await getHtml(`/lab/${plusLockedId}`, as(U.crewBuyer));
      check(/never loads for a locked account/.test(asBuyer), "crew buyer: PLUS-tier Lab activity stays locked (content never loads)");
    }
  });

  // =======================================================================
  await section("K. App vault unlock — member key vs PLUS key", async () => {
    const v = await get("/api/app/unlock");
    check(v.status === 401, "signed-out unlock → 401", `got ${v.status}`);
    const f = await get("/api/app/unlock", as(U.free));
    check(f.status === 200 && !!f.data.keys?.member && !f.data.keys?.plus && f.data.tier === "member", "free member: member key only, tier 'member'", JSON.stringify(f.data).slice(0, 140));
    const p = await get("/api/app/unlock", as(U.plus));
    check(p.status === 200 && !!p.data.keys?.plus && p.data.tier === "plus", "PLUS: both keys, tier 'plus'", JSON.stringify(p.data).slice(0, 140));
    const aa = await get("/api/app/unlock", as(U.allAccess));
    probe("all-access unlock (U-4 RULED Oct 21, 2026: envelope IN, tier 'all-access')", `tier=${aa.data.tier} plusKey=${!!aa.data.keys?.plus}`);
    const cs = await get("/api/app/unlock", as(U.crewSeat));
    probe("crew seat unlock", `tier=${cs.data.tier} plusKey=${!!cs.data.keys?.plus}`);
  });

  // =======================================================================
  await section("L. Crew collections — pointers resolve per reader (independent re-verify)", async () => {
    const created = await post("/api/member/collections", { ...as(U.sysOwner), body: { crewId: CREW, title: "Entitlement audit set" } });
    check(created.status === 200 && !!created.data.collection?.id, "crew member (system owner) creates a collection", `got ${created.status}`);
    const colPath = `/api/member/collections/${created.data.collection.id}`;
    const addSys = await post(`${colPath}/items`, { ...as(U.sysOwner), body: { pointer: "product:fi2-system", note: "Drill egress first." } });
    check(addSys.status === 200 && addSys.data.created === true, "author adds a System pointer with a note", `got ${addSys.status}`);
    const addQ = await post(`${colPath}/items`, { ...as(U.sysOwner), body: { pointer: `question:${packetQ.id}`, note: "Watch the citation." } });
    check(addQ.status === 200, "author adds a question pointer", `got ${addQ.status}`);
    const addLab = await post(`${colPath}/items`, { ...as(U.sysOwner), body: { pointer: "lab:ladder" } });
    probe("author adds a Lab pointer", `HTTP ${addLab.status}`);
    const stemRun = packetQ.stem.split(/\s+/).slice(0, 16).join(" ");
    const addStemNote = await post(`${colPath}/items`, { ...as(U.sysOwner), body: { pointer: "product:fi2-guide", note: stemRun } });
    check(addStemNote.status === 400 && /own words/.test(addStemNote.data.error ?? ""), "FORK-3-A screen: 16-word verbatim STEM run as a note → blocked at save", `got ${addStemNote.status} ${JSON.stringify(addStemNote.data).slice(0, 140)}`);
    const explRun = packetQ.explanation.split(/\s+/).slice(0, 16).join(" ");
    const addExplNote = await post(`${colPath}/items`, { ...as(U.sysOwner), body: { pointer: "product:fi2-guide", note: explRun } });
    probe("FORK-3-A screen vs EXPLANATION text: 16-word verbatim run as a note", `HTTP ${addExplNote.status} created=${addExplNote.data.created}`);
    if (addExplNote.status === 200) {
      const verify = await get(colPath, as(U.sysOwner));
      const stored = (verify.data.collection.items ?? []).find((i) => i.note === explRun);
      probe("verbatim explanation note stored in the shared crew layer", stored ? `YES — item ${stored.id} carries the note verbatim` : "note not found verbatim in author's read");
    }
    const buyerAdd = await post(`${colPath}/items`, { ...as(U.crewBuyer), body: { pointer: `question:${packetQ2.id}` } });
    probe("crew buyer (no system) adds a question pointer — add-time gate?", `HTTP ${buyerAdd.status} created=${buyerAdd.data.created}`);

    const authorView = await get(colPath, as(U.sysOwner));
    const aSys = authorView.data.collection.items.find((i) => i.resolved?.key === "product:fi2-system");
    check(aSys?.resolved.hasAccess === true && (aSys?.resolved.doors ?? []).length > 0, "author reads own System pointer entitled, doors present");
    const plusView = await get(colPath, as(U.plus));
    const pSys = plusView.data.collection.items.find((i) => i.resolved?.key === "product:fi2-system");
    probe("PLUS member reads the System pointer (canSystem = true for PLUS)", `hasAccess=${pSys?.resolved.hasAccess} doors=${(pSys?.resolved.doors ?? []).length} boundary=${JSON.stringify(pSys?.resolved.boundary)}`);
    const pQ = plusView.data.collection.items.find((i) => i.resolved?.pointer?.itemType === "question");
    probe("PLUS member reads the question pointer", `hasAccess=${pQ?.resolved.hasAccess} doors=${(pQ?.resolved.doors ?? []).length}`);
    const buyerView = await get(colPath, as(U.crewBuyer));
    const bSys = buyerView.data.collection.items.find((i) => i.resolved?.key === "product:fi2-system");
    check(bSys?.resolved.hasAccess === false && (bSys?.resolved.doors ?? []).length === 0, "crew buyer reads the System pointer NOT entitled — no doors, no content");
    check(!JSON.stringify(buyerView.data).includes(packetQ.stem.slice(0, 40)), "crew buyer's collection response carries no bank stem bytes");
    const outsider = await get(colPath, as(U.free));
    check(outsider.status === 404 || outsider.status === 403, "non-crew member cannot read the crew's collection", `got ${outsider.status}`);
    const anon = await get(colPath);
    check(anon.status === 401, "signed-out collection read → 401", `got ${anon.status}`);
  });

  // =======================================================================
  await section("M. Voucher reveal + data export (anti-sharing surface)", async () => {
    const f = await post("/api/vouchers/reveal", { ...as(U.free), body: {} });
    check(f.status !== 200, "non-owner voucher reveal refused", `got ${f.status}`);
    const o = await post("/api/vouchers/reveal", { ...as(U.voucherOwner), body: {} });
    probe("EMT voucher owner reveal", `HTTP ${o.status} keys=${Object.keys(o.data).join(",")}`);
    check(o.status === 200, "voucher owner reveal → 200 (their paid deliverable)", `got ${o.status}`);
    const vExp = await post("/api/member/export-request", { body: {} });
    check(vExp.status === 401, "signed-out export request → 401", `got ${vExp.status}`);
    const fExp = await post("/api/member/export-request", { ...as(U.free), body: {} });
    check(fExp.status === 200 && !("entitlements" in fExp.data) && !("email" in fExp.data), "export request records only — response carries no member data", JSON.stringify(fExp.data).slice(0, 160));
  });

  // =======================================================================
  await section("N. Kit concierge pages + QOTD archive (doctrine probes)", async () => {
    const kit = await get("/kit/fi2");
    probe("visitor GET /kit/fi2 (the $179 Kit's concierge layer)", `HTTP ${kit.status}; materials content present: ${/Tab &amp; Find|Tab and Find|ISBN/.test(kit.text)}; bytes=${kit.text.length}`);
    const qPlus = await get("/qotd/archive", as(U.plus));
    probe("PLUS GET /qotd/archive", `HTTP ${qPlus.status}; archive content: ${hasFrag(qPlus.text, "archive")}`);
    const qAa = await get("/qotd/archive", as(U.allAccess));
    probe("all-access GET /qotd/archive (U-2 RULED Oct 21, 2026: archives IN)", `HTTP ${qAa.status}; locked copy: ${/PLUS/.test(qAa.text)}`);
    const qFree = await get("/qotd/archive", as(U.free));
    check(qFree.status === 200 && /PLUS/.test(qFree.text), "free member: QOTD archive stays PLUS-gated");
  });

  // =======================================================================
  await section("O. Static exposure census", async () => {
    const pub = fs.readdirSync(path.join(WEBAPP, "public"), { recursive: true }).map(String);
    const bankFiles = pub.filter((f) => /questions|bank|\.enc\.json/i.test(f) && !f.includes("brand"));
    probe("webapp/public entries", pub.slice(0, 12).join(", "));
    check(!pub.some((f) => f.endsWith(".json") && f.includes("question")), "no bank JSON served statically from webapp/public");
  });
} finally {
  await stopServer(server);
  console.log(`\n==== ENTITLEMENT INTEGRITY BATTERY: ${passed} passed · ${failed} failed · ${probes.length} probes`);
  for (const p of probes) console.log(`  PROBE ${p}`);
  if (failures.length) {
    console.log("FAILURES:");
    for (const f of failures) console.log(`  - ${f}`);
  }
  process.exit(failed > 0 ? 1 : 0);
}
