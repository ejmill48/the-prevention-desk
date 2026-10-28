#!/usr/bin/env node
/**
 * IBC Module — flashcard deck generation (Oct 25, 2026).
 *
 * Emits the module's per-track flashcard decks from the ruled source of
 * record: the approved module pools as generated into
 *   data/questions/ibc-fi1.json   (44 items)
 *   data/questions/ibc-fi2.json   (85 items)
 * by scripts/build-ibc-module-data.mjs. Before transforming, this script
 * verifies each input's sha256 against data/questions/ibc-module-manifest.json
 * — the provenance chain must read whole, or the build fails.
 *
 * The transformation is the Desk's standing question→card shape (the
 * review card every graded run already renders): the card face is the
 * item's stem under its subsection eyebrow; the back is the correct
 * option, the item's own explanation, and its citation. Fields are
 * copied verbatim — no wording is authored, shortened, or re-sorted
 * here — and pool order is preserved (the player shuffles fresh cards;
 * its on-device piles key on card index, so order must stay stable:
 * the pools are generator-owned and append-only).
 *
 * Every pool item must be transformable: single-answer (type absent or
 * "single"), a valid answerIndex, a non-empty explanation, and a
 * citation. Anything else fails the build loudly rather than shipping
 * a card that can't show its source.
 *
 * Outputs:
 *   data/ibc-flashcards.json          (decks keyed by cert)
 *   data/ibc-flashcards-manifest.json (provenance: source sha256s,
 *                                      card counts, output sha256)
 * Writes are atomic (tmp file + rename) — the Oct 21 truncation rule.
 *
 * Usage: node scripts/build-ibc-flashcards-data.mjs [--check]
 *   --check: verify the on-disk outputs against the pools without
 *            writing (exit 1 on any drift).
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, renameSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const webappRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = join(webappRoot, "data");
const questionsDir = join(dataDir, "questions");

const TRACKS = [
  { cert: "fi1", file: "ibc-fi1.json", expect: 44, name: "2021 IBC Module — Fire Inspector I", color: "#E4572E" },
  { cert: "fi2", file: "ibc-fi2.json", expect: 85, name: "2021 IBC Module — Fire Inspector II", color: "#B3271E" },
];

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

function writeAtomic(path, text) {
  const tmp = `${path}.tmp`;
  writeFileSync(tmp, text, "utf8");
  renameSync(tmp, path);
}

const moduleManifest = JSON.parse(readFileSync(join(questionsDir, "ibc-module-manifest.json"), "utf8"));

const decks = {};
const manifest = {
  module: "IBC Module flashcards (2021 IBC in FI-I / FI-II)",
  generatedBy: "webapp/scripts/build-ibc-flashcards-data.mjs",
  rule:
    "Decks derive verbatim from the generated module pools (data/questions/ibc-fi{1,2}.json), whose sha256s must match data/questions/ibc-module-manifest.json. Card = stem / correct option / explanation / citation, pool order preserved.",
  tracks: {},
};

for (const track of TRACKS) {
  const raw = readFileSync(join(questionsDir, track.file));
  const sourceSha = sha256(raw);
  const recorded = moduleManifest.tracks?.[track.cert]?.sha256;
  if (recorded !== sourceSha) {
    throw new Error(
      `${track.file}: sha256 ${sourceSha} does not match ibc-module-manifest.json (${recorded}) — the module data chain is broken; refusing to build decks on unverified pools.`,
    );
  }
  const items = JSON.parse(raw.toString("utf8"));
  if (!Array.isArray(items) || items.length !== track.expect) {
    throw new Error(`${track.file}: expected ${track.expect} items, found ${Array.isArray(items) ? items.length : "non-array"}`);
  }
  const cards = items.map((q) => {
    const where = `${track.file}: ${q.id ?? "<no id>"}`;
    if (q.type !== undefined && q.type !== "single") {
      throw new Error(`${where}: type=${q.type} — only single-answer items become cards`);
    }
    if (!Number.isInteger(q.answerIndex) || q.answerIndex < 0 || q.answerIndex >= (q.options?.length ?? 0)) {
      throw new Error(`${where}: answerIndex does not resolve to an option`);
    }
    if (!q.explanation) throw new Error(`${where}: no explanation — a card back needs the why`);
    if (!q.citation) throw new Error(`${where}: no citation — a card that can't show its source does not ship`);
    return {
      d: q.subsection ?? q.domain,
      q: q.stem,
      a: q.options[q.answerIndex],
      w: q.explanation,
      c: q.citation,
    };
  });
  decks[track.cert] = { name: track.name, color: track.color, cards };
  manifest.tracks[track.cert] = {
    source: `data/questions/${track.file}`,
    sourceSha256: sourceSha,
    cards: cards.length,
  };
}

const decksText = `${JSON.stringify(decks, null, 1)}\n`;
manifest.outputSha256 = sha256(Buffer.from(decksText, "utf8"));
const manifestText = `${JSON.stringify(manifest, null, 1)}\n`;

const checkOnly = process.argv.includes("--check");
const decksPath = join(dataDir, "ibc-flashcards.json");
const manifestPath = join(dataDir, "ibc-flashcards-manifest.json");

if (checkOnly) {
  let drift = false;
  for (const [path, text, label] of [
    [decksPath, decksText, "ibc-flashcards.json"],
    [manifestPath, manifestText, "ibc-flashcards-manifest.json"],
  ]) {
    let onDisk = null;
    try {
      onDisk = readFileSync(path, "utf8");
    } catch {
      onDisk = null;
    }
    if (onDisk !== text) {
      console.log(`${label}: DRIFT vs pools`);
      drift = true;
    } else {
      console.log(`${label}: MATCHES pools verbatim`);
    }
  }
  process.exit(drift ? 1 : 0);
}

writeAtomic(decksPath, decksText);
writeAtomic(manifestPath, manifestText);
for (const track of TRACKS) {
  console.log(`${track.cert}: wrote ${manifest.tracks[track.cert].cards} cards (source sha256 ${manifest.tracks[track.cert].sourceSha256.slice(0, 12)}…)`);
}
console.log("ibc-flashcards-manifest.json: provenance written");
console.log("OK");
