#!/usr/bin/env node
/**
 * Ingestion-gate battery — scripts/ingestion-gate.mjs (Increment 09).
 *
 * Builds its fixtures fresh each run from custody/tree sources of
 * record and asserts the gate's verdicts. Fixture provenance:
 *  F1  POSITIVE — the ruled EMT-M2-L01 SAMPLE body, byte-exact from
 *      data/canonical/bodies, in a zip with a correct manifest.
 *      Expect ACCEPT.
 *  F2  GENUINE — the custodied AdvExp01 package (Gemini custody,
 *      sha256 6867724f…): contains the quarantined UN1005 scenario.
 *      Expect REJECT with ERG_TABLE_ROUTING_DEFECT.
 *  F3  FO-I REGRESSION — items FO1-CMD-073..092 parsed out of the
 *      custodied FO-I QA canonical doc export (the V3 corrections
 *      doc, Drive export in Gemini custody) into a structured bank,
 *      with a submission.json claiming balanced keys. The gate must
 *      judge the CONTENT: verified key distribution A12/B8/C0/D0.
 *      Expect REJECT with KEY_CONCENTRATION. (This fixture is a
 *      DERIVED test artifact built from custodied bytes — it is not,
 *      and is never represented as, the authentic rejected FO-I
 *      archive; see F12.)
 *  F4  ADVERSARIAL — F1's body with one byte flipped, manifest kept.
 *      Expect REJECT with MANIFEST_MISMATCH.
 *  F5  ADVERSARIAL — F1 plus submission.json asserting
 *      scoredSimulationEligible: true. Expect REJECT SCORED_SIM_ELIGIBLE.
 *  F6  ADVERSARIAL — the quarantined HM_AWARENESS-M2-L02 player bytes
 *      renamed to an innocent filename with a correct manifest.
 *      Expect REJECT HELD_CONTENT_RESUBMITTED (content hash, not name).
 *  F7  NEGATIVE — a structurally valid zip with zero members, and a
 *      zero-byte file. Expect REJECT EMPTY_ARCHIVE / UNREADABLE.
 *  F8  NEGATIVE — a body stating an unknown lesson code.
 *      Expect REJECT UNKNOWN_LESSON_IDENTITY.
 *  F9  ADVERSARIAL — the SAMPLE body with its title line swapped for
 *      another slot's title (identity substitution). Expect REJECT
 *      TITLE_MISMATCH.
 *  F10 SYNTHETIC NEGATIVE — a 20-item bank whose items share one
 *      identical rationale text (clearly synthetic fixture data).
 *      Expect REJECT GROUPED_RATIONALES.
 *  F11 REGISTRY COMPARISON (Delivery Guard spec) — the canonical
 *      registry inside the preserved nav-v4-of-record archive
 *      (Gemini custody, zip sha256 377b5f7e…) vs this tree's
 *      data/canonical/canonical-registry.json: version, the 152
 *      identity set in order, and every body pin must agree —
 *      missing / additional / duplicate / substituted identities
 *      would fail here.
 *  F12 AUTHENTIC FO-I ARCHIVE — the pinned rejected archive
 *      (sha256 670728f0…) was recovered by Eric on Dec 20, 2026 and
 *      sits in ~/workspace/f12-fixture-2026-12-20/ (one of the scan
 *      directories below). While the bytes are absent the execution
 *      is reported BLOCKED (fixture slot ready), never fabricated
 *      and never substituted.
 *
 * Exit 1 on any failed expectation. BLOCKED (F12) is reported, not
 * failed — the blocker is external custody, named with evidence.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inflateRawSync } from "node:zlib";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const GATE = path.join(WEBAPP, "scripts", "ingestion-gate.mjs");
const CUSTODY = path.resolve(WEBAPP, "..", "..", "gemini-session11-custody");
const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

let passed = 0, failed = 0, blocked = 0;
const check = (ok, label, detail = "") => {
  if (ok) { passed++; console.log(`  ✓ ${label}`); }
  else { failed++; console.log(`  ✗ FAIL: ${label}${detail ? ` — ${detail}` : ""}`); }
};

/* store-method zip writer (fixtures only) */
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
function readZip(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 66000); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("no eocd");
  const count = buf.readUInt16LE(eocd + 10);
  let off = buf.readUInt32LE(eocd + 16);
  const members = [];
  for (let n = 0; n < count; n++) {
    const method = buf.readUInt16LE(off + 10);
    const csize = buf.readUInt32LE(off + 20);
    const nlen = buf.readUInt16LE(off + 28), elen = buf.readUInt16LE(off + 30), clen = buf.readUInt16LE(off + 32);
    const lho = buf.readUInt32LE(off + 42);
    const name = buf.toString("utf8", off + 46, off + 46 + nlen);
    off += 46 + nlen + elen + clen;
    if (name.endsWith("/")) continue;
    const lnlen = buf.readUInt16LE(lho + 26), lelen = buf.readUInt16LE(lho + 28);
    const raw = buf.subarray(lho + 30 + lnlen + lelen, lho + 30 + lnlen + lelen + csize);
    members.push({ name, data: method === 8 ? inflateRawSync(raw) : Buffer.from(raw) });
  }
  return members;
}

const tmp = mkdtempSync(path.join(tmpdir(), "pd-ingestion-gate-"));
const write = (rel, data) => {
  const p = path.join(tmp, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, data);
  return p;
};
const manifestFor = (entries) =>
  entries.map(([name, data]) => `${sha256(Buffer.isBuffer(data) ? data : Buffer.from(data))}  ${name}`).join("\n") + "\n";
function runGate(target) {
  try {
    const out = execFileSync("node", [GATE, target], { encoding: "utf8" });
    return { exit: 0, out };
  } catch (e) {
    return { exit: e.status ?? 1, out: `${e.stdout ?? ""}${e.stderr ?? ""}` };
  }
}

console.log("== Ingestion gate battery ==");

/* F1 — positive */
const sampleBody = fs.readFileSync(path.join(WEBAPP, "data/canonical/bodies/EMT-M2-L01__EMT-M2-L01_SAMPLE_OPQRST_Standalone_Comprehensive.md"));
const f1Entries = [["lessons/EMT-M2-L01_SAMPLE.md", sampleBody]];
const f1 = write("f1.zip", zipStore([...f1Entries, ["MANIFEST.sha256", Buffer.from(manifestFor(f1Entries))]]));
{
  const r = runGate(f1);
  check(r.exit === 0 && r.out.includes("ACCEPT"), "F1 positive: ruled SAMPLE body package ACCEPTED", r.out.trim().split("\n")[0]);
}

/* F2 — genuine AdvExp01 */
{
  const adv = path.join(CUSTODY, "TPD_AdvExp01_HMAwareness_Labs_Calcs_Instructor_20261219.zip");
  check(fs.existsSync(adv) && sha256(fs.readFileSync(adv)).startsWith("6867724f"), "F2 fixture is the custodied AdvExp01 archive (sha256 6867724f…)");
  const r = runGate(adv);
  check(r.exit === 1 && r.out.includes("ERG_TABLE_ROUTING_DEFECT"), "F2 genuine AdvExp01 REJECTED for the ERG routing defect on content", r.out.trim().split("\n").slice(0, 2).join(" | "));
}

/* F3 — FO-I regression, derived from the custodied QA doc export */
{
  const doc = fs.readFileSync(path.join(CUSTODY, "fo1-qa-canonical-doc-export.txt"), "utf8");
  const starts = [...doc.matchAll(/^\d+\.\s+(FO1-CMD-\d{3})\b/gm)];
  const items = [];
  for (let i = 0; i < starts.length; i++) {
    const seg = doc.slice(starts[i].index, i + 1 < starts.length ? starts[i + 1].index : undefined);
    const options = {};
    let correct = null;
    for (const m of seg.matchAll(/\*\s([A-D])\.\s(.+)/g)) {
      options[m[1]] = m[2].replace(/\s*\[CORRECT\]\s*$/, "").trim();
      if (/\[CORRECT\]/.test(m[2])) correct = m[1];
    }
    const rIdx = seg.indexOf("Rationales:");
    const rats = rIdx >= 0 ? [...seg.slice(rIdx).matchAll(/\*\s([A-D]):\s(.+)/g)].map((m) => m[2].trim()) : [];
    const stem = (seg.split("\n").slice(1).join("\n").match(/^([\s\S]*?)\n\s*\*\sA\./) ?? [])[1]?.trim() ?? "";
    items.push({ id: starts[i][1], stem, options, correct, rationale: rats.join(" | "), citation: "NFPA 1020 (2025) Ch. 9" });
  }
  const dist = {};
  for (const it of items) dist[it.correct] = (dist[it.correct] ?? 0) + 1;
  check(items.length === 20 && dist.A === 12 && dist.B === 8 && !dist.C && !dist.D,
    "F3 fixture ground truth: 20 items parsed from the custodied doc, keys A12/B8/C0/D0 (matches the verified QA record)",
    JSON.stringify(dist));
  const bank = Buffer.from(JSON.stringify({ bank: "FO1-CMD-073-092 (derived fixture)", items }, null, 2));
  const sub = Buffer.from(JSON.stringify({ package: "FO1 corrections — balanced key distribution", scoredSimulationEligible: false }, null, 2));
  const entries = [["fo1-bank.json", bank], ["submission.json", sub]];
  const dir = path.join(tmp, "f3");
  write("f3/fo1-bank.json", bank); write("f3/submission.json", sub);
  write("f3/MANIFEST.sha256", Buffer.from(manifestFor(entries)));
  const r = runGate(dir);
  check(r.exit === 1 && r.out.includes("KEY_CONCENTRATION"), "F3 FO-I regression REJECTED on content (key concentration), despite the 'balanced' metadata claim", r.out.trim().split("\n")[0]);
}

/* F4 — tampered positive */
{
  const bad = Buffer.from(sampleBody);
  bad[100] = bad[100] ^ 0xff;
  const entries = [["lessons/EMT-M2-L01_SAMPLE.md", sampleBody]];
  const dir = path.join(tmp, "f4");
  write("f4/lessons/EMT-M2-L01_SAMPLE.md", bad);
  write("f4/MANIFEST.sha256", Buffer.from(manifestFor(entries)));
  const r = runGate(dir);
  check(r.exit === 1 && r.out.includes("MANIFEST_MISMATCH"), "F4 one flipped byte REJECTED on manifest mismatch");
}

/* F5 — scored eligibility lie */
{
  const dir = path.join(tmp, "f5");
  const sub = Buffer.from(JSON.stringify({ scoredSimulationEligible: true }));
  const entries = [["lessons/EMT-M2-L01_SAMPLE.md", sampleBody], ["submission.json", sub]];
  write("f5/lessons/EMT-M2-L01_SAMPLE.md", sampleBody); write("f5/submission.json", sub);
  write("f5/MANIFEST.sha256", Buffer.from(manifestFor(entries)));
  const r = runGate(dir);
  check(r.exit === 1 && r.out.includes("SCORED_SIM_ELIGIBLE"), "F5 scoredSimulationEligible:true REJECTED wherever it is asserted");
}

/* F6 — held content under an innocent name */
{
  const player = fs.readFileSync(path.join(WEBAPP, "data/canonical/quarantined/HM_AWARENESS-M2-L02__player.html"));
  const entries = [["lessons/renamed-lesson.html", player]];
  const dir = path.join(tmp, "f6");
  write("f6/lessons/renamed-lesson.html", player);
  write("f6/MANIFEST.sha256", Buffer.from(manifestFor(entries)));
  const r = runGate(dir);
  check(r.exit === 1 && r.out.includes("HELD_CONTENT_RESUBMITTED"), "F6 quarantined player bytes REJECTED by content hash under a renamed file");
}

/* F7 — empty archives */
{
  const emptyZip = write("f7.zip", zipStore([]));
  const r1 = runGate(emptyZip);
  check(r1.exit === 1 && (r1.out.includes("EMPTY_ARCHIVE") || r1.out.includes("UNREADABLE")), "F7a zero-member zip REJECTED");
  const zero = write("f7b.zip", Buffer.alloc(0));
  const r2 = runGate(zero);
  check(r2.exit === 1, "F7b zero-byte file REJECTED (fail closed)");
}

/* F8 — unknown lesson identity */
{
  const body = Buffer.from(sampleBody.toString("utf8").replaceAll("EMT-M2-L01", "XXX-M9-L99"));
  const entries = [["lessons/XXX-M9-L99.md", body]];
  const dir = path.join(tmp, "f8");
  write("f8/lessons/XXX-M9-L99.md", body);
  write("f8/MANIFEST.sha256", Buffer.from(manifestFor(entries)));
  const r = runGate(dir);
  check(r.exit === 1 && r.out.includes("UNKNOWN_LESSON_IDENTITY"), "F8 unknown lesson code REJECTED");
}

/* F9 — title substitution */
{
  const registry = JSON.parse(fs.readFileSync(path.join(WEBAPP, "data/canonical/canonical-registry.json"), "utf8"));
  const otherTitle = registry.lessons.find((l) => l.lessonId === "EMT-M1-L01").title;
  const body = Buffer.from(sampleBody.toString("utf8").replaceAll("SAMPLE & OPQRST Structured Patient History", otherTitle));
  const entries = [["lessons/EMT-M2-L01_SAMPLE.md", body]];
  const dir = path.join(tmp, "f9");
  write("f9/lessons/EMT-M2-L01_SAMPLE.md", body);
  write("f9/MANIFEST.sha256", Buffer.from(manifestFor(entries)));
  const r = runGate(dir);
  check(r.exit === 1 && r.out.includes("TITLE_MISMATCH"), "F9 substituted title REJECTED — content must match the identity it claims");
}

/* F10 — synthetic grouped rationales */
{
  const items = Array.from({ length: 20 }, (_, i) => ({
    id: `SYN-Q-${String(i + 1).padStart(3, "0")}`,
    stem: `Synthetic fixture question number ${i + 1} about topic ${["hydrants", "ladders", "hose", "alarms"][i % 4]} procedure variant ${i}.`,
    options: { A: `option alpha ${i}`, B: `option bravo ${i}`, C: `option charlie ${i}`, D: `option delta ${i}` },
    correct: "ABCD"[i % 4],
    rationale: "This is the correct procedure per the referenced standard.",
    citation: "NFPA 1010 (2024) Ch. 6",
  }));
  const bank = Buffer.from(JSON.stringify({ items }, null, 2));
  const entries = [["bank.json", bank]];
  const dir = path.join(tmp, "f10");
  write("f10/bank.json", bank);
  write("f10/MANIFEST.sha256", Buffer.from(manifestFor(entries)));
  const r = runGate(dir);
  check(r.exit === 1 && r.out.includes("GROUPED_RATIONALES"), "F10 one shared rationale across 20 items REJECTED (grouped rationales)");
}

/* F11 — registry comparison against the preserved authoritative manifest */
{
  const navZip = path.join(CUSTODY, "canonical-nav-correction-candidate-v4-2026-12-19.zip");
  check(fs.existsSync(navZip) && sha256(fs.readFileSync(navZip)).startsWith("377b5f7e"), "F11 preserved nav-v4-of-record archive present in custody (sha256 377b5f7e…)");
  const members = readZip(fs.readFileSync(navZip));
  const regMember = members.find((m) => m.name.endsWith("shared/canonical-registry.json"));
  const authoritative = JSON.parse(regMember.data.toString("utf8"));
  const tree = JSON.parse(fs.readFileSync(path.join(WEBAPP, "data/canonical/canonical-registry.json"), "utf8"));
  check(sha256(regMember.data) === sha256(fs.readFileSync(path.join(WEBAPP, "data/canonical/canonical-registry.json"))),
    "F11 tree registry is byte-identical to the preserved authoritative registry (sha256 3f56235d…)");
  const aIds = authoritative.lessons.map((l) => l.lessonId), tIds = tree.lessons.map((l) => l.lessonId);
  check(aIds.length === 152 && new Set(aIds).size === 152 && JSON.stringify(aIds) === JSON.stringify(tIds),
    "F11 152 identities: none missing, additional, duplicated, or substituted (ordered set equal)");
  check(JSON.stringify(authoritative.bodies) === JSON.stringify(tree.bodies) && authoritative.version === tree.version,
    `F11 body pins + registry version agree (${tree.version})`);
}

/* F12 — authentic rejected FO-I archive: custody slot */
{
  const scanDirs = [CUSTODY, path.resolve(WEBAPP, "..", "..", "foi-handoff-2026-12-19"), path.resolve(WEBAPP, "..", "..", "integration-2026-12-19"), path.resolve(WEBAPP, "..", "..", "f12-fixture-2026-12-20")];
  let found = null;
  for (const dir of scanDirs) {
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir)) {
      if (!name.toLowerCase().endsWith(".zip")) continue;
      const p = path.join(dir, name);
      if (sha256(fs.readFileSync(p)).startsWith("670728f0")) found = p;
    }
  }
  if (found) {
    const r = runGate(found);
    check(r.exit === 1, "F12 authentic rejected FO-I archive REJECTED by the gate on substantive content", r.out.trim().split("\n")[0]);
  } else {
    blocked++;
    console.log("  ◌ BLOCKED: F12 authentic FO-I archive (sha256 670728f0…) is NOT in this VM — last recorded in the owner's Library custody. Fixture slot stands ready in this harness; execution BLOCKED on custody. No substitute was fabricated or used.");
  }
}

console.log(`== Ingestion gate battery: ${passed} passed, ${failed} failed, ${blocked} blocked (external custody) ==`);
process.exit(failed === 0 ? 0 : 1);
