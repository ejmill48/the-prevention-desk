/**
 * Dual units — FORK-2 item (4), ruled by Eric, Oct 21, 2026 (NFPA Link
 * Incorporate Analysis, H-8, ADAPT): Dispatch answers render dual units
 * — "20 ft (6.1 m)" — as the standing answer-style rule.
 *
 * The fence (H-8) is the law this module implements: where the cited
 * source itself carries both units, print both; NEVER invent the second
 * unit inside a citation — a computed conversion printed as if it were
 * the code's own figure is fabricated precision. So the converter:
 *   - never touches quoted spans (a quote is the source speaking);
 *   - never touches a figure already followed by a parenthetical
 *     (the source already printed its own second unit — or a human did);
 *   - skips square/cubic measures (an area is not a length);
 * and converts only plain prose lengths, in the open, as OUR rendering —
 * which is exactly what a conversion in teaching prose is allowed to be.
 *
 * Discipline: feet → metres at 1 decimal (20 ft → 6.1 m, 150 ft →
 * 45.7 m); inches → millimetres, whole (6 in → 152 mm); a feet+inches
 * pair converts as one total (13 ft 6 in → 4.1 m). Applied forward at
 * serve time on chat replies, explanations, re-evals and plans; the
 * 641 bank items are NOT retro-swept (H-8) — new items are born
 * dual-unit per the authoring guidance (files/Dual-Unit Authoring
 * Guidance - 2026-10-21.md).
 */

export const DUAL_UNIT_STYLE_NOTE = `UNITS: When you state a length from the material, give it the way the material prints it; when the material gives one unit, add the other in parentheses as our conversion — feet with metres to one decimal (20 feet becomes "20 feet (6.1 m)"), inches with whole millimetres (6 inches becomes "6 inches (152 mm)"), fractional inches by their true value (1/2 inch becomes "1/2 inch (13 mm)"), and a feet-plus-inches figure converts as one total (13 feet 6 inches becomes "13 feet 6 inches (4.1 m)"). Never put a converted figure inside a quotation or a section citation, and never present a conversion as the code's own number.`;

const FT_M = 0.3048;
const IN_MM = 25.4;

function metres(feet: number): string {
  const m = Math.round(feet * FT_M * 10) / 10;
  return `${m} m`;
}

function millimetres(inches: number): string {
  return `${Math.round(inches * IN_MM)} mm`;
}

/**
 * A prose number, INCLUDING vulgar fractions — bare ("1/2"), mixed
 * ("13 1/2"), and hyphen-mixed ("2-1/2"). Fractions are canonical
 * fire-service sizes (2½″ hose couplings); a converter that read only
 * the denominator would serve a wrong metric twin, which is the
 * fabricated-precision failure this module exists to prevent
 * (independent checker's finding, Oct 21, 2026). All internal groups
 * are non-capturing so the step patterns' group positions never move.
 */
const NUM = String.raw`(?:(?:\d[\d,]*(?:\.\d+)?[ -])?\d+/\d+|\d[\d,]*(?:\.\d+)?)`;

/** The true value of a NUM match: commas out, fractions by value. */
function parseNum(raw: string): number {
  const s = raw.replace(/,/g, "").trim();
  const frac = s.match(/^(?:(\d+(?:\.\d+)?)[ -])?(\d+)\/(\d+)$/);
  if (frac) return (frac[1] ? Number(frac[1]) : 0) + Number(frac[2]) / Number(frac[3]);
  return Number(s);
}

/** One unquoted prose segment: apply the conversions in fence order. */
function convertSegment(seg: string): string {
  let out = seg;
  // NOTE on the \b after every unit group: without it, the (?!\s*\()
  // fence backfires through alternation backtracking — on "6 inches
  // (4.1 m)" the engine fails "inches" at the fence, retries as "inch",
  // and converts a phantom "6 inch", leaving "es" behind. The boundary
  // makes the shorter alternative fail cleanly instead.
  // 1) feet + inches as one total: "13 feet 6 inches" → "… (4.1 m)".
  //    The pair's second unit may be the bare "in" abbreviation — in a
  //    feet-led pair it is unambiguous; a LONE "in" is never converted
  //    (it is a preposition too often to trust).
  out = out.replace(
    new RegExp(
      `(${NUM})\\s*(?:feet|foot|ft)\\b\\s+(${NUM})\\s*(?:inches|inch|in)\\b(?!\\s*\\()`,
      "gi",
    ),
    (m, f: string, i: string) => {
      const totalIn = parseNum(f) * 12 + parseNum(i);
      return `${m} (${metres(totalIn / 12)})`;
    },
  );
  // 2) feet alone (not the head of a feet+inches pair, not square/cubic).
  out = out.replace(
    new RegExp(
      `(?<!square )(?<!cubic )(${NUM})(\\s*[- ]?)(feet|foot|ft)\\b(?!\\s*\\()(?!\\s+${NUM}\\s*(?:inches|inch|in)\\b)`,
      "gi",
    ),
    (m, n: string) => `${m} (${metres(parseNum(n))})`,
  );
  // 3) inches alone (a pair's inches already carry the parenthetical via
  //    step 1, and the (?! \() fence leaves them alone).
  out = out.replace(
    new RegExp(
      `(?<!square )(?<!cubic )(${NUM})(\\s*[- ]?)(inches|inch)\\b(?!\\s*\\()`,
      "gi",
    ),
    (m, n: string) => `${m} (${millimetres(parseNum(n))})`,
  );
  return out;
}

/**
 * Render prose lengths dual-unit. Quoted spans (curly pairs, and
 * straight-double-quote pairs that close on the same line) pass through
 * untouched — inside a quote, the source's own units are the source's.
 */
export function dualUnitize(text: string): string {
  return text
    .split("\n")
    .map((line) => {
      const parts = line.split(/(“[^”]*”|“[^”]*$)/g);
      return parts
        .map((part) => {
          if (part.startsWith("“")) return part;
          // Straight-quote pairs on this line: protect the quoted spans.
          const subs = part.split(/("[^"]*")/g);
          return subs
            .map((s) => (s.startsWith('"') && s.endsWith('"') && s.length > 1 ? s : convertSegment(s)))
            .join("");
        })
        .join("");
    })
    .join("\n");
}
