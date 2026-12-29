import type { CertSlug } from "./types";

/**
 * VDOC-4 — verified "last reviewed" dates for question banks.
 *
 * The rule (the deposit's honesty constraint, verbatim in spirit):
 * a bank carries a last-reviewed date ONLY where a real review event
 * stands behind it in the records — never a decorative date, never a
 * backfill. Every entry below names its event and its record; a cert
 * with no entry prints NO date, and that absence is the honest state,
 * not a gap to paper over. When a bank is next reviewed (an Eric
 * accuracy pass, an SME lane, a citation pass), update its entry in
 * the same commit that records the review — the date and its evidence
 * land together or not at all.
 *
 * Scope: question banks only. Study-guide prose, Lab packs, and the
 * glossary carry no per-resource review record today, so they print
 * no date (the Lab packs in particular are BUILT but not yet
 * Eric-passed — printing a review date on them would be false).
 */
export interface BankReview {
  /** YYYY-MM-DD of the review event. */
  date: string;
  /** What the review was, in one plain line (member-facing). */
  event: string;
  /** The goal record the event stands in (internal provenance). */
  record: string;
}

export const BANK_REVIEWS: Partial<Record<CertSlug, BankReview>> = {
  emt: {
    date: "2026-10-17",
    event: "Founder's accuracy pass — the full Wave 2 bank approved as drafted, every TEI key read and passed",
    record: "hidden_files/Eric Wave 2 Accuracy Pass - Decisions - 2026-10-17.md",
  },
  ff1: {
    date: "2026-10-17",
    event: "Founder's accuracy pass — the full Wave 2 bank approved as drafted, flags adjudicated item by item",
    record: "hidden_files/Eric Wave 2 Accuracy Pass - Decisions - 2026-10-17.md",
  },
  fi2: {
    date: "2026-10-18",
    event: "SME citation review — pinpoint citations drafted item by item and integrated under the founder's delegation",
    record: "hidden_files/Recommendations Execution - Results - 2026-10-18.md",
  },
  fi1: {
    date: "2026-10-17",
    event: "SME lane review — Grand Consensus Audit (citations spot-checked, claims census)",
    record: "hidden_files/Grand Consensus Audit - Results - 2026-10-17.md (L7)",
  },
  ff2: {
    date: "2026-10-17",
    event: "SME lane review — Grand Consensus Audit (citations spot-checked, full-bank fidelity verified)",
    record: "hidden_files/Grand Consensus Audit - Results - 2026-10-17.md (L6)",
  },
  cfi: {
    date: "2026-10-17",
    event: "SME lane review — Grand Consensus Audit (NFPA CFI / CFI-I lane)",
    record: "hidden_files/Grand Consensus Audit - Results - 2026-10-17.md (L9)",
  },
};

/** "Oct 17, 2026" for a YYYY-MM-DD string, or null when unparseable. */
export function formatReviewDate(iso: string): string | null {
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
