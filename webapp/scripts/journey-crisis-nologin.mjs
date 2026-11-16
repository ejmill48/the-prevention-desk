#!/usr/bin/env node
/**
 * PHASE 22 — CRISIS RESOURCES automation, built Oct 23, 2026 under the
 * Website Audit charter (Automation Map tranche).
 *
 * Covers #14 of the master prompt's 16 minimum automations:
 *   "Crisis resources load without login."
 *
 * This scripts the Mental Health Briefing Phase 18 evidence run, which
 * was executed by hand on Oct 22, 2026 (record: files/Mental Health
 * Briefing - Stage 1 Test Build Record - 2026-10-22.md) and was NOT a
 * standing automation until this file.
 *
 * Method (estate HTTP-battery discipline): one boot of the production
 * build (`next start`, isolated PD_DEVDB_DIR, pid-derived port, process-
 * group teardown with port-silence assertion) with GATE_ENABLED=0 — the
 * estate's standing local-proof posture for the gate-off state these
 * pages are public-by-design in. NO cookies are ever sent: every fetch
 * is anonymous, and the script additionally asserts no Set-Cookie is
 * issued and no analytics machinery is present in the served HTML
 * (the lib/corner.ts stand-down, proven in served output, not source).
 *
 * Assertions encode the RULED crisis set:
 *   - W2 Help Now carries tel:911 (Eric's Oct 22 order) · tel:988 ·
 *     741741 (Crisis Text Line) · 838255 (Veterans) · (253) 243-3701
 *     (Responder Health, formerly Safe Call Now — conformed Nov 6, 2026
 *     to the landed cure) · 1-800-662-HELP (SAMHSA).
 *   - W5 Families carries the DV Hotline (1-800-799-SAFE · 88788 ·
 *     thehotline.org); W4 Support Systems expressly does NOT (ruled
 *     W5 + gate only).
 *   - The standing disclaimer ("isn't therapy, diagnosis, or medical
 *     advice") serves verbatim on W1 and W2.
 *   - Every briefing article the Today's Briefing hub links must load.
 *
 * Prereq: `npm run build` has run. Usage:
 *   node scripts/journey-crisis-nologin.mjs (exit 1 on failure)
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 6200 + (process.pid % 80);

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
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function cleanEnv(extra) {
  const env = { ...process.env };
  for (const k of [
    "PD_DEV_ROUTES", "PD_DEV_GRANT_SECRET", "PD_DEVDB_DIR",
    "NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY", "GATE_ENABLED", "GATE_PASSWORD",
  ]) delete env[k];
  return { ...env, ...extra };
}

async function boot() {
  const storeDir = fs.mkdtempSync(path.join(os.tmpdir(), "pd-journey-crisis-"));
  const child = spawn("npx", ["next", "start", "-p", String(PORT)], {
    cwd: WEBAPP,
    env: cleanEnv({ PD_DEVDB_DIR: storeDir, GATE_ENABLED: "0" }),
    stdio: "pipe",
    detached: true,
  });
  let output = "";
  child.stdout.on("data", (d) => (output += String(d)));
  child.stderr.on("data", (d) => (output += String(d)));
  const base = `http://127.0.0.1:${PORT}`;
  let up = false;
  for (let i = 0; i < 90 && !up; i++) {
    try {
      const res = await fetch(`${base}/`);
      if (res.status < 500) up = true;
    } catch { /* not up yet */ }
    if (!up) await sleep(1000);
  }
  return { child, base, up, output: () => output };
}

async function stop(handle) {
  try { process.kill(-handle.child.pid, "SIGTERM"); } catch { /* already gone */ }
  await sleep(900);
  try { process.kill(-handle.child.pid, "SIGKILL"); } catch { /* already gone */ }
  let silent = false;
  for (let i = 0; i < 10 && !silent; i++) {
    try { await fetch(`${handle.base}/`, { signal: AbortSignal.timeout(500) }); }
    catch { silent = true; }
    if (!silent) await sleep(300);
  }
  return silent;
}

/** Anonymous fetch — no Cookie header is ever set by this script. */
async function get(base, p) {
  const res = await fetch(`${base}${p}`, { redirect: "follow" });
  const text = await res.text();
  return { status: res.status, text, setCookie: res.headers.get("set-cookie") };
}

const W = "/profession/wellbeing";
const CORE_ROUTES = [
  W, `${W}/help-now`, `${W}/resources`, `${W}/support-systems`,
  `${W}/job-and-mind`, `${W}/helping-a-brother`, `${W}/families`,
  `${W}/todays-briefing`,
];

const h = await boot();
try {
  check(h.up, "server boots on the production build");
  if (!h.up) throw new Error(`server never came up:\n${h.output().slice(-800)}`);

  const bodies = {};
  for (const p of CORE_ROUTES) {
    const r = await get(h.base, p);
    bodies[p] = r;
    check(r.status === 200, `#14 loads without login: ${p}`, `status ${r.status}`);
    check(!r.setCookie, `#14 no session is issued or required: ${p}`);
    check(!/goatcounter|gc\.zgo\.at/.test(r.text), `#14 analytics stood down in served HTML: ${p}`);
  }

  const w2 = bodies[`${W}/help-now`].text;
  for (const [label, needle] of [
    ["911 first", "tel:911"],
    ["988 lifeline", "tel:988"],
    ["Crisis Text Line 741741", "741741"],
    ["Veterans 838255", "838255"],
    ["Responder Health (253) 243-3701", "(253) 243-3701"],
    ["SAMHSA 1-800-662-HELP", "1-800-662-HELP"],
  ]) {
    check(w2.includes(needle), `#14 W2 Help Now carries the ruled crisis set: ${label}`);
  }
  check(/isn't therapy, diagnosis, or medical advice|is not therapy, diagnosis, or medical advice/.test(w2),
    "#14 W2 carries the standing disclaimer verbatim");
  check(/isn't therapy, diagnosis, or medical advice|is not therapy, diagnosis, or medical advice/.test(bodies[W].text),
    "#14 W1 Briefing home carries the standing disclaimer verbatim");
  check(bodies[W].text.includes("Strong Enough to Serve. Supported Enough to Thrive."),
    "#14 W1 carries the adopted tagline");

  const w5 = bodies[`${W}/families`].text;
  check(w5.includes("1-800-799-SAFE") && w5.includes("88788") && w5.includes("thehotline.org"),
    "#14 W5 Families carries the DV Hotline (its ruled landing)");
  check(!bodies[`${W}/support-systems`].text.includes("1-800-799-SAFE"),
    "#14 W4 Support Systems does NOT carry the DV Hotline (ruled: W5 + gate only)");

  const hub = bodies[`${W}/todays-briefing`].text;
  const articleHrefs = new Set();
  for (const m of hub.matchAll(/href="(\/profession\/wellbeing\/todays-briefing\/[^"#]+)"/g)) {
    articleHrefs.add(m[1]);
  }
  check(articleHrefs.size >= 4, `#14 Today's Briefing hub links its briefing library`, `found ${articleHrefs.size}`);
  for (const p of articleHrefs) {
    const r = await get(h.base, p);
    check(r.status === 200, `#14 briefing article loads without login: ${p}`, `status ${r.status}`);
  }
} finally {
  check(await stop(h), "server torn down, port silent");
}

console.log(`\n== RESULT: ${passed} passed, ${failed} failed`);
if (failures.length) console.log(`failures: ${failures.join(" · ")}`);
process.exit(failed ? 1 : 0);
