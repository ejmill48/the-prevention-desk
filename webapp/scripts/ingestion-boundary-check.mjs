#!/usr/bin/env node
/**
 * INGESTION BOUNDARY CHECK — Website Construction Increment 10
 * (Eric's Increment 10 directive, item 2: "Establish mandatory
 * ingestion enforcement at actual importer boundaries.")
 *
 * The importer boundaries of this tree are file placements: a body,
 * bank, asset, or package becomes servable by being placed under
 * data/canonical/, data/fi1-journey/, public/, or staged under
 * incoming/. This check makes the ingestion gate mandatory at
 * those boundaries — it runs in the canonical route check AND in
 * the build chain (package.json "build"), so an ungated artifact
 * cannot enter the servable tree undetected:
 *
 *  1. ACCOUNTABILITY — every file in the servable data/public
 *     surface must be pinned by a record of record (candidate
 *     registry body pin, supplemental binding / reading component
 *     / asset record, quarantine overlay, FI-I journey pin set, or
 *     the Flow media record). An unaccounted file FAILS.
 *  2. HELD-HASH SWEEP — no servable file may be byte-identical to
 *     held content (the uncoded Airway body, the held Batch 10B
 *     pocket-card original) under any name; the quarantined player
 *     may exist ONLY at its recorded held location.
 *  3. STAGED-PACKAGE VERDICTS — every package staged under
 *     incoming/ is re-run through scripts/unified-ingestion-gate.mjs here
 *     (content gate + Gate v3 via its host driver, Increment 11);
 *     the seam receipt on file must not claim a better verdict
 *     than the gate actually returns.
 *  4. SAMPLING PATH — the reader's practice items come only from
 *     practiceItemsFor (the quarantine-filtered path in
 *     lib/canonical.ts); no component may read a recovered bank
 *     directly.
 *
 * Exit 0 = boundaries hold. Exit 1 = a boundary is breached
 * (every breach printed). Read-only: this check never writes.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const WEBAPP = join(dirname(fileURLToPath(import.meta.url)), "..");
const TREE = join(WEBAPP, "..");
const sha256File = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");
const failures = [];
const check = (cond, msg) => {
  console.log(`  ${cond ? "✓" : "✗ FAIL"} ${msg}`);
  if (!cond) failures.push(msg);
};
const listFiles = (dir) => {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...listFiles(p));
    else if (e.isFile()) out.push(p);
  }
  return out;
};

const registry = JSON.parse(readFileSync(join(WEBAPP, "data/canonical/canonical-registry.json"), "utf8"));
const supplemental = JSON.parse(readFileSync(join(WEBAPP, "data/canonical/supplemental-bodies.json"), "utf8"));
const quarantine = JSON.parse(readFileSync(join(WEBAPP, "data/canonical/quarantine.json"), "utf8"));

/* pins: relative-to-webapp path -> expected sha256 (null = named-only) */
const pins = new Map();
const pinBody = (b) => { if (b?.bodyFile) pins.set(join("data/canonical", b.bodyFile.replace(/^data\/canonical\//, "")), b.sha256); };
for (const b of Object.values(registry.bodies ?? {})) pinBody(b);
for (const b of Object.values(supplemental.bodies ?? {})) pinBody(b);
for (const list of Object.values(supplemental.readingComponents ?? {})) for (const b of list) pinBody(b);
for (const list of Object.values(supplemental.assets ?? {})) {
  for (const a of list) pins.set(join("data/canonical/assets", a.assetFile.split("/").pop()), a.sha256);
}
for (const q of quarantine.lessonBodies ?? []) pins.set(q.heldAt, q.sha256);
/* FI-I journey bundle pins (of record in IMPLEMENTATION-REPORT-09) */
pins.set("data/fi1-journey/TPD_FI1_Integrated_Journey_Bundle.json", "195ef8e5057c38f764fd7029105583ffcc95ca3cd78c97ef2bdf63fc3e0cc6b0");
pins.set("data/fi1-journey/TPD_FI1_Integrated_Journey_Bundle.md", "7b848afe2a10e7150cd3b8480bd2fc32f650459e2ec3f4f76a193cbc7499b0cd");
/* Flow media record, when staged (Increment 10) */
const flowMediaPath = join(WEBAPP, "data/flow-media.json");
if (existsSync(flowMediaPath)) {
  const fm = JSON.parse(readFileSync(flowMediaPath, "utf8"));
  for (const s of fm.scenes ?? []) {
    if (s.mediaFile) pins.set(join("public/flow-media", s.mediaFile), s.mediaSha256);
    if (s.captionFile) pins.set(join("public/flow-media", s.captionFile), s.captionSha256);
  }
}
/* Player bodies serve from public/canonical-bodies/ under the same
 * basename as their registry-pinned bodies/ file — the servable
 * copy is accountable to the same pin. */
for (const b of Object.values(registry.bodies ?? {})) {
  if (b?.kind === "player") pins.set(join("public/canonical-bodies", b.bodyFile.split("/").pop()), b.sha256);
}
for (const b of Object.values(supplemental.bodies ?? {})) {
  if (b?.kind === "player") pins.set(join("public/canonical-bodies", b.bodyFile.split("/").pop()), b.sha256);
}
/* Assembly observation surface assets — pinned on the surface's own
 * face (app/academies/guided-practice/assembly-observation/page.tsx
 * OVERLAYS table; full hashes in IMPLEMENTATION-REPORT-07.md). */
pins.set("public/assembly/ASM-OVL-03S.svg", "b65d675b6788c12ceda912aa19c736ce408107f4ba3664423cd09bddec5eb6d7");
pins.set("public/assembly/ASM-OVL-09S.svg", "50c56ee0b308003cb0b14486a43c416971b9be82c7b62816c84347a4b121b184");
pins.set("public/assembly/ASM-OVL-19S.svg", "f4a85ce6c769a5cd6028f7b562558b2ba1af9eb0cd437478134afe802df05f5e");
pins.set("public/assembly/assembly_captions_b10.vtt", "a4d718ab7f3c7e63d2fe50c6ed272f92edb2b51f339db92e152491a0a1019337");

/* Original-pool layer (Increment 16): layer files are accountable
 * to original-manifest.json pins; the manifest is the record. The
 * seating gate (rulingReference null) is enforced in
 * lib/canonical.ts readOriginalBank — accountability here means a
 * tampered or unmanifested layer file fails this check. */
const originalManifestPath = join(WEBAPP, "data/canonical/original/original-manifest.json");
if (existsSync(originalManifestPath)) {
  const originalManifest = JSON.parse(readFileSync(originalManifestPath, "utf8"));
  for (const track of Object.values(originalManifest.tracks ?? {})) {
    if (track.file && track.sha256) pins.set(track.file, track.sha256);
  }
}

/* registry / record files themselves are the records, not content */
const recordFiles = new Set([
  "data/canonical/canonical-registry.json",
  "data/canonical/canonical-curriculum-register.json",
  "data/canonical/curriculum.json",
  "data/canonical/supplemental-bodies.json",
  "data/canonical/quarantine.json",
  "data/canonical/original/original-manifest.json",
  "data/flow-media.json",
]);

console.log("== Ingestion boundary check ==");
/* ---- 1. accountability ---------------------------------------- */
const servableRoots = ["data/canonical/bodies", "data/canonical/assets", "data/canonical/quarantined", "data/canonical/recovered", "data/canonical/original", "data/fi1-journey", "public/canonical-bodies", "public/flow-media", "public/assembly"];
let accounted = 0, unaccounted = [];
for (const root of servableRoots) {
  for (const f of listFiles(join(WEBAPP, root))) {
    const rel = relative(WEBAPP, f);
    if (recordFiles.has(rel)) { accounted++; continue; }
    if (rel.startsWith(join("data/canonical/recovered"))) {
      /* banks are accountable by the recovered-<trackId> convention
       * for a canonical track, and their content is fenced at the
       * sampling path (section 4) */
      const m = rel.match(/recovered-([a-z0-9_]+)\.json$/);
      if (m && registry.lessons.some((l) => l.trackId === m[1])) { accounted++; continue; }
      unaccounted.push(rel); continue;
    }
    const expected = pins.get(rel);
    if (expected === undefined) { unaccounted.push(rel); continue; }
    if (expected && sha256File(f) !== expected) { failures.push(`pin mismatch at ${rel}`); console.log(`  ✗ FAIL pin mismatch at ${rel}`); continue; }
    accounted++;
  }
}
check(unaccounted.length === 0, `every servable content file is pinned by a record of record (${accounted} accounted${unaccounted.length ? `; UNACCOUNTED: ${unaccounted.join(", ")}` : ""})`);

/* ---- 2. held-hash sweep ---------------------------------------- */
const HELD = new Map([
  ["9e4babf7bb7199152d1f43e35ce7cbe1b4055ef1d1d045562a995f6d0fa61007", "uncoded Airway body"],
  ["2c809b535bce64999d0d9f014f96c63c0d5218d1e7443baea58d6165b6557446", "held Batch 10B pocket-card original"],
]);
const playerHeldAt = quarantine.lessonBodies[0].heldAt;
let swept = 0;
for (const root of servableRoots) {
  for (const f of listFiles(join(WEBAPP, root))) {
    const rel = relative(WEBAPP, f);
    const h = sha256File(f);
    swept++;
    if (HELD.has(h)) { failures.push(`held content (${HELD.get(h)}) present at ${rel}`); console.log(`  ✗ FAIL held content (${HELD.get(h)}) present at ${rel}`); }
    if (h === quarantine.lessonBodies[0].sha256 && rel !== playerHeldAt) {
      failures.push(`quarantined player bytes outside held location: ${rel}`);
      console.log(`  ✗ FAIL quarantined player bytes outside held location: ${rel}`);
    }
  }
}
check(!failures.some((f) => f.startsWith("held content") || f.startsWith("quarantined player")), `held-hash sweep clean across ${swept} servable files (quarantined player only at ${playerHeldAt})`);

/* ---- 3. staged-package verdicts -------------------------------- */
const incomingDir = join(TREE, "incoming");
for (const sub of existsSync(incomingDir) ? readdirSync(incomingDir, { withFileTypes: true }) : []) {
  if (!sub.isDirectory()) continue;
  const dir = join(incomingDir, sub.name);
  const receipts = listFiles(dir).filter((f) => /RECEIPT.*\.md$/i.test(f));
  for (const f of listFiles(dir)) {
    if (!/\.zip$/i.test(f)) continue;
    let gateExit = 0;
    try { execFileSync("node", [join(WEBAPP, "scripts/unified-ingestion-gate.mjs"), f], { stdio: "pipe" }); }
    catch (e) { gateExit = e.status ?? 1; }
    const receiptText = receipts.map((r) => readFileSync(r, "utf8")).join("\n");
    const claimsAccept = /verdict[^.\n]*ACCEPT/i.test(receiptText);
    check(
      !(gateExit !== 0 && claimsAccept),
      `staged ${relative(TREE, f)}: gate verdict exit ${gateExit}${gateExit !== 0 ? " (REJECT)" : " (ACCEPT — pre-check only)"} and the seam receipt does not overclaim`,
    );
  }
}

/* ---- 4. sampling path ------------------------------------------ */
const canonicalSrc = readFileSync(join(WEBAPP, "lib/canonical.ts"), "utf8");
check(
  canonicalSrc.includes("export function practiceItemsFor") && canonicalSrc.includes("isQuarantinedItem"),
  "practiceItemsFor remains the quarantine-filtered sampling path in lib/canonical.ts",
);
/* Increment 16: the original-pool seating gate must stay in the
 * reader — readOriginalBank keyed on the manifest rulingReference. */
check(
  canonicalSrc.includes("export function readOriginalBank") && canonicalSrc.includes("rulingReference"),
  "readOriginalBank remains gated on the manifest rulingReference in lib/canonical.ts",
);
const directBankReaders = [];
for (const root of ["app", "components"]) {
  for (const f of listFiles(join(WEBAPP, root))) {
    if (!/\.(tsx|ts)$/.test(f)) continue;
    const src = readFileSync(f, "utf8");
    if (/recovered-(hm_|recovered)/.test(src) || /data\/canonical\/recovered/.test(src) || /data\/canonical\/original/.test(src)) directBankReaders.push(relative(WEBAPP, f));
  }
}
check(directBankReaders.length === 0, `no app/component reads a recovered or original bank directly${directBankReaders.length ? `: ${directBankReaders.join(", ")}` : ""}`);

console.log(`\n== Ingestion boundary check: ${failures.length === 0 ? "BOUNDARIES HOLD" : `${failures.length} BREACH(ES)`} ==`);
process.exit(failures.length === 0 ? 0 : 1);
