/**
 * Citation hygiene for public study surfaces.
 *
 * Master-bank citations can carry an internal review annotation, e.g.
 * "2021 IFC §107.2* ⚠️ VERIFY — confirm the subsection in the 2021 text."
 * That annotation is Eric's review queue — it lives in the masters and must
 * never render to a customer (the accuracy brand's rule: study surfaces show
 * the clean citation; the flag stays in the data). Strip everything from the
 * ⚠️ marker onward, plus the dangling "*" footnote marker it hangs off.
 *
 * Zero imports on purpose: safe to call from server code (grading) and from
 * client components (QuizEngine, QotdWidget) without bundling the banks.
 */
export function cleanCitation(citation: string | null | undefined): string | null {
  if (!citation) return null;
  const head = citation.split("⚠️")[0].replace(/[\s*]+$/, "").replace(/[—-]+$/, "").trim();
  return head.length > 0 ? head : null;
}

/**
 * The same annotation can ride at the FRONT of a question stem (the EMT bank
 * carries "⚠️ VERIFY — " prefixes on its flagged items). Strip a leading flag
 * segment — and, defensively, any ⚠️ segment anywhere — from display text.
 * Masters keep the annotation; public surfaces never render it.
 */
export function stripFlagText(text: string): string {
  if (!text.includes("⚠️")) return text;
  let out = text.replace(/^\s*⚠️[^—–-]*[—–-]\s*/, "");
  const i = out.indexOf("⚠️");
  if (i >= 0) out = out.slice(0, i).replace(/[\s*—–-]+$/, "");
  return out.trim();
}
