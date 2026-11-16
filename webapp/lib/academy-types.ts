/**
 * lib/academy-types.ts — THE ACADEMY MODULE TYPE (Academy
 * Seating Machinery build, Nov 12, 2026 — the design of
 * record: files/Academy Seating Machinery - DESIGN-AHEAD
 * RECORD (App) - 2026-11-12.md, 0b1be534, §4.1).
 *
 * An Academy is a CHAIN of modules behind a desk's Learn
 * step: a lesson keyed to the desk's bank, a knowledge check
 * drawn from that bank by ID ROSTER ONLY, and an exit that
 * records completion against the Academy's own completion
 * record (migration 0072, public.academy_progress — Eric's
 * form (a) ruling, Nov 12, 2026). The species fitted here is
 * the HazMat Technician eleven (lib/academy-haztech.ts); the
 * type and the registry (lib/academies.ts) are desk-generic
 * so a sibling academy seats against its own census later —
 * its extra limbs are its own builds, never silently
 * absorbed by this type.
 *
 * The one extension past the design's §4.1 sketch, named:
 * `checkNote` carries a check-less module's own authored §2
 * statement (T-9/T-11 print that they examine nothing and
 * complete on the lesson) so the face prints the module's
 * words, not the machinery's paraphrase (design §4.2, room
 * 4). No other field is added.
 */

/** The score bands of record (the Training Library Content
 *  Design Specification v1.0's bands, at pct grain — the
 *  a2-16/pretest form): below 70 Needs review · 70–79
 *  Developing · 80–89 Proficient · 90–100 Mastered. The band
 *  is the check outcome the completion record carries
 *  (design §4.3); under D1 it READS the score — it never
 *  gates the record. */
export type AcademyBand = "Needs review" | "Developing" | "Proficient" | "Mastered";

export function academyBandFor(pct: number): AcademyBand {
  if (pct >= 90) return "Mastered";
  if (pct >= 80) return "Proficient";
  if (pct >= 70) return "Developing";
  return "Needs review";
}

export interface AcademyModule {
  /** "haztech-t1" — academy prefix + the AUTHORED number.
   *  Numbering is identity: T-7 does not exist and no module
   *  is ever renumbered to fill it. */
  id: string;
  academy: string; // "hazmat-technician"
  deskHref: string; // "/cert/hazmat-technician"
  number: number; // authored number (1..6, 8..12)
  title: string; // as authored
  trackLine: string; // the desk's academy line, as authored
  sourcePin: string; // the authored filing's sha256 prefix
  sourceBytes: number;
  /** The fence lines the filing marks "carried on the face",
   *  verbatim, in authored order. */
  fences: string[];
  /** §1's teaching points in authored order — markdown-lite
   *  prose through the shared inline renderer; `loci` are the
   *  bank ids the point keys to, as printed. */
  points: { text: string; loci: string[] }[];
  /** T-11's species part, absent elsewhere: decision chains
   *  cited at decision grain. Citation-form only — a chain
   *  seats no performed content. */
  chains?: {
    title: string;
    beats: { text: string; loci: string[] }[];
  }[];
  /** §2's knowledge check: bank item ids in authored order,
   *  drawn from the desk's bank at its serving pin. IDs only —
   *  question content never lives here (the exam-sets rule).
   *  Empty = the module completes on its lesson alone. */
  check: string[];
  /** A check-less module's own authored §2 statement of that
   *  fact (T-9 · T-11), printed in the check room in place of
   *  a runner. Absent wherever a check stands. */
  checkNote?: string;
  /** §2's exit, as authored: the next module's number, or
   *  null where the Academy's record closes (T-12). */
  next: number | null;
}

/** One row of the completion record (migration 0072's
 *  public.academy_progress, read through
 *  lib/academy-progress.server.ts): the completion bound to
 *  the module's ID, the bank pin the check graded against,
 *  and the learner (Division's binding requirement, carried
 *  into Eric's form (a) ruling). `score` is the check's
 *  percentage correct; score/band/bankPin are null exactly
 *  on lesson-only rows, where no check graded (D3). */
export interface AcademyProgressRow {
  userId: string;
  academy: string;
  moduleId: string;
  completedAt: string;
  score: number | null;
  band: string | null;
  lessonOnly: boolean;
  bankPin: string | null;
}

/** A module's state for one member, read off the completion
 *  record: complete (a row stands) · open (every lower-
 *  numbered module is complete; T-1 is open on membership
 *  alone) · locked (a predecessor stands incomplete). The
 *  chain as authored (design §4.3). */
export type AcademyModuleState = "complete" | "open" | "locked";

export function academyModuleState(
  ordered: AcademyModule[],
  mod: AcademyModule,
  completedIds: ReadonlySet<string>,
): AcademyModuleState {
  if (completedIds.has(mod.id)) return "complete";
  const idx = ordered.findIndex((m) => m.id === mod.id);
  const predecessors = idx < 0 ? [] : ordered.slice(0, idx);
  return predecessors.every((m) => completedIds.has(m.id)) ? "open" : "locked";
}
