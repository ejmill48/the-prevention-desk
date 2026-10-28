#!/usr/bin/env node
/**
 * Remediation F-W3 exercise (Error Hunt Lane 3 F-W3 cure, Oct 22,
 * 2026) — the Resume Builder's load-failure honesty, on both faces
 * (app/profile/resume/page.tsx and .../export/page.tsx).
 *
 * The defect: a FAILED load rendered the empty document as if it
 * were the member's resume — in the editor, a later save overwrote
 * the stored resume with the blank one; in export, a blank page
 * could print as the member's resume. The cure: load failure is a
 * distinct state (panel + retry), the editor/export stay unreachable
 * until a load succeeds, and the distinction is sound because the
 * API returns 200-with-the-empty-document ONLY for a member who
 * never saved.
 *
 * Exercise shape (the estate's F-W1 precedent — no headless browser
 * exists on this VM, so client behavior is proven by a labelled
 * source census of the wiring + the served/API legs below):
 *   A. CENSUS, per page: loadError/loadRound state · both failure
 *      triggers wired (non-OK response AND thrown fetch set the
 *      error) · the load effect re-runs on loadRound (retry is
 *      real) · the failure branch renders the honest panel + retry
 *      and contains NO save/print path · the failure branch returns
 *      BEFORE the editor/export render in source order.
 *   B. SERVED: both pages answer 200 signed-out (the door renders;
 *      no 500 off the cured branches) on a production build.
 *   C. API CONTRACT: a fresh member's GET /api/career/resume is 200
 *      with a document (never-saved is a success state), and a
 *      signed-out GET is 401 — so on the client, non-OK can only
 *      mean failure, which is what makes the cure's distinction
 *      sound.
 *   D. SHIPPED: the failure copy is present in the built client
 *      chunks (the branch ships; it is not source-only).
 *
 * Prereq: `npm run build` has run. Usage:
 *   node scripts/remediation-resume-load-failure.mjs (exit 1 on failure)
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 6100 + (process.pid % 80);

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

console.log("== A — wiring census (both faces)");
const PAGES = [
  {
    name: "resume editor",
    file: "app/profile/resume/page.tsx",
    forbiddenInFailureBranch: ["onSave", "method: \"PUT\"", "onDelete", "onReview"],
    editorMarker: "<form onSubmit={onSave}>",
  },
  {
    name: "resume export",
    file: "app/profile/resume/export/page.tsx",
    forbiddenInFailureBranch: ["function print(", "window.print"],
    // The document render proper: only reachable with a non-null doc,
    // after every early return. (The print() helper is DEFINED above
    // the branches; what matters is that no render path reaches the
    // document from the failure state.)
    editorMarker: "const o = doc.outline;",
  },
];
for (const page of PAGES) {
  const src = fs.readFileSync(path.join(WEBAPP, page.file), "utf8");
  check(/const \[loadError, setLoadError\] = useState\(false\)/.test(src) &&
        /const \[loadRound, setLoadRound\] = useState\(0\)/.test(src),
    `${page.name}: loadError + loadRound state exist`);
  check((src.match(/setLoadError\(true\)/g) ?? []).length >= 2,
    `${page.name}: BOTH failure triggers set the error (non-OK response + thrown fetch)`,
    `sites=${(src.match(/setLoadError\(true\)/g) ?? []).length}`);
  check(/\}, \[user, loadRound\]\);/.test(src),
    `${page.name}: the load effect depends on loadRound — retry re-runs the load`);
  const branchStart = src.indexOf("if (!doc && loadError)");
  check(branchStart >= 0, `${page.name}: the failure branch exists`);
  // The branch's true extent: up to the next top-level branch (the
  // still-loading return), not a fixed window — a fixed window would
  // run past the branch into the save handlers defined below it and
  // report reachability that does not exist.
  const branchEnd = branchStart >= 0 ? src.indexOf("\n  if (!doc)", branchStart) : -1;
  const branch = branchStart >= 0 ? src.slice(branchStart, branchEnd > branchStart ? branchEnd : branchStart + 2600) : "";
  check(branch.includes("couldn&apos;t be loaded just now") && branch.includes("not an empty resume"),
    `${page.name}: the panel copy is honest (a hiccup, not an empty resume)`);
  check(branch.includes("Try loading it again") && branch.includes("setLoadRound((r) => r + 1)"),
    `${page.name}: the panel's retry clears the error and bumps loadRound`);
  check(page.forbiddenInFailureBranch.every((s) => !branch.includes(s)),
    `${page.name}: NO save/print path is reachable inside the failure branch`,
    page.forbiddenInFailureBranch.filter((s) => branch.includes(s)).join(", "));
  const editorAt = src.indexOf(page.editorMarker);
  check(editorAt > branchStart && branchStart >= 0,
    `${page.name}: the failure branch returns BEFORE the editor/export render in source order`);
}

console.log("\n== D — the failure copy ships in the built chunks");
{
  const chunksDir = path.join(WEBAPP, ".next", "static", "chunks");
  let hits = 0;
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith(".js") && fs.readFileSync(p, "utf8").includes("be loaded just now")) hits += 1;
    }
  };
  if (fs.existsSync(chunksDir)) walk(chunksDir);
  check(hits >= 1, "built client chunks contain the failure panel copy", `files=${hits}`);
}

// --- served legs ------------------------------------------------------------
function cleanEnv(extra) {
  const env = { ...process.env };
  for (const k of [
    "PD_DEV_ROUTES", "PD_DEV_GRANT_SECRET", "PD_DEVDB_DIR",
    "NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY", "GATE_ENABLED", "GATE_PASSWORD",
  ]) delete env[k];
  return { ...env, ...extra };
}
const storeDir = fs.mkdtempSync(path.join(os.tmpdir(), "pd-resume-exercise-"));
const child = spawn("npx", ["next", "start", "-p", String(PORT)], {
  cwd: WEBAPP,
  env: cleanEnv({ PD_DEVDB_DIR: storeDir, PD_DEV_ROUTES: "1", PD_DEV_GRANT_SECRET: "resume-exercise", GATE_ENABLED: "0" }),
  stdio: "pipe",
  detached: true,
});
let output = "";
child.stdout.on("data", (d) => (output += String(d)));
child.stderr.on("data", (d) => (output += String(d)));
const base = `http://127.0.0.1:${PORT}`;
try {
  let up = false;
  for (let i = 0; i < 90 && !up; i++) {
    try { const r = await fetch(`${base}/`); if (r.status < 500) up = true; } catch { /* not up */ }
    if (!up) await sleep(1000);
  }
  check(up, "server boots on the production build");
  if (!up) throw new Error(`server never came up:\n${output.slice(-600)}`);

  console.log("\n== B — served pages (signed-out door, no 500)");
  for (const p of ["/profile/resume", "/profile/resume/export"]) {
    const r = await fetch(`${base}${p}`);
    check(r.status === 200, `GET ${p} → 200`, `got ${r.status}`);
  }

  console.log("\n== C — the API contract the cure's distinction stands on");
  const regRes = await fetch(`${base}/api/dev/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "resume-exercise@pdtest.invalid", displayName: "Resume Exercise" }),
  });
  const reg = await regRes.json();
  check(regRes.status === 200 && !!reg.userId, "dev register → 200", `got ${regRes.status}`);
  const cookie = "pd_session=" + Buffer.from(
    JSON.stringify({ id: reg.userId, email: "resume-exercise@pdtest.invalid" }), "utf8",
  ).toString("base64url");
  const fresh = await fetch(`${base}/api/career/resume`, { headers: { cookie } });
  const freshBody = await fresh.json().catch(() => ({}));
  check(fresh.status === 200 && typeof freshBody.doc === "object" && freshBody.doc !== null,
    "fresh member: GET resume → 200 WITH a document (never-saved is a success state)",
    `got ${fresh.status}`);
  const anon = await fetch(`${base}/api/career/resume`);
  check(anon.status === 401, "signed-out: GET resume → 401 (non-OK can only mean failure)",
    `got ${anon.status}`);
} finally {
  try { process.kill(-child.pid, "SIGTERM"); } catch { /* already gone */ }
  await sleep(900);
  try { process.kill(-child.pid, "SIGKILL"); } catch { /* already gone */ }
  let silent = false;
  for (let i = 0; i < 10 && !silent; i++) {
    try { await fetch(`${base}/`, { signal: AbortSignal.timeout(500) }); }
    catch { silent = true; }
    if (!silent) await sleep(300);
  }
  check(silent, "teardown: the booted port went silent");
  fs.rmSync(storeDir, { recursive: true, force: true });
}

console.log(`\n== RESULT: ${passed} passed, ${failed} failed`);
if (failures.length) {
  console.log("Failures:");
  for (const f of failures) console.log(`  - ${f}`);
}
process.exit(failed ? 1 : 0);
