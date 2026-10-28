#!/usr/bin/env node
/**
 * Remediation observability audit (S-3 / S-8, Remediation package,
 * Oct 22, 2026) — exercises the shared observability seam
 * (lib/observability.server.ts) and the POST /api/client-errors route
 * against the DEV JSON store only. No server is booted and no hosted
 * DB is touched: migration POST-SITTING_remediation_observability.sql
 * is never applied anywhere, and Supabase env is scrubbed so every
 * record takes the dev-file path.
 *
 * METHOD (the existing battery style — fork3 phase 1 / retention):
 * the TS sources are compiled standalone with the webapp's own tsc
 * (generated tsconfig, rootDir = webapp, "@/" mapped for types; the
 * emitted route's "@/…" specifier is rewritten to the emitted file,
 * and node_modules is symlinked into the output dir so bare imports
 * resolve). The compiled modules are then required IN-PROCESS and:
 *
 *  Phase 1 — the seam: each record* lands a row in an isolated dev
 *    store (PD_OBSERVABILITY_PATH → a per-run temp file, the seam the
 *    module documents for exactly this) with the correct shape;
 *    field caps truncate to OBS_CAPS; the deletion_audit row carries
 *    NO identity — key census plus a value census prove an email /
 *    userId smuggled into the call never reaches the row (the record
 *    type has no such field BY DESIGN; this proves the runtime
 *    honors it); invalid records (bad source / bad outcome) are
 *    dropped with a false, never a throw.
 *
 *  Phase 2 — failure posture: PD_OBSERVABILITY_PATH is repointed at
 *    a path under a regular file (unwritable by construction — the
 *    module's documented seam for forcing persistence failure).
 *    Every record* must resolve false, never throw. Repointing back
 *    must recover (the module resolves its path per call).
 *
 *  Phase 3 — the route, invoked directly in-process (the handler is
 *    a plain (Request) => Promise<Response>): a valid report → 204
 *    and a stored row; malformed JSON → 400 and NO row; an oversize
 *    BODY (> 64 KB) → 413 and no row; oversize FIELDS inside a legal
 *    body → 204 with the stored values truncated to OBS_CAPS;
 *    allowlist violations (bad source, missing message, non-object
 *    body) → 204 dropped, no row; extra fields (email/token/note)
 *    never reach the stored row (key census); a route carrying a
 *    query string + hash is stored pathname-only and the secret in
 *    the query appears NOWHERE in the store file.
 *
 * Usage: node scripts/remediation-observability-audit.mjs
 * Exit 1 on any failure.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Dev mode by construction: no Supabase coordinates, ever.
delete process.env.NEXT_PUBLIC_SUPABASE_URL;
delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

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

const work = mkdtempSync(path.join(tmpdir(), "pd-obs-audit-"));
const outDir = path.join(work, "out");
const STORE = path.join(work, "observability.json");
const readStore = () => JSON.parse(fs.readFileSync(STORE, "utf8"));

try {
  // ------------------------------------------------------------------
  // Compile
  // ------------------------------------------------------------------
  console.log("== Compile: lib/observability.server.ts + app/api/client-errors/route.ts ==");
  const tsconfig = {
    compilerOptions: {
      target: "es2022",
      module: "commonjs",
      moduleResolution: "node",
      esModuleInterop: true,
      skipLibCheck: true,
      strict: false,
      outDir,
      rootDir: WEBAPP,
      baseUrl: WEBAPP,
      paths: { "@/*": ["./*"] },
      types: ["node"],
      typeRoots: [path.join(WEBAPP, "node_modules", "@types")],
    },
    files: [
      path.join(WEBAPP, "lib", "observability.server.ts"),
      path.join(WEBAPP, "app", "api", "client-errors", "route.ts"),
    ],
  };
  const tsconfigPath = path.join(work, "tsconfig.json");
  fs.writeFileSync(tsconfigPath, JSON.stringify(tsconfig, null, 1), "utf8");
  execFileSync(path.join(WEBAPP, "node_modules", ".bin", "tsc"), ["-p", tsconfigPath], {
    stdio: "pipe",
  });
  fs.symlinkSync(path.join(WEBAPP, "node_modules"), path.join(outDir, "node_modules"), "junction");
  // The emitted route imports the Next alias; point it at the emitted seam.
  const routeJsPath = path.join(outDir, "app", "api", "client-errors", "route.js");
  const routeJs = fs.readFileSync(routeJsPath, "utf8");
  fs.writeFileSync(
    routeJsPath,
    routeJs.split('"@/lib/observability.server"').join(JSON.stringify(path.join(outDir, "lib", "observability.server.js"))),
    "utf8",
  );
  check(fs.existsSync(path.join(outDir, "lib", "observability.server.js")), "seam compiles standalone");
  check(fs.existsSync(routeJsPath), "client-errors route compiles standalone");

  const obs = require(path.join(outDir, "lib", "observability.server.js"));
  const route = require(routeJsPath);
  const CAPS = obs.OBS_CAPS;

  // ------------------------------------------------------------------
  // Phase 1 — the seam against the dev store
  // ------------------------------------------------------------------
  console.log("== Phase 1: record* happy paths + shapes + caps (dev store) ==");
  process.env.PD_OBSERVABILITY_PATH = STORE;

  check(
    (await obs.recordClientError({
      message: "audit boom",
      stack: "at audit (audit.mjs:1:1)",
      route: "/practice/fi1?token=QUERYSECRET#frag",
      buildId: "audit-build",
      digest: "dg-1",
      source: "window",
    })) === true,
    "recordClientError resolves true",
  );
  check(
    (await obs.recordAuthEvent({
      event: "sign_in",
      userId: "audit-user-1",
      outcome: "success",
      reason: null,
      tier: "plus",
    })) === true,
    "recordAuthEvent resolves true",
  );
  // Extra identity fields are passed ON PURPOSE: the record type has
  // no slot for them, and the stored row must prove it at runtime.
  check(
    (await obs.recordDeletionAudit({
      mode: "self_serve",
      ordersRetainedAnonymized: 3,
      vouchersReleased: 1,
      vouchersRevealedDetached: 2,
      email: "smuggled@pdtest.invalid",
      userId: "audit-user-1",
    })) === true,
    "recordDeletionAudit resolves true",
  );
  check(
    (await obs.recordWebhookEvent({
      eventId: "evt_audit_1",
      eventType: "checkout.completed",
      orderRef: "PD-AUDIT-0001",
      outcome: "granted",
      reason: null,
    })) === true,
    "recordWebhookEvent resolves true",
  );
  check(
    (await obs.recordOpsError({
      scope: "collections",
      operation: "dbItems",
      detail: "audit-injected read failure",
      userId: "audit-user-1",
    })) === true,
    "recordOpsError resolves true",
  );

  const db = readStore();
  const ce = db.clientErrors?.[0];
  check(
    ce &&
      ce.message === "audit boom" &&
      ce.stack === "at audit (audit.mjs:1:1)" &&
      ce.buildId === "audit-build" &&
      ce.digest === "dg-1" &&
      ce.source === "window" &&
      typeof ce.id === "string" &&
      typeof ce.createdAt === "string",
    "client_errors row lands with the recorded shape",
  );
  check(ce && ce.route === "/practice/fi1", "client error route is stored pathname-only (query + hash stripped)");
  check(!fs.readFileSync(STORE, "utf8").includes("QUERYSECRET"), "the query secret appears nowhere in the store file");

  const ae = db.authEvents?.[0];
  check(
    ae && ae.event === "sign_in" && ae.userId === "audit-user-1" && ae.outcome === "success" && ae.tier === "plus",
    "auth_events row lands with the recorded shape",
  );

  const da = db.deletionAudit?.[0];
  check(
    da &&
      da.mode === "self_serve" &&
      da.ordersRetainedAnonymized === 3 &&
      da.vouchersReleased === 1 &&
      da.vouchersRevealedDetached === 2,
    "deletion_audit row lands with counters only",
  );
  const DA_KEYS = new Set(["id", "createdAt", "mode", "ordersRetainedAnonymized", "vouchersReleased", "vouchersRevealedDetached"]);
  check(da && Object.keys(da).every((k) => DA_KEYS.has(k)), "deletion_audit row key census: no email / userId / identity keys");
  check(
    da && !JSON.stringify(da).includes("@") && !JSON.stringify(da).includes("audit-user-1") && !JSON.stringify(da).includes("smuggled"),
    "deletion_audit row value census: no email-shaped or identity values, even when the caller passed them",
  );

  const wh = db.webhookEvents?.[0];
  check(
    wh && wh.eventId === "evt_audit_1" && wh.eventType === "checkout.completed" && wh.orderRef === "PD-AUDIT-0001" && wh.outcome === "granted",
    "webhook_events row lands with the recorded (scrubbed) shape",
  );

  const oe = db.opsErrors?.[0];
  check(
    oe && oe.scope === "collections" && oe.operation === "dbItems" && oe.detail === "audit-injected read failure" && oe.userId === "audit-user-1",
    "ops_errors row lands with the recorded shape",
  );

  // Caps: oversize fields truncate to OBS_CAPS, never store whole.
  check(
    (await obs.recordClientError({
      message: "m".repeat(CAPS.message + 500),
      stack: "s".repeat(CAPS.stack + 500),
      route: `/${"r".repeat(CAPS.route + 100)}`,
      buildId: "b".repeat(CAPS.short + 50),
      digest: null,
      source: "boundary",
    })) === true,
    "recordClientError with oversize fields still resolves true",
  );
  const ce2 = readStore().clientErrors.at(-1);
  check(
    ce2 && ce2.message.length === CAPS.message && ce2.stack.length === CAPS.stack && ce2.route.length === CAPS.route && ce2.buildId.length === CAPS.short,
    "oversize fields are truncated to OBS_CAPS (message/stack/route/buildId)",
  );

  // Invalid records drop with false, never a throw.
  check(
    (await obs.recordClientError({ message: "x", source: "carrier-pigeon" })) === false,
    "recordClientError with an off-allowlist source resolves false (dropped, no throw)",
  );
  check(
    (await obs.recordAuthEvent({ event: "sign_in", outcome: "maybe" })) === false,
    "recordAuthEvent with an off-allowlist outcome resolves false (dropped, no throw)",
  );
  check(readStore().clientErrors.length === 2, "dropped records wrote no rows");

  // ------------------------------------------------------------------
  // Phase 2 — persistence failure: false, never throw
  // ------------------------------------------------------------------
  console.log("== Phase 2: persistence failure posture (unwritable store path) ==");
  const blocker = path.join(work, "blocker");
  fs.writeFileSync(blocker, "a regular file, not a directory", "utf8");
  process.env.PD_OBSERVABILITY_PATH = path.join(blocker, "observability.json");
  const failCalls = [
    ["recordClientError", () => obs.recordClientError({ message: "x", source: "window" })],
    ["recordAuthEvent", () => obs.recordAuthEvent({ event: "sign_in", outcome: "success" })],
    ["recordDeletionAudit", () => obs.recordDeletionAudit({ mode: "self_serve", ordersRetainedAnonymized: 0, vouchersReleased: 0, vouchersRevealedDetached: 0 })],
    ["recordWebhookEvent", () => obs.recordWebhookEvent({ eventType: "checkout.completed", outcome: "granted" })],
    ["recordOpsError", () => obs.recordOpsError({ scope: "collections", operation: "dbItems", detail: "x" })],
  ];
  for (const [name, fn] of failCalls) {
    let threw = false;
    let result;
    try {
      result = await fn();
    } catch {
      threw = true;
    }
    check(!threw && result === false, `${name} resolves false (does not throw) when persistence fails`);
  }
  process.env.PD_OBSERVABILITY_PATH = STORE;
  check(
    (await obs.recordOpsError({ scope: "collections", operation: "recoveryProbe", detail: "post-failure recovery" })) === true,
    "recording recovers when the store path is writable again",
  );

  // ------------------------------------------------------------------
  // Phase 3 — POST /api/client-errors, handler invoked in-process
  // ------------------------------------------------------------------
  console.log("== Phase 3: /api/client-errors route (in-process handler) ==");
  const post = (body, raw = false) =>
    route.POST(
      new Request("http://audit.invalid/api/client-errors", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: raw ? body : JSON.stringify(body),
      }),
    );
  const clientCount = () => readStore().clientErrors.length;
  const before = clientCount();

  const okRes = await post({ message: "route boom", stack: "st", route: "/lab", buildId: "b2", digest: null, source: "boundary" });
  check(okRes.status === 204, "valid report → 204");
  check(clientCount() === before + 1, "valid report lands a client_errors row");
  const landed = readStore().clientErrors.at(-1);
  check(landed && landed.message === "route boom" && landed.source === "boundary", "the landed row carries the report's fields");

  const malformed = await post("{not json", true);
  check(malformed.status === 400, "malformed JSON → 400");
  check(clientCount() === before + 1, "malformed JSON wrote no row");

  const oversizeBody = await post({ message: "x".repeat(70000), source: "window" });
  check(oversizeBody.status === 413, "oversize body (> 64 KB) → 413, refused whole");
  check(clientCount() === before + 1, "oversize body wrote no row");

  const oversizeFields = await post({ message: "m".repeat(5000), stack: "s".repeat(20000), source: "global", route: "/g" });
  check(oversizeFields.status === 204, "oversize FIELDS inside a legal body → 204 (truncated, not refused)");
  const cappedRow = readStore().clientErrors.at(-1);
  check(
    cappedRow && cappedRow.message.length === CAPS.message && cappedRow.stack.length === CAPS.stack,
    "route-stored fields are truncated to OBS_CAPS",
  );

  const badSource = await post({ message: "x", source: "smoke-signal" });
  check(badSource.status === 204 && clientCount() === before + 2, "off-allowlist source → 204, dropped, no row");
  const noMessage = await post({ source: "window", stack: "st" });
  check(noMessage.status === 204 && clientCount() === before + 2, "missing message → 204, dropped, no row");
  const nonObject = await post(["not", "an", "object"]);
  check(nonObject.status === 204 && clientCount() === before + 2, "non-object JSON body → 204, dropped, no row");

  const withExtras = await post({
    message: "extras boom",
    source: "unhandledrejection",
    route: "/practice/fi2?session=ROUTESECRET#top",
    email: "extra@pdtest.invalid",
    token: "tok_should_never_store",
    note: "member free text should never store",
    userId: "audit-user-9",
  });
  check(withExtras.status === 204, "report carrying extra fields → 204");
  const extraRow = readStore().clientErrors.at(-1);
  const CE_KEYS = new Set(["id", "createdAt", "message", "stack", "route", "buildId", "digest", "source"]);
  check(extraRow && Object.keys(extraRow).every((k) => CE_KEYS.has(k)), "stored row key census: allowlist fields ONLY (email/token/note/userId dropped)");
  check(extraRow && extraRow.route === "/practice/fi2", "route with query + hash is stored pathname-only");
  const wholeFile = fs.readFileSync(STORE, "utf8");
  check(
    !wholeFile.includes("ROUTESECRET") && !wholeFile.includes("tok_should_never_store") && !wholeFile.includes("extra@pdtest.invalid"),
    "no extra-field value appears anywhere in the store file",
  );
} finally {
  delete process.env.PD_OBSERVABILITY_PATH;
  rmSync(work, { recursive: true, force: true });
}

console.log(`\nremediation-observability-audit: ${passed} passed, ${failed} failed`);
if (failures.length) {
  console.log("failures:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
