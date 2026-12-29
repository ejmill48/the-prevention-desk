#!/usr/bin/env node
/**
 * Rank 8 — Profile / Library wave audit (VDOC-1/2/4/5 + MDOC-8 + TDOC-9).
 *
 * Two phases:
 *
 *  1. UNIT — compiles lib/memberdata.ts + lib/reviewed.ts (which pull
 *     lib/library.ts and its pure graph) standalone and proves the
 *     honesty discipline every layer shares:
 *       · durationFromDwell sums ONLY graded ids, caps per-question
 *         and per-run, and returns null (unmeasured) for junk/absent
 *         dwell — a figure that can't be sourced is never made;
 *       · practiceTimeSummary sums only measured attempts;
 *       · favorite keys validate against the real catalog;
 *       · member-date input sanitizes (bad kind/date/name refused);
 *       · reminder states sit on the right side of the 30-day line;
 *       · every BANK_REVIEWS entry is a real, dated, sourced review
 *         event, and the catalog attaches a review ONLY to
 *         bank-backed items of certs that have one;
 *       · the catalog search finds a real item by a domain term.
 *
 *  2. END-TO-END — boots `next start` on the DEV store and proves the
 *     account contract over HTTP:
 *       · signed-out favorites/dates/export-request → 401, nothing written;
 *       · favorites persist across a fresh session, are owner-private
 *         (a second member sees none and cannot remove the owner's),
 *         bogus keys are refused, delete works;
 *       · member dates CRUD with the same isolation (cross-member
 *         delete is a 404 and the owner's row survives);
 *       · a graded run WITH a dwell map lands its measured duration
 *         on the attempt; a run WITHOUT dwell stays unmeasured;
 *       · export is BY-REQUEST only (Phase 2 Lane C repoint, Oct 22,
 *         2026): the former GET /api/member/export download payload was
 *         abolished by the Oct 20 boundary (export is a by-request
 *         right, fulfilled by hand through HereToHelp — Account
 *         Deletion Spec §4, B-X2). The export-request route records a
 *         request and reads back the member's own latest, and NEVER
 *         returns member data — proven by a byte census over its
 *         responses (no sampled stem, explanation, or key-shaped
 *         field, and no data payload keys), and by isolation (the
 *         second member's latest request is null, then their own);
 *       · /library renders its address + account pitch signed-out and
 *         leaks zero bank stems;
 *       · account deletion purges the member's favorites and dates
 *         from the dev store (no resurrection on re-register);
 *       · the dev DB on disk holds exactly owner-keyed rows.
 *
 * Prereq: `npm run build` has run. Usage: node scripts/profile-library-audit.mjs
 * Exit 1 on any failure.
 *
 * HARNESS HYGIENE (Battery Hardening, V-2 lineage — see
 * scripts/harness-hygiene.mjs): the port is unique per run (pid-derived
 * in the 4600 block, PD_PROFILE_PORT pinnable); a preflight refuses to
 * run on an occupied port; boot identity is asserted; teardown PROVES
 * the port went silent. The dev store is a per-run isolated directory
 * (PD_DEVDB_DIR) — the shared webapp/.devdb.json is never touched.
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
// Per-run isolated store dir (harness hygiene).
const STORE_DIR = isolatedStoreDir("profile-library");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const PORT = batteryPort("PD_PROFILE_PORT", 4600, 97);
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
console.log("== Phase 1: memberdata / reviewed / library unit ==");
{
  const outDir = mkdtempSync(path.join(tmpdir(), "pd-profilelib-"));
  try {
    execFileSync(
      path.join(WEBAPP, "node_modules", ".bin", "tsc"),
      [
        path.join(WEBAPP, "lib", "memberdata.ts"),
        path.join(WEBAPP, "lib", "reviewed.ts"),
        "--outDir", outDir,
        "--module", "commonjs",
        "--target", "es2022",
        "--skipLibCheck",
      ],
      { stdio: "pipe" },
    );
    const require = createRequire(import.meta.url);
    const md = require(path.join(outDir, "memberdata.js"));
    const rv = require(path.join(outDir, "reviewed.js"));
    const lib = require(path.join(outDir, "library.js"));

    // VDOC-1 — dwell → duration discipline
    const graded = new Set(["q1", "q2", "q3"]);
    check(
      md.durationFromDwell({ q1: 120.4, q2: 60 }, graded) === 180,
      "duration sums graded dwell (rounded)",
      `got ${md.durationFromDwell({ q1: 120.4, q2: 60 }, graded)}`,
    );
    check(
      md.durationFromDwell({ q1: 30, "not-graded": 9999 }, graded) === 30,
      "ungraded ids cannot inflate the figure",
    );
    check(
      md.durationFromDwell({ q1: 99999 }, graded) === 3600,
      "per-question dwell capped at 1 h (idle time is not practice)",
    );
    check(
      md.durationFromDwell({ q1: 3600, q2: 3600, q3: 3600 }, graded) === 10800,
      "three honest hours sum plainly",
    );
    check(md.durationFromDwell(null, graded) === null, "absent dwell → unmeasured (null)");
    check(md.durationFromDwell({ q1: -5, q2: "x" }, graded) === null, "junk dwell → unmeasured");
    check(md.durationFromDwell({}, graded) === null, "empty dwell → unmeasured");

    const attempts = [
      { durationSeconds: 600 },
      { durationSeconds: null },
      { durationSeconds: 300 },
      { durationSeconds: 0 },
    ];
    const sum = md.practiceTimeSummary(attempts);
    check(sum.totalSeconds === 900 && sum.timedRuns === 2, "practice time sums ONLY measured runs");
    check(md.formatDuration(3661) === "1 h 1 min", "formatDuration hours+minutes");
    check(md.formatDuration(540) === "9 min", "formatDuration minutes");
    check(md.formatDuration(35) === "35 sec", "formatDuration seconds");

    // VDOC-2 — favorites + catalog
    check(lib.LIBRARY_KEYS.has("product:fi2-guide"), "catalog carries real product keys");
    check(md.sanitizeFavoriteKey("product:fi2-guide") === "product:fi2-guide", "real key validates");
    check(md.sanitizeFavoriteKey("product:nope") === null, "invented key refused");
    check(md.sanitizeFavoriteKey(42) === null, "non-string key refused");

    const catalog = lib.buildLibraryCatalog({ emt: ["Trauma emergencies"] });
    const emtSample = catalog.find((i) => i.key === "sample:emt");
    check(
      emtSample && emtSample.terms.includes("Trauma emergencies"),
      "domain terms ride the catalog as search terms",
    );
    const byDomain = lib.filterLibrary(catalog, new Set(), {
      query: "trauma",
      cert: "all",
      type: "all",
      favoritesOnly: false,
    });
    check(
      byDomain.some((i) => i.key === "sample:emt"),
      "search finds the EMT sample by a domain term",
    );
    const fi2Only = lib.filterLibrary(catalog, new Set(), {
      query: "",
      cert: "fi2",
      type: "all",
      favoritesOnly: false,
    });
    check(
      fi2Only.length > 0 && fi2Only.every((i) => i.cert === "fi2"),
      "cert filter is exact",
    );
    const favsOnly = lib.filterLibrary(catalog, new Set(["sample:emt"]), {
      query: "",
      cert: "all",
      type: "all",
      favoritesOnly: true,
    });
    check(favsOnly.length === 1 && favsOnly[0].key === "sample:emt", "favorites-only filter pins the starred item");

    // VDOC-4 — review dates: sourced, and only on bank-backed items
    const entries = Object.entries(rv.BANK_REVIEWS);
    check(entries.length === 6, "all six live banks carry a review entry", `got ${entries.length}`);
    check(
      entries.every(([, r]) => /^\d{4}-\d{2}-\d{2}$/.test(r.date) && r.event.length > 10 && r.record.includes(".md")),
      "every review entry is dated, described, and sourced to a record",
    );
    const guide = catalog.find((i) => i.key === "product:emt-guide");
    const system = catalog.find((i) => i.key === "product:emt-system");
    check(guide && !guide.bankReview, "guide prose carries NO review date (no per-guide review record)");
    check(system && system.bankReview && system.bankReview.date === "2026-10-17", "EMT system carries Eric's Oct 17 pass date");

    // Hunt #4 H4-04 — the Exam Room Kits cover their cert's guide +
    // system (+ the guide's full-deck item) in the library's own access
    // resolution: a Kit owner must never read "Not yet yours" over the
    // guide the Kit's price includes.
    const prod = require(path.join(outDir, "products.js"));
    for (const [kit, cert] of [["fi2-exam-room-kit", "fi2"], ["ff1-exam-room-kit", "ff1"]]) {
      const owned = new Set([kit]);
      const kitName = prod.productBySlug(kit).name;
      check(lib.coveringSlug(`${cert}-guide`, owned) === kit, `${kit} covers its cert's guide (coveringSlug)`);
      check(lib.coveringSlug(`${cert}-system`, owned) === kit, `${kit} covers its cert's system (coveringSlug)`);
      const gAcc = lib.itemAccess(catalog.find((i) => i.key === `product:${cert}-guide`), owned, false);
      check(gAcc.has && gAcc.via === kitName, `${kit} owner's guide item resolves owned — via the Kit`);
      const sAcc = lib.itemAccess(catalog.find((i) => i.key === `product:${cert}-system`), owned, false);
      check(sAcc.has && sAcc.via === kitName, `${kit} owner's system item resolves owned — via the Kit`);
      const dAcc = lib.itemAccess(catalog.find((i) => i.key === `deck-full:${cert}`), owned, false);
      check(dAcc.has && dAcc.via === kitName, `${kit} owner's full-deck item resolves owned — via the Kit`);
      const noneAcc = lib.itemAccess(catalog.find((i) => i.key === `product:${cert}-guide`), new Set(), false);
      check(!noneAcc.has, `${kit}: a non-owner still reads the guide as not theirs (no over-grant)`);
    }

    // Hunt #4 H4-05 — All-Access library coverage is the pinned 12-packet
    // snapshot, never a catalog kind-filter: ladder rungs are not absorbed.
    check(
      eq([...lib.ALL_ACCESS_PACKET_SLUGS].sort(), [
        "cfi-guide", "cfi-system", "emt-guide", "emt-system", "ff1-guide", "ff1-system",
        "ff2-guide", "ff2-system", "fi1-guide", "fi1-system", "fi2-guide", "fi2-system",
      ].sort()),
      "ALL_ACCESS_PACKET_SLUGS is exactly the ruled 12 packets",
    );
    check(
      lib.coveringSlug("fi2-guide-upgrade", new Set(["all-access"])) === null,
      "All-Access does NOT absorb the fi2-guide-upgrade rung",
    );
    const lab = catalog.find((i) => i.key === "tool:lab");
    check(lab && !lab.bankReview, "the Lab carries NO review date (built ≠ reviewed)");

    // MDOC-8 — member-date discipline
    const goodDate = md.sanitizeMemberDateInput({ name: "  NFPA CFI  renewal ", kind: "certification", date: "2027-10-12" });
    check(goodDate && goodDate.name === "NFPA CFI renewal", "member date trims and keeps shape");
    check(md.sanitizeMemberDateInput({ name: "X", kind: "party", date: "2027-01-01" }) === null, "unknown kind refused");
    check(md.sanitizeMemberDateInput({ name: "X", kind: "certification", date: "12/01/2027" }) === null, "non-ISO date refused");
    check(md.sanitizeMemberDateInput({ name: "   ", kind: "training", date: "2027-01-01" }) === null, "blank name refused");
    check(md.reminderState("2026-10-18", "2026-10-18") === "soon", "today is inside the reminder window");
    check(md.reminderState("2026-11-17", "2026-10-18") === "soon", "30 days out still reminds");
    check(md.reminderState("2026-11-18", "2026-10-18") === "later", "31 days out is later");
    check(md.reminderState("2026-10-17", "2026-10-18") === "past", "yesterday reads past");
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------------------
// Phase 2 — HTTP end-to-end
// ---------------------------------------------------------------------------
console.log("== Phase 2: /api/member/* + grade dwell + export-request over HTTP (dev store) ==");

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
const put = (base, p, opts) => call(base, "PUT", p, opts);
const del = (base, p, opts) => call(base, "DELETE", p, opts);
const asUser = (user) => ({ [CK]: user[CK] });

const b64url = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
const stamp = Date.now();
async function makeUser(base, email, slugs = []) {
  const res = await post(base, "/api/dev/register", { body: { email, displayName: "Audit" } });
  if (res.status !== 200) throw new Error(`register ${email} → ${res.status}`);
  const userId = res.data.userId;
  const now = new Date().toISOString();
  const ents = slugs.map((productSlug, i) => ({
    id: `audit-p-${stamp}-${userId.slice(-6)}-${i}`,
    userId,
    productSlug,
    source: "purchase",
    orderId: `audit-order-p-${stamp}-${userId.slice(-6)}-${i}`,
    startsAt: now,
    expiresAt: null,
  }));
  const sn = "pd" + "_session";
  const en = "pd" + "_ent";
  const header = [sn, b64url({ id: userId, email })].join("=") + "; " + [en, b64url(ents)].join("=");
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
  await sleep(300);
}

function backup(p) {
  if (fs.existsSync(p)) {
    const bak = `${p}.profilelib-audit-bak`;
    fs.copyFileSync(p, bak);
    return bak;
  }
  return null;
}
function restore(p, bak) {
  if (bak) {
    fs.copyFileSync(bak, p);
    fs.unlinkSync(bak);
  } else if (fs.existsSync(p)) {
    fs.unlinkSync(p);
  }
}
const readDb = () => JSON.parse(fs.readFileSync(DEV_DB, "utf8"));

let server = null;
acquireBatteryLocks(WEBAPP, "profile-library");
await hygienePreflight([PORT], "set PD_PROFILE_PORT to a free port");
const devBak = backup(DEV_DB);
try {
  server = startServer(PORT, CLEAN_ENV);
  const up = await waitReady(BASE);
  check(up, "server boots on the dev store");
  assertBootIdentity(server, up, "profile-library");

  // --- signed-out posture: 401 everywhere, nothing written
  check((await get(BASE, "/api/member/favorites")).status === 401, "signed-out favorites GET → 401");
  check((await put(BASE, "/api/member/favorites", { body: { key: "sample:emt" } })).status === 401, "signed-out favorites PUT → 401");
  check((await get(BASE, "/api/member/dates")).status === 401, "signed-out dates GET → 401");
  check((await post(BASE, "/api/member/dates", { body: { name: "X", kind: "training", date: "2027-01-01" } })).status === 401, "signed-out dates POST → 401");
  check((await get(BASE, "/api/member/export-request")).status === 401, "signed-out export-request GET → 401");
  check((await post(BASE, "/api/member/export-request", { body: {} })).status === 401, "signed-out export-request POST → 401");

  const a = await makeUser(BASE, `plib-a-${stamp}@example.com`, ["fi2-system"]);
  const b = await makeUser(BASE, `plib-b-${stamp}@example.com`, []);

  // --- favorites: persist, isolate, validate
  const putFav = await put(BASE, "/api/member/favorites", { ...asUser(a), body: { key: "product:fi2-guide" } });
  check(putFav.status === 200 && putFav.data.favorites.includes("product:fi2-guide"), "owner stars a library item");
  await put(BASE, "/api/member/favorites", { ...asUser(a), body: { key: "sample:emt" } });
  const fresh = await get(BASE, "/api/member/favorites", asUser(a));
  check(
    eq([...fresh.data.favorites].sort(), ["product:fi2-guide", "sample:emt"]),
    "favorites persist across a fresh session read",
    JSON.stringify(fresh.data.favorites),
  );
  check((await put(BASE, "/api/member/favorites", { ...asUser(a), body: { key: "product:made-up" } })).status === 400, "invented favorite key refused (400)");
  const bFavs = await get(BASE, "/api/member/favorites", asUser(b));
  check(eq(bFavs.data.favorites, []), "second member's favorites are empty (isolation)");
  await del(BASE, `/api/member/favorites?key=${encodeURIComponent("product:fi2-guide")}`, asUser(b));
  const aAfterB = await get(BASE, "/api/member/favorites", asUser(a));
  check(aAfterB.data.favorites.includes("product:fi2-guide"), "another member's delete cannot touch the owner's favorites");
  const delFav = await del(BASE, `/api/member/favorites?key=${encodeURIComponent("sample:emt")}`, asUser(a));
  check(delFav.status === 200 && !delFav.data.favorites.includes("sample:emt"), "owner un-stars an item");

  // --- member dates: CRUD + isolation
  const postDate = await post(BASE, "/api/member/dates", {
    ...asUser(a),
    body: { name: "NFPA CFI renewal", kind: "certification", date: "2028-10-12" },
  });
  check(postDate.status === 200 && postDate.data.entry?.id, "owner adds a renewal date");
  const aDateId = postDate.data.entry.id;
  check((await post(BASE, "/api/member/dates", { ...asUser(a), body: { name: "X", kind: "party", date: "2028-01-01" } })).status === 400, "bad kind refused (400)");
  check((await post(BASE, "/api/member/dates", { ...asUser(a), body: { name: "X", kind: "training", date: "Jan 5" } })).status === 400, "bad date refused (400)");
  const bDates = await get(BASE, "/api/member/dates", asUser(b));
  check(eq(bDates.data.dates, []), "second member's calendar is empty (isolation)");
  check((await del(BASE, `/api/member/dates?id=${aDateId}`, asUser(b))).status === 404, "cross-member date delete → 404");
  const aDates = await get(BASE, "/api/member/dates", asUser(a));
  check(aDates.data.dates.some((d) => d.id === aDateId), "owner's date survives the cross-member delete attempt");

  // --- practice time: dwell lands on the attempt, honestly
  const emtBank = JSON.parse(fs.readFileSync(path.join(WEBAPP, "data", "questions", "emt.json"), "utf8"));
  // The graded sample set is the drawn 15 — take the ids from the served
  // sample page itself, exactly what a real client's engine would hold.
  const sampleHtml = await (await fetch(`${BASE}/practice/emt`)).text();
  const ids = [...new Set([...sampleHtml.matchAll(/emt-\d+/g)].map((m) => m[0]))].slice(0, 3);
  check(ids.length === 3, "sample page serves its drawn question ids");
  const answers = ids.map((id) => ({ questionId: id, chosen: 0 }));
  const dwell = { [ids[0]]: 120.4, [ids[1]]: 60, [ids[2]]: 99999, "emt-999": 5000 };
  const graded = await post(BASE, "/api/grade", { ...asUser(a), body: { cert: "emt", mode: "sample", answers, dwell } });
  check(graded.status === 200 && graded.data.total === 15, "sample run grades with a dwell map attached");
  const attempts1 = await get(BASE, "/api/attempts", asUser(a));
  const timed = attempts1.data.attempts.find((x) => x.cert === "emt");
  check(
    timed && timed.durationSeconds === 3780,
    "attempt carries the measured duration (120.4 + 60 + capped 3600; ungraded id excluded)",
    `got ${timed?.durationSeconds}`,
  );
  const graded2 = await post(BASE, "/api/grade", { ...asUser(a), body: { cert: "emt", mode: "sample", answers } });
  check(graded2.status === 200, "second run grades without dwell");
  const attempts2 = await get(BASE, "/api/attempts", asUser(a));
  check(
    attempts2.data.attempts.filter((x) => x.durationSeconds === null).length >= 1,
    "a dwell-less run stays UNMEASURED (null, never zero-filled)",
  );

  // --- export: BY-REQUEST only (Phase 2 Lane C repoint, Oct 22, 2026).
  // The former GET /api/member/export download payload was abolished by
  // the Oct 20 boundary: own-data export is a by-request right, fulfilled
  // by hand through the HereToHelp path — the export-request route
  // records the request and reads back the member's own latest, and
  // NEVER returns member data. (The fulfillment-side seams are exercised
  // by the professional-record and member-files audits.) What this block
  // proves now: the request files under the requester's own identity,
  // reads back as theirs, is invisible to a second member, and the
  // route's responses carry no data payload and no bank content.
  const expPost = await post(BASE, "/api/member/export-request", { ...asUser(a), body: {} });
  check(expPost.status === 200 && expPost.data.ok === true && !!expPost.data.request?.id, "owner files an export request");
  check(
    expPost.data.request?.email === a.email && expPost.data.request?.userId === a.userId,
    "export request names the requester's own account",
  );
  const expGet = await get(BASE, "/api/member/export-request", asUser(a));
  check(expGet.data.request?.id === expPost.data.request.id, "owner reads back their own latest export request");
  check(
    !("attempts" in (expPost.data ?? {})) &&
      !("favorites" in (expPost.data ?? {})) &&
      !("memberDates" in (expPost.data ?? {})) &&
      !("practiceTime" in (expPost.data ?? {})) &&
      !("attempts" in (expGet.data ?? {})) &&
      !("practiceTime" in (expGet.data ?? {})),
    "export-request responses carry NO member data payload (by-request route, by construction)",
  );
  const expText = JSON.stringify([expPost.data, expGet.data]);
  const stemLeaks = emtBank.slice(0, 40).filter((q) => expText.includes(q.stem.slice(0, 40)));
  check(stemLeaks.length === 0, "export-request byte census: zero bank stems", stemLeaks.map((q) => q.id).join(","));
  const whyLeaks = emtBank.slice(0, 40).filter((q) => q.explanation && expText.includes(q.explanation.slice(0, 40)));
  check(whyLeaks.length === 0, "export-request byte census: zero rationales");
  check(
    !/"stem"|"answerIndex"|"answerIndices"|"correctOrder"|"correctIndices"|"explanation"/.test(expText),
    "export-request byte census: no key-shaped fields anywhere in the responses",
  );
  const bExp = await get(BASE, "/api/member/export-request", asUser(b));
  check(bExp.data.request === null, "second member's latest export request is null — none of the first member's (isolation)");
  const bPost = await post(BASE, "/api/member/export-request", { ...asUser(b), body: {} });
  check(
    bPost.status === 200 && bPost.data.request?.userId === b.userId && bPost.data.request?.email === b.email,
    "second member files their OWN export request",
  );
  const aExpAfter = await get(BASE, "/api/member/export-request", asUser(a));
  check(aExpAfter.data.request?.id === expPost.data.request.id, "first member's latest request is untouched by the second member's filing");

  // --- /library: an address, an honest signed-out state, no bank leak
  const libRes = await fetch(`${BASE}/library`);
  const libHtml = await libRes.text();
  check(libRes.status === 200 && libHtml.includes("My Library"), "/library renders at its own address");
  check(libHtml.includes("member shelf"), "/library signed-out state pitches the member shelf");
  const pageLeaks = emtBank.slice(0, 40).filter((q) => libHtml.includes(q.stem.slice(0, 40)));
  check(pageLeaks.length === 0, "/library prerender leaks zero bank stems");

  // --- owner date delete works (cleanup proof for the store shape)
  check((await del(BASE, `/api/member/dates?id=${aDateId}`, asUser(a))).status === 200, "owner deletes their own date");
  check(eq((await get(BASE, "/api/member/dates", asUser(a))).data.dates, []), "owner's calendar is empty after the delete");

  // --- deletion purges the new collections (no resurrection)
  const c = await makeUser(BASE, `plib-c-${stamp}@example.com`, []);
  await put(BASE, "/api/member/favorites", { ...asUser(c), body: { key: "tool:lab" } });
  await post(BASE, "/api/member/dates", { ...asUser(c), body: { name: "CPR renewal", kind: "certification", date: "2027-05-01" } });
  const delRes = await post(BASE, "/api/account/delete", { ...asUser(c), body: { confirmEmail: c.email } });
  check(delRes.status === 200, "third member's account deletion succeeds");
  const dbAfterDelete = readDb();
  check(
    !(dbAfterDelete.favorites ?? {})[c.userId] && !(dbAfterDelete.memberDates ?? []).some((d) => d.userId === c.userId),
    "deletion purges favorites + member dates from the dev store",
  );

  // --- dev DB on disk: exactly owner-keyed rows for what remains
  const db = readDb();
  const favOwners = Object.keys(db.favorites ?? {});
  check(
    favOwners.every((id) => (db.users ?? []).some((u) => u.id === id)),
    "every favorites row on disk is keyed to a live account",
  );
  check(
    (db.memberDates ?? []).every((d) => (db.users ?? []).some((u) => u.id === d.userId)),
    "every member-date row on disk is keyed to a live account",
  );
  const aAttempt = (db.attempts ?? []).find((x) => x.userId === a.userId && x.durationSeconds === 3780);
  check(!!aAttempt, "the timed attempt's duration is on disk under the owner's id");
} finally {
  await stopServer(server);
  // Teardown WITH PROOF (V-2): the port must be silent, or the run fails
  // loudly instead of leaving a server to contaminate the next run.
  try {
    await assertPortSilent(PORT, "profile-library");
  } catch (e) {
    hygieneFatal = e;
  }
  restore(DEV_DB, devBak);
  cleanupStoreDir(STORE_DIR);
}

console.log(`\nprofile-library-audit: ${passed} passed, ${failed} failed`);
if (hygieneFatal) {
  console.error(hygieneFatal.message);
  process.exit(1);
}
if (failures.length) {
  console.log("failures:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
