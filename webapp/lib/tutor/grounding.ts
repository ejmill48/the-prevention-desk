import corpusData from "@/data/tutor/corpus.json";
import { CERTS } from "../certs";
import { bankHashOf, sampleFor } from "../questions";
import { cleanCitation, stripFlagText } from "../citation";
import { deletterOptionReferences } from "../option-letters";
import type { Question } from "../types";
import type { CertSlug } from "../types";
import type { CorpusChunk } from "./types";

/**
 * Grounding corpus access + retrieval (spec §2.3). SERVER-ONLY: corpus
 * chunks carry the bank's explanations — the paid layer never ships to the
 * browser; routes return the tutor's composed answer, not raw chunks.
 *
 * The corpus file is built by scripts/build-tutor-corpus.ts from SHIPPED
 * sources only (banks, glossary, member docs, paid drill master). Cert
 * teaching blurbs are derived here at runtime from lib/certs.ts — the same
 * data the cert pages render — so they can never drift from the site.
 *
 * Sample membership is re-derived from sampleFor() (the practice engine's
 * own selection) and treated as authoritative over the tag baked into the
 * corpus file: if the two ever disagreed, the engine wins.
 */

const RAW_CHUNKS = corpusData as unknown as CorpusChunk[];

const SAMPLE_IDS: Set<string> = new Set(
  (Object.keys(CERTS) as CertSlug[]).flatMap((cert) => sampleFor(cert).map((q) => q.id)),
);

function certChunks(): CorpusChunk[] {
  return (Object.keys(CERTS) as CertSlug[]).map((slug) => {
    const c = CERTS[slug];
    return {
      id: `cert:${slug}`,
      kind: "cert" as const,
      cert: slug,
      certs: [slug],
      depth: "member" as const,
      sourceId: `certs.ts#${slug}`,
      title: `${c.name} — about this desk`,
      text: [c.blurb, c.sampleNote, c.pathNote, `Exam facts: ${c.examFacts.join(" · ")}`]
        .filter(Boolean)
        .join("\n"),
      citation: null,
    };
  });
}

export const CORPUS: CorpusChunk[] = [
  ...RAW_CHUNKS.map((chunk) => {
    if (chunk.kind !== "question" || chunk.sim) return chunk;
    // Authoritative depth: the practice engine's sample selection.
    return { ...chunk, depth: SAMPLE_IDS.has(chunk.questionId ?? "") ? ("sample" as const) : ("packet" as const) };
  }),
  ...certChunks(),
];

const BY_QUESTION: Map<string, CorpusChunk> = new Map(
  CORPUS.filter((c) => c.questionId).map((c) => [c.questionId!, c]),
);

export function chunkForQuestion(questionId: string): CorpusChunk | null {
  return BY_QUESTION.get(questionId) ?? null;
}

/**
 * Inc219-QA02 — pin-aligned grounding chunk for one exact question
 * record. The generic corpus chunk is built from the master-bank
 * copy; where the served record is a different copy of the same id
 * (the QOTD pool's FI-I IBC appendix: 14 records whose options —
 * and therefore bankHash — differ from the fi1 master copy while
 * stem/key/citation match), handing the generic chunk to the
 * generation validator grounds the explanation in material the
 * visitor never saw. When the chunk's bankHash does not match the
 * record's, synthesize the chunk from the record itself, in the
 * corpus builder's exact shape. No chunk at all (the 33 draft
 * FI-II pool items) stays null — generation refuses, as before.
 */
export function pinAlignedChunkForQuestion(question: Question): CorpusChunk | null {
  const chunk = chunkForQuestion(question.id);
  if (!chunk) return null;
  if (chunk.bankHash === bankHashOf(question)) return chunk;
  const type = question.type ?? "single";
  const correct =
    type === "multi"
      ? (question.answerIndices ?? []).map((i) => question.options[i]).join("; ")
      : type === "order"
        ? (question.correctOrder ?? []).map((i) => question.options[i]).join(" \u2192 ")
        : question.options[question.answerIndex];
  return {
    ...chunk,
    bankHash: bankHashOf(question),
    text: `${stripFlagText(question.stem)}\nCorrect answer: ${correct}\n${deletterOptionReferences(stripFlagText(question.explanation))}`,
    citation: cleanCitation(question.citation),
  };
}

export function allChunks(): CorpusChunk[] {
  return CORPUS;
}

// ---------- retrieval: deterministic, scored keyword/domain match ----------

const STOPWORDS = new Set(
  "the a an and or of to in is are was were for on with what which how do does did can i my me it its this that be by at from as".split(" "),
);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9§. ]+/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

export interface ScoredChunk {
  chunk: CorpusChunk;
  score: number;
}

/**
 * Score chunks against a query. Deterministic (stable sort by score, then
 * corpus order). Title hits weigh double; §-section tokens weigh triple —
 * "where is that in the code" questions name sections.
 */
export function retrieve(
  query: string,
  candidates: CorpusChunk[],
  limit = 5,
): ScoredChunk[] {
  const qTokens = tokenize(query);
  if (qTokens.length === 0) return [];
  const qSet = new Set(qTokens);
  // Document frequency over the candidate set: a token that appears in a
  // quarter of the corpus ("write", "help", "question") carries almost no
  // signal and is weighted down — otherwise generic words could fake a
  // grounded match for an off-topic ask.
  const df = new Map<string, number>();
  const textSets = candidates.map((chunk) => new Set(tokenize(chunk.text)));
  for (const set of textSets) {
    for (const t of set) df.set(t, (df.get(t) ?? 0) + 1);
  }
  const weight = (t: string): number =>
    (df.get(t) ?? 0) / Math.max(1, candidates.length) > 0.25 ? 0.25 : 1;
  const scored: ScoredChunk[] = [];
  candidates.forEach((chunk, idx) => {
    const titleTokens = new Set(tokenize(chunk.title));
    const textSet = textSets[idx];
    let score = 0;
    for (const t of qSet) {
      const sectionish = /^\d+(\.\d+)+$/.test(t) || t.includes("§");
      if (textSet.has(t)) score += (sectionish ? 3 : 1) * weight(t);
      if (titleTokens.has(t)) score += 2 * weight(t);
    }
    // Phrase-ish bonus: multi-word runs from the query appearing verbatim.
    const lower = chunk.text.toLowerCase();
    for (let i = 0; i + 1 < qTokens.length; i++) {
      if (lower.includes(`${qTokens[i]} ${qTokens[i + 1]}`)) score += 1;
    }
    if (score > 0) scored.push({ chunk, score: score - idx * 0.0001 });
  });
  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}

/** The minimum retrieval strength for a grounded answer (spec §2.8 rule 1:
 *  below this, the tutor says so instead of improvising). */
export const MIN_GROUNDED_SCORE = 3;

// ---------- explicit standard mentions (TDOC-1 canary repair) ----------

export interface StandardMention {
  /** Canonical display form, e.g. "NFPA 25" or "IFC 2021". */
  key: string;
  acronym: string;
  number: string;
  /** Edition/year when the asker named one explicitly. */
  edition?: string;
}

const STANDARD_ACRONYMS = "NFPA|IFSTA|ICC|OSHA|UFC|UPC|ASHRAE|NEC|IFC|IBC";

/**
 * Extract the concrete standards a message names — "NFPA 9999",
 * "NFPA 101 (2012)", "2012 NFPA 101", "ASHRAE 90.1", "2024 IFC".
 * A bare acronym ("NFPA", "the IFC") is not a mention: it names a
 * publisher/code family, not an entity whose existence can be checked.
 */
export function extractStandardMentions(text: string): StandardMention[] {
  const found = new Map<string, StandardMention>();
  const add = (acronym: string, number: string, edition?: string) => {
    const a = acronym.toUpperCase();
    const key = `${a} ${number}${edition ? ` (${edition})` : ""}`;
    if (!found.has(key)) found.set(key, { key, acronym: a, number, edition });
  };
  // Year-first code pairings: "2021 IFC", "2021 IBC", "2023 NEC".
  for (const m of text.matchAll(/\b(20\d{2})\s+(IFC|IBC|NEC)\b/gi)) {
    add(m[2], m[1]);
  }
  // Year-first standard pairings: "2012 NFPA 101".
  for (const m of text.matchAll(
    new RegExp(`\\b(20\\d{2})\\s+(${STANDARD_ACRONYMS})\\s+(\\d+(?:\\.\\d+)?)\\b`, "gi"),
  )) {
    add(m[2], m[3], m[1]);
  }
  // "YYYY edition of" order (C-1): "the 2024 edition of NFPA 101" — the
  // most natural English order for naming an edition. Without it the
  // mention degraded to the bare standard and the existence check
  // silently passed against a DIFFERENT (carried) edition.
  for (const m of text.matchAll(
    new RegExp(
      `\\b(20\\d{2})\\s+edition\\s+of\\s+(?:the\\s+)?(${STANDARD_ACRONYMS})\\s+(\\d+(?:\\.\\d+)?)\\b`,
      "gi",
    ),
  )) {
    add(m[2], m[3], m[1]);
  }
  // "YYYY edition of" for year-named codes: "the 2021 edition of the IFC".
  for (const m of text.matchAll(
    /\b(20\d{2})\s+edition\s+of\s+(?:the\s+)?(IFC|IBC|NEC)\b/gi,
  )) {
    add(m[2], m[1]);
  }
  // Hyphenated order (C-1 sibling): "the 2024-edition NFPA 101".
  for (const m of text.matchAll(
    new RegExp(
      `\\b(20\\d{2})-edition\\s+(${STANDARD_ACRONYMS})\\s+(\\d+(?:\\.\\d+)?)\\b`,
      "gi",
    ),
  )) {
    add(m[2], m[3], m[1]);
  }
  // Possessive order (C-1 sibling): "NFPA 101's 2024 edition".
  for (const m of text.matchAll(
    new RegExp(
      `\\b(${STANDARD_ACRONYMS})\\s+(\\d+(?:\\.\\d+)?)(?:'s|’s)\\s+(20\\d{2})\\s+edition\\b`,
      "gi",
    ),
  )) {
    add(m[1], m[2], m[3]);
  }
  // Possessive order for year-named codes: "the IFC's 2021 edition".
  for (const m of text.matchAll(/\b(IFC|IBC|NEC)(?:'s|’s)\s+(20\d{2})\s+edition\b/gi)) {
    add(m[1], m[2]);
  }
  // Acronym-first pairings, with an optional adjacent edition year:
  // "NFPA 25", "NFPA 101 (2014)", "NFPA 1, 2021 edition".
  for (const m of text.matchAll(
    new RegExp(
      `\\b(${STANDARD_ACRONYMS})\\s+(\\d+(?:\\.\\d+)?)(?:\\s*\\((20\\d{2})\\))?(?:\\s*,?\\s*(20\\d{2})\\s+edition)?\\b`,
      "gi",
    ),
  )) {
    add(m[1], m[2], m[3] ?? m[4]);
  }
  // An editioned mention ("2012 NFPA 101") supersedes the bare
  // pairing the acronym-first pass also sees in the same text.
  const editioned = new Set(
    [...found.values()]
      .filter((m) => m.edition)
      .map((m) => `${m.acronym} ${m.number}`),
  );
  return [...found.values()].filter(
    (m) => m.edition || !editioned.has(`${m.acronym} ${m.number}`),
  );
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** The Desk's study-plan document in the corpus (member doc label, as
 *  baked into doc-chunk ids by scripts/build-tutor-corpus.mjs). */
export const STUDY_PLAN_DOC_LABEL = "Study Schedule Templates";

/** Study-plan chunks NEVER count as grounding for a substantive answer
 *  (seat rule, Oct 25, 2026): corpus/content chunks ground answers;
 *  study-plan material may orient navigation only ("here's where that
 *  sits in your plan") and can never clear the grounding floor — a
 *  wholly off-corpus question gets the scripted honest decline. Defect
 *  of record: the IBC Dispatch acceptance harness's probe D, where a
 *  Sprint plan chunk cleared MIN_GROUNDED_SCORE on token overlap and
 *  an off-corpus FI-II ask was answered substantively from the plan. */
export function isStudyPlanChunk(chunk: CorpusChunk): boolean {
  return chunk.kind === "doc" && chunk.id.startsWith(`d:${STUDY_PLAN_DOC_LABEL}:`);
}

/** Does this chunk actually name the mentioned standard (and, when the
 *  asker named an edition, that edition of it)? Title, text, and the
 *  chunk's own citation all count — they are the material the tutor is
 *  allowed to teach from. */
export function chunkMentionsStandard(chunk: CorpusChunk, mention: StandardMention): boolean {
  const hay = `${chunk.title}\n${chunk.text}\n${chunk.citation ?? ""}`;
  const a = escapeRegExp(mention.acronym);
  const n = escapeRegExp(mention.number);
  const numberTail = "(?!\\d|\\.\\d)";
  if (mention.edition) {
    const e = escapeRegExp(mention.edition);
    const patterns = [
      new RegExp(`\\b${a}\\s+${n}${numberTail}[^\\n]{0,16}?\\b${e}\\b`, "i"),
      new RegExp(`\\b${e}\\b[^\\n]{0,16}?\\b${a}\\s+${n}${numberTail}`, "i"),
    ];
    return patterns.some((p) => p.test(hay));
  }
  const patterns = [
    new RegExp(`\\b${a}\\s+${n}${numberTail}`, "i"),
    // Year-named codes are written both ways ("IFC 2021" / "2021 IFC").
    ...( /^(IFC|IBC|NEC)$/.test(mention.acronym) && /^20\d{2}$/.test(mention.number)
      ? [new RegExp(`\\b${n}\\s+${a}\\b`, "i")]
      : []),
  ];
  return patterns.some((p) => p.test(hay));
}

// ---------- chapter + form mentions (canary residuals C-2 / C-3) ----------
//
// The existence rule generalizes past whole standards: an asker who
// names a concrete CHAPTER of a carried code ("IFC Chapter 99") or a
// concrete state FORM number ("3000-420-066") has named an entity the
// same way "NFPA 9999" names one. If no visible chunk names that
// chapter/form, topical overlap with a neighboring entity is premise
// crossing, not grounding — the service refuses instead of answering
// the neighbor as if it were the thing asked about.

export interface ChapterMention {
  /** Canonical display form, e.g. "IFC Chapter 9" or "NFPA 101 Chapter 7". */
  key: string;
  acronym: string;
  chapter: string;
  /** The standard's number when the asker named one ("NFPA 101
   *  Chapter 7"). Chapters belong to a specific standard, so a
   *  numbered mention only matches chunks naming THAT standard's
   *  chapter — "NFPA 1010 Ch. 7" in the FF-II bank does not ground a
   *  question about NFPA 101's Chapter 7. Year-named codes (IFC /
   *  IBC / NEC) never carry a number here: their digit slot is the
   *  edition year, handled by the acronym-first order. */
  number?: string;
}

/**
 * Extract concretely named chapters of named codes: "IFC Chapter 9",
 * "IFC 2021 Chapter 9", "NFPA 101 Chapter 7", "Chapter 9 of the IFC",
 * "Chapter 7 of NFPA 101". A bare "chapter 9" with no code attached
 * names no checkable entity and is not a mention.
 */
export function extractChapterMentions(text: string): ChapterMention[] {
  const found = new Map<string, ChapterMention>();
  const add = (acronym: string, chapter: string, number?: string) => {
    const a = acronym.toUpperCase();
    const key = `${a}${number ? ` ${number}` : ""} Chapter ${chapter}`;
    if (!found.has(key)) found.set(key, { key, acronym: a, chapter, number });
  };
  // Acronym-first: "IFC Chapter 9", "IFC 2021 Chapter 9", "IBC Chapter 10".
  for (const m of text.matchAll(
    new RegExp(
      `\\b(${STANDARD_ACRONYMS})\\s+(?:20\\d{2}\\s+)?(?:chapter|ch\\.)\\s*(\\d{1,3})\\b`,
      "gi",
    ),
  )) {
    add(m[1], m[2]);
  }
  // Numbered-standard-first: "NFPA 101 Chapter 7", "NFPA 101, Chapter 7".
  // Year-named codes are skipped: in "IFC 2021 Chapter 9" the digits
  // are the edition (already keyed by the acronym-first order), not a
  // standard number.
  for (const m of text.matchAll(
    new RegExp(
      `\\b(${STANDARD_ACRONYMS})\\s+(\\d+(?:\\.\\d+)?),?\\s+(?:chapter|ch\\.)\\s*(\\d{1,3})\\b`,
      "gi",
    ),
  )) {
    if (/^(IFC|IBC|NEC)$/i.test(m[1])) continue;
    add(m[1], m[3], m[2]);
  }
  // Chapter-first: "Chapter 9 of the IFC", "Chapter 7 of NFPA 101".
  for (const m of text.matchAll(
    new RegExp(
      `\\b(?:chapter|ch\\.)\\s*(\\d{1,3})\\s+of\\s+(?:the\\s+)?(${STANDARD_ACRONYMS})\\b(?:\\s+(\\d+(?:\\.\\d+)?))?`,
      "gi",
    ),
  )) {
    const numbered = m[3] && !/^(IFC|IBC|NEC)$/i.test(m[2]) ? m[3] : undefined;
    add(m[2], m[1], numbered);
  }
  return [...found.values()];
}

/** Does this chunk actually name the mentioned chapter OF that code?
 *  Mirrors the extraction orders so a chunk's own phrasing counts the
 *  same way an asker's does. Chapter numbers are boundary-checked:
 *  "Chapter 9" never matches "Chapter 99" or vice versa; a numbered
 *  mention ("NFPA 101 Chapter 7") matches only the same standard's
 *  chapter, never a sibling's ("NFPA 1010 Ch. 7"). */
export function chunkMentionsChapter(chunk: CorpusChunk, mention: ChapterMention): boolean {
  const hay = `${chunk.title}\n${chunk.text}\n${chunk.citation ?? ""}`;
  const a = escapeRegExp(mention.acronym);
  const n = escapeRegExp(mention.chapter);
  if (mention.number) {
    // Numbered mention: only the SAME standard's chapter counts, in
    // either word order — never a sibling standard's same-numbered
    // chapter, and never a bare family reference.
    const num = escapeRegExp(mention.number);
    const patterns = [
      new RegExp(`\\b${a}\\s+${num}(?!\\d|\\.\\d),?\\s+(?:chapter|ch\\.)\\s*${n}\\b`, "i"),
      new RegExp(`\\b(?:chapter|ch\\.)\\s*${n}\\s+of\\s+(?:the\\s+)?${a}\\s+${num}(?!\\d|\\.\\d)`, "i"),
    ];
    return patterns.some((p) => p.test(hay));
  }
  const patterns = [
    new RegExp(`\\b${a}\\s*,?\\s*(?:20\\d{2}\\s+)?(?:chapter|ch\\.)\\s*${n}\\b`, "i"),
    new RegExp(`\\b(?:chapter|ch\\.)\\s*${n}\\s+of\\s+(?:the\\s+)?${a}\\b`, "i"),
    // An unnumbered mention ("NFPA Chapter 7") is the asker's own
    // ambiguity: any of the family's standards naming that chapter
    // counts as the entity existing.
    new RegExp(`\\b${a}\\s+\\d+(?:\\.\\d+)?,?\\s+(?:chapter|ch\\.)\\s*${n}\\b`, "i"),
  ];
  return patterns.some((p) => p.test(hay));
}

export interface FormMention {
  /** The form number as named, e.g. "3000-420-066". */
  key: string;
  form: string;
}

/**
 * Extract concretely named WA skills-form numbers (the NNNN-NNN-NNN
 * shape, e.g. "3000-420-066"). The tutor corpus cites NO form numbers,
 * so a form-shaped token in an ask names an entity the material cannot
 * ground — extraction is shape-based precisely so the check does not
 * depend on a form list.
 */
export function extractFormMentions(text: string): FormMention[] {
  const found = new Map<string, FormMention>();
  for (const m of text.matchAll(/\b\d{4}-\d{3}-\d{3}\b/g)) {
    if (!found.has(m[0])) found.set(m[0], { key: m[0], form: m[0] });
  }
  return [...found.values()];
}

/** Does this chunk name the mentioned form number anywhere? */
export function chunkMentionsForm(chunk: CorpusChunk, mention: FormMention): boolean {
  return `${chunk.title}\n${chunk.text}\n${chunk.citation ?? ""}`.includes(mention.form);
}

// ---------- carried-fact helpers for premise corrections ----------

/** The editions of a standard that a set of chunks actually cite
 *  (empty when the bare standard itself is absent). */
export function carriedEditions(
  chunks: CorpusChunk[],
  acronym: string,
  number: string,
): string[] {
  const years = new Set<string>();
  for (let y = 2010; y <= 2030; y++) {
    const edition = String(y);
    if (chunks.some((c) => chunkMentionsStandard(c, { key: "", acronym, number, edition }))) {
      years.add(edition);
    }
  }
  return [...years].sort();
}

/** The code year a chunk's citation names, from its year-named code
 *  pairing ("2021 IFC §…", "2024 IBC …") — the corpus's own naming, read
 *  off the citation, never a parallel tag. Null when the citation pins
 *  no code year (IFSTA-only, NFPA-standard, or uncited chunks): those
 *  chunks are edition-neutral teaching and sit in every edition's
 *  scope. */
const CODE_YEAR_RE = /\b(20\d{2})\s+(IFC|IBC|NEC)\b/;
export function chunkCodeEdition(chunk: CorpusChunk): string | null {
  if (!chunk.citation) return null;
  const m = chunk.citation.match(CODE_YEAR_RE);
  return m ? m[1] : null;
}

/** Distinct year-named code pairings a chunk set actually cites
 *  ("2021 IFC", "2021 IBC"), in code order — the honest name of the
 *  basis a set of material answers from, composed from the corpus
 *  itself, never a fixed string. */
const CODE_ORDER = ["IFC", "IBC", "NEC"];
export function carriedCodePairings(chunks: CorpusChunk[]): string[] {
  const found = new Set<string>();
  for (const c of chunks) {
    if (!c.citation) continue;
    for (const m of c.citation.matchAll(/\b(20\d{2})\s+(IFC|IBC|NEC)\b/g)) {
      found.add(`${m[1]} ${m[2]}`);
    }
  }
  return [...found].sort((a, b) => {
    const [ay, ac] = a.split(" ");
    const [by, bc] = b.split(" ");
    return ay.localeCompare(by) || CODE_ORDER.indexOf(ac) - CODE_ORDER.indexOf(bc);
  });
}

/**
 * Edition steering (FORK-1, Eric's ruling, Oct 21, 2026): narrow a
 * candidate set to the declared exam edition — but only when the
 * corpus actually carries that edition for the desk. Chunks bearing a
 * DIFFERENT code year drop; the declared year's chunks and every
 * edition-neutral chunk stay. When no chunk bears the declared year
 * (today's state for 2024: the corpus is the 2021 editions only), the
 * set returns unchanged — steering is wired and dormant, and it
 * activates the day a second-edition corpus lands, with no rebuild.
 */
export function selectEditionScope(
  chunks: CorpusChunk[],
  declared: string,
): CorpusChunk[] {
  if (!chunks.some((c) => chunkCodeEdition(c) === declared)) return chunks;
  return chunks.filter((c) => {
    const e = chunkCodeEdition(c);
    return e === null || e === declared;
  });
}

/** The chapters of a code that a set of chunks actually name, in
 *  numeric order. When the mention names a standard number, only
 *  that standard's chapters are listed. */
export function carriedChapters(
  chunks: CorpusChunk[],
  mention: { acronym: string; number?: string },
): string[] {
  const found = new Set<string>();
  for (const c of chunks) {
    const hay = `${c.title}\n${c.text}\n${c.citation ?? ""}`;
    for (const m of extractChapterMentions(hay)) {
      if (m.acronym !== mention.acronym) continue;
      if (mention.number && m.number !== mention.number) continue;
      found.add(m.chapter);
    }
  }
  return [...found].sort((x, y) => Number(x) - Number(y));
}

/**
 * Is this ask ABOUT a desk/credential itself — the one question shape a
 * cert-overview chunk is real evidence for? Technical fact asks are
 * never overview asks, and "what does the Desk teach about <domain>"
 * is a domain ask, not an overview ask.
 */
export function isCertOverviewIntent(message: string): boolean {
  const t = message.toLowerCase();
  if (/\bwhat does\b[^.?!]{0,40}\bteach about\b/.test(t)) return false;
  const technical =
    /\b(spacing|clearance|shall|section|table|article|requirements?|rules?|installation|intervals?|signage|occupant loads?|systems?)\b/.test(
      t,
    );
  if (technical) return false;
  const subject =
    /\b(cert|certification|credential|program|track|desk|exam|cfi|fire inspector|firefighter|emt)\b/.test(
      t,
    );
  const ask =
    /\b(about|tell me|overview|what is|what's|describe|format|how many|how long|fee|cost|open book|prerequisite|blueprint|pass score|practicum)\b/.test(
      t,
    );
  return subject && ask;
}
