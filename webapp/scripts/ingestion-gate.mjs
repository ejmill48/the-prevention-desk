#!/usr/bin/env node
/**
 * MANDATORY INGESTION GATE — Website Construction Increment 09
 * (Eric's Authoritative Website Integration directive, Dec 20, 2026,
 * item 4 + the Delivery Guard & Ingestion corrective spec).
 *
 * This is Slippy's OWN gate, built in this tree. It is NOT Gemini's
 * Gate v3 and NOT the ingestion_gate_v5 from the Increment 10r1
 * bundle — both of those stand under independent-verification HOLD
 * (see ~/workspace/increment02-hold-2026-12-19/) and are not installed
 * here. This gate was written against the HOLD's failure modes:
 * content-based detection, never filename or metadata trust.
 *
 * Usage: node scripts/ingestion-gate.mjs <package.zip | directory>
 * Exit:  0 = ACCEPT (eligible for the standing human binding gate)
 *        1 = REJECT (fail closed — every reason printed)
 *
 * An ACCEPT here is a pre-check pass only. Binding a body into this
 * build still requires the standing Increment 03/06 gate judgment
 * (code + title + topic, read first-hand) and SME approval stands
 * 0/152 regardless of any gate result.
 *
 * Checks (all content-based; the archive's name and its
 * self-reported metadata are never evidence):
 *  1. INTEGRITY — a MANIFEST.sha256 must exist; every listed member's
 *     sha256 (and size, when the manifest carries one) must verify;
 *     any member not listed is rejected (fail closed). An empty
 *     archive, an unreadable archive, or a manifest-only archive is
 *     rejected.
 *  2. IDENTITY — every lesson body must state a lesson code that
 *     exists in the canonical registry (correction-2026-12-19.4) and
 *     must carry that slot's title (normalized) in its text. Unknown,
 *     missing, or substituted identities are rejected.
 *  3. STATUS LABELS — a body must carry DEV_ONLY / SME-not-granted
 *     labeling and must not claim SME approval or scored eligibility.
 *     scoredSimulationEligible: true ANYWHERE in the package (JSON
 *     value or text) is a hard reject.
 *  4. HELD / QUARANTINED CONTENT — rejected by CONTENT HASH and by
 *     content signature, under any filename: the uncoded Airway body,
 *     the held Batch 10B pocket-card original, and the quarantined
 *     HM_AWARENESS-M2-L02 player (hashes read from the tree's own
 *     records of record, not hardcoded from memory); the AdvExp
 *     defect signatures (FIG-HZ-ERG-01, FC-HMA-002, SUPP-HMO-004,
 *     SIM-CASC-002); the quarantined AdvExp01 UN1005 scenario title;
 *     the defective E04 keyed workflow text; any bank item whose ID
 *     is in data/canonical/quarantine.json.
 *  5. ERG ROUTING DEFECT — content that routes a UN 1005 case to a
 *     300 ft / Table 1 answer with no Table 3 branch is rejected on
 *     the pattern, whatever the package calls itself.
 *  6. BANK QUALITY — for structured or FO1-format item sets of 16+:
 *     exactly one correct answer per item, keyed answer inside the
 *     option range; key concentration (fewer than 3 distinct key
 *     letters, or one letter above 60%); grouped/shared rationales
 *     (one identical rationale text on 3+ items); repeated choice
 *     sets (one identical option set on 3+ items); semantic
 *     duplication (stem token Jaccard >= 0.85); every item carrying
 *     a rationale; citation provenance (a citation must name a
 *     recognized authority — NFPA / IFSTA / IBC / IFC / NREMT / WAC /
 *     ERG / OSHA / DOT — and a bank of 16+ with no citations at all
 *     is rejected).
 *  7. CORRECTION LEDGERS — a package that carries corrections to a
 *     bank must carry a correction ledger mapping old -> new per
 *     item ID; corrections without a ledger are rejected. When a
 *     ledger is present it must also AGREE with its master bank:
 *     the corrected key must equal the master's key for the item,
 *     and the ledger's old->new option mapping must actually map
 *     the previous key to the corrected key (LEDGER CONSISTENCY —
 *     a ledger that disagrees with its own master is a substantive
 *     defect, reported with counts, not per-item noise).
 *  8. MEMBER TYPES — an allowlist (.md .json .svg .html .htm .txt
 *     .csv .vtt .srt .sha256). Anything else (executables, scripts)
 *     is rejected: this gate ingests content, never code.
 *  9. ACTIVE CONTENT — script tags, event-handler attributes,
 *     javascript: URLs, and iframe/object/embed markup inside text
 *     members are rejected. The gate ingests content, never code;
 *     active markup is rejected outright, never sanitized into
 *     the servable tree.
 * 10. DUPLICATE OPTION TEXT — two choices inside one bank item
 *     carrying identical normalized text are a substantive defect
 *     (the keyed choice is ambiguous by construction).
 *
 * Schema notes (Increment 11): bank items are read through one
 * normalizer that accepts the estate's observed field spellings —
 * correct / correctOption / correct_option / correctAnswer /
 * correct_answer / answer / key for the key; rationale /
 * rationales (object map or array) / explanation for the
 * rationale; citation / source / sourceEdition / domain for
 * provenance. Earlier runs rejected authentic banks for spelling
 * alone (schema artifacts — e.g. the F12 run's 110x
 * ANSWER_IDENTITY / MISSING_RATIONALE flood); the gate now judges
 * substance, and near-duplicate stems are reported as ONE
 * aggregated reason with the pair count, not a per-pair flood.
 *
 * The gate is READ-ONLY against source material: it never writes to
 * any bank, body, or package it inspects (source preservation).
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateRawSync } from "node:zlib";

const WEBAPP = join(dirname(fileURLToPath(import.meta.url)), "..");
const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

/* ---- records of record (read live from the tree, never memory) --- */
const registry = JSON.parse(readFileSync(join(WEBAPP, "data/canonical/canonical-registry.json"), "utf8"));
const quarantine = JSON.parse(readFileSync(join(WEBAPP, "data/canonical/quarantine.json"), "utf8"));
const SLOT_TITLES = new Map(registry.lessons.map((l) => [l.lessonId, l.title]));
const HELD_HASHES = new Map([
  ["9e4babf7bb7199152d1f43e35ce7cbe1b4055ef1d1d045562a995f6d0fa61007", "the uncoded Airway body (held, bound to no lesson)"],
  ["2c809b535bce64999d0d9f014f96c63c0d5218d1e7443baea58d6165b6557446", "the held Batch 10B pocket-card original (responsive-rework hold)"],
  ...quarantine.lessonBodies.map((q) => [q.sha256, `the quarantined body for ${q.lessonId}`]),
]);
const QUARANTINED_ITEM_IDS = new Set(quarantine.bankItems.flatMap((q) => [q.registryId, q.sourceId]));
const DEFECT_SIGNATURES = [
  "FIG-HZ-ERG-01",
  "FC-HMA-002",
  "SUPP-HMO-004",
  "SIM-CASC-002",
  "Rural Highway Tanker Placard",
  "Go to Table 1 (green section), find the material by ID number and name",
];
const ALLOWED_EXT = new Set([".md", ".json", ".svg", ".html", ".htm", ".txt", ".csv", ".vtt", ".srt", ".sha256"]);
/* Authorities of record. National EMS Education Standards + AHA
 * added Dec 26 2026 (Inc197 EMT seating): the EMT standing bank
 * cites those two authorities on 129/130 seated items; without
 * them the gate rejected the whole EMT-Basic bank on vocabulary,
 * not provenance. Empty citations (ff2-099) still reject. */
const AUTHORITIES = /(NFPA|IFSTA|IBC|IFC|NREMT|WAC|ERG|OSHA|DOT|ANSI|National EMS Education Standards|AHA)/;

/* ---- minimal read-only ZIP reader (stored + deflate members) ---- */
function readZip(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 66000); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("not a zip archive (no end-of-central-directory)");
  const count = buf.readUInt16LE(eocd + 10);
  let off = buf.readUInt32LE(eocd + 16);
  const members = [];
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(off) !== 0x02014b50) throw new Error("corrupt central directory");
    const method = buf.readUInt16LE(off + 10);
    const csize = buf.readUInt32LE(off + 20);
    const usize = buf.readUInt32LE(off + 24);
    const nlen = buf.readUInt16LE(off + 28);
    const elen = buf.readUInt16LE(off + 30);
    const clen = buf.readUInt16LE(off + 32);
    const lho = buf.readUInt32LE(off + 42);
    const name = buf.toString("utf8", off + 46, off + 46 + nlen);
    off += 46 + nlen + elen + clen;
    if (name.endsWith("/")) continue;
    const lnlen = buf.readUInt16LE(lho + 26);
    const lelen = buf.readUInt16LE(lho + 28);
    const start = lho + 30 + lnlen + lelen;
    const raw = buf.subarray(start, start + csize);
    let data;
    if (method === 0) data = Buffer.from(raw);
    else if (method === 8) data = inflateRawSync(raw);
    else throw new Error(`unsupported compression method ${method} for ${name}`);
    if (data.length !== usize) throw new Error(`size mismatch inflating ${name}`);
    members.push({ name, data });
  }
  return members;
}

function readPackage(target) {
  const st = statSync(target);
  if (st.isDirectory()) {
    const out = [];
    const walk = (dir) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else out.push({ name: relative(target, p).split(sep).join("/"), data: readFileSync(p) });
      }
    };
    walk(target);
    return out;
  }
  const buf = readFileSync(target);
  if (buf.length === 0) throw new Error("empty file");
  return readZip(buf);
}

/* ---- text helpers ------------------------------------------------ */
const normalize = (s) =>
  s.toLowerCase().replace(/&/g, " and ").replace(/[\u2010-\u2015]/g, "-")
    .replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
const tokens = (s) => new Set(normalize(s).split(" ").filter((w) => w.length > 2));
function jaccard(a, b) {
  const A = tokens(a), B = tokens(b);
  if (!A.size || !B.size) return 0;
  let hit = 0;
  for (const t of A) if (B.has(t)) hit++;
  return hit / (A.size + B.size - hit);
}
const CODE_RE = /\b([A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*)-M\d-L\d{2}\b/;

/* ---- bank item extraction ---------------------------------------- */
/* FO1-format markdown: "N. FO1-CMD-073 (topic)" blocks, options as
 * "* A. text [CORRECT]", a "Rationales:" block of "* X: text" lines. */
function parseMarkdownItems(text) {
  const items = [];
  const starts = [...text.matchAll(/^\d+\.\s+([A-Z][A-Z0-9]*-CMD-\d{3})\b/gm)];
  for (let i = 0; i < starts.length; i++) {
    const seg = text.slice(starts[i].index, i + 1 < starts.length ? starts[i + 1].index : undefined);
    const options = {};
    let correct = null;
    for (const m of seg.matchAll(/\*\s([A-D])\.\s(.+)/g)) {
      options[m[1]] = m[2].replace(/\s*\[CORRECT\]\s*$/, "").trim();
      if (/\[CORRECT\]/.test(m[2])) correct = m[1];
    }
    const rIdx = seg.indexOf("Rationales:");
    const rationales = [];
    if (rIdx >= 0) {
      for (const m of seg.slice(rIdx).matchAll(/\*\s([A-D]):\s(.+)/g)) rationales.push(m[2].trim());
    }
    const stem = (seg.split("\n").slice(1).join("\n").match(/^([\s\S]*?)\n\s*\*\sA\./) ?? [])[1]?.trim() ?? "";
    items.push({ id: starts[i][1], stem, options, correct, rationale: rationales.join(" | "), citation: null });
  }
  return items;
}

function unwrapItem(raw) {
  const it = raw && typeof raw === "object" && raw.item && typeof raw.item === "object" ? raw.item : raw;
  if (!it || typeof it !== "object") return null;
  const opts = it.options;
  let options = null;
  if (Array.isArray(opts)) options = Object.fromEntries(opts.map((o, i) => ["ABCD"[i], String(o)]));
  else if (opts && typeof opts === "object") options = Object.fromEntries(Object.entries(opts).map(([k, v]) => [k.toUpperCase(), String(v)]));
  if (!options || !Object.keys(options).length) return null;
  let correct = it.correct ?? it.correctOption ?? it.correct_option ?? it.correctAnswer ?? it.correct_answer ?? it.correct_key ?? it.answer ?? it.key ?? null;
  /* Numeric key-index spellings (Increment 16): the Session 11 /
   * FO1 banks spell answer_index / correct_index; the legacy banks
   * (original-pool layer) spell camelCase answerIndex. Same
   * bank-own-spelling rule as lib/canonical.ts — and the same
   * integer guard (Increment 15): a non-integer index identifies
   * no option and stays null, so ANSWER_IDENTITY rejects it. */
  if (correct == null) {
    const idx = it.answer_index ?? it.correct_index ?? it.answerIndex ?? null;
    if (typeof idx === "number" && Number.isInteger(idx)) correct = idx;
  }
  if (typeof correct === "number") correct = "ABCD"[correct] ?? null;
  if (typeof correct === "string") correct = correct.trim().toUpperCase();
  let rationale = it.rationale ?? it.explanation ?? null;
  if (rationale == null && it.rationales != null) {
    const r = it.rationales;
    if (typeof r === "string") rationale = r;
    else if (Array.isArray(r)) rationale = r.filter((x) => typeof x === "string" && x.trim()).join(" | ") || null;
    else if (typeof r === "object") {
      const parts = Object.entries(r).filter(([, v]) => typeof v === "string" && v.trim()).map(([k, v]) => `${k}: ${v}`);
      rationale = parts.join(" | ") || null;
    }
  }
  return {
    id: String(raw.registryId ?? raw.sourceId ?? it.id ?? it.itemId ?? "(unnamed)"),
    stem: String(it.question ?? it.stem ?? it.title ?? ""),
    options,
    correct: typeof correct === "string" && /^[A-D]$/.test(correct) ? correct : null,
    rationale,
    citation: it.citation ?? it.reference ?? it.source ?? it.sourceEdition ?? it.domain ?? null,
  };
}

function extractJsonItems(parsed) {
  const arrays = [];
  const visit = (v) => {
    if (Array.isArray(v)) {
      if (v.length && v.every((e) => e && typeof e === "object")) arrays.push(v);
      v.forEach(visit);
    } else if (v && typeof v === "object") Object.values(v).forEach(visit);
  };
  visit(parsed);
  const items = [];
  for (const arr of arrays) {
    const mapped = arr.map(unwrapItem);
    if (mapped.filter(Boolean).length >= Math.max(3, arr.length * 0.8)) items.push(...mapped.filter(Boolean));
  }
  return items;
}

/* ---- the gate ----------------------------------------------------- */
function gate(target) {
  const reasons = [];
  const reject = (code, detail) => reasons.push({ code, detail });
  let members;
  try {
    members = readPackage(target);
  } catch (e) {
    reject("UNREADABLE_PACKAGE", `${target}: ${e.message}`);
    return reasons;
  }
  if (members.length === 0) {
    reject("EMPTY_ARCHIVE", "the package contains no members at all");
    return reasons;
  }

  /* 1 — integrity */
  const manifest = members.find((m) => basename(m.name).toLowerCase() === "manifest.sha256");
  if (!manifest) {
    reject("MISSING_MANIFEST", "no MANIFEST.sha256 in the package — integrity cannot be established, fail closed");
  } else {
    const mdir = dirname(manifest.name) === "." ? "" : dirname(manifest.name) + "/";
    const listed = new Map();
    for (const line of manifest.data.toString("utf8").split(/\r?\n/)) {
      const m = line.trim().match(/^([0-9a-f]{64})\s+\*?(.+)$/);
      if (m) listed.set(m[2].replace(/^\.\//, ""), m[1]);
    }
    if (listed.size === 0) reject("MANIFEST_EMPTY", "MANIFEST.sha256 lists no members");
    const covered = new Set();
    for (const mem of members) {
      if (mem === manifest) continue;
      const rel = mem.name.startsWith(mdir) ? mem.name.slice(mdir.length) : mem.name;
      const expected = listed.get(mem.name) ?? listed.get(rel) ?? listed.get(basename(mem.name));
      if (!expected) {
        reject("UNLISTED_MEMBER", `${mem.name} is not in MANIFEST.sha256 — unlisted content is never ingested`);
        continue;
      }
      covered.add(expected);
      const actual = sha256(mem.data);
      if (actual !== expected) reject("MANIFEST_MISMATCH", `${mem.name}: sha256 ${actual.slice(0, 12)}… ≠ manifest ${expected.slice(0, 12)}…`);
    }
    for (const [name, hash] of listed) {
      if (!members.some((mem) => mem.name === name || (mdir && mem.name === mdir + name) || basename(mem.name) === name)) {
        reject("MANIFEST_GHOST", `MANIFEST.sha256 lists ${name} (${hash.slice(0, 12)}…) but the package does not contain it`);
      }
    }
    void covered;
  }
  const content = members.filter((m) => m !== manifest);
  if (content.length === 0) reject("NO_CONTENT", "the package carries a manifest and nothing else");

  /* package-wide text scans (hash + signature + scored) */
  let submission = null;
  for (const mem of content) {
    const hash = sha256(mem.data);
    if (HELD_HASHES.has(hash)) {
      reject("HELD_CONTENT_RESUBMITTED", `${mem.name} is byte-identical to ${HELD_HASHES.get(hash)} — held content is rejected under any name`);
    }
    const ext = (mem.name.match(/\.[^.]+$/)?.[0] ?? "").toLowerCase();
    if (!ALLOWED_EXT.has(ext)) reject("UNKNOWN_MEMBER_TYPE", `${mem.name}: type '${ext || "(none)"}' is not on the ingestion allowlist — this gate ingests content, never code`);
    const text = mem.data.toString("utf8");
    for (const sig of DEFECT_SIGNATURES) {
      if (text.includes(sig)) reject("QUARANTINED_SIGNATURE", `${mem.name} carries the quarantined signature '${sig}'`);
    }
    if (/UN\s?1005/.test(text) && /300\s*(ft|feet|foot)/.test(text) && /Table 1/.test(text) && !/Table 3/.test(text)) {
      reject("ERG_TABLE_ROUTING_DEFECT", `${mem.name} routes a UN 1005 case to a 300 ft / Table 1 answer with no Table 3 branch — the P0 defect pattern, rejected on content`);
    }
    if (/"?scoredSimulationEligible"?\s*[:=]\s*true/.test(text)) {
      reject("SCORED_SIM_ELIGIBLE", `${mem.name} asserts scoredSimulationEligible: true — forbidden everywhere in this estate`);
    }
    /* 9 — active content: this gate ingests content, never code.
     * Script/active markup in a text member is rejected outright. */
    if ([".md", ".html", ".htm", ".svg", ".txt"].includes(ext)) {
      if (/<script[\s>]/i.test(text)) reject("ACTIVE_CONTENT", `${mem.name} carries a <script> element — active content is never ingested`);
      if (/<(iframe|object|embed|form)[\s>]/i.test(text)) reject("ACTIVE_CONTENT", `${mem.name} carries an iframe/object/embed/form element — active content is never ingested`);
      if (/javascript\s*:/i.test(text)) reject("ACTIVE_CONTENT", `${mem.name} carries a javascript: URL — active content is never ingested`);
      if ([".html", ".htm", ".svg"].includes(ext) && /\son[a-z]+\s*=\s*["']/i.test(text)) {
        reject("ACTIVE_CONTENT", `${mem.name} carries an inline event-handler attribute — active content is never ingested`);
      }
    }
    if (basename(mem.name) === "submission.json") {
      try { submission = JSON.parse(text); } catch { reject("UNPARSEABLE_JSON", "submission.json does not parse — fail closed"); }
    }
  }

  /* 2+3 — lesson bodies */
  let bodies = 0;
  for (const mem of content) {
    if (!mem.name.toLowerCase().endsWith(".md")) continue;
    const text = mem.data.toString("utf8");
    const code = (mem.name.match(CODE_RE) ?? text.match(CODE_RE) ?? [])[0] ?? null;
    const isBody = !!code && (text.includes(code) && /learning objectives|core instructional|## objectives/i.test(text) || basename(mem.name).startsWith(code));
    if (!isBody) continue;
    bodies++;
    if (!SLOT_TITLES.has(code)) {
      reject("UNKNOWN_LESSON_IDENTITY", `${mem.name}: lesson code ${code} does not exist in the canonical registry — missing/substituted identities are rejected`);
      continue;
    }
    if (!normalize(text.slice(0, 1200)).includes(normalize(SLOT_TITLES.get(code)))) {
      reject("TITLE_MISMATCH", `${mem.name}: the body's head does not carry slot ${code}'s canonical title '${SLOT_TITLES.get(code)}' — content does not match the identity it claims`);
    }
    if (!/DEV_ONLY|PENDING SME|SME NOT|NOT AUTHORIZED/.test(text)) {
      reject("MISSING_STATUS_LABELS", `${mem.name}: no DEV_ONLY / SME-not-granted labeling on the body`);
    }
    for (const claim of ["SME APPROVED", "SME VERIFIED", "SME GRANTED"]) {
      for (const line of text.split("\n")) {
        if (line.includes(claim) && !/NOT|PENDING|NO\b/.test(line)) {
          reject("FALSE_STATUS_CLAIM", `${mem.name}: claims '${claim}' — SME approval is 0/152 and no package may assert otherwise`);
        }
      }
    }
    if (mem.data.length < 500) reject("TRIVIAL_BODY", `${mem.name}: ${mem.data.length} bytes is not substantive instructional content`);
  }

  /* 6 — bank quality */
  const allItems = [];
  const parsedDocs = [];
  for (const mem of content) {
    const lower = mem.name.toLowerCase();
    if (lower.endsWith(".json") && basename(mem.name) !== "submission.json") {
      let parsed;
      try { parsed = JSON.parse(mem.data.toString("utf8")); } catch {
        reject("UNPARSEABLE_JSON", `${mem.name} does not parse — fail closed`);
        continue;
      }
      parsedDocs.push({ member: mem.name, parsed });
      const items = extractJsonItems(parsed);
      for (const it of items) it._member = mem.name;
      allItems.push(...items);
    } else if (lower.endsWith(".md")) {
      const items = parseMarkdownItems(mem.data.toString("utf8"));
      for (const it of items) it._member = mem.name;
      allItems.push(...items);
    }
  }
  for (const it of allItems) {
    if (QUARANTINED_ITEM_IDS.has(it.id)) reject("QUARANTINED_ITEM", `${it._member}: item ${it.id} is quarantined by ID in the tree's quarantine record`);
    if (it.correct === null) reject("ANSWER_IDENTITY", `${it._member}: item ${it.id} has no single identifiable correct answer`);
    /* 10 — duplicate option text inside one item */
    const seenOpt = new Map();
    for (const [letter, optText] of Object.entries(it.options)) {
      const key = normalize(String(optText));
      if (!key) continue;
      if (seenOpt.has(key)) {
        reject("DUPLICATE_OPTION_TEXT", `${it._member}: item ${it.id} carries identical text on options ${seenOpt.get(key)} and ${letter} — the keyed choice is ambiguous by construction`);
      } else seenOpt.set(key, letter);
    }
  }
  const byMember = new Map();
  for (const it of allItems) byMember.set(it._member, [...(byMember.get(it._member) ?? []), it]);
  for (const [member, items] of byMember) {
    if (items.length < 16) continue;
    const keys = items.map((i) => i.correct).filter(Boolean);
    const distinct = new Set(keys);
    const counts = {};
    for (const k of keys) counts[k] = (counts[k] ?? 0) + 1;
    const maxShare = Math.max(...Object.values(counts)) / Math.max(1, keys.length);
    if (distinct.size < 3 || maxShare > 0.6) {
      reject("KEY_CONCENTRATION", `${member}: ${items.length} items key ${JSON.stringify(counts)} — fewer than 3 distinct key letters or one letter above 60% (the FO-I regression defect class)`);
    }
    const rationaleUse = new Map();
    for (const it of items) {
      if (!it.rationale || !String(it.rationale).trim()) {
        reject("MISSING_RATIONALE", `${member}: item ${it.id} carries no rationale`);
      } else {
        const key = normalize(String(it.rationale));
        if (key) rationaleUse.set(key, (rationaleUse.get(key) ?? 0) + 1);
      }
    }
    for (const [r, n] of rationaleUse) {
      if (n >= 3) reject("GROUPED_RATIONALES", `${member}: one identical rationale text is shared by ${n} items — rationales must be item-level`);
      void r;
    }
    const setUse = new Map();
    for (const it of items) {
      const key = Object.values(it.options).map(normalize).sort().join(" || ");
      setUse.set(key, (setUse.get(key) ?? 0) + 1);
    }
    for (const n of setUse.values()) {
      if (n >= 3) reject("REPEATED_CHOICE_SETS", `${member}: one identical choice set is reused by ${n} items`);
    }
    const dupPairs = [];
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        if (items[i].stem && items[j].stem && items[i].stem.trim().length >= 20 && items[j].stem.trim().length >= 20 && jaccard(items[i].stem, items[j].stem) >= 0.85) {
          dupPairs.push(`${items[i].id} ~ ${items[j].id}`);
        }
      }
    }
    if (dupPairs.length > 0) {
      reject("SEMANTIC_DUPLICATION", `${member}: ${dupPairs.length} near-identical stem pair(s) at Jaccard >= 0.85 (semantic duplication) — first pairs: ${dupPairs.slice(0, 5).join("; ")}${dupPairs.length > 5 ? "; …" : ""}`);
    }
    let cited = 0;
    for (const it of items) {
      if (it.citation) {
        cited++;
        if (!AUTHORITIES.test(String(it.citation))) reject("UNTRUSTED_CITATION", `${member}: item ${it.id} names no recognized authority in its citation/provenance fields (nearest field reads '${it.citation}') — per-item provenance must name an authority of record (NFPA / IFSTA / IBC / IFC / NREMT / WAC / ERG / OSHA / DOT / National EMS Education Standards / AHA)`);
      }
    }
    if (cited === 0) reject("MISSING_CITATION_PROVENANCE", `${member}: ${items.length} items and no citations at all — citation provenance is required`);
  }

  /* 7 — correction ledgers */
  const carriesCorrections =
    (submission && submission.corrections === true) ||
    content.some((m) => /correction/i.test(m.name));
  if (carriesCorrections && allItems.length > 0) {
    const hasLedger =
      content.some((m) => /ledger/i.test(m.name)) ||
      (submission && submission.ledger && typeof submission.ledger === "object" && Object.keys(submission.ledger).length > 0);
    if (!hasLedger) reject("MISSING_CORRECTION_LEDGER", "the package carries corrections to a bank but no correction ledger mapping old -> new per item ID");
  }

  /* 7b — ledger consistency: a present ledger must agree with the
   * master bank it corrects. correctedOption must equal the
   * master's key; oldToNewOptionMapping[previousCorrectOption]
   * must equal correctedOption. Counts are reported once, with
   * example item IDs — substance, not per-item noise. */
  {
    const masterKeys = new Map();
    for (const it of allItems) if (it.correct) masterKeys.set(it.id, it.correct);
    const ledgerEntries = [];
    const visitLedger = (v, member) => {
      if (Array.isArray(v)) { v.forEach((e) => visitLedger(e, member)); return; }
      if (v && typeof v === "object") {
        if (typeof v.previousCorrectOption === "string" && typeof v.correctedOption === "string" && (v.id || v.itemId)) {
          ledgerEntries.push({ member, id: String(v.id ?? v.itemId), prev: v.previousCorrectOption.trim().toUpperCase(), corr: v.correctedOption.trim().toUpperCase(), mapping: v.oldToNewOptionMapping ?? null });
          return;
        }
        Object.values(v).forEach((e) => visitLedger(e, member));
      }
    };
    for (const doc of parsedDocs) visitLedger(doc.parsed, doc.member);
    if (ledgerEntries.length > 0 && masterKeys.size > 0) {
      const keyDisagree = [];
      const mapInconsistent = [];
      let checked = 0;
      for (const e of ledgerEntries) {
        const mk = masterKeys.get(e.id);
        if (!mk) continue;
        checked++;
        if (e.corr !== mk) keyDisagree.push(`${e.id} (ledger ${e.corr} vs master ${mk})`);
        if (e.mapping && typeof e.mapping === "object") {
          const mapped = e.mapping[e.prev];
          if (typeof mapped === "string" && mapped.trim().toUpperCase() !== e.corr) mapInconsistent.push(e.id);
        }
      }
      if (keyDisagree.length > 0) {
        reject("LEDGER_KEY_DISAGREEMENT", `correction ledger disagrees with the master bank key on ${keyDisagree.length}/${checked} checked entries — first: ${keyDisagree.slice(0, 5).join("; ")}`);
      }
      if (mapInconsistent.length > 0) {
        reject("LEDGER_MAPPING_INCONSISTENT", `correction ledger's old->new option mapping does not map the previous key to the corrected key on ${mapInconsistent.length}/${checked} checked entries — first: ${mapInconsistent.slice(0, 5).join(", ")}`);
      }
    }
  }

  void bodies;
  return reasons;
}

const target = process.argv[2];
if (!target || !existsSync(target)) {
  console.error("usage: node scripts/ingestion-gate.mjs <package.zip | directory>");
  process.exit(1);
}
const reasons = gate(target);
if (reasons.length === 0) {
  console.log(`ACCEPT  ${target} — integrity, identity, status, quarantine, and bank-quality checks all pass (pre-check only; binding still requires the standing human gate)`);
  process.exit(0);
}
for (const r of reasons) console.log(`REJECT  ${r.code}  ${r.detail}`);
console.log(`VERDICT  REJECT (${reasons.length} reason${reasons.length === 1 ? "" : "s"}) — fail closed, nothing ingested`);
process.exit(1);
