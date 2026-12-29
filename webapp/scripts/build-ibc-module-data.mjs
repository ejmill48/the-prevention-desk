#!/usr/bin/env node
/**
 * IBC Module — Phase 3 data generation (Oct 21, 2026).
 *
 * Emits the webapp's module data files from the ruled source of record:
 * the Eric-approved pool artifacts in
 *   hidden_files/ibc-module-2026-10-21/pools/fi{1,2}-batch-*.json
 * (96 of 96 items, reviewStatus "eric-approved"; see the write-in record
 * in the same folder).
 *
 * The pools are the ONLY item source. This script copies item objects
 * verbatim — no field is added, dropped, or edited — into:
 *   data/questions/ibc-fi1.json   (44 items)
 *   data/questions/ibc-fi2.json   (85 items — the original 52 plus the
 *     Session-1 merge's 33, carried as pools/fi2-batch-07-session1.json;
 *     the merge landed directly in the data file on Oct 24, 2026 and the
 *     pool artifact + this generator were recomposed to it on Oct 25,
 *     2026 so the provenance chain reads whole again — see files/Session
 *     1 Merge - Provenance Packet - 2026-10-25.md)
 * and writes a provenance manifest:
 *   data/questions/ibc-module-manifest.json
 * (source file names + sha256 + item counts, output sha256s).
 *
 * The live bank files (fi1.json, fi2.json, fi2-timed.json, ...) are NOT
 * touched: bank payloads change only through the LANDED-MANIFEST path at
 * deploy composition. Writes are atomic (tmp file + rename in the same
 * directory) — the Oct 21 truncation incident rule.
 *
 * Usage: node scripts/build-ibc-module-data.mjs [--check]
 *   --check: verify the on-disk outputs against the pool artifacts
 *            without writing (exit 1 on any drift).
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, renameSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const webappRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const goalRoot = join(webappRoot, "..");
const poolsDir = join(goalRoot, "hidden_files", "ibc-module-2026-10-21", "pools");
const outDir = join(webappRoot, "data", "questions");

const TRACKS = [
  { cert: "fi1", prefix: "fi1-batch-", out: "ibc-fi1.json", expect: 44 },
  { cert: "fi2", prefix: "fi2-batch-", out: "ibc-fi2.json", expect: 85 },
];

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

function loadTrack(track) {
  const files = readdirSync(poolsDir)
    .filter((f) => f.startsWith(track.prefix) && f.endsWith(".json"))
    .sort();
  if (files.length === 0) throw new Error(`no pool files for ${track.cert}`);
  const sources = [];
  const items = [];
  const seen = new Set();
  for (const file of files) {
    const raw = readFileSync(join(poolsDir, file));
    const batch = JSON.parse(raw.toString("utf8"));
    if (!Array.isArray(batch)) throw new Error(`${file}: not an array`);
    for (const q of batch) {
      if (q.reviewStatus !== "eric-approved") {
        throw new Error(`${file}: ${q.id} reviewStatus=${q.reviewStatus} (expected eric-approved)`);
      }
      if (seen.has(q.id)) throw new Error(`duplicate item id ${q.id}`);
      seen.add(q.id);
      items.push(q);
    }
    sources.push({ file, sha256: sha256(raw), items: batch.length });
  }
  if (items.length !== track.expect) {
    throw new Error(`${track.cert}: expected ${track.expect} items, got ${items.length}`);
  }
  return { sources, items };
}

function atomicWrite(path, text) {
  const tmp = `${path}.tmp-${process.pid}`;
  writeFileSync(tmp, text, "utf8");
  renameSync(tmp, path);
}

const checkOnly = process.argv.includes("--check");
const manifest = {
  module: "IBC Module (2021 IBC in FI-I / FI-II)",
  phase: "Phase 3 wiring — staged in tree only, not deployed",
  generatedBy: "webapp/scripts/build-ibc-module-data.mjs",
  rule: "Pool artifacts are the source of record; outputs are verbatim copies. Bank files change only via LANDED-MANIFEST composition.",
  tracks: {},
};

let drift = false;
for (const track of TRACKS) {
  const { sources, items } = loadTrack(track);
  const text = `${JSON.stringify(items, null, 2)}\n`;
  const outPath = join(outDir, track.out);
  manifest.tracks[track.cert] = {
    file: track.out,
    items: items.length,
    sha256: sha256(Buffer.from(text, "utf8")),
    sources,
  };
  if (checkOnly) {
    let onDisk = null;
    try {
      onDisk = readFileSync(outPath, "utf8");
    } catch {
      onDisk = null;
    }
    // Deep-compare parsed content (formatting-insensitive).
    let ok = false;
    if (onDisk !== null) {
      try {
        ok = JSON.stringify(JSON.parse(onDisk)) === JSON.stringify(items);
      } catch {
        ok = false;
      }
    }
    console.log(`${track.out}: ${ok ? "MATCHES pools verbatim" : "DRIFT vs pools"}`);
    if (!ok) drift = true;
  } else {
    atomicWrite(outPath, text);
    console.log(`${track.out}: wrote ${items.length} items (sha256 ${manifest.tracks[track.cert].sha256.slice(0, 12)}…)`);
  }
}

if (!checkOnly) {
  atomicWrite(join(outDir, "ibc-module-manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log("ibc-module-manifest.json: provenance written");
}
if (drift) process.exit(1);
console.log("OK");
