/**
 * Objectives-coverage honesty surface — server only (Increment 21).
 *
 * No objectives are authored here. This module only reports what the
 * bound sources themselves state:
 *
 *  - "stated-in-bound-body": the bound markdown body carries its own
 *    Learning Objectives section; its lines are surfaced verbatim
 *    (list markers stripped, the body's own emphasis/code kept for
 *    rendering, words unchanged).
 *  - "stated-in-reading-component": the bound body states none, but a
 *    bound reading component served alongside it does (DO-M2-L01's
 *    player body + comprehensive reading). Labeled as the reading
 *    component's objectives, never passed off as the bound body's.
 *  - "not-stated": no Learning Objectives section in the bound body
 *    (or its reading components). Nothing is inferred from other
 *    sections — in particular a body's "Player Objective:" game line
 *    is not a learning objective and is never reclassified as one.
 *    Authoring the missing objectives is an SME content act.
 *  - "quarantined-not-surfaced": the bound body is under the ERG
 *    quarantine fence; no objectives are presented from a fenced
 *    body, and no claim is made about what it states.
 *
 * Increment 20 filed 42/152 stated; its extractor only recognized
 * markdown headings ("## 1. Learning Objectives") and missed
 * FO1-M2-L01's plain numbered heading ("1.1 Learning Objectives",
 * four stated objectives). The corrected bound-body census is
 * 43 stated / 109 not stated, plus the one reading-component case
 * above (44 lessons surface stated objectives in some bound source,
 * 108 surface none). No content bytes changed — only the reader.
 *
 * Posture unchanged: DEV_ONLY_UNVERIFIED, SME 0/152,
 * scoredSimulationEligible: false, Talk to Dispatch dark, ERG
 * quarantine fenced, original-pool gate closed, pricing DEFERRED.
 */
import {
  canonicalRegistry,
  quarantineForBody,
  readMarkdownBody,
  readingComponentsFor,
  slotsByTrack,
  type SlotView,
} from "./canonical";

export type ObjectivesStatus =
  | "stated-in-bound-body"
  | "stated-in-reading-component"
  | "not-stated"
  | "quarantined-not-surfaced";

export interface LessonObjectives {
  lessonId: string;
  title: string;
  moduleId: string;
  trackId: string;
  status: ObjectivesStatus;
  /** Objective lines verbatim from the source section, list markers
   *  stripped, inline markdown (bold/code) preserved for rendering. */
  lines: string[];
  /** The same lines as plain text (emphasis/code markers stripped),
   *  for search indexing. Words are the source's own. */
  plainText: string;
  /** Where the lines come from, in words a face can print. */
  sourceLabel: string;
}

/** A Learning Objectives section heading, in either spelling the
 *  bound bodies use: a markdown heading ("## 1. Learning
 *  Objectives", "## Learning Objectives") or a plain numbered
 *  section heading ("1.1 Learning Objectives", FO1-M2-L01). */
const OBJECTIVES_HEADING =
  /^(?:#{1,3}\s+(?:\d+[.)]\s*)?|\d+\.\d+\s+)Learning Objectives\s*$/i;

/** The section runs to the next heading of either spelling. A
 *  numbered list item ("1. Execute …") is not a section heading;
 *  a numbered section ("1.2 Standardized …") is. */
function isSectionBoundary(trimmed: string): boolean {
  return /^#{1,3}\s+/.test(trimmed) || /^\d+\.\d+\s+\S/.test(trimmed);
}

/** The body's own Learning Objectives lines, verbatim, or [] when
 *  the body states no such section. */
export function extractLearningObjectiveLines(markdown: string): string[] {
  const lines = markdown.split(/\r?\n/);
  const start = lines.findIndex((line) => OBJECTIVES_HEADING.test(line.trim()));
  if (start < 0) return [];
  const collected: string[] = [];
  for (const line of lines.slice(start + 1)) {
    const trimmed = line.trim();
    if (isSectionBoundary(trimmed)) break;
    const cleaned = trimmed.replace(/^(?:[-*]|\d+[.)])\s+/, "").trim();
    if (cleaned) collected.push(cleaned);
  }
  return collected;
}

/** Plain-text form of objective lines: emphasis/code markers
 *  stripped, words unchanged (the Increment 20 search form). */
export function objectivesPlainText(lines: string[]): string {
  return lines
    .map((line) =>
      line
        .replace(/\*\*(.+?)\*\*/g, "$1")
        .replace(/`([^`]+)`/g, "$1")
        .trim(),
    )
    .filter(Boolean)
    .join(" ");
}

/** What one canonical slot's bound sources state, honestly grained. */
export function objectivesForSlot(slot: SlotView): LessonObjectives {
  const base = {
    lessonId: slot.lesson.lessonId,
    title: slot.lesson.title,
    moduleId: slot.lesson.moduleId,
    trackId: slot.lesson.trackId,
  };

  if (quarantineForBody(slot.lesson.lessonId)) {
    return {
      ...base,
      status: "quarantined-not-surfaced",
      lines: [],
      plainText: "",
      sourceLabel:
        "bound body quarantined — no objectives are presented from a fenced body",
    };
  }

  if (slot.body?.kind === "lesson-md") {
    const lines = extractLearningObjectiveLines(readMarkdownBody(slot.body));
    if (lines.length > 0) {
      return {
        ...base,
        status: "stated-in-bound-body",
        lines,
        plainText: objectivesPlainText(lines),
        sourceLabel: "the bound lesson body's own Learning Objectives section",
      };
    }
  }

  for (const reading of readingComponentsFor(slot.lesson.lessonId)) {
    const lines = extractLearningObjectiveLines(readMarkdownBody(reading));
    if (lines.length > 0) {
      return {
        ...base,
        status: "stated-in-reading-component",
        lines,
        plainText: objectivesPlainText(lines),
        sourceLabel: `the bound reading component served with this lesson (${reading.title}) — the bound body itself states none`,
      };
    }
  }

  return {
    ...base,
    status: "not-stated",
    lines: [],
    plainText: "",
    sourceLabel: slot.body
      ? "no Learning Objectives section in the bound source"
      : "no bound body in this build",
  };
}

export interface AcademyObjectivesCoverage {
  trackId: string;
  label: string;
  inRuledSequence: boolean;
  total: number;
  statedInBoundBody: number;
  statedInReadingComponent: number;
  /** Lessons surfacing no stated objectives: not-stated plus the
   *  quarantined lesson, which is flagged separately in its row. */
  notStated: number;
  quarantined: number;
  lessons: LessonObjectives[];
}

export interface ObjectivesCoverage {
  access: "DEV_ONLY_UNVERIFIED";
  smeVerifiedCount: number;
  lessonCount: number;
  statedInBoundBody: number;
  statedInReadingComponent: number;
  notStated: number;
  quarantined: number;
  /** Total objective lines surfaced verbatim across all lessons. */
  objectiveLineCount: number;
  academies: AcademyObjectivesCoverage[];
}

/** Per-academy coverage for the SME pass: counts and the full
 *  lesson list, from the same slot readers every face seats from. */
export function objectivesCoverage(): ObjectivesCoverage {
  const academies: AcademyObjectivesCoverage[] = slotsByTrack().map((group) => {
    const lessons = group.slots.map(objectivesForSlot);
    const count = (status: ObjectivesStatus) =>
      lessons.filter((l) => l.status === status).length;
    const quarantined = count("quarantined-not-surfaced");
    return {
      trackId: group.trackId,
      label: group.label,
      inRuledSequence: group.inRuledSequence,
      total: lessons.length,
      statedInBoundBody: count("stated-in-bound-body"),
      statedInReadingComponent: count("stated-in-reading-component"),
      notStated: count("not-stated") + quarantined,
      quarantined,
      lessons,
    };
  });

  const sum = (pick: (a: AcademyObjectivesCoverage) => number) =>
    academies.reduce((total, a) => total + pick(a), 0);

  return {
    access: "DEV_ONLY_UNVERIFIED",
    smeVerifiedCount: canonicalRegistry.smeVerifiedCount,
    lessonCount: sum((a) => a.total),
    statedInBoundBody: sum((a) => a.statedInBoundBody),
    statedInReadingComponent: sum((a) => a.statedInReadingComponent),
    notStated: sum((a) => a.notStated),
    quarantined: sum((a) => a.quarantined),
    objectiveLineCount: academies.reduce(
      (total, a) => total + a.lessons.reduce((n, l) => n + l.lines.length, 0),
      0,
    ),
    academies,
  };
}
