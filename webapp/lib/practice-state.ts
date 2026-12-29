"use client";

import { persistVerified, reconcileForRead, reconcileUnresolved, type PersistVerdict } from "./device-stores";

/**
 * Local practice state — the Career Passport's only progress source.
 *
 * Implements the canonical candidate's XP/attempt policy (candidate
 * v4, shared/canonical-nav.js; Slappy2 executable delta, merged in
 * v3): local XP is UNVERIFIED PRACTICE ONLY.
 *
 *  - Credit is once-only per lesson: the first FINALIZED attempt
 *    records one credit; replays and later finalizations record
 *    zero additional credit.
 *  - Unfinalized activity records no credit.
 *  - Every event carries serverVerified: false and
 *    credentialAward: false — the store's key and boundary come from
 *    the candidate registry's careerPassportBoundary
 *    (lib/canonical.ts: PRACTICE_STATE_KEY / PASSPORT_BOUNDARY).
 *
 * The store is this device's localStorage only. Nothing is sent
 * anywhere; no account, server record, or credential reads it.
 *
 * Increment 04 hardening (Slappy2's Session 28A runtime-QA negatives,
 * applied to this store whether or not its earlier code exhibited
 * them; regression-tested in scripts/practice-state-harness.mjs):
 *
 *  1. LEGACY SCALAR PRESERVATION — an earlier version of the
 *     Passport kept XP as a bare number under LEGACY_XP_KEY. That
 *     value is the learner's recorded history: it is never dropped
 *     and never shown as less than it was. On first load it is
 *     migrated into this store as a preserved legacy balance
 *     (labeled legacy, serverVerified: false, NOT new credit), and
 *     the scalar key is removed only after that preserved record is
 *     durably written. If the migration write fails, the scalar is
 *     left in place and the balance is still accounted at read time.
 *  2. CROSS-VERSION / REPLAY INTEGRITY — credit recognition is by
 *     stable lesson identity over EVERY recognized record format,
 *     not just the current one. Prior-format finalized records
 *     (lesson/lessonCode/id identity fields; credit/xp/points claim
 *     fields; type/finalized/status finality markers) are normalized
 *     at read time, and a lesson's total credit is capped at 1 no
 *     matter how many records, in how many formats, claim credit
 *     for it. The double-credit pattern (a balance re-credited
 *     after a format change) is therefore impossible, and a replay
 *     after a format change finalizes at 0.
 *  3. FAILED-SAVE HANDLING — a throwing localStorage write never
 *     escapes finalizePracticeAttempt. It returns
 *     { saved: false, saveError } so the caller can show visible
 *     feedback and offer a retry; the durable record is untouched
 *     (the store writes a single key in a single setItem, so a
 *     failed write is atomic), and a healthy retry writes exactly
 *     one event carrying exactly the credit the policy assigns.
 *  4. ATTEMPT INTERRUPTION — nothing is written before finalize.
 *     Answers live in the reader's component state only; a reload
 *     mid-attempt leaves no record at all, and non-finalized trace
 *     records, if any ever appear in storage, are ignored by the
 *     normalizer — no phantom finalized event, zero credit.
 *
 * Prior-format records in storage are never rewritten by this lane:
 * normalization happens in memory at read time, and new events are
 * appended in the current format alongside the records already
 * there. The legacy migration (1) is the one sanctioned exception —
 * it ADDS a preserved-balance record; it does not alter any
 * existing record.
 *
 * Increment 19 (performance): this client module used to import
 * the whole canonical registry JSON (67,609 B — titles, authority
 * pins, version notes) to read exactly two things: the storage
 * key from careerPassportBoundary and the lessonId -> trackId
 * identity map. That put a ~69 KB chunk on every learner route
 * that touches the store. The two facts now stand below as a
 * compact literal (key + lessonIds grouped by track, ~2 KB);
 * the journey battery's J-perf checks verify them EXACTLY
 * against data/canonical/canonical-registry.json, so the literal
 * cannot drift from the registry of record silently — a registry
 * change that is not mirrored here fails the battery.
 */
export const PRACTICE_STATE_KEY: string = "tpd_practice_state_v1";

/** lessonId -> trackId for all 152 canonical slots, grouped by
 *  track. Verified exact against the registry by J-perf. */
const CANONICAL_LESSONS_BY_TRACK: Record<string, string> = {
  emt: "EMT-M1-L01,EMT-M1-L02,EMT-M1-L03,EMT-M1-L04,EMT-M1-L05,EMT-M2-L01,EMT-M2-L02,EMT-M2-L03,EMT-M2-L04,EMT-M2-L05,EMT-M3-L01,EMT-M3-L02,EMT-M3-L03,EMT-M3-L04,EMT-M3-L05,EMT-M4-L01,EMT-M4-L02,EMT-M4-L03,EMT-M4-L04,EMT-M4-L05",
  fi2: "FI2-M1-L01,FI2-M1-L02,FI2-M1-L03,FI2-M1-L04,FI2-M1-L05,FI2-M2-L01,FI2-M2-L02,FI2-M2-L03,FI2-M2-L04,FI2-M3-L01,FI2-M3-L02,FI2-M3-L03,FI2-M3-L04,FI2-M3-L05,FI2-M4-L01,FI2-M4-L02,FI2-M4-L03,FI2-M4-L04",
  ff1: "FF1-M1-L01,FF1-M1-L02,FF1-M1-L03,FF1-M1-L04,FF1-M1-L05,FF1-M2-L01,FF1-M2-L02,FF1-M2-L03,FF1-M2-L04,FF1-M2-L05,FF1-M3-L01,FF1-M3-L02,FF1-M3-L03,FF1-M3-L04,FF1-M4-L01,FF1-M4-L02,FF1-M4-L03,FF1-M4-L04",
  fi1: "FI1-M1-L01,FI1-M1-L02,FI1-M1-L03,FI1-M1-L04,FI1-M2-L01,FI1-M2-L02,FI1-M2-L03,FI1-M2-L04,FI1-M3-L01,FI1-M3-L02,FI1-M3-L03,FI1-M3-L04,FI1-M4-L01,FI1-M4-L02,FI1-M4-L03,FI1-M4-L04",
  ff2: "FF2-M1-L01,FF2-M1-L02,FF2-M1-L03,FF2-M2-L01,FF2-M2-L02,FF2-M2-L03,FF2-M2-L04,FF2-M3-L01,FF2-M3-L02,FF2-M3-L03,FF2-M4-L01,FF2-M4-L02,FF2-M4-L03,FF2-M4-L04",
  cfi: "CFI-M1-L01,CFI-M1-L02,CFI-M1-L03,CFI-M2-L01,CFI-M2-L02,CFI-M2-L03,CFI-M2-L04,CFI-M3-L01,CFI-M3-L02,CFI-M3-L03,CFI-M3-L04,CFI-M4-L01,CFI-M4-L02,CFI-M4-L03",
  hm_technician: "HM_TECHNICIAN-M1-L01,HM_TECHNICIAN-M1-L02,HM_TECHNICIAN-M1-L03,HM_TECHNICIAN-M2-L01,HM_TECHNICIAN-M2-L02,HM_TECHNICIAN-M2-L03,HM_TECHNICIAN-M3-L01,HM_TECHNICIAN-M3-L02,HM_TECHNICIAN-M3-L03,HM_TECHNICIAN-M4-L01,HM_TECHNICIAN-M4-L02,HM_TECHNICIAN-M4-L03",
  do: "DO-M1-L01,DO-M1-L02,DO-M1-L03,DO-M2-L01,DO-M2-L02,DO-M2-L03,DO-M3-L01,DO-M3-L02,DO-M3-L03,DO-M4-L01,DO-M4-L02,DO-M4-L03",
  fo1: "FO1-M1-L01,FO1-M1-L02,FO1-M1-L03,FO1-M2-L01,FO1-M2-L02,FO1-M2-L03,FO1-M3-L01,FO1-M3-L02,FO1-M3-L03,FO1-M4-L01,FO1-M4-L02,FO1-M4-L03",
  hm_operations: "HM_OPERATIONS-M1-L01,HM_OPERATIONS-M1-L02,HM_OPERATIONS-M1-L03,HM_OPERATIONS-M2-L01,HM_OPERATIONS-M2-L02,HM_OPERATIONS-M2-L03,HM_OPERATIONS-M3-L01,HM_OPERATIONS-M3-L02,HM_OPERATIONS-M4-L01,HM_OPERATIONS-M4-L02",
  hm_awareness: "HM_AWARENESS-M1-L01,HM_AWARENESS-M1-L02,HM_AWARENESS-M2-L01,HM_AWARENESS-M2-L02,HM_AWARENESS-M3-L01,HM_AWARENESS-M3-L02",
};

/** lessonId -> canonical trackId, derived from the literal above.
 *  Read-side identity re-validation (Inc388) and the write-side
 *  identity fences share this one map. */
const CANONICAL_TRACK_BY_LESSON = new Map(
  Object.entries(CANONICAL_LESSONS_BY_TRACK).flatMap(([trackId, lessonIds]) =>
    lessonIds.split(",").map((lessonId) => [lessonId, trackId] as const),
  ),
);

/**
 * The pre-store XP key: an earlier Passport version kept the
 * learner's XP as a bare number under this key. Preserved, never
 * silently dropped — see the header, protection 1.
 */
export const LEGACY_XP_KEY = "tpd_career_passport_xp_v1";

export interface PracticeEvent {
  type: "finalized";
  lessonId: string;
  trackId: string;
  credit: number;
  serverVerified: false;
  credentialAward: false;
  at: string;
  /**
   * Increment 09 bindings (Delivery Guard & Ingestion spec): every
   * new event is bound to an attempt identity and to the exact
   * content version it was practiced against, and carries the
   * learner identity it belongs to. In this isolated tree's posture
   * there is no authenticated server learner — the store is the
   * device-local Career Passport store — so learnerKey carries the
   * store's boundary key of record (PRACTICE_STATE_KEY): the record
   * is bound to THIS store's identity, never floated unbound, and
   * the field upgrades to the authenticated learner id when server
   * auth lands in the real repo. Optional because prior-format
   * records do not carry them; normalization preserves them when
   * present and never invents them when absent.
   */
  attemptId?: string;
  contentVersion?: string;
  learnerKey?: string;
}

/**
 * A preserved legacy balance: XP recorded by an earlier version as
 * a bare scalar. It is history, not new credit — it is labeled
 * legacy everywhere it is shown, stays serverVerified: false /
 * credentialAward: false, and is counted exactly once.
 */
export interface LegacyBalance {
  value: number;
  sourceKey: typeof LEGACY_XP_KEY;
  label: "legacy";
  serverVerified: false;
  credentialAward: false;
  preservedAt: string;
}

export interface PracticeState {
  /** Normalized current-format view of every recognized record. */
  events: PracticeEvent[];
  /** The preserved legacy balance, if one exists on this device. */
  legacy: LegacyBalance | null;
}

const EMPTY: PracticeState = { events: [], legacy: null };

/* ------------------------------------------------------------------ */
/* Raw storage access — every call guarded; nothing here may throw.   */
/* ------------------------------------------------------------------ */

type RawRecord = Record<string, unknown>;

interface RawEnvelope {
  envelope: RawRecord;
  records: RawRecord[];
  practiceDetails: RawRecord[];
  flashcardMarks: RawRecord[];
  storedLegacy: LegacyBalance | null;
}

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function readRawEnvelope(): RawEnvelope {
  /* Inc389 (Inc381 durability): reconcile before reading — a
   * refused-but-landed record must never read back as accepted.
   * While the fence stands unreconciled the known prior bytes are
   * the read; an invalid/unavailable fence fails closed to empty
   * (durable bytes preserved, never erased or trusted). */
  const reconciled =
    typeof window === "undefined"
      ? ({ kind: "unknown" } as const)
      : reconcileForRead(PRACTICE_STATE_KEY);
  const raw =
    reconciled.kind === "clean"
      ? safeGet(PRACTICE_STATE_KEY)
      : reconciled.kind === "prior"
        ? reconciled.raw
        : null;
  if (!raw)
    return { envelope: {}, records: [], practiceDetails: [], flashcardMarks: [], storedLegacy: null };
  try {
    const parsed = JSON.parse(raw) as RawRecord;
    const records = Array.isArray(parsed.events)
      ? (parsed.events as RawRecord[])
      : [];
    const practiceDetails = Array.isArray(parsed.practiceDetails)
      ? (parsed.practiceDetails as RawRecord[])
      : [];
    const flashcardMarks = Array.isArray(parsed.flashcardMarks)
      ? (parsed.flashcardMarks as RawRecord[])
      : [];
    const legacy =
      parsed.legacy &&
      typeof parsed.legacy === "object" &&
      typeof (parsed.legacy as RawRecord).value === "number" &&
      Number.isFinite((parsed.legacy as RawRecord).value as number) &&
      /* Increment 34 (Passport audit F6): a stored legacy balance
       * must be positive, the same rule readLegacyScalar applies to
       * the scalar. A zero/negative stored value (hand-edited store
       * only — no write path produces one) is not a balance: it is
       * ignored on read so practiceXp can never read below the
       * event credit. The envelope on disk is left untouched. */
      ((parsed.legacy as RawRecord).value as number) > 0
        ? (parsed.legacy as LegacyBalance)
        : null;
    return { envelope: parsed, records, practiceDetails, flashcardMarks, storedLegacy: legacy };
  } catch {
    return { envelope: {}, records: [], practiceDetails: [], flashcardMarks: [], storedLegacy: null };
  }
}

/** The legacy scalar, if present and a finite positive number. */
function readLegacyScalar(): number | null {
  const raw = safeGet(LEGACY_XP_KEY);
  if (raw === null) return null;
  const n = Number(raw.trim());
  return Number.isFinite(n) && n > 0 ? n : null;
}

function makeLegacyBalance(value: number): LegacyBalance {
  return {
    value,
    sourceKey: LEGACY_XP_KEY,
    label: "legacy",
    serverVerified: false,
    credentialAward: false,
    preservedAt: new Date().toISOString(),
  };
}

/**
 * Persist an envelope in ONE setItem, verified by exact-string
 * readback (Increment 242, Drill54 cure; Increment 244,
 * INC242-QA-01; generalized to lib/device-stores.ts
 * persistVerified by Inc355, the Inc17/18 cure): serialize
 * once, write, then getItem must return that exact string — a
 * silent-drop or torn write is a failed save, never a false
 * success. Every post-write fault routes through restore +
 * independent verification of the prior bytes; a restore that
 * cannot be verified fences later persists until
 * reconciliation instead of claiming rollback. The three-way
 * verdict is preserved for callers that must tell rollback
 * from uncertainty (recordFlashcardMark); the boolean form
 * returns true only on VERIFIED_SAVED and dispatches the
 * same-tab change event only after verified readback.
 */
function persistEnvelopeVerdict(envelope: RawRecord): PersistVerdict {
  const payload = JSON.stringify(envelope);
  const verdict = persistVerified(PRACTICE_STATE_KEY, payload);
  if (verdict === "VERIFIED_SAVED") {
    try {
      window.dispatchEvent(new Event("pd-practice-state"));
    } catch {
      /* the write landed; a missing UI refresh is not a save failure */
    }
  }
  return verdict;
}

function persistEnvelope(envelope: RawRecord): boolean {
  return persistEnvelopeVerdict(envelope) === "VERIFIED_SAVED";
}

function removeLegacyScalarQuietly(): void {
  try {
    window.localStorage.removeItem(LEGACY_XP_KEY);
  } catch {
    /* best-effort cleanup; the max() rule in resolveLegacy keeps a
     * surviving scalar from ever being counted twice */
  }
}

/**
 * Resolve the device's legacy balance (protection 1):
 *  - a stored preserved record wins, raised to the scalar's value
 *    if the scalar still stands higher (the displayed total must
 *    never read less than the legacy value);
 *  - a scalar with no stored record is migrated: the record is
 *    written first, and only then is the scalar removed;
 *  - if the migration write fails, the scalar is left untouched
 *    and the balance is returned in memory so reads still account
 *    for it.
 * `persist: false` resolves without writing (finalize folds the
 * record into its own single atomic write instead).
 */
function resolveLegacy(storedLegacy: LegacyBalance | null, persist: boolean): LegacyBalance | null {
  const scalar = readLegacyScalar();
  if (storedLegacy) {
    if (scalar === null) return storedLegacy;
    if (scalar <= storedLegacy.value) {
      /* the stored record already covers the scalar in full, so
       * removing the scalar loses nothing */
      removeLegacyScalarQuietly();
      return storedLegacy;
    }
    /* The scalar stands higher than the stored record (an earlier
     * version kept writing it). The raised balance must be durable
     * before the scalar may go; with persist off, the caller's own
     * write carries it (finalize removes the scalar only after its
     * write lands — see finalizePracticeAttempt). */
    const raised: LegacyBalance = { ...storedLegacy, value: scalar };
    if (persist) {
      const { envelope, records } = readRawEnvelope();
      if (persistEnvelope({ ...envelope, events: records, legacy: raised })) {
        removeLegacyScalarQuietly();
      }
    }
    return raised;
  }
  if (scalar === null) return null;
  const record = makeLegacyBalance(scalar);
  if (persist) {
    const { envelope, records } = readRawEnvelope();
    if (persistEnvelope({ ...envelope, events: records, legacy: record })) {
      removeLegacyScalarQuietly();
    }
  }
  return record;
}

/* ------------------------------------------------------------------ */
/* Cross-format normalization (protection 2).                          */
/* ------------------------------------------------------------------ */

function recordLessonId(r: RawRecord): string | null {
  for (const k of ["lessonId", "lesson", "lessonCode", "id"] as const) {
    const v = r[k];
    if (typeof v === "string" && v.length > 0) return v;
  }
  return null;
}

function recordFinalized(r: RawRecord): boolean {
  // Inc303 (Eric cure word Dec 27, 2026): an explicit negative
  // vetoes every positive marker. A contradictory record
  // ({type:"finalized", finalized:false}) is not finalized — it
  // earns no XP, does not mark the lesson finalized for
  // navigation, and does not consume the once-only credit, so a
  // later genuine completion still credits. Read-time only:
  // historical stored bytes are preserved, never rewritten.
  if (r.finalized === false) return false;
  if (
    typeof r.status === "string" &&
    r.status !== "finalized" &&
    (r.status === "in-progress" || r.status === "draft" || r.status === "answers")
  ) {
    return false;
  }
  return (
    r.type === "finalized" ||
    r.type === "attempt-finalized" ||
    r.finalized === true ||
    r.status === "finalized"
  );
}

function recordCreditClaim(r: RawRecord): number | null {
  for (const k of ["credit", "xp", "points"] as const) {
    const v = r[k];
    if (typeof v === "number" && Number.isFinite(v)) return v;
  }
  return null;
}

/**
 * Inc388 (Inc303 three-residual cure, Eric word Dec 28, 2026):
 * read-side identity re-validation. The write path fail-closes
 * identity (Inc09), but normalization used to trust stored
 * identity: an unknown legacy lesson, or a known lesson under a
 * mismatched track, still earned XP and marked the lesson
 * finalized. A record now counts only when its lesson is in the
 * canonical map and — when a trackId is present — that track is
 * the lesson's canonical track. A legacy record with no trackId
 * at all (the recognized prior formats) takes the canonical
 * mapping. An unrecognized record is ignored at normalization —
 * no event, no XP, not finalized, and it consumes neither the
 * once-only credit nor an attempt identity, so a later genuine
 * completion still credits. Read-time only: the stored bytes are
 * preserved exactly, never rewritten or dropped.
 */
function recordCanonicalTrack(r: RawRecord, lessonId: string): string | null {
  const canonicalTrack = CANONICAL_TRACK_BY_LESSON.get(lessonId);
  if (canonicalTrack === undefined) return null;
  if (r.trackId !== undefined && r.trackId !== canonicalTrack) return null;
  return canonicalTrack;
}

/**
 * Per-event credit establisher (Inc388): the specific record
 * carrying a lesson's 1 credit must itself qualify — a finite
 * claim >= 1, or no explicit claim at all (a recognized
 * historical format that did not itemize credit). An explicit
 * zero, negative, or fractional (< 1) claim never establishes:
 * a -1 record before a genuine +1 credits 0 and the +1 still
 * credits 1 (attribution, not suppression of the genuine
 * completion); +1 then -1 stays [1, 0].
 */
function claimEstablishesCredit(claim: number | null): boolean {
  return claim === null || claim >= 1;
}

/**
 * Lessons credited under ANY recognized format. A lesson is
 * credited when at least one finalized record for it claims credit
 * (>= 1) or carries no explicit claim at all (a finalized record
 * from a format that did not itemize credit — the policy's first
 * finalized attempt carries the credit). A record explicitly
 * claiming 0 is a replay marker and never credits a lesson by
 * itself.
 */
function creditedLessonIds(records: RawRecord[]): Set<string> {
  const credited = new Set<string>();
  for (const r of records) {
    const lessonId = recordLessonId(r);
    if (!lessonId || !recordFinalized(r)) continue;
    if (recordCanonicalTrack(r, lessonId) === null) continue;
    const claim = recordCreditClaim(r);
    if (claimEstablishesCredit(claim)) credited.add(lessonId);
  }
  return credited;
}

/**
 * The normalized current-format view: one event per recognized
 * finalized record, in stored order, with credit recomputed under
 * the policy — the first credit-establishing record per lesson
 * carries 1; every other record carries 0. A lesson's total credit
 * is therefore exactly 1 if credited, 0 otherwise, however the
 * records were written.
 */
function normalizeEvents(records: RawRecord[]): PracticeEvent[] {
  const credited = creditedLessonIds(records);
  const creditSpent = new Set<string>();
  const events: PracticeEvent[] = [];
  for (const r of records) {
    const lessonId = recordLessonId(r);
    if (!lessonId || !recordFinalized(r)) continue;
    const canonicalTrack = recordCanonicalTrack(r, lessonId);
    if (canonicalTrack === null) continue;
    const claim = recordCreditClaim(r);
    const establishes =
      credited.has(lessonId) && !creditSpent.has(lessonId) && claimEstablishesCredit(claim);
    if (establishes) creditSpent.add(lessonId);
    events.push({
      type: "finalized",
      lessonId,
      trackId: canonicalTrack,
      credit: establishes ? 1 : 0,
      serverVerified: false,
      credentialAward: false,
      at: typeof r.at === "string" ? r.at : "",
      ...(typeof r.attemptId === "string" ? { attemptId: r.attemptId } : {}),
      ...(typeof r.contentVersion === "string" ? { contentVersion: r.contentVersion } : {}),
      ...(typeof r.learnerKey === "string" ? { learnerKey: r.learnerKey } : {}),
    });
  }
  return events;
}

/* ------------------------------------------------------------------ */
/* Public API.                                                         */
/* ------------------------------------------------------------------ */

export function loadPracticeState(): PracticeState {
  try {
    const { records, storedLegacy } = readRawEnvelope();
    const legacy = resolveLegacy(storedLegacy, /* persist */ true);
    return { events: normalizeEvents(records), legacy };
  } catch {
    return { events: [], legacy: null };
  }
}

export interface FinalizeResult {
  /** Credit this finalization carried (effective only when saved). */
  credit: number;
  /** True when the event was durably written to the store. */
  saved: boolean;
  /** Why the write failed, when it did; null on success. */
  saveError: string | null;
}

/**
 * Increment 10 — per-item practice detail for contextual remediation.
 *
 * A detail record is separate from the finalized credit event: it
 * records which bound practice items were answered and whether each
 * answer matched the bound key, so the remediation surface can point
 * back to the item's own bound rationale/citation and lesson. It
 * carries no score, grants no credit, and never upgrades the
 * practice event's serverVerified / credentialAward posture.
 * Details are idempotent by attemptId — a retry after a failed save
 * or a remount cannot create a second detail for the same attempt.
 */
export interface PracticeDetailItem {
  registryId: string;
  correct: boolean;
}

export interface PracticeDetail {
  attemptId: string;
  lessonId: string;
  trackId: string;
  at: string;
  items: PracticeDetailItem[];
  contentVersion?: string;
  serverVerified: false;
  credentialAward: false;
}

export interface PracticeDetailResult {
  saved: boolean;
  saveError: string | null;
}

function normalizePracticeDetails(records: RawRecord[]): PracticeDetail[] {
  const details: PracticeDetail[] = [];
  for (const r of records) {
    if (
      typeof r.attemptId !== "string" || r.attemptId.length === 0 ||
      typeof r.lessonId !== "string" || r.lessonId.length === 0 ||
      typeof r.trackId !== "string" || r.trackId.length === 0 ||
      !Array.isArray(r.items)
    ) continue;
    const items = r.items.flatMap((raw) => {
      if (!raw || typeof raw !== "object") return [];
      const item = raw as RawRecord;
      return typeof item.registryId === "string" && item.registryId.length > 0 && typeof item.correct === "boolean"
        ? [{ registryId: item.registryId, correct: item.correct }]
        : [];
    });
    details.push({
      attemptId: r.attemptId,
      lessonId: r.lessonId,
      trackId: r.trackId,
      at: typeof r.at === "string" ? r.at : "",
      items,
      ...(typeof r.contentVersion === "string" ? { contentVersion: r.contentVersion } : {}),
      serverVerified: false,
      credentialAward: false,
    });
  }
  return details;
}

export function loadPracticeDetails(): PracticeDetail[] {
  try {
    const { practiceDetails } = readRawEnvelope();
    return normalizePracticeDetails(practiceDetails);
  } catch {
    return [];
  }
}

export function recordPracticeDetail(detail: {
  attemptId: string;
  lessonId: string;
  trackId: string;
  items: PracticeDetailItem[];
  contentVersion?: string;
}): PracticeDetailResult {
  try {
    const canonicalTrack = CANONICAL_TRACK_BY_LESSON.get(detail.lessonId);
    if (canonicalTrack === undefined || canonicalTrack !== detail.trackId) {
      return {
        saved: false,
        saveError:
          canonicalTrack === undefined
            ? `Unknown lesson identity '${detail.lessonId}' — the practice detail was not recorded.`
            : `Track '${detail.trackId}' does not match lesson ${detail.lessonId}'s canonical track '${canonicalTrack}' — the practice detail was not recorded.`,
      };
    }
    if (!detail.attemptId) {
      return { saved: false, saveError: "The practice detail has no attempt identity — it was not recorded." };
    }
    const { envelope, records, practiceDetails } = readRawEnvelope();
    const existing = normalizePracticeDetails(practiceDetails);
    if (existing.some((d) => d.attemptId === detail.attemptId && d.lessonId === detail.lessonId)) {
      return { saved: true, saveError: null };
    }
    const seen = new Set<string>();
    const items = detail.items.filter((item) => {
      if (!item.registryId || typeof item.correct !== "boolean" || seen.has(item.registryId)) return false;
      seen.add(item.registryId);
      return true;
    });
    const record: PracticeDetail = {
      attemptId: detail.attemptId,
      lessonId: detail.lessonId,
      trackId: detail.trackId,
      at: new Date().toISOString(),
      items,
      ...(detail.contentVersion ? { contentVersion: detail.contentVersion } : {}),
      serverVerified: false,
      credentialAward: false,
    };
    const next: RawRecord = {
      ...envelope,
      events: records,
      practiceDetails: [...practiceDetails, record as unknown as RawRecord],
    };
    const detailVerdict = persistEnvelopeVerdict(next);
    if (detailVerdict !== "VERIFIED_SAVED") {
      return {
        saved: false,
        saveError:
          detailVerdict === "UNKNOWN"
            ? "Whether this practice detail was recorded on this device is uncertain — storage could not be verified after the save. Reload to see what is actually recorded, then retry; the retry reconciles storage first."
            : "This device's storage refused the practice-detail write (unavailable or full). The remediation detail was not recorded.",
      };
    }
    return { saved: true, saveError: null };
  } catch (err) {
    return {
      saved: false,
      saveError: `The practice detail could not be saved on this device (${err instanceof Error ? err.message : "unknown error"}).`,
    };
  }
}

/**
 * Finalize a practice attempt for a lesson. The credit follows the
 * once-only policy computed over EVERY recognized record format:
 * 1 when this is the lesson's first finalized attempt anywhere in
 * the store, 0 for every replay — including a replay of an attempt
 * credited under a prior version's format.
 *
 * The write is a single setItem of the whole envelope (including
 * the legacy migration record, when one is pending), so a failed
 * write changes nothing durable and a retry writes exactly one
 * event. A storage failure NEVER throws out of this function; it
 * returns { saved: false, saveError } for the caller to surface.
 */
export interface FinalizeOptions {
  /** The attempt's identity — a replay of the same attempt id is
   *  idempotent (recorded exactly once, never double-counted). */
  attemptId?: string;
  /** The content version practiced (the bound body's SHA-256). */
  contentVersion?: string;
}

export function finalizePracticeAttempt(
  lessonId: string,
  trackId: string,
  opts: FinalizeOptions = {},
): FinalizeResult {
  try {
    /* Increment 09 — identity validation, fail closed (Delivery
     * Guard DG-11 at the store layer): an unknown lesson identity,
     * or a track that does not match the canonical record for that
     * lesson, records NOTHING. Arbitrary lesson/module combinations
     * are rejected, never stored. */
    const canonicalTrack = CANONICAL_TRACK_BY_LESSON.get(lessonId);
    if (canonicalTrack === undefined || canonicalTrack !== trackId) {
      return {
        credit: 0,
        saved: false,
        saveError:
          canonicalTrack === undefined
            ? `Unknown lesson identity '${lessonId}' — the attempt was not recorded.`
            : `Track '${trackId}' does not match lesson ${lessonId}'s canonical track '${canonicalTrack}' — the attempt was not recorded.`,
      };
    }
    /* Inc376 (INC244-QA-02/03): reconcile any persistent unresolved
     * fence before reading identity — a same-ID retry must not
     * report saved:true off unreconciled durable bytes. */
    if (!reconcileUnresolved(PRACTICE_STATE_KEY)) {
      return {
        credit: 0,
        saved: false,
        saveError:
          "This device's stored practice record is unreconciled after an earlier interrupted save, so whether this attempt is recorded is uncertain. Reload and try again — the retry reconciles storage first.",
      };
    }
    const { envelope, records, storedLegacy } = readRawEnvelope();
    /* Increment 09 — attempt idempotency: the same attempt id
     * finalizing twice (double submit, remount, retry after a
     * confirmed save) is a no-op success — the event already
     * stands exactly once; no duplicate is appended and no second
     * credit can arise. */
    if (
      opts.attemptId &&
      records.some(
        (r) =>
          recordFinalized(r) &&
          r.attemptId === opts.attemptId &&
          recordLessonId(r) === lessonId &&
          recordCanonicalTrack(r, lessonId) !== null,
      )
    ) {
      return { credit: 0, saved: true, saveError: null };
    }
    const legacy = resolveLegacy(storedLegacy, /* persist */ false);
    const credit = creditedLessonIds(records).has(lessonId) ? 0 : 1;
    const event: PracticeEvent = {
      type: "finalized",
      lessonId,
      trackId,
      credit,
      serverVerified: false,
      credentialAward: false,
      at: new Date().toISOString(),
      learnerKey: PRACTICE_STATE_KEY,
      ...(opts.attemptId ? { attemptId: opts.attemptId } : {}),
      ...(opts.contentVersion ? { contentVersion: opts.contentVersion } : {}),
    };
    const next: RawRecord = { ...envelope, events: [...records, event] };
    if (legacy) next.legacy = legacy;
    else delete next.legacy;
    const verdict = persistEnvelopeVerdict(next);
    if (verdict !== "VERIFIED_SAVED") {
      return {
        credit: 0,
        saved: false,
        saveError:
          verdict === "UNKNOWN"
            ? "Whether this attempt was recorded on this device is uncertain — storage could not be verified after the save. Reload to see what is actually recorded, then retry; the retry reconciles storage first and will not double-count."
            : "This device's storage refused the write (unavailable or full). The attempt was not recorded.",
      };
    }
    if (legacy) {
      /* The write above made the legacy record durable; the scalar
       * may now be removed — but only when the durable record
       * covers its full value. */
      const scalarNow = readLegacyScalar();
      if (scalarNow !== null && legacy.value >= scalarNow) removeLegacyScalarQuietly();
    }
    return { credit, saved: true, saveError: null };
  } catch (err) {
    return {
      credit: 0,
      saved: false,
      saveError: `The practice record could not be saved on this device (${err instanceof Error ? err.message : "unknown error"}). The attempt was not recorded.`,
    };
  }
}

/**
 * Total practice XP: the preserved legacy balance (counted once,
 * labeled legacy — it is history, not new credit) plus the event
 * credits (exactly 1 per credited lesson, 0 per replay).
 */
export function practiceXp(state: PracticeState): number {
  return (
    (state.legacy?.value ?? 0) +
    state.events.reduce((sum, e) => sum + (e.credit ?? 0), 0)
  );
}

/** The legacy portion of the total, for honest labeling (0 if none). */
export function legacyXp(state: PracticeState): number {
  return state.legacy?.value ?? 0;
}

/** Lessons with at least one finalized attempt, by lessonId. */
export function finalizedLessons(state: PracticeState): Map<string, { credit: number; attempts: number }> {
  const map = new Map<string, { credit: number; attempts: number }>();
  for (const e of state.events) {
    const cur = map.get(e.lessonId) ?? { credit: 0, attempts: 0 };
    cur.credit += e.credit ?? 0;
    cur.attempts += 1;
    map.set(e.lessonId, cur);
  }
  return map;
}

/* ------------------------------------------------------------------ */
/* Increment 17 — flashcard study session + practice summary.         */
/*                                                                    */
/* Flashcard known / still-learning marks live in THIS store's        */
/* envelope (flashcardMarks), beside events/practiceDetails — no      */
/* second tracking system. A mark is the learner's own self-report    */
/* on this device: it grants no credit, carries no score, and keeps  */
/* serverVerified: false / credentialAward: false. The latest mark   */
/* per card wins; earlier marks stay in the envelope as history.     */
/* ------------------------------------------------------------------ */

export type FlashcardMarkValue = "known" | "unknown";

export interface FlashcardMark {
  registryId: string;
  trackId: string;
  lessonId?: string;
  mark: FlashcardMarkValue;
  at: string;
  serverVerified: false;
  credentialAward: false;
}

export interface FlashcardMarkResult {
  saved: boolean;
  /** Three-way durable verdict (Inc355): VERIFIED_SAVED only
   *  when exact-match readback proved the mark durable;
   *  VERIFIED_ROLLBACK when prior bytes provably stand;
   *  UNKNOWN when durable state is genuinely uncertain and
   *  must be surfaced as such, never as "not recorded". */
  verdict: PersistVerdict;
  saveError: string | null;
}

const CANONICAL_TRACK_IDS = new Set(CANONICAL_TRACK_BY_LESSON.values());

function normalizeFlashcardMarks(records: RawRecord[]): FlashcardMark[] {
  const marks: FlashcardMark[] = [];
  for (const r of records) {
    if (
      typeof r.registryId !== "string" || r.registryId.length === 0 ||
      typeof r.trackId !== "string" || !CANONICAL_TRACK_IDS.has(r.trackId) ||
      (r.mark !== "known" && r.mark !== "unknown")
    ) continue;
    marks.push({
      registryId: r.registryId,
      trackId: r.trackId,
      ...(typeof r.lessonId === "string" && r.lessonId.length > 0
        ? { lessonId: r.lessonId }
        : {}),
      mark: r.mark,
      at: typeof r.at === "string" ? r.at : "",
      serverVerified: false,
      credentialAward: false,
    });
  }
  return marks;
}

/** Every recorded mark, in stored order (history included). */
export function loadFlashcardMarks(): FlashcardMark[] {
  try {
    return normalizeFlashcardMarks(readRawEnvelope().flashcardMarks);
  } catch {
    return [];
  }
}

/** The current mark per card: the latest recorded mark wins. */
export function currentFlashcardMarks(
  marks: FlashcardMark[] = loadFlashcardMarks(),
): Map<string, FlashcardMarkValue> {
  const current = new Map<string, FlashcardMarkValue>();
  for (const m of marks) current.set(m.registryId, m.mark);
  return current;
}

export function recordFlashcardMark(input: {
  registryId: string;
  trackId: string;
  lessonId?: string;
  mark: FlashcardMarkValue;
}): FlashcardMarkResult {
  try {
    if (!input.registryId) {
      return { saved: false, verdict: "VERIFIED_ROLLBACK", saveError: "The flashcard has no registry identity — the mark was not recorded." };
    }
    if (input.mark !== "known" && input.mark !== "unknown") {
      return { saved: false, verdict: "VERIFIED_ROLLBACK", saveError: "A flashcard mark is 'known' or 'unknown' — the mark was not recorded." };
    }
    if (!CANONICAL_TRACK_IDS.has(input.trackId)) {
      return {
        saved: false,
        verdict: "VERIFIED_ROLLBACK",
        saveError: `Unknown academy identity '${input.trackId}' — the flashcard mark was not recorded.`,
      };
    }
    if (input.lessonId !== undefined) {
      const canonicalTrack = CANONICAL_TRACK_BY_LESSON.get(input.lessonId);
      if (canonicalTrack === undefined || canonicalTrack !== input.trackId) {
        return {
          saved: false,
          verdict: "VERIFIED_ROLLBACK",
          saveError:
            canonicalTrack === undefined
              ? `Unknown lesson identity '${input.lessonId}' — the flashcard mark was not recorded.`
              : `Track '${input.trackId}' does not match lesson ${input.lessonId}'s canonical track '${canonicalTrack}' — the flashcard mark was not recorded.`,
        };
      }
    }
    /* Inc378 (Inc355 compound): reconcile the persistent fence
     * BEFORE reading — a healed retry after UNKNOWN must not build
     * on the landed-but-unverified mark and append a duplicate row,
     * nor leave a null-prev marker standing. */
    if (!reconcileUnresolved(PRACTICE_STATE_KEY)) {
      return {
        saved: false,
        verdict: "UNKNOWN",
        saveError:
          "This device's stored practice record is unreconciled after an earlier interrupted save, so whether the mark is recorded is uncertain. Reload, then mark again — the retry reconciles first and will not duplicate the mark.",
      };
    }
    const { envelope, records, flashcardMarks } = readRawEnvelope();
    const record: FlashcardMark = {
      registryId: input.registryId,
      trackId: input.trackId,
      ...(input.lessonId ? { lessonId: input.lessonId } : {}),
      mark: input.mark,
      at: new Date().toISOString(),
      serverVerified: false,
      credentialAward: false,
    };
    const next: RawRecord = {
      ...envelope,
      events: records,
      flashcardMarks: [...flashcardMarks, record as unknown as RawRecord],
    };
    const verdict = persistEnvelopeVerdict(next);
    if (verdict !== "VERIFIED_SAVED") {
      return {
        saved: false,
        verdict,
        saveError:
          verdict === "UNKNOWN"
            ? "This device's storage could not verify the flashcard-mark write, so whether the mark is recorded is uncertain. Reload this page to see what is actually saved, then mark the card again — the retry reconciles storage first and will not duplicate the mark."
            : "This device's storage refused the flashcard-mark write (unavailable or full). The mark was not recorded.",
      };
    }
    return { saved: true, verdict, saveError: null };
  } catch (err) {
    return {
      saved: false,
      verdict: "UNKNOWN",
      saveError: `The flashcard mark could not be verified as saved on this device (${err instanceof Error ? err.message : "unknown error"}).`,
    };
  }
}

/**
 * A shuffled copy of a deck's card identities (Fisher–Yates).
 * Pure and seedable so the journey battery can prove it is a true
 * permutation; the face passes a fresh random seed per shuffle.
 * The input order is never mutated — "reset order" restores it.
 */
export function shuffledFlashcardOrder<T>(cards: readonly T[], seed: number): T[] {
  const order = [...cards];
  let state = (Math.floor(Math.abs(seed)) || 1) >>> 0;
  const next = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export interface FlashcardSessionSummary {
  total: number;
  known: number;
  unknown: number;
  unmarked: number;
  /** Cards currently marked still-learning, in deck order. */
  unknownIds: string[];
}

export function flashcardSessionSummary(
  registryIds: readonly string[],
  current: Map<string, FlashcardMarkValue>,
): FlashcardSessionSummary {
  let known = 0;
  const unknownIds: string[] = [];
  for (const id of registryIds) {
    const mark = current.get(id);
    if (mark === "known") known += 1;
    else if (mark === "unknown") unknownIds.push(id);
  }
  return {
    total: registryIds.length,
    known,
    unknown: unknownIds.length,
    unmarked: registryIds.length - known - unknownIds.length,
    unknownIds,
  };
}

/**
 * Increment 17 — practice session summary. Counts only, in words
 * and numbers: no percentage, no score (the Passport's standing
 * rule). Unanswered items are neither correct nor missed. Missed
 * items surface by registryId ONLY — the Miss Journal's ruled
 * shape references a missed item by its id, never a copied stem,
 * and entries are the member's own words: this summary writes
 * nothing to the journal, it only points at the candidates.
 */
export interface PracticeSessionSummary {
  total: number;
  answered: number;
  correct: number;
  unanswered: number;
  /** Answered items that missed their bound key, in face order. */
  missedIds: string[];
  /**
   * The first missed ids up to the journal's per-session cap
   * (MISS_JOURNAL_SESSION_CAP in lib/miss-journal.ts — the caller
   * passes the ruled value; 3 is its current ruling).
   */
  missJournalCandidateIds: string[];
}

export function practiceSessionSummary(
  items: readonly { registryId: string; correctIndex: number }[],
  answers: Record<string, number>,
  missJournalCap = 3,
): PracticeSessionSummary {
  let answered = 0;
  let correct = 0;
  const missedIds: string[] = [];
  for (const item of items) {
    const picked = answers[item.registryId];
    if (picked === undefined) continue;
    answered += 1;
    if (picked === item.correctIndex) correct += 1;
    else missedIds.push(item.registryId);
  }
  const cap = Math.max(0, Math.floor(missJournalCap));
  return {
    total: items.length,
    answered,
    correct,
    unanswered: items.length - answered,
    missedIds,
    missJournalCandidateIds: missedIds.slice(0, cap),
  };
}

export { EMPTY as EMPTY_PRACTICE_STATE };
