#!/usr/bin/env node
/**
 * Remediation F-4 exercise (Error Hunt Lane 2 F-4 cure, Oct 22, 2026) —
 * the tutor REFUSAL CONTRACT, exercised against the REAL
 * lib/tutor/service.ts compiled standalone (the remediation-tutor-audit
 * pattern: tsc to a temp dir under webapp/, dynamic import, cleanup).
 * No server is booted; every service function is driven with a
 * fabricated TutorRuntime (in-memory store, stub provider), so the
 * refusals proven here are the service's own returns — the same values
 * the API routes serialize.
 *
 * The contract under test (service.ts header, F-4 cure): a refusal's
 * HTTP status is a function of its CLASS, identical on every tutor
 * endpoint, and every refusal body carries the machine-readable
 * `refusal` field:
 *   scope → 403 { error, refusal: "scope" }   (plan / history /
 *                                             conversation / explain /
 *                                             reevaluate)
 *   cap   → 429 { error, refusal: "cap" }     (plan daily sub-cap;
 *                                             reevaluate — corrected
 *                                             from a chat-mirroring 200
 *                                             by this cure)
 * Plus the S-4 tie: the explain scope refusal writes exactly one
 * role:"system" feed row whose content is the fixed placeholder,
 * never the rejected input.
 *
 * Usage: node scripts/remediation-tutor-refusals.mjs (exit 1 on failure)
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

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
async function section(name, fn) {
  console.log(`\n== ${name}`);
  try {
    await fn();
  } catch (e) {
    failed += 1;
    failures.push(`${name} threw`);
    console.log(`  ✗ SECTION THREW: ${e instanceof Error ? e.stack ?? e.message : e}`);
  }
}

// Env BEFORE any import: tutor enabled, dev mode (no Supabase env),
// dev DB isolated. config.ts reads TUTOR_ENABLED at call time.
process.env.TUTOR_ENABLED = "1";
delete process.env.NEXT_PUBLIC_SUPABASE_URL;
delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
const devDir = fs.mkdtempSync(path.join(os.tmpdir(), "pd-refusals-devdb-"));
process.env.PD_DEVDB_DIR = devDir;

const outDir = fs.mkdtempSync(path.join(WEBAPP, ".tmp-remediation-refusals-"));
try {
  execFileSync(
    path.join(WEBAPP, "node_modules", ".bin", "tsc"),
    [
      "lib/tutor/service.ts",
      "--outDir", outDir,
      "--module", "commonjs",
      "--target", "es2022",
      "--moduleResolution", "node",
      "--esModuleInterop",
      "--skipLibCheck",
      "--noCheck",
    ],
    { cwd: WEBAPP, stdio: "pipe" },
  );

  // The estate graph uses "@/…" aliases (tsconfig paths). tsc leaves
  // them as bare requires; rewrite each to the file that actually
  // exists — the compiled twin under outDir for code, the real file
  // under WEBAPP for data (JSON banks are required, never compiled).
  (function rewriteAliases(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) { rewriteAliases(p); continue; }
      if (!entry.name.endsWith(".js")) continue;
      const src = fs.readFileSync(p, "utf8");
      if (!src.includes('require("@/')) continue;
      const out = src.replace(/require\("@\/([^"]+)"\)/g, (whole, rel) => {
        for (const cand of [
          path.join(outDir, rel),
          path.join(outDir, `${rel}.js`),
          path.join(outDir, rel, "index.js"),
          path.join(WEBAPP, rel),
        ]) {
          if (fs.existsSync(cand)) return `require(${JSON.stringify(cand)})`;
        }
        return whole;
      });
      if (out !== src) fs.writeFileSync(p, out);
    }
  })(outDir);

  const service = await import(path.join(outDir, "tutor", "service.js"));
  const questions = await import(path.join(outDir, "questions.js"));

  // --- fabricated runtime pieces -------------------------------------------
  const user = { id: "refusals-exercise-user", email: "refusals@pdtest.invalid" };
  const access = {
    user,
    canSystem: () => false,
    canSim: () => false,
  };
  const freeScope = { tier: "free", ownedCerts: [], cap: 25, isPlus: false };
  const ownerScope = { tier: "owner", ownedCerts: ["fi1"], cap: 25, isPlus: false };
  const plusScope = { tier: "plus", ownedCerts: ["fi1"], cap: 150, isPlus: true };
  const fakeProvider = {
    chat: async () => { throw new Error("provider must not be called on a refusal path"); },
    plan: async () => { throw new Error("provider must not be called on a refusal path"); },
  };
  function fakeStore(overrides = {}) {
    const rows = [];
    const base = {
      sumCostBetween: async () => 0,
      sumCostBetweenForUsers: async () => 0, // F-3 read (Oct 26, 2026): budgetExceeded's second meter read
      tryConsumeChat: async () => 1,
      tryConsumePlan: async () => 1,
      addMessage: async (row) => { rows.push(row); },
      listConversations: async () => [],
      listMessages: async () => [],
      getConversation: async () => null,
    };
    // Any other TutorStore method a driven path touches resolves benign.
    const store = new Proxy({ ...base, ...overrides }, {
      get(target, prop) {
        if (prop in target) return target[prop];
        return async () => undefined;
      },
    });
    return { store, rows };
  }
  const rt = (scope, store) => ({ access, scope, store, provider: fakeProvider, declaredEditions: {} });

  await section("scope refusals — 403 + refusal:\"scope\" on every named endpoint", async () => {
    const { store } = fakeStore();
    const plan = await service.makePlan(rt(freeScope, store), "fi1");
    check(plan.status === 403 && plan.body.refusal === "scope",
      "plan: free scope → 403 refusal scope", JSON.stringify(plan));

    const hist = await service.historyFor(rt(freeScope, store));
    check(hist.status === 403 && hist.body.refusal === "scope",
      "history: free scope → 403 refusal scope", JSON.stringify(hist));

    const convo = await service.conversationFor(rt(freeScope, store), "no-such-conversation");
    check(convo.status === 403 && convo.body.refusal === "scope",
      "conversation: free scope → 403 refusal scope (before any lookup)", JSON.stringify(convo));

    const reeval = await service.reevaluate(rt(freeScope, store), "fi1");
    check(reeval.status === 403 && reeval.body.refusal === "scope",
      "reevaluate: unowned cert, not PLUS → 403 refusal scope", JSON.stringify(reeval));
  });

  await section("explain scope refusal — 403 + the S-4 feed row", async () => {
    const { store, rows } = fakeStore();
    // Find a real bank question this scope is NOT entitled to explain:
    // not a sample, not owned, canSystem/canSim false.
    const certs = await import(path.join(outDir, "certs.js"));
    const list = [];
    for (const cert of Object.keys(certs.CERTS ?? {})) {
      try { list.push(...questions.bankForMode(cert, "system")); } catch { /* cert without a system bank */ }
    }
    let target = null;
    for (const q of list) {
      if (!q?.id) continue;
      if (!service.explainEntitled(rt(freeScope, store), q.id)) { target = q; break; }
    }
    check(target !== null, "found a bank question outside the free scope", `system-bank size ${list.length}`);
    if (target) {
      const res = await service.explainQuestion(rt(freeScope, store), target.id);
      check(res.status === 403 && res.body.refusal === "scope",
        `explain: unentitled question ${target.id} → 403 refusal scope`, JSON.stringify(res).slice(0, 200));
      const sys = rows.filter((r) => r.role === "system");
      check(sys.length === 1 && sys[0].refusalReason === "scope",
        "exactly one role:system feed row, refusalReason scope", JSON.stringify(rows).slice(0, 300));
      check(sys.length === 1 && typeof sys[0].content === "string" && sys[0].content.startsWith("[rejected"),
        "feed row content is the fixed placeholder, never the rejected input",
        sys.length ? String(sys[0].content).slice(0, 120) : "no row");
    }
  });

  await section("cap refusals — 429 + refusal:\"cap\" (the F-4 correction)", async () => {
    const planStore = fakeStore({ tryConsumePlan: async () => null }).store;
    const plan = await service.makePlan(rt(plusScope, planStore), "fi1");
    check(plan.status === 429 && plan.body.refusal === "cap",
      "plan: PLUS at the daily sub-cap → 429 refusal cap", JSON.stringify(plan).slice(0, 200));

    const reStore = fakeStore({ tryConsumeChat: async () => null }).store;
    const re = await service.reevaluate(rt(ownerScope, reStore), "fi1");
    check(re.status === 429 && re.body.refusal === "cap",
      "reevaluate: owner at the daily cap → 429 refusal cap (was 200 before the cure)",
      JSON.stringify(re).slice(0, 200));
    check(typeof re.body.error === "string" && re.body.error.length > 0 && re.body.error === re.body.reply,
      "reevaluate cap: the denial text rides BOTH error and reply");
    check(re.body.usage && re.body.usage.used === 25 && re.body.usage.cap === 25,
      "reevaluate cap: usage reports used == cap", JSON.stringify(re.body.usage));
  });

  await section("control — an entitled call is NOT refused", async () => {
    const { store } = fakeStore();
    const hist = await service.historyFor(rt(plusScope, store));
    check(hist.status === 200 && Array.isArray(hist.body.conversations) && hist.body.conversations.length === 0,
      "history: PLUS with an empty shelf → 200, no refusal field",
      JSON.stringify(hist).slice(0, 200));
  });

  await section("contract header census (source of record)", async () => {
    const src = fs.readFileSync(path.join(WEBAPP, "lib", "tutor", "service.ts"), "utf8");
    check(/scope \(tier \/ cert not entitled\)\s+→ 403 \{ error, refusal: "scope" \}/.test(src),
      "header table: scope → 403 with the refusal field");
    check(/cap \(daily \/ plan sub-cap\)\s+→ 429 \{ error, refusal: "cap" \}/.test(src),
      "header table: cap → 429 with the refusal field");
  });
} finally {
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.rmSync(devDir, { recursive: true, force: true });
}

console.log(`\n== RESULT: ${passed} passed, ${failed} failed`);
if (failures.length) {
  console.log("Failures:");
  for (const f of failures) console.log(`  - ${f}`);
}
process.exit(failed ? 1 : 0);
