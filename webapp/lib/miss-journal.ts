import type { CertSlug, GradeMode } from "./types";

/**
 * THE MEMBER MISS JOURNAL — shared vocabulary (client-safe).
 *
 * Hour 111 RULED WHOLE (Eric, Nov 3, 2026): after a practice
 * session the member writes at most THREE short entries in their
 * own words — what they thought, where it went sideways, one
 * thing they'll do differently — and the journal turns those
 * entries, after a gap, into a retry without help. Two shapes:
 * the printable five-field card and the in-product journal at
 * /profile/miss-journal. Build spec of record:
 * files/Miss Journal - Build Spec (P2 GAP a) - 2026-11-03.md.
 *
 * PRIVACY ABSOLUTE is the family's first law (ruling 5): no
 * aggregate reporting even anonymised, no department/employer
 * view, no second audience of any kind — the only reader is the
 * owner's own session (the seam is lib/miss-journal.server.ts).
 * Journal content NEVER enters the tutor corpus (§3.4 of the
 * spec: no entry text into a bank, a glossary, or a member-doc;
 * the corpus fingerprint must stay byte-identical with journal
 * entries standing). Shape 3 (a member-pasted tutor excerpt) is
 * HELD — unbuilt, unruled; no interim version of it exists here.
 *
 * THE PRACTICE-ONLY FENCE RIDES THE SHAPE (ruling 6, first
 * limb): an entry references a missed item by its question id
 * ONLY — the stem is never copied into the journal — or carries
 * a short topic line the member types. There is deliberately no
 * stem-paste field anywhere in this module.
 */

/* The cause list ------------------------------------------------------- */

/** One cause in the ruled list. `pair: true` marks THE mixed-up-
 *  pair cause — exactly one cause carries it; it keys the pair
 *  fields on the entry and the pattern view's second count. */
export interface MissCause {
  id: string;
  label: string;
  pair?: boolean;
}

/** THE CAUSE LIST — RULED (Eric, Nov 4, 2026, at the seat): the
 *  six as-is, in his order (order is picker order in the form and
 *  print order on the card's check-off column). Ids are the
 *  stable slugs assigned at build from the labels (§6 of the
 *  spec); entries reference ids + a label snapshot, so a later
 *  revision of this constant never breaks an old entry's
 *  rendering. Exactly one cause — "mixed-up-pair" — carries
 *  `pair: true`. */
export const MISS_CAUSES = [
  { id: "misread", label: "Misread the question" },
  { id: "mixed-up-pair", label: "Mixed up a pair", pair: true },
  { id: "missing-fact", label: "Missing fact" },
  { id: "wrong-order", label: "Wrong order / skipped step" },
  { id: "rushed", label: "Rushed / time" },
  { id: "guessed", label: "Guessed" },
] as const satisfies readonly MissCause[];

export type MissCauseId = (typeof MISS_CAUSES)[number]["id"];

/** The one cause that carries the pair fields. Derived from the
 *  config's `pair: true` mark — never a second hardcoded id. */
export const MISS_PAIR_CAUSE_ID: MissCauseId = (
  MISS_CAUSES.find((c) => "pair" in c && c.pair === true) as (typeof MISS_CAUSES)[number]
).id;

export function missCause(id: string | null | undefined): MissCause | null {
  return MISS_CAUSES.find((c) => c.id === id) ?? null;
}

export function missCauseLabel(id: string | null | undefined): string {
  return missCause(id)?.label ?? "Unrecorded cause";
}

export function isMissCauseId(value: unknown): value is MissCauseId {
  return typeof value === "string" && MISS_CAUSES.some((c) => c.id === value);
}

/* The shape's constants -------------------------------------------------- */

/** The three-entry session cap — a HARD RULE (ruling 3),
 *  enforced at the create route AND in the database (migration
 *  0065's BEFORE INSERT trigger); the dev store's insert helper
 *  performs the same count check in-process. The cap counts
 *  STANDING entries: deleting an entry frees its slot. */
export const MISS_JOURNAL_SESSION_CAP = 3;

/** The retry gap: an entry becomes due at createdAt + 48h, and a
 *  still-shaky retry re-dues at +48h from that retry. Fixed by
 *  the spec's call — deliberately NOT FSRS-scheduled (the journal
 *  and the FSRS Miss Deck are separate ruled features; coupling
 *  their schedulers makes either one's change the other's
 *  incident). */
export const MISS_JOURNAL_RETRY_GAP_MS = 48 * 3600 * 1000;

/** The pattern view's window: the rolling last 7 days (the
 *  spec's call over a calendar week — a member who practices
 *  Sundays shouldn't see an empty view every Monday). */
export const MISS_JOURNAL_PATTERN_WINDOW_MS = 7 * 24 * 3600 * 1000;

/** Field caps (the spec's chair-review bounds — the three-minute
 *  shape and the printed card's field area; unbounded text with
 *  silent card truncation was rejected: a card that truncates
 *  silently teaches the member their words were cut). */
export const MISS_JOURNAL_CAPS = {
  thought: 240,
  fix: 240,
  topic: 80,
  pair: 40,
  questionId: 200,
  sessionId: 120,
} as const;

/* The entry -------------------------------------------------------------- */

/** What I missed. Attached from the review screen it carries the
 *  question's id ONLY (the stem is never copied into the
 *  journal); unattached (typed in the journal face) it is a topic
 *  line. */
export type MissJournalItemRef =
  | { kind: "question"; questionId: string }
  | { kind: "topic"; text: string };

/** One retry outcome, appended by the member's own mark after a
 *  self-check: held (got it) or still shaky. Append-only. */
export interface MissJournalRetryOutcome {
  at: string; // ISO
  held: boolean;
}

export interface MissJournalRetry {
  /** When the entry next comes due — derived from createdAt +
   *  history by missJournalRetryDueAt at the two write moments
   *  (creation, retry append); reads trust the stored value. */
  dueAt: string; // ISO
  history: MissJournalRetryOutcome[];
}

/** One journal entry — the store's shape in both backends
 *  (migration 0065's table · the dev file store's collection). */
export interface MissJournalEntry {
  id: string;
  /** The member's account id. INTERNAL ONLY — never rendered,
   *  never projected; it exists on the record so the seam can
   *  filter by it. Every read through the seam is already
   *  owner-scoped, and the API never returns another owner's row
   *  for a caller to see this field on. */
  ownerId: string;
  /** The practice session this entry belongs to (§1.3 of the
   *  spec: one completed practice set — NOT a sign-in session,
   *  NOT a calendar day). */
  sessionId: string;
  /** Denormalized from the session's run context at creation. */
  cert: CertSlug;
  mode: GradeMode;
  itemRef: MissJournalItemRef;
  /** What I thought — my answer and why, in my own words. */
  thought: string;
  causeId: MissCauseId;
  /** The cause's label AS IT READ when the entry was written —
   *  stored beside the id so a later list revision never breaks
   *  an old entry's rendering or the pattern view's labels. */
  causeLabel: string;
  /** The mixed-up pair — required when causeId is the pair
   *  cause, otherwise null. */
  pairA: string | null;
  pairB: string | null;
  /** One thing I'll do differently. */
  fix: string;
  createdAt: string; // ISO
  retry: MissJournalRetry;
}

/* The retry derivation ----------------------------------------------------- */

/** The single derivation rule for an entry's next due moment:
 *  a held outcome takes the entry out of the rotation (its last
 *  dueAt stands, and retryStateOf reads the held mark, not the
 *  clock); a still-shaky outcome re-dues at +48h from that
 *  retry; no outcomes yet → createdAt + 48h. */
export function missJournalRetryDueAt(
  createdAt: string,
  history: MissJournalRetryOutcome[],
): string {
  const created = new Date(createdAt).getTime();
  if (history.length === 0) {
    return new Date(created + MISS_JOURNAL_RETRY_GAP_MS).toISOString();
  }
  const last = history[history.length - 1];
  if (last.held) {
    // Out of rotation: the due moment that brought the member to
    // the successful retry stands as the record.
    const prev =
      history.length > 1
        ? new Date(history[history.length - 2].at).getTime() + MISS_JOURNAL_RETRY_GAP_MS
        : created + MISS_JOURNAL_RETRY_GAP_MS;
    return new Date(prev).toISOString();
  }
  return new Date(new Date(last.at).getTime() + MISS_JOURNAL_RETRY_GAP_MS).toISOString();
}

export type MissJournalRetryState = "waiting" | "due" | "held";

/** An entry's retry state, derived from its history — never
 *  stored as a flag: never attempted (waiting/due by the clock)
 *  · due · last-held (out of rotation). A still-shaky last
 *  outcome reads waiting/due by its re-due clock. */
export function missJournalRetryState(
  entry: MissJournalEntry,
  now: Date = new Date(),
): MissJournalRetryState {
  const last = entry.retry.history[entry.retry.history.length - 1];
  if (last?.held) return "held";
  return now.getTime() >= new Date(entry.retry.dueAt).getTime() ? "due" : "waiting";
}

/* Sessions ----------------------------------------------------------------- */

/** A session's standing shape, grouped from the owner's entries
 *  (a session exists in the journal from its first entry — a
 *  session with zero entries leaves no trace, by the spec's
 *  call). Sessions carry no row of their own. */
export interface MissJournalSession {
  sessionId: string;
  cert: CertSlug;
  mode: GradeMode;
  /** The first entry's creation — the session's date. */
  startedAt: string;
  entries: MissJournalEntry[];
  /** Standing entries against the cap. */
  standing: number;
  /** Cap room left (0 at the cap). */
  room: number;
}

export function groupMissJournalSessions(
  entries: MissJournalEntry[],
): MissJournalSession[] {
  const bySession = new Map<string, MissJournalEntry[]>();
  for (const e of entries) {
    const list = bySession.get(e.sessionId) ?? [];
    list.push(e);
    bySession.set(e.sessionId, list);
  }
  const sessions: MissJournalSession[] = [];
  for (const [sessionId, list] of bySession) {
    const sorted = [...list].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    sessions.push({
      sessionId,
      cert: sorted[0].cert,
      mode: sorted[0].mode,
      startedAt: sorted[0].createdAt,
      entries: sorted,
      standing: sorted.length,
      room: Math.max(0, MISS_JOURNAL_SESSION_CAP - sorted.length),
    });
  }
  // Newest session first (by its latest entry).
  return sessions.sort((a, b) =>
    (b.entries[b.entries.length - 1]?.createdAt ?? "").localeCompare(
      a.entries[a.entries.length - 1]?.createdAt ?? "",
    ),
  );
}

/* The weekly pattern view ---------------------------------------------------- */

export interface MissJournalPatternCause {
  causeId: string;
  /** The snapshot label the member's entries carry. */
  label: string;
  count: number;
}

export interface MissJournalPatternPair {
  /** The pair as the member wrote it (their own words). */
  a: string;
  b: string;
  count: number;
}

/** The member's own counts over the rolling window — computed on
 *  read from the member's own rows and NEVER stored (no
 *  aggregate record of the journal exists anywhere, §3.2 of the
 *  spec). Counts only: no percentages, no trends-as-scores, no
 *  comparisons, no predictions. `empty` below 2 entries in the
 *  window — never a pattern built on one entry. Ties are named
 *  whole: every cause/pair standing at the maximum count is
 *  returned, for the face to name plainly. */
export type MissJournalPattern =
  | { kind: "empty"; windowEntries: number }
  | {
      kind: "ready";
      windowEntries: number;
      /** Every cause tied at the maximum count, count desc then
       *  label order. */
      topCauses: MissJournalPatternCause[];
      /** Every pair tied at the maximum count — null when no
       *  window entry carries a pair. */
      topPairs: MissJournalPatternPair[] | null;
    };

export function missJournalPattern(
  entries: MissJournalEntry[],
  now: Date = new Date(),
): MissJournalPattern {
  const windowStart = now.getTime() - MISS_JOURNAL_PATTERN_WINDOW_MS;
  const inWindow = entries.filter(
    (e) => new Date(e.createdAt).getTime() >= windowStart,
  );
  if (inWindow.length < 2) return { kind: "empty", windowEntries: inWindow.length };

  const causeCounts = new Map<
    string,
    MissJournalPatternCause & { latestAt: string }
  >();
  for (const e of inWindow) {
    const cur = causeCounts.get(e.causeId);
    if (cur) {
      cur.count += 1;
      // The label a count is named by is the snapshot on the
      // member's most recent entry with that cause.
      if (e.createdAt >= cur.latestAt) {
        cur.label = e.causeLabel;
        cur.latestAt = e.createdAt;
      }
    } else {
      causeCounts.set(e.causeId, {
        causeId: e.causeId,
        label: e.causeLabel,
        count: 1,
        latestAt: e.createdAt,
      });
    }
  }
  const maxCause = Math.max(...[...causeCounts.values()].map((c) => c.count));
  const topCauses: MissJournalPatternCause[] = [...causeCounts.values()]
    .filter((c) => c.count === maxCause)
    .sort((a, b) => a.label.localeCompare(b.label))
    .map(({ causeId, label, count }) => ({ causeId, label, count }));

  /* Pair grouping: the member's own words, grouped on the
   *  trimmed, case-folded pair AS WRITTEN (order as written —
   *  the two slots are "the two things I confused," and the
   *  face displays the most recent written form). */
  const pairCounts = new Map<
    string,
    MissJournalPatternPair & { latestAt: string }
  >();
  for (const e of inWindow) {
    if (e.pairA === null || e.pairB === null) continue;
    const key = `${e.pairA.trim().toLowerCase()} ${e.pairB.trim().toLowerCase()}`;
    const cur = pairCounts.get(key);
    if (cur) {
      cur.count += 1;
      if (e.createdAt >= cur.latestAt) {
        cur.a = e.pairA;
        cur.b = e.pairB;
        cur.latestAt = e.createdAt;
      }
    } else {
      pairCounts.set(key, { a: e.pairA, b: e.pairB, count: 1, latestAt: e.createdAt });
    }
  }
  let topPairs: MissJournalPatternPair[] | null = null;
  if (pairCounts.size > 0) {
    const maxPair = Math.max(...[...pairCounts.values()].map((p) => p.count));
    topPairs = [...pairCounts.values()]
      .filter((p) => p.count === maxPair)
      .sort((a, b) => `${a.a} ${a.b}`.localeCompare(`${b.a} ${b.b}`))
      .map(({ a, b, count }) => ({ a, b, count }));
  }

  return { kind: "ready", windowEntries: inWindow.length, topCauses, topPairs };
}

/* Intake parsing -------------------------------------------------------------- */

export interface ParsedMissJournalEntry {
  sessionId: string;
  cert: CertSlug;
  mode: GradeMode;
  itemRef: MissJournalItemRef;
  thought: string;
  causeId: MissCauseId;
  pairA: string | null;
  pairB: string | null;
  fix: string;
}

const CERT_SLUGS: readonly string[] = ["fi1", "fi2", "cfi", "ff1", "ff2", "emt"];
const GRADE_MODES: readonly string[] = [
  "sample",
  "system",
  "sim",
  "simtaste",
  "cite",
  "inspection",
];

function capTrim(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** The single create validator (the corrections parser's
 *  discipline: the record is built from an allowlist only, so
 *  nothing beyond these fields can be stored no matter what a
 *  caller sends — an owner id in the body is ignored by
 *  construction; the seam derives the owner from the session).
 *  Returns null when the filing cannot stand: a required field
 *  empty, an unknown cert/mode/cause, or the pair cause without
 *  its pair. Overlong text is capped at the field caps, never
 *  stored whole beyond them. */
export function parseMissJournalEntry(body: unknown): ParsedMissJournalEntry | null {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;

  const sessionId = capTrim(b.sessionId, MISS_JOURNAL_CAPS.sessionId);
  if (sessionId === "") return null;
  const cert =
    typeof b.cert === "string" && CERT_SLUGS.includes(b.cert)
      ? (b.cert as CertSlug)
      : null;
  const mode =
    typeof b.mode === "string" && GRADE_MODES.includes(b.mode)
      ? (b.mode as GradeMode)
      : null;
  if (!cert || !mode) return null;

  const thought = capTrim(b.thought, MISS_JOURNAL_CAPS.thought);
  const fix = capTrim(b.fix, MISS_JOURNAL_CAPS.fix);
  if (thought === "" || fix === "") return null;

  if (!isMissCauseId(b.causeId)) return null;
  const causeId = b.causeId;

  const rawRef =
    typeof b.itemRef === "object" && b.itemRef !== null
      ? (b.itemRef as Record<string, unknown>)
      : null;
  if (!rawRef) return null;
  let itemRef: MissJournalItemRef;
  if (rawRef.kind === "question") {
    const questionId = capTrim(rawRef.questionId, MISS_JOURNAL_CAPS.questionId);
    if (questionId === "") return null;
    itemRef = { kind: "question", questionId };
  } else if (rawRef.kind === "topic") {
    const text = capTrim(rawRef.text, MISS_JOURNAL_CAPS.topic);
    if (text === "") return null;
    itemRef = { kind: "topic", text };
  } else {
    return null;
  }

  /* The pair fields exist for the pair cause alone: required
   *  there, forced null everywhere else (a pair riding another
   *  cause is not stored — the shape is the fence). */
  let pairA: string | null = null;
  let pairB: string | null = null;
  if (causeId === MISS_PAIR_CAUSE_ID) {
    pairA = capTrim(b.pairA, MISS_JOURNAL_CAPS.pair) || null;
    pairB = capTrim(b.pairB, MISS_JOURNAL_CAPS.pair) || null;
    if (pairA === null || pairB === null) return null;
  }

  return { sessionId, cert, mode, itemRef, thought, causeId, pairA, pairB, fix };
}

/* Shared words (draft copy — the seat's copy pass owns final wording) -------- */

/** The cap's honest line (§1.3 of the spec: at the cap the member
 *  SEES the cap — the set is full and why, never a silently
 *  disabled control). */
export const MISS_JOURNAL_CAP_LINE =
  "Three entries for this session — that's the set. A new practice set opens a new page.";

/** The standing practice-only warning, short form (the journal
 *  face's head, every visit — ruling 6, second limb). */
export const MISS_JOURNAL_WARNING_SHORT =
  "Practice material only: this journal is for your practice work. Real exam content never goes in it.";

/** The privacy promise, in member words — a rule about the
 *  Desk, never a warning about the member. It stands as the
 *  second sentence of the journal face's head, paired with the
 *  warning above: fence + promise together, one two-sentence
 *  head (the Panel's cold read, Nov 4, 2026). */
export const MISS_JOURNAL_PRIVACY_PROMISE =
  "Your journal is yours alone: the Desk never reports it, never aggregates it, and never shows it to a department, an employer, or anyone else — ever.";

/** The warning's fuller form, at the head of the member's
 *  first-ever entry form. */
export const MISS_JOURNAL_WARNING_FULL =
  "Before your first entry: this journal is for practice material only. Write what you thought and where it went sideways in your own words — never copy in real exam questions or answers. Entries are private to your account: no one else at the Desk can read them, and they are never shared, reported, or shown to a department or employer.";

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** "Nov 4, 2026" — the estate's date-label form (the corrections
 *  family's correctionsDateLabel is its twin; each family's
 *  vocabulary carries its own). */
export function missJournalDateLabel(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

/** A client-minted practice-session id (the spec's local-run
 *  form: minted at set completion; the first entry write carries
 *  the run context with it). */
export function mintMissJournalSessionId(): string {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
  return `ses_${rand}`;
}
