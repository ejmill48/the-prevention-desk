import registerJson from "@/data/canonical/canonical-curriculum-register.json";

/**
 * The Career Passport's dimension record — the v2 frame's ledger
 * columns (Visual Production Division v2, frame v2-03), joined by
 * lessonId.
 *
 * Source: the canonical curriculum register (Instructional
 * Knowledge System, Dec 19, 2026) — 152 rows built from the S17
 * register — copied BYTE-EXACT into this tree at
 * data/canonical/canonical-curriculum-register.json (sha256
 * d3b10ff493b25e20be240aa62c62f57a09dac62ed38b8f59d46768eea6d9a352;
 * the canonical route check pins it). Each row's dimensions are
 * the register's own field, named on its face:
 * dimensions_gemini_s17_self_reported — Gemini's S17 SELF-REPORT,
 * shown as-is (● claimed in the self-report · ○ not carried).
 * Nothing here verifies a dimension: source verification stands
 * 0/152 in every Gemini snapshot S14–S17 (the register's own
 * verification_status line), and this join does not change that.
 *
 * Deliberately NOT joined: the register's per-lesson completion
 * percentage. The Passport carries standing in words, never a
 * score (frame rule P-11) — a self-reported percentage is exactly
 * the blended figure the Passport refuses, so the field is never
 * read by this module and never rendered on the Passport.
 *
 * Server-side only, by placement: the Passport page is a server
 * component; this module keeps the register out of every client
 * bundle (lib/canonical.ts stays the client-safe join).
 *
 * Website Construction Increment 08 (Dec 19, 2026): the join is
 * BUILT — Increment 03's Passport rendered the candidate
 * register's fields only, because the dimension register had not
 * been identified in custody; the audit for this increment found
 * it in the IKS reusable set and joined it here.
 */
export interface LessonDimensions {
  written_content: number;
  graphics: number;
  video: number;
  interaction: number;
  assessment: number;
  gameplay: number;
  integration: number;
  qa: number;
  source_verification: number;
}

/** The frame's column order (v2-03): Written · Graphics · Video ·
 *  Interact · Assess · Gameplay · Integ. · QA · Source verif. */
export const DIMENSION_COLUMNS: readonly {
  key: keyof LessonDimensions;
  label: string;
}[] = [
  { key: "written_content", label: "Written" },
  { key: "graphics", label: "Graphics" },
  { key: "video", label: "Video" },
  { key: "interaction", label: "Interact" },
  { key: "assessment", label: "Assess" },
  { key: "gameplay", label: "Gameplay" },
  { key: "integration", label: "Integ." },
  { key: "qa", label: "QA" },
  { key: "source_verification", label: "Source verif." },
];

interface DimensionRegisterRow {
  lesson_code: string;
  dimensions_gemini_s17_self_reported: LessonDimensions;
}

const byLessonId = new Map<string, LessonDimensions>();
for (const row of (registerJson as unknown as { lessons: DimensionRegisterRow[] })
  .lessons) {
  byLessonId.set(row.lesson_code, row.dimensions_gemini_s17_self_reported);
}

/** The S17 self-reported dimensions for one lesson, or null when
 *  the register carries no row for it (the Passport then shows no
 *  dimension line — a register silence is never filled in). */
export function dimensionsFor(lessonId: string): LessonDimensions | null {
  return byLessonId.get(lessonId) ?? null;
}

/** How many of the build's canonical lessons the dimension
 *  register covers — the join's own census, for the Passport's
 *  face and the route check. */
export function dimensionCoverage(lessonIds: readonly string[]): number {
  return lessonIds.filter((id) => byLessonId.has(id)).length;
}
