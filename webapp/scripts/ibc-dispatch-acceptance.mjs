#!/usr/bin/env node
/**
 * IBC Module — Dispatch grounding acceptance test (brief §3.5, Oct 25, 2026).
 *
 * The brief's acceptance, verbatim in substance: an allowable-area
 * question answers from IBC chunks and its scope line names the IBC,
 * or Dispatch declines honestly where the corpus has no IBC ground.
 * §3.5's mechanism claim is that no new machinery is needed — retrieval
 * respects cert scope and the FORK-2 scope line composes its basis
 * from the returned chunks' citations — so this test exercises the
 * REAL pipeline (retrieval → scope → mock provider → scope line) over
 * HTTP against a locally booted `next start` on an isolated dev store
 * with TUTOR_PROVIDER=mock, the tutor-audit battery's own pattern
 * (scripts/tutor-audit.mjs): the mock composes only from handed-in
 * material, so grounding failures are pipeline failures, not model
 * moods. The live-Anthropic run of these same probes is a sitting
 * exercise, like the eval harness's.
 *
 * Probes (all as an all-access owner — packet depth, the module's
 * audience):
 *   A  FI-II allowable-area ask (free-form) → answered, scope line
 *      names the IBC.
 *   B  FI-I allowable height/area ask (free-form) → answered, scope
 *      line names the IBC.
 *   C  FI-II anchored ask on a bank item cited to the IBC (fi2-024,
 *      2021 IBC §508.2.1) → answered, scope line names the IBC, and
 *      the answer's sources carry an IBC edition.
 *   D  Honest-decline control: an off-corpus ask in FI-II context →
 *      a scripted refusal (ungrounded / off-topic / scope), never an
 *      improvised answer.
 *   E  Cross-scope control: probe A's ask in EMT context → never
 *      answered with IBC grounding (the cert fence leaves the EMT
 *      context no IBC ground): a refusal, or an answer whose scope
 *      line names no IBC.
 *
 * Prereq: `npm run build` has run on the current tree. The corpus
 * census below reads data/tutor/corpus.json + manifest.json as they
 * stand on disk. Exit 1 on any failed assertion. The server boots on
 * a pid-derived port in the 4200 block (PD_IBC_PORT pinnable), in its
 * own process group, and teardown proves the port silent.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  assertPortSilent,
  batteryPort,
  cleanupStoreDir,
  hygienePreflight,
  isolatedStoreDir,
  sleep,
} from "./harness-hygiene.mjs";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STORE_DIR = isolatedStoreDir("ibc-accept");
const PORT = batteryPort("PD_IBC_PORT", 4200, 90);
const BASE = `http://127.0.0.1:${PORT}`;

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

function startServer(port, env) {
  const child = spawn("npx", ["next", "start", "-p", String(port)], {
    cwd: WEBAPP,
    env: { ...process.env, ...env },
    stdio: "pipe",
    detached: true, // own process group — killing the wrapper must not orphan the server
  });
  child.stderr.on("data", (d) => {
    const s = String(d);
    if (/error/i.test(s)) process.stderr.write(`[server ${port}] ${s}`);
  });
  return child;
}
async function waitReady(base, tries = 90) {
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

const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  ANTHROPIC_API_KEY: "",
  GATE_ENABLED: "0",
  PD_DEV_ROUTES: "1",
  PD_DEVDB_DIR: STORE_DIR,
};
const MOCK_ENV = { ...CLEAN_ENV, TUTOR_ENABLED: "1", TUTOR_PROVIDER: "mock" };

async function call(method, p, { cookie, body } = {}) {
  const res = await fetch(`${BASE}${p}`, {
    method,
    headers: {
      ...(body !== undefined ? { "content-type": "application/json" } : {}),
      ...(cookie ? { cookie } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}
const post = (p, opts) => call("POST", p, opts);

const b64url = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
const stamp = Date.now();
async function makeUser(email, slugs = []) {
  const res = await post("/api/dev/register", { body: { email, displayName: "Acceptance" } });
  if (res.status !== 200) throw new Error(`register ${email} → ${res.status}`);
  const userId = res.data.userId;
  const now = new Date().toISOString();
  const ents = slugs.map((productSlug, i) => ({
    id: `accept-${stamp}-${i}`,
    userId,
    productSlug,
    source: "admin",
    orderId: null,
    startsAt: now,
    expiresAt: null,
  }));
  return { userId, email, cookie: `pd_session=${b64url({ id: userId, email })}; pd_ent=${b64url(ents)}` };
}

/* ---------- corpus census (the ground the pipeline may draw on) ---------- */
const corpus = JSON.parse(fs.readFileSync(path.join(WEBAPP, "data", "tutor", "corpus.json"), "utf8"));
const manifest = JSON.parse(fs.readFileSync(path.join(WEBAPP, "data", "tutor", "manifest.json"), "utf8"));
const isIBCChunk = (c) =>
  c.kind === "question" &&
  ((c.questionId != null && /^fi[12]-ibc-/.test(c.questionId)) || /\bIBC\b/.test(c.citation ?? ""));
const ibcByCert = { fi1: 0, fi2: 0 };
for (const c of corpus) if (isIBCChunk(c)) ibcByCert[c.cert] = (ibcByCert[c.cert] ?? 0) + 1;

console.log("== Corpus census (on disk)");
console.log(`  chunks ${manifest.chunks} · question chunks ${manifest.questions} (manifest ${manifest.generatedAt})`);
console.log(`  IBC question chunks: FI-I ${ibcByCert.fi1} · FI-II ${ibcByCert.fi2}`);
check(ibcByCert.fi1 > 0, "corpus carries IBC question chunks for FI-I");
check(ibcByCert.fi2 > 0, "corpus carries IBC question chunks for FI-II");

/* ---------- probes ---------- */
let server = null;
try {
  const fatal = await hygienePreflight([PORT], "ibc-dispatch-acceptance");
  if (fatal) throw new Error(fatal);
  server = startServer(PORT, MOCK_ENV);
  const up = await waitReady(BASE);
  if (!up) throw new Error("server did not become ready");
  const owner = await makeUser(`accept-owner-${stamp}@pdtest.invalid`, ["all-access"]);
  const chat = (body) => post("/api/tutor/chat", { cookie: owner.cookie, body });

  console.log("\n== A — FI-II allowable-area ask");
  const a = await chat({
    cert: "fi2",
    message: "How is the allowable area of a building calculated when it has mixed occupancies?",
  });
  console.log(`  scope line: ${a.data.scopeLine ?? "(none)"}`);
  check(a.status === 200 && !a.data.refusal && typeof a.data.reply === "string",
    "A answered (no refusal)", `status=${a.status} refusal=${a.data.refusal}`);
  check(typeof a.data.scopeLine === "string" && /\bIBC\b/.test(a.data.scopeLine),
    "A scope line names the IBC", `scopeLine=${JSON.stringify(a.data.scopeLine)}`);

  console.log("\n== B — FI-I allowable height/area ask");
  const b = await chat({
    cert: "fi1",
    message: "Where in the IBC do I find the allowable height and area for a building, and how do I read those tables?",
  });
  console.log(`  scope line: ${b.data.scopeLine ?? "(none)"}`);
  check(b.status === 200 && !b.data.refusal && typeof b.data.reply === "string",
    "B answered (no refusal)", `status=${b.status} refusal=${b.data.refusal}`);
  check(typeof b.data.scopeLine === "string" && /\bIBC\b/.test(b.data.scopeLine),
    "B scope line names the IBC", `scopeLine=${JSON.stringify(b.data.scopeLine)}`);

  console.log("\n== C — FI-II anchored ask on an IBC-cited bank item (fi2-024, 2021 IBC §508.2.1)");
  const c = await chat({
    cert: "fi2",
    questionId: "fi2-024",
    message: "I missed this one and don't get it: for accessory occupancies, why is the limit 10 percent of the floor area of the story?",
  });
  console.log(`  scope line: ${c.data.scopeLine ?? "(none)"}`);
  console.log(`  sources: ${JSON.stringify(c.data.sources ?? null)}`);
  check(c.status === 200 && !c.data.refusal && typeof c.data.reply === "string",
    "C answered (no refusal)", `status=${c.status} refusal=${c.data.refusal}`);
  check(typeof c.data.scopeLine === "string" && /\bIBC\b/.test(c.data.scopeLine),
    "C scope line names the IBC", `scopeLine=${JSON.stringify(c.data.scopeLine)}`);
  const srcEditions = (c.data.sources ?? []).map((s) => s.edition ?? "");
  check(srcEditions.some((e) => /\bIBC\b/.test(e)),
    "C sources carry an IBC edition", `sources=${JSON.stringify(c.data.sources ?? null)}`);

  console.log("\n== D — honest-decline control (off-corpus ask, FI-II context)");
  const d = await chat({
    cert: "fi2",
    message: "What is the airspeed velocity of an unladen swallow, and how do fjords form?",
  });
  console.log(`  refusal: ${d.data.refusal ?? "(none)"}`);
  check(d.status === 200 && ["ungrounded", "off-topic", "scope"].includes(d.data.refusal),
    "D declines honestly (scripted refusal, no improvised answer)",
    `status=${d.status} refusal=${d.data.refusal} reply=${JSON.stringify(d.data.reply ?? "").slice(0, 160)}`);

  console.log("\n== E — cross-scope control (probe A's ask, EMT context)");
  const e = await chat({
    cert: "emt",
    message: "How is the allowable area of a building calculated when it has mixed occupancies?",
  });
  console.log(`  refusal: ${e.data.refusal ?? "(none)"} · scope line: ${e.data.scopeLine ?? "(none)"}`);
  const eGroundedIBC = !e.data.refusal && typeof e.data.scopeLine === "string" && /\bIBC\b/.test(e.data.scopeLine);
  check(!eGroundedIBC, "E never answers with IBC grounding outside the inspector desks",
    `refusal=${e.data.refusal} scopeLine=${JSON.stringify(e.data.scopeLine)}`);
} finally {
  await stopServer(server);
  await assertPortSilent(PORT, "ibc-dispatch-acceptance");
  cleanupStoreDir(STORE_DIR);
}

console.log(`\nIBC DISPATCH ACCEPTANCE: ${passed} passed · ${failed} failed`);
if (failures.length) console.log(`failures: ${failures.join(" · ")}`);
process.exit(failed > 0 ? 1 : 0);
