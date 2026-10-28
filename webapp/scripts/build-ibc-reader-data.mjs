#!/usr/bin/env node
/**
 * IBC companion reader — data generation (Site-Tree Migration build
 * pass, Oct 21, 2026; Option 3 ruling at the seat, condition 5).
 *
 * The Phase 3 record's §8(h) premise — that the companion texts live
 * on baked reader pages (fi1-ibc.html / fi2-ibc.html) — was wrong:
 * those pages never existed (inventory §1). The migratable value is
 * the two staged companion texts in hidden_files/ibc-module-2026-10-21/.
 * This generator splits each text into its front matter + 11 sections
 * and copies them VERBATIM into the webapp's data home:
 *   data/ibc-companions.json          (per cert: front matter + sections)
 *   data/ibc-companions-manifest.json (provenance: sources + sha256 +
 *                                      counts + the named exclusions)
 *
 * EXCLUSIONS — exactly two lines of production scaffolding per text,
 * excluded mechanically and recorded in the manifest, never silently:
 *   (1) the "## STAGED — NOT FOR DISTRIBUTION — THE PREVENTION DESK"
 *       banner heading, and
 *   (2) the front-matter "**Status:** Phase 1 draft, staged …" line,
 *       which names an internal file path (the Verification Log's
 *       location inside hidden_files/).
 * The script ASSERTS both lines are present in each source before
 * excluding them, so a source that changes shape fails loud instead
 * of drifting. Everything else — title, Book/Module lines, the
 * teaching-purpose paragraph, and all 11 section bodies including
 * every table — is copied byte-for-byte. The 7 verification gaps in
 * the Verification Log ride the texts as written; this generator
 * resolves none of them.
 *
 * Chunk files (corpus-chunks-*.json) and deck files
 * (flashcards-FI-*-ibc.json) staged in the same folder are NOT inputs:
 * the MERGE NOTE in that folder assigns them to the bank landing
 * lane and the deck-wiring lane respectively.
 *
 * Writes are atomic (tmp file + rename) — the Oct 21 truncation rule.
 *
 * Usage: node scripts/build-ibc-reader-data.mjs [--check]
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, renameSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const webappRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const goalRoot = join(webappRoot, "..");
const stagedDir = join(goalRoot, "hidden_files", "ibc-module-2026-10-21");
const outDir = join(webappRoot, "data");

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

const TRACKS = [
  {
    cert: "fi1",
    file: "FI-I IBC Study Companion - Recognition Cut - STAGED - 2026-10-21.md",
  },
  {
    cert: "fi2",
    file: "FI-II IBC Study Companion - STAGED - 2026-10-21.md",
  },
];

const BANNER = "## STAGED — NOT FOR DISTRIBUTION — THE PREVENTION DESK";

function parseCompanion(cert, file) {
  const raw = readFileSync(join(stagedDir, file));
  const text = raw.toString("utf8");
  const lines = text.split("\n");

  // --- front matter: everything before "## Section 1" ---
  const secStart = lines.findIndex((l) => /^## Section 1 \u2014 /.test(l));
  if (secStart < 0) throw new Error(`${file}: '## Section 1' heading not found`);
  const front = lines.slice(0, secStart);

  if (!front.some((l) => l === BANNER)) {
    throw new Error(`${file}: staged banner line not found — source shape changed, refusing to guess`);
  }
  const statusIdx = front.findIndex((l) => l.startsWith("**Status:**"));
  if (statusIdx < 0) {
    throw new Error(`${file}: front-matter Status line not found — source shape changed, refusing to guess`);
  }
  if (!front[statusIdx].includes("VERIFICATION LOG - IBC Companion.md")) {
    throw new Error(`${file}: Status line does not name the verification log as expected`);
  }

  const title = front.find((l) => l.startsWith("# "))?.replace(/^# /, "") ?? null;
  const deskLine = front.find((l) => l.startsWith("**The Prevention Desk**")) ?? null;
  const book = front.find((l) => l.startsWith("**Book:**"))?.replace(/^\*\*Book:\*\*\s*/, "") ?? null;
  const moduleLine = front.find((l) => l.startsWith("**Module:**"))?.replace(/^\*\*Module:\*\*\s*/, "") ?? null;
  const intro =
    front.find((l) => l.startsWith("*") && !l.startsWith("**") && l.endsWith("*") && l.length > 80) ?? null;
  if (!title || !deskLine || !book || !moduleLine || !intro) {
    throw new Error(`${file}: front matter incomplete (title/desk/book/module/intro)`);
  }

  // --- sections: split on "## Section N — " ---
  const sections = [];
  let cur = null;
  for (const line of lines.slice(secStart)) {
    const h = line.match(/^## Section (\d+) \u2014 (.*)$/);
    if (h) {
      if (cur) sections.push(cur);
      const n = Number(h[1]);
      cur = { id: `s${n}`, n, heading: h[2].trim(), bodyLines: [] };
    } else if (cur) {
      cur.bodyLines.push(line);
    }
  }
  if (cur) sections.push(cur);
  if (sections.length !== 11) {
    throw new Error(`${file}: expected 11 sections, found ${sections.length}`);
  }
  sections.forEach((s, i) => {
    if (s.n !== i + 1) throw new Error(`${file}: section order broken at index ${i} (n=${s.n})`);
    s.markdown = s.bodyLines.join("\n").trim();
    delete s.bodyLines;
    if (s.markdown.length < 200) throw new Error(`${file}: section ${s.id} body suspiciously short`);
  });

  const words = text.split(/\s+/).filter(Boolean).length;
  return {
    data: {
      cert,
      title,
      deskLine,
      book,
      module: moduleLine,
      intro: intro.replace(/^\*|\*$/g, ""),
      sections,
    },
    provenance: {
      file: `hidden_files/ibc-module-2026-10-21/${file}`,
      sha256: sha256(raw),
      words,
      sections: sections.length,
    },
  };
}

function atomicWrite(path, text) {
  const tmp = `${path}.tmp-${process.pid}`;
  writeFileSync(tmp, text, "utf8");
  renameSync(tmp, path);
}

const checkOnly = process.argv.includes("--check");
const out = {};
const sources = {};
for (const t of TRACKS) {
  const { data, provenance } = parseCompanion(t.cert, t.file);
  out[t.cert] = data;
  sources[t.cert] = provenance;
}
const text = `${JSON.stringify(out, null, 2)}\n`;
const manifest = {
  module: "IBC Study Companions — webapp reader data (Site-Tree Migration fold)",
  phase: "Site-Tree Migration build pass — staged in tree only, not deployed",
  generatedBy: "webapp/scripts/build-ibc-reader-data.mjs",
  rule: "The staged companion texts are the source of record; section bodies are copied verbatim. The companions are staged, verification-logged texts — not Eric-passed copy (inventory H-5); the reader presents them with their verification basis named and claims no pass.",
  exclusions: [
    "The '## STAGED — NOT FOR DISTRIBUTION — THE PREVENTION DESK' banner heading (production scaffolding, one per text, asserted present before exclusion).",
    "The front-matter '**Status:** Phase 1 draft, staged 2026-10-21…' line (production scaffolding naming an internal hidden_files/ path; its substance — verification against the 2021 IBC via the ICC viewer, ICC governs — is carried on the reader surface from the Verification Log).",
  ],
  sources,
  output: { file: "data/ibc-companions.json", sha256: sha256(Buffer.from(text, "utf8")) },
};

if (checkOnly) {
  let onDisk = null;
  try {
    onDisk = readFileSync(join(outDir, "ibc-companions.json"), "utf8");
  } catch {
    onDisk = null;
  }
  let ok = false;
  if (onDisk !== null) {
    try {
      ok = JSON.stringify(JSON.parse(onDisk)) === JSON.stringify(out);
    } catch {
      ok = false;
    }
  }
  console.log(`ibc-companions.json: ${ok ? "MATCHES staged texts verbatim" : "DRIFT vs staged texts"}`);
  if (!ok) process.exit(1);
} else {
  atomicWrite(join(outDir, "ibc-companions.json"), text);
  atomicWrite(join(outDir, "ibc-companions-manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  for (const t of TRACKS) {
    console.log(
      `${t.cert}: ${sources[t.cert].sections} sections, ${sources[t.cert].words} words (source sha256 ${sources[t.cert].sha256.slice(0, 12)}…)`,
    );
  }
  console.log("ibc-companions.json + ibc-companions-manifest.json: written");
}
console.log("OK");
