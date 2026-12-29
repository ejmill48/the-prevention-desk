#!/usr/bin/env node
/**
 * PHASE 22 — SUBSCRIPTION MANAGEMENT probe, built Oct 23, 2026 under the
 * Website Audit charter (Automation Map tranche).
 *
 * Covers #13 of the master prompt's 16 minimum automations:
 *   "Subscription management is accessible."
 *
 * The estate sells PLUS as a Lemon Squeezy subscription. LS hosts the
 * customer portal (manage / cancel) and delivers its link by email —
 * but a member standing on the Desk's own surfaces should be able to
 * FIND that path. This probe asserts findability, which is the part
 * the estate controls:
 *
 *   1. Served surfaces a member would check — /help, /legal, /profile
 *      (followed to its signed-out end state) — carry at least one of:
 *      a "manage your subscription" / billing-portal door, a Lemon
 *      Squeezy customer-portal link, or plain cancel instructions
 *      naming PLUS.
 *   2. The tutor site-map (lib/tutor/site-map.ts — the ONLY source
 *      Talk to Dispatch site-help may answer from) carries a billing /
 *      subscription entry, so Dispatch can answer the question too.
 *
 * If both fail, subscription management is not accessible from the
 * site — a defect, logged by the Automation Map tranche, NOT tuned
 * away here. This file then stands as the regression instrument for
 * the cure.
 *
 * Method: one boot of the production build (`next start`, isolated
 * PD_DEVDB_DIR, pid-derived port, teardown with port-silence
 * assertion), GATE_ENABLED=0 (local-proof posture), plus the source
 * census in (2). Usage:
 *   node scripts/journey-subscription-access.mjs (exit 1 on failure)
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 6400 + (process.pid % 80);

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
  const storeDir = fs.mkdtempSync(path.join(os.tmpdir(), "pd-journey-sub-"));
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

const MANAGEMENT_PATTERNS = [
  /manage (your )?subscription/i,
  /billing portal/i,
  /customer portal/i,
  /lemonsqueezy\.com\/(billing|portal|account)/i,
  /cancel (your )?(PLUS|subscription)/i,
  /subscription[^<]{0,80}(cancel|manage|portal)/i,
];

const h = await boot();
try {
  check(h.up, "server boots on the production build");
  if (!h.up) throw new Error(`server never came up:\n${h.output().slice(-800)}`);

  let foundOn = null;
  for (const p of ["/help", "/legal", "/profile"]) {
    const res = await fetch(`${h.base}${p}`, { redirect: "follow" });
    const text = await res.text();
    const hit = MANAGEMENT_PATTERNS.find((re) => re.test(text));
    console.log(`  · ${p} → ${res.status}${hit ? ` — management path found: ${hit}` : " — no subscription-management path"}`);
    if (hit && !foundOn) foundOn = p;
  }
  check(foundOn !== null, "#13 a member can find subscription management from the site's own surfaces",
    "no manage/cancel/portal door or PLUS cancel instructions on /help, /legal, or /profile");

  const siteMapPath = path.join(WEBAPP, "lib", "tutor", "site-map.ts");
  const siteMap = fs.existsSync(siteMapPath) ? fs.readFileSync(siteMapPath, "utf8") : "";
  check(/subscription|billing/i.test(siteMap),
    "#13 Talk to Dispatch's site-map can answer the subscription question",
    "no subscription/billing entry in lib/tutor/site-map.ts");
} finally {
  check(await stop(h), "server torn down, port silent");
}

console.log(`\n== RESULT: ${passed} passed, ${failed} failed`);
if (failures.length) console.log(`failures: ${failures.join(" · ")}`);
process.exit(failed ? 1 : 0);
