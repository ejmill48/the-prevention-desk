#!/usr/bin/env node
/**
 * GATE POSTURE PROBE — Website Construction Increment 10
 * (Eric's Increment 10 directive, item 2: "Test closure with
 * GATE_ENABLED enabled.")
 *
 * What GATE_ENABLED is (established by custody search, Dec 20,
 * 2026): the isolated tree's OWN edge closure gate switch, read
 * only in webapp/proxy.ts — unset defaults to ENABLED; only
 * "0"/"false"/"off" disable it; with the gate enabled but
 * GATE_PASSWORD unset, nobody can pass (fail closed). It is NOT
 * the Increment 10r1 bundle's ingestion_gate_v5 (a different,
 * always-on record validator with no env switch, under
 * independent-verification HOLD and not installed here).
 *
 * This probe boots the production build in three postures and
 * verifies behavior at the HTTP layer:
 *  A. GATE_ENABLED=1 + GATE_PASSWORD set — no cookie: every
 *     interior route answers 401 with the gate face and NO lesson
 *     content; a wrong password mints no cookie; the right
 *     password mints the cookie and passes the edge — and the
 *     in-page Delivery Guard STILL blocks learner delivery
 *     (content-layer closure is independent of the edge switch);
 *     the exempt QOTD API answers but carries no fenced content;
 *     /api/dev/* stays fenced (404) even with a gate cookie.
 *  B. GATE_ENABLED unset + GATE_PASSWORD unset — the default is
 *     ENABLED and the door is fail-closed: 401 everywhere, and
 *     /api/gate can mint no cookie at all.
 *  C. GATE_ENABLED=0 — the development posture of every prior
 *     smoke: pages serve, /api/dev/* STILL 404s without
 *     PD_DEV_ROUTES (that fence runs before the gate switch),
 *     and the quarantined lesson still serves its fence.
 *
 * Exit 0 = every posture behaved as specified. The probe password
 * below is a local test value for this probe only; it is never
 * printed and configures nothing outside these boots.
 */
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const WEBAPP = join(dirname(fileURLToPath(import.meta.url)), "..");
const PROBE_PASSWORD = "inc10-gate-posture-probe";
const failures = [];
const check = (cond, msg) => {
  console.log(`  ${cond ? "✓" : "✗ FAIL"} ${msg}`);
  if (!cond) failures.push(msg);
};

async function boot(port, env) {
  const child = spawn("npx", ["next", "start", "-p", String(port)], {
    cwd: WEBAPP,
    env: { ...process.env, ...env },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let ready = false;
  child.stdout.on("data", (d) => { if (String(d).includes("Ready")) ready = true; });
  child.stderr.on("data", () => {});
  for (let i = 0; i < 60 && !ready; i++) await new Promise((r) => setTimeout(r, 500));
  if (!ready) throw new Error(`server on ${port} did not boot`);
  return child;
}
async function get(port, path, cookie) {
  const res = await fetch(`http://127.0.0.1:${port}${path}`, {
    headers: cookie ? { Cookie: cookie } : {},
    redirect: "manual",
  });
  return { status: res.status, body: await res.text(), headers: res.headers };
}
async function postGate(port, password) {
  const form = new FormData();
  form.set("password", password);
  form.set("next", "/academies");
  const res = await fetch(`http://127.0.0.1:${port}/api/gate`, { method: "POST", body: form, redirect: "manual" });
  const setCookie = res.headers.get("set-cookie") ?? "";
  const m = setCookie.match(/pd_gate=([^;]+)/);
  return { status: res.status, cookie: m ? `pd_gate=${m[1]}` : null, location: res.headers.get("location") ?? "" };
}

const registry = JSON.parse(readFileSync(join(WEBAPP, "data/canonical/canonical-registry.json"), "utf8"));
const sampleTitle = registry.lessons.find((l) => l.lessonId === "EMT-M2-L01").title;
const FENCED_STEM = "What does a green highlight bar behind a material entry in the Yellow or Blue pages tell you?";

/* ---- Boot A: GATE_ENABLED=1 + password ------------------------- */
console.log("== Boot A — GATE_ENABLED=1, GATE_PASSWORD set ==");
{
  const child = await boot(3121, { GATE_ENABLED: "1", GATE_PASSWORD: PROBE_PASSWORD });
  try {
    const hub = await get(3121, "/academies");
    check(hub.status === 401, `no-cookie /academies → 401 (got ${hub.status})`);
    check(!hub.body.includes(sampleTitle), "gate face carries no lesson content (no bound-lesson titles)");
    check(!hub.body.includes(FENCED_STEM), "gate face carries no fenced item content");
    const lesson = await get(3121, "/academies/EMT-M2-L01");
    check(lesson.status === 401, `no-cookie lesson page → 401 (got ${lesson.status})`);
    const bad = await postGate(3121, "wrong-password");
    check(bad.cookie === null, "wrong password mints no pd_gate cookie");
    const good = await postGate(3121, PROBE_PASSWORD);
    check(good.cookie !== null, "correct password mints the pd_gate cookie");
    const inHub = await get(3121, "/academies/EMT-M2-L01", good.cookie ?? "");
    check(inHub.status === 200, `with cookie, lesson page passes the edge (got ${inHub.status})`);
    check(
      inHub.body.includes("Not open to learners yet") && inHub.body.includes("public site is closed") && !inHub.body.includes("BLOCKED — CLOSURE_ACTIVE"),
      "inside the edge, learner delivery still blocked under closure, stated in plain words (Inc36 F5) — content layer independent of the switch",
    );
    const qotd = await get(3121, "/api/qotd/today");
    check(qotd.status === 200 && !qotd.body.includes(FENCED_STEM), `exempt QOTD API answers (${qotd.status}) with no fenced content`);
    const dev = await get(3121, "/api/dev/register", good.cookie ?? "");
    check(dev.status === 404, `/api/dev/* stays fenced behind its own switch even with a gate cookie (got ${dev.status})`);
  } finally { child.kill("SIGTERM"); }
}

/* ---- Boot B: unset / unset — default enabled, fail closed ------ */
console.log("== Boot B — GATE_ENABLED unset, GATE_PASSWORD unset (defaults) ==");
{
  const env = { ...process.env };
  delete env.GATE_ENABLED; delete env.GATE_PASSWORD;
  const child = spawn("npx", ["next", "start", "-p", "3122"], { cwd: WEBAPP, env, stdio: ["ignore", "pipe", "pipe"] });
  let ready = false;
  child.stdout.on("data", (d) => { if (String(d).includes("Ready")) ready = true; });
  child.stderr.on("data", () => {});
  for (let i = 0; i < 60 && !ready; i++) await new Promise((r) => setTimeout(r, 500));
  try {
    check(ready, "server booted");
    const hub = await get(3122, "/academies");
    check(hub.status === 401, `default posture: /academies → 401 (gate defaults ENABLED; got ${hub.status})`);
    const attempt = await postGate(3122, "anything");
    check(attempt.cookie === null, "with GATE_PASSWORD unset, /api/gate can mint no cookie (fail closed)");
  } finally { child.kill("SIGTERM"); }
}

/* ---- Boot C: GATE_ENABLED=0 — dev posture, fences independent -- */
console.log("== Boot C — GATE_ENABLED=0 (development posture) ==");
{
  const child = await boot(3123, { GATE_ENABLED: "0" });
  try {
    const hub = await get(3123, "/academies");
    check(hub.status === 200, `gate off: /academies serves (${hub.status})`);
    const dev = await get(3123, "/api/dev/register");
    check(dev.status === 404, `/api/dev/* still 404 without PD_DEV_ROUTES — the dev fence does not ride the gate switch (got ${dev.status})`);
    const fenced = await get(3123, "/academies/HM_AWARENESS-M2-L02");
    check(
      fenced.status === 200 && fenced.body.includes("quarantined") && !fenced.body.includes(FENCED_STEM),
      "gate off: the quarantined lesson still serves its fence, never the fenced items",
    );
  } finally { child.kill("SIGTERM"); }
}

console.log(`\n== Gate posture probe: ${failures.length === 0 ? "ALL POSTURES AS SPECIFIED" : `${failures.length} FAILURE(S)`} ==`);
process.exit(failures.length === 0 ? 0 : 1);
