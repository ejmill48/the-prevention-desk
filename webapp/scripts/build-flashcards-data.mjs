#!/usr/bin/env node
/**
 * Flashcards migration — data generation (Site-Tree Migration build
 * pass, Oct 21, 2026; Option 3 ruling at the seat).
 *
 * The 15-card starter decks (FC_DECKS) lived only in the baked site
 * tree (files/site/flashcards.html, an inline script) — inventory §4,
 * the flashcards MIGRATE item. This generator copies the deck object
 * VERBATIM out of that page into the webapp's data home:
 *   data/flashcards-decks.json     (the decks, byte-faithful parsed copy)
 *   data/flashcards-manifest.json  (provenance: source + sha256 + counts)
 *
 * The source page is the record of the composed decks; nothing is
 * edited, re-worded, or re-sorted in transit. No pack master is an
 * input (inventory §8 H-1: the masters live in hidden_files/pack-review/
 * and are never a fold source) — the input list is exactly one file,
 * files/site/flashcards.html.
 *
 * Writes are atomic (tmp file + rename) — the Oct 21 truncation rule.
 *
 * Usage: node scripts/build-flashcards-data.mjs [--check]
 *   --check: verify the on-disk outputs against the source page
 *            without writing (exit 1 on any drift).
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, renameSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const webappRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const goalRoot = join(webappRoot, "..");
const srcPath = join(goalRoot, "files", "site", "flashcards.html");
const outDir = join(webappRoot, "data");

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

const raw = readFileSync(srcPath);
const src = raw.toString("utf8");
const m = src.match(/var FC_DECKS=(\{.*?\});<\/script>/s);
if (!m) throw new Error("FC_DECKS script block not found in files/site/flashcards.html");
const decks = JSON.parse(m[1]);

const slugs = Object.keys(decks);
if (slugs.length !== 6) throw new Error(`expected 6 decks, found ${slugs.length}`);
let total = 0;
for (const [slug, deck] of Object.entries(decks)) {
  if (!deck.name || !deck.color || !Array.isArray(deck.cards)) {
    throw new Error(`${slug}: deck shape incomplete`);
  }
  if (deck.cards.length !== 15) {
    throw new Error(`${slug}: expected 15 cards, found ${deck.cards.length}`);
  }
  for (const c of deck.cards) {
    if (!c.d || !c.q || !c.a || !c.w || !c.c) {
      throw new Error(`${slug}: card missing a field (d/q/a/w/c)`);
    }
  }
  total += deck.cards.length;
}
if (total !== 90) throw new Error(`expected 90 cards total, found ${total}`);

function atomicWrite(path, text) {
  const tmp = `${path}.tmp-${process.pid}`;
  writeFileSync(tmp, text, "utf8");
  renameSync(tmp, path);
}

const checkOnly = process.argv.includes("--check");
const text = `${JSON.stringify(decks, null, 2)}\n`;
const manifest = {
  module: "Flashcards — 15-card starter decks (Site-Tree Migration fold)",
  phase: "Site-Tree Migration build pass — staged in tree only, not deployed",
  generatedBy: "webapp/scripts/build-flashcards-data.mjs",
  rule: "files/site/flashcards.html is the source of record; the deck object is copied verbatim. The baked page stays in the repo as record; it is never edited by this generator.",
  source: { file: "files/site/flashcards.html", sha256: sha256(raw) },
  decks: Object.fromEntries(slugs.map((s) => [s, decks[s].cards.length])),
  totalCards: total,
  output: { file: "data/flashcards-decks.json", sha256: sha256(Buffer.from(text, "utf8")) },
};

if (checkOnly) {
  let onDisk = null;
  try {
    onDisk = readFileSync(join(outDir, "flashcards-decks.json"), "utf8");
  } catch {
    onDisk = null;
  }
  let ok = false;
  if (onDisk !== null) {
    try {
      ok = JSON.stringify(JSON.parse(onDisk)) === JSON.stringify(decks);
    } catch {
      ok = false;
    }
  }
  console.log(`flashcards-decks.json: ${ok ? "MATCHES source page verbatim" : "DRIFT vs source page"}`);
  if (!ok) process.exit(1);
} else {
  atomicWrite(join(outDir, "flashcards-decks.json"), text);
  atomicWrite(join(outDir, "flashcards-manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`flashcards-decks.json: wrote 6 decks / ${total} cards (sha256 ${manifest.output.sha256.slice(0, 12)}…)`);
  console.log("flashcards-manifest.json: provenance written");
}
console.log("OK");
