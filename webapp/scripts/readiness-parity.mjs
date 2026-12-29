#!/usr/bin/env node
/**
 * Step 0 parity proof: lib/readiness.server.ts (the server port) vs the
 * static app's PDReadiness.compute (files/app/app.js) on recorded run sets.
 *
 * Compares verdict, last-3 average, weakest domain, and per-domain mastery.
 * The app's store shape ({runs:[{mode,pct,domains:{name:[r,t]},paused}]})
 * is converted to AttemptRecord[] (the server's shape). A paused Exam Sim
 * exists in the app store but is excluded from its measured set; on the
 * server such a run is never graded and never stored — the conversion
 * drops it, which is exactly the production correspondence.
 *
 * Usage: node scripts/readiness-parity.mjs   (exit 1 on any mismatch)
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP_JS = path.resolve(WEBAPP, "..", "files", "app", "app.js");

// --- compile the port standalone -------------------------------------------
const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "pd-readiness-"));
execFileSync(
  path.join(WEBAPP, "node_modules", ".bin", "tsc"),
  [
    "lib/readiness.server.ts",
    "--outDir", outDir,
    "--module", "commonjs",
    "--target", "es2022",
    "--moduleResolution", "node",
    "--skipLibCheck",
  ],
  { cwd: WEBAPP, stdio: "pipe" },
);
const port = await import(path.join(outDir, "readiness.server.js"));

// --- extract the app's PDReadiness verbatim --------------------------------
const appSrc = fs.readFileSync(APP_JS, "utf8");
const start = appSrc.indexOf("const PDReadiness = {");
if (start < 0) throw new Error("PDReadiness not found in app.js");
const end = appSrc.indexOf("\n};", start);
const pdReadinessSrc = appSrc.slice(start, end + 3);

function appCompute(storeRuns) {
  const store = { runs: storeRuns };
  const PDStore = {
    load: () => store,
    bestPct: () => storeRuns.reduce((m, r) => Math.max(m, r.pct), 0),
  };
  const PDReadiness = new Function("PDStore", `${pdReadinessSrc}\nreturn PDReadiness;`)(PDStore);
  return PDReadiness.compute(store);
}

// --- conversions ------------------------------------------------------------
function toAttempts(storeRuns) {
  return storeRuns
    .filter((r) => !(r.paused && r.mode === "Exam Sim")) // never graded server-side
    .map((r, i) => ({
      id: `parity-${i}`,
      userId: "parity",
      cert: "fi2",
      mode: r.mode === "Exam Sim" ? "sim" : "system",
      total: Object.values(r.domains ?? {}).reduce((a, v) => a + v[1], 0),
      correct: Object.values(r.domains ?? {}).reduce((a, v) => a + v[0], 0),
      pct: r.pct,
      scaledScore: null,
      domainScores: Object.entries(r.domains ?? {}).map(([domain, v]) => ({
        domain,
        correct: v[0],
        total: v[1],
        pct: v[1] ? Math.round((100 * v[0]) / v[1]) : 0,
      })),
      createdAt: new Date(Date.UTC(2026, 0, 1 + i)).toISOString(),
    }));
}

// --- recorded run sets -------------------------------------------------------
const D = (name, r, t) => [name, [r, t]];
function run(mode, pct, domains, paused = false) {
  return { mode, pct, domains: Object.fromEntries(domains), paused };
}
const A = "Administration";
const B = "Field Inspection";
const C = "Plans Review";

const CASES = [
  ["no runs", []],
  ["one run", [run("Member Sprint", 40, [D(A, 2, 5), D(B, 3, 5)])]],
  [
    "two runs (Early days)",
    [run("Member Sprint", 60, [D(A, 3, 5)]), run("Member Sprint", 80, [D(A, 4, 5)])],
  ],
  [
    "on pass pace",
    [
      run("Exam System", 80, [D(A, 8, 10), D(B, 8, 10)]),
      run("Exam System", 76, [D(A, 7, 10), D(B, 9, 10)]),
      run("Exam System", 84, [D(A, 9, 10), D(B, 7, 10)]),
    ],
  ],
  [
    "close — one domain dragging",
    [
      run("Exam System", 90, [D(A, 5, 10), D(B, 13, 14)]),
      run("Exam System", 88, [D(A, 5, 10), D(B, 13, 14)]),
      run("Exam System", 86, [D(A, 6, 10), D(B, 12, 14)]),
    ],
  ],
  [
    "not yet",
    [
      run("Exam System", 50, [D(A, 5, 10), D(B, 5, 10)]),
      run("Exam System", 55, [D(A, 6, 10), D(B, 5, 10)]),
      run("Exam System", 60, [D(A, 5, 10), D(B, 7, 10)]),
    ],
  ],
  [
    "paused sim excluded from measured",
    [
      run("Exam System", 90, [D(A, 9, 10)]),
      run("Exam Sim", 10, [D(A, 1, 10)], true), // paused — practice only
      run("Exam System", 92, [D(A, 9, 10)]),
    ],
  ],
  [
    "five runs — last 3 rule",
    [
      run("Exam System", 30, [D(A, 3, 10), D(C, 3, 10)]),
      run("Exam System", 35, [D(A, 4, 10), D(C, 3, 10)]),
      run("Exam System", 80, [D(A, 8, 10), D(C, 8, 10)]),
      run("Exam System", 82, [D(A, 8, 10), D(C, 9, 10)]),
      run("Exam System", 78, [D(A, 7, 10), D(C, 9, 10)]),
    ],
  ],
];

let failures = 0;
for (const [name, storeRuns] of CASES) {
  const app = appCompute(storeRuns);
  const srv = port.readinessForCert(toAttempts(storeRuns), "fi2");
  const appDomains = Object.fromEntries(app.domains.map((d) => [d.d, d.pct]));
  const srvDomains = Object.fromEntries(srv.domains.map((d) => [d.domain, d.pct]));
  const checks = [
    ["verdict", app.verdict, srv.verdict],
    ["avg3", app.avg3, srv.last3Avg],
    ["weakest", app.weakest?.d ?? null, srv.weakest?.domain ?? null],
    ["domains", JSON.stringify(appDomains), JSON.stringify(srvDomains)],
  ];
  const bad = checks.filter(([, a, b]) => a !== b);
  if (bad.length) {
    failures++;
    console.log(`FAIL ${name}: ${bad.map(([k, a, b]) => `${k} app=${a} server=${b}`).join("; ")}`);
  } else {
    console.log(`PASS ${name} — verdict "${srv.verdict}", avg3 ${srv.last3Avg}, weakest ${srv.weakest?.domain ?? "—"}`);
  }
}
console.log(failures ? `\n${failures} parity failure(s)` : "\nPARITY: all cases match PDReadiness.");
process.exit(failures ? 1 : 0);
