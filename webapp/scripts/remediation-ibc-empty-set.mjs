#!/usr/bin/env node
/**
 * Remediation F-3 exercise (Error Hunt Lane 2 F-3 cure, Oct 22, 2026) —
 * the IBC grade route's empty-set honesty, exercised PER QUIZ over
 * HTTP on a production build (`next start`, the hardening probe's
 * boot discipline: isolated PD_DEVDB_DIR, pid-derived port, process-
 * group teardown with a port-silence assertion).
 *
 * The cure: a run whose assembled question set is EMPTY answers
 * 409 { code: "no_questions" } instead of grading as a silent
 * 200 { total: 0, correct: 0, pct: 0 }. This exercise drives EVERY
 * section quiz of both certs (fi1/fi2 × s1–s11) plus both module
 * tests with an entitled (owner-granted) session and asserts:
 *   - the five sections that assemble zero questions today
 *     (fi1 s1–s3, fi2 s1–s2 — the content state of record; whether
 *     they SHOULD have questions is Eric's accuracy call, not this
 *     exercise's) answer exactly 409 + code + the honest error line;
 *   - every other quiz and both module tests answer 200 with
 *     total > 0 (the 409 is the empty set's signature, not a
 *     blanket refusal);
 *   - the 409 SET is exactly those five — no more, no fewer.
 * Controls: an ungranted user gets 403 with NO review/key material in
 * the body; a bad cert and an unknown section get 400.
 *
 * Prereq: `npm run build` has run. Usage:
 *   node scripts/remediation-ibc-empty-set.mjs (exit 1 on failure)
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SECRET = "ibc-exercise-grant-key";
const PORT = 5900 + (process.pid % 80);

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
  const storeDir = fs.mkdtempSync(path.join(os.tmpdir(), "pd-ibc-exercise-"));
  const child = spawn("npx", ["next", "start", "-p", String(PORT)], {
    cwd: WEBAPP,
    env: cleanEnv({ PD_DEVDB_DIR: storeDir, PD_DEV_ROUTES: "1", PD_DEV_GRANT_SECRET: SECRET, GATE_ENABLED: "0" }),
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
  return { child, base, storeDir, up, output: () => output };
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

async function call(base, method, p, { body, headers } = {}) {
  const res = await fetch(`${base}${p}`, {
    method,
    headers: {
      ...(body !== undefined ? { "content-type": "application/json" } : {}),
      ...(headers ?? {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = {};
  try { data = JSON.parse(text); } catch { /* non-JSON */ }
  return { status: res.status, data, text };
}

const sessionCookie = (id, email) =>
  "pd_session=" + Buffer.from(JSON.stringify({ id, email }), "utf8").toString("base64url");

/** Dev-mode access (lib/entitlements.server.ts): identity rides
 *  pd_session, entitlements ride pd_ent — BOTH cookies, mirroring
 *  what the dev auth actions set after login / simulated purchase. */
const entitledCookie = (id, email, entitlements) =>
  `${sessionCookie(id, email)}; pd_ent=` +
  Buffer.from(JSON.stringify(entitlements), "utf8").toString("base64url");

const SECTIONS = Array.from({ length: 11 }, (_, i) => `s${i + 1}`);
const KNOWN_EMPTY = new Set(["fi1:s1", "fi1:s2", "fi1:s3", "fi2:s1", "fi2:s2"]);

const h = await boot();
try {
  check(h.up, "server boots on the production build");
  if (!h.up) throw new Error(`server never came up:\n${h.output().slice(-800)}`);

  const EMAIL = "ibc-exercise@pdtest.invalid";
  const reg = await call(h.base, "POST", "/api/dev/register", { body: { email: EMAIL, displayName: "IBC Exercise" } });
  check(reg.status === 200 && !!reg.data.userId, "dev register → 200 with a userId", `got ${reg.status}`);
  const grant = await call(h.base, "POST", "/api/dev/owner-grant", {
    body: { email: EMAIL, grantedBy: "ibc-exercise" },
    headers: { "x-pd-dev-grant-key": SECRET },
  });
  check(grant.status === 200 && grant.data.ok === true, "owner grant with the key → 200", `got ${grant.status}`);
  const seam = await call(h.base, "GET", "/api/dev/entitlements", {
    headers: { cookie: sessionCookie(reg.data.userId, EMAIL) },
  });
  check(seam.status === 200 && (seam.data.entitlements ?? []).length > 0,
    "the seam serves the granted rows back to the session",
    `got ${seam.status} rows=${(seam.data.entitlements ?? []).length}`);
  const cookie = entitledCookie(reg.data.userId, EMAIL, seam.data.entitlements ?? []);
  const grade = (body, headers) => call(h.base, "POST", "/api/ibc/grade", { body, headers });

  console.log("\n== per-quiz empty-set honesty (entitled session, answers: [])");
  const got409 = new Set();
  for (const cert of ["fi1", "fi2"]) {
    for (const sectionId of SECTIONS) {
      const r = await grade({ cert, kind: "quiz", sectionId, answers: [] }, { cookie });
      const key = `${cert}:${sectionId}`;
      if (r.status === 409) {
        got409.add(key);
        check(r.data.code === "no_questions" && typeof r.data.error === "string" && r.data.error.includes("no questions yet"),
          `${key} → 409 no_questions with the honest error line`, JSON.stringify(r.data).slice(0, 160));
        check(!("review" in r.data) && !("total" in r.data),
          `${key} → 409 carries no graded-run shape (no review, no total)`);
      } else {
        check(r.status === 200 && r.data.total > 0,
          `${key} → 200 with total > 0 (a real set grades)`, `got ${r.status} total=${r.data.total}`);
      }
    }
    const t = await grade({ cert, kind: "test", answers: [] }, { cookie });
    check(t.status === 200 && t.data.total > 0,
      `${cert} module test → 200 with total > 0`, `got ${t.status} total=${t.data.total}`);
  }
  check(
    got409.size === KNOWN_EMPTY.size && [...KNOWN_EMPTY].every((k) => got409.has(k)),
    `the 409 set is EXACTLY the five known-empty sections (${[...KNOWN_EMPTY].join(" · ")})`,
    `got: ${[...got409].join(" · ") || "(none)"}`,
  );

  console.log("\n== controls");
  const EMAIL2 = "ibc-exercise-free@pdtest.invalid";
  const reg2 = await call(h.base, "POST", "/api/dev/register", { body: { email: EMAIL2, displayName: "IBC Free" } });
  const free = await grade(
    { cert: "fi1", kind: "quiz", sectionId: "s4", answers: [] },
    { cookie: sessionCookie(reg2.data.userId, EMAIL2) },
  );
  check(free.status === 403 && !("review" in free.data) && !("total" in free.data),
    "ungranted user → 403 with no key material in the body", `got ${free.status}`);
  const badCert = await grade({ cert: "emt", kind: "quiz", sectionId: "s4", answers: [] }, { cookie });
  check(badCert.status === 400, "non-IBC cert → 400", `got ${badCert.status}`);
  const badSection = await grade({ cert: "fi1", kind: "quiz", sectionId: "s99", answers: [] }, { cookie });
  check(badSection.status === 400, "unknown section → 400", `got ${badSection.status}`);
} finally {
  const silent = await stop(h);
  check(silent, "teardown: the booted port went silent");
  fs.rmSync(h.storeDir, { recursive: true, force: true });
}

console.log(`\n== RESULT: ${passed} passed, ${failed} failed`);
if (failures.length) {
  console.log("Failures:");
  for (const f of failures) console.log(`  - ${f}`);
}
process.exit(failed ? 1 : 0);
