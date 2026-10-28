#!/usr/bin/env node
/**
 * FORK-3 — Crew-shared collections audit (ruled Oct 21, 2026).
 *
 * The ruling's test, in its own words: a shared collection holds
 * POINTERS + member-authored NOTES only; every pointer resolves
 * through the READER's own entitlements at read time; sharing exists
 * only inside one Crew purchase's members.
 *
 * Two phases:
 *
 *  1. UNIT — compiles lib/collections.ts standalone and proves the
 *     wire discipline: pointer shapes parse (library / lab: /
 *     question:), malformed pointers refuse, titles sanitize, notes
 *     cap at COLLECTION_NOTE_MAX and blank notes clear to null.
 *
 *  2. END-TO-END — boots `next start` on the DEV store (isolated
 *     PD_DEVDB_DIR; NO hosted DB is touched and migration 0022 is
 *     never applied anywhere — the dev file store is migration
 *     0022's dev face), seeds ONE crew with two members whose
 *     entitlements DIFFER (A holds fi1-system, B holds nothing),
 *     plus an outsider C in a second crew, and proves:
 *       · signed-out → 401 everywhere, nothing written;
 *       · create is crew-members-only (outsider create → 404);
 *       · pointers validate against the allowlists (invented
 *         product/question → 400); re-add is idempotent and never
 *         overwrites the first author's note;
 *       · THE ENTITLEMENT TEST: B reads the collection and gets the
 *         pointer + metadata + notes for A's fi1-system items with
 *         hasAccess false and NO doors — and a byte census of B's
 *         raw response finds ZERO content bytes (the fi1-001 stem,
 *         every option, and the explanation are all absent) while
 *         the metadata (domain, subsection, cleaned citation) IS
 *         present; A reads the same collection entitled, with doors;
 *       · member-tier pointers (sample, Lab activity) resolve for
 *         both readers;
 *       · the outsider sees nothing: detail → 404, list omits the
 *         crew and its collection title entirely;
 *       · permissions exactly as ruled: B cannot edit A's note,
 *         remove A's pointer, rename, or delete (403 each); B edits
 *         and removes its OWN entries; the creator renames;
 *       · stored rows carry pointer+note fields only (key census);
 *       · MEMBERSHIP IS READ-TIME: after the crew_members row for B
 *         is removed from the store and the server restarts, B's
 *         access is gone (404 + empty list) with no other change.
 *
 * Prereq: `npm run build` has run. Usage:
 *   node scripts/fork3-collections-audit.mjs
 * Re-runnable: per-run isolated store dir + pid-derived port
 * (PD_FORK3_PORT pinnable), hygiene preflight/teardown per
 * scripts/harness-hygiene.mjs. Exit 1 on any failure.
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
const STORE_DIR = isolatedStoreDir("fork3-collections");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const PORT = batteryPort("PD_FORK3_PORT", 4700, 97);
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
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------------------
// Phase 1 — unit
// ---------------------------------------------------------------------------
console.log("== Phase 1: lib/collections.ts unit ==");
{
  const outDir = mkdtempSync(path.join(tmpdir(), "pd-fork3-"));
  try {
    execFileSync(
      path.join(WEBAPP, "node_modules", ".bin", "tsc"),
      [
        path.join(WEBAPP, "lib", "collections.ts"),
        "--outDir", outDir,
        "--module", "commonjs",
        "--target", "es2022",
        "--skipLibCheck",
      ],
      { stdio: "pipe" },
    );
    const require = createRequire(import.meta.url);
    const col = require(path.join(outDir, "collections.js"));

    const lib = col.parsePointer("product:fi1-system");
    check(lib && lib.itemType === "library" && lib.itemRef === "product:fi1-system", "library pointer parses verbatim");
    const lab = col.parsePointer("lab:ladder");
    check(lab && lab.itemType === "lab" && lab.itemRef === "ladder", "lab pointer parses");
    const q = col.parsePointer("question:fi1-001");
    check(q && q.itemType === "question" && q.itemRef === "fi1-001", "question pointer parses");
    check(col.parsePointer("question:") === null, "empty question id refused");
    check(col.parsePointer("question:fi1 001") === null, "id with a space refused");
    check(col.parsePointer("bareword") === null, "bare word refused");
    check(col.parsePointer(42) === null, "non-string refused");
    check(col.parsePointer("https://example.com/x") === null, "foreign URL refused as a pointer shape");
    check(col.pointerKey({ itemType: "question", itemRef: "fi1-001" }) === "question:fi1-001", "pointerKey canonicalizes question pointers");
    check(col.pointerKey({ itemType: "library", itemRef: "desk:fi2" }) === "desk:fi2", "pointerKey keeps library keys verbatim");

    check(col.sanitizeCollectionTitle("  Week 3:   egress ") === "Week 3: egress", "title trims + collapses whitespace");
    check(col.sanitizeCollectionTitle("   ") === null, "blank title refused");
    check(col.sanitizeCollectionNote("  a note ") === "a note", "note trims");
    check(col.sanitizeCollectionNote("") === null, "blank note clears to null");
    check(col.sanitizeCollectionNote("x".repeat(5000)).length === col.COLLECTION_NOTE_MAX, "note caps at COLLECTION_NOTE_MAX");
    check(col.sanitizeCollectionNote(7) === null, "non-string note refused");
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------------------
// Phase 2 — HTTP end-to-end on the dev store
// ---------------------------------------------------------------------------
console.log("== Phase 2: /api/member/collections over HTTP (dev store) ==");

const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  GATE_ENABLED: "0",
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
const patch = (base, p, opts) => call(base, "PATCH", p, opts);
const del = (base, p, opts) => call(base, "DELETE", p, opts);
const asUser = (user) => ({ [CK]: user[CK] });

const b64url = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
const now = new Date().toISOString();

const A = { id: "fork3-a", email: "fork3-a@example.com" };
const B = { id: "fork3-b", email: "fork3-b@example.com" };
const C = { id: "fork3-c", email: "fork3-c@example.com" };
const CREW1 = "fork3-crew-1";
const CREW2 = "fork3-crew-2";

function seedDb() {
  const profile = (u, name) => ({
    id: u.id,
    email: u.email,
    displayName: name,
    targetCerts: [],
    interest: null,
    examDate: null,
    examEditions: {},
    createdAt: now,
    updatedAt: now,
  });
  const db = {
    users: [A, B, C].map((u) => ({ ...u, passwordHash: "x", createdAt: now })),
    profiles: { [A.id]: profile(A, "Member A"), [B.id]: profile(B, "Member B"), [C.id]: profile(C, "Member C") },
    entitlements: {},
    orders: [],
    attempts: [],
    questionFlags: [],
    runStates: [],
    gradeMarks: [],
    favorites: {},
    memberDates: [],
    grants: [],
    careerResumes: {},
    careerReviews: [],
    practiceApplications: [],
    backgroundPackets: {},
    exportRequests: [],
    crews: [
      { id: CREW1, sourceOrderId: "PD-CREW-TEST-0001", buyerUserId: A.id, productSlug: "crew-5", createdAt: now },
      { id: CREW2, sourceOrderId: "PD-CREW-TEST-0002", buyerUserId: C.id, productSlug: "crew-5", createdAt: now },
    ],
    crewMembers: [
      { crewId: CREW1, userId: A.id, entitlementId: null, role: "buyer", joinedAt: now },
      { crewId: CREW1, userId: B.id, entitlementId: "ent-fork3-b-seat", role: "member", joinedAt: now },
      { crewId: CREW2, userId: C.id, entitlementId: null, role: "buyer", joinedAt: now },
    ],
    collections: [],
    collectionItems: [],
  };
  fs.mkdirSync(STORE_DIR, { recursive: true });
  fs.writeFileSync(DEV_DB, JSON.stringify(db, null, 1), "utf8");
}

function sessionFor(user, slugs) {
  const ents = slugs.map((productSlug, i) => ({
    id: `fork3-ent-${user.id}-${i}`,
    userId: user.id,
    productSlug,
    source: "purchase",
    orderId: `fork3-order-${user.id}-${i}`,
    startsAt: now,
    expiresAt: null,
  }));
  const sn = "pd" + "_session";
  const en = "pd" + "_ent";
  return { ...user, [CK]: [sn, b64url({ id: user.id, email: user.email })].join("=") + "; " + [en, b64url(ents)].join("=") };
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
const readDb = () => JSON.parse(fs.readFileSync(DEV_DB, "utf8"));

// The real bank record the question pointer names — the content bytes
// B's response must never contain.
const fi1Bank = JSON.parse(fs.readFileSync(path.join(WEBAPP, "data", "questions", "fi1.json"), "utf8"));
const Q1 = fi1Bank.find((q) => q.id === "fi1-001") ?? fi1Bank[0];

const aSess = sessionFor(A, ["fi1-system"]);
const bSess = sessionFor(B, []);
const cSess = sessionFor(C, []);

let server = null;
acquireBatteryLocks(WEBAPP, "fork3-collections");
await hygienePreflight([PORT], "set PD_FORK3_PORT to a free port");
seedDb();
try {
  server = startServer(PORT, CLEAN_ENV);
  const up = await waitReady(BASE);
  check(up, "server boots on the dev store");
  assertBootIdentity(server, up, "fork3-collections");

  // --- signed-out posture
  check((await get(BASE, "/api/member/collections")).status === 401, "signed-out list → 401");
  check((await post(BASE, "/api/member/collections", { body: { crewId: CREW1, title: "X" } })).status === 401, "signed-out create → 401");
  check((await get(BASE, "/api/member/collections/whatever")).status === 401, "signed-out detail → 401");

  // --- create: members only, existence withheld from outsiders
  const cCreate = await post(BASE, "/api/member/collections", { ...asUser(cSess), body: { crewId: CREW1, title: "Outsider's" } });
  check(cCreate.status === 404, "outsider creating in crew 1 → 404 (crew existence withheld)");
  const created = await post(BASE, "/api/member/collections", { ...asUser(aSess), body: { crewId: CREW1, title: "Week 3: egress crew set" } });
  check(created.status === 200 && created.data.collection?.id, "crew member A creates a collection");
  const colId = created.data.collection.id;
  const colPath = `/api/member/collections/${colId}`;

  // --- add pointers: allowlist validation + notes
  const addSys = await post(BASE, `${colPath}/items`, { ...asUser(aSess), body: { pointer: "product:fi1-system", note: "Drill egress first." } });
  check(addSys.status === 200 && addSys.data.created === true, "A adds a library pointer with a note");
  const addQ = await post(BASE, `${colPath}/items`, { ...asUser(aSess), body: { pointer: `question:${Q1.id}`, note: "Watch the citation on this one." } });
  check(addQ.status === 200, "A adds a question pointer");
  const qItemId = addQ.data.item.id;
  await post(BASE, `${colPath}/items`, { ...asUser(aSess), body: { pointer: "lab:ladder" } });
  await post(BASE, `${colPath}/items`, { ...asUser(aSess), body: { pointer: "sample:fi1" } });
  check((await post(BASE, `${colPath}/items`, { ...asUser(aSess), body: { pointer: "product:made-up" } })).status === 400, "invented product pointer → 400");
  check((await post(BASE, `${colPath}/items`, { ...asUser(aSess), body: { pointer: "question:nope-999" } })).status === 400, "invented question pointer → 400");
  check((await post(BASE, `${colPath}/items`, { ...asUser(aSess), body: { pointer: "lab:nope" } })).status === 400, "invented lab pointer → 400");
  check((await post(BASE, `${colPath}/items`, { ...asUser(aSess), body: { pointer: "gibberish" } })).status === 400, "malformed pointer → 400");

  // --- idempotent re-add (by B, with a different note): first author wins
  const reAdd = await post(BASE, `${colPath}/items`, { ...asUser(bSess), body: { pointer: `question:${Q1.id}`, note: "B tries to overwrite." } });
  check(reAdd.status === 200 && reAdd.data.created === false && reAdd.data.item.note === "Watch the citation on this one.", "re-add is idempotent — existing entry + original note returned");

  // --- THE ENTITLEMENT TEST: B (no fi1-system) reads
  const bView = await get(BASE, colPath, asUser(bSess));
  check(bView.status === 200, "B (crew member) reads the collection");
  const bItems = bView.data.collection.items;
  const bSys = bItems.find((i) => i.resolved.key === "product:fi1-system");
  check(bSys && bSys.resolved.hasAccess === false && bSys.resolved.doors.length === 0, "B: fi1-system pointer resolves NOT entitled — no doors");
  check(bSys && bSys.note === "Drill egress first." && bSys.addedByName === "Member A", "B: the pointer carries A's note + attribution");
  const bQ = bItems.find((i) => i.resolved.pointer.itemType === "question");
  check(bQ && bQ.resolved.hasAccess === false && bQ.resolved.doors.length === 0, "B: question pointer resolves NOT entitled — no doors");
  check(
    bQ && bQ.resolved.questionMeta && bQ.resolved.questionMeta.domain === Q1.domain && (bQ.resolved.questionMeta.citation ?? "") !== "",
    "B: question pointer carries metadata (domain + cleaned citation)",
  );
  // Byte census: NO content bytes for the question anywhere in B's payload.
  check(!bView.text.includes(Q1.stem), "B's payload contains ZERO stem bytes");
  check(Q1.options.every((o) => !bView.text.includes(o)), "B's payload contains ZERO option bytes");
  check(!bView.text.includes(Q1.explanation), "B's payload contains ZERO explanation bytes");
  check(!("stem" in (bQ?.resolved.questionMeta ?? {})) && !("options" in (bQ?.resolved.questionMeta ?? {})), "question DTO has no stem/options fields at all");
  const bLab = bItems.find((i) => i.resolved.key === "lab:ladder");
  check(bLab && bLab.resolved.hasAccess === true && bLab.resolved.doors.length === 1, "B: member-tier Lab pointer resolves entitled (signed-in is the gate)");
  const bSample = bItems.find((i) => i.resolved.key === "sample:fi1");
  check(bSample && bSample.resolved.hasAccess === true, "B: member-shelf sample resolves entitled");

  // --- A (entitled) reads the same collection
  const aView = await get(BASE, colPath, asUser(aSess));
  const aSys = aView.data.collection.items.find((i) => i.resolved.key === "product:fi1-system");
  check(aSys && aSys.resolved.hasAccess === true && aSys.resolved.doors.some((d) => d.href === "/practice/fi1/system"), "A: fi1-system pointer resolves entitled — Exam System door present");
  const aQ = aView.data.collection.items.find((i) => i.resolved.pointer.itemType === "question");
  check(aQ && aQ.resolved.hasAccess === true && aQ.resolved.doors.some((d) => d.href === "/practice/fi1/system"), "A: question pointer resolves entitled — door to the gated Exam System");
  check(!aView.text.includes(Q1.stem), "A's collection payload ALSO carries no stem (content stays behind the door's own gate)");

  // --- outsider isolation
  check((await get(BASE, colPath, asUser(cSess))).status === 404, "outsider C reading crew 1's collection → 404");
  const cList = await get(BASE, "/api/member/collections", asUser(cSess));
  check(cList.status === 200 && cList.data.collections.length === 0 && !cList.text.includes("Week 3"), "C's list omits crew 1 entirely — no title, no count");
  const bList = await get(BASE, "/api/member/collections", asUser(bSess));
  check(bList.data.collections.some((c) => c.id === colId) && bList.data.crews.some((c) => c.id === CREW1), "B's list carries crew 1 + the collection");

  // --- permissions: B may not touch A's entries or the collection itself
  check((await patch(BASE, `${colPath}/items/${qItemId}`, { ...asUser(bSess), body: { note: "B edits A's note" } })).status === 403, "B editing A's note → 403");
  check((await del(BASE, `${colPath}/items/${qItemId}`, asUser(bSess))).status === 403, "B removing A's pointer → 403");
  check((await patch(BASE, colPath, { ...asUser(bSess), body: { title: "B renames" } })).status === 403, "B renaming A's collection → 403");
  check((await del(BASE, colPath, asUser(bSess))).status === 403, "B deleting A's collection → 403");
  const afterB = await get(BASE, colPath, asUser(aSess));
  check(afterB.data.collection.title === "Week 3: egress crew set" && afterB.data.collection.items.some((i) => i.id === qItemId && i.note === "Watch the citation on this one."), "A's collection is untouched by B's attempts");

  // --- B's own entries: add, edit, remove
  const bAdd = await post(BASE, `${colPath}/items`, { ...asUser(bSess), body: { pointer: "product:fi2-guide", note: "B's pick." } });
  check(bAdd.status === 200 && bAdd.data.created === true, "B adds its own pointer");
  const bItemId = bAdd.data.item.id;
  const bEdit = await patch(BASE, `${colPath}/items/${bItemId}`, { ...asUser(bSess), body: { note: "B's pick — updated." } });
  check(bEdit.status === 200 && bEdit.data.item.note === "B's pick — updated.", "B edits its own note");
  check((await del(BASE, `${colPath}/items/${bItemId}`, asUser(bSess))).status === 200, "B removes its own pointer");

  // --- creator rename
  const renamed = await patch(BASE, colPath, { ...asUser(aSess), body: { title: "Egress crew set — renamed" } });
  check(renamed.status === 200 && renamed.data.collection.title === "Egress crew set — renamed", "creator A renames the collection");

  // --- stored rows: pointer+note fields only
  const db = readDb();
  const itemRows = (db.collectionItems ?? []).filter((i) => i.collectionId === colId);
  const ALLOWED_KEYS = new Set(["id", "collectionId", "itemType", "itemRef", "note", "addedBy", "sort", "createdAt", "updatedAt"]);
  check(itemRows.length === 4 && itemRows.every((r) => Object.keys(r).every((k) => ALLOWED_KEYS.has(k))), "stored item rows carry pointer+note fields only (key census)");
  check(!JSON.stringify(itemRows).includes(Q1.stem), "the store on disk holds no stem bytes");

  // --- /library renders the shelf signed-out with no crew data
  const libPage = await get(BASE, "/library");
  check(libPage.status === 200 && libPage.text.includes("Crew Collections") && !libPage.text.includes("Egress crew set"), "/library renders the Collections shelf; no collection data leaks into the page");

  // --- Phase 3 (fix pass): F-1 question search + A-1/F-3/F-4 read payload
  check((await get(BASE, `${colPath}/questions?q=inspector`)).status === 401, "P3 F-1: question search signed-out → 401");
  check((await get(BASE, `${colPath}/questions?q=inspector`, asUser(cSess))).status === 404, "P3 F-1: question search by an outsider → 404 (existence withheld)");
  const searchById = await get(BASE, `${colPath}/questions?q=${Q1.id}`, asUser(aSess));
  check(searchById.status === 200 && searchById.data.questions?.some((m) => m.id === Q1.id && m.domain === Q1.domain && !("stem" in m) && !("options" in m)), "P3 F-1: search finds the question by ID — pointer-safe metadata only");
  check(!searchById.text.includes(Q1.stem) && !searchById.text.includes(Q1.explanation), "P3 F-1: search payload carries zero content bytes");
  const searchTopic = await get(BASE, `${colPath}/questions?q=inspector`, asUser(bSess));
  check(searchTopic.status === 200 && (searchTopic.data.questions?.length ?? 0) >= 1, "P3 F-1: a non-creator member searches by topic word");
  const searchShort = await get(BASE, `${colPath}/questions?q=f`, asUser(aSess));
  check(searchShort.status === 200 && searchShort.data.questions?.length === 0, "P3 F-1: one-char query returns an empty list (no bulk bank dump)");

  const addPlus = await post(BASE, `${colPath}/items`, { ...asUser(aSess), body: { pointer: "plus:sim" } });
  check(addPlus.status === 200 && addPlus.data.created === true, "P3: A adds a PLUS library pointer");
  const bView3 = await get(BASE, colPath, asUser(bSess));
  const bPlus = bView3.data.collection.items.find((i) => i.resolved.key === "plus:sim");
  check(bPlus && bPlus.resolved.hasAccess === false && bPlus.resolved.accessShape === "plus", "P3 A-1: locked PLUS pointer carries accessShape 'plus' (client label parity)");
  check(bPlus && typeof bPlus.resolved.boundary === "string" && bPlus.resolved.boundary.includes("PLUS"), "P3 F-3: locked PLUS pointer names the PLUS boundary");
  const bQ3 = bView3.data.collection.items.find((i) => i.resolved.pointer.itemType === "question");
  check(bQ3 && typeof bQ3.resolved.boundary === "string" && bQ3.resolved.boundary.length > 0 && bQ3.resolved.sampleDoor?.href === "/practice/fi1", "P3 F-3/F-4: locked question carries a named boundary + the free-sample door");
  const bSys3 = bView3.data.collection.items.find((i) => i.resolved.key === "product:fi1-system");
  check(bSys3 && bSys3.resolved.accessShape === "product" && typeof bSys3.resolved.boundary === "string" && bSys3.resolved.boundary.length > 0, "P3 F-3: locked system pointer carries accessShape + a named boundary");
  const aView3 = await get(BASE, colPath, asUser(aSess));
  const aQ3 = aView3.data.collection.items.find((i) => i.resolved.pointer.itemType === "question");
  check(aQ3 && aQ3.resolved.hasAccess === true && aQ3.resolved.boundary === null && aQ3.resolved.sampleDoor === null, "P3: entitled reads carry no boundary/door noise (fields null)");

  // --- Phase 4 (FORK-3-A, ruled Oct 21): screen at save + stated policy
  // Deterministic stem variants, built from the real bank record.
  const stemTokens = Q1.stem.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  const lightEdit = stemTokens.slice();
  lightEdit[4] = "really";
  lightEdit[9] = "actually";
  const truncatedPaste = stemTokens.slice(0, Math.ceil(stemTokens.length * 0.65)).join(" ") + " — this one got me twice";
  const heavyParaphrase = stemTokens.map((w, i) => (i % 3 === 2 ? "something" : w)).join(" ");
  const shortQuote = `Remember: ${stemTokens.slice(2, 8).join(" ")} — that is the whole trick here`;

  const addBlocked = await post(BASE, `${colPath}/items`, { ...asUser(aSess), body: { pointer: "product:fi1-guide", note: Q1.stem } });
  check(addBlocked.status === 400 && /own words/.test(addBlocked.data.error ?? ""), "P4 A: add-with-note pasting fi1-001's stem verbatim → 400 with the screen's explanation");
  const afterBlockedAdd = await get(BASE, colPath, asUser(aSess));
  check(!afterBlockedAdd.data.collection.items.some((i) => i.resolved.key === "product:fi1-guide"), "P4 A: the blocked add wrote nothing — no item, no note");

  const patchVerbatim = await patch(BASE, `${colPath}/items/${qItemId}`, { ...asUser(aSess), body: { note: Q1.stem } });
  check(patchVerbatim.status === 400 && /own words/.test(patchVerbatim.data.error ?? ""), "P4 A: note edit pasting the stem verbatim → 400 (the checker's proven case, now blocked at save)");
  const patchLight = await patch(BASE, `${colPath}/items/${qItemId}`, { ...asUser(aSess), body: { note: lightEdit.join(" ") } });
  check(patchLight.status === 400, "P4 A: lightly-edited stem (2 words swapped) → 400 — near-verbatim is caught");
  const patchTrunc = await patch(BASE, `${colPath}/items/${qItemId}`, { ...asUser(aSess), body: { note: truncatedPaste } });
  check(patchTrunc.status === 400, "P4 A: truncated stem paste (65%) with an own-words tail → 400");

  const patchHeavy = await patch(BASE, `${colPath}/items/${qItemId}`, { ...asUser(aSess), body: { note: heavyParaphrase } });
  check(patchHeavy.status === 200, "P4 A: heavy paraphrase (every 3rd word changed) → 200 — own-words rewrite passes; that is where the line falls");
  const patchQuote = await patch(BASE, `${colPath}/items/${qItemId}`, { ...asUser(aSess), body: { note: shortQuote } });
  check(patchQuote.status === 200, "P4 A: a short quoted phrase inside an own-words note → 200 (no false positive)");
  const patchOrdinary = await patch(BASE, `${colPath}/items/${qItemId}`, { ...asUser(aSess), body: { note: "Watch the citation on this one." } });
  check(patchOrdinary.status === 200 && patchOrdinary.data.item.note === "Watch the citation on this one.", "P4 A: an ordinary study note saves and restores the original note");

  const bView4 = await get(BASE, colPath, asUser(bSess));
  check(!bView4.text.includes(Q1.stem), "P4 A: after every blocked attempt, B's payload still contains ZERO stem bytes");
  const bQ4 = bView4.data.collection.items.find((i) => i.id === qItemId);
  check(bQ4 && bQ4.note === "Watch the citation on this one.", "P4 A: the note B sees is the last legitimate save — blocked text never landed");

  // --- MEMBERSHIP IS READ-TIME: remove B's crew_members row, restart, re-read
  await stopServer(server);
  server = null;
  const db2 = readDb();
  db2.crewMembers = db2.crewMembers.filter((m) => !(m.crewId === CREW1 && m.userId === B.id));
  fs.writeFileSync(DEV_DB, JSON.stringify(db2, null, 1), "utf8");
  server = startServer(PORT, CLEAN_ENV);
  const up2 = await waitReady(BASE);
  check(up2, "server restarts after the membership removal");
  assertBootIdentity(server, up2, "fork3-collections (post-removal)");
  check((await get(BASE, colPath, asUser(bSess))).status === 404, "removed member B loses the collection immediately (404)");
  const bList2 = await get(BASE, "/api/member/collections", asUser(bSess));
  check(bList2.data.crews.length === 0 && bList2.data.collections.length === 0, "removed member B's list is empty — membership is never cached");
  check((await get(BASE, colPath, asUser(aSess))).status === 200, "A (still a member) keeps the collection");
} finally {
  await stopServer(server);
  try {
    await assertPortSilent(PORT, "fork3-collections");
  } catch (e) {
    hygieneFatal = e;
  }
  cleanupStoreDir(STORE_DIR);
}

console.log(`\nfork3-collections-audit: ${passed} passed, ${failed} failed`);
if (hygieneFatal) {
  console.error(hygieneFatal.message);
  process.exit(1);
}
if (failures.length) {
  console.log("failures:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
