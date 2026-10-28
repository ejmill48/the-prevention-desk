/**
 * FORK-6 change-marks (Eric's ruling, Oct 21, 2026) — PRESENTATION ONLY.
 *
 * The glyph layer for the FI-I 2021→2024 edition delta. Every entry
 * derives from the audited delta record (Exam 66 2024 Delta Audit,
 * 2026-10-19, §2): of the 50 carried FI-I items, 48 are unaffected
 * (NO mark — absence is the signal), 0 changed fact, and exactly 2 are
 * citation-only / moved:
 *
 *   fi1-022 — panic hardware: 2021 IFC §1010.2.9 → 2024 §1010.2.8
 *             (the rule itself is unchanged).
 *   fi1-030 — dumpster clearance: its home section (§304.3) was
 *             reorganized in 2024; the 5-foot fact is confirmed for
 *             2024, the exact subsection pin is being confirmed.
 *
 * This module carries no bank content and changes no item text — it is
 * a mark lookup keyed by question id, consumed by item presentations
 * (QuizEngine) next to the citation the item already prints.
 */
export interface DeltaMark {
  /** Single-glyph mark, per the Delta Brief legend. */
  glyph: "M";
  /** Short chip text naming the move. */
  chip: string;
}

export const DELTA_ITEM_MARKS: Record<string, DeltaMark> = {
  "fi1-022": {
    glyph: "M",
    chip: "citation moved in 2024 — §1010.2.9 → §1010.2.8",
  },
  "fi1-030": {
    glyph: "M",
    chip: "citation moved in 2024 — §304.3 reorganized",
  },
};

export function deltaMarkFor(questionId: string): DeltaMark | null {
  return DELTA_ITEM_MARKS[questionId] ?? null;
}
