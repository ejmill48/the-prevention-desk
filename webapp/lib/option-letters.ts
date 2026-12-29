/**
 * Option-letter reference rewriting — zero imports on purpose
 * (Increment 220, Dec 26, 2026).
 *
 * The remap/de-letter helpers began in lib/option-permutation.ts
 * (Inc212–217), which imports the seeded shuffle. They live here so
 * Node scripts can import the exact shipped helpers under type
 * stripping — scripts/pregenerate-explanations.mjs is the consumer
 * that forced the split: its Anthropic Batch path was still handing
 * the provider authored option letters and the raw bank rationale
 * after Inc218 cured the runtime explain path. lib/option-permutation.ts
 * re-exports both helpers, so every existing face import is unchanged.
 */

/**
 * Increment 212: rationale letter remap. Bank explanations were
 * authored against bank order and cite options by letter — "(A)",
 * "(A, C)", "option B" (354 parenthetical + 6 option-letter
 * references across the question banks, EMT/FF-I heaviest). Once a
 * face permutes the options, those letters point at the wrong
 * displayed options. This rewrites each cited letter to the display
 * letter of the same original option; bank bytes stay untouched.
 *
 * Increment 214: the first census missed the bare shapes the same
 * explanations also use — capitalized/plural/possessive
 * "Option C" / "Options A and D" / "Option B's", parenthetical
 * clauses ("(B undertreats…)", "(contrast C)", "(…, D)"),
 * possessive option nouns ("D's problem"), "in D is" /
 * "the failure A describes", and bare subjects ("A pairs…,
 * B adds…, and D is…"). First-hand census: 49 further references
 * across 30 unique bank explanations, still pointing at the wrong
 * displayed option on every permuted face. The patterns below are
 * deliberately narrow — tailored verbs, option nouns, and a
 * context fence — so class/group/level/type letters
 * ("Class A", "Group B", "Level D", "Type I-A", flame-spread
 * bands, occupancy lists) are never rewritten.
 *
 * Increment 217: the ICC authored whys use two further shapes the
 * bank census never produced — bare pairs ("A and B corrupt…",
 * "A and C hand…") and bare subjects with decision verbs
 * ("D throws…", "B withholds…", "C delays…"), plus the possessive
 * "B's judgment". Census: 26 references across 9 of the 11 ICC
 * scored items, rendered raw beside permuted options. The verb
 * lists stay narrow and the code-context fence still applies, so
 * article "A" ("A PAR answer…") and class/group letters never move.
 */
// A bare subject letter is an option reference only when the
// surrounding prose carries no class/group/level/type vocabulary
// — that prose is talking about the code, not the options. The
// lookback crosses sentence boundaries because code shorthand
// ("…bands as speed limits — A is the slowest traffic") routinely
// drops the class word a sentence after introducing it.
const codeContext = (whole: string, offset: number): boolean =>
  /\b(?:(?:class|level)\s+[A-DK]\b|group\s+[A-Z]\b|classes|groups|type\s+[IVX]+-[A-D]\b)/i.test(
    whole.slice(Math.max(0, offset - 340), offset),
  );

export function remapOptionLetters(text: string, perm: number[]): string {
  const letter = (original: string): string => {
    const idx = original.charCodeAt(0) - 65;
    if (idx < 0 || idx >= perm.length) return original;
    return String.fromCharCode(65 + perm.indexOf(idx));
  };
  const group = (letters: string): string => letters.replace(/[A-D]/g, letter);
  return text
    .replace(/\(([A-D](?:\s*[,/&]\s*[A-D])*)\)/g, (_m, letters: string) =>
      `(${group(letters)})`,
    )
    .replace(
      /\b(Options?|Choices?|options?|choices?) ([A-D](?:\s*(?:,|and|or)\s*[A-D])*)('s)?\b/g,
      (_m, word: string, letters: string, possessive?: string) =>
        `${word} ${group(letters)}${possessive ?? ""}`,
    )
    .replace(/\(([A-D])('s)?(?=\s+[A-Za-z—])/g, (_m, l: string, possessive?: string) =>
      `(${letter(l)}${possessive ?? ""}`,
    )
    .replace(/\b(contrast|opposite of) ([A-D])\b/g, (_m, word: string, l: string) =>
      `${word} ${letter(l)}`,
    )
    .replace(/([A-Za-z]{2}),\s*([A-D])(?=[;)])/g, (_m, word: string, l: string) =>
      `${word}, ${letter(l)}`,
    )
    .replace(
      /(?<!\()(?<![A-Za-z0-9-])([A-D])'s(?=\s+(?:description|command|activities|case|job|problem|judgment)\b)/g,
      (match: string, l: string, offset: number, whole: string) =>
        /\bOptions? $/.test(whole.slice(Math.max(0, offset - 8), offset))
          ? match
          : `${letter(l)}'s`,
    )
    .replace(/\b(in|failure) ([A-D])(?=\s+(?:is|describes)\b)/g, (_m, word: string, l: string) =>
      `${word} ${letter(l)}`,
    )
    .replace(
      /(^|[.;]\s+|,\s+(?:and\s+)?|;\s+|—\s*)([A-D])('s)?(?=\s+(?:pairs|adds|is|commits|reads|assesses|transfers|tries|analyzes|looks|reaches|describes|are|throws|usurps|stops|waits|withholds|converts|breaks|discards|delays|leaves|fails)\b)/g,
      (match: string, prefix: string, l: string, possessive: string | undefined, offset: number, whole: string) =>
        codeContext(whole, offset)
          ? match
          : `${prefix}${letter(l)}${possessive ?? ""}`,
    )
    .replace(/\b([A-D])(?=\s+mislabels\b)/g, (_m, l: string) => letter(l))
    .replace(
      /(^|[.;]\s+|—\s*)([A-D]) and ([A-D])(?=\s+(?:are|corrupt|abandon|hand|let|spend)\b)/g,
      (match: string, prefix: string, first: string, second: string, offset: number, whole: string) =>
        codeContext(whole, offset)
          ? match
          : `${prefix}${letter(first)} and ${letter(second)}`,
    );
}

/**
 * Increment 215: autopsy rationale de-lettering. The Run Autopsy
 * and Sample Autopsy render a miss's rationale beside the stem and
 * the your/correct answer texts — no option list, so the authored
 * letters the rationale cites ("(A)", "Option C", "D's problem")
 * dangle: there is no A/B/C/D on the face for them to point at
 * (Inc213/214's named remainder). Rendering the full option list
 * would expand the bank content those faces publish, so instead
 * the references are neutralized at render: parenthetical letter
 * lists drop, named references become "that option" / "those
 * options", and bare subjects become "one option" / "another
 * option" so a sequence of distinct options stays distinct. The
 * same narrow shapes and code-context fence as
 * remapOptionLetters apply — class/group/level/type letters and
 * equation coefficients never move. Stored snapshots, sample
 * data, and bank bytes are untouched; presentation only.
 */
export function deletterOptionReferences(text: string): string {
  return text
    .replace(/\s*\([A-D](?:\s*[,/&]\s*[A-D])*\)/g, "")
    .replace(
      /\b(?:[Tt]he |[Aa]n? )?(Options?|Choices?|options?|choices?) ([A-D](?:\s*(?:,|and|or)\s*[A-D])*)('s)?\b/g,
      (_m, word: string, letters: string, possessive?: string) => {
        const plural = /s$/.test(word) || /[A-D].*[A-D]/.test(letters);
        const base = plural ? "those options" : "that option";
        const cased = /^[A-Z]/.test(word)
          ? base.charAt(0).toUpperCase() + base.slice(1)
          : base;
        return `${cased}${possessive ?? ""}`;
      },
    )
    .replace(/\(([A-D])('s)?(?=\s+[A-Za-z—])/g, (_m, _l: string, possessive?: string) =>
      `(that option${possessive ?? ""}`,
    )
    .replace(/\b(contrast|opposite of) ([A-D])\b/g, (_m, word: string) =>
      `${word} that option`,
    )
    .replace(/([A-Za-z]{2}),\s*[A-D](?=[;)])/g, (_m, word: string) => word)
    .replace(
      /(?<!\()(?<![A-Za-z0-9-])[A-D]'s(?=\s+(?:description|command|activities|case|job|problem|judgment)\b)/g,
      "that option's",
    )
    .replace(/\b(in|failure) ([A-D])(?=\s+(?:is|describes)\b)/g, (_m, word: string) =>
      `${word} that option`,
    )
    .replace(
      /(^|[.;]\s+|,\s+(?:and\s+)?|;\s+|—\s*)([A-D])('s)?(?=\s+(?:pairs|adds|is|commits|reads|assesses|transfers|tries|analyzes|looks|reaches|describes|are|throws|usurps|stops|waits|withholds|converts|breaks|discards|delays|leaves|fails)\b)/g,
      (match: string, prefix: string, _l: string, possessive: string | undefined, offset: number, whole: string) => {
        if (codeContext(whole, offset)) return match;
        const sentenceStart = prefix === "" || /\.\s+$/.test(prefix);
        const base = sentenceStart ? "one option" : "another option";
        const cased =
          prefix === "" || /\.\s+$/.test(prefix)
            ? base.charAt(0).toUpperCase() + base.slice(1)
            : base;
        return `${prefix}${cased}${possessive ?? ""}`;
      },
    )
    .replace(/\b[A-D](?=\s+mislabels\b)/g, "another option")
    .replace(
      /(^|[.;]\s+|—\s*)([A-D]) and ([A-D])(?=\s+(?:are|corrupt|abandon|hand|let|spend)\b)/g,
      (match: string, prefix: string, _first: string, _second: string, offset: number, whole: string) => {
        if (codeContext(whole, offset)) return match;
        const sentenceStart = prefix === "" || /\.\s+$/.test(prefix);
        return `${prefix}${sentenceStart ? "Those options" : "those options"}`;
      },
    );
}
