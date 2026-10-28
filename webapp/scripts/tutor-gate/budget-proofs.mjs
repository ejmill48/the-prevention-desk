#!/usr/bin/env node
/**
 * Tutor Gate pre-activation batch — store + budget proofs (F-3 / F-2).
 *
 *   node scripts/tutor-gate/budget-proofs.mjs [--corrupt <dir>]
 *
 * Invoked by proofs.mjs as a child (its PASS lines stream into the
 * suite output; exit 1 on any failure), runnable standalone too.
 *
 * Isolation: gateEnv() is deliberately NOT called — it would claim
 * the gate's shared devdb dir. Env is set by hand below BEFORE
 * tutor() loads any compiled module (the dev store's file path is
 * read at store-module load). Stores exercised:
 *  - the REAL DevTutorStore over a seeded file in a fresh temp dir
 *    (phases advance by rewriting the seed file + the store's own
 *    revalidation export — never by the wall clock);
 *  - the REAL SupabaseTutorStore through the real supabase-js client
 *    against a loopback fake PostgREST (this process's http server),
 *    paging over 2,500 seeded rows;
 *  - a corrupt-devdb child (--corrupt) for the loud-failure proof.
 * No live traffic; no production store; no provider.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";

let passed = 0;
let failed = 0;
function check(name, cond, detail = "") {
  if (cond) { passed++; console.log(`  PASS ${name}`); }
  else { failed++; console.log(`  FAIL ${name} ${detail}`); }
}

const EVAL_OWNER = "eval-tutor-gate-owner";
const EVAL_PARTIAL = "eval-tutor-gate-partial";
const EVAL_FREE = "eval-tutor-gate-free";
const NOW = new Date("2026-10-15T12:00:00.000Z"); // fixed PT-month anchor

function baseEnv(devdbDir) {
  process.env.TUTOR_ENABLED = "1";
  process.env.PD_DEVDB_DIR = devdbDir;
  process.env.NEXT_PUBLIC_SUPABASE_URL = "";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "";
  delete process.env.TUTOR_PROVIDER;
  delete process.env.TUTOR_EVAL_USER_IDS; // config defaults = the dev eval ids
  delete process.env.TUTOR_MONTHLY_BUDGET_USD; // default $50 cap
}

// ------------------------------------------------------------ --corrupt mode
if (process.argv[2] === "--corrupt") {
  const dir = process.argv[3];
  baseEnv(dir);
  // Valid JSON, wrong shape: "messages" present with the wrong type —
  // the S-5 corruption class. The scoped read must throw
  // TutorMeterError, never sum an emptied substitute store.
  writeFileSync(join(dir, ".devdb-tutor.json"), JSON.stringify({ messages: "not-an-array" }));
  const { tutor } = await import("./gate-lib.mjs");
  const T = await tutor();
  const store = T.store.getTutorStore();
  let threw = null;
  try {
    await store.sumCostBetweenForUsers("2026-10-01T00:00:00.000Z", "2026-11-01T00:00:00.000Z", [EVAL_OWNER]);
  } catch (e) { threw = e; }
  check("corrupt dev DB → scoped read throws TutorMeterError (never a silent 0)",
    threw instanceof T.store.TutorMeterError, threw ? String(threw) : "no throw");
  console.log(`budget-proofs (corrupt): ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

// ------------------------------------------------------------ dev store
const devDir = mkdtempSync(join(tmpdir(), "gate-budget-devdb-"));
baseEnv(devDir);

const { tutor } = await import("./gate-lib.mjs");
const T = await tutor();
const { fromIso, toIso } = T.usage.ptMonthRange(NOW);
check("PT month window covers the seed date", fromIso <= "2026-10-10T00:00:00.000Z" && "2026-10-10T00:00:00.000Z" < toIso, `${fromIso}..${toIso}`);

let seq = 0;
const msg = (userId, costMicrocents, createdAt) => ({
  id: `bp-msg-${++seq}`,
  conversationId: null,
  userId,
  role: "assistant",
  kind: "chat",
  content: "seed",
  model: "mock",
  inputTokens: 1,
  outputTokens: 1,
  costMicrocents,
  refusalReason: null,
  createdAt,
});
const IN = "2026-10-10T00:00:00.000Z";
let seedRows = [
  msg("student-a", 4_900_000_000, IN), // just under the $50 cap (5_000_000_000)
  msg(EVAL_OWNER, 2_000_000_000, IN), // above the gate's own $15 line, on its own
  ...Array.from({ length: 1500 }, () => msg("bulk-user", 100, IN)),
  ...Array.from({ length: 500 }, () => msg("other-user", 100, IN)),
];
async function applySeed() {
  writeFileSync(
    join(devDir, ".devdb-tutor.json"),
    JSON.stringify({ explanations: {}, conversations: [], messages: seedRows, usage: {} }),
  );
  await T.store.refreshDevTutorDbIfFileChanged();
}
await applySeed();
const dev = T.store.getTutorStore();
check("dev store resolves (Supabase env empty)", Boolean(dev));

// F-3 scoped-read exactness (dev implementation)
check("F-3 dev: scoped read = the target user's exact sum",
  (await dev.sumCostBetweenForUsers(fromIso, toIso, ["student-a"])) === 4_900_000_000);
check("F-3 dev: scoped read over the eval ids = eval spend only",
  (await dev.sumCostBetweenForUsers(fromIso, toIso, T.config.evalUserIds())) === 2_000_000_000);
check("F-3 dev: scoped read exact at scale (1,500 rows)",
  (await dev.sumCostBetweenForUsers(fromIso, toIso, ["bulk-user"])) === 150_000);
check("F-3 dev: scoped read over several users sums exactly those users",
  (await dev.sumCostBetweenForUsers(fromIso, toIso, ["bulk-user", "other-user"])) === 200_000);
check("F-3 dev: empty user list = 0 without a query",
  (await dev.sumCostBetweenForUsers(fromIso, toIso, [])) === 0);
check("F-3 dev: scoped read outside the window = 0",
  (await dev.sumCostBetweenForUsers("2020-01-01T00:00:00.000Z", "2020-01-02T00:00:00.000Z", ["student-a"])) === 0);
check("F-3 dev: global sum unchanged by the new read",
  (await dev.sumCostBetween(fromIso, toIso)) === 4_900_000_000 + 2_000_000_000 + 200_000);

// F-2 budget directions (real budgetExceeded over the real dev store)
check("F-2: student under cap + eval above cap globally → NOT exceeded (eval excluded)",
  (await T.usage.budgetExceeded(dev, NOW)) === false);
seedRows = [...seedRows, msg(EVAL_OWNER, 7_000_000_000, IN)]; // eval now $90 of the month
await applySeed();
check("F-2: eval spend at any magnitude still cannot trip the student guard",
  (await T.usage.budgetExceeded(dev, NOW)) === false);
seedRows = [...seedRows, msg("student-a", 200_000_000, IN)]; // student now 5_100_000_000 ≥ cap
await applySeed();
check("F-2: non-eval spend at the cap → exceeded (student protection intact)",
  (await T.usage.budgetExceeded(dev, NOW)) === true);

// Runner reconciliation shape: a run window with interleaved student
// traffic returns eval-only cost (the gate's $15 line, from data).
const W0 = "2026-10-20T00:00:00.000Z";
const W1 = "2026-10-21T00:00:00.000Z";
seedRows = [...seedRows, msg(EVAL_OWNER, 777, "2026-10-20T06:00:00.000Z"), msg("student-a", 555, "2026-10-20T07:00:00.000Z")];
await applySeed();
check("F-3: run-window read over eval ids returns eval-only cost amid student traffic",
  (await dev.sumCostBetweenForUsers(W0, W1, T.config.evalUserIds())) === 777);

// Meter failure through the NEW read fails closed (stub store).
let scopedThrew = null;
try {
  await T.usage.budgetExceeded({
    sumCostBetween: async () => 0,
    sumCostBetweenForUsers: async () => { throw new T.store.TutorMeterError("injected scoped-read failure"); },
  }, NOW);
} catch (e) { scopedThrew = e; }
check("F-2: a failing scoped read propagates TutorMeterError out of budgetExceeded (fails closed)",
  scopedThrew instanceof T.store.TutorMeterError, scopedThrew ? String(scopedThrew) : "no throw");

// Corrupt dev DB (grandchild, cold cache).
const corruptDir = mkdtempSync(join(tmpdir(), "gate-budget-corrupt-"));
try {
  const out = execFileSync("node", [new URL("./budget-proofs.mjs", import.meta.url).pathname, "--corrupt", corruptDir], { stdio: "pipe", encoding: "utf8", timeout: 300_000 });
  process.stdout.write(out);
  check("F-3: corrupt-store child proof green", true);
} catch (e) {
  process.stdout.write(e.stdout ?? "");
  check("F-3: corrupt-store child proof green", false, String(e.message));
}

// ------------------------------------------------------------ Supabase store (fake PostgREST)
const sbRows = [];
for (let i = 0; i < 2000; i++) sbRows.push({ user_id: EVAL_OWNER, cost_microcents: 300, created_at: IN });
for (let i = 0; i < 500; i++) sbRows.push({ user_id: "student-x", cost_microcents: 700, created_at: IN });
let sbRequests = 0;
let sbFailAtOffset = -1;
const fake = createServer((req, res) => {
  sbRequests++;
  const url = new URL(req.url, "http://127.0.0.1");
  if (!url.pathname.endsWith("/tutor_messages")) {
    res.writeHead(404, { "content-type": "application/json" });
    res.end(JSON.stringify({ message: "not found" }));
    return;
  }
  const gte = url.searchParams.getAll("created_at").find((v) => v.startsWith("gte."))?.slice(4);
  const lt = url.searchParams.getAll("created_at").find((v) => v.startsWith("lt."))?.slice(3);
  const inList = url.searchParams.get("user_id")?.replace(/^in\.\((.*)\)$/, "$1").split(",") ?? null;
  let rows = sbRows.filter((r) =>
    (!gte || r.created_at >= gte) && (!lt || r.created_at < lt) && (!inList || inList.includes(r.user_id)));
  // postgrest-js v2 (supabase-js 2.118) implements .range(from, to) as
  // ?offset=from&limit=(to-from+1) query params — probed on the wire
  // against this fake. (A Range header is honored too, defensively.)
  let from = Number(url.searchParams.get("offset") ?? 0);
  let to = from + Number(url.searchParams.get("limit") ?? 1000) - 1;
  if (req.headers.range) {
    const parts = req.headers.range.replace(/^items=/, "").split("-").map(Number);
    if (Number.isFinite(parts[0])) { from = parts[0]; to = Number.isFinite(parts[1]) ? parts[1] : from + 999; }
  }
  if (from === sbFailAtOffset) {
    res.writeHead(500, { "content-type": "application/json" });
    res.end(JSON.stringify({ message: "injected page failure" }));
    return;
  }
  rows = rows.slice(from, to + 1);
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify(rows.map((r) => ({ cost_microcents: r.cost_microcents }))));
});
await new Promise((resolve) => fake.listen(0, "127.0.0.1", resolve));
const fakeUrl = `http://127.0.0.1:${fake.address().port}`;
process.env.NEXT_PUBLIC_SUPABASE_URL = fakeUrl;
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "budget-proofs-anon";
process.env.SUPABASE_SERVICE_ROLE_KEY = "budget-proofs-service";
const sb = T.store.getTutorStore();
check("Supabase store resolves under the fake endpoint", Boolean(sb) && sb.constructor.name === "SupabaseTutorStore", sb?.constructor?.name);
check("F-3 supabase: scoped read exact across page boundaries (2,000 rows / 3 pages)",
  (await sb.sumCostBetweenForUsers(fromIso, toIso, [EVAL_OWNER])) === 600_000);
check("F-3 supabase: scoped read for the other user exact",
  (await sb.sumCostBetweenForUsers(fromIso, toIso, ["student-x"])) === 350_000);
check("F-3 supabase: global sum unchanged (2,500 rows)",
  (await sb.sumCostBetween(fromIso, toIso)) === 950_000);
const beforeEmpty = sbRequests;
check("F-3 supabase: empty user list = 0 with no request issued",
  (await sb.sumCostBetweenForUsers(fromIso, toIso, [])) === 0 && sbRequests === beforeEmpty);
sbFailAtOffset = 1000; // second page of the eval read
let pageThrew = null;
try {
  await sb.sumCostBetweenForUsers(fromIso, toIso, [EVAL_OWNER]);
} catch (e) { pageThrew = e; }
check("F-3 supabase: a failed page throws TutorMeterError (never a partial sum)",
  pageThrew instanceof T.store.TutorMeterError, pageThrew ? String(pageThrew) : "no throw");
sbFailAtOffset = -1;
fake.close();

console.log(`budget-proofs: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
