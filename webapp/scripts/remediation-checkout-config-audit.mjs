#!/usr/bin/env node
/**
 * Remediation F-W2 exercise battery (Oct 22, 2026) — the checkout-config
 * fail-visible proofs, run against the REAL lib/checkout.ts compiled
 * standalone (the remediation-tutor-audit pattern: tsc to a temp dir
 * under webapp/ so node_modules resolves, cleanup after). Env is read
 * by checkout.ts at call time from process.env, and NEXT_PUBLIC_* vars
 * are baked per deployment — so every env case runs in a FRESH child
 * process (fresh module load) with exactly that case's env.
 *
 * What it proves:
 *   A. Both vars absent (deliberate unconfigured) → isCheckoutConfigured()
 *      false, checkoutConfigProblem() null, ZERO console.error captured.
 *   B. Both vars valid → configured true, problem null, zero errors,
 *      buyAction for a mapped slug + signed-in user → "checkout".
 *   C. NEXT_PUBLIC_LS_VARIANTS = "{not json" (present, malformed) →
 *      variantMap() {}, configured false, problem NON-null naming the
 *      var, console.error captured naming the var — and exactly ONE
 *      error line even after repeated calls (log-once per module load).
 *   D. NEXT_PUBLIC_LS_VARIANT_UUIDS = "[1,2]" (parses, non-object) →
 *      variantUuidMap() {}, problem NON-null naming that var, error
 *      captured naming it. D2: with VARIANTS valid, configured reads
 *      true (its contract is store id + variant map) yet buyAction is
 *      still "note" AND the problem is visible — distinguishability
 *      does not depend on the configured flag.
 *   E. Visible-surface wiring (components/BuyButton.tsx): BuyButton is
 *      a client component behind the auth context, so it cannot be
 *      server-rendered standalone; following the tierfix Phase-1
 *      precedent, this exercises the exact render decision BuyButton
 *      makes — `action.kind === "note" ? checkoutConfigProblem() :
 *      null` — plus static source checks that the component imports
 *      checkoutConfigProblem, gates a distinct
 *      data-checkout-config="misconfigured" alert on it, and keeps the
 *      pre-cure launch copy verbatim for the unconfigured branch.
 *      Under (C) the selected note state is "misconfigured" (differs
 *      from launch); under (A) it is "launch" (the pre-cure state).
 *
 * Usage: node scripts/remediation-checkout-config-audit.mjs
 * Exit 1 on any failure.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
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
function section(name) {
  console.log(`\n== ${name}`);
}

// --- compile the real lib/checkout.ts standalone ----------------------------
const outDir = fs.mkdtempSync(path.join(WEBAPP, ".tmp-remediation-checkout-"));
try {
  // --noCheck: this compile exists to get an EXECUTABLE module for the
  // real checkout code; type soundness is proven separately by the
  // project-wide `npx tsc --noEmit`.
  execFileSync(
    path.join(WEBAPP, "node_modules", ".bin", "tsc"),
    [
      "lib/checkout.ts",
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
  const checkoutJs = path.join(outDir, "checkout.js");
  check(fs.existsSync(checkoutJs), "setup: lib/checkout.ts compiled standalone");

  // --- child runner: one fresh module load per env case ---------------------
  const childPath = path.join(outDir, "case-child.mjs");
  fs.writeFileSync(
    childPath,
    [
      `import { createRequire } from "node:module";`,
      `const require = createRequire(import.meta.url);`,
      `const errorLines = [];`,
      `const origError = console.error;`,
      `console.error = (...args) => errorLines.push(args.map(String).join(" "));`,
      `const co = require(process.argv[2]);`,
      `const user = { id: "u-audit", email: "buyer@example.com" };`,
      // Repeated calls on purpose: proves the parse (and its log) is
      // bounded per module load, never per-render spam.
      `for (let i = 0; i < 3; i += 1) { co.variantMap(); co.variantUuidMap(); co.checkoutConfigProblem(); }`,
      `const action = co.buyAction("emt-guide", user);`,
      `const problem = co.checkoutConfigProblem();`,
      // The exact predicate components/BuyButton.tsx renders from.
      `const noteState = action.kind !== "note" ? "n/a" : problem ? "misconfigured" : "launch";`,
      `console.error = origError;`,
      `console.log("RESULT:" + JSON.stringify({`,
      `  configured: co.isCheckoutConfigured(),`,
      `  problem,`,
      `  variantKeys: Object.keys(co.variantMap()),`,
      `  uuidKeys: Object.keys(co.variantUuidMap()),`,
      `  uuidMapIsArray: Array.isArray(co.variantUuidMap()),`,
      `  actionKind: action.kind,`,
      `  actionUrl: action.kind === "checkout" ? action.url : null,`,
      `  noteState,`,
      `  errorLines,`,
      `}));`,
      ``,
    ].join("\n"),
    "utf8",
  );

  const LS_KEYS = [
    "NEXT_PUBLIC_LS_STORE_ID",
    "NEXT_PUBLIC_LS_STORE_SLUG",
    "NEXT_PUBLIC_LS_VARIANTS",
    "NEXT_PUBLIC_LS_VARIANT_UUIDS",
  ];
  function runCase(caseEnv) {
    const env = { ...process.env };
    for (const k of LS_KEYS) delete env[k];
    for (const [k, v] of Object.entries(caseEnv)) {
      if (v !== undefined) env[k] = v;
    }
    const out = execFileSync(process.execPath, [childPath, checkoutJs], {
      cwd: WEBAPP,
      env,
      encoding: "utf8",
      timeout: 60_000,
    });
    const line = out.split("\n").find((l) => l.startsWith("RESULT:"));
    if (!line) throw new Error(`child produced no RESULT line: ${out}`);
    return JSON.parse(line.slice("RESULT:".length));
  }

  const VALID = {
    NEXT_PUBLIC_LS_STORE_ID: "500541",
    NEXT_PUBLIC_LS_STORE_SLUG: "thepreventiondesk",
    NEXT_PUBLIC_LS_VARIANTS: JSON.stringify({ "emt-guide": "111", "emt-system": "222" }),
    NEXT_PUBLIC_LS_VARIANT_UUIDS: JSON.stringify({
      "emt-guide": "uuid-emt-guide",
      "emt-system": "uuid-emt-system",
    }),
  };

  // ------------------------------------------------------------------ A
  section("A both vars absent — deliberate unconfigured, silent");
  const a = runCase({});
  console.log(`  A output: configured=${a.configured} problem=${a.problem} errors=${a.errorLines.length} action=${a.actionKind} noteState=${a.noteState}`);
  check(a.configured === false, "A: isCheckoutConfigured() === false");
  check(a.problem === null, "A: checkoutConfigProblem() === null");
  check(a.errorLines.length === 0, "A: ZERO console.error captured", JSON.stringify(a.errorLines));
  check(a.variantKeys.length === 0 && a.uuidKeys.length === 0, "A: both maps read {}");

  // ------------------------------------------------------------------ B
  section("B both vars valid — configured, silent");
  const b = runCase(VALID);
  console.log(`  B output: configured=${b.configured} problem=${b.problem} errors=${b.errorLines.length} action=${b.actionKind} url=${b.actionUrl}`);
  check(b.configured === true, "B: isCheckoutConfigured() === true");
  check(b.problem === null, "B: checkoutConfigProblem() === null");
  check(b.errorLines.length === 0, "B: ZERO console.error captured", JSON.stringify(b.errorLines));
  check(
    b.actionKind === "checkout" && String(b.actionUrl).includes("uuid-emt-guide"),
    "B: buyAction(mapped slug, signed-in user) → checkout URL by variant UUID",
    `kind=${b.actionKind} url=${b.actionUrl}`,
  );

  // ------------------------------------------------------------------ C
  section("C LS_VARIANTS present-but-malformed JSON — fail-visible");
  const c = runCase({ ...VALID, NEXT_PUBLIC_LS_VARIANTS: "{not json" });
  console.log(`  C output: configured=${c.configured} problem=${JSON.stringify(c.problem)}`);
  console.log(`  C console.error captured: ${JSON.stringify(c.errorLines)}`);
  check(c.variantKeys.length === 0, "C: variantMap() still returns {} (contract unchanged)");
  check(c.configured === false, "C: isCheckoutConfigured() === false");
  check(
    typeof c.problem === "string" && c.problem.includes("NEXT_PUBLIC_LS_VARIANTS"),
    "C: checkoutConfigProblem() NON-null and names NEXT_PUBLIC_LS_VARIANTS",
    `problem=${c.problem}`,
  );
  check(
    c.errorLines.some((l) => l.includes("NEXT_PUBLIC_LS_VARIANTS")),
    "C: console.error captured naming NEXT_PUBLIC_LS_VARIANTS",
  );
  check(
    c.errorLines.length === 1,
    "C: exactly ONE console.error after repeated calls (log-once per module load, no per-render spam)",
    `got ${c.errorLines.length}: ${JSON.stringify(c.errorLines)}`,
  );
  check(
    !c.errorLines.some((l) => l.includes("LS_VARIANT_UUIDS is set")),
    "C: the valid UUIDS var is NOT blamed",
  );

  // ------------------------------------------------------------------ D
  section("D LS_VARIANT_UUIDS parses to a non-object (array) — fail-visible");
  // VARIANTS omitted entirely (undefined entries are skipped by runCase
  // after its LS_KEYS sweep, so the var is genuinely absent).
  const d = runCase({ ...VALID, NEXT_PUBLIC_LS_VARIANTS: undefined, NEXT_PUBLIC_LS_VARIANT_UUIDS: "[1,2]" });
  console.log(`  D output: configured=${d.configured} problem=${JSON.stringify(d.problem)}`);
  console.log(`  D console.error captured: ${JSON.stringify(d.errorLines)}`);
  check(
    d.uuidKeys.length === 0 && d.uuidMapIsArray === false,
    "D: variantUuidMap() returns {} (a plain object, NOT the parsed array)",
  );
  check(
    typeof d.problem === "string" && d.problem.includes("NEXT_PUBLIC_LS_VARIANT_UUIDS"),
    "D: checkoutConfigProblem() NON-null and names NEXT_PUBLIC_LS_VARIANT_UUIDS",
    `problem=${d.problem}`,
  );
  check(
    d.errorLines.some((l) => l.includes("NEXT_PUBLIC_LS_VARIANT_UUIDS")),
    "D: console.error captured naming NEXT_PUBLIC_LS_VARIANT_UUIDS",
  );
  check(d.configured === false, "D: isCheckoutConfigured() === false (no valid variant map in this case)");

  section("D2 UUIDS malformed while VARIANTS valid — problem visible even when configured flag is true");
  const d2 = runCase({ ...VALID, NEXT_PUBLIC_LS_VARIANT_UUIDS: "[1,2]" });
  console.log(`  D2 output: configured=${d2.configured} action=${d2.actionKind} problem=${JSON.stringify(d2.problem)}`);
  check(d2.configured === true, "D2: isCheckoutConfigured() === true (store id + variant map present)");
  check(d2.actionKind === "note", "D2: buyAction is still note (no UUID → no buy URL, never a dead URL)");
  check(
    typeof d2.problem === "string" && d2.problem.includes("NEXT_PUBLIC_LS_VARIANT_UUIDS"),
    "D2: checkoutConfigProblem() still NON-null — malformed is distinguishable from configured",
  );

  // ------------------------------------------------------------------ E
  section("E visible-surface wiring — BuyButton note state differs for malformed, unchanged for unconfigured");
  const buyButtonSrc = fs.readFileSync(path.join(WEBAPP, "components", "BuyButton.tsx"), "utf8");
  const checkoutSrc = fs.readFileSync(path.join(WEBAPP, "lib", "checkout.ts"), "utf8");
  check(
    buyButtonSrc.includes("checkoutConfigProblem") && buyButtonSrc.includes('data-checkout-config="misconfigured"'),
    "E: BuyButton imports checkoutConfigProblem and renders a distinct data-checkout-config=\"misconfigured\" alert",
  );
  check(
    buyButtonSrc.includes('role="alert"') && buyButtonSrc.includes("store configuration is broken"),
    "E: the malformed note state is a role=\"alert\" misconfiguration message, not the launch copy",
  );
  check(
    buyButtonSrc.includes("Checkout opens the day the store launches — payments activate at the launch sitting and"),
    "E: the pre-cure launch copy survives verbatim for the unconfigured branch",
  );
  check(
    !/console\.error\([^)]*raw/.test(checkoutSrc),
    "E: checkout.ts never passes the raw env value to console.error",
  );
  console.log(`  E case (a) note state: action=${a.actionKind} problem=${a.problem} → BuyButton renders "${a.noteState}" (pre-cure launch note)`);
  console.log(`  E case (c) note state: action=${c.actionKind} problem=${JSON.stringify(c.problem)} → BuyButton renders "${c.noteState}" alert`);
  check(a.noteState === "launch", "E: under case (a) env the wired decision selects the launch note (matches pre-cure state)");
  check(c.noteState === "misconfigured", "E: under case (c) env the wired decision selects the misconfigured alert");
  check(a.noteState !== c.noteState, "E: malformed note output DIFFERS from the unconfigured note state");
} finally {
  fs.rmSync(outDir, { recursive: true, force: true });
}

console.log(`\n==== REMEDIATION CHECKOUT-CONFIG AUDIT: ${passed} passed, ${failed} failed ====`);
if (failures.length) {
  console.log("Failures:");
  for (const f of failures) console.log(`  - ${f}`);
}
process.exit(failed > 0 ? 1 : 0);
