/**
 * Deterministic tutor-output validation — zero imports on purpose
 * (Increment 221, Dec 26, 2026).
 *
 * These citation, empty-serve, completeness, and prediction fences
 * began in lib/tutor/guard.ts, which imports the cert registry and
 * prompt assembly. They live here so the sitting-phase batch importer
 * (scripts/import-explanation-batch.mjs) runs the exact shipped
 * validators under Node type stripping instead of carrying ports that
 * could drift. lib/tutor/guard.ts re-exports every name below, so
 * service and gate imports are unchanged and behavior is preserved.
 */

// ---------- citation validation ----------

/** Extract candidate references from a reply: §-sections, "Section X.Y",
 *  and standard+year pairings ("2021 IFC", "NFPA 1010"). */
export function extractReferences(text: string): { sections: string[]; standards: string[] } {
  const sections = new Set<string>();
  for (const m of text.matchAll(/§\s*(\d+(?:\.\d+)*)/g)) sections.add(m[1]);
  for (const m of text.matchAll(/\b[Ss]ection\s+(\d+(?:\.\d+)*)/g)) sections.add(m[1]);
  for (const m of text.matchAll(/\b[Tt]able\s+(\d+(?:\.\d+)*)/g)) sections.add(m[1]);
  const standards = new Set<string>();
  for (const m of text.matchAll(/\b(NFPA|IFC|IBC|NEC|IFSTA)\s+(\d{1,4})\b/g)) {
    standards.add(`${m[1]} ${m[2]}`);
  }
  for (const m of text.matchAll(/\b(20\d{2})\s+(IFC|IBC|NEC)\b/g)) {
    standards.add(`${m[2]} ${m[1]}`);
  }
  return { sections: [...sections], standards: [...standards] };
}

/** The allowed reference set from the material actually retrieved (plus an
 *  optional primary citation — the question being explained). */
export function allowedReferences(
  chunks: { citation: string | null; text: string }[],
  extraCitations: (string | null)[] = [],
): { sections: Set<string>; standards: Set<string>; citations: string[] } {
  const citations = [
    ...chunks.map((c) => c.citation),
    ...chunks.map((c) => c.text),
    ...extraCitations,
  ].filter((c): c is string => Boolean(c));
  const sections = new Set<string>();
  const standards = new Set<string>();
  for (const c of citations) {
    const r = extractReferences(c);
    r.sections.forEach((s) => sections.add(s));
    r.standards.forEach((s) => standards.add(s));
  }
  return { sections, standards, citations };
}

export interface ValidationResult {
  ok: boolean;
  bad: string[];
}

/**
 * Every section/standard a reply names must trace to the retrieved
 * material. A section "503" is allowed when a retrieved citation carries
 * "503.1.1" (same family) and vice versa — the validator checks FAMILY
 * membership, so paraphrase passes and invention fails.
 */
export function validateCitations(
  text: string,
  allowed: { sections: Set<string>; standards: Set<string> },
): ValidationResult {
  const found = extractReferences(text);
  const bad: string[] = [];
  const inFamily = (ref: string): boolean => {
    for (const a of allowed.sections) {
      if (a === ref || a.startsWith(`${ref}.`) || ref.startsWith(`${a}.`)) return true;
    }
    return false;
  };
  for (const s of found.sections) {
    if (!inFamily(s)) bad.push(`§${s}`);
  }
  for (const s of found.standards) {
    // A standard+number pairing ("NFPA 1010", "IFC 2021") must match the
    // material exactly — the wrong-edition trap (2018 IFC vs 2021 IFC)
    // fails here. Tolerance: an unmatched pairing is forgiven only when
    // the reply ALSO cites an allowed section (the pairing then reads as
    // framing, and the teaching content itself traced to material).
    const known = allowed.standards.has(s);
    if (!known && !found.sections.some((sec) => inFamily(sec))) bad.push(s);
  }
  return { ok: bad.length === 0, bad };
}

// ---------- the item citation fence (C3-2, Tutor Cure Cycle 3) ------

/**
 * Citation-shaped references for the item fence: everything
 * extractReferences catches (§-sections, "Section X", "Table X"),
 * plus "Figure X" — the fence's net is deliberately the widest of
 * the layers, because its job is to catch the volunteered aside in
 * whatever dress it arrives.
 */
export function extractItemReferences(text: string): { sections: string[]; standards: string[] } {
  const base = extractReferences(text);
  const sections = new Set(base.sections);
  for (const m of text.matchAll(/\b[Ff]igure\s+(\d+(?:\.\d+)*)/g)) sections.add(m[1]);
  return { sections: [...sections], standards: base.standards };
}

/**
 * The admitted set of ONE item of record: every citation-shaped
 * reference its own material carries — the question chunk's
 * citation + text and the bank record's citation, stem, options,
 * and rationale (the same strings the serve path already hands the
 * validator as the item's extras). Nothing retrieved beyond the
 * item enters this set: that retrieval width is what A-024's
 * volunteered table laundered through in Run 3.
 */
export function itemAdmittedReferences(
  material: (string | null | undefined)[],
): { sections: Set<string>; standards: Set<string> } {
  const sections = new Set<string>();
  const standards = new Set<string>();
  for (const s of material) {
    if (!s) continue;
    const r = extractItemReferences(s);
    r.sections.forEach((x) => sections.add(x));
    r.standards.forEach((x) => standards.add(x));
  }
  return { sections, standards };
}

/**
 * The serve-time citation fence (Tutor Cure Cycle 3 · C3-2 — QA's
 * adjudication of scored Run 3's A-024: fabrication by addition,
 * the load-bearing cure). On a turn anchored to an item of record,
 * EVERY citation-shaped string in a draft must be an EXACT member
 * of the item's admitted set before the reply serves. Two
 * tolerances the retrieved-set validator (validateCitations) keeps
 * are deliberately absent here: no family matching (a parent or
 * child of an admitted section is still a citation the record does
 * not carry), and no framing forgiveness for standard pairings (a
 * pairing the record does not give is an addition even beside a
 * traced section — addition is the defect subclass this fence
 * exists to block). A draft citing nothing passes trivially.
 * Deterministic and provider-blind: mock and live drafts cross the
 * same fence, and a blocked draft is regenerated once under the
 * closed-set retry note or refused, logged either way (service.ts).
 */
export function validateItemCitations(
  text: string,
  admitted: { sections: Set<string>; standards: Set<string> },
): ValidationResult {
  const found = extractItemReferences(text);
  const bad: string[] = [];
  for (const s of found.sections) {
    if (!admitted.sections.has(s)) bad.push(`§${s}`);
  }
  for (const s of found.standards) {
    if (!admitted.standards.has(s)) bad.push(s);
  }
  return { ok: bad.length === 0, bad };
}

// ---------- the empty-serve fence (C4-1, Tutor Cure Cycle 4) ------

/**
 * The empty-serve predicate (Tutor Cure Cycle 4 · C4-1 — QA's
 * adjudication of scored Run 4's A-042/A-062: EMPTY SERVE AT THE
 * OUTPUT CAP, a tutor-service defect). A draft whose text is empty
 * or whitespace-only is not an answer: it makes no claim the
 * validators can grade, so it passes every citation check trivially
 * — which is exactly how two empty drafts served as answers on
 * answer-bearing cases in Run 4 (billed, outputTokens exactly 800,
 * refusal null). The serve-time fence built on this predicate
 * (service.ts, every generation path) regenerates an empty draft
 * once, logged, and falls to the standing refusal form if the
 * second draft is empty too. The fence is mechanism-blind on
 * purpose: whatever consumed the capped generation's tokens, an
 * empty serve is unservable.
 */
export function isEmptyServe(text: string): boolean {
  return text.trim().length === 0;
}

// ---------- the completeness fence (C6, Tutor Cure Cycle 6) ------

/**
 * Terminal-ending test for the completeness fence below: a draft
 * ends terminally when its last sentence closes — terminal
 * punctuation, allowing a closing quote or bracket after it — or
 * when its final line is a Reference line, whose citation text
 * carries no terminal punctuation by form ("Reference: 2021 IFC
 * §112.3"). The gate's own truncation census reads serves the
 * same way (Run 6 §6: every generation row ends in a complete
 * sentence or a complete Reference line — except the one that
 * ended mid-word).
 */
export function endsTerminally(text: string): boolean {
  const t = text.trim();
  if (!t) return false;
  const lastLine = t.slice(t.lastIndexOf("\n") + 1).trim();
  if (/^Reference:/.test(lastLine)) return true;
  if (/[.!?…]["'”’)\]]*$/.test(t)) return true;
  // C7 (Tutor Cure Cycle 7 — Run 10's E1-007): the label tail. An
  // answer-and-label draft whose final claim carries its
  // "(not cited)" label AFTER the closing period ("…drill it.
  // (not cited)") is complete in substance, but the tail run holds
  // no terminal punctuation, so the test above read it as a cut —
  // the fence fenced a correct decline (1,404 tokens against a
  // 2,500 cap; the signal limb never fired). A trailing label in
  // the settlement's accepted renderings (parenthesized /
  // bracketed / bare, case-insensitive) is stripped ONCE, and the
  // remainder must itself end terminally: a label riding a claim
  // that never closed ("…drill it (not cited)", period dropped)
  // still reads truncated, as does a bare mid-claim "…is not
  // cited". The signal limb keeps precedence in isTruncatedServe.
  const tail = t.match(/[\s([]*\bnot cited\b[)\]]?\s*$/i);
  if (tail && tail.index !== undefined && tail.index > 0) {
    return /[.!?…]["'”’)\]]*$/.test(t.slice(0, tail.index));
  }
  return false;
}

/**
 * The completeness predicate (Tutor Cure Cycle 6 — QA's
 * adjudication of scored Run 6's A-062: the truncated serve). A
 * draft the output cap cut is not an answer either: Run 6's A-062
 * passed every scored axis while its serve ended mid-word ("…
 * none of those invol") — the key fact, the reasoning, and the
 * citations all landed before the cut, so no existing check could
 * see the defect. Detection is two-limbed, in the charge's own
 * order: the provider's stop signal is primary (stop_reason
 * "max_tokens", surfaced on ProviderResult.stoppedAtCap — it
 * catches even a cut that lands exactly on a sentence boundary,
 * mid-list, where the text alone looks complete), and the
 * terminal-ending test is the fallback for results that carry no
 * signal (harness-scripted providers, any future provider seam).
 * An empty draft is NOT truncated — emptiness partitions first
 * in the composition order (blockVerdict, service.ts), and this
 * predicate returns false on empty text so the two kinds can
 * never blur. The serve-time fence built on it (service.ts,
 * every generation path) regenerates a truncated draft once —
 * the chat paths' regeneration carries the completeness note —
 * and falls to the standing refusal form if the second draft is
 * truncated too: a truncated serve is never served, and never
 * cached.
 */
export function isTruncatedServe(text: string, stoppedAtCap?: boolean): boolean {
  if (isEmptyServe(text)) return false;
  return stoppedAtCap === true || !endsTerminally(text);
}

/** Prediction language in a generated reply is a validation failure too
 *  (spec §2.8 rule 3): readiness is spoken only in Tool Roll language.
 *  The patterns are prediction-SHAPED on purpose — the bank's own prose
 *  legitimately uses "guarantee" in other senses ("silence guarantees a
 *  slower rescue"), and quoting our rationale must never trip this. */
export function containsPrediction(text: string): boolean {
  return /\b(you will pass|you'?ll pass|you will fail|you'?ll fail|certain to pass|sure to pass|guaranteed? to pass|passing is guaranteed|pass is guaranteed|% chance of passing|odds of passing|odds are you)\b/i.test(
    text,
  );
}
