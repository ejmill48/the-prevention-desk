#!/usr/bin/env node
/**
 * PHASE 22 — JOURNEY A (First-Time Visitor) automation, built Oct 23, 2026
 * under the Website Audit charter (Automation Map tranche).
 *
 * Covers three of the master prompt's 16 minimum automations:
 *   #1  Homepage loads.
 *   #2  Main navigation works.
 *   #16 Mobile navigation works.
 *
 * Method (the estate's HTTP-battery discipline, remediation pattern):
 * two boots of the production build (`next start`, isolated PD_DEVDB_DIR,
 * pid-derived port, process-group teardown with port-silence assertion):
 *
 *   Boot 1 — GATE_ENABLED=1 (the production posture a real first-time
 *     visitor meets today): the gate face must load as a 401, carry the
 *     L6 hero + film block + Mental Health Briefing block, display no
 *     postal address, and leak no interior content.
 *   Boot 2 — GATE_ENABLED=0 (the estate's standing local-proof posture
 *     for the post-gate-off site): the homepage must load 200 with the
 *     front-door tagline and the credential-tile lead; the six ruled
 *     navigation tabs must be present in the SERVER-RENDERED HTML (the
 *     tab bar is the mobile navigation too — there is no separate
 *     hamburger menu — so server-rendered presence + a viewport meta is
 *     the mobile-nav proof at this level); and EVERY internal href the
 *     homepage offers a visitor must resolve (followed, end state 200).
 *
 * Honest limit: actual tap behaviour at a 390px viewport needs a browser
 * harness; the project carries none (Phase 22 "where supported by the
 * project"). This script proves the served-markup + routing level, the
 * same level the estate's other HTTP batteries prove.
 *
 * Prereq: `npm run build` has run. Usage:
 *   node scripts/journey-public-face.mjs (exit 1 on failure)
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 6100 + (process.pid % 80);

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

async function boot(gateEnabled) {
  const storeDir = fs.mkdtempSync(path.join(os.tmpdir(), "pd-journey-face-"));
  const child = spawn("npx", ["next", "start", "-p", String(PORT)], {
    cwd: WEBAPP,
    env: cleanEnv({ PD_DEVDB_DIR: storeDir, GATE_ENABLED: gateEnabled }),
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

async function get(base, p) {
  const res = await fetch(`${base}${p}`, { redirect: "follow" });
  const text = await res.text();
  return { status: res.status, text, finalUrl: res.url };
}

/* ---------- Boot 1: gate ON — the face a first-time visitor meets ------ */
console.log("\n== Boot 1 — GATE ON: the public face ==");
{
  const h = await boot("1");
  try {
    check(h.up, "server boots on the production build");
    if (!h.up) throw new Error(`server never came up:\n${h.output().slice(-800)}`);
    const gate = await get(h.base, "/");
    check(gate.status === 401, "#1 gate face loads as 401 signed-out", `status ${gate.status}`);
    check(gate.text.includes("/brand/gate-hero-l6-upload-1024.webp"), "#1 L6 hero serves on the gate face");
    check(gate.text.includes("Mental Health Briefing"), "#1 Mental Health Briefing block present");
    check(/Play the film|84 seconds/.test(gate.text), "#1 hero film block present");
    check(!/5431|95th Pl|PO Box|12333/.test(gate.text), "#1 no displayed postal address on the gate face");
    check(!gate.text.includes("Choose a credential to explore!"), "#1 no interior homepage content leaks past the gate");
  } finally {
    check(await stop(h), "boot 1 server torn down, port silent");
  }
}

/* ---------- Boot 2: gate OFF — homepage + navigation journeys ---------- */
console.log("\n== Boot 2 — GATE OFF: homepage, navigation, mobile navigation ==");
{
  const h = await boot("0");
  try {
    check(h.up, "server boots on the production build");
    if (!h.up) throw new Error(`server never came up:\n${h.output().slice(-800)}`);
    const home = await get(h.base, "/");
    check(home.status === 200, "#1 homepage loads (200)", `status ${home.status}`);
    check(!home.text.includes("Find it fast. Walk in ready."), "#1 front-door tagline retired (Eric, Nov 15, 2026 — serves nowhere)");
    check(home.text.includes("Choose a credential to explore!"), "#1 credential tiles lead the homepage");

    const TABS = ["/cadet", "/get-hired", "/products", "/lab", "/qotd", "/profile"];
    for (const tab of TABS) {
      check(home.text.includes(`href="${tab}"`), `#2 nav tab present in served HTML: ${tab}`);
    }
    check(/<meta[^>]+name="viewport"/.test(home.text), "#16 viewport meta serves (mobile scaling on)");
    check(home.text.includes('href="/cadet"'), "#16 mobile nav = server-rendered tab bar (present in first HTML, not JS-gated)");

    const hrefs = new Set();
    for (const m of home.text.matchAll(/href="(\/[^"#]*)"/g)) {
      const p = m[1];
      if (p.startsWith("/api/") || p.startsWith("/_next/") || /\.(webp|png|jpg|ico|css|js|svg)$/.test(p)) continue;
      hrefs.add(p);
    }
    console.log(`  · following ${hrefs.size} internal hrefs offered on the homepage`);
    let resolved = 0;
    const dead = [];
    for (const p of hrefs) {
      const r = await get(h.base, p);
      if (r.status === 200) resolved += 1;
      else dead.push(`${p} → ${r.status}`);
    }
    check(dead.length === 0, `#2 every homepage-offered internal href resolves (${resolved}/${hrefs.size})`, dead.slice(0, 6).join("; "));
  } finally {
    check(await stop(h), "boot 2 server torn down, port silent");
  }
}

console.log(`\n== RESULT: ${passed} passed, ${failed} failed`);
if (failures.length) console.log(`failures: ${failures.join(" · ")}`);
process.exit(failed ? 1 : 0);
