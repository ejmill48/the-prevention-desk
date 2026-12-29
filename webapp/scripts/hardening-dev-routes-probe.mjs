#!/usr/bin/env node
/**
 * F-2 probe battery (Error Hunt hardening cures, Oct 22, 2026) — the
 * dev-routes fence, exercised on a PRODUCTION build (`next start`)
 * across six configurations:
 *
 *   A  fence CLOSED (no PD_DEV_ROUTES, no Supabase env) — the hunter's
 *      exact repro configuration: register / owner-grant /
 *      entitlements must all answer 404, nothing may be created or
 *      granted, and the attempts must be logged.
 *   B  fence OPEN, grant secret UNSET — register works; owner-grant
 *      refuses 404 even WITH a presented key (unconfigured passes
 *      nothing), and the refusals land as durable ops records.
 *   C  fence OPEN + secret set — no key 404, wrong key 404, right key
 *      grants the full catalog (count derived live from
 *      lib/products.ts) and the entitlements seam serves the rows
 *      back; missing/mismatch refusals are on record.
 *   D  Supabase-mode env + fence CLOSED — 404 (the fence precedes the
 *      legacy 409; the env var is no longer the wall).
 *   E  Supabase-mode env + fence OPEN + right key — 409 (the legacy
 *      layer still stands behind the fence).
 *   F  site GATE ON + fence closed — the gate face is byte-identical
 *      to the staged fingerprint of record, and /api/dev/* answers
 *      404 (fence before gate).
 *
 * Each config boots on its own pid-derived port with an isolated
 * PD_DEVDB_DIR under /tmp; teardown kills the process group and
 * asserts the port went silent. Prereq: `npm run build` has run.
 * Usage: node scripts/hardening-dev-routes-probe.mjs — exit 1 on any
 * failure.
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "../node_modules/typescript/lib/typescript.js";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SECRET = "probe-grant-key";
// Gate fingerprint of record. Chain of authorized moves, each
// verified first-hand against production after its deploy:
// (1) Oct 22, 2026 wave (Mental Health Briefing redesign + the 911
// and DV Hotline lines): 401 · 23,907 B · sha1 1641f719… (the prior
// value, 146afcbe…, 8,985 B, was the pre-wave face).
// (2) Micro-deploy #4, Oct 23, 2026 (dpl_AbpyL2Uypfnozio7P7oEr1kYDusp):
// the social follow block joined the gate face — 401 · 31,405 B ·
// sha1 19ab822032703d88e8e6477ab5cedc9a3b3008f5.
// (3) Micro-deploy #5, Oct 23, 2026 (dpl_EwDnqD72h9Ss1LRKZfzeS7khGifp):
// N-07's email half, ruled YES — HereToHelp@thepreventiondesk.com
// printed in the social block as one mailto line — 401 · 31,662 B ·
// sha1 bc0b7060….
// (4) dpl_8iDC2UJM5RjNbqXKhqiCk1eKPcyQ, Oct 23, 2026 (created
// 16:25:20 PDT, submitter unidentified — see the drift log entry of
// the same hour): the Facebook chip joined the social band
// (lib/socials.ts 090860b7… → 4805e74c…, the only file changed vs
// #5, proven by the coordinator's full-tree diff) — 401 · 32,265 B
// · sha1 08b9af1d….
// (5) Gate-face §2 + word-games SHIP deploy, Oct 23, 2026
// (dpl_95ULJeZdyAusZc4mpgTXauzmSyQg, fired on the coordinator's
// clearance of Eric's "Yes to all six" §2 ruling + the F-1(b) SHIP
// ruling): crew door, edition lines, the five-question taste band,
// HazMat + Crew capture options, tester-door jump, the PLUS-
// qualified word-games line, and the .micro AA cure — 401 ·
// 42,367 B · sha1 8613cf1f… (current value below; measured on
// production post-fire and matched to the rig fingerprint
// byte-for-byte).
// The assertion's purpose is unchanged: the F-2 fence must not move
// a single gate byte — it proves that against the CURRENT face of
// record. The probe runs on a production build of the production
// file set; the tree's staged A11Y .micro cure is not in that set
// until the wave carries it, and will move this constant again then.
const GATE_SHA1 = "8613cf1ff70e40f6392299008d8a351aba57dfa9";
const GATE_BYTES = 42367;
const BASE_PORT = 5700 + (process.pid % 80);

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
    "PD_DEV_ROUTES",
    "PD_DEV_GRANT_SECRET",
    "PD_DEVDB_DIR",
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
    "GATE_ENABLED",
    "GATE_PASSWORD",
  ]) {
    delete env[k];
  }
  return { ...env, ...extra };
}

async function boot(port, extraEnv) {
  const storeDir = fs.mkdtempSync(path.join(os.tmpdir(), "pd-hardening-"));
  const child = spawn("npx", ["next", "start", "-p", String(port)], {
    cwd: WEBAPP,
    env: cleanEnv({ PD_DEVDB_DIR: storeDir, ...extraEnv }),
    stdio: "pipe",
    detached: true,
  });
  let output = "";
  child.stdout.on("data", (d) => (output += String(d)));
  child.stderr.on("data", (d) => (output += String(d)));
  const base = `http://127.0.0.1:${port}`;
  let up = false;
  for (let i = 0; i < 90 && !up; i++) {
    try {
      const res = await fetch(`${base}/`);
      if (res.status < 500) up = true;
    } catch {
      /* not up yet */
    }
    if (!up) await sleep(1000);
  }
  return { child, base, storeDir, up, output: () => output };
}

async function stop(handle) {
  try {
    process.kill(-handle.child.pid, "SIGTERM");
  } catch {
    /* already gone */
  }
  await sleep(900);
  try {
    process.kill(-handle.child.pid, "SIGKILL");
  } catch {
    /* already gone */
  }
  let silent = false;
  for (let i = 0; i < 10 && !silent; i++) {
    try {
      await fetch(`${handle.base}/`, { signal: AbortSignal.timeout(500) });
    } catch {
      silent = true;
    }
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
  try {
    data = JSON.parse(text);
  } catch {
    /* non-JSON */
  }
  return { status: res.status, data, text };
}

const sessionCookie = (id, email) =>
  "pd_session=" + Buffer.from(JSON.stringify({ id, email }), "utf8").toString("base64url");

/** The runtime catalog size, derived from the REAL lib/products.ts
 *  (transpiled in-memory with the project's TypeScript; the catalog
 *  is generated per cert, so a hard-coded count goes stale — this
 *  probe originally asserted the Oct 21 census of 38 after the
 *  catalog had already grown). */
async function catalogCount() {
  const transpile = (file) =>
    ts.transpileModule(fs.readFileSync(path.join(WEBAPP, "lib", file), "utf8"), {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    }).outputText;
  const asUrl = (js) => `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`;
  const certsUrl = asUrl(transpile("certs.ts"));
  const productsJs = transpile("products.ts").replace('from "./certs"', `from "${certsUrl}"`);
  const mod = await import(asUrl(productsJs));
  return mod.PRODUCTS.length;
}
const EXPECTED_CATALOG = await catalogCount();

function readStore(storeDir, name) {
  const p = path.join(storeDir, name);
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

const EMAIL = "probe@pdtest.invalid";

/* ---------------- A — fence closed (the hunter's configuration) -------- */
console.log("== A: fence closed, no Supabase env ==");
{
  const h = await boot(BASE_PORT, { GATE_ENABLED: "0" });
  check(h.up, "A: server boots");
  const reg = await call(h.base, "POST", "/api/dev/register", {
    body: { email: EMAIL, displayName: "Probe" },
  });
  check(reg.status === 404, "A: POST /api/dev/register → 404", `got ${reg.status}`);
  const grant = await call(h.base, "POST", "/api/dev/owner-grant", {
    body: { email: EMAIL, grantedBy: "probe" },
  });
  check(grant.status === 404, "A: POST /api/dev/owner-grant (no credentials) → 404", `got ${grant.status} ${grant.text.slice(0, 80)}`);
  const ents = await call(h.base, "GET", "/api/dev/entitlements", {});
  check(ents.status === 404, "A: GET /api/dev/entitlements → 404", `got ${ents.status}`);
  const db = readStore(h.storeDir, ".devdb.json");
  const userCount = db?.users?.length ?? 0;
  check(userCount === 0, "A: no account was created in the dev store", `users=${userCount}`);
  const entCount = db ? Object.values(db.entitlements ?? {}).flat().length : 0;
  check(entCount === 0, "A: no entitlement rows exist", `rows=${entCount}`);
  check(
    h.output().includes("[dev-routes] proxy blocked"),
    "A: the attempts are logged ([dev-routes] proxy blocked)",
  );
  check(await stop(h), "A: teardown — port silent");
}

/* ---------------- B — fence open, grant secret unset ------------------ */
console.log("== B: fence open, PD_DEV_GRANT_SECRET unset ==");
{
  const h = await boot(BASE_PORT + 1, { GATE_ENABLED: "0", PD_DEV_ROUTES: "1" });
  check(h.up, "B: server boots");
  const reg = await call(h.base, "POST", "/api/dev/register", {
    body: { email: EMAIL, displayName: "Probe" },
  });
  check(reg.status === 200 && typeof reg.data.userId === "string", "B: register works when the fence is open", `got ${reg.status}`);
  const noKey = await call(h.base, "POST", "/api/dev/owner-grant", {
    body: { email: EMAIL, grantedBy: "probe" },
  });
  check(noKey.status === 404, "B: owner-grant with no key → 404 (secret unconfigured)", `got ${noKey.status}`);
  const anyKey = await call(h.base, "POST", "/api/dev/owner-grant", {
    body: { email: EMAIL, grantedBy: "probe" },
    headers: { "x-pd-dev-grant-key": "anything-at-all" },
  });
  check(anyKey.status === 404, "B: owner-grant with a presented key → still 404 (unconfigured passes nothing)", `got ${anyKey.status}`);
  const db = readStore(h.storeDir, ".devdb.json");
  const entCount = db ? Object.values(db.entitlements ?? {}).flat().length : 0;
  check(entCount === 0, "B: nothing was granted", `rows=${entCount}`);
  const obs = readStore(h.storeDir, ".devdb-observability.json");
  const ops = (obs?.opsErrors ?? []).filter((r) => r.scope === "dev-routes");
  check(
    ops.length >= 2 && ops.every((r) => String(r.detail).includes("grant key not configured")),
    "B: refusals are DURABLY recorded (opsErrors, scope dev-routes, unconfigured class)",
    `rows=${ops.length}`,
  );
  const seam = await call(h.base, "GET", "/api/dev/entitlements", {
    headers: { cookie: sessionCookie(reg.data.userId, EMAIL) },
  });
  check(seam.status === 200 && Array.isArray(seam.data.entitlements), "B: entitlements seam answers for the session (empty set)", `got ${seam.status}`);
  check(await stop(h), "B: teardown — port silent");
}

/* ---------------- C — fence open + secret ------------------------------ */
console.log("== C: fence open, grant secret set ==");
{
  const h = await boot(BASE_PORT + 2, {
    GATE_ENABLED: "0",
    PD_DEV_ROUTES: "1",
    PD_DEV_GRANT_SECRET: SECRET,
  });
  check(h.up, "C: server boots");
  const reg = await call(h.base, "POST", "/api/dev/register", {
    body: { email: EMAIL, displayName: "Probe" },
  });
  check(reg.status === 200, "C: register → 200", `got ${reg.status}`);
  const noKey = await call(h.base, "POST", "/api/dev/owner-grant", {
    body: { email: EMAIL, grantedBy: "probe" },
  });
  check(noKey.status === 404, "C: owner-grant, NO key → 404", `got ${noKey.status}`);
  const wrongKey = await call(h.base, "POST", "/api/dev/owner-grant", {
    body: { email: EMAIL, grantedBy: "probe" },
    headers: { "x-pd-dev-grant-key": "not-the-key" },
  });
  check(wrongKey.status === 404, "C: owner-grant, WRONG key → 404", `got ${wrongKey.status}`);
  const mid = readStore(h.storeDir, ".devdb.json");
  const midCount = mid ? Object.values(mid.entitlements ?? {}).flat().length : 0;
  check(midCount === 0, "C: the refused attempts granted nothing", `rows=${midCount}`);
  const grant = await call(h.base, "POST", "/api/dev/owner-grant", {
    body: { email: EMAIL, grantedBy: "probe" },
    headers: { "x-pd-dev-grant-key": SECRET },
  });
  check(
    grant.status === 200 && grant.data.ok === true && (grant.data.grantedNow ?? []).length === EXPECTED_CATALOG,
    `C: owner-grant with the RIGHT key grants the full catalog (${EXPECTED_CATALOG}, derived from lib/products.ts)`,
    `got ${grant.status} grantedNow=${(grant.data.grantedNow ?? []).length}`,
  );
  const seam = await call(h.base, "GET", "/api/dev/entitlements", {
    headers: { cookie: sessionCookie(reg.data.userId, EMAIL) },
  });
  check(
    seam.status === 200 && (seam.data.entitlements ?? []).length === EXPECTED_CATALOG,
    `C: the seam serves the ${EXPECTED_CATALOG} granted rows back to the session`,
    `got ${seam.status} rows=${(seam.data.entitlements ?? []).length}`,
  );
  const obs = readStore(h.storeDir, ".devdb-observability.json");
  const details = (obs?.opsErrors ?? []).filter((r) => r.scope === "dev-routes").map((r) => String(r.detail));
  check(details.some((d) => d.includes("grant key missing")), "C: the no-key refusal is on record (missing class)");
  check(details.some((d) => d.includes("grant key mismatch")), "C: the wrong-key refusal is on record (mismatch class)");
  const obsText = fs.readFileSync(path.join(h.storeDir, ".devdb-observability.json"), "utf8");
  check(!obsText.includes(SECRET) && !obsText.includes(EMAIL), "C: no key material and no target email in the ops record");
  check(await stop(h), "C: teardown — port silent");
}

/* ---------------- D — Supabase-mode env + fence closed ------------------ */
console.log("== D: Supabase env present, fence closed ==");
{
  const h = await boot(BASE_PORT + 3, {
    GATE_ENABLED: "0",
    NEXT_PUBLIC_SUPABASE_URL: "https://unreachable.invalid",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "probe-anon",
    SUPABASE_SERVICE_ROLE_KEY: "probe-service",
  });
  check(h.up, "D: server boots");
  const reg = await call(h.base, "POST", "/api/dev/register", {
    body: { email: EMAIL, displayName: "Probe" },
  });
  check(reg.status === 404, "D: register → 404 (fence, not the env var, is the wall)", `got ${reg.status}`);
  const grant = await call(h.base, "POST", "/api/dev/owner-grant", {
    body: { email: EMAIL, grantedBy: "probe" },
    headers: { "x-pd-dev-grant-key": SECRET },
  });
  check(grant.status === 404, "D: owner-grant (even with a key) → 404 — fence precedes mode", `got ${grant.status}`);
  check(await stop(h), "D: teardown — port silent");
}

/* ---------------- E — Supabase-mode env + fence open + key ---------------- */
console.log("== E: Supabase env present, fence open, right key ==");
{
  const h = await boot(BASE_PORT + 4, {
    GATE_ENABLED: "0",
    PD_DEV_ROUTES: "1",
    PD_DEV_GRANT_SECRET: SECRET,
    NEXT_PUBLIC_SUPABASE_URL: "https://unreachable.invalid",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "probe-anon",
    SUPABASE_SERVICE_ROLE_KEY: "probe-service",
  });
  check(h.up, "E: server boots");
  const grant = await call(h.base, "POST", "/api/dev/owner-grant", {
    body: { email: EMAIL, grantedBy: "probe" },
    headers: { "x-pd-dev-grant-key": SECRET },
  });
  check(grant.status === 409, "E: owner-grant → 409 (the legacy Supabase-mode layer stands behind the fence)", `got ${grant.status}`);
  check(await stop(h), "E: teardown — port silent");
}

/* ---------------- F — gate ON, fence closed ------------------------------ */
console.log("== F: site gate ON, fence closed ==");
{
  const h = await boot(BASE_PORT + 5, { GATE_PASSWORD: "probe-gate-pass" });
  check(h.up, "F: server boots");
  const home = await fetch(`${h.base}/`);
  const bodyBytes = Buffer.from(await home.arrayBuffer());
  const sha1 = createHash("sha1").update(bodyBytes).digest("hex");
  check(
    home.status === 401 && bodyBytes.length === GATE_BYTES && sha1 === GATE_SHA1,
    `F: gate face byte-identical to the fingerprint of record (401 · ${GATE_BYTES} B · sha1 ${GATE_SHA1.slice(0, 8)}…)`,
    `got ${home.status} · ${bodyBytes.length} B · ${sha1}`,
  );
  const grant = await call(h.base, "POST", "/api/dev/owner-grant", {
    body: { email: EMAIL, grantedBy: "probe" },
  });
  check(grant.status === 404, "F: gated + fence closed: owner-grant → 404 (fence before gate)", `got ${grant.status}`);
  check(await stop(h), "F: teardown — port silent");
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) {
  console.log(`FAILURES: ${failures.join(" · ")}`);
  process.exit(1);
}
