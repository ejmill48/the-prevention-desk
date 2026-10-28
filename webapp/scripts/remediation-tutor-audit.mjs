#!/usr/bin/env node
/**
 * Remediation S-5 exercise battery (Oct 22, 2026) — the meter-integrity
 * proofs, run against the REAL lib/tutor/store.ts + lib/tutor/usage.ts
 * compiled standalone (the readiness-parity.mjs pattern: tsc to a temp
 * dir under webapp/ so node_modules resolves, dynamic import, cleanup).
 * No server is booted and no shared store is touched: the dev store
 * runs in a per-run PD_DEVDB_DIR, and the "production" store is pointed
 * at a dead loopback endpoint so every Supabase read/RPC fails fast.
 *
 * What it proves:
 *   A. Happy path — dev sumCostBetween returns the EXACT seeded sum
 *      (and 0 outside the seeded window); budgetExceeded answers
 *      false/true correctly against known sums.
 *   B. MANDATORY error injection — a failing meter FAILS LOUDLY:
 *      B1 a fake store whose sumCostBetween throws TutorMeterError →
 *         budgetExceeded THROWS it (never returns false / a smaller
 *         decision);
 *      B2 the REAL Supabase sumCostBetween against a dead endpoint →
 *         throws TutorMeterError (logged with range + page offset),
 *         and the REAL budgetExceeded over that store throws it too;
 *      B3 the REAL dev sumCostBetween over a CORRUPT dev DB file
 *         (child process, cold cache) → throws TutorMeterError instead
 *         of silently summing an empty substitute store;
 *      B4 the REAL dev sumCostBetween over a WRONG-SHAPE dev DB file
 *         (valid JSON — a top-level array, and an object whose
 *         messages field is a string; child process, cold cache) →
 *         throws TutorMeterError instead of silently summing an
 *         emptied substitute store.
 *   C. Refund failure — the REAL Supabase refundChat/refundPlan against
 *      the dead endpoint THROW and are console.error-logged with
 *      context (never silent).
 *
 * Usage: node scripts/remediation-tutor-audit.mjs   (exit 1 on failure)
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
    console.log(`  ✗ SECTION THREW: ${e instanceof Error ? e.message : e}`);
  }
}

/** Run fn with console.error captured; returns { result, lines }. */
async function capturingErrors(fn) {
  const lines = [];
  const orig = console.error;
  console.error = (...args) => lines.push(args.map(String).join(" "));
  try {
    return { result: await fn(), lines };
  } finally {
    console.error = orig;
  }
}

/** Await a promise but fail the cell (loudly) if it hangs > ms. */
async function withTimeout(promise, ms, what) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${what} timed out after ${ms} ms`)), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

// --- compile the real modules (before any env-sensitive import) -------------
const outDir = fs.mkdtempSync(path.join(WEBAPP, ".tmp-remediation-tutor-"));
const devDir = fs.mkdtempSync(path.join(os.tmpdir(), "pd-remediation-devdb-"));
try {
  // --noCheck: this compile exists to get EXECUTABLE modules for the
  // real store/usage code; type soundness is proven separately by the
  // project-wide `npx tsc --noEmit` (the transitive graph under these
  // CLI flags — moduleResolution node vs the project's bundler —
  // surfaces unrelated errors in lib/store.server.ts).
  execFileSync(
    path.join(WEBAPP, "node_modules", ".bin", "tsc"),
    [
      "lib/tutor/store.ts",
      "lib/tutor/usage.ts",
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

  // Dev mode env BEFORE the import: store.ts binds PD_DEVDB_DIR at
  // module load, and getTutorStore picks dev vs Supabase from the
  // Supabase env at call time — empty here means the dev store.
  process.env.PD_DEVDB_DIR = devDir;
  process.env.NEXT_PUBLIC_SUPABASE_URL = "";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "";
  delete process.env.TUTOR_MONTHLY_BUDGET_USD; // default $50 budget

  const storeMod = await import(path.join(outDir, "tutor", "store.js"));
  const usageMod = await import(path.join(outDir, "tutor", "usage.js"));
  const { getTutorStore, TutorMeterError } = storeMod;
  const { budgetExceeded } = usageMod;
  check(typeof TutorMeterError === "function", "setup: TutorMeterError is exported from lib/tutor/store");
  check(typeof budgetExceeded === "function", "setup: budgetExceeded is exported from lib/tutor/usage");

  const now = Date.now();
  const WIDE_FROM = new Date(now - 3_600_000).toISOString();
  const WIDE_TO = new Date(now + 3_600_000).toISOString();

  // ---------------------------------------------------------------- A
  await section("A happy path — exact sums, correct budget answers", async () => {
    const dev = getTutorStore();
    check(Boolean(dev), "A: dev store resolves with Supabase env unset");
    const userId = "remediation-user";
    const costs = [100, 250, 50];
    for (const costMicrocents of costs) {
      await dev.addMessage({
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
      });
    }
    const sum = await dev.sumCostBetween(WIDE_FROM, WIDE_TO);
    check(sum === 400, `A: dev sumCostBetween over the seeded window = 400 exactly (got ${sum})`);
    const past = await dev.sumCostBetween("2020-01-01T00:00:00.000Z", "2020-01-02T00:00:00.000Z");
    check(past === 0, `A: dev sumCostBetween outside the window = 0 (got ${past})`);
    // F-2 (Oct 26, 2026): budgetExceeded now reads BOTH meter reads —
    // the doubles carry the F-3 scoped read at 0 eval spend.
    const under = await budgetExceeded({ sumCostBetween: async () => 123_456, sumCostBetweenForUsers: async () => 0 });
    check(under === false, "A: budgetExceeded = false when the month's spend is under budget");
    const over = await budgetExceeded({ sumCostBetween: async () => Number.MAX_SAFE_INTEGER, sumCostBetweenForUsers: async () => 0 });
    check(over === true, "A: budgetExceeded = true when the month's spend is over budget");
    const devBudget = await budgetExceeded(dev);
    check(devBudget === false, "A: budgetExceeded over the real dev store answers (false at seed scale)");
  });

  // ---------------------------------------------------------------- B
  await section("B error injection — the meter fails LOUDLY", async () => {
    // B1: fake failing store into the real budgetExceeded.
    const injected = new TutorMeterError(
      "sumCostBetween failed for range [2026-10-01, 2026-11-01) at page offset 0: injected",
    );
    let b1Threw = null;
    let b1Returned = "not-called";
    try {
      b1Returned = await budgetExceeded({
        sumCostBetween: async () => {
          throw injected;
        },
        sumCostBetweenForUsers: async () => 0,
      });
    } catch (e) {
      b1Threw = e;
    }
    check(
      b1Threw === injected && b1Threw instanceof TutorMeterError && b1Threw.name === "TutorMeterError",
      "B1: budgetExceeded THROWS the TutorMeterError from a failing sumCostBetween",
      `threw=${b1Threw ? b1Threw.name : "nothing"}, returned=${String(b1Returned)}`,
    );
    check(b1Returned === "not-called", "B1: budgetExceeded returned NO boolean on a broken meter (no false, no smaller number)");

    // Flip to "production" shape: a real Supabase store whose backend
    // is a dead loopback port — every read/RPC fails immediately.
    process.env.NEXT_PUBLIC_SUPABASE_URL = "http://127.0.0.1:59998";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "remediation-dummy-anon";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "remediation-dummy-service";
    const sb = getTutorStore();
    check(sb !== null && sb !== undefined, "B2: Supabase store resolves (non-null) under dummy env");

    // B2a: the real sumCostBetween throws TutorMeterError (+ logs).
    let b2Threw = null;
    const b2 = await capturingErrors(async () => {
      try {
        await withTimeout(sb.sumCostBetween(WIDE_FROM, WIDE_TO), 30_000, "supabase sumCostBetween");
      } catch (e) {
        b2Threw = e;
      }
    });
    check(
      b2Threw instanceof TutorMeterError,
      "B2: real Supabase sumCostBetween against a dead endpoint throws TutorMeterError",
      `threw=${b2Threw ? `${b2Threw.name}: ${b2Threw.message}` : "nothing"}`,
    );
    check(
      b2.lines.some((l) => l.includes("sumCostBetween failed") && l.includes("page offset=0")),
      "B2: the failure is console.error-logged with range + page offset",
      `lines=${JSON.stringify(b2.lines)}`,
    );
    check(
      b2Threw !== null && String(b2Threw.message).includes("page offset 0"),
      "B2: the TutorMeterError message carries the range + page offset context",
    );

    // B2b: the real budgetExceeded over that store throws, never answers.
    let b2bThrew = null;
    let b2bReturned = "not-called";
    try {
      b2bReturned = await withTimeout(budgetExceeded(sb), 30_000, "budgetExceeded(supabase)");
    } catch (e) {
      b2bThrew = e;
    }
    check(
      b2bThrew instanceof TutorMeterError && b2bReturned === "not-called",
      "B2: budgetExceeded over the dead-backend store THROWS TutorMeterError (fails loudly, never false)",
      `threw=${b2bThrew ? b2bThrew.name : "nothing"}, returned=${String(b2bReturned)}`,
    );

    // B3: corrupt dev DB, cold cache, child process.
    const corruptDir = fs.mkdtempSync(path.join(os.tmpdir(), "pd-remediation-corrupt-"));
    fs.writeFileSync(path.join(corruptDir, ".devdb-tutor.json"), "{ this is not json", "utf8");
    const childPath = path.join(outDir, "dev-corrupt-child.mjs");
    fs.writeFileSync(
      childPath,
      [
        `const storeMod = await import(${JSON.stringify(path.join(outDir, "tutor", "store.js"))});`,
        `const store = storeMod.getTutorStore();`,
        `try {`,
        `  const n = await store.sumCostBetween("2020-01-01T00:00:00.000Z", "2030-01-01T00:00:00.000Z");`,
        `  console.log("RETURNED:" + n);`,
        `} catch (e) {`,
        `  console.log("THREW:" + e.name + ":" + e.message);`,
        `}`,
        ``,
      ].join("\n"),
      "utf8",
    );
    const childOut = execFileSync(process.execPath, [childPath], {
      cwd: WEBAPP,
      env: {
        ...process.env,
        PD_DEVDB_DIR: corruptDir,
        NEXT_PUBLIC_SUPABASE_URL: "",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
        SUPABASE_SERVICE_ROLE_KEY: "",
      },
      encoding: "utf8",
      timeout: 60_000,
    });
    check(
      childOut.includes("THREW:TutorMeterError"),
      "B3: dev sumCostBetween over a corrupt DB file throws TutorMeterError (no silent empty-store sum)",
      `child said: ${childOut.trim()}`,
    );
    fs.rmSync(corruptDir, { recursive: true, force: true });

    // B4: wrong-shape dev DB (valid JSON, wrong shape), cold cache,
    // child process — mirrors B3. A present-but-wrong-typed shape must
    // fail loud, never load as a silently-emptied database.
    const wrongShapeChildPath = path.join(outDir, "dev-wrongshape-child.mjs");
    fs.writeFileSync(
      wrongShapeChildPath,
      [
        `const storeMod = await import(${JSON.stringify(path.join(outDir, "tutor", "store.js"))});`,
        `const store = storeMod.getTutorStore();`,
        `try {`,
        `  const n = await store.sumCostBetween("2020-01-01T00:00:00.000Z", "2030-01-01T00:00:00.000Z");`,
        `  console.log("RETURNED:" + n);`,
        `} catch (e) {`,
        `  console.log("THREW:" + e.name + ":" + e.message);`,
        `}`,
        ``,
      ].join("\n"),
      "utf8",
    );
    for (const [variantLabel, variantContent] of [
      ["top-level array", JSON.stringify([1, 2, 3])],
      ["messages field is a string", JSON.stringify({ messages: "nope" })],
    ]) {
      const shapeDir = fs.mkdtempSync(path.join(os.tmpdir(), "pd-remediation-wrongshape-"));
      try {
        fs.writeFileSync(path.join(shapeDir, ".devdb-tutor.json"), variantContent, "utf8");
        const shapeOut = execFileSync(process.execPath, [wrongShapeChildPath], {
          cwd: WEBAPP,
          env: {
            ...process.env,
            PD_DEVDB_DIR: shapeDir,
            NEXT_PUBLIC_SUPABASE_URL: "",
            NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
            SUPABASE_SERVICE_ROLE_KEY: "",
          },
          encoding: "utf8",
          timeout: 60_000,
        });
        check(
          shapeOut.includes("THREW:TutorMeterError"),
          `B4: dev sumCostBetween over a wrong-shape DB (${variantLabel}) throws TutorMeterError (no silent empty-store sum)`,
          `child said: ${shapeOut.trim()}`,
        );
      } finally {
        fs.rmSync(shapeDir, { recursive: true, force: true });
      }
    }

    // -------------------------------------------------------------- C
    await section("C refund failure — logged and thrown, never silent", async () => {
      for (const [method, needle] of [
        ["refundChat", "refundChat failed"],
        ["refundPlan", "refundPlan failed"],
      ]) {
        let threw = null;
        const cap = await capturingErrors(async () => {
          try {
            await withTimeout(sb[method]("remediation-user", "2026-10-22"), 30_000, method);
          } catch (e) {
            threw = e;
          }
        });
        check(threw instanceof Error, `C: ${method} against the dead endpoint THROWS`, `threw=${threw}`);
        check(
          cap.lines.some((l) => l.includes(needle)),
          `C: ${method} failure is console.error-logged with context`,
          `lines=${JSON.stringify(cap.lines)}`,
        );
      }
    });
  });
} finally {
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.rmSync(devDir, { recursive: true, force: true });
}

console.log(`\n==== REMEDIATION TUTOR AUDIT: ${passed} passed, ${failed} failed ====`);
if (failures.length) {
  console.log("Failures:");
  for (const f of failures) console.log(`  - ${f}`);
}
process.exit(failed > 0 ? 1 : 0);
