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
 * Depth: question chunks are tagged sample|packet by the same deterministic
 * sample selection lib/questions.ts uses (ported below). At runtime,
 * lib/tutor/grounding.ts re-derives sample membership from sampleFor() —
 * the app's own function — and treats it as authoritative; the tag here
 * feeds the manifest the SME checks.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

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

// --- sample selection, ported 1:1 from lib/questions.ts ---------------------
function hashSeed(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
function pickSpread(items, count, seed) {
  if (count >= items.length) return [...items];
  const offset = items.length > 0 ? seed % items.length : 0;
  const picked = [];
  for (let i = 0; i < count; i++) {
    picked.push(items[(offset + Math.floor((i * items.length) / count)) % items.length]);
  }
  return picked;
}
const EMT_PEDIATRIC_IDS = new Set(
  [6, 12, 19, 21, 27, 45, 49, 55, 57, 69, 75, 80, 82, 86, 89,
   100, 108, 111, 116, 118, 127].map((n) => `emt-${String(n).padStart(3, "0")}`),
);
function sampleIdsFor(cert, bankAll, count = 15) {
  // Ported from sampleFor (Wave 2 state): single-answer items only, then
  // the EMT pediatric floor — the tags must name the same 15 the app
  // serves, or the manifest misleads the SME checks.
  const bank = bankAll.filter((q) => (q.type ?? "single") === "single");
  if (count >= bank.length) return new Set(bank.map((q) => q.id));
  const byDomain = new Map();
  for (const q of bank) {
    const list = byDomain.get(q.domain) ?? [];
    list.push(q);
    byDomain.set(q.domain, list);
  }
  const domains = [...byDomain.entries()];
  const raw = domains.map(([, qs]) => (qs.length / bank.length) * count);
  const alloc = raw.map((r) => Math.floor(r));
  let remaining = count - alloc.reduce((a, b) => a + b, 0);
  const byRemainder = domains
    .map((_, i) => i)
    .sort((a, b) => raw[b] - Math.floor(raw[b]) - (raw[a] - Math.floor(raw[a])));
  for (const i of byRemainder) {
    if (remaining <= 0) break;
    if (alloc[i] < domains[i][1].length) {
      alloc[i] += 1;
      remaining -= 1;
    }
  }
  const sample = [];
  domains.forEach(([domain, qs], i) => {
    sample.push(...pickSpread(qs, alloc[i], hashSeed(`${cert}:${domain}`)));
  });
  if (cert === "emt") {
    const isPed = (q) => EMT_PEDIATRIC_IDS.has(q.id);
    let have = sample.filter(isPed).length;
    if (have < 2) {
      const inSample = new Set(sample.map((q) => q.id));
      for (const cand of bank) {
        if (have >= 2) break;
        if (!isPed(cand) || inSample.has(cand.id)) continue;
        const donors = sample
          .map((q, i) => ({ q, i }))
          .filter(({ q }) => q.domain === cand.domain && !isPed(q))
          .sort((a, b) =>
            Number(a.q.answerIndex !== cand.answerIndex) - Number(b.q.answerIndex !== cand.answerIndex)
            || b.i - a.i);
        if (donors.length === 0) continue;
        sample[donors[0].i] = cand;
        inSample.add(cand.id);
        have += 1;
      }
    }
  }
  return new Set(sample.map((q) => q.id));
}

// --- load banks ---------------------------------------------------------------
const CERTS = ["fi1", "fi2", "cfi", "ff1", "ff2", "emt"];
const chunks = [];
const stats = { questions: 0, flaggedExcluded: 0, perCert: {}, glossary: 0, docs: 0 };

for (const cert of CERTS) {
  const bank = JSON.parse(fs.readFileSync(path.join(WEBAPP, "data", "questions", `${cert}.json`), "utf8"));
  const sampleIds = sampleIdsFor(cert, bank);
  let sample = 0;
  let packet = 0;
  for (const q of bank) {
    if (q.flagged) {
      stats.flaggedExcluded += 1;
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
      text: `${stripFlagText(q.stem)}\nCorrect answer: ${correctAnswerText(q)}\n${stripFlagText(q.explanation)}`,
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
      text: `${stripFlagText(q.stem)}\nCorrect answer: ${correctAnswerText(q)}\n${stripFlagText(q.explanation)}`,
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
const glossaryHtml = fs.readFileSync(path.join(GOAL, "files", "site", "glossary.html"), "utf8");
const glossary = [];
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
const MEMBERS = path.join(GOAL, "files", "members-exclusive");
for (const f of fs.readdirSync(MEMBERS).filter((f) => f.endsWith(".md")).sort()) {
  docChunks(path.join(MEMBERS, f), "doc", "member", CERTS, f.replace(/\.md$/, ""));
}
docChunks(
  path.join(GOAL, "files", "paid-masters", "Timed Code-Lookup Drills - FULL 30 (paid master).md"),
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
  perCert: stats.perCert,
  glossaryTerms: stats.glossary,
  docChunks: stats.docs,
  certChunks: "runtime-derived from lib/certs.ts in lib/tutor/grounding.ts (single source, drift-free)",
  corpusHash: sha256(corpusJson),
};
fs.mkdirSync(path.join(WEBAPP, "data", "tutor"), { recursive: true });
fs.writeFileSync(path.join(WEBAPP, "data", "tutor", "corpus.json"), corpusJson);
fs.writeFileSync(path.join(WEBAPP, "data", "glossary.json"), JSON.stringify(glossary, null, 1));
fs.writeFileSync(path.join(WEBAPP, "data", "tutor", "manifest.json"), JSON.stringify(manifest, null, 1));
console.log("Tutor corpus manifest:");
console.log(JSON.stringify(manifest, null, 1));
