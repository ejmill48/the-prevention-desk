/**
 * Interview recordings — the pure layer (AI Oral Board, practice
 * door; D-OB-1 fired Oct 27, 2026; design of record:
 * files/My Career - Oral Board Recordings - Design - 2026-10-23.md).
 *
 * The recorded oral-board answer feature: a member records
 * themselves answering a practice question inside the portal, hears
 * themselves back, reads and corrects the transcript, and receives
 * coaching on the words they actually said. Recordings live in My
 * Career. Playback is in-portal only. There are no downloads.
 *
 * This file is the testable-without-a-server half, cloned from the
 * member-files discipline (lib/member-files.ts): uploads are judged
 * by MAGIC BYTES, never by file name or claimed type; caps are
 * constants; the consent version and the coaching criteria live
 * here as data so every surface reads one source.
 *
 * THE VOICE FENCE (charter §3.6 / GH-K4, a data rule, not a
 * settings toggle): no model ever receives audio. Coaching reads
 * the member-corrected TRANSCRIPT only. No accent, pitch, pace,
 * perceived emotion, disability-related speech characteristic, or
 * personality inference is ever collected or graded — the banned
 * census below is enforced over generated coaching at write time
 * (lib/recordings-coaching.server.ts) and again by the battery.
 *
 * ED-10 separation: nothing here computes access. Recording
 * metadata is PRIVATE row data — never read by entitlement gates,
 * the Bridge, department code, or any scoring path.
 */

import { OPEN_PRACTICE_POOL_PROMPTS } from "./gethired-interview";

/* Storage identity --------------------------------------------------------- */

/** The separate private bucket (design §3.1): R-5's leash, the
 *  red-team trigger, and the deletion proofs are cleaner when
 *  audio never shares a listing with documents, and the vault's
 *  "we don't read it" promise never blurs — recording transcripts
 *  ARE read, at the member's direction, by the coaching layer.
 *  Two promises, two buckets. `public = false`, no storage
 *  policies; every read/write is service-role mediated (§3.1). */
export const RECORDINGS_BUCKET = "career-recordings";

/* Caps (design §§2–3, D-OB-3's staged numbers — built as the
 * design's constants) ------------------------------------------------------- */

/** Five minutes per answer, enforced at the record control. */
export const MAX_ANSWER_DURATION_SEC = 300;
/** Route-side sanity on the client-reported duration: the control
 *  hard-stops at the cap, so anything beyond cap + a small clock
 *  rounding grace is a tampered report, refused. */
export const DURATION_REPORT_GRACE_SEC = 5;
/** Per-file cap: 25 MB. */
export const MAX_RECORDING_BYTES = 25 * 1024 * 1024;
/** Per-member caps: 100 recordings / 500 MB, refused at the cap
 *  with the count printed — a cap that names itself (§3.4). */
export const MAX_RECORDINGS_PER_MEMBER = 100;
export const MAX_MEMBER_RECORDING_BYTES = 500 * 1024 * 1024;

/* Consent (design §6.1, the GH-6 design half) ------------------------------ */

/** The consent text version of record. A recording made under a
 *  retired version stays valid; NEW recordings require the current
 *  version (the battery proves both halves). Bumping this constant
 *  is the version-change act — it re-gates new recordings only. */
export const CONSENT_VERSION = "ob-consent-v1";

/** The consent surface's substance, verbatim in effect from design
 *  §6.1 (final wording rides Eric's pass on the built surface, per
 *  D-OB-1's own terms — the statements are the design's). Rendered
 *  by the record surface from this one source; a stamp is recorded
 *  per member with the version and a timestamp, never pre-ticked. */
export const CONSENT_STATEMENTS: readonly string[] = [
  "What is recorded: your voice, answering practice questions, only when you press record and then submit — a take you discard never leaves your device.",
  "Where it lives: in your My Career, in your account, visible to you alone. There is no public profile and no share link.",
  "Who hears it: nobody at the Desk listens to your recordings. Coaching reads the transcript you correct and approve — the words, never the voice. No system scores your accent, pitch, pace, emotion, or confidence; the product collects no such signal at all.",
  "Transcription, your choice: by default your words are transcribed on your own device and no audio leaves it for transcription. A cloud option, if offered, is named with its vendor and terms at the moment of choice — it is per-session, labeled, and never the default.",
  "Training data: your recordings and transcripts are never used to train any model. No discount, tier, or setting changes this.",
  "Keeping and deleting: recordings stay while your account does; you may delete any recording at any time, and deleting removes the audio, its transcript, and its coaching together. Deleting your account deletes all of it.",
  "The limit, honestly: the Desk keeps recordings inside your portal and offers no way to download them; it cannot prevent your own device from capturing sound it plays.",
];

/* The practice pool (Door 1 draws ONLY from here) ---------------------------- */

/** Recorded practice draws only from the open practice pool — the
 *  scored 48 and the practice pool stay disjoint by rule (charter
 *  §3.6 bank-lint fence; census in lib/gethired-interview.ts).
 *  Ids are minted over the pool's own order so a recording's
 *  question snapshot is stable as the bank grows. */
export interface PracticeQuestion {
  id: string;
  prompt: string;
}

export const PRACTICE_QUESTIONS: readonly PracticeQuestion[] = OPEN_PRACTICE_POOL_PROMPTS.map(
  (prompt, i) => ({ id: `obp-${String(i + 1).padStart(2, "0")}`, prompt }),
);

export function practiceQuestionById(id: unknown): PracticeQuestion | null {
  if (typeof id !== "string") return null;
  return PRACTICE_QUESTIONS.find((q) => q.id === id) ?? null;
}

/* Magic-byte sniffing (design §3.4) ----------------------------------------- */

export type AudioFormat = "webm" | "mp4" | "ogg";

export const AUDIO_CONTENT_TYPES: Record<AudioFormat, string> = {
  webm: "audio/webm",
  mp4: "audio/mp4",
  ogg: "audio/ogg",
};

export const AUDIO_EXTENSIONS: Record<AudioFormat, string> = {
  webm: "webm",
  mp4: "m4a",
  ogg: "ogg",
};

function startsWith(buf: Uint8Array, bytes: readonly number[], offset = 0): boolean {
  if (buf.length < offset + bytes.length) return false;
  return bytes.every((b, i) => buf[offset + i] === b);
}

function asciiAt(buf: Uint8Array, offset: number, text: string): boolean {
  if (buf.length < offset + text.length) return false;
  for (let i = 0; i < text.length; i++) {
    if (buf[offset + i] !== text.charCodeAt(i)) return false;
  }
  return true;
}

/**
 * The audio container the bytes actually are, or null. Judged by
 * magic bytes, never by name or claimed type (§3.4): WebM (EBML
 * header) · MP4/M4A (`ftyp` box) · Ogg (`OggS`) — the containers
 * MediaRecorder actually produces across the supported browsers —
 * and nothing else. A polyglot or a renamed file is judged by its
 * bytes and refused.
 */
export function sniffAudioFormat(buf: Uint8Array): AudioFormat | null {
  if (startsWith(buf, [0x1a, 0x45, 0xdf, 0xa3])) return "webm";
  if (asciiAt(buf, 4, "ftyp")) return "mp4";
  if (asciiAt(buf, 0, "OggS")) return "ogg";
  return null;
}

/* Validation ----------------------------------------------------------------- */

export type RecordingVerdict =
  | { ok: true; format: AudioFormat }
  | { ok: false; reason: string };

/**
 * Judge a submitted take. Order: empty → size cap → reported
 * duration sanity → magic bytes. The claimed content type is never
 * consulted.
 */
export function validateRecordingUpload(
  buf: Uint8Array,
  reportedDurationSec: unknown,
): RecordingVerdict {
  if (buf.length === 0) return { ok: false, reason: "That recording is empty." };
  if (buf.length > MAX_RECORDING_BYTES) {
    return {
      ok: false,
      reason: `That recording is over the ${Math.round(MAX_RECORDING_BYTES / (1024 * 1024))} MB per-answer limit.`,
    };
  }
  if (
    typeof reportedDurationSec !== "number" ||
    !Number.isFinite(reportedDurationSec) ||
    reportedDurationSec <= 0 ||
    reportedDurationSec > MAX_ANSWER_DURATION_SEC + DURATION_REPORT_GRACE_SEC
  ) {
    return {
      ok: false,
      reason: `Answers are capped at ${MAX_ANSWER_DURATION_SEC / 60} minutes — that take reports longer.`,
    };
  }
  const format = sniffAudioFormat(buf);
  if (!format) {
    return { ok: false, reason: "That file isn't a WebM, MP4, or Ogg recording." };
  }
  return { ok: true, format };
}

/** The per-member cap verdict (§3.4): refused at the cap with the
 *  count printed. Pure over the member's current usage. */
export function capVerdict(usage: { count: number; bytes: number }, incomingBytes: number): string | null {
  if (usage.count >= MAX_RECORDINGS_PER_MEMBER) {
    return `Your shelf holds the maximum of ${MAX_RECORDINGS_PER_MEMBER} recordings — delete one to record another.`;
  }
  if (usage.bytes + incomingBytes > MAX_MEMBER_RECORDING_BYTES) {
    return `Your recordings are at the ${Math.round(MAX_MEMBER_RECORDING_BYTES / (1024 * 1024))} MB shelf limit — delete one to record another.`;
  }
  return null;
}

/* Transcription states (design §2 step 6, §3.3) ------------------------------ */

export type TranscriptSource = "on_device" | "cloud_opt_in" | "none";
export type TranscriptState = "corrected" | "declined" | "pending";

export function isTranscriptSource(raw: unknown): raw is TranscriptSource {
  return raw === "on_device" || raw === "cloud_opt_in" || raw === "none";
}

export function isTranscriptState(raw: unknown): raw is TranscriptState {
  return raw === "corrected" || raw === "declined" || raw === "pending";
}

/* Coaching criteria — D-OB-2 (design §7.1): the passed set operates ---------- */

export interface CoachingBlockSpec {
  id: string;
  title: string;
  /** What the block reads for, in the published rubric's own terms. */
  lookFor: string;
}

export interface CoachingCriteria {
  version: string;
  /** "proposed" = staged for Eric's pass; nothing coaches on a
   *  proposed criteria set in any member-reachable path. */
  status: "proposed" | "passed";
  blocks: CoachingBlockSpec[];
  /** The Speech & Communication Coach's listen-for layer (§2 step
   *  8): guidance for the member's own ears on the next listen —
   *  never a score. */
  listenFor: string[];
}

/**
 * The criteria as designed (§7.1) — the PROPOSED set, retained as
 * the provenance source of the set Eric passed. So practice
 * coaching and the scored rubric can never diverge, the blocks are
 * the text interview's published blocks read off the corrected
 * transcript: STAR completeness · instruction compliance & anchors
 * · consistency with the member's own record. Eric passed this set
 * UNAMENDED at D-OB-2 (Oct 28, 2026); ACTIVE_COACHING_CRITERIA
 * below installs it, referencing these very arrays — so the
 * operating criteria and this source can never diverge either.
 */
export const COACHING_CRITERIA_PROPOSED: CoachingCriteria = {
  version: "ob-criteria-proposed-1",
  status: "proposed",
  blocks: [
    {
      id: "star-completeness",
      title: "STAR completeness",
      lookFor:
        "Whether the answer carries all four STAR parts — situation, task, action, result — in the member's own words.",
    },
    {
      id: "instruction-compliance-anchors",
      title: "Instruction compliance & anchors",
      lookFor:
        "Whether the answer answers the question that was asked and sets its anchors — the dated, checkable facts the rubric listens for.",
    },
    {
      id: "consistency-own-record",
      title: "Consistency with your own record",
      lookFor:
        "Whether the answer's claims sit consistently with what the member's own record already says.",
    },
  ],
  listenFor: [
    "Did the STAR land audibly — could a listener name the situation, the task, your action, and the result?",
    "Did the answer answer the question that was asked — not the one you rehearsed?",
    "Where did it wander — and what was the sentence where it left the question?",
  ],
};

/**
 * The criteria the coaching engine may OPERATE on — THE PASSED
 * SET, installed by the D-OB-2 activation act: Eric approved the
 * criteria at the CEO seat on Oct 28, 2026, 00:32 EDT ("Approve
 * the criteria — activate with N-2 attached"), and this edit is
 * that approval executed. NOTE N-2 attaches to the approval of
 * record: the consistency block's deterministic operation keys
 * solely off anchorCount — thinner than its lookFor — and the
 * approval was taken on the operation as built. The consistency
 * cross-check against the member's wider career record is NOT
 * authorized and remains UNBUILT: coaching operates on the
 * member's corrected transcript alone. The blocks and the
 * listen-for layer below are the proposed set's own arrays,
 * verbatim — the approval was of that set; only the version and
 * status change.
 */
export const ACTIVE_COACHING_CRITERIA: CoachingCriteria = {
  version: "ob-criteria-1",
  status: "passed",
  blocks: COACHING_CRITERIA_PROPOSED.blocks,
  listenFor: COACHING_CRITERIA_PROPOSED.listenFor,
};

/**
 * FIXTURE criteria — rig proofs only. Identical in shape to the
 * proposed set, but its version string brands every coaching block
 * it generates, so fixture output can never be mistaken for
 * coaching under passed criteria. Reachable only from
 * lib/recordings-coaching.server.ts under the dev fixture seam
 * (PD_DEV_FIXTURE_CRITERIA=1, dev mode only) — never in production
 * configuration, never in a member's normal session.
 */
export const FIXTURE_COACHING_CRITERIA: CoachingCriteria = {
  version: "fixture-ob-criteria-0",
  status: "proposed",
  blocks: COACHING_CRITERIA_PROPOSED.blocks,
  listenFor: COACHING_CRITERIA_PROPOSED.listenFor,
};

/* Coaching output shape + the banned-language census ------------------------ */

export interface CoachingNote {
  kind: "strength" | "fix";
  text: string;
  /** An exact substring of the member's corrected transcript,
   *  required for notes about present content (the career-review
   *  grounding fence): a note whose quote is not in the transcript
   *  is dropped at validation, never served. */
  quote?: string;
}

export interface CoachingBlock {
  blockId: string;
  title: string;
  notes: CoachingNote[];
}

export interface Coaching {
  /** Printed on the block wherever it renders: coaching is AI
   *  commentary, labeled — never a verdict (charter C4 pattern). */
  label: "Automated coaching";
  provider: string;
  criteriaVersion: string;
  generatedAt: string;
  blocks: CoachingBlock[];
  listenFor: string[];
}

/**
 * Banned inferences (R-d / GH-K4): accent, pitch, pace, perceived
 * emotion, confidence, personality — in scoring positions these are
 * a fail (battery 6). The census runs over generated coaching NOTE
 * TEXT (quotes are the member's own words and exempt — the member
 * may say anything about themselves). Coaching also carries no
 * band, no verdict, and no prediction: those words are banned in
 * note text on the same census.
 */
export const BANNED_COACHING_PATTERNS: readonly RegExp[] = [
  /\baccent/i,
  /\bpitch/i,
  /\bpace of (speech|delivery)\b/i,
  /\bspoke (too )?(fast|slow)/i,
  /\bconfidence\b/i,
  /\bconfident\b/i,
  /\bemotion/i,
  /\bpersonality\b/i,
  /\bcharisma/i,
  /\bnervous/i,
  /\bvocal\b/i,
  /\byour voice\b/i,
  /\bspeech pattern/i,
  /\bstutter/i,
  /\blisp\b/i,
  /\bverdict\b/i,
  /\byou (passed|failed)\b/i,
  /\bwill (get|land|win) (the|you|an?)\b.*\b(job|offer|interview)\b/i,
  /\bguarantee/i,
];

/** True when a coaching note's text carries a banned pattern. */
export function coachingTextBanned(text: string): boolean {
  return BANNED_COACHING_PATTERNS.some((p) => p.test(text));
}

/* Display helpers ------------------------------------------------------------- */

/** Elapsed position as printed at the record control and on the
 *  shelf: m:ss, counting UP from zero — position, never a countdown
 *  (the scored interview's no-timer law, adopted as practice
 *  discipline, design §2 step 4). */
export function formatPosition(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
