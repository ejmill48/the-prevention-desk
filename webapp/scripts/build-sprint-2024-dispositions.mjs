// Sprint 2024 Route — disposition generator (Run #9, Oct 26, 2026;
// v2, completion build, Oct 26, 2026).
// Reads the live FI-I pools + the completion build's per-item 2024
// evidence file (scripts/sprint-2024-evidence.json — each entry the
// product of a research lane that READ the 2024 text under the
// two-source corroboration rule) and emits
// lib/sprint-2024-dispositions.ts + a markdown table.
//
// DISPOSITION DISCIPLINE (unchanged from v1): a disposition moves
// ONLY on 2024 text actually read — the FICE-identity rule, or an
// evidence entry. Everything else stays HELD with its settling
// source named. A RE-KEY with no served variant in the evidence
// file is a hard error: the route never serves a re-key that exists
// only as a label.
import { readFileSync, writeFileSync } from "node:fs";

const W = process.cwd();
const fi1 = JSON.parse(readFileSync(`${W}/data/questions/fi1.json`, "utf8"));
const ibc = JSON.parse(readFileSync(`${W}/data/questions/ibc-fi1.json`, "utf8"));
const evidence = JSON.parse(readFileSync(`${W}/scripts/sprint-2024-evidence.json`, "utf8")).items ?? {};

// The diagnostic pool, deduped by id exactly as lib/diagnostic.ts does.
const seen = new Set();
const pool = [];
for (const q of [...fi1, ...ibc]) {
  if (seen.has(q.id)) continue;
  seen.add(q.id);
  if (q.type && q.type !== "single") continue;
  pool.push(q);
}
const byId = new Map(pool.map((q) => [q.id, q]));

// 2021→2024 restructure/substantive zones named in the Transition
// record §2 (chapter-level scoping, AHJ/ICC sources as labeled there).
const IFC_ZONES = { 2: "IFC Ch. 2 → §203 occupancy relocation (Transition §2.1)", 3: "IFC Ch. 3 new §§320/322 + reorganization (Transition §2.1)", 5: "IFC Ch. 5 §510 ERCES rewrite (Transition §2.1; Supplement §3.1)", 9: "IFC Ch. 9 CO restructure + §907 lithium detection (Transition §2.1)", 12: "IFC Ch. 12 §1207 ESS / NFPA 855 (Transition §2.1)", 31: "IFC Ch. 31 new §3107 (Transition §2.1)", 41: "IFC new Ch. 41 relocations (Transition §2.1)" };
const IBC_ZONES = { 3: "IBC Ch. 3 battery/EV classifications (Transition §2.2, trade-labeled U-9)", 4: "IBC Ch. 4 adult changing tables (Transition §2.2)", 5: "IBC Ch. 5 R-2/13R height (Transition §2.2)", 7: "IBC Ch. 7 wall continuity / shaft exceptions (Transition §2.2)", 9: "IBC Ch. 9 new §915 CO detection (Transition §2.2)" };

function chapterOf(citation) {
  const sec = citation.match(/§\s*(\d{3,4})(?:\.\d+)*/);
  if (sec) return Math.floor(Number(sec[1]) / 100) === 0 ? null : Number(String(sec[1]).slice(0, String(sec[1]).length - 2)) || null;
  const tbl = citation.match(/Table\s+(\d{3,4})\./i);
  if (tbl) return Number(String(tbl[1]).slice(0, String(tbl[1]).length - 2)) || null;
  const ch = citation.match(/Chapter\s+(\d+)/i);
  return ch ? Number(ch[1]) : null;
}

const SITTING = "Per-item read of the 2024 text at the Oct 30–Nov 6 library sitting (ICC Digital Codes, 2024 IFC/IBC), then re-disposition";
const rows = [];
const variants = {};
for (const q of pool) {
  const cit = q.citation ?? "";
  const isFice = /^IFSTA/.test(cit) && !/IFC|IBC|§/.test(cit);
  const ev = evidence[q.id];
  if (ev) {
    const row = {
      id: q.id, domain: q.domain, citation2021: cit || "(none on item)",
      disposition: ev.disposition,
      basis: ev.basis,
      settling: ev.disposition === "HELD" ? (ev.settlingFetch ?? SITTING) : "",
      citation2024: ev.citation2024 ?? null,
      sources: (ev.sources ?? []).map((s) => s.name),
    };
    if (ev.disposition === "RE-KEY") {
      const v = ev.variant;
      if (!v) {
        console.error(`FATAL: ${q.id} is RE-KEY in the evidence file with NO served variant — refusing to generate.`);
        process.exit(1);
      }
      const served = { citation: v.citation ?? ev.citation2024 };
      if (v.stem) served.stem = v.stem;
      if (v.options) served.options = v.options;
      if (typeof v.answerIndex === "number") served.answerIndex = v.answerIndex;
      if (v.explanation) served.explanation = v.explanation;
      else if (v.explanationSuffix) served.explanation = (q.explanation ?? "") + v.explanationSuffix;
      variants[q.id] = served;
    } else if (ev.disposition === "CARRIES" && ev.citation2024) {
      // A carries whose pinpoint is stated explicitly serves the
      // bank item under its 2024 citation — nothing else changes.
      variants[q.id] = { citation: ev.citation2024 };
    }
    rows.push(row);
    continue;
  }
  if (!cit) {
    rows.push({ id: q.id, domain: q.domain, citation2021: "(none on item)", disposition: "HELD", basis: "No citation on the item — nothing exists to verify against either edition.", settling: "Eric's SME pass assigns the citation first; then the library-sitting 2024 read", citation2024: null, sources: [] });
    continue;
  }
  if (isFice) {
    rows.push({ id: q.id, domain: q.domain, citation2021: cit, disposition: "CARRIES", basis: "Governing source is IFSTA FICE 9th ed. — the verified study reference at BOTH code years (2021 catalog read, weights record addendum; 2024: ICC Store 2024 FI-I guide publications list + source-facts gov-exam66-2024). Same edition text governs the item in both routes; citation and answer are unchanged by identity of source.", settling: "", citation2024: null, sources: [] });
    continue;
  }
  const book = /IBC/.test(cit) && !/IFC/.test(cit) ? "IBC" : "IFC";
  const ch = chapterOf(cit);
  const zone = book === "IBC" ? IBC_ZONES[ch] : IFC_ZONES[ch];
  rows.push({
    id: q.id, domain: q.domain, citation2021: cit, disposition: "HELD",
    basis: zone
      ? `Item's chapter is a named 2021→2024 change zone (${zone}) and the estate holds no per-item 2024 text read — CARRIES would be an assumption, RE-KEY a guess.`
      : "Citation and answer not read against the 2024 text anywhere in estate-held material — chapter-level stability scoping is not per-item verification.",
    settling: SITTING, citation2024: null, sources: [],
  });
}

const counts = rows.reduce((a, r) => ((a[r.disposition] = (a[r.disposition] ?? 0) + 1), a), {});
console.log("pool", pool.length, JSON.stringify(counts));
const evidenceIds = new Set(Object.keys(evidence));
const stale = [...evidenceIds].filter((id) => !byId.has(id));
if (stale.length) { console.error("FATAL: evidence entries for ids not in the pool:", stale); process.exit(1); }

const ts = `/**
 * Sprint 2024 Route — PER-ITEM DISPOSITIONS (Run #9, Oct 26, 2026;
 * v2 completion build, Oct 26, 2026).
 * GENERATED by scripts/build-sprint-2024-dispositions.mjs from the
 * live FI-I pools + scripts/sprint-2024-evidence.json — do not
 * hand-edit; re-run the generator.
 *
 * The disposition table is the 2024 route's verification artifact
 * (Eric's addendum, Oct 26, 2026): every 2021 diagnostic-pool item
 * receives CARRIES / RE-KEY / RETIRE / HELD against the 2024 books.
 * CARRIES requires the citation + answer verified unchanged in the
 * 2024 IFC/IBC — or, for FICE-keyed items, a governing source verified
 * identical at both code years. RE-KEY rows carry a served variant
 * (SERVED_2024_VARIANTS): the item as the 2024 route serves it,
 * rewritten to the read 2024 text. Where the settling text could
 * not be read, the disposition is HELD and the settling fetch is
 * named for the Oct 30–Nov 6 library sitting. Nothing is carried,
 * re-keyed, or retired by inference.
 */
export type Disposition = "CARRIES" | "RE-KEY" | "RETIRE" | "HELD";
export interface ItemDisposition {
  id: string;
  domain: string;
  citation2021: string;
  disposition: Disposition;
  basis: string;
  /** The exact source that settles a HELD item; "" when not held. */
  settlingSource: string;
  /** The item's citation as the 2024 route serves it (null when the
   *  item serves under its bank citation unchanged, or is HELD). */
  citation2024: string | null;
  /** Names of the sources actually read for an evidence disposition. */
  sources: string[];
}
export const DISPOSITIONS_2024: ItemDisposition[] = ${JSON.stringify(rows.map((r) => ({ id: r.id, domain: r.domain, citation2021: r.citation2021, disposition: r.disposition, basis: r.basis, settlingSource: r.settling, citation2024: r.citation2024, sources: r.sources })), null, 1)};
export const DISPOSITION_COUNTS = ${JSON.stringify(counts)} as Record<Disposition, number>;
/** The 2024 route's served form of a cleared item: field overrides
 *  applied over the bank item (citation always; stem/options/
 *  answerIndex/explanation where the 2024 text re-keyed them). A
 *  cleared item with no entry serves as banked (FICE items). */
export const SERVED_2024_VARIANTS: Record<string, { citation: string; stem?: string; options?: string[]; answerIndex?: number; explanation?: string }> = ${JSON.stringify(variants, null, 1)};
`;
writeFileSync(`${W}/lib/sprint-2024-dispositions.ts`, ts);

const esc = (s) => String(s).replace(/\|/g, "\\|");
const md = rows.map((r) => `| ${r.id} | ${esc(r.domain)} | ${esc(r.citation2021)} | **${r.disposition}** | ${esc(r.basis)}${r.settling ? ` Settling: ${esc(r.settling)}.` : ""} |`).join("\n");
writeFileSync(`${process.env.HOME}/workspace/tmp-build/sprint2024-table.md`, md);
console.log("wrote lib/sprint-2024-dispositions.ts + tmp table; variants:", Object.keys(variants).length);
