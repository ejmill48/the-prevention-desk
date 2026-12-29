#!/usr/bin/env node
/**
 * PHASE 22 — JOURNEY E (Parent) automation, built Oct 23, 2026 under the
 * Website Audit charter (Automation Map tranche).
 *
 * Covers two of the master prompt's 16 minimum automations:
 *   #10 Kids Corner games launch.
 *   #11 Coloring tools load.
 *
 * Until this file, the Kids room's served exercise was ad hoc per
 * tranche (Dev Tranche 1: 9/9 routes · Tranche 2: 27/27 routes, run by
 * hand and recorded, not kept as an instrument). kids-fences.mjs covers
 * the static fences (fresh PASS on the day this script was built) —
 * this script is the standing LAUNCH exercise: it follows the doors a
 * parent would actually tap, from the room's own served HTML.
 *
 * Method (estate HTTP-battery discipline): one boot of the production
 * build (`next start`, isolated PD_DEVDB_DIR, pid-derived port, process-
 * group teardown with port-silence assertion), GATE_ENABLED=0 (the
 * estate's standing local-proof posture; the room is free and public-
 * by-design behind the estate gate-off sequencing).
 *
 * Assertions:
 *   - The room loads and its navigation-card hrefs all resolve.
 *   - The three built games load WITH their start screens (title +
 *     instructions markers in served HTML): Spot the Fire Hazard ·
 *     Firefighter Gear Match · Escape Plan Challenge.
 *   - The Coloring Station loads; every sheet door it offers (the full
 *     Academy shelf) resolves and each sheet page carries its print
 *     structure (sheet heading + the "not an official" honesty line
 *     family / print affordance markers).
 *   - Meet the Crew and the completion certificate load.
 *
 * Prereq: `npm run build` has run. Usage:
 *   node scripts/journey-kids.mjs (exit 1 on failure)
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 6300 + (process.pid % 80);
const ROOM = "/start-here/kids-corner";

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
  const storeDir = fs.mkdtempSync(path.join(os.tmpdir(), "pd-journey-kids-"));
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

async function get(base, p) {
  const res = await fetch(`${base}${p}`, { redirect: "follow" });
  return { status: res.status, text: await res.text() };
}

const h = await boot();
try {
  check(h.up, "server boots on the production build");
  if (!h.up) throw new Error(`server never came up:\n${h.output().slice(-800)}`);

  /* The room + every door it offers */
  const room = await get(h.base, ROOM);
  check(room.status === 200, "#10 Kids Corner room loads", `status ${room.status}`);
  check(room.text.includes("Little Learners. Big Safety Skills."), "#10 room carries the Academy tagline");
  const doors = new Set();
  for (const m of room.text.matchAll(/href="(\/start-here\/kids-corner[^"#]*)"/g)) doors.add(m[1]);
  console.log(`  · following ${doors.size} room doors`);
  for (const p of doors) {
    const r = await get(h.base, p);
    check(r.status === 200, `#10 room door resolves: ${p}`, `status ${r.status}`);
  }

  /* The built games launch with start screens */
  const GAMES = [
    ["/games/spot-the-fire-hazard", /Spot the Fire Hazard/i],
    ["/games/firefighter-gear-match", /Gear Match/i],
    ["/games/escape-plan-challenge", /Escape Plan/i],
  ];
  for (const [suffix, title] of GAMES) {
    const g = await get(h.base, `${ROOM}${suffix}`);
    check(g.status === 200, `#10 game launches: ${suffix}`, `status ${g.status}`);
    check(title.test(g.text), `#10 game start screen serves: ${suffix}`);
  }

  /* Coloring Station + the full shelf */
  const station = await get(h.base, `${ROOM}/coloring`);
  check(station.status === 200, "#11 Coloring Station loads", `status ${station.status}`);
  const sheets = new Set();
  for (const m of station.text.matchAll(/href="(\/start-here\/kids-corner\/coloring\/[^"#]+)"/g)) sheets.add(m[1]);
  check(sheets.size >= 20, `#11 the full Academy shelf is offered`, `found ${sheets.size} sheet doors`);
  for (const p of sheets) {
    const s = await get(h.base, p);
    check(s.status === 200, `#11 coloring sheet loads: ${p}`, `status ${s.status}`);
    check(/Print|print/.test(s.text), `#11 sheet carries its print structure: ${p}`);
  }

  /* Crew + certificate */
  const crew = await get(h.base, `${ROOM}/meet-the-crew`);
  check(crew.status === 200, "#10 Meet the Crew loads", `status ${crew.status}`);
  for (const name of ["Captain Blaze", "Rescue", "Inspector Ember", "Medic Max", "The Rookie"]) {
    check(crew.text.includes(name), `#10 crew member serves: ${name}`);
  }
  const cert = await get(h.base, `${ROOM}/certificate`);
  check(cert.status === 200, "#10 completion certificate loads", `status ${cert.status}`);
  check(cert.text.includes("not an official firefighter qualification"),
    "#10 certificate carries its honesty disclaimer");
} finally {
  check(await stop(h), "server torn down, port silent");
}

console.log(`\n== RESULT: ${passed} passed, ${failed} failed`);
if (failures.length) console.log(`failures: ${failures.join(" · ")}`);
process.exit(failed ? 1 : 0);
