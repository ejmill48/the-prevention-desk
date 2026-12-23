"use client";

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
 * The storage key is read from the candidate registry's own
 * careerPassportBoundary. (The JSON is imported by relative path —
 * not the @/ alias — so this module also compiles standalone for
 * the Node test harness, the repo's bundle-refunds-unit pattern.)
 */
import registryJson from "../data/canonical/canonical-registry.json";

export const PRACTICE_STATE_KEY: string = (
  registryJson as unknown as {
    careerPassportBoundary: { key: string };
  }
).careerPassportBoundary.key;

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
  const raw = safeGet(PRACTICE_STATE_KEY);
  if (!raw) return { envelope: {}, records: [], practiceDetails: [], storedLegacy: null };
  try {
    const parsed = JSON.parse(raw) as RawRecord;
    const records = Array.isArray(parsed.events)
      ? (parsed.events as RawRecord[])
      : [];
    const practiceDetails = Array.isArray(parsed.practiceDetails)
      ? (parsed.practiceDetails as RawRecord[])
      : [];
    const legacy =
      parsed.legacy &&
      typeof parsed.legacy === "object" &&
      typeof (parsed.legacy as RawRecord).value === "number" &&
      Number.isFinite((parsed.legacy as RawRecord).value as number)
        ? (parsed.legacy as LegacyBalance)
        : null;
    return { envelope: parsed, records, practiceDetails, storedLegacy: legacy };
  } catch {
    return { envelope: {}, records: [], practiceDetails: [], storedLegacy: null };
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
 * Persist an envelope in ONE setItem (atomic: it either lands whole
 * or not at all). Returns true on success. Dispatches the same-tab
 * change event only after a successful write.
 */
function persistEnvelope(envelope: RawRecord): boolean {
  try {
    window.localStorage.setItem(PRACTICE_STATE_KEY, JSON.stringify(envelope));
  } catch {
    return false;
  }
  try {
    window.dispatchEvent(new Event("pd-practice-state"));
  } catch {
    /* the write landed; a missing UI refresh is not a save failure */
  }
  return true;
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
    const claim = recordCreditClaim(r);
    if (claim === null || claim >= 1) credited.add(lessonId);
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
    const claim = recordCreditClaim(r);
    const establishes = credited.has(lessonId) && !creditSpent.has(lessonId) && claim !== 0;
    if (establishes) creditSpent.add(lessonId);
    events.push({
      type: "finalized",
      lessonId,
      trackId: typeof r.trackId === "string" ? r.trackId : "",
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
    if (!persistEnvelope(next)) {
      return {
        saved: false,
        saveError:
          "This device's storage refused the practice-detail write (unavailable or full). The remediation detail was not recorded.",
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

const CANONICAL_TRACK_BY_LESSON = new Map(
  (registryJson as unknown as { lessons: { lessonId: string; trackId: string }[] }).lessons.map(
    (l) => [l.lessonId, l.trackId] as const,
  ),
);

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
    const { envelope, records, storedLegacy } = readRawEnvelope();
    /* Increment 09 — attempt idempotency: the same attempt id
     * finalizing twice (double submit, remount, retry after a
     * confirmed save) is a no-op success — the event already
     * stands exactly once; no duplicate is appended and no second
     * credit can arise. */
    if (
      opts.attemptId &&
      records.some((r) => recordFinalized(r) && r.attemptId === opts.attemptId && recordLessonId(r) === lessonId)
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
    if (!persistEnvelope(next)) {
      return {
        credit,
        saved: false,
        saveError:
          "This device's storage refused the write (unavailable or full). The attempt was not recorded.",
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

export { EMPTY as EMPTY_PRACTICE_STATE };
