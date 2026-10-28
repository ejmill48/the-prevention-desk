import { CERTS } from "../certs.js";
import { cleanCitation } from "../citation.js";
import { CORPUS, carriedCodePairings, extractStandardMentions } from "./grounding.js";
/** The desk-level corpus basis, for answers resolved before retrieval
 *  (refusals): the pairings the desk's own material carries. */
export function corpusBasisChunks(cert) {
    if (!cert)
        return CORPUS;
    return CORPUS.filter((c) => c.cert === cert);
}
/** The depth an answer's chunk set actually resolved at. */
export function depthFromChunks(chunks, fallback) {
    if (chunks.some((c) => c.depth === "packet"))
        return "packet";
    if (chunks.some((c) => c.kind === "question"))
        return "sample";
    if (chunks.length)
        return "member";
    return fallback;
}
/** The year a citation prints for an NFPA standard, when the mention
 *  parser doesn't surface it: "NFPA 1 (2021) §…" carries it in parens
 *  right after the number. Read from the citation itself — never
 *  supplied from anywhere else. */
function nfpaYearIn(citation, number) {
    const m = citation.match(new RegExp(`NFPA\\s+${number}\\s*\\((\\d{4})\\)`));
    return m ? m[1] : null;
}
function basisOf(chunks) {
    const pairings = carriedCodePairings(chunks);
    const years = new Set(pairings.map((p) => p.split(" ")[0]));
    const standards = [];
    for (const c of chunks) {
        if (!c.citation)
            continue;
        for (const m of extractStandardMentions(c.citation)) {
            if (m.acronym !== "NFPA")
                continue;
            const edition = m.edition ?? nfpaYearIn(c.citation, m.number);
            if (!edition)
                continue;
            const label = `NFPA ${m.number} (${edition})`;
            if (!standards.includes(label))
                standards.push(label);
            years.add(edition);
        }
    }
    const parts = [...pairings, ...standards];
    return { text: parts.join(" / "), years };
}
const TIER_LABEL = {
    visitor: "visitor",
    free: "free taste",
    owner: "packet owner",
    plus: "PLUS coach",
};
export function composeScopeLine(res) {
    const certName = res.cert ? CERTS[res.cert].name : null;
    const depthPart = res.depth === "packet" && certName
        ? `your ${certName} packet`
        : res.depth === "sample" && certName
            ? `the free ${certName} sample`
            : res.depth === "record"
                ? "your own Tool Roll record"
                : "the Desk's member material";
    const basis = basisOf(res.chunks);
    let line = `Answered from ${depthPart} · ${TIER_LABEL[res.tier]}`;
    if (basis.text)
        line += ` · grounded in ${basis.text}`;
    if (res.declaredEdition && !basis.years.has(res.declaredEdition)) {
        line += `. You declared the ${res.declaredEdition} edition — this answer is grounded in ${basis.text || "the Desk's current material"}, not in your declared edition yet.`;
    }
    return line;
}
/** The edition a single citation carries, for the chip face. */
export function editionOfCitation(citation) {
    if (!citation)
        return { edition: null, nfpa: false };
    const code = citation.match(/((?:19|20)\d{2})\s+(IFC|IBC)\b/);
    if (code)
        return { edition: `${code[1]} ${code[2]}`, nfpa: false };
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
export function sourcesFor(chunks, firstQuestionId) {
    const seen = new Set();
    const out = [];
    const push = (c) => {
        if (c.kind !== "question" || !c.questionId || !c.cert || seen.has(c.questionId))
            return;
        seen.add(c.questionId);
        const citation = cleanCitation(c.citation);
        const { edition, nfpa } = editionOfCitation(citation);
        out.push({ questionId: c.questionId, cert: c.cert, citation, edition, nfpa });
    };
    if (firstQuestionId) {
        const first = chunks.find((c) => c.questionId === firstQuestionId);
        if (first)
            push(first);
    }
    for (const c of chunks)
        push(c);
    return out.slice(0, 4);
}
