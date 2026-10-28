#!/usr/bin/env node
/**
 * F-W1 fault-injection exercise (Error Hunt hardening cures,
 * Oct 22, 2026) — the auth session-load envelope.
 *
 * WHAT IS EXERCISED: the REAL lib/session-load.ts, transpiled
 * in-memory with the project's own TypeScript and imported — the
 * exact function lib/auth.tsx's refresh() loads the Supabase session
 * through. The thunks below stand in for the provider's loader
 * (dynamic import of ./auth.supabase + getSession()) at its failure
 * points: a rejected chunk import, a throwing SDK call, a
 * synchronous throw, a non-Error throw. No logic is re-implemented
 * here; if the envelope changes, this battery tests the change.
 *
 * CASES:
 *   1. rejecting loader (Error)        → { ok:false, errorName:"Error" }, call RESOLVES
 *   2. rejecting loader (named class)  → errorName preserved ("ChunkLoadError")
 *   3. rejecting loader (non-Error)    → errorName "NonErrorThrow"
 *   4. synchronously throwing loader   → enveloped the same way
 *   5. resolving loader (session)      → { ok:true, value } untouched
 *   6. resolving loader (null)         → { ok:true, value:null } — "signed out"
 *                                        is NOT a load failure (no notice)
 *   7. recovery sequence               → fail, then succeed: {ok:false} then
 *                                        {ok:true} — the notice's Try Again path
 *   8. wiring census (source, labelled as census — not behavior):
 *      refresh() loads through attemptSessionLoad; the mount effect
 *      guards refresh() and still sets ready; SessionLoadNotice is
 *      rendered by the provider and keyed on sessionError.
 *
 * Usage: node scripts/hardening-session-load.mjs — exit 1 on failure.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "../node_modules/typescript/lib/typescript.js";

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

// --- load the real module, transpiled in memory ---------------------------
const src = fs.readFileSync(path.join(WEBAPP, "lib", "session-load.ts"), "utf8");
const js = ts.transpileModule(src, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const mod = await import(
  `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`
);
const { attemptSessionLoad } = mod;
check(typeof attemptSessionLoad === "function", "lib/session-load.ts exports attemptSessionLoad");

class ChunkLoadError extends Error {
  constructor(message) {
    super(message);
    this.name = "ChunkLoadError";
  }
}

// 1 — rejected promise, plain Error (the stale-chunk shape)
{
  let threw = false;
  let out;
  try {
    out = await attemptSessionLoad(async () => {
      throw new Error("Loading chunk 417 failed");
    });
  } catch {
    threw = true;
  }
  check(!threw, "1: a rejecting loader does NOT escape the envelope");
  check(out?.ok === false && out.errorName === "Error", "1: outcome is { ok:false, errorName:\"Error\" }", JSON.stringify(out));
}

// 2 — rejected promise, named error class (name survives for the log line)
{
  const out = await attemptSessionLoad(async () => {
    throw new ChunkLoadError("failed to fetch dynamically imported module");
  });
  check(out?.ok === false && out.errorName === "ChunkLoadError", "2: named error class is preserved", JSON.stringify(out));
}

// 3 — rejection with a non-Error value
{
  const out = await attemptSessionLoad(async () => {
    // eslint-disable-next-line no-throw-literal
    throw "socket hung up";
  });
  check(out?.ok === false && out.errorName === "NonErrorThrow", "3: non-Error throw → \"NonErrorThrow\"", JSON.stringify(out));
}

// 4 — synchronous throw from the thunk itself
{
  const out = await attemptSessionLoad(() => {
    throw new TypeError("Cannot read properties of undefined");
  });
  check(out?.ok === false && out.errorName === "TypeError", "4: synchronous throw is enveloped too", JSON.stringify(out));
}

// 5 — resolving loader, session object passes through untouched
{
  const session = { user: { id: "u1", email: "a@b.c" }, profile: null, entitlements: [{ id: "e1" }] };
  const out = await attemptSessionLoad(async () => session);
  check(out?.ok === true && out.value === session, "5: a loaded session passes through by reference");
}

// 6 — resolving loader, null = signed out (NOT an error, no notice)
{
  const out = await attemptSessionLoad(async () => null);
  check(out?.ok === true && out.value === null, "6: null session is ok:true — signed-out is not a failure");
}

// 7 — recovery: first attempt fails, the retry succeeds
{
  let attempts = 0;
  const loader = async () => {
    attempts += 1;
    if (attempts === 1) throw new ChunkLoadError("stale chunk after deploy");
    return { user: { id: "u1", email: "a@b.c" }, profile: null, entitlements: [] };
  };
  const first = await attemptSessionLoad(loader);
  const second = await attemptSessionLoad(loader);
  check(first?.ok === false, "7: first attempt degrades (notice shows)");
  check(second?.ok === true && second.value.user.id === "u1", "7: retry recovers the real session (notice clears)");
}

// 8 — wiring census on lib/auth.tsx ( labelled census, not behavior )
{
  const auth = fs.readFileSync(path.join(WEBAPP, "lib", "auth.tsx"), "utf8");
  check(
    auth.includes("attemptSessionLoad(async () => {") && auth.includes("return backend.getSession();"),
    "8a: refresh() loads the session through attemptSessionLoad",
  );
  check(
    /try \{\s*await refresh\(\);\s*\} catch \{\s*setSessionError\(true\);\s*\}/.test(auth) &&
      auth.includes("setReady(true);"),
    "8b: the mount effect guards refresh() and still sets ready",
  );
  check(
    auth.includes("sessionError: boolean") && auth.includes("sessionError,"),
    "8c: the context exposes sessionError",
  );
  check(
    auth.includes("<SessionLoadNotice />") &&
      auth.includes("if (!ready || !sessionError) return null;") &&
      auth.includes("We couldn&rsquo;t load your account just now."),
    "8d: the provider renders the notice, keyed on ready + sessionError",
  );
  check(
    auth.includes("setSessionError(false);") && auth.includes("setSessionError(true);"),
    "8e: success clears the flag, failure raises it",
  );
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) {
  console.log(`FAILURES: ${failures.join(" · ")}`);
  process.exit(1);
}
