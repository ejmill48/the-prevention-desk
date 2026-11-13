/**
 * CONTENT-ERROR REPORTS — shared vocabulary (client-safe).
 *
 * The corrections family's intake: the public "Report a Content
 * Error" face (/corrections/report) + the Hour 87 member flag on
 * the post-set review screen, filing into ONE verification queue,
 * closing into the public Corrections Register (the /corrections
 * family's second named section, beside the Public Challenge Log).
 *
 * Adoption of record: Eric, Nov 3, 2026 — the intake adopted WITH
 * the misuse fail-safe as a condition; Hour 87 D1–D8 ruled whole
 * the same day; both seat build decisions discharged (reporter
 * identity MEMBER-KEYED inside triage only · the throttle
 * threshold SET — see CORRECTIONS_THROTTLE below). Queue entry of
 * record: files/Next Composition - Queue Entry (Report a Content
 * Error Intake - Adopted with Fail-Safe) - 2026-11-03.md.
 *
 * THE FAIL-SAFE, AS TYPES:
 *  - a report opens a CHECK (a queue record), never a change;
 *  - pinpoint or no queue — a filing without the item + a source
 *    closes on receipt as `no-pinpoint`;
 *  - duplicates of an already-open item FOLD into its check;
 *  - the queue signal is DISTINCT MEMBERS (D5) — counts never
 *    change a key; a key changes only on the reviewer decision;
 *  - every verdict carries ONE close-the-loop note (D6);
 *  - no score is ever changed by this loop (D7);
 *  - a fixed item carries a visible dated "corrected" note (D8).
 *
 * IDENTITY DISCIPLINE: a report row carries a reporter KEY
 * ("member:<account id>" | "email:<normalized address>") and the
 * note's address. Both live inside triage only — the public
 * Register projection (projectCorrectionsRegister below) is built
 * from an allowlist that has no reporter field at all, so no
 * identity can reach the public face, a department, or an
 * employer. Account deletion anonymizes the key (see
 * lib/corrections.server.ts).
 */

export const CORRECTION_CATEGORIES = [
  { id: "wording", label: "Wording unclear" },
  { id: "key-explanation", label: "Key or explanation looks wrong" },
  { id: "outdated", label: "Outdated" },
  { id: "typo-display", label: "Typo, formatting, or broken display" },
  { id: "accessibility", label: "Accessibility barrier" },
  { id: "integrity", label: "Integrity concern" },
] as const;

export type CorrectionCategoryId = (typeof CORRECTION_CATEGORIES)[number]["id"];

export function correctionCategoryLabel(id: string | null | undefined): string {
  return CORRECTION_CATEGORIES.find((c) => c.id === id)?.label ?? "Uncategorized";
}

export type CorrectionChannel = "public" | "member-flag";

export type CorrectionDisposition =
  | "verified-error"
  | "verified-correct"
  | "duplicate"
  | "no-pinpoint";

export type CorrectionCloseReason =
  | "verdict"
  | "no-pinpoint-on-receipt"
  | "throttled-on-receipt"
  | "folded";

export type CorrectionNoteState = "none" | "sent-capture" | "not-sent-no-sender";

/** One report row — the store's shape in both backends (migration
 *  0063's table · the dev file store's collection). A row is
 *  either a queue HEAD (foldedIntoId null — the check itself) or
 *  a folded FILING under a head. Reporter fields are triage-only. */
export interface CorrectionReportRecord {
  id: string;
  createdAt: string; // ISO
  /** "member:<account id>" | "email:<normalized>" | "member:deleted" */
  reporterKey: string;
  /** The close-the-loop note's address. Triage-only; null after
   *  account-deletion anonymization. */
  reporterEmail: string | null;
  channel: CorrectionChannel;
  /** The pinpointed item: a question id (member flag, pre-pinned
   *  from context) or the reporter's own reference (public form).
   *  Empty string when a raw filing named nothing. */
  itemRef: string;
  /** The source the reporter believes contradicts the item.
   *  Required on the public form; optional on the member flag
   *  (whose pinpoint is the item itself, from context). */
  sourceRef: string | null;
  category: CorrectionCategoryId | null;
  /** D4's blocker signal (seat ruling, Nov 3, 2026, 19:03 PST;
   *  migration 0064's blocks_use): the reporter's own answer to
   *  the intake's blocker question — does this stop you using
   *  the material? Asked on the accessibility category only, and
   *  never required. true = it stops them (the within-class jump
   *  in correctionQueueCompare); false = they answered it does
   *  not; null/absent = not asked, not answered, or filed before
   *  the field existed — absence is never read as a blocker
   *  claim. Optional end to end so records written before the
   *  field existed still parse. */
  blocksUse?: boolean | null;
  note: string | null;
  status: "open" | "closed";
  foldedIntoId: string | null;
  disposition: CorrectionDisposition | null;
  closeReason: CorrectionCloseReason | null;
  /** The D6 close-the-loop note's text, as issued. Verdicts only. */
  verdictNote: string | null;
  noteState: CorrectionNoteState;
  /** D8: what was corrected, when the verdict was verified-error
   *  and the correction landed with the decision. */
  correctedNote: string | null;
  /** D8: the correction's date, ISO date (yyyy-mm-dd). */
  correctedOn: string | null;
  decidedAt: string | null; // ISO
}

/** The throttle, as the seat SET it (Hour 87 build decision 2):
 *  a reporter throttles at THROTTLE_COUNT reports in a rolling
 *  THROTTLE_WINDOW_DAYS that ALL closed verified-correct or
 *  no-pinpoint, with ZERO verified errors in the window. Effect:
 *  later reports close on receipt (a record is still made),
 *  quietly. Any one verified-error report in the window means the
 *  reporter is NOT throttled — the count effectively resets and
 *  the throttle lifts, because the zero-verified-errors condition
 *  fails. */
export const CORRECTIONS_THROTTLE = { windowDays: 30, count: 5 } as const;

/** Field caps for the intake parser (the observability seam's
 *  discipline: oversize fields are truncated, never stored whole;
 *  oversize BODIES are refused whole at the route). */
export const CORRECTION_CAPS = {
  itemRef: 200,
  sourceRef: 600,
  note: 1000,
  email: 320,
  verdictNote: 600,
  correctedNote: 600,
} as const;

export function memberReporterKey(userId: string): string {
  return `member:${userId}`;
}

export function emailReporterKey(email: string): string {
  return `email:${email.trim().toLowerCase()}`;
}

const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isPlausibleEmail(value: string): boolean {
  return value.length <= CORRECTION_CAPS.email && EMAIL_SHAPE.test(value.trim());
}

function cap(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export interface ParsedCorrectionReport {
  itemRef: string;
  sourceRef: string | null;
  category: CorrectionCategoryId | null;
  /** The blocker answer, when the caller sent an actual boolean
   *  (the form asks it on the accessibility category only); any
   *  other shape — absent, unanswered, malformed — parses to
   *  null. A filing never fails over this field. */
  blocksUse: boolean | null;
  note: string | null;
  email: string | null;
  /** The pinpoint test (fail-safe limb 2): the item is named AND
   *  — on the public channel — the contradicting source is named.
   *  The member flag's pinpoint is the item itself (pre-pinned
   *  from the review screen's context), so its source is welcome
   *  but not required. */
  pinpointOk: boolean;
}

/** The single intake validator (the client-errors pattern: the
 *  parser builds the record from its allowlist only, so nothing
 *  beyond these fields can be stored no matter what a caller
 *  sends). `questionId` is accepted as the member flag's
 *  pre-pinned item reference. */
export function parseCorrectionReport(
  body: unknown,
  channel: CorrectionChannel,
): ParsedCorrectionReport | null {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;
  const itemRef = cap(b.itemRef ?? b.questionId, CORRECTION_CAPS.itemRef);
  const sourceRefRaw = cap(b.sourceRef, CORRECTION_CAPS.sourceRef);
  const noteRaw = cap(b.note, CORRECTION_CAPS.note);
  const emailRaw = cap(b.email, CORRECTION_CAPS.email);
  const categoryRaw = typeof b.category === "string" ? b.category : "";
  const category =
    CORRECTION_CATEGORIES.find((c) => c.id === categoryRaw)?.id ?? null;
  const blocksUse = typeof b.blocksUse === "boolean" ? b.blocksUse : null;
  return {
    itemRef,
    sourceRef: sourceRefRaw === "" ? null : sourceRefRaw,
    category,
    blocksUse,
    note: noteRaw === "" ? null : noteRaw,
    email: emailRaw === "" ? null : emailRaw,
    pinpointOk:
      itemRef !== "" && (channel === "member-flag" || sourceRefRaw !== ""),
  };
}

/** D4's working order, as a comparator for queue HEADS.
 *  Integrity reports jump the queue — unbounded. The named
 *  global tiers, exhaustively and in order: key/explanation ·
 *  outdated · wording/typo. Within a named tier, the D5 signal
 *  governs — more DISTINCT MEMBERS first — then the oldest
 *  filing first. Every class D4's order does not name
 *  (accessibility included) works in ARRIVAL ORDER inside the
 *  frame, behind the named tiers — no member-count tie-break,
 *  oldest first — subject to the one within-class limb below.
 *
 *  D4's accessibility limb, on QA's conformed (bounded) reading:
 *  accessibility blockers jump WITHIN their class — a limiter,
 *  set against integrity's unbounded jump; the class holds no
 *  global rank. The limb stood vacuously satisfied at the
 *  freeze because nothing modeled a blocker on the record; the
 *  seat's modeling ruling (Nov 3, 2026, 19:03 PST) closed that
 *  gap at intake, and the limb now BINDS to the record's
 *  blocksUse field (migration 0064): inside the accessibility
 *  class, a head whose reporter answered that the barrier stops
 *  them using the material orders ahead of one whose reporter
 *  did not, arrival order holding inside each subgroup. A
 *  record carrying no signal (null — not asked, not answered,
 *  or filed before the field existed) orders as a non-blocker
 *  at its arrival position: absence of a signal is never read
 *  as a blocker claim. */
const CATEGORY_RANK: Record<string, number> = {
  "key-explanation": 0,
  outdated: 2,
  wording: 3,
  "typo-display": 3,
  integrity: 4, // unreachable in the rank — the jump above handles it
};

/** The rank every unnamed class falls to: the unranked flow,
 *  ordered by arrival alone. */
const UNRANKED = 5;

export function correctionQueueCompare(
  a: CorrectionReportRecord,
  b: CorrectionReportRecord,
  distinctMembers: (headId: string) => number,
): number {
  const jumpA = a.category === "integrity" ? 0 : 1;
  const jumpB = b.category === "integrity" ? 0 : 1;
  if (jumpA !== jumpB) return jumpA - jumpB;
  const rankA = CATEGORY_RANK[a.category ?? ""] ?? UNRANKED;
  const rankB = CATEGORY_RANK[b.category ?? ""] ?? UNRANKED;
  if (rankA !== rankB) return rankA - rankB;
  if (rankA !== UNRANKED) {
    const membersA = distinctMembers(a.id);
    const membersB = distinctMembers(b.id);
    if (membersA !== membersB) return membersB - membersA;
  }
  if (a.category === "accessibility" && b.category === "accessibility") {
    /* D4's within-class limb: blocker-marked heads first, each
     *  subgroup in arrival order. Only inside the class — the
     *  class itself holds no global rank (see the note above). */
    const blockA = a.blocksUse === true ? 0 : 1;
    const blockB = b.blocksUse === true ? 0 : 1;
    if (blockA !== blockB) return blockA - blockB;
  }
  return a.createdAt.localeCompare(b.createdAt);
}

/** The public Register entry — the ONLY shape the public face
 *  renders. Built by allowlist: there is no reporter field on
 *  this type, so no identity can be projected by accident. */
export interface CorrectionsRegisterEntry {
  id: string;
  /** The decision's date, label form ("Nov 3, 2026"). */
  dateLabel: string;
  itemRef: string;
  categoryLabel: string;
  disposition: CorrectionDisposition;
  /** D8's visible dated note, when the item was corrected:
   *  "Corrected Nov 3, 2026 — <what changed>". */
  correctedLabel: string | null;
}

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export function correctionsDateLabel(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

export function projectCorrectionsRegister(
  record: CorrectionReportRecord,
): CorrectionsRegisterEntry | null {
  if (record.status !== "closed" || record.foldedIntoId !== null) return null;
  if (record.disposition === null || record.decidedAt === null) return null;
  return {
    id: record.id,
    dateLabel: correctionsDateLabel(record.decidedAt),
    itemRef: record.itemRef,
    categoryLabel: correctionCategoryLabel(record.category),
    disposition: record.disposition,
    correctedLabel:
      record.disposition === "verified-error" && record.correctedNote
        ? `Corrected ${correctionsDateLabel(record.correctedOn ?? record.decidedAt)} — ${record.correctedNote}`
        : null,
  };
}
