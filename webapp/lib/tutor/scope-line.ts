import type { CertSlug } from "../types";
import { CERTS } from "../certs";
import { cleanCitation } from "../citation";
import { CORPUS, carriedCodePairings, extractStandardMentions } from "./grounding";
import type { CorpusChunk, TutorTier } from "./types";

/**
 * The composed scope line + citation chips — FORK-2 items (1) and (3),
 * ruled by Eric, Oct 21, 2026 (NFPA Link Incorporate Analysis, D-1/D-3).
 *
 * D-1 (ADAPT of H-1): every Dispatch answer carries a scope line
 * COMPOSED from the resolution that answer actually went through —
 * the tier, the depth the retrieval was fenced to, and the edition
 * basis the returned material itself cites, read off the chunks with
 * carriedCodePairings ("composed from the corpus itself, never a
 * fixed string"). It is chrome — rendered under the answer by the
 * clients — never folded into the reply text, so the logged pair,
 * the validator, and the refusal scripts are untouched.
 *
 * FORK-1 INTEGRATION POINT: the line takes the member's declared
 * edition for the answer's desk (read via getExamEditions, the
 * Edition Tab / FORK-1 plumbing). When a declaration exists and the
 * material's carried years do not include it, the line says so
 * plainly — it never names the declared edition as the basis when it
 * isn't (the FORK-1 honesty rule, editionAckText's standard). The
 * FORK-1 conversational ask/ack, when its service wiring lands,
 * composes its acknowledgment from these same carried pairings; this
 * line is the standing per-answer form of that same labeling, not a
 * second, competing label.
 *
 * D-3 (ADAPT of H-3): each answer's question sources ride as chips —
 * the Desk's own source item is the PRIMARY route (/source/<id>,
 * entitlement re-checked server-side); the edition rides on the chip.
 * The optional secondary is a plainly-labelled NFPA LiNK entry point
 * the clients render UNDER the chip, for NFPA-standard citations
 * only, never primary. The free legacy viewer has no section anchors,
 * so no deep link is fabricated anywhere.
 */

export type ScopeDepth = "packet" | "sample" | "member" | "record";

export interface ScopeResolution {
  tier: TutorTier;
  cert: CertSlug | null;
  depth: ScopeDepth;
  /** The material this answer was actually resolved from. */
  chunks: CorpusChunk[];
  /** FORK-1: the member's declared edition for this desk, if any. */
  declaredEdition?: string | null;
}

export interface AnswerSource {
  questionId: string;
  cert: CertSlug;
  citation: string | null;
  /** "2021 IFC" / "NFPA 1031 (2014)" — the edition ON the chip. */
  edition: string | null;
  /** True when the citation is an NFPA standard (LiNK holds those). */
  nfpa: boolean;
}

/** The desk-level corpus basis, for answers resolved before retrieval
 *  (refusals): the pairings the desk's own material carries. */
export function corpusBasisChunks(cert: CertSlug | null): CorpusChunk[] {
  if (!cert) return CORPUS;
  return CORPUS.filter((c) => c.cert === cert);
}

/** The depth an answer's chunk set actually resolved at. */
export function depthFromChunks(
  chunks: CorpusChunk[],
  fallback: ScopeDepth,
): ScopeDepth {
  if (chunks.some((c) => c.depth === "packet")) return "packet";
  if (chunks.some((c) => c.kind === "question")) return "sample";
  if (chunks.length) return "member";
  return fallback;
}

/** The year a citation prints for an NFPA standard, when the mention
 *  parser doesn't surface it: "NFPA 1 (2021) §…" carries it in parens
 *  right after the number. Read from the citation itself — never
 *  supplied from anywhere else. */
function nfpaYearIn(citation: string, number: string): string | null {
  const m = citation.match(new RegExp(`NFPA\\s+${number}\\s*\\((\\d{4})\\)`));
  return m ? m[1] : null;
}

function basisOf(chunks: CorpusChunk[]): { text: string; years: Set<string> } {
  const pairings = carriedCodePairings(chunks);
  const years = new Set(pairings.map((p) => p.split(" ")[0]));
  const standards: string[] = [];
  for (const c of chunks) {
    if (!c.citation) continue;
    for (const m of extractStandardMentions(c.citation)) {
      if (m.acronym !== "NFPA") continue;
      const edition = m.edition ?? nfpaYearIn(c.citation, m.number);
      if (!edition) continue;
      const label = `NFPA ${m.number} (${edition})`;
      if (!standards.includes(label)) standards.push(label);
      years.add(edition);
    }
  }
  const parts = [...pairings, ...standards];
  return { text: parts.join(" / "), years };
}

const TIER_LABEL: Record<TutorTier, string> = {
  visitor: "visitor",
  free: "free taste",
  owner: "packet owner",
  plus: "PLUS coach",
};

export function composeScopeLine(res: ScopeResolution): string {
  const certName = res.cert ? CERTS[res.cert].name : null;
  const depthPart =
    res.depth === "packet" && certName
      ? `your ${certName} packet`
      : res.depth === "sample" && certName
        ? `the free ${certName} sample`
        : res.depth === "record"
          ? "your own Tool Roll record"
          : "the Desk's member material";
  const basis = basisOf(res.chunks);
  let line = `Answered from ${depthPart} · ${TIER_LABEL[res.tier]}`;
  if (basis.text) line += ` · grounded in ${basis.text}`;
  if (res.declaredEdition && !basis.years.has(res.declaredEdition)) {
    line += `. You declared the ${res.declaredEdition} edition — this answer is grounded in ${
      basis.text || "the Desk's current material"
    }, not in your declared edition yet.`;
  }
  return line;
}

/** The edition a single citation carries, for the chip face. */
export function editionOfCitation(citation: string | null): {
  edition: string | null;
  nfpa: boolean;
} {
  if (!citation) return { edition: null, nfpa: false };
  const code = citation.match(/((?:19|20)\d{2})\s+(IFC|IBC)\b/);
  if (code) return { edition: `${code[1]} ${code[2]}`, nfpa: false };
  for (const m of extractStandardMentions(citation)) {
    if (m.acronym === "NFPA") {
      const edition = m.edition ?? nfpaYearIn(citation, m.number);
      return {
        edition: edition ? `NFPA ${m.number} (${edition})` : `NFPA ${m.number}`,
        nfpa: true,
      };
    }
  }
  return { edition: null, nfpa: false };
}

/** The answer's question sources, asked question first, deduped. */
export function sourcesFor(
  chunks: CorpusChunk[],
  firstQuestionId?: string | null,
): AnswerSource[] {
  const seen = new Set<string>();
  const out: AnswerSource[] = [];
  const push = (c: CorpusChunk) => {
    if (c.kind !== "question" || !c.questionId || !c.cert || seen.has(c.questionId)) return;
    seen.add(c.questionId);
    const citation = cleanCitation(c.citation);
    const { edition, nfpa } = editionOfCitation(citation);
    out.push({ questionId: c.questionId, cert: c.cert, citation, edition, nfpa });
  };
  if (firstQuestionId) {
    const first = chunks.find((c) => c.questionId === firstQuestionId);
    if (first) push(first);
  }
  for (const c of chunks) push(c);
  return out.slice(0, 4);
}
