/**
 * Code-Book Links — citation → code-book link resolver (Oct 25, 2026).
 *
 * Input: a bank item's citation string, as rendered today through
 * lib/citation.ts (cleanCitation). Output: one result per citation
 * segment (segments split on ";"), and per segment one outcome per
 * pinpoint per book. An outcome is either a LINK (a verified URL built
 * from lib/codebook-registry.ts construction facts, behind a small
 * book-edition label — `IFC 2021` · `IBC 2021`) or a determined
 * TEXT-ONLY result carrying a named reason.
 *
 * FAIL-QUIET IS THE LAW: anything unparseable, unpinned, or unverified
 * returns text-only — never a guessed URL. The resolver emits URLs only;
 * no iframes, no embeds, anywhere, ever. NFPA segments resolve
 * text-only with reason "gated: NFPA answer pending" — the NFPA link
 * branch is inert by construction until NFPA answers the linking
 * request (Ruling 2); no code path in this module can emit an NFPA URL.
 *
 * Design of record:
 *   files/Code-Book Links - Design Pass - Assembled for Ruling - 2026-10-25.md
 *   files/Code-Book Links - Design Pass Lane 2 - Mapping and Placement - 2026-10-25.md (+ Amendments 1–5)
 * Acceptance: scripts/codebook-harness.mjs.
 *
 * Import-light on purpose (the lib/ibc.ts precedent): the only import is
 * the registry, so the harness can load this module standalone.
 */
import {
  ICC_CONSTRUCTION,
  IFC_2024_COUNTERPARTS,
  NFPA_GATED_REASON,
  NFPA_STANDARDS,
  PINNED_CODE_IDS,
  iccLabel,
  type IccDoc,
} from "./codebook-registry";

export type SegmentFamily =
  | "icc"
  | "nfpa"
  | "ifsta"
  | "ems-standards"
  | "aha"
  | "program-overview"
  | "erg"
  | "wa-layer"
  | "appendix"
  | "fragment"
  | "unrecognized"
  | "empty";

export type TextReason =
  | "gated-nfpa-answer-pending"
  | "missing-chapter-construction"
  | "missing-chapter-slug"
  | "table-no-section"
  | "range-tail-ellipsis"
  | "no-pinpoint-topic-only"
  | "no-document-head"
  | "appendix-no-verified-construction"
  | "edition-no-construction"
  | "no-viewer-in-scope"
  | "out-of-scope-erg-a6"
  | "unparseable-segment";

export type PinpointOutcome =
  | {
      kind: "link";
      url: string;
      /** Small book-edition label ONLY (Eric's link-form amendment). */
      label: string;
      rung: "section" | "chapter";
      doc: IccDoc;
      edition: number;
      pinpoint: string;
      via: "section" | "table" | "chapter";
    }
  | {
      kind: "text";
      reason: TextReason;
      family: SegmentFamily;
      doc?: IccDoc;
      edition?: number;
      /** Book-edition (ICC) or standard short name (NFPA), when known. */
      label?: string;
      pinpoint?: string;
    };

export interface Edition2024Slot {
  state: "PINNED" | "NO-COUNTERPART" | "UNPINNED";
  /** A counterpart record exists in the registry for this entry. */
  counterpartRecorded: boolean;
  restructured: boolean;
  label: string;
  /** Present only when state is PINNED — never in this build. */
  url?: string;
}

export interface SegmentResult {
  /** The segment text as segmented (trimmed, annotations intact). */
  raw: string;
  family: SegmentFamily;
  /** Always ≥ 1: every segment reaches a determined outcome. */
  outcomes: PinpointOutcome[];
  /** IFC segments with a section/table pinpoint carry their 2024 slot. */
  edition2024?: Edition2024Slot;
}

/**
 * Mirror of lib/citation.ts cleanCitation, duplicated so this module
 * stays import-light (the lib/ibc.ts precedent). The acceptance harness
 * asserts outcome-parity between raw and cleanCitation-cleaned input
 * over the whole bank corpus, so the two cannot silently drift.
 */
function clean(citation: string): string {
  const head = citation.split("⚠️")[0].replace(/[\s*]+$/, "").replace(/[—-]+$/, "").trim();
  return head;
}

/**
 * Split a citation into segments on ";" — parenthesis-aware: a ";"
 * inside a parenthetical does NOT split (the corpus carries e.g.
 * "2021 IFC §1031 (§1031.2; §§1031.3.1–1031.3.3)", whose parenthetical
 * is one annotation on one segment, not two sources).
 */
export function segmentCitation(citation: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of citation) {
    if (ch === "(") depth++;
    else if (ch === ")") depth = Math.max(0, depth - 1);
    if (ch === ";" && depth === 0) {
      parts.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  parts.push(cur);
  return parts.map((s) => s.trim()).filter((s) => s.length > 0);
}

/**
 * Strip parenthetical annotations from a segment's pinpoint zone:
 * "(allowable height in feet)", "(R-3)", "(see §…)" — a "(" preceded by
 * whitespace opens an annotation. A "(n)" abutting a digit is part of a
 * table's own designation (Table 906.3(1), Table 5003.1.1(1)) and is
 * preserved. Annotations never carry the primary pinpoint in this
 * corpus; the segment head (publisher/document) is matched before this
 * runs, so "(referencing NFPA 13 …)" cannot flip a segment's family.
 */
function stripAnnotations(rest: string): string {
  let prev = "";
  let out = rest;
  while (out !== prev) {
    prev = out;
    out = out.replace(/\s\([^()]*\)/g, "");
  }
  return out.replace(/\s+/g, " ").trim();
}

/** ICC numbering: the chapter of §1001.1 is 10, of §510.5 is 5, of §202 is 2. */
function chapterOfSection(section: string): number {
  const stem = section.split(".")[0];
  return Math.floor(parseInt(stem, 10) / 100);
}

function chapterEntry(doc: IccDoc, edition: number, chapter: number) {
  return ICC_CONSTRUCTION[doc]?.[edition]?.chapters[chapter];
}

/** Section → chapter → text-only (the 2021 degradation ladder). */
function resolveSectionPinpoint(
  doc: IccDoc,
  edition: number,
  section: string,
  via: "section" | "table",
): PinpointOutcome {
  const label = iccLabel(doc, edition);
  const codeId = PINNED_CODE_IDS[doc]?.[edition];
  if (edition !== 2021 || !codeId) {
    return { kind: "text", reason: "edition-no-construction", family: "icc", doc, edition, label, pinpoint: section };
  }
  const chapter = chapterOfSection(section);
  const entry = chapterEntry(doc, edition, chapter);
  if (entry?.sectionSlug && (doc === "IBC" || entry.part)) {
    const ch = String(chapter).padStart(2, "0");
    const ptInfix = doc === "IFC" ? `Pt${entry.part}-` : "";
    const url = `https://codes.iccsafe.org/s/${codeId}/${entry.sectionSlug}/${codeId}-${ptInfix}Ch${ch}-Sec${section}`;
    return { kind: "link", url, label, rung: "section", doc, edition, pinpoint: section, via };
  }
  if (entry?.chapterSlug) {
    const url = `https://codes.iccsafe.org/content/${codeId}/${entry.chapterSlug}`;
    return { kind: "link", url, label, rung: "chapter", doc, edition, pinpoint: section, via };
  }
  return { kind: "text", reason: "missing-chapter-construction", family: "icc", doc, edition, label, pinpoint: section };
}

function resolveChapterPinpoint(doc: IccDoc, edition: number, chapter: number): PinpointOutcome {
  const label = iccLabel(doc, edition);
  const codeId = PINNED_CODE_IDS[doc]?.[edition];
  if (edition !== 2021 || !codeId) {
    return { kind: "text", reason: "edition-no-construction", family: "icc", doc, edition, label, pinpoint: `Ch. ${chapter}` };
  }
  const entry = chapterEntry(doc, edition, chapter);
  if (entry?.chapterSlug) {
    const url = `https://codes.iccsafe.org/content/${codeId}/${entry.chapterSlug}`;
    return { kind: "link", url, label, rung: "chapter", doc, edition, pinpoint: `Ch. ${chapter}`, via: "chapter" };
  }
  return { kind: "text", reason: "missing-chapter-slug", family: "icc", doc, edition, label, pinpoint: `Ch. ${chapter}` };
}

function slot2024For(sectionRootSource: string): Edition2024Slot {
  for (const [key, rec] of Object.entries(IFC_2024_COUNTERPARTS)) {
    if (sectionRootSource === key || sectionRootSource.startsWith(key + ".")) {
      return {
        state: rec.state,
        counterpartRecorded: true,
        restructured: rec.restructured,
        label: iccLabel("IFC", 2024),
        ...(rec.url ? { url: rec.url } : {}),
      };
    }
  }
  return { state: "UNPINNED", counterpartRecorded: false, restructured: false, label: iccLabel("IFC", 2024) };
}

type ParsedPinpoint =
  | { type: "section"; section: string; alsoTable?: string; itemQualifier?: boolean }
  | { type: "table"; table: string }
  | { type: "chapter"; chapter: number }
  | { type: "multi"; pinpoints: string[] }
  | { type: "appendix"; pinpoint: string }
  | { type: "none" };

function parsePinpoint(rest: string): ParsedPinpoint {
  if (/^(App\.|Appendix)\b/.test(rest) || /§[A-Z]\d/.test(rest)) {
    return { type: "appendix", pinpoint: rest };
  }
  // Multi-pinpoint forms (Ruling 5, ruled Oct 25, 2026: the cap is 3 —
  // resolution lives in resolveIccSegment's multi case).
  let m = rest.match(/§§\s*(\d+(?:\.\d+)*)\s+and\s+(\d+(?:\.\d+)*)/);
  if (m) return { type: "multi", pinpoints: [m[1], m[2]] };
  m = rest.match(/§\s*(\d+(?:\.\d+)*)\s*\/\s*§\s*(\d+(?:\.\d+)*)/);
  if (m) return { type: "multi", pinpoints: [m[1], m[2]] };
  m = rest.match(/§\s*(\d+(?:\.\d+)*)\s+and\s+§\s*(\d+(?:\.\d+)*)/);
  if (m) return { type: "multi", pinpoints: [m[1], m[2]] };
  m = rest.match(/§\s*(\d+(?:\.\d+)*)\s*[–—-]\s*§?\s*(\d+(?:\.\d+)*)/);
  if (m) return { type: "multi", pinpoints: [m[1], m[2]] };
  m = rest.match(/Tables\s+(\d+(?:\.\d+)*(?:\(\d+\))?)\s+and\s+(\d+(?:\.\d+)*(?:\(\d+\))?)/);
  if (m) return { type: "multi", pinpoints: [`Table ${m[1]}`, `Table ${m[2]}`] };
  // Single section (an ", Item n" qualifier stays inside the section).
  m = rest.match(/§\s*(\d+(?:\.\d+)*)/);
  if (m) {
    const tableAlso = rest.match(/Tables?\s+(\d+(?:\.\d+)*(?:\(\d+\))?)/);
    return {
      type: "section",
      section: m[1],
      ...(tableAlso ? { alsoTable: tableAlso[1] } : {}),
      ...(/,?\s*Item\s+\d+/.test(rest) ? { itemQualifier: true } : {}),
    };
  }
  // A lone table range (no governing single section) is multi-pinpoint.
  m = rest.match(/Tables?\s+(\d+(?:\.\d+)*(?:\(\d+\))?)\s*[–—-]\s*\(?\d+\)?/);
  if (m) return { type: "multi", pinpoints: [`Table ${m[1]}`, "…"] };
  m = rest.match(/Tables?\s+(\d+(?:\.\d+)*)(\(\d+\))?/);
  if (m) return { type: "table", table: m[1] + (m[2] ?? "") };
  m = rest.match(/Ch\.\s*(\d+)/) ?? rest.match(/Chapter\s+(\d+)/);
  if (m) return { type: "chapter", chapter: parseInt(m[1], 10) };
  return { type: "none" };
}

function resolveIccSegment(segment: string): SegmentResult {
  const head = segment.match(/^(\d{4})\s+(IFC|IBC)(?:\/(IFC|IBC))?\s*(.*)$/)!;
  const edition = parseInt(head[1], 10);
  const docs: IccDoc[] = head[3] ? [head[2] as IccDoc, head[3] as IccDoc] : [head[2] as IccDoc];
  const rest = stripAnnotations(head[4] ?? "");
  const parsed = parsePinpoint(rest);
  const outcomes: PinpointOutcome[] = [];
  let slotSource: string | undefined;

  for (const doc of docs) {
    const label = iccLabel(doc, edition);
    switch (parsed.type) {
      case "section":
        outcomes.push(resolveSectionPinpoint(doc, edition, parsed.section, "section"));
        if (doc === "IFC") slotSource = parsed.section;
        break;
      case "table": {
        // Amendment 1: a table resolves to its governing section's page
        // (Table 1004.5 → §1004). The governing section is the table
        // number's stem — the section the table sits in.
        const stem = parsed.table.split(".")[0];
        if (!/^\d+$/.test(stem)) {
          outcomes.push({ kind: "text", reason: "table-no-section", family: "icc", doc, edition, label, pinpoint: `Table ${parsed.table}` });
        } else {
          outcomes.push(resolveSectionPinpoint(doc, edition, stem, "table"));
          if (doc === "IFC") slotSource = stem;
        }
        break;
      }
      case "chapter":
        outcomes.push(resolveChapterPinpoint(doc, edition, parsed.chapter));
        break;
      case "multi": {
        // Ruling 5 (Eric, Oct 25, 2026): a multi-section citation renders
        // at most 3 section links. At or under the cap, every pinpoint
        // resolves independently (per doc — Ruling 4's per-side
        // independence holds because this loop is per doc). Beyond the
        // cap, the segment renders the FIRST pinpoint's link plus the
        // chapter link of that pinpoint's chapter (the 2021 degradation
        // ladder's own construction); a side whose chapter link cannot
        // be constructed fails quiet to text, per side, through
        // resolveChapterPinpoint's own text outcome. A "Table X"
        // pinpoint resolves through its governing section, exactly as
        // the single-table case; the table-range tail ("…") carries no
        // pinpoint of its own and stands as text.
        const resolveOne = (p: string): PinpointOutcome => {
          if (p === "…") {
            return { kind: "text", reason: "range-tail-ellipsis", family: "icc", doc, edition, label, pinpoint: p };
          }
          if (p.startsWith("Table ")) {
            const table = p.slice("Table ".length);
            const stem = table.split(".")[0];
            if (!/^\d+$/.test(stem)) {
              return { kind: "text", reason: "table-no-section", family: "icc", doc, edition, label, pinpoint: p };
            }
            return resolveSectionPinpoint(doc, edition, stem, "table");
          }
          return resolveSectionPinpoint(doc, edition, p, "section");
        };
        const firstSectionOf = (p: string): string | null => {
          if (p === "…") return null;
          if (p.startsWith("Table ")) {
            const stem = p.slice("Table ".length).split(".")[0];
            return /^\d+$/.test(stem) ? stem : null;
          }
          return p;
        };
        if (parsed.pinpoints.length <= 3) {
          for (const p of parsed.pinpoints) outcomes.push(resolveOne(p));
        } else {
          outcomes.push(resolveOne(parsed.pinpoints[0]));
          const firstSection = firstSectionOf(parsed.pinpoints[0]);
          if (firstSection) {
            outcomes.push(resolveChapterPinpoint(doc, edition, chapterOfSection(firstSection)));
          }
        }
        if (doc === "IFC" && !slotSource) {
          for (const p of parsed.pinpoints) {
            const s = firstSectionOf(p);
            if (s) { slotSource = s; break; }
          }
        }
        break;
      }
      case "appendix":
        outcomes.push({
          kind: "text",
          reason: "appendix-no-verified-construction",
          family: "icc",
          doc,
          edition,
          label,
          pinpoint: parsed.pinpoint,
        });
        break;
      case "none":
        outcomes.push({
          kind: "text",
          reason: "no-pinpoint-topic-only",
          family: "icc",
          doc,
          edition,
          label,
          pinpoint: rest || undefined,
        });
        break;
    }
  }
  return {
    raw: segment,
    family: "icc",
    outcomes,
    ...(docs.includes("IFC") && slotSource ? { edition2024: slot2024For(slotSource) } : {}),
  };
}

function resolveNfpaSegment(segment: string): SegmentResult {
  const m = segment.match(/^NFPA\s+(\d{1,4}[A-Z]?)\b/)!;
  const standard = m[1];
  const row = NFPA_STANDARDS.find((r) => r.standard === standard);
  const label = row?.label ?? `NFPA ${standard}`;
  const pinpoint =
    segment.match(/§\s*(\d+(?:\.\d+)*)/)?.[0] ?? segment.match(/Ch\.\s*(\d+)/)?.[0] ?? undefined;
  // NFPA 1072 is the WA layer's standard (Lane 2 inventory: text-only,
  // no link) — a different named reason from the Ruling 2 gate.
  if (standard === "1072") {
    return {
      raw: segment,
      family: "wa-layer",
      outcomes: [{ kind: "text", reason: "no-viewer-in-scope", family: "wa-layer", label, pinpoint }],
    };
  }
  return {
    raw: segment,
    family: "nfpa",
    outcomes: [
      {
        kind: "text",
        reason: "gated-nfpa-answer-pending",
        family: "nfpa",
        label,
        pinpoint,
      },
    ],
  };
}

function textOnly(
  segment: string,
  family: SegmentFamily,
  reason: TextReason,
): SegmentResult {
  return { raw: segment, family, outcomes: [{ kind: "text", reason, family }] };
}

/** Resolve ONE citation segment to its determined outcome(s). Never throws. */
export function resolveSegment(segment: string): SegmentResult {
  const s = segment.trim();
  if (s.length === 0) {
    return { raw: segment, family: "empty", outcomes: [{ kind: "text", reason: "unparseable-segment", family: "empty" }] };
  }
  if (/^NFPA\s+\d/.test(s)) return resolveNfpaSegment(s);
  if (/^\d{4}\s+(IFC|IBC)(\/(IFC|IBC))?\b/.test(s)) return resolveIccSegment(s);
  if (/^(App\.|Appendix)\b/.test(s) || /§[A-Z]\d/.test(s)) {
    return {
      raw: s,
      family: "appendix",
      outcomes: [{ kind: "text", reason: "appendix-no-verified-construction", family: "appendix", pinpoint: s }],
    };
  }
  if (/^IFSTA\b/.test(s)) return textOnly(s, "ifsta", "no-viewer-in-scope");
  if (/National EMS Education Standards/.test(s)) return textOnly(s, "ems-standards", "no-viewer-in-scope");
  if (/\bAHA\b/.test(s) || /American Heart Association/.test(s)) return textOnly(s, "aha", "no-viewer-in-scope");
  if (/Program Overview/.test(s)) return textOnly(s, "program-overview", "no-viewer-in-scope");
  if (/\bERG\b/.test(s) || /Emergency Response Guidebook/.test(s)) return textOnly(s, "erg", "out-of-scope-erg-a6");
  if (/^§/.test(s) || /^Ch\.\s*\d/.test(s) || /^Tables?\s/.test(s) || /^see also/i.test(s) || /^classification/i.test(s)) {
    // A pinpoint (or topic fragment) with no document head IN THIS
    // SEGMENT. Segmentation is per-source by design — a bare "§906.4"
    // following an IFC segment is not attributed to that book here; it
    // fails quiet and the harness names it.
    return {
      raw: s,
      family: "fragment",
      outcomes: [{ kind: "text", reason: "no-document-head", family: "fragment", pinpoint: s }],
    };
  }
  return textOnly(s, "unrecognized", "unparseable-segment");
}

/**
 * Resolve a full bank citation (raw or already cleanCitation-cleaned —
 * the internal clean makes them equivalent) to per-segment results.
 */
export function resolveCitation(citation: string | null | undefined): SegmentResult[] {
  if (!citation) return [];
  return segmentCitation(clean(citation)).map(resolveSegment);
}

export { NFPA_GATED_REASON };
