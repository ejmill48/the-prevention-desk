#!/usr/bin/env node
/**
 * Served smoke — Website Construction Increment 09.
 *
 * Boots the production build (`next start`) in this tree's
 * development posture (GATE_ENABLED=0 — the closure gate is
 * exercised separately by the route check's proxy assertions; this
 * smoke verifies what the BUILD serves once the gate posture allows
 * the development lane in) and fetches the load-bearing routes:
 *
 *  - the academies hub and a bound lesson render;
 *  - EMT-M2-L01 serves the bound SAMPLE body;
 *  - FO1-M2-L01 serves its bound Inc03 R2 body (bound at
 *    Increment 11 through the unified ingestion gate; before that
 *    it served an explicit not-integrated state);
 *  - HM_AWARENESS-M2-L02 serves the quarantine FENCE, never the
 *    quarantined player (its public URL 404s);
 *  - the FI-I journey surface states NOT RUNTIME INTEGRATED;
 *  - every lesson page carries the Delivery Guard verdict line;
 *  - the Miss Journal API refuses a signed-out write (401);
 *  - QOTD answers;
 *  - Increment 10: the hub carries resume/remediation/Flow entries,
 *    the remediation surface serves, the Flow media surface serves
 *    with its descriptive-captions labeling, the FI-I journey page
 *    carries the website-lane runtime, and a lesson page carries
 *    ordered progression navigation.
 *
 * Requires a production build (`.next`) — run `npm run build`
 * first. Exit 1 on any failure. Screenshots are NOT part of this
 * smoke (standing instrument limit); this is HTTP-level evidence.
 */
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 3109;
const BASE = `http://127.0.0.1:${PORT}`;
let passed = 0, failed = 0;
const check = (ok, label, detail = "") => {
  if (ok) { passed++; console.log(`  ✓ ${label}`); }
  else { failed++; console.log(`  ✗ FAIL: ${label}${detail ? ` — ${detail}` : ""}`); }
};

const server = spawn(path.join(WEBAPP, "node_modules", ".bin", "next"), ["start", "-p", String(PORT)], {
  cwd: WEBAPP,
  env: { ...process.env, GATE_ENABLED: "0" },
  stdio: "pipe",
});
let serverLog = "";
server.stdout.on("data", (d) => (serverLog += d));
server.stderr.on("data", (d) => (serverLog += d));

async function waitReady() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`${BASE}/academies`);
      if (r.status > 0) return true;
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}

async function get(p) {
  const r = await fetch(`${BASE}${p}`);
  return { status: r.status, text: await r.text() };
}

try {
  console.log("== Served smoke: booting production build (GATE_ENABLED=0, dev posture) ==");
  check(await waitReady(), "server ready on the production build", serverLog.slice(-300));

  let r = await get("/academies");
  check(r.status === 200 && r.text.includes("FI-I Integrated Journey"), "GET /academies 200, hub carries the FI-I journey card");

  r = await get("/academies/FF1-M1-L01");
  check(r.status === 200 && r.text.includes("Not open to learners yet") && r.text.includes("public site is closed") && !r.text.includes("BLOCKED — CLOSURE_ACTIVE"), "GET /academies/FF1-M1-L01 200, delivery verdict renders in plain words (not open to learners under closure, Inc36 F5)");

  r = await get("/academies/EMT-M2-L01");
  check(r.status === 200 && r.text.includes("SAMPLE"), "GET /academies/EMT-M2-L01 200, bound SAMPLE body served");

  r = await get("/academies/FO1-M2-L01");
  check(r.status === 200 && r.text.includes("Structured Initial Radio Size-Up") && r.text.includes("PENDING SME"), "GET /academies/FO1-M2-L01 200, bound Inc03 R2 body served under DEV_ONLY / PENDING SME labels (bound at Increment 11 via the unified gate)");

  r = await get("/academies/HM_AWARENESS-M2-L02");
  check(r.status === 200 && r.text.includes("quarantined — not presented as instruction"), "GET /academies/HM_AWARENESS-M2-L02 200, quarantine fence served");
  check(!r.text.includes("canonical-bodies/HM_AWARENESS-M2-L02"), "quarantined lesson page embeds no player frame for the fenced body");

  r = await get("/canonical-bodies/HM_AWARENESS-M2-L02__player.html");
  check(r.status === 404, "GET the quarantined player URL directly → 404 (moved out of the servable tree)", `status ${r.status}`);

  r = await get("/academies/guided-practice/fi1-journey");
  check(r.status === 200 && r.text.includes("NOT RUNTIME INTEGRATED"), "GET /academies/guided-practice/fi1-journey 200, bundle status on its face");

  r = await get("/academies/guided-practice/panel-evidence-lab");
  check(r.status === 200, "GET /academies/guided-practice/panel-evidence-lab 200");

  r = await get("/academies/passport");
  check(r.status === 200 && r.text.includes("/profile/miss-journal"), "GET /academies/passport 200, carries the Miss Journal cross-link");

  r = await get("/profile/miss-journal");
  check(r.status === 200 && r.text.includes("/academies/passport"), "GET /profile/miss-journal 200, carries the Career Passport cross-link");

  const post = await fetch(`${BASE}/api/miss-journal/entry`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ cause: "smoke", questionId: "smoke-0", text: "smoke" }),
  });
  check(post.status === 401, "POST /api/miss-journal/entry signed-out → 401 (journal writes require the owner's session)", `status ${post.status}`);

  r = await get("/api/qotd/today");
  check(r.status === 200, "GET /api/qotd/today 200");

  /* Increment 10 surfaces. */
  r = await get("/academies");
  check(r.text.includes("Resume training") && r.text.includes("Review &amp; Remediation") && r.text.includes("Flow Scene Media"), "GET /academies hub carries the Increment 10 resume, remediation and Flow media entries");

  r = await get("/academies/FF1-M1-L01");
  check(r.text.includes("Continue in") && r.text.includes("Lesson progression within this academy"), "GET /academies/FF1-M1-L01 carries ordered progression navigation");

  r = await get("/academies/remediation");
  check(r.status === 200 && r.text.includes("Review &amp; Remediation") && r.text.includes("no invented tutoring"), "GET /academies/remediation 200, remediation surface serves with its bound-content fence");

  r = await get("/academies/guided-practice/flow-media");
  check(r.status === 200 && r.text.includes("Flow Scene Media") && r.text.includes("NOT a speech transcript"), "GET /academies/guided-practice/flow-media 200, Flow player surface serves with descriptive-captions labeling");

  r = await get("/academies/guided-practice/fi1-journey");
  check(r.text.includes("Journey runtime") && r.text.includes("Walkthrough observation checkpoints"), "GET /academies/guided-practice/fi1-journey carries the Increment 10 website-lane runtime");
} finally {
  server.kill("SIGTERM");
}
console.log(`== Served smoke: ${passed} passed, ${failed} failed ==`);
process.exit(failed === 0 ? 0 : 1);
