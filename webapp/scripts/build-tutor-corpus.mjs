#!/usr/bin/env node
/**
 * AI Tutor Step 2 — corpus ingestion (spec §2.3).
 *
 * Emits webapp/data/tutor/corpus.json + webapp/data/glossary.json +
 * webapp/data/tutor/manifest.json. Run at integration and on ANY bank
 * change:  node scripts/build-tutor-corpus.mjs
 *
 * CORPUS BOUNDARY (hard rule, spec §2.3): inputs are ONLY the shipped bank
 * files in webapp/data/questions/, the shipped glossary page, the shipped
 * member docs, and the paid drill master. EMT Assembly A drafts, EMT/FF-I
 * wave drafts, and the DRAFT *-pack.html masters live outside these paths
 * and are never read — this script has no path to them. Any bank item with
 * flagged = true is excluded. The script ASSERTS the boundary at the end
 * (draft-id patterns, flag strings) and fails the build if it is violated.
 *
 * Depth: question chunks are tagged sample|packet from the pinned
 * SAMPLE_PACK_IDS in lib/questions.ts (parsed below, fail-closed — the
 * retired derivation this script once ported named a different 15 from
 * the delivered packs). At runtime, lib/tutor/grounding.ts re-derives
 * sample membership from sampleFor() — the app's own function — and
 * treats it as authoritative; the tag here feeds the manifest the SME
 * checks, so it must name the same packs.
 *
 * Re-sync law (Inc222, Dec 26, 2026): the corpus froze at its Nov 4,
 * 2026 manifest (754 question chunks) while the banks grew to 1,123
 * records — 369 missing chunks, 57 stale bankHashes — because the
 * glossary/doc source files live outside the isolated tree and this
 * script died on their absence before writing anything. Question
 * chunks now always re-sync from the shipped banks; when the
 * glossary/doc sources are absent, the existing non-question chunks
 * are preserved verbatim and the manifest says so, instead of the
 * whole re-sync failing closed on a missing doc tree. Records with
 * no cleaned citation never enter the corpus (the uncited held
 * ff2-099 grounded tutor answers until this increment), and chunk
 * rationales are de-lettered at build time through the shipped
 * helper, so no corpus consumer can serve authored option letters.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { deletterOptionReferences } from "../lib/option-letters.ts";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const GOAL = path.resolve(WEBAPP, "..");
const sha256 = (s) => createHash("sha256").update(s, "utf8").digest("hex");

/** Canonical bank-record hash (spec §2.4) — lib/tutor/cache.ts computes the
 *  identical value at runtime to detect stale cache rows. */
export function bankHashOf(q) {
  return sha256(
    JSON.stringify([
      q.stem,
      q.options,
      q.answerIndex,
      q.explanation,
      q.citation ?? null,
      // TEI key material (Wave 2 integration, Oct 18, 2026) — identical to
      // lib/questions.ts bankHashOf; see the note there.
      q.answerIndices ?? null,
      q.correctOrder ?? null,
    ]),
  );
}

/** The "Correct answer:" line for a chunk — format-aware since the TEI
 *  integration (Oct 18, 2026): a multi item's key is its full set, an
 *  order item's key is its step sequence. A TEI record's answerIndex is
 *  the -1 sentinel, so the single-answer template would print
 *  "undefined" — and a tutor grounded on that learns nothing true. */
function correctAnswerText(q) {
  const type = q.type ?? "single";
  if (type === "multi") return q.answerIndices.map((i) => q.options[i]).join("; ");
  if (type === "order") return q.correctOrder.map((i) => q.options[i]).join(" → ");
  return q.options[q.answerIndex];
}

// Flag-text hygiene, ported from lib/citation.ts (masters keep annotations;
// tutor surfaces never see them).
function cleanCitation(citation) {
  if (!citation) return null;
  const head = citation.split("⚠️")[0].replace(/[\s*]+$/, "").replace(/[—-]+$/, "").trim();
  return head.length > 0 ? head : null;
}
function stripFlagText(text) {
  if (!text.includes("⚠️")) return text;
  let out = text.replace(/^\s*⚠️[^—–-]*[—–-]\s*/, "");
  const i = out.indexOf("⚠️");
  if (i >= 0) out = out.slice(0, i).replace(/[\s*—–-]+$/, "");
  return out.trim();
}

// --- sample packs, parsed from lib/questions.ts (single source) -------------
// sampleFor() serves the pinned SAMPLE_PACK_IDS minus SAMPLE_HOLD_IDS.
// Parse both out of the shipped module and fail closed on any shape
// change: a corpus tagged from a stale port misleads the SME manifest
// checks and the depth gate alike.
function parseSamplePacks() {
  const src = fs.readFileSync(path.join(WEBAPP, "lib", "questions.ts"), "utf8");
  const packsBlock = src.match(/export const SAMPLE_PACK_IDS[^=]*= \{([\s\S]*?)\n\};/)?.[1];
  const holdBlock = src.match(/export const SAMPLE_HOLD_IDS[^=]*= new Set\(\[([^\]]*)\]\)/)?.[1];
  if (!packsBlock || holdBlock === undefined) {
    throw new Error("SAMPLE_PACK_IDS / SAMPLE_HOLD_IDS not found in lib/questions.ts — refusing to tag depth from a guess.");
  }
  const holds = new Set([...holdBlock.matchAll(/"([^"]+)"/g)].map((m) => m[1]));
  const packs = {};
  for (const m of packsBlock.matchAll(/(\w+): \[([^\]]*)\]/g)) {
    packs[m[1]] = new Set(
      [...m[2].matchAll(/"([^"]+)"/g)].map((x) => x[1]).filter((id) => !holds.has(id)),
    );
  }
  for (const cert of ["fi1", "fi2", "cfi", "ff1", "ff2", "emt"]) {
    if (!packs[cert] || packs[cert].size === 0) {
      throw new Error(`SAMPLE_PACK_IDS parse found no pack for ${cert} — refusing to write.`);
    }
  }
  return packs;
}
const SAMPLE_PACKS = parseSamplePacks();

// --- load banks ---------------------------------------------------------------
const CERTS = ["fi1", "fi2", "cfi", "ff1", "ff2", "emt"];
const chunks = [];
const stats = {
  questions: 0,
  flaggedExcluded: 0,
  uncitedExcluded: [],
  perCert: {},
  glossary: 0,
  docs: 0,
  preservedNonQuestion: 0,
};

for (const cert of CERTS) {
  const bank = JSON.parse(fs.readFileSync(path.join(WEBAPP, "data", "questions", `${cert}.json`), "utf8"));
  const sampleIds = SAMPLE_PACKS[cert];
  let sample = 0;
  let packet = 0;
  for (const q of bank) {
    if (q.flagged) {
      stats.flaggedExcluded += 1;
      continue;
    }
    if (!cleanCitation(q.citation)) {
      // Uncited records never ground the tutor (Inc222): the held
      // ff2-099 carried an empty citation and still sat in the corpus.
      stats.uncitedExcluded.push(q.id);
      continue;
    }
    const isSample = sampleIds.has(q.id);
    if (isSample) sample += 1;
    else packet += 1;
    chunks.push({
      id: `q:${q.id}`,
      kind: "question",
      cert,
      certs: [cert],
      depth: isSample ? "sample" : "packet",
      sourceId: q.id,
      questionId: q.id,
      bankHash: bankHashOf(q),
      title: `${q.domain}${q.subsection ? ` — ${q.subsection}` : ""}`,
      text: `${stripFlagText(q.stem)}\nCorrect answer: ${correctAnswerText(q)}\n${deletterOptionReferences(stripFlagText(q.explanation))}`,
      citation: cleanCitation(q.citation),
    });
    stats.questions += 1;
  }
  stats.perCert[cert] = { sample, packet };
}

// The FI-II timed bank (Exam Sim content) — packet depth, sim-gated.
{
  const timed = JSON.parse(
    fs.readFileSync(path.join(WEBAPP, "data", "questions", "fi2-timed.json"), "utf8"),
  );
  let n = 0;
  for (const q of timed) {
    if (q.flagged) {
      stats.flaggedExcluded += 1;
      continue;
    }
    if (!cleanCitation(q.citation)) {
      stats.uncitedExcluded.push(q.id);
      continue;
    }
    chunks.push({
      id: `q:${q.id}`,
      kind: "question",
      cert: "fi2",
      certs: ["fi2"],
      depth: "packet",
      sim: true,
      sourceId: q.id,
      questionId: q.id,
      bankHash: bankHashOf(q),
      title: `${q.domain}${q.subsection ? ` — ${q.subsection}` : ""}`,
      text: `${stripFlagText(q.stem)}\nCorrect answer: ${correctAnswerText(q)}\n${deletterOptionReferences(stripFlagText(q.explanation))}`,
      citation: cleanCitation(q.citation),
    });
    n += 1;
    stats.questions += 1;
  }
  stats.perCert.fi2.packet += n;
  stats.perCert.fi2.timed = n;
}

// --- glossary -------------------------------------------------------------------
function htmlText(html) {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}
const GLOSSARY_SRC = path.join(GOAL, "files", "site", "glossary.html");
const MEMBERS = path.join(GOAL, "files", "members-exclusive");
const PAID_MASTER = path.join(
  GOAL, "files", "paid-masters", "Timed Code-Lookup Drills - FULL 30 (paid master).md",
);
const docSourcesPresent =
  fs.existsSync(GLOSSARY_SRC) && fs.existsSync(MEMBERS) && fs.existsSync(PAID_MASTER);
const glossary = [];
if (!docSourcesPresent) {
  // Inc222: glossary/doc sources live outside the isolated tree. Their
  // absence must not freeze the question re-sync — preserve the
  // existing non-question chunks verbatim (order included) and leave
  // data/glossary.json untouched. No existing corpus = nothing to
  // preserve = refuse, rather than silently shipping a questions-only
  // corpus that drops the glossary/doc grounding.
  const existingPath = path.join(WEBAPP, "data", "tutor", "corpus.json");
  if (!fs.existsSync(existingPath)) {
    throw new Error("Glossary/doc sources absent and no existing corpus to preserve from — refusing to write.");
  }
  const existing = JSON.parse(fs.readFileSync(existingPath, "utf8"));
  for (const chunk of existing) {
    if (chunk.kind === "question") continue;
    chunks.push(chunk);
    stats.preservedNonQuestion += 1;
    if (chunk.kind === "glossary") stats.glossary += 1;
    else stats.docs += 1;
  }
  if (stats.preservedNonQuestion === 0) {
    throw new Error("Existing corpus carries no non-question chunks to preserve — refusing to write.");
  }
} else {
const glossaryHtml = fs.readFileSync(GLOSSARY_SRC, "utf8");
{
  const cardRe =
    /<div class="card"><h3>([\s\S]*?)<\/h3><p>([\s\S]*?)<\/p><p><span class="status">([\s\S]*?)<\/span><\/p><\/div>/g;
  let m;
  while ((m = cardRe.exec(glossaryHtml)) !== null) {
    const term = htmlText(m[1]);
    const definition = htmlText(m[2]);
    const tested = htmlText(m[3]);
    glossary.push({ term, definition, tested });
    chunks.push({
      id: `g:${term.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      kind: "glossary",
      cert: null,
      // Provenance fix F-6 (Standards Provenance Audit, Oct 18, 2026): the
      // glossary is inspector-family material (IBC/IFC/NFPA terms) — it is
      // tagged to the inspector family ONLY, never all six certs, so ICC/NFPA
      // definitions cannot ground FF or EMT tutor answers. Each chunk carries
      // its citation from the entry's tested label (F-4/F-5-corrected).
      certs: ["fi1", "fi2", "cfi"],
      depth: "member",
      sourceId: term,
      title: term,
      text: `${term}: ${definition} (Tested: ${tested})`,
      citation: cleanCitation(tested),
    });
    stats.glossary += 1;
  }
}
if (glossary.length === 0) throw new Error("Glossary extraction found 0 terms — page shape changed?");

// --- member docs + paid master ---------------------------------------------------
function docChunks(file, kind, depth, certs, label, citation = null) {
  const md = fs.readFileSync(file, "utf8");
  const sections = [];
  let current = { title: label, body: [] };
  for (const line of md.split("\n")) {
    const h = line.match(/^#{1,3}\s+(.*)$/);
    if (h) {
      sections.push(current);
      current = { title: h[1].trim(), body: [] };
    } else {
      current.body.push(line);
    }
  }
  sections.push(current);
  let n = 0;
  for (const s of sections) {
    // A section HEADED by a flag marker is the doc's internal review list —
    // it never enters the corpus at all.
    if (s.title.includes("⚠️")) continue;
    // Citation hygiene (same law as lib/citation.ts): doc paragraphs that
    // carry a ⚠️ flag marker — the drill masters discuss their flagged
    // items in intro notes, and flagged drills have unconfirmed citation
    // pinpoints — never enter the corpus. The boundary assertion below
    // re-proves zero ⚠️ survives.
    const text = s.body
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .split(/\n\n/)
      .filter((para) => !para.includes("⚠️"))
      .join("\n\n")
      .trim();
    if (text.length < 40) continue;
    // Cap chunk size ~4,000 chars, splitting on paragraph seams.
    const parts = [];
    let rest = text;
    while (rest.length > 4000) {
      const cut = rest.lastIndexOf("\n\n", 4000);
      const at = cut > 1000 ? cut : 4000;
      parts.push(rest.slice(0, at));
      rest = rest.slice(at).trim();
    }
    if (rest) parts.push(rest);
    parts.forEach((part) => {
      chunks.push({
        id: `d:${label}:${n}`,
        kind,
        cert: null,
        certs,
        depth,
        sourceId: `${label}#${s.title}`,
        title: s.title,
        text: part,
        citation,
      });
      n += 1;
      stats.docs += 1;
    });
  }
}
for (const f of fs.readdirSync(MEMBERS).filter((f) => f.endsWith(".md")).sort()) {
  docChunks(path.join(MEMBERS, f), "doc", "member", CERTS, f.replace(/\.md$/, ""));
}
docChunks(
  PAID_MASTER,
  "doc",
  "packet",
  // Provenance fix F-7 (Standards Provenance Audit, Oct 18, 2026): these
  // drills are built on the 2021 IFC/IBC — ICC governing material. They must
  // NEVER ground CFI (NFPA) tutor answers, so `cfi` is removed from the tag
  // set. A CFI drill set, if ever built, is authored separately on NFPA
  // standards.
  ["fi1", "fi2"],
  "lookup-drills-full-30",
  // Family-level citation, traceable to the drill master's own stated
  // basis — the drills are built on the 2021 IFC/IBC. No pinpoint is
  // attached: individual drill sections name their own sections in text.
  "2021 IFC / 2021 IBC — Timed Code-Lookup Drills (paid master)",
);
} // end docSourcesPresent

// --- corpus boundary assertions (audit G1, enforced at build time) -------------
const corpusJson = JSON.stringify(chunks);
const FORBIDDEN = [
  /W1-\d{2}/, // EMT wave-1 draft ids
  /F1W-\d{2}/, // FF-I wave-1 draft ids
  /Assembly A/, // EMT re-bucket assembly (unreviewed)
  /⚠️/, // any surviving flag annotation
];
for (const re of FORBIDDEN) {
  if (re.test(corpusJson)) {
    throw new Error(`CORPUS BOUNDARY VIOLATION: pattern ${re} present in corpus — refusing to write.`);
  }
}
// Provenance boundary assertions (Standards Provenance Audit F-6/F-7,
// Oct 18, 2026 — enforced at build time like the G1 assertions above):
for (const ch of chunks) {
  if (ch.id.startsWith("d:lookup-drills") && ch.certs.includes("cfi")) {
    throw new Error(`PROVENANCE VIOLATION (F-7): ICC lookup-drill chunk ${ch.id} is tagged cfi — refusing to write.`);
  }
  if (ch.kind === "glossary") {
    if (!ch.citation) {
      throw new Error(`PROVENANCE VIOLATION (F-6): glossary chunk ${ch.id} carries no citation — refusing to write.`);
    }
    if (ch.certs.some((c) => !["fi1", "fi2", "cfi"].includes(c))) {
      throw new Error(`PROVENANCE VIOLATION (F-6): glossary chunk ${ch.id} is tagged outside the inspector family — refusing to write.`);
    }
  }
}

// --- write outputs -----------------------------------------------------------------
const manifest = {
  generatedAt: new Date().toISOString(),
  chunks: chunks.length,
  questions: stats.questions,
  flaggedExcluded: stats.flaggedExcluded,
  uncitedExcluded: stats.uncitedExcluded,
  perCert: stats.perCert,
  glossaryTerms: stats.glossary,
  docChunks: stats.docs,
  nonQuestionSource: docSourcesPresent
    ? "rebuilt from glossary page + member docs + paid drill master"
    : `preserved verbatim from the previous corpus (${stats.preservedNonQuestion} chunks; glossary/doc sources absent from this tree)`,
  certChunks: "runtime-derived from lib/certs.ts in lib/tutor/grounding.ts (single source, drift-free)",
  corpusHash: sha256(corpusJson),
};
fs.mkdirSync(path.join(WEBAPP, "data", "tutor"), { recursive: true });
fs.writeFileSync(path.join(WEBAPP, "data", "tutor", "corpus.json"), corpusJson);
if (docSourcesPresent) {
  fs.writeFileSync(path.join(WEBAPP, "data", "glossary.json"), JSON.stringify(glossary, null, 1));
}
fs.writeFileSync(path.join(WEBAPP, "data", "tutor", "manifest.json"), JSON.stringify(manifest, null, 1));
console.log("Tutor corpus manifest:");
console.log(JSON.stringify(manifest, null, 1));
