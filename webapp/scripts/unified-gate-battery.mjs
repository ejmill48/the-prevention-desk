#!/usr/bin/env node
/**
 * UNIFIED INGESTION GATE BATTERY — Website Construction Increment 11.
 *
 * Fail-closed confirmation for the unified ingestion path
 * (scripts/unified-ingestion-gate.mjs = content gate + Gate v3 via
 * its host driver), per Eric's EXECUTION ORDER — ISOLATED
 * INTEGRATION (Dec 21, 2026):
 *
 *  U0  POSITIVE CONTROL — a package built from the tree's own ruled
 *      EMT-M2-L01 SAMPLE body + a FIXTURE reviewer packet (built
 *      here, labeled FIXTURE in its own fields, anchored to the host
 *      driver's emitted item digests exactly the way a real
 *      independent reviewer would anchor one). Expected: unified
 *      ACCEPT and PROVENANCE: ESTABLISHED — proving the unified path
 *      CAN accept when both layers genuinely pass.
 *  U0b POSITIVE, NO PACKET — the same package without a packet.
 *      Expected: unified ACCEPT with PROVENANCE: NOT ESTABLISHED
 *      (the standing posture of every binding in this tree).
 *  U1  AUTHENTIC NEGATIVE (task case a) — the authentic rejected
 *      FO1 bundle (sha256 670728f0…, ~/workspace/f12-fixture-2026-12-20/).
 *      Expected: REJECT, and the content gate's reasons name the
 *      substantive defects of record — DUPLICATE_OPTION_TEXT on
 *      FO1-CMD-033 and FO1-CMD-055, LEDGER_MAPPING_INCONSISTENT
 *      (85/110) — with NO schema-artifact flood (no ANSWER_IDENTITY
 *      or MISSING_RATIONALE reasons: the bundle's correctOption /
 *      rationales spellings are valid).
 *  U2  TAMPERING (task case b) — U0's package with (i) one byte
 *      flipped in the body and (ii) one hash altered in
 *      MANIFEST.sha256. Expected: REJECT both times (content-gate
 *      MANIFEST_MISMATCH; Gate v3 C02 also fires on (i)).
 *  U3  UNSAFE CONTENT (task case c) — U0's package plus an .html
 *      member carrying a <script> element (fully manifest-listed,
 *      so integrity passes). Expected: REJECT on ACTIVE_CONTENT —
 *      rejected outright, never sanitized into the tree.
 *  U4  MISSING EVIDENCE (task case d) — the SAMPLE body alone in a
 *      zip with NO MANIFEST.sha256. Expected: REJECT on
 *      MISSING_MANIFEST.
 *
 * Fixtures are built fresh in a temp dir each run; nothing here
 * writes to the servable tree. Exit 1 on any failed expectation.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const UNIFIED = path.join(WEBAPP, "scripts", "unified-ingestion-gate.mjs");
const DRIVER = path.join(WEBAPP, "gates", "run_gate_v3_host.py");
const F12 = path.resolve(WEBAPP, "..", "..", "f12-fixture-2026-12-20", "fo1_remediation_bundle_v1.zip");
const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

let passed = 0, failed = 0;
const check = (ok, label, detail = "") => {
  if (ok) { passed++; console.log(`  ✓ ${label}`); }
  else { failed++; console.log(`  ✗ FAIL: ${label}${detail ? ` — ${detail}` : ""}`); }
};

/* store-method zip writer (fixtures only) — same pattern as the
 * ingestion-gate harness */
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c; }
  return t;
})();
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
function zipStore(files) {
  const chunks = [], central = [];
  let offset = 0;
  for (const [name, data] of files) {
    const nb = Buffer.from(name, "utf8");
    const crc = crc32(data);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0x0800, 6);
    lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(data.length, 18); lh.writeUInt32LE(data.length, 22);
    lh.writeUInt16LE(nb.length, 26);
    chunks.push(lh, nb, data);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(0x0800, 8);
    ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(data.length, 20); ch.writeUInt32LE(data.length, 24);
    ch.writeUInt16LE(nb.length, 28); ch.writeUInt32LE(offset, 42);
    central.push(ch, nb);
    offset += 30 + nb.length + data.length;
  }
  const cdSize = central.reduce((a, c) => a + c.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(files.length, 8); eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(cdSize, 12); eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...chunks, ...central, eocd]);
}

const tmp = mkdtempSync(path.join(tmpdir(), "pd-unified-gate-"));
const write = (rel, data) => {
  const p = path.join(tmp, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, data);
  return p;
};
const manifestFor = (entries) =>
  entries.map(([name, data]) => `${sha256(Buffer.isBuffer(data) ? data : Buffer.from(data))}  ${name}`).join("\n") + "\n";
function runUnified(target, extra = []) {
  const r = spawnSync("node", [UNIFIED, target, ...extra], { encoding: "utf8" });
  return { exit: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

console.log("== Unified ingestion gate battery ==");

/* base positive package: the ruled SAMPLE body, manifest-listed */
const sampleBody = fs.readFileSync(path.join(WEBAPP, "data/canonical/bodies/EMT-M2-L01__EMT-M2-L01_SAMPLE_OPQRST_Standalone_Comprehensive.md"));
const baseEntries = [["lessons/EMT-M2-L01_SAMPLE.md", sampleBody]];
const basePkg = write("u0.zip", zipStore([...baseEntries, ["MANIFEST.sha256", Buffer.from(manifestFor(baseEntries))]]));

/* U0 — positive control with a FIXTURE reviewer packet */
{
  const emitPath = path.join(tmp, "u0-items.json");
  const d = spawnSync("python3", [DRIVER, "--package", basePkg, "--emit-items", emitPath], { encoding: "utf8" });
  check(d.status === 0 && fs.existsSync(emitPath), "U0 host driver emits normalized items for the positive package");
  const emitted = JSON.parse(fs.readFileSync(emitPath, "utf8"));
  const packet = {
    author_id: "battery-fixture-author",
    reviewer_id: "battery-fixture-reviewer",
    signature_sha256: sha256(Buffer.from("FIXTURE reviewer packet — unified-gate battery positive control; not a real review")),
    items: Object.fromEntries(emitted.items.map((it) => [it.item_id, {
      expected_sha256: it.expected_sha256,
      evidence_uri: "https://example.invalid/unified-gate-battery-fixture",
      evidence_sha256: sha256(Buffer.from(`fixture-evidence-${it.item_id}`)),
      verbatim_anchor: "SAMPLE and OPQRST assessment — battery fixture anchor",
    }])),
  };
  const packetPath = write("u0-reviewer-packet.json", Buffer.from(JSON.stringify(packet, null, 2)));
  const r = runUnified(basePkg, ["--reviewer-packet", packetPath]);
  check(r.exit === 0 && r.out.includes("VERDICT  ACCEPT"), "U0 positive control: unified ACCEPT with fixture reviewer packet", r.out.trim().split("\n").slice(-2).join(" | "));
  check(r.out.includes("PROVENANCE: ESTABLISHED"), "U0 provenance established only because the (fixture) packet verified at C01/C04");
}

/* U0b — positive, no packet */
{
  const r = runUnified(basePkg);
  check(r.exit === 0 && r.out.includes("VERDICT  ACCEPT"), "U0b positive without packet: unified ACCEPT", r.out.trim().split("\n").slice(-2).join(" | "));
  check(r.out.includes("PROVENANCE: NOT ESTABLISHED"), "U0b provenance honestly NOT ESTABLISHED without a packet");
}

/* U1 — authentic negative fixture (task case a) */
{
  check(fs.existsSync(F12) && sha256(fs.readFileSync(F12)).startsWith("670728f0"), "U1 fixture is the authentic FO1 bundle (sha256 670728f0…)");
  const r = runUnified(F12);
  check(r.exit === 1 && r.out.includes("VERDICT  REJECT"), "U1 authentic FO1 bundle REJECTED by the unified gate");
  check(r.out.includes("DUPLICATE_OPTION_TEXT") && r.out.includes("FO1-CMD-033") && r.out.includes("FO1-CMD-055"),
    "U1 substantive defect caught: duplicate keyed option text in FO1-CMD-033 and FO1-CMD-055");
  check(r.out.includes("LEDGER_MAPPING_INCONSISTENT") && r.out.includes("85/110"),
    "U1 substantive defect caught: ledger↔master mapping inconsistency on 85/110");
  check(!r.out.includes("ANSWER_IDENTITY") && !r.out.includes("MISSING_RATIONALE"),
    "U1 no schema-artifact flood (correctOption / rationales spellings are read as valid)");
}

/* U2 — tampering (task case b) */
{
  const flipped = Buffer.from(sampleBody);
  flipped[100] = flipped[100] ^ 0xff;
  const tamperedEntries = [["lessons/EMT-M2-L01_SAMPLE.md", flipped]];
  const pkgA = write("u2a.zip", zipStore([...tamperedEntries, ["MANIFEST.sha256", Buffer.from(manifestFor(baseEntries))]]));
  const ra = runUnified(pkgA);
  check(ra.exit === 1 && ra.out.includes("MANIFEST_MISMATCH"), "U2a one flipped body byte REJECTED on manifest mismatch");
  check(ra.out.includes("C02_INVENTORY_RECONCILIATION") || ra.out.includes("GATE_V3_SUBSTANTIVE"), "U2a Gate v3 layer also fires on the tampered bytes (C02)");

  const badManifest = manifestFor(baseEntries).replace(/^./, (c) => (c === "a" ? "b" : "a"));
  const pkgB = write("u2b.zip", zipStore([...baseEntries, ["MANIFEST.sha256", Buffer.from(badManifest)]]));
  const rb = runUnified(pkgB);
  check(rb.exit === 1 && rb.out.includes("MANIFEST_MISMATCH"), "U2b altered manifest hash REJECTED on manifest mismatch");
}

/* U3 — unsafe content (task case c) */
{
  const evil = Buffer.from("<!doctype html><html><body><h1>Lesson</h1><script>alert('x')</script></body></html>");
  const entries = [...baseEntries, ["lessons/extra.html", evil]];
  const pkg = write("u3.zip", zipStore([...entries, ["MANIFEST.sha256", Buffer.from(manifestFor(entries))]]));
  const r = runUnified(pkg);
  check(r.exit === 1 && r.out.includes("ACTIVE_CONTENT"), "U3 script-carrying member REJECTED on ACTIVE_CONTENT (rejected, never sanitized in)");
}

/* U4 — missing evidence (task case d) */
{
  const pkg = write("u4.zip", zipStore([["lessons/EMT-M2-L01_SAMPLE.md", sampleBody]]));
  const r = runUnified(pkg);
  check(r.exit === 1 && r.out.includes("MISSING_MANIFEST"), "U4 body with no MANIFEST.sha256 REJECTED on MISSING_MANIFEST");
}

console.log(`== Unified gate battery: ${passed} passed, ${failed} failed ==`);
process.exit(failed ? 1 : 0);
