/**
 * Learner search/discovery — client-safe search logic (Increment 20).
 *
 * This module carries NO bound content and imports no data: the index
 * itself is built server-side from the existing bound readers
 * (lib/learner-search-index.ts) and fetched by the search face, so
 * searching runs entirely on the learner's device over seated stems
 * only. Nothing here can widen what is searchable — the builder
 * decides membership (seated, recovered-layer, quarantine-filtered
 * items and canonical lessons); this module only ranks and filters
 * what it is handed.
 */

export type LearnerSearchKind =
  | "lesson"
  | "question"
  | "check"
  | "flashcard"
  | "scenario"
  | "exercise";

export interface LearnerSearchEntry {
  /** registryId for companions; lessonId for lessons. */
  id: string;
  kind: LearnerSearchKind;
  trackId: string;
  trackLabel: string;
  /** The lesson face the result opens (the face the item is seated
   *  on for rotating windows; the exercise's own lesson; the first
   *  academy face for the full-deck flashcards). */
  lessonId: string;
  lessonTitle: string;
  title: string;
  /** Searchable stem/objectives text. Never an answer, key,
   *  rationale, or flashcard back. */
  text: string;
  href: string;
  /** "lesson" = bound to that lesson; "academy" = academy-level
   *  binding, seated across the academy's faces (Increment 14). */
  attribution: "lesson" | "academy";
}

export interface LearnerSearchIndex {
  /** Posture carried in the payload itself, so no consumer can
   *  present results without it. */
  access: "DEV_ONLY_UNVERIFIED";
  smeVerifiedCount: number;
  lessonCount: number;
  /** Lessons whose bound sources state a Learning Objectives
   *  section — in the bound body itself, or (one lesson) in a bound
   *  reading component; Increment 21 grain in
   *  lib/objectives-coverage.ts. Objectives are searchable only
   *  where a bound source states them; titles for every lesson. */
  objectivesCovered: number;
  /** The objectivesCovered split, counted from the same reader
   *  (Increment 36, journey-audit F6): stated in the bound body
   *  itself vs stated only in a bound reading component. Faces
   *  render these, never a hardcoded echo. */
  objectivesInBoundBody: number;
  objectivesInReadingComponent: number;
  counts: Record<LearnerSearchKind, number>;
  entries: LearnerSearchEntry[];
}

export interface LearnerSearchResult {
  entry: LearnerSearchEntry;
  score: number;
}

export const LEARNER_SEARCH_KIND_LABELS: Record<LearnerSearchKind, string> = {
  lesson: "Lesson",
  question: "Practice question",
  check: "Knowledge check",
  flashcard: "Flashcard",
  scenario: "Scenario",
  exercise: "Exercise",
};

const KIND_ORDER: Record<LearnerSearchKind, number> = {
  lesson: 0,
  question: 1,
  check: 2,
  flashcard: 3,
  scenario: 4,
  exercise: 5,
};

/** Case/diacritic/punctuation-insensitive normalization, applied to
 *  the query and to every indexed field identically. */
export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

export function searchTokens(query: string): string[] {
  const normalized = normalizeSearchText(query);
  return normalized ? normalized.split(" ") : [];
}

/**
 * AND search over title + stem/objectives + lesson title + id.
 * Every query token must appear somewhere in the entry; ranking is
 * title-phrase > title-token > stem-phrase > stem-token, lessons
 * first on ties, then academy/lesson/title for a stable order.
 * An empty query matches nothing — the face shows its prompt state
 * rather than dumping the whole index.
 */
export function searchLearnerIndex(
  entries: readonly LearnerSearchEntry[],
  query: string,
  options: { trackId?: string; kind?: LearnerSearchKind | "all"; limit?: number } = {},
): { total: number; results: LearnerSearchResult[] } {
  const tokens = searchTokens(query);
  if (tokens.length === 0) return { total: 0, results: [] };
  const phrase = tokens.join(" ");
  const limit = Math.max(1, options.limit ?? 50);
  const scored: LearnerSearchResult[] = [];
  for (const entry of entries) {
    if (options.trackId && options.trackId !== "all" && entry.trackId !== options.trackId) {
      continue;
    }
    if (options.kind && options.kind !== "all" && entry.kind !== options.kind) {
      continue;
    }
    const title = normalizeSearchText(entry.title);
    const text = normalizeSearchText(entry.text);
    const lesson = normalizeSearchText(`${entry.lessonId} ${entry.lessonTitle}`);
    const haystack = `${title} ${text} ${lesson} ${normalizeSearchText(entry.id)}`;
    if (!tokens.every((token) => haystack.includes(token))) continue;
    let score = 0;
    if (title.includes(phrase)) score += 100;
    if (text.includes(phrase)) score += 40;
    for (const token of tokens) {
      if (title.includes(token)) score += 10;
      if (text.includes(token)) score += 3;
      if (lesson.includes(token)) score += 2;
    }
    scored.push({ entry, score });
  }
  scored.sort(
    (a, b) =>
      b.score - a.score ||
      KIND_ORDER[a.entry.kind] - KIND_ORDER[b.entry.kind] ||
      a.entry.trackLabel.localeCompare(b.entry.trackLabel) ||
      a.entry.lessonId.localeCompare(b.entry.lessonId) ||
      a.entry.title.localeCompare(b.entry.title) ||
      a.entry.id.localeCompare(b.entry.id),
  );
  return { total: scored.length, results: scored.slice(0, limit) };
}

/**
 * Runtime shape validation for the fetched index (Inc356,
 * Inc20-QA01 cure). The loader previously cast res.json()
 * unchecked: a 2xx response with valid JSON but invalid shape
 * (no/null/non-array entries, substituted error payload) entered
 * the ready state and TypeError'd with no Retry. This validator
 * is fail-closed — anything that is not exactly the builder's
 * schema is rejected to the loader's error/retry surface before
 * ready. Search core above is untouched.
 */
const SEARCH_KINDS: readonly LearnerSearchKind[] = [
  "lesson",
  "question",
  "check",
  "flashcard",
  "scenario",
  "exercise",
];

const INDEX_KEYS = [
  "access",
  "smeVerifiedCount",
  "lessonCount",
  "objectivesCovered",
  "objectivesInBoundBody",
  "objectivesInReadingComponent",
  "counts",
  "entries",
] as const;

const ENTRY_KEYS = [
  "id",
  "kind",
  "trackId",
  "trackLabel",
  "lessonId",
  "lessonTitle",
  "title",
  "text",
  "href",
  "attribution",
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function hasExactKeys(
  record: Record<string, unknown>,
  keys: readonly string[],
): boolean {
  const own = Object.keys(record);
  return (
    own.length === keys.length &&
    keys.every((key) => Object.prototype.hasOwnProperty.call(record, key))
  );
}

function isLearnerSearchEntry(
  value: unknown,
): value is LearnerSearchEntry {
  if (!isRecord(value) || !hasExactKeys(value, ENTRY_KEYS)) return false;
  return (
    typeof value.id === "string" && value.id.length > 0 &&
    typeof value.kind === "string" &&
    (SEARCH_KINDS as readonly string[]).includes(value.kind) &&
    typeof value.trackId === "string" && value.trackId.length > 0 &&
    typeof value.trackLabel === "string" &&
    typeof value.lessonId === "string" && value.lessonId.length > 0 &&
    typeof value.lessonTitle === "string" &&
    typeof value.title === "string" &&
    typeof value.text === "string" &&
    typeof value.href === "string" &&
    /* Inc356 six-residual successor: canonical exact route only —
     * href is derived from the entry's own lesson identity, one
     * segment deep. A mismatched lesson route, an unregistered
     * academy subroute, and a nested/unknown child route all fail
     * this equality; lessonId itself must be a single segment. */
    !/[\\/%\s?#]/.test(value.lessonId) &&
    value.lessonId !== "." && value.lessonId !== ".." &&
    (value.kind !== "lesson" || value.id === value.lessonId) &&
    value.href === `/academies/${value.lessonId}` &&
    value.href.startsWith("/academies/") &&
    !value.href.includes("://") &&
    /* Inc373 (Inc356 second-round): dot-path bypass closed — no
     * dot segments, backslash, encoded or doubled separators, or
     * query/fragment smuggling past the /academies/ fence. */
    !/(^|\/)\.\.?($|\/)/.test(value.href) &&
    !/[\\%\s?#]/.test(value.href) &&
    !value.href.includes("//") &&
    (value.attribution === "lesson" || value.attribution === "academy")
  );
}

export function isLearnerSearchIndex(
  value: unknown,
): value is LearnerSearchIndex {
  if (!isRecord(value) || !hasExactKeys(value, INDEX_KEYS)) return false;
  if (value.access !== "DEV_ONLY_UNVERIFIED") return false;
  if (
    !isCount(value.smeVerifiedCount) ||
    !isCount(value.lessonCount) ||
    !isCount(value.objectivesCovered) ||
    !isCount(value.objectivesInBoundBody) ||
    !isCount(value.objectivesInReadingComponent)
  )
    return false;
  if (
    value.objectivesCovered !==
    value.objectivesInBoundBody + value.objectivesInReadingComponent
  )
    return false;
  /* Inc356 six-residual successor: census upper bounds — SME and
   * objective totals can never exceed the lesson census, even
   * when the objective split is internally consistent. */
  if (
    value.smeVerifiedCount > value.lessonCount ||
    value.objectivesCovered > value.lessonCount
  )
    return false;
  const counts = value.counts;
  if (!isRecord(counts) || !hasExactKeys(counts, SEARCH_KINDS))
    return false;
  if (!SEARCH_KINDS.every((kind) => isCount(counts[kind])))
    return false;
  if (!Array.isArray(value.entries)) return false;
  if (!value.entries.every(isLearnerSearchEntry)) return false;
  if (new Set(value.entries.map((e) => e.id)).size !== value.entries.length)
    return false;
  /* Builder invariants: counts are the per-kind census of
   * entries, and lessonCount is the lesson census. */
  /* Inc356 six-residual successor: every entry must seat on a
   * lesson registered in this same payload, in that lesson's own
   * academy — an unregistered subroute target never validates. */
  const lessonTrack = new Map<string, string>();
  for (const entry of value.entries)
    if (entry.kind === "lesson") lessonTrack.set(entry.lessonId, entry.trackId);
  if (
    !value.entries.every(
      (entry) => lessonTrack.get(entry.lessonId) === entry.trackId,
    )
  )
    return false;
  const census: Record<string, number> = {};
  for (const entry of value.entries)
    census[entry.kind] = (census[entry.kind] ?? 0) + 1;
  return (
    SEARCH_KINDS.every(
      (kind) => counts[kind] === (census[kind] ?? 0),
    ) && value.lessonCount === counts.lesson
  );
}
