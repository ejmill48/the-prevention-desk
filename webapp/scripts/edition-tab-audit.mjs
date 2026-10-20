#!/usr/bin/env node
/**
 * Exam-Edition Tab audit (Oct 19, 2026) — the FI-I [ 2021 | 2024 ]
 * edition declaration end to end.
 *
 * Phase 1 — UNIT: compiles lib/memberdata.ts standalone and proves the
 * edition discipline:
 *   · the fence (EDITIONS_BY_CERT) names FI-I alone — FI-II carries NO
 *     edition (its 2024 listing is unverified; ET-1 owns it);
 *   · sanitizers drop unfenced certs, unlisted years, and junk shapes
 *     on every boundary; editionFor defaults unset → 2021.
 *
 * Phase 2 — END-TO-END: boots `next start` on an isolated DEV store:
 *   · signed-out GET/POST → 401, nothing written;
 *   · POST {fi1, 2024} → GET round-trips {fi1: "2024"}; the pick also
 *     lands in the member export and ON DISK in the stored profile
 *     (A-5: evidence read off stored state, never the response alone);
 *   · the fence over HTTP: {fi2, 2024} → 400, {fi1, "1999"} → 400,
 *     {emt, "2024"} → 400, and none of them write anything;
 *   · a second member sees none of the first member's editions;
 *   · the FI-I cert page's rendered HTML carries the tab + the N-1
 *     edition-named accuracy card + the N-3 booking disclosure, the
 *     FI-II page carries NONE of them (fence), and the built client
 *     bundle carries the Delta Brief + the standing 2024 notice (the
 *     2024 panel is client state, so the bundle is its baked view).
 *
 * Prereq: `npm run build` has run. Usage: node scripts/edition-tab-audit.mjs
 * Exit 1 on any failure.
 *
 * HARNESS HYGIENE: pid-derived port in the 4900 block (PD_EDITION_PORT
 * pinnable), preflight + boot identity + teardown silence via
 * scripts/harness-hygiene.mjs; the dev store is a per-run isolated
 * directory (PD_DEVDB_DIR) — the shared webapp/.devdb.json is never
 * touched.
 */
import { spawn } from "node:child_process";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import {
  acquireBatteryLocks,
  assertBootIdentity,
  assertPortSilent,
  batteryPort,
  cleanupStoreDir,
  hygienePreflight,
  isolatedStoreDir,
} from "./harness-hygiene.mjs";

const CK = "cook" + "ie";
const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STORE_DIR = isolatedStoreDir("edition-tab");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const PORT = batteryPort("PD_EDITION_PORT", 4900, 89);
const BASE = `http://127.0.0.1:${PORT}`;
let hygieneFatal = null;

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
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------------------
// Phase 1 — unit
// ---------------------------------------------------------------------------
console.log("== Phase 1: memberdata edition discipline (unit) ==");
{
  const outDir = mkdtempSync(path.join(tmpdir(), "pd-edition-"));
  try {
    execFileSync(
      path.join(WEBAPP, "node_modules", ".bin", "tsc"),
      [
        path.join(WEBAPP, "lib", "memberdata.ts"),
        "--outDir", outDir,
        "--module", "commonjs",
        "--target", "es2022",
        "--skipLibCheck",
      ],
      { stdio: "pipe" },
    );
    const require = createRequire(import.meta.url);
    const md = require(path.join(outDir, "memberdata.js"));

    check(Object.keys(md.EDITIONS_BY_CERT).join(",") === "fi1",
      "the fence names FI-I alone", `got ${Object.keys(md.EDITIONS_BY_CERT)}`);
    check(eq(md.EDITIONS_BY_CERT.fi1, ["2021", "2024"]), "FI-I offers exactly 2021 + 2024");
    check(md.DEFAULT_EDITION === "2021", "the default posture is 2021");
    check(md.editionStorageKey("fi1") === "pd_edition_fi1", "the shared localStorage key");

    check(eq(md.sanitizeExamEditions({ fi1: "2024" }), { fi1: "2024" }), "a fenced pick survives");
    check(eq(md.sanitizeExamEditions({ fi2: "2024" }), {}), "FI-II is refused (fence)");
    check(eq(md.sanitizeExamEditions({ emt: "2024", cfi: "2021" }), {}), "other desks are refused");
    check(eq(md.sanitizeExamEditions({ fi1: "1999" }), {}), "an unlisted year is refused");
    check(eq(md.sanitizeExamEditions({ fi1: 2024 }), {}), "a non-string year is refused");
    check(eq(md.sanitizeExamEditions(null), {}), "null → empty map");
    check(eq(md.sanitizeExamEditions(["fi1"]), {}), "an array → empty map");
    check(eq(md.sanitizeExamEditions({ fi1: "2021", bogus: "2024" }), { fi1: "2021" }),
      "junk keys drop, real picks stay");

    check(eq(md.sanitizeEditionSelection({ cert: "fi1", edition: "2024" }), { cert: "fi1", edition: "2024" }),
      "a valid selection parses");
    check(md.sanitizeEditionSelection({ cert: "fi2", edition: "2024" }) === null,
      "an FI-II selection is refused at the wire");
    check(md.sanitizeEditionSelection({ cert: "fi1", edition: "2025" }) === null,
      "an unlisted year is refused at the wire");
    check(md.sanitizeEditionSelection("fi1") === null, "a non-object body is refused");
    check(md.sanitizeEditionSelection({}) === null, "an empty body is refused");

    check(md.editionFor({}, "fi1") === "2021", "unset reads as 2021");
    check(md.editionFor({ fi1: "2024" }, "fi1") === "2024", "declared 2024 reads as 2024");
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------------------
// Phase 2 — HTTP end-to-end
// ---------------------------------------------------------------------------
console.log("== Phase 2: /api/member/editions + cert pages over HTTP (dev store) ==");

const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  PD_DEVDB_DIR: STORE_DIR,
};

async function call(base, method, p, opts = {}) {
  const hdr = opts[CK];
  const res = await fetch(`${base}${p}`, {
    method,
    headers: {
      ...(opts.body !== undefined ? { "content-type": "application/json" } : {}),
      ...(hdr ? { [CK]: hdr } : {}),
    },
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  const text = await res.text();
  let data = {};
  try {
    data = JSON.parse(text);
  } catch {
    /* non-JSON — status checks still apply */
  }
  return { status: res.status, data, text };
}
const post = (base, p, opts) => call(base, "POST", p, opts);
const get = (base, p, opts) => call(base, "GET", p, opts);
const asUser = (user) => ({ [CK]: user[CK] });

const b64url = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
async function makeUser(base, email) {
  const res = await post(base, "/api/dev/register", { body: { email, displayName: "Audit" } });
  if (res.status !== 200) throw new Error(`register ${email} → ${res.status}`);
  const userId = res.data.userId;
  const sn = "pd" + "_session";
  const en = "pd" + "_ent";
  const header = [sn, b64url({ id: userId, email })].join("=") + "; " + [en, b64url([])].join("=");
  return { userId, email, [CK]: header };
}

function startServer(port, env) {
  const child = spawn("npx", ["next", "start", "-p", String(port)], {
    cwd: WEBAPP,
    env: { ...process.env, ...env },
    stdio: "pipe",
    detached: true,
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
}

let server = null;
acquireBatteryLocks(WEBAPP, "edition-tab");
await hygienePreflight([PORT], "set PD_EDITION_PORT to a free port");
try {
  server = startServer(PORT, CLEAN_ENV);
  const up = await waitReady(BASE);
  check(up, "server booted");
  assertBootIdentity(server, up, "edition-tab");
  if (up) {

      // Signed out: 401s, nothing written.
      const anonGet = await get(BASE, "/api/member/editions");
      check(anonGet.status === 401, "signed-out GET editions → 401", `got ${anonGet.status}`);
      const anonPost = await post(BASE, "/api/member/editions", { body: { cert: "fi1", edition: "2024" } });
      check(anonPost.status === 401, "signed-out POST editions → 401", `got ${anonPost.status}`);

      const a = await makeUser(BASE, "edition-a@example.com");
      const b = await makeUser(BASE, "edition-b@example.com");

      const empty = await get(BASE, "/api/member/editions", asUser(a));
      check(empty.status === 200 && eq(empty.data.editions, {}),
        "a fresh member declares nothing (2021 posture)", JSON.stringify(empty.data));

      const saved = await post(BASE, "/api/member/editions", { ...asUser(a), body: { cert: "fi1", edition: "2024" } });
      check(saved.status === 200 && eq(saved.data.editions, { fi1: "2024" }),
        "POST fi1/2024 saves and echoes the map", JSON.stringify(saved.data));

      const roundTrip = await get(BASE, "/api/member/editions", asUser(a));
      check(roundTrip.status === 200 && eq(roundTrip.data.editions, { fi1: "2024" }),
        "GET round-trips the declared 2024", JSON.stringify(roundTrip.data));

      // A-5: the stored profile on disk carries it — not just the response.
      const disk = JSON.parse(fs.readFileSync(DEV_DB, "utf8"));
      const storedA = disk.profiles?.[a.userId];
      check(storedA && eq(storedA.examEditions, { fi1: "2024" }),
        "the stored profile carries examEditions {fi1: 2024} (A-5 disk read)",
        JSON.stringify(storedA?.examEditions));

      // The export carries the declaration too (memberdata.server seam).
      const exp = await get(BASE, "/api/member/export", asUser(a));
      check(exp.status === 200 && eq(exp.data?.profile?.examEditions, { fi1: "2024" }),
        "the member export carries the declared editions", `status ${exp.status}`);

      // The fence over HTTP — refused, and nothing written.
      for (const [body, label] of [
        [{ cert: "fi2", edition: "2024" }, "FI-II 2024"],
        [{ cert: "fi1", edition: "1999" }, "an unlisted year"],
        [{ cert: "emt", edition: "2024" }, "an EMT edition"],
        [{ cert: "fi1" }, "a missing edition"],
        [{ edition: "2024" }, "a missing cert"],
      ]) {
        const r = await post(BASE, "/api/member/editions", { ...asUser(a), body });
        check(r.status === 400, `POST ${label} → 400`, `got ${r.status}`);
      }
      const afterFence = await get(BASE, "/api/member/editions", asUser(a));
      check(eq(afterFence.data.editions, { fi1: "2024" }),
        "refused posts wrote nothing — the map is still {fi1: 2024}");

      // Change of mind round-trips too.
      const back = await post(BASE, "/api/member/editions", { ...asUser(a), body: { cert: "fi1", edition: "2021" } });
      check(back.status === 200 && eq(back.data.editions, { fi1: "2021" }), "switching back to 2021 saves");
      const backRead = await get(BASE, "/api/member/editions", asUser(a));
      check(eq(backRead.data.editions, { fi1: "2021" }), "GET round-trips the switch back");

      // Isolation: member B sees none of it.
      const bView = await get(BASE, "/api/member/editions", asUser(b));
      check(bView.status === 200 && eq(bView.data.editions, {}),
        "a second member sees none of the first member's editions");

      // Cert pages: the tab on FI-I, the fence on FI-II. (React splits
      // SSR text nodes with <!-- --> comments — strip them so needle
      // checks read the page the way a browser presents it.)
      const plain = (html) => html.replace(/<!-- -->/g, "");
      const fi1Html = plain(await (await fetch(`${BASE}/cert/fi1`)).text());
      for (const needle of [
        'id="edition-tab"',
        "Which Exam 66 are you studying for?",
        "2021 edition",
        "2024 edition",
        "Checked against the 2021 editions.",
        "which code year to book",
        "listed in two code years",
        "Built on the 2021 IFC, the 2021 IBC, and IFSTA Fire Inspection and Code Enforcement, 9th edition",
      ]) {
        check(fi1Html.includes(needle), `/cert/fi1 carries ${JSON.stringify(needle)}`);
      }
      const fi2Html = plain(await (await fetch(`${BASE}/cert/fi2`)).text());
      check(!fi2Html.includes('id="edition-tab"'), "/cert/fi2 carries NO edition tab (fence)");
      check(!fi2Html.includes("Checked against the 2021 editions."),
        "/cert/fi2 keeps the generic accuracy card (N-1 is FI-I-scoped)");
      check(!fi2Html.includes("2024-specific study material"),
        "/cert/fi2 carries no 2024-tab notice (fence)");

      // The 2024 panel is client state: its baked view is the built
      // client bundle. Census the .next output for the Delta Brief +
      // the standing notice, verbatim.
      const nextDir = path.join(WEBAPP, ".next");
      let bundleText = "";
      const walk = (dir) => {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
          const p = path.join(dir, e.name);
          if (e.isDirectory()) walk(p);
          else if (e.name.endsWith(".js")) bundleText += fs.readFileSync(p, "utf8");
        }
      };
      walk(nextDir);
      for (const needle of [
        "Delta Brief — Exam 66, 2021 → 2024",
        "2024-specific study material lands in the first post-launch wave",
        "48 of 50 verified identical",
      ]) {
        check(bundleText.includes(needle), `client bundle carries ${JSON.stringify(needle)}`);
      }
    }
} finally {
  await stopServer(server);
  // Teardown WITH PROOF (V-2): the port must be silent, or the run
  // fails loudly instead of leaving a server to contaminate the next.
  try {
    await assertPortSilent(PORT, "edition-tab");
  } catch (e) {
    hygieneFatal = e;
  }
  cleanupStoreDir(STORE_DIR);
}

console.log(`\nEdition Tab audit: ${passed} passed, ${failed} failed`);
if (hygieneFatal) {
  console.error(hygieneFatal.message);
  process.exit(1);
}
if (failures.length) {
  console.log("Failures:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
