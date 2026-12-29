import { createHash } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import type { AttemptRecord, CertSlug, Entitlement, ExamRunState, ExamRunStateRecord, ExportRequestRecord, GradeMarkRecord, GradeResult, GrantRecord, MemberApplicationEntry, MemberApplicationRecord, MemberDateEntry, MemberDateRecord, MemberFileEntry, MemberFileRecord, OrderRecord, PilotItemStat, PilotResponseRecord, Profile, QuestionFlagRecord, RecordingConsentRecord, RecordingRecord } from "./types";
import type { CorrectionReportRecord } from "./corrections";
import {
  MISS_JOURNAL_SESSION_CAP,
  missJournalRetryDueAt,
  type MissJournalEntry,
} from "./miss-journal";
import { editionYearOfSlug } from "./editions";
import { sanitizeBaselines, sanitizeExamEditions } from "./memberdata";
import {
  activeEntitlements,
  diagnosticSlugForEdition,
  isActive,
  isPlusCarryingSlug,
  ladderRung,
  retiredPlus10Fence,
  tdSeatDiscountFence,
  type DiagnosticEdition,
} from "./entitlements";
import { appendReconciliationEvent } from "./discount-codes.server";
import { captureRefundClassification } from "./refund-class.server";
import type { RefundClass } from "./refund-class";
import { coveringSlug } from "./library";
import { isCfiSaleFenced, productBySlug } from "./products";
import {
  BYOB_HELD_STATUS,
  byobPickCount,
  isByobSlug,
  validateByobPicks,
  type ByobPickVerdict,
} from "./byob";
import { giftClaimWindowExpired, giftRefundLockout } from "./gifts";
import { devHashPassword, newId, type Store, type UserRecord } from "./store";
import { supabaseConfigured } from "./auth.supabase";
import { deriveAccountKind, type AccountKind } from "./teen-account";
import { buildOrderBlockedParentMail, sendTeenMail } from "./teen-account-mail.server";
import {
  entitlementFromRow,
  listEntitlementsAdmin,
  supabaseAdmin,
  supabaseAdminConfigured,
} from "./supabase.server";
import { assignVoucherForGrant, grantKeyFor, releaseVoucherForOrder } from "./vouchers.server";
import {
  assignComponentCodeForGrant,
  releaseComponentCodesForOrder,
} from "./component-codes.server";
import type { CareerResumeRecord, CareerReviewRecord, PracticeSubmissionRecord } from "./career";
// Type-only (erased at runtime): the Get Hired record shapes live in
// the seam module, lib/gethired.server.ts, which imports DevFileStore
// from here as a value — a type import back is the one direction that
// cannot create a runtime cycle.
import type { GhInterviewRecord, GhLetterRecord, GhRunRecord, GhUnlockRecord } from "./gethired.server";
import type { BackgroundPacketRecord } from "./packet";
import type {
  CollectionItemRecord,
  CollectionRecord,
  CrewMemberRecord,
  CrewRecord,
} from "./collections";

/**
 * Server-side dev store: the same Store interface over a JSON file
 * (webapp/.devdb.json). Used ONLY by route handlers — the Lemon Squeezy
 * webhook grants through it, and /api/dev/register mirrors browser signups
 * into it so a webhook can find "a matching dev user".
 *
 * The webhook entry points (grantForOrder / revokeForOrder below) dispatch
 * on mode: with Supabase configured they write to Postgres through the
 * service role (lib/supabase.server.ts) — that is the production money
 * chain. The JSON file path runs only while Supabase env vars are absent.
 */

interface DbShape {
  users: UserRecord[];
  profiles: Record<string, Profile>;
  entitlements: Record<string, Entitlement[]>;
  orders: OrderRecord[];
  attempts: AttemptRecord[];
  questionFlags: QuestionFlagRecord[];
  /** Content-error reports (Hour 87; migration 0063's dev face):
   *  the corrections intake's rows — queue heads + folded filings
   *  + closed records. Reporter keys live here in triage only;
   *  account deletion ANONYMIZES a member's rows (the disposition
   *  record stands, the identity leaves) rather than deleting
   *  them — see the purge below. */
  correctionReports: CorrectionReportRecord[];
  /** Miss journal entries (Hour 111; migration 0065's dev face):
   *  the member's private practice journal — owner-keyed, read by
   *  exactly one seam (lib/miss-journal.server.ts), and PURGED
   *  whole on account deletion (privacy absolute: nothing outside
   *  the member's account depends on a journal row, so there is
   *  no anonymized retention here — the deliberate contrast with
   *  correctionReports above). */
  missJournalEntries: MissJournalEntry[];
  /** The Notebook is NOT here: device-first by Eric's ruling
   *  (Nov 4, 2026) — the Notebook lives on the member's device
   *  (lib/notebook.ts) and the Desk holds no Notebook store, so
   *  this dev database carries no notebook collection and
   *  account deletion has no notebook rows to purge. */
  runStates: ExamRunStateRecord[];
  /** RC-1 (migration 0010's dev face): durable grade marks, keyed by
   *  (userId, submissionId) — deliberately NOT part of the run record,
   *  so consuming a run can never burn the mark that dedupes its
   *  submission's retry. */
  gradeMarks: GradeMarkRecord[];
  /** Rank 8 (migration 0009's dev faces): per-account library
   *  favorites (userId → item keys, insertion order) and
   *  member-entered career dates. */
  favorites: Record<string, string[]>;
  memberDates: MemberDateRecord[];
  /** Ops grant records (the dev face of migration 0012's ops_grants):
   *  one row per non-purchase grant run — the audit trail that lets the
   *  sales ledger prove a comp was never revenue. */
  grants: GrantRecord[];
  /** Career tools (Career Path Deep Build 2026-10-19; migration 0017's
   *  dev faces): the member's private resume document (one per account),
   *  their saved resume reviews, and their practice-application
   *  submissions with the rubric's verdicts. Member-private career
   *  content — owner-keyed exactly as the Postgres tables are, deleted
   *  with the account, never read by any other feature. */
  careerResumes: Record<string, CareerResumeRecord>;
  careerReviews: CareerReviewRecord[];
  practiceApplications: PracticeSubmissionRecord[];
  /** Get Hired (migration 0026's dev faces; branch 0018): PRACTICE
   *  runs, Desk-inbox letters, scored interviews, and consumable
   *  unlock tokens. Member-private career content — owner-keyed
   *  exactly as the Postgres tables are, deleted with the account,
   *  never read by any other feature. */
  getHiredRuns: GhRunRecord[];
  getHiredLetters: GhLetterRecord[];
  getHiredInterviews: GhInterviewRecord[];
  getHiredUnlocks: GhUnlockRecord[];
  /** Background Packet Builder (2026-10-19; migration 0019's dev
   *  face): the member's real personal-history packet document (one
   *  per account) — the most sensitive class the Desk holds. Member-
   *  private, owner-keyed exactly as the Postgres table is, deleted
   *  with the account, never read by any other feature. */
  backgroundPackets: Record<string, BackgroundPacketRecord>;
  /** Own-data export requests (Phase 2 Lane C; migration 0021's dev
   *  face): one record per request initiation. The record is who +
   *  when + status only — never a data payload. Deleted with the
   *  account like every other member-private row. */
  exportRequests: ExportRequestRecord[];
  /** G-13 PLUS founding-rate renewal locks (migration 0030's dev face):
   * one record per minted lock; the pure rules live in
   * lib/plus-rate-lock.ts. Dormant until PLUS_RATE_LOCK_ENABLED=1 and
   * Eric's pass on the mechanic — no copy prints the promise before it. */
  plusRateLocks: import("./plus-rate-lock").RateLock[];
  /** Crew-shared collections (FORK-3, Oct 21, 2026; migration 0022's
   *  dev faces): crews materialized from Crew purchases, their
   *  memberships, and the pointer+note collections shared inside one
   *  crew. Pointers + member-authored notes only — no content field
   *  exists in these shapes (lib/collections.ts). */
  crews: CrewRecord[];
  crewMembers: CrewMemberRecord[];
  collections: CollectionRecord[];
  collectionItems: CollectionItemRecord[];
  /** Professional record applications (Package 5 P2; migration
   *  0025's dev face): the member's private application tracker rows.
   *  Owner-keyed exactly as the Postgres table is, deleted with the
   *  account, never read by any entitlement / Bridge / department
   *  code (ED-10 separation). Story + goal live on the profile row. */
  applications: MemberApplicationRecord[];
  /** Professional record files (Package 5 P3; migration 0028's dev
   *  face): metadata for the member's photo + vault documents. The
   *  BYTES live beside the dev DB under member-files/<userId>/ (the
   *  dev bucket); these rows are its listing. Owner-keyed, deleted
   *  with the account, ED-10 separated like every enrichment row. */
  memberFiles: MemberFileRecord[];
  /** EMT pilot (field-test) items (seat ruling, Oct 27, 2026;
   *  migration 0050's dev faces): per-item accumulated evidence
   *  keyed by TRUE pool id, plus the per-response rows the aggregate
   *  is built from (the production trigger's twin). NOT member-
   *  private content — item statistics over anonymous-in-aggregate
   *  responses; the response rows carry userId only as provenance,
   *  are never rendered to members, and are not deleted with an
   *  account (the evidence is the item's, not the member's). */
  pilotStats: Record<string, PilotItemStat>;
  pilotResponses: PilotResponseRecord[];
  /** Interview recordings (AI Oral Board, practice door; D-OB-1,
   *  Oct 27, 2026; migration 0031's dev faces): the metadata rows
   *  for the member's recorded practice answers. The BYTES live
   *  beside the dev DB under career-recordings/<userId>/recordings/
   *  (the dev bucket); these rows are its listing. The consent
   *  stamps key by user. Owner-keyed, deleted with the account —
   *  recordings are R-5 data (life of account; per-recording delete
   *  removes audio + transcript + coaching together), ED-10
   *  separated: never read by entitlement gates or scoring. */
  recordings: RecordingRecord[];
  recordingConsents: Record<string, RecordingConsentRecord>;
}

// PD_DEVDB_DIR lets test batteries run against a per-run isolated store
// directory (harness hygiene, V-2 lineage); unset it resolves exactly as
// before — the server cwd (webapp/.devdb.json).
const DB_PATH = path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), ".devdb.json");
const EMPTY: DbShape = { users: [], profiles: {}, entitlements: {}, orders: [], attempts: [], questionFlags: [], correctionReports: [], missJournalEntries: [], runStates: [], gradeMarks: [], favorites: {}, memberDates: [], grants: [], careerResumes: {}, careerReviews: [], practiceApplications: [], getHiredRuns: [], getHiredLetters: [], getHiredInterviews: [], getHiredUnlocks: [], backgroundPackets: {}, exportRequests: [], plusRateLocks: [], crews: [], crewMembers: [], collections: [], collectionItems: [], applications: [], memberFiles: [], pilotStats: {}, pilotResponses: [], recordings: [], recordingConsents: {} };

let cache: DbShape | null = null;

/**
 * Fingerprint (sha256) of the exact file bytes the cache was loaded from
 * or last persisted as; NO_FILE when the committed state is "no file".
 * The cache is loaded once and never re-read, so without revalidation a
 * process whose file was replaced underneath it (a test battery
 * re-seeding, a second server on the same tree) keeps mutating and
 * reporting a state the file no longer holds — V-2: a lingering server
 * answered a deletion with 0/0/0 counters while its wholesale persist
 * made the disk look correct. The account-deletion path revalidates
 * against this fingerprint before it computes anything (see
 * refreshDevStoreIfFileChanged below and lib/account.server.ts).
 */
let cacheFingerprint: string | null = null;
/**
 * C9: the exact bytes of the last committed state, kept beside the
 * fingerprint so a failed persist can restore them. `undefined`
 * means the committed bytes are UNKNOWN (the load failed for a
 * non-ENOENT reason — loadUnavailable): persist failures then report
 * failure WITHOUT rolling back, because there is no known-good base
 * to roll back to. `null` is the known committed "no file" state.
 */
let lastCommittedRaw: string | null | undefined = undefined;
const NO_FILE = "no-file";
function fingerprint(raw: string | null): string {
  return raw === null ? NO_FILE : createHash("sha256").update(raw).digest("hex");
}
function freshEmpty(): DbShape {
  return {
    users: [], profiles: {}, entitlements: {}, orders: [], attempts: [],
    questionFlags: [], correctionReports: [], missJournalEntries: [], runStates: [], gradeMarks: [], favorites: {}, memberDates: [],
    grants: [], careerResumes: {}, careerReviews: [], practiceApplications: [],
    getHiredRuns: [], getHiredLetters: [], getHiredInterviews: [], getHiredUnlocks: [],
    backgroundPackets: {}, exportRequests: [], plusRateLocks: [],
    crews: [], crewMembers: [], collections: [], collectionItems: [], applications: [], memberFiles: [],
    pilotStats: {}, pilotResponses: [], recordings: [], recordingConsents: {},
  };
}
function parseDb(raw: string): DbShape {
  const parsed = JSON.parse(raw) as Partial<DbShape>;
  // Shape-coerce: valid JSON with wrong-shaped fields (hand-edited file,
  // older format) must degrade to empty collections, not crash handlers
  // with "x.find is not a function" on the next request.
  return {
    users: Array.isArray(parsed.users) ? parsed.users : [],
    profiles:
      typeof parsed.profiles === "object" && parsed.profiles !== null ? parsed.profiles : {},
    entitlements:
      typeof parsed.entitlements === "object" && parsed.entitlements !== null
        ? parsed.entitlements
        : {},
    orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
    questionFlags: Array.isArray(parsed.questionFlags) ? parsed.questionFlags : [],
    correctionReports: Array.isArray(parsed.correctionReports) ? parsed.correctionReports : [],
    missJournalEntries: Array.isArray(parsed.missJournalEntries) ? parsed.missJournalEntries : [],
    runStates: Array.isArray(parsed.runStates) ? parsed.runStates : [],
    gradeMarks: Array.isArray(parsed.gradeMarks) ? parsed.gradeMarks : [],
    favorites:
      typeof parsed.favorites === "object" && parsed.favorites !== null ? parsed.favorites : {},
    memberDates: Array.isArray(parsed.memberDates) ? parsed.memberDates : [],
    grants: Array.isArray(parsed.grants) ? parsed.grants : [],
    careerResumes:
      typeof parsed.careerResumes === "object" && parsed.careerResumes !== null
        ? parsed.careerResumes
        : {},
    careerReviews: Array.isArray(parsed.careerReviews) ? parsed.careerReviews : [],
    practiceApplications: Array.isArray(parsed.practiceApplications)
      ? parsed.practiceApplications
      : [],
    getHiredRuns: Array.isArray(parsed.getHiredRuns) ? parsed.getHiredRuns : [],
    getHiredLetters: Array.isArray(parsed.getHiredLetters) ? parsed.getHiredLetters : [],
    getHiredInterviews: Array.isArray(parsed.getHiredInterviews) ? parsed.getHiredInterviews : [],
    getHiredUnlocks: Array.isArray(parsed.getHiredUnlocks) ? parsed.getHiredUnlocks : [],
    backgroundPackets:
      typeof parsed.backgroundPackets === "object" && parsed.backgroundPackets !== null
        ? parsed.backgroundPackets
        : {},
    exportRequests: Array.isArray(parsed.exportRequests) ? parsed.exportRequests : [],
    plusRateLocks: Array.isArray(parsed.plusRateLocks) ? parsed.plusRateLocks : [],
    crews: Array.isArray(parsed.crews) ? parsed.crews : [],
    crewMembers: Array.isArray(parsed.crewMembers) ? parsed.crewMembers : [],
    collections: Array.isArray(parsed.collections) ? parsed.collections : [],
    collectionItems: Array.isArray(parsed.collectionItems) ? parsed.collectionItems : [],
    applications: Array.isArray(parsed.applications) ? parsed.applications : [],
    memberFiles: Array.isArray(parsed.memberFiles) ? parsed.memberFiles : [],
    pilotStats:
      typeof parsed.pilotStats === "object" && parsed.pilotStats !== null ? parsed.pilotStats : {},
    pilotResponses: Array.isArray(parsed.pilotResponses) ? parsed.pilotResponses : [],
    recordings: Array.isArray(parsed.recordings) ? parsed.recordings : [],
    recordingConsents:
      typeof parsed.recordingConsents === "object" && parsed.recordingConsents !== null
        ? parsed.recordingConsents
        : {},
  };
}

/**
 * The in-flight first load, memoized (double-mint fix pass, Oct 19,
 * 2026). Every store discipline in this file — claimGradeMark,
 * consumeGetHiredUnlock, grantProfileUnlockIfAbsent — is stated as
 * "ONE synchronous section AFTER the store load", which presupposes
 * there is exactly ONE loaded store object in this process. Without
 * memoization that presupposition failed at cold start: N concurrent
 * first-touch requests each saw `cache === null`, each read and
 * parsed the file into its OWN DbShape, and mutations (and persists)
 * landed on divergent copies — one request could mint a row into a
 * copy another request's access count never saw. Memoizing the
 * in-flight promise makes every concurrent caller await the SAME
 * parse and share the SAME cache object, so the synchronous-section
 * guarantees actually hold from the very first request.
 */
let loadPromise: Promise<DbShape> | null = null;

/** Inc396 (Inc394 CAS cure): a non-ENOENT load failure (unreadable
 *  or unparseable dev file) is uncertainty, not absence. The run
 *  CAS path reads this flag and fails closed (503) instead of
 *  minting an identity against an unread standing row. */
let loadUnavailable = false;

async function load(): Promise<DbShape> {
  if (cache) return cache;
  if (!loadPromise) {
    loadPromise = (async () => {
      try {
        const raw = await fs.readFile(DB_PATH, "utf8");
        cache = parseDb(raw);
        cacheFingerprint = fingerprint(raw);
        lastCommittedRaw = raw;
      } catch (e) {
        if ((e as { code?: string })?.code === "ENOENT") {
          cache = { ...EMPTY };
          lastCommittedRaw = null;
        } else {
          loadUnavailable = true;
          cache = freshEmpty();
          lastCommittedRaw = undefined;
        }
        cacheFingerprint = fingerprint(null);
      }
      return cache;
    })();
  }
  return loadPromise;
}

let persistChain: Promise<boolean> = Promise.resolve(true);

/**
 * C9 cure (Inc396 split-verdict limb): persist REPORTS its outcome
 * and, on failure, restores the last committed state. The pre-cure
 * shape swallowed the write error (`catch {}` — "dev store degrades
 * to in-memory"), so a denied write left the cache ahead of the
 * durable file while callers reported success — Slappy2's actual-dev
 * gate caught a denied write returning "committed" with memory
 * changed and the durable original intact, and a full PUT answering
 * 200 with a fresh token over a write that never landed.
 *
 * The cured semantics: a persist either lands whole (the cache IS
 * the committed state; returns true) or fails (returns false, and
 * the cache is rolled back to the last committed bytes, so memory
 * never claims more than the disk holds). A mutation whose persist
 * fails is reverted with the rollback — including any not-yet-durable
 * mutation the failed snapshot carried; that is the honest price of
 * the whole-file shape, and it is strictly better than the silent
 * divergence it replaces. When the committed bytes are unknown
 * (loadUnavailable), no rollback is attempted — there is no
 * known-good base — but the failure is still reported.
 *
 * Inc411 (queued-write successor): that discard price was only
 * honest for the caller whose write failed. A CAS save queued
 * behind it had staged its mutation in the shared cache, was
 * discarded by the rollback, then wrote the restored baseline back
 * successfully and was told "committed" for a record that existed
 * nowhere (Slappy2 queued-fault re-grade, 2/4). The CAS path below
 * therefore no longer stages ahead of its slot — the whole
 * check + mutation + snapshot + write + rollback runs as ONE
 * queued unit on this chain, with in-slot revalidation and
 * commit-identity verification before "committed" is answered.
 * Non-CAS methods still stage in the shared cache and ignore the
 * persist boolean — that wider discard surface is a named
 * residual under option (i), NOT cured here and not to be reported
 * as whole-store durability.
 */
/**
 * C9 queued-write successor (Inc411, option (i) CAS-only): run one
 * unit as the next link of the persist chain. The chain itself only
 * carries ordering — each unit's own result travels on the returned
 * promise, and the next unit runs whether this one succeeded, failed,
 * or threw. Units must never call persist() or enqueue on this same
 * chain from inside their slot (that would deadlock behind
 * themselves); the CAS slot below writes through
 * writeCacheSnapshot() directly for exactly that reason.
 */
function enqueueOnPersistChain<T>(unit: () => Promise<T>): Promise<T> {
  const result = persistChain.then(unit, unit);
  persistChain = result.then(
    () => true,
    () => true,
  );
  return result;
}

/** Restore the cache to the last committed bytes (C9 rollback). No
 *  rollback when the committed bytes are unknown (loadUnavailable):
 *  there is no known-good base to roll back to. */
function rollbackToLastCommitted(): void {
  if (lastCommittedRaw === undefined) return;
  if (lastCommittedRaw === null) {
    cache = freshEmpty();
    return;
  }
  try {
    cache = parseDb(lastCommittedRaw);
  } catch {
    cache = freshEmpty();
  }
}

/**
 * Snapshot the cache and write it whole, inside the caller's chain
 * slot. On success the snapshot IS the committed state and its exact
 * bytes are returned (so a caller can verify its own commit identity
 * against what actually landed — Layer 2 of the Inc411 cure). On
 * failure the cache rolls back to the last committed bytes and null
 * is returned. Never enqueues: safe to call from inside a slot.
 */
async function writeCacheSnapshot(): Promise<string | null> {
  if (!cache) return lastCommittedRaw ?? null;
  try {
    const raw = JSON.stringify(cache, null, 1);
    await fs.writeFile(DB_PATH, raw, "utf8");
    cacheFingerprint = fingerprint(raw);
    lastCommittedRaw = raw;
    return raw;
  } catch {
    rollbackToLastCommitted();
    return null;
  }
}

/**
 * Inc411: token hashes of CAS records that were presented but never
 * committed (their write failed and rolled back, or their slot was
 * rejected). A queued save that validated against such a phantom
 * identity — the predecessor it expected never became durable — is
 * answered "unavailable" (503, no token; the client keeps the run
 * and may explicitly retry) rather than "superseded", which is
 * reserved for a standing record that is a newer COMMITTED identity
 * (Inc396 semantics). Bounded: oldest entries fall off; a hash that
 * falls off only changes a later 503 into a 409, never into a token.
 */
const neverCommittedTokenHashes = new Set<string>();
function noteCommitted(record: ExamRunStateRecord): void {
  // A hash noted as never-committed on an earlier rejected attempt
  // stops being a phantom the moment it actually commits.
  const tokenHash = record.runIdentity?.tokenHash;
  if (tokenHash) neverCommittedTokenHashes.delete(tokenHash);
}
function noteNeverCommitted(record: ExamRunStateRecord): void {
  const tokenHash = record.runIdentity?.tokenHash;
  if (!tokenHash) return;
  neverCommittedTokenHashes.add(tokenHash);
  if (neverCommittedTokenHashes.size > 1024) {
    const oldest = neverCommittedTokenHashes.values().next().value;
    if (oldest !== undefined) neverCommittedTokenHashes.delete(oldest);
  }
}

/**
 * Inc411 Layer 2 — commit-identity verification: does this exact
 * committed snapshot carry the caller's own record? Identity is
 * userId + cert + mode + runIdentity.tokenHash; for legacy/unbound
 * records with no identity, the exact serialized record must stand.
 * "committed" is only ever answered when this holds for the bytes
 * that actually landed (or already stood committed) — writing some
 * other state back successfully is not a commit of this mutation.
 */
function snapshotCarriesRecord(raw: string | null, record: ExamRunStateRecord): boolean {
  if (raw === null) return false;
  let standing: ExamRunStateRecord | undefined;
  try {
    standing = parseDb(raw).runStates.find(
      (r) => r.userId === record.userId && r.cert === record.cert && r.mode === record.mode,
    );
  } catch {
    return false;
  }
  if (!standing) return false;
  const tokenHash = record.runIdentity?.tokenHash;
  if (tokenHash) return standing.runIdentity?.tokenHash === tokenHash;
  return JSON.stringify(standing) === JSON.stringify(record);
}

async function persist(): Promise<boolean> {
  // Inc396: serialize whole-file writes through a chain, snapshotting
  // the cache at execution time, so a delayed persist can never land
  // after a newer one and revert the file to an older state.
  return enqueueOnPersistChain(async () => {
    if (!cache) return true;
    return (await writeCacheSnapshot()) !== null;
  });
}

/**
 * Revalidate the in-memory cache against the committed file: if the
 * file's bytes differ from what this cache was loaded from / persisted
 * as, the file wins and the cache is reloaded from it. Called at the
 * start of account deletion (lib/account.server.ts) so the deletion —
 * and the outcome counters tallied from its mutations — always
 * describes the committed state, never a stale process-local copy.
 * A torn read (a concurrent persist mid-write) keeps the existing
 * cache; the next revalidation retries.
 */
export async function refreshDevStoreIfFileChanged(): Promise<void> {
  if (!cache) {
    await load();
    return;
  }
  // Inc411: join the persist chain instead of racing it. Swapping
  // the cache object while a CAS slot is queued or writing would
  // orphan that slot's mutation (or resurrect a rolled-back one);
  // queued behind the chain, the refresh reads the file only after
  // every earlier write has settled, so fingerprint and cache agree
  // about what is committed. Callers (account deletion) never run
  // inside a chain slot, so this cannot deadlock.
  return enqueueOnPersistChain(async () => {
    let raw: string | null = null;
    try {
      raw = await fs.readFile(DB_PATH, "utf8");
    } catch {
      raw = null; // missing/unreadable file IS the committed "no file" state
    }
    if (fingerprint(raw) === cacheFingerprint) return;
    if (raw === null) {
      cache = freshEmpty();
      cacheFingerprint = fingerprint(null);
      lastCommittedRaw = null;
      return;
    }
    try {
      cache = parseDb(raw);
      cacheFingerprint = fingerprint(raw);
      lastCommittedRaw = raw;
    } catch {
      // torn read — keep the cache; do not destroy state on a guess
    }
  });
}

/** Inc396 CAS expected-value discriminator: the standing identity
 *  the writer validated against. tokenHash is the generation id —
 *  every new/reissue mints a fresh token. */
export type RunStateExpected =
  | { kind: "hash"; tokenHash: string }
  | { kind: "legacy" }
  | { kind: "absent" }
  | { kind: "any" };

export class DevFileStore implements Store {
  async createUser(
    email: string,
    password: string,
    displayName: string,
    targetCerts: CertSlug[] = [],
    interest: string | null = null,
    examDate: string | null = null,
    examEditions: Profile["examEditions"] = {},
  ): Promise<UserRecord> {
    const db = await load();
    const normalized = email.trim().toLowerCase();
    const existing = db.users.find((u) => u.email === normalized);
    if (existing) return existing; // mirror registration is idempotent
    const now = new Date().toISOString();
    const user: UserRecord = {
      id: newId("srv"),
      email: normalized,
      passwordHash: devHashPassword(password),
      createdAt: now,
    };
    db.users.push(user);
    db.profiles[user.id] = {
      id: user.id,
      email: normalized,
      displayName: displayName.trim(),
      targetCerts: [...targetCerts],
      interest,
      examDate: examDate || null,
      examEditions: sanitizeExamEditions(examEditions),
      baselines: {},
      creationSignalAt: null,
      createdAt: now,
      updatedAt: now,
    };
    await persist();
    return user;
  }

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const db = await load();
    return db.users.find((u) => u.email === email.trim().toLowerCase()) ?? null;
  }

  async verifyUser(email: string, password: string): Promise<UserRecord | null> {
    const user = await this.findUserByEmail(email);
    if (!user) return null;
    return user.passwordHash === devHashPassword(password) ? user : null;
  }

  async setPassword(email: string, newPassword: string): Promise<boolean> {
    const db = await load();
    const user = db.users.find((u) => u.email === email.trim().toLowerCase());
    if (!user) return false;
    user.passwordHash = devHashPassword(newPassword);
    await persist();
    return true;
  }

  /** Professional record (0025): return the profile row for this id,
   *  creating a minimal one when the dev session's id has none (the
   *  browser-local dev id and the /api/dev/register mirror id are
   *  different rows for one person — story/goal saves keyed by the
   *  session id must not fail for want of the mirror's row). */
  async ensureProfile(userId: string, email: string): Promise<Profile> {
    const db = await load();
    const found = db.profiles[userId];
    if (found) return found;
    const now = new Date().toISOString();
    const profile: Profile = {
      id: userId,
      email: email.trim().toLowerCase(),
      displayName: "",
      targetCerts: [],
      interest: null,
      examDate: null,
      examEditions: {},
      baselines: {},
      createdAt: now,
      updatedAt: now,
    };
    db.profiles[userId] = profile;
    await persist();
    return profile;
  }

  async getProfile(userId: string): Promise<Profile | null> {
    const db = await load();
    const found = db.profiles[userId] ?? null;
    return found
      ? {
          ...found,
          examDate: found.examDate ?? null,
          examEditions: sanitizeExamEditions(found.examEditions),
          baselines: sanitizeBaselines(found.baselines),
        }
      : null;
  }

  /** Profile resolution by email — the dev face of the store's
   *  by-id-then-by-email seam (the claim-heal buyer resolution in
   *  this file's Supabase paths): the browser-local dev id and the
   *  /api/dev/register mirror id are different rows for one
   *  person, so a caller holding the session's email can still
   *  reach the mirror's profile. Resolves through the users list
   *  first (the account of record), then any profile row carrying
   *  the address. Used by the welcome creation signal
   *  (lib/creation-signal.server.ts). */
  async getProfileByEmail(email: string): Promise<Profile | null> {
    const db = await load();
    const normalized = email.trim().toLowerCase();
    const user = db.users.find((u) => u.email === normalized);
    const found =
      (user ? db.profiles[user.id] : undefined) ??
      Object.values(db.profiles).find((p) => p.email === normalized) ??
      null;
    return found
      ? {
          ...found,
          examDate: found.examDate ?? null,
          examEditions: sanitizeExamEditions(found.examEditions),
          baselines: sanitizeBaselines(found.baselines),
        }
      : null;
  }

  /** Welcome creation signal (lib/creation-signal.server.ts): the
   *  dev face of migration 0054's atomic marker claim. After
   *  `load()` resolves, the unstamped check and the stamp run in
   *  ONE synchronous section with no await between them (the
   *  claimGradeMark pattern), so two in-flight claims in this
   *  process cannot both win — exactly one caller receives the
   *  stamped profile and emits; every other caller (a lost race,
   *  or the marker already standing) receives null. The stamp is
   *  never cleared here or anywhere: a failed emission after the
   *  claim is a hand-retry item, not a re-claim. */
  async claimCreationSignal(userId: string): Promise<Profile | null> {
    const db = await load();
    const profile = db.profiles[userId];
    if (!profile || profile.creationSignalAt) return null;
    profile.creationSignalAt = new Date().toISOString();
    await persist();
    return profile;
  }

  async updateProfile(
    userId: string,
    patch: {
      displayName?: string;
      targetCerts?: CertSlug[];
      examDate?: string | null;
      examEditions?: Profile["examEditions"];
      baselines?: Profile["baselines"];
      interest?: string | null;
      storyStarted?: string | null;
      storyNow?: string | null;
      storyHeaded?: string | null;
      storyWhy?: string | null;
      serviceType?: string | null;
      serviceYearsBand?: string | null;
      goalType?: string | null;
      goalCert?: string | null;
      goalStatement?: string | null;
      goalDate?: string | null;
      goalState?: string | null;
      /** Entries accumulation (Nov 7, 2026): full-array replace,
       *  written by lib/career-record.server.ts's append path. */
      storyEntries?: import("./types").StoryEntryRecord[];
      goalEntries?: import("./types").GoalEntryRecord[];
      /** Teen account model (migration 0062): the age record —
       *  written once, by the teen signup completion only. */
      birthMonth?: number | null;
      birthYear?: number | null;
    },
  ): Promise<Profile> {
    const db = await load();
    const current = db.profiles[userId];
    if (!current) throw new Error("Profile not found.");
    const next: Profile = {
      ...current,
      displayName: patch.displayName !== undefined ? patch.displayName.trim() : current.displayName,
      targetCerts: patch.targetCerts ?? current.targetCerts,
      examDate: patch.examDate !== undefined ? patch.examDate : (current.examDate ?? null),
      examEditions:
        patch.examEditions !== undefined
          ? sanitizeExamEditions(patch.examEditions)
          : sanitizeExamEditions(current.examEditions),
      baselines:
        patch.baselines !== undefined
          ? sanitizeBaselines(patch.baselines)
          : sanitizeBaselines(current.baselines),
      interest: patch.interest !== undefined ? patch.interest : current.interest,
      storyStarted: patch.storyStarted !== undefined ? patch.storyStarted : (current.storyStarted ?? null),
      storyNow: patch.storyNow !== undefined ? patch.storyNow : (current.storyNow ?? null),
      storyHeaded: patch.storyHeaded !== undefined ? patch.storyHeaded : (current.storyHeaded ?? null),
      storyWhy: patch.storyWhy !== undefined ? patch.storyWhy : (current.storyWhy ?? null),
      serviceType: patch.serviceType !== undefined ? patch.serviceType : (current.serviceType ?? null),
      serviceYearsBand:
        patch.serviceYearsBand !== undefined ? patch.serviceYearsBand : (current.serviceYearsBand ?? null),
      goalType: patch.goalType !== undefined ? patch.goalType : (current.goalType ?? null),
      goalCert: patch.goalCert !== undefined ? patch.goalCert : (current.goalCert ?? null),
      goalStatement: patch.goalStatement !== undefined ? patch.goalStatement : (current.goalStatement ?? null),
      goalDate: patch.goalDate !== undefined ? patch.goalDate : (current.goalDate ?? null),
      goalState: patch.goalState !== undefined ? patch.goalState : (current.goalState ?? null),
      storyEntries: patch.storyEntries !== undefined ? patch.storyEntries : current.storyEntries,
      goalEntries: patch.goalEntries !== undefined ? patch.goalEntries : current.goalEntries,
      birthMonth: patch.birthMonth !== undefined ? patch.birthMonth : (current.birthMonth ?? null),
      birthYear: patch.birthYear !== undefined ? patch.birthYear : (current.birthYear ?? null),
      updatedAt: new Date().toISOString(),
    };
    db.profiles[userId] = next;
    await persist();
    return next;
  }

  /** Persist one graded run (the dev face of public.attempts). Newest last;
   *  readers sort. Answers detail lives in the GradeResult review the
   *  client already received — the dev store keeps the diagnostic row,
   *  which is what the profile displays. */
  async recordAttempt(
    userId: string,
    result: GradeResult,
    durationSeconds: number | null = null,
    tag: import("./types").AttemptTag | null = null,
  ): Promise<AttemptRecord> {
    const db = await load();
    const record: AttemptRecord = {
      id: newId("att"),
      userId,
      cert: result.cert,
      mode: result.mode,
      total: result.total,
      correct: result.correct,
      pct: result.pct,
      scaledScore: result.scaledScore,
      domainScores: result.domains,
      bookSplit: result.bookSplit,
      createdAt: new Date().toISOString(),
      durationSeconds,
      // Bureau Console Stage 1: the F-1 tag from the one seam
      // (lib/attempts.server.ts). Null = untagged history posture.
      entitlementSource: tag?.source ?? null,
      seatId: tag?.seatId ?? null,
      orgId: tag?.orgId ?? null,
      orderRef: tag?.orderRef ?? null,
    };
    db.attempts.push(record);
    await persist();
    return record;
  }

  /* Rank 8 — library favorites + member dates (migration 0009's dev
   * faces). Favorites are catalog keys (validated at the route);
   * member dates are the member's own career dates. Both are
   * owner-keyed here exactly as the Postgres tables are. */

  async listFavorites(userId: string): Promise<string[]> {
    const db = await load();
    const keys = db.favorites[userId];
    return Array.isArray(keys) ? [...keys] : [];
  }

  async addFavorite(userId: string, itemKey: string): Promise<string[]> {
    const db = await load();
    const keys = Array.isArray(db.favorites[userId]) ? db.favorites[userId] : [];
    if (!keys.includes(itemKey)) keys.push(itemKey);
    db.favorites[userId] = keys;
    await persist();
    return [...keys];
  }

  async removeFavorite(userId: string, itemKey: string): Promise<string[]> {
    const db = await load();
    const keys = (Array.isArray(db.favorites[userId]) ? db.favorites[userId] : []).filter(
      (k) => k !== itemKey,
    );
    db.favorites[userId] = keys;
    await persist();
    return [...keys];
  }

  async listMemberDates(userId: string): Promise<MemberDateEntry[]> {
    const db = await load();
    return db.memberDates
      .filter((d) => d.userId === userId)
      .map(({ id, name, kind, date, issuer, credentialNumber, issuedDate, credentialKey }) => ({
        id,
        name,
        kind,
        date,
        issuer: issuer ?? null,
        credentialNumber: credentialNumber ?? null,
        issuedDate: issuedDate ?? null,
        credentialKey: credentialKey ?? null,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  async addMemberDate(
    userId: string,
    input: {
      name: string;
      kind: MemberDateEntry["kind"];
      date: string;
      issuer?: string | null;
      credentialNumber?: string | null;
      issuedDate?: string | null;
      credentialKey?: string | null;
    },
  ): Promise<MemberDateEntry> {
    const db = await load();
    const record: MemberDateRecord = {
      id: newId("mdate"),
      userId,
      name: input.name,
      kind: input.kind,
      date: input.date,
      issuer: input.issuer ?? null,
      credentialNumber: input.credentialNumber ?? null,
      issuedDate: input.issuedDate ?? null,
      credentialKey: input.credentialKey ?? null,
    };
    db.memberDates.push(record);
    await persist();
    const { id, name, kind, date, issuer, credentialNumber, issuedDate, credentialKey } = record;
    return { id, name, kind, date, issuer, credentialNumber, issuedDate, credentialKey };
  }

  /* Professional record applications (migration 0025's dev face).
   * Owner-keyed row operations; authorization is the caller's id
   * from the session, never a payload id. */

  async listApplications(userId: string): Promise<MemberApplicationEntry[]> {
    const db = await load();
    return db.applications
      .filter((a) => a.userId === userId)
      .map(({ userId: _owner, ...entry }) => { void _owner; return entry; }) // _owner omitted by the rest pattern
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async addApplication(
    userId: string,
    input: {
      department: string;
      position: string;
      appliedDate: string | null;
      status: string;
      nextStep: string;
      notes: string;
    },
  ): Promise<MemberApplicationEntry> {
    const db = await load();
    const now = new Date().toISOString();
    const record: MemberApplicationRecord = {
      id: newId("mapp"),
      userId,
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    db.applications.push(record);
    await persist();
    const { userId: _owner, ...entry } = record;
    void _owner; // omitted from the entry by the rest pattern above
    return entry;
  }

  async updateApplication(
    userId: string,
    id: string,
    input: {
      department: string;
      position: string;
      appliedDate: string | null;
      status: string;
      nextStep: string;
      notes: string;
    },
  ): Promise<MemberApplicationEntry | null> {
    const db = await load();
    const found = db.applications.find((a) => a.userId === userId && a.id === id);
    if (!found) return null;
    Object.assign(found, input, { updatedAt: new Date().toISOString() });
    await persist();
    const { userId: _owner, ...entry } = found;
    void _owner; // omitted from the entry by the rest pattern above
    return entry;
  }

  async deleteApplication(userId: string, id: string): Promise<boolean> {
    const db = await load();
    const before = db.applications.length;
    db.applications = db.applications.filter((a) => !(a.userId === userId && a.id === id));
    const removed = db.applications.length !== before;
    if (removed) await persist();
    return removed;
  }

  /* Professional record files (migration 0028's dev face) — the
   * metadata half of the ingestion seam in lib/member-files.server.ts.
   * The seam owns the bytes; these rows are the dev bucket's listing.
   * Owner-keyed exactly as the Postgres table is. */

  async listMemberFiles(userId: string): Promise<MemberFileRecord[]> {
    const db = await load();
    return db.memberFiles
      .filter((f) => f.userId === userId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async addMemberFile(record: MemberFileRecord): Promise<MemberFileEntry> {
    const db = await load();
    db.memberFiles.push(record);
    await persist();
    const { userId: _owner, storagePath: _path, ...entry } = record;
    void _owner; void _path; // omitted from the entry by the rest pattern above
    return entry;
  }

  async deleteMemberFile(userId: string, id: string): Promise<MemberFileRecord | null> {
    const db = await load();
    const found = db.memberFiles.find((f) => f.userId === userId && f.id === id) ?? null;
    if (!found) return null;
    db.memberFiles = db.memberFiles.filter((f) => f !== found);
    await persist();
    return found;
  }

  async deleteMemberFilesByKind(
    userId: string,
    kind: MemberFileRecord["kind"],
  ): Promise<MemberFileRecord[]> {
    const db = await load();
    const removed = db.memberFiles.filter((f) => f.userId === userId && f.kind === kind);
    if (removed.length) {
      db.memberFiles = db.memberFiles.filter((f) => !(f.userId === userId && f.kind === kind));
      await persist();
    }
    return removed;
  }

  /* Interview recordings (migration 0031's dev face) — the metadata
   * half of the seam in lib/recordings.server.ts. The seam owns the
   * bytes; these rows are the dev bucket's listing. Owner-keyed
   * exactly as the Postgres table is. */

  async listRecordings(userId: string): Promise<RecordingRecord[]> {
    const db = await load();
    return db.recordings
      .filter((r) => r.userId === userId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async addRecording(record: RecordingRecord): Promise<RecordingRecord> {
    const db = await load();
    db.recordings.push(record);
    await persist();
    return record;
  }

  /** Owner-keyed patch (transcript save · coaching attach): a row
   *  the caller doesn't own is indistinguishable from a missing
   *  one — the seam resolves identity, never the payload. */
  async updateRecording(
    userId: string,
    id: string,
    patch: Partial<RecordingRecord>,
  ): Promise<RecordingRecord | null> {
    const db = await load();
    const found = db.recordings.find((r) => r.userId === userId && r.id === id) ?? null;
    if (!found) return null;
    Object.assign(found, patch);
    await persist();
    return found;
  }

  async deleteRecording(userId: string, id: string): Promise<RecordingRecord | null> {
    const db = await load();
    const found = db.recordings.find((r) => r.userId === userId && r.id === id) ?? null;
    if (!found) return null;
    db.recordings = db.recordings.filter((r) => r !== found);
    await persist();
    return found;
  }

  async getRecordingConsent(userId: string): Promise<RecordingConsentRecord | null> {
    const db = await load();
    return db.recordingConsents[userId] ?? null;
  }

  async setRecordingConsent(record: RecordingConsentRecord): Promise<RecordingConsentRecord> {
    const db = await load();
    db.recordingConsents[record.userId] = record;
    await persist();
    return record;
  }

  /** Deletes only a row the caller owns — an id from another account
   *  is indistinguishable from a missing one. */
  async deleteMemberDate(userId: string, id: string): Promise<boolean> {
    const db = await load();
    const before = db.memberDates.length;
    db.memberDates = db.memberDates.filter((d) => !(d.userId === userId && d.id === id));
    const removed = db.memberDates.length !== before;
    if (removed) await persist();
    return removed;
  }

  /* Crew-shared collections (FORK-3; migration 0022's dev faces).
   * Crews + memberships are written ONLY by the seat-activation
   * helper (lib/collections.server.ts activateCrewSeat) — the dev
   * face of the runbook grant moment. Collections CRUD is keyed by
   * crew membership at the route/server layer, never by payload ids
   * alone; these store methods are dumb row operations, and every
   * authorization verdict lives in lib/collections.server.ts. */

  async listCrews(): Promise<CrewRecord[]> {
    const db = await load();
    return [...db.crews];
  }

  async getCrewByOrderId(sourceOrderId: string): Promise<CrewRecord | null> {
    const db = await load();
    return db.crews.find((c) => c.sourceOrderId === sourceOrderId) ?? null;
  }

  async getCrew(crewId: string): Promise<CrewRecord | null> {
    const db = await load();
    return db.crews.find((c) => c.id === crewId) ?? null;
  }

  async createCrew(record: CrewRecord): Promise<CrewRecord> {
    const db = await load();
    db.crews.push(record);
    await persist();
    return record;
  }

  async listCrewMembers(crewId?: string): Promise<CrewMemberRecord[]> {
    const db = await load();
    return crewId ? db.crewMembers.filter((m) => m.crewId === crewId) : [...db.crewMembers];
  }

  async addCrewMember(record: CrewMemberRecord): Promise<CrewMemberRecord> {
    const db = await load();
    const i = db.crewMembers.findIndex(
      (m) => m.crewId === record.crewId && m.userId === record.userId,
    );
    if (i >= 0) db.crewMembers[i] = { ...db.crewMembers[i], ...record };
    else db.crewMembers.push(record);
    await persist();
    return record;
  }

  async removeCrewMember(crewId: string, userId: string): Promise<boolean> {
    const db = await load();
    const before = db.crewMembers.length;
    db.crewMembers = db.crewMembers.filter((m) => !(m.crewId === crewId && m.userId === userId));
    const removed = db.crewMembers.length !== before;
    if (removed) await persist();
    return removed;
  }

  async listCollections(crewId?: string): Promise<CollectionRecord[]> {
    const db = await load();
    return crewId ? db.collections.filter((c) => c.crewId === crewId) : [...db.collections];
  }

  async getCollection(id: string): Promise<CollectionRecord | null> {
    const db = await load();
    return db.collections.find((c) => c.id === id) ?? null;
  }

  async createCollection(record: CollectionRecord): Promise<CollectionRecord> {
    const db = await load();
    db.collections.push(record);
    await persist();
    return record;
  }

  async updateCollection(
    id: string,
    patch: { title?: string },
  ): Promise<CollectionRecord | null> {
    const db = await load();
    const found = db.collections.find((c) => c.id === id);
    if (!found) return null;
    if (patch.title !== undefined) found.title = patch.title;
    found.updatedAt = new Date().toISOString();
    await persist();
    return found;
  }

  async deleteCollection(id: string): Promise<boolean> {
    const db = await load();
    const before = db.collections.length;
    db.collections = db.collections.filter((c) => c.id !== id);
    db.collectionItems = db.collectionItems.filter((i) => i.collectionId !== id);
    const removed = db.collections.length !== before;
    if (removed) await persist();
    return removed;
  }

  async listCollectionItems(collectionId: string): Promise<CollectionItemRecord[]> {
    const db = await load();
    return db.collectionItems
      .filter((i) => i.collectionId === collectionId)
      .sort((a, b) => a.sort - b.sort || a.createdAt.localeCompare(b.createdAt));
  }

  async getCollectionItem(id: string): Promise<CollectionItemRecord | null> {
    const db = await load();
    return db.collectionItems.find((i) => i.id === id) ?? null;
  }

  async addCollectionItem(record: CollectionItemRecord): Promise<CollectionItemRecord> {
    const db = await load();
    db.collectionItems.push(record);
    await persist();
    return record;
  }

  async updateCollectionItem(
    id: string,
    patch: { note?: string | null },
  ): Promise<CollectionItemRecord | null> {
    const db = await load();
    const found = db.collectionItems.find((i) => i.id === id);
    if (!found) return null;
    if (patch.note !== undefined) found.note = patch.note;
    found.updatedAt = new Date().toISOString();
    await persist();
    return found;
  }

  async removeCollectionItem(id: string): Promise<boolean> {
    const db = await load();
    const before = db.collectionItems.length;
    db.collectionItems = db.collectionItems.filter((i) => i.id !== id);
    const removed = db.collectionItems.length !== before;
    if (removed) await persist();
    return removed;
  }

  /* Career tools (migration 0017's dev faces) — the member's private
   * resume document, saved reviews, and practice-application
   * submissions. Owner-keyed; the caller's id comes from the session,
   * never from a payload. Document text is never logged here. */

  async getCareerResume(userId: string): Promise<CareerResumeRecord | null> {
    const db = await load();
    return db.careerResumes[userId] ?? null;
  }

  async saveCareerResume(record: CareerResumeRecord): Promise<void> {
    const db = await load();
    db.careerResumes[record.userId] = record;
    await persist();
  }

  async deleteCareerResume(userId: string): Promise<boolean> {
    const db = await load();
    if (!db.careerResumes[userId]) return false;
    delete db.careerResumes[userId];
    await persist();
    return true;
  }

  /* Background Packet Builder (migration 0019's dev face) — the
   * member's real personal-history packet document. Owner-keyed; the
   * caller's id comes from the session, never from a payload. Packet
   * text is never logged here. */

  async getBackgroundPacket(userId: string): Promise<BackgroundPacketRecord | null> {
    const db = await load();
    return db.backgroundPackets[userId] ?? null;
  }

  async saveBackgroundPacket(record: BackgroundPacketRecord): Promise<void> {
    const db = await load();
    db.backgroundPackets[record.userId] = record;
    await persist();
  }

  async deleteBackgroundPacket(userId: string): Promise<boolean> {
    const db = await load();
    if (!db.backgroundPackets[userId]) return false;
    delete db.backgroundPackets[userId];
    await persist();
    return true;
  }

  /* Own-data export requests (migration 0021's dev face) — request
   * records only (who + when + status), never a data payload.
   * Owner-keyed; the caller's id comes from the session. */

  async addExportRequest(record: ExportRequestRecord): Promise<void> {
    const db = await load();
    db.exportRequests.push(record);
    await persist();
  }

  async latestExportRequest(userId: string): Promise<ExportRequestRecord | null> {
    const db = await load();
    const mine = db.exportRequests.filter((r) => r.userId === userId);
    return mine.length ? mine[mine.length - 1] : null;
  }

  async addCareerReview(record: CareerReviewRecord): Promise<void> {
    const db = await load();
    db.careerReviews.push(record);
    await persist();
  }

  async listCareerReviews(userId: string): Promise<CareerReviewRecord[]> {
    const db = await load();
    return db.careerReviews
      .filter((r) => r.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async addPracticeSubmission(record: PracticeSubmissionRecord): Promise<void> {
    const db = await load();
    db.practiceApplications.push(record);
    await persist();
  }

  async listPracticeSubmissions(userId: string): Promise<PracticeSubmissionRecord[]> {
    const db = await load();
    return db.practiceApplications
      .filter((r) => r.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  /* Get Hired (migration 0018's dev faces) — PRACTICE runs, letters,
   * interviews, and consumable unlock tokens. Owner-keyed; the
   * caller's id comes from the session, never from a payload.
   * Document text is never logged here. */

  /** Terminal statuses (0018's partial-unique-index predicate,
   *  restated locally — this module cannot value-import the seam's
   *  constant without a runtime cycle): a run in any OTHER status
   *  holds the member's one live slot. */
  private static GH_TERMINAL: ReadonlySet<string> = new Set([
    "screened_out",
    "completed",
    "abandoned",
  ]);

  /** Insert a run, enforcing the one-live-run rule INSIDE the
   *  mutation: after `load()` resolves, the slot check and the push
   *  run in one synchronous section (the claimGradeMark pattern), so
   *  two in-flight creates in this process cannot both take the slot.
   *  Returns null when the slot is held — the dev face of the
   *  production index rejecting the insert. */
  async createGetHiredRun(record: GhRunRecord): Promise<GhRunRecord | null> {
    const db = await load();
    if (!DevFileStore.GH_TERMINAL.has(record.status)) {
      const held = db.getHiredRuns.some(
        (r) => r.userId === record.userId && !DevFileStore.GH_TERMINAL.has(r.status),
      );
      if (held) return null;
    }
    db.getHiredRuns.push(record);
    await persist();
    return record;
  }

  async getGetHiredRun(userId: string, runId: string): Promise<GhRunRecord | null> {
    const db = await load();
    return db.getHiredRuns.find((r) => r.userId === userId && r.id === runId) ?? null;
  }

  async listGetHiredRuns(userId: string): Promise<GhRunRecord[]> {
    const db = await load();
    return db.getHiredRuns
      .filter((r) => r.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  /** Patch only a row the caller owns — an id from another account is
   *  indistinguishable from a missing one. The seam supplies the
   *  whitelisted patch + its updatedAt stamp. */
  async updateGetHiredRun(
    userId: string,
    runId: string,
    patch: Partial<GhRunRecord>,
  ): Promise<GhRunRecord | null> {
    const db = await load();
    const i = db.getHiredRuns.findIndex((r) => r.userId === userId && r.id === runId);
    if (i < 0) return null;
    const next: GhRunRecord = { ...db.getHiredRuns[i], ...patch, id: runId, userId };
    db.getHiredRuns[i] = next;
    await persist();
    return next;
  }

  /** RT-01/RT-07 — win a run's step claim (the dev face of
   *  claimRunStep in lib/gethired.server.ts): after `load()` resolves,
   *  the claim check and the stamp run in ONE synchronous section
   *  with no await between them (the claimGradeMark pattern), so two
   *  in-flight submits/resumes in this process cannot both win. A
   *  claim is winnable when unset, or when it is older than
   *  `staleBefore` (a crashed winner whose step never completed —
   *  the caller has already checked completion). Returns true when
   *  THIS call stamped the claim. */
  async claimGetHiredRun(
    userId: string,
    runId: string,
    field: "submitClaimedAt" | "resumeClaimedAt",
    stamp: string,
    staleBefore: string,
  ): Promise<boolean> {
    const db = await load();
    const run = db.getHiredRuns.find((r) => r.userId === userId && r.id === runId);
    if (!run) return false;
    const held = run[field];
    if (held && held > staleBefore) return false; // a fresh claim is held
    run[field] = stamp;
    await persist();
    return true;
  }

  /** Release a claim only when the stamp on the run is still the
   *  caller's own (a re-claimed run is never cleared by its previous
   *  holder). */
  async releaseGetHiredRunClaim(
    userId: string,
    runId: string,
    field: "submitClaimedAt" | "resumeClaimedAt",
    stamp: string,
  ): Promise<void> {
    const db = await load();
    const run = db.getHiredRuns.find((r) => r.userId === userId && r.id === runId);
    if (run && run[field] === stamp) {
      run[field] = undefined;
      await persist();
    }
  }

  async addGetHiredLetter(record: GhLetterRecord): Promise<void> {
    const db = await load();
    db.getHiredLetters.push(record);
    await persist();
  }

  async listGetHiredLetters(userId: string, runId?: string): Promise<GhLetterRecord[]> {
    const db = await load();
    return db.getHiredLetters
      .filter((l) => l.userId === userId && (runId === undefined || l.runId === runId))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  /** Stamp a letter read, keeping the FIRST read time (re-opening a
   *  letter is normal reading). True when the letter is the caller's,
   *  read now or read before; false when it isn't theirs / doesn't
   *  exist. */
  async markGetHiredLetterRead(userId: string, letterId: string, readAt: string): Promise<boolean> {
    const db = await load();
    const letter = db.getHiredLetters.find((l) => l.userId === userId && l.id === letterId);
    if (!letter) return false;
    if (!letter.readAt) {
      letter.readAt = readAt;
      await persist();
    }
    return true;
  }

  async saveGetHiredInterview(record: GhInterviewRecord): Promise<void> {
    const db = await load();
    const i = db.getHiredInterviews.findIndex((r) => r.id === record.id);
    if (i >= 0) db.getHiredInterviews[i] = record;
    else db.getHiredInterviews.push(record);
    await persist();
  }

  async getGetHiredInterview(userId: string, runId: string): Promise<GhInterviewRecord | null> {
    const db = await load();
    return (
      db.getHiredInterviews
        .filter((r) => r.userId === userId && r.runId === runId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null
    );
  }

  async getGetHiredInterviewById(userId: string, id: string): Promise<GhInterviewRecord | null> {
    const db = await load();
    return db.getHiredInterviews.find((r) => r.userId === userId && r.id === id) ?? null;
  }

  async addGetHiredUnlock(record: GhUnlockRecord): Promise<void> {
    const db = await load();
    db.getHiredUnlocks.push(record);
    await persist();
  }

  /** Insert a "profile"-source unlock ONLY if no profile row for the
   *  user exists in ANY state (unspent, consumed, or revoked — the
   *  row's existence is the once-per-account marker for the profile-
   *  completion Passport Tag, Addendum B §B1.4). The dev face of
   *  migration 0020's partial unique index: after `load()` resolves,
   *  the existence check and the push run in ONE synchronous section
   *  with no await between them (the claimGradeMark pattern), so two
   *  in-flight grants in this process cannot both pass the check —
   *  exactly one caller inserts. Returns true when THIS call inserted
   *  (the caller minted the tag), false when a profile row was
   *  already there (the caller lost the race or the tag was earned
   *  earlier — either way the tag is earned, never granted twice). */
  async grantProfileUnlockIfAbsent(record: GhUnlockRecord): Promise<boolean> {
    // Scoped to the profile source by contract (coordinator ruling,
    // Oct 19, 2026): a caller handing this another source gets a
    // refusal, never silently wrong once-per-account semantics.
    if (record.source !== "profile") return false;
    const db = await load();
    if (
      db.getHiredUnlocks.some((t) => t.userId === record.userId && t.source === "profile")
    ) {
      return false;
    }
    db.getHiredUnlocks.push(record);
    await persist();
    return true;
  }

  async listGetHiredUnlocks(userId: string): Promise<GhUnlockRecord[]> {
    const db = await load();
    return db.getHiredUnlocks
      .filter((t) => t.userId === userId)
      .sort((a, b) => a.grantedAt.localeCompare(b.grantedAt));
  }

  /** Spend the caller's OLDEST unspent token on a run — one mutation
   *  under the store's load-once discipline: after `load()` resolves,
   *  the find-unspent and the stamp run in one synchronous section
   *  with no await between them (the claimGradeMark pattern), so two
   *  in-flight consumes in this process can never pick the same
   *  token. A spent token is never selected again (the filter is
   *  consumedAt-absent), which is what makes consume idempotent: a
   *  retried consume spends the NEXT token or none — it can never
   *  double-spend the one already stamped with a run. */
  async consumeGetHiredUnlock(
    userId: string,
    runId: string,
    consumedAt: string,
  ): Promise<GhUnlockRecord | null> {
    const db = await load();
    const token = db.getHiredUnlocks
      .filter(
        (t) =>
          t.userId === userId &&
          // Loop sources ONLY (wave 2c + profile tag, Addendum B §B1):
          // an ai_review token can never pay for a run — it buys one
          // deep review, nothing else. "profile" pays for a run like
          // run_pack / grant (GH_LOOP_SOURCES in lib/gethired.server.ts
          // is the canonical list; this filter is its dev-store face).
          (t.source === "run_pack" || t.source === "grant" || t.source === "profile") &&
          !t.consumedAt &&
          !t.revokedAt &&
          !t.frozenAt,
      )
      .sort((a, b) => a.grantedAt.localeCompare(b.grantedAt))[0];
    if (!token) return null;
    token.consumedRunId = runId;
    token.consumedAt = consumedAt;
    await persist();
    return token;
  }

  /** Spend the caller's OLDEST unspent AI-review token on a run —
   *  the dev face of consumeReviewToken in lib/gethired.server.ts
   *  (coordinator wiring, wave 2c). Same synchronous-section
   *  discipline as consumeGetHiredUnlock: after `load()` resolves,
   *  the find-unspent and the stamp run in one synchronous section
   *  with no await between them, so two in-flight consumes in this
   *  process can never pick the same token. The filter is scoped to
   *  source "ai_review" ONLY — a loop token (run_pack / grant) can
   *  never be spent here, exactly as a review token can never be
   *  spent there. A spent token is never selected again, which is
   *  what makes the consume idempotent. */
  async consumeGetHiredReviewToken(
    userId: string,
    runId: string,
    consumedAt: string,
  ): Promise<GhUnlockRecord | null> {
    const db = await load();
    const token = db.getHiredUnlocks
      .filter(
        (t) =>
          t.userId === userId &&
          t.source === "ai_review" &&
          !t.consumedAt &&
          !t.revokedAt &&
          !t.frozenAt,
      )
      .sort((a, b) => a.grantedAt.localeCompare(b.grantedAt))[0];
    if (!token) return null;
    token.consumedRunId = runId;
    token.consumedAt = consumedAt;
    await persist();
    return token;
  }

  /** Revoke every UNSPENT, unrevoked token of ONE source (wave 2c —
   *  the dev face of revokeUnspentUnlocks in lib/gethired.server.ts,
   *  the zero-use Run Pack refund mechanics). One synchronous section
   *  after load(), the consume pattern: the filter requires consumedAt
   *  AND revokedAt absent, so a spent token can never be revoked here
   *  and no other source is touched. Returns the count revoked. */
  async revokeGetHiredUnlocks(
    userId: string,
    source: GhUnlockRecord["source"],
    revokedAt: string,
    purchaseId?: string,
  ): Promise<number> {
    const db = await load();
    let revoked = 0;
    for (const t of db.getHiredUnlocks) {
      if (
        t.userId === userId &&
        t.source === source &&
        // ORDER grain (RT-04 re-attack): when a purchase id is given,
        // only rows minted for THAT order match — legacy rows (no
        // purchaseId) and other orders' rows are never revoked here.
        (purchaseId === undefined || t.purchaseId === purchaseId) &&
        !t.consumedAt &&
        !t.revokedAt
      ) {
        // RT-10: revocation supersedes a dispute freeze — a frozen
        // unspent row revokes here, and its freeze stamp clears in
        // the same mutation.
        t.revokedAt = revokedAt;
        t.frozenAt = undefined;
        revoked++;
      }
    }
    if (revoked > 0) await persist();
    return revoked;
  }

  /** RT-10 — freeze every UNSPENT, unrevoked, unfrozen pack-sourced
   *  token (run_pack + ai_review) — the dev face of
   *  freezeUnspentPackTokens in lib/gethired.server.ts. One
   *  synchronous section after load(), the consume pattern. There is
   *  deliberately no unfreeze here: unfreezing is a human/admin act
   *  (Eric's), never automated in v1. Returns the count frozen. */
  async freezeGetHiredUnlocks(userId: string, frozenAt: string, purchaseId?: string): Promise<number> {
    const db = await load();
    let frozen = 0;
    for (const t of db.getHiredUnlocks) {
      if (
        t.userId === userId &&
        (t.source === "run_pack" || t.source === "ai_review") &&
        // ORDER grain (RT-04 re-attack): when a purchase id is given,
        // only that order's rows freeze — legacy rows (no
        // purchaseId) and other orders' rows are never frozen here.
        (purchaseId === undefined || t.purchaseId === purchaseId) &&
        !t.consumedAt &&
        !t.revokedAt &&
        !t.frozenAt
      ) {
        t.frozenAt = frozenAt;
        frozen++;
      }
    }
    if (frozen > 0) await persist();
    return frozen;
  }

  async recordQuestionFlag(userId: string, questionId: string, note: string): Promise<QuestionFlagRecord> {
    const db = await load();
    const record: QuestionFlagRecord = {
      id: newId("flg"),
      userId,
      questionId,
      note,
      createdAt: new Date().toISOString(),
    };
    db.questionFlags.push(record);
    await persist();
    return record;
  }

  async listQuestionFlags(): Promise<QuestionFlagRecord[]> {
    const db = await load();
    return db.questionFlags;
  }

  /* Content-error reports (Hour 87; migration 0063's dev face).
   * The seam in lib/corrections.server.ts owns the filing logic
   * (pinpoint · folding · throttle · verdicts); these are its
   * dumb store verbs, mirroring recordQuestionFlag's shape. */

  async insertCorrectionReport(
    rec: Omit<CorrectionReportRecord, "id" | "createdAt">,
  ): Promise<CorrectionReportRecord> {
    const db = await load();
    const record: CorrectionReportRecord = {
      ...rec,
      id: newId("cor"),
      createdAt: new Date().toISOString(),
    };
    db.correctionReports.push(record);
    await persist();
    return record;
  }

  async listCorrectionReports(): Promise<CorrectionReportRecord[]> {
    const db = await load();
    return db.correctionReports;
  }

  async updateCorrectionReport(
    id: string,
    patch: Partial<CorrectionReportRecord>,
  ): Promise<CorrectionReportRecord | null> {
    const db = await load();
    const i = db.correctionReports.findIndex((r) => r.id === id);
    if (i < 0) return null;
    db.correctionReports[i] = { ...db.correctionReports[i], ...patch, id: db.correctionReports[i].id };
    await persist();
    return db.correctionReports[i];
  }

  /* Miss journal entries (Hour 111; migration 0065's dev face).
   * The seam in lib/miss-journal.server.ts owns the journal's
   * logic (owner derivation · validation · retry derivation);
   * these are its dumb store verbs — with ONE exception that is
   * not dumb: the insert performs the session-cap count check
   * in-process (the spec's §4 dev parity — the dev file store is
   * single-writer serialized, so the check is exact here, the
   * twin of 0065's BEFORE INSERT trigger). A capped insert
   * returns null and writes NOTHING. */

  async insertMissJournalEntry(
    rec: Omit<MissJournalEntry, "id" | "createdAt">,
  ): Promise<MissJournalEntry | null> {
    const db = await load();
    const standing = db.missJournalEntries.filter(
      (e) => e.ownerId === rec.ownerId && e.sessionId === rec.sessionId,
    ).length;
    if (standing >= MISS_JOURNAL_SESSION_CAP) return null;
    const createdAt = new Date().toISOString();
    const record: MissJournalEntry = {
      ...rec,
      id: newId("mjr"),
      createdAt,
      retry: {
        history: rec.retry.history,
        dueAt: missJournalRetryDueAt(createdAt, rec.retry.history),
      },
    };
    db.missJournalEntries.push(record);
    await persist();
    return record;
  }

  /** One owner's entries, oldest first — the seam's only read.
   *  There is deliberately no all-owners list verb: no surface
   *  may read across owners (privacy absolute). */
  async listMissJournalEntries(ownerId: string): Promise<MissJournalEntry[]> {
    const db = await load();
    return db.missJournalEntries
      .filter((e) => e.ownerId === ownerId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async updateMissJournalEntry(
    id: string,
    patch: Partial<MissJournalEntry>,
  ): Promise<MissJournalEntry | null> {
    const db = await load();
    const i = db.missJournalEntries.findIndex((r) => r.id === id);
    if (i < 0) return null;
    db.missJournalEntries[i] = {
      ...db.missJournalEntries[i],
      ...patch,
      id: db.missJournalEntries[i].id,
      ownerId: db.missJournalEntries[i].ownerId,
    };
    await persist();
    return db.missJournalEntries[i];
  }

  /** Delete one of the owner's own entries (owner named in the
   *  filter, so a foreign id deletes nothing). Frees its cap
   *  slot — the cap counts standing entries. */
  async deleteMissJournalEntry(id: string, ownerId: string): Promise<boolean> {
    const db = await load();
    const before = db.missJournalEntries.length;
    db.missJournalEntries = db.missJournalEntries.filter(
      (e) => !(e.id === id && e.ownerId === ownerId),
    );
    if (db.missJournalEntries.length === before) return false;
    await persist();
    return true;
  }

  /** The member's delete-all: every entry the owner holds, gone
   *  at once, no retention copy. Returns the count erased. */
  async deleteAllMissJournalEntries(ownerId: string): Promise<number> {
    const db = await load();
    const before = db.missJournalEntries.length;
    db.missJournalEntries = db.missJournalEntries.filter((e) => e.ownerId !== ownerId);
    const removed = before - db.missJournalEntries.length;
    if (removed > 0) await persist();
    return removed;
  }


  async listAttempts(userId: string): Promise<AttemptRecord[]> {
    const db = await load();
    return db.attempts
      .filter((a) => a.userId === userId)
      // Rows written before migration 0009's dev face have no
      // durationSeconds field at all — normalize to null (unmeasured),
      // never to a manufactured number.
      .map((a) => ({ ...a, durationSeconds: a.durationSeconds ?? null }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  /** In-progress paid-run state (RR-L15-02; the dev face of
   *  public.exam_run_state). One row per (user, cert, mode): a new
   *  save replaces the old — there is only ever one live run per
   *  surface per member. */
  async getRunState(
    userId: string,
    cert: CertSlug,
    mode: ExamRunState["mode"],
  ): Promise<ExamRunStateRecord | null> {
    const db = await load();
    return (
      db.runStates.find((r) => r.userId === userId && r.cert === cert && r.mode === mode) ?? null
    );
  }

  async saveRunState(record: ExamRunStateRecord): Promise<ExamRunStateRecord> {
    const db = await load();
    const i = db.runStates.findIndex(
      (r) => r.userId === record.userId && r.cert === record.cert && r.mode === record.mode,
    );
    if (i >= 0) db.runStates[i] = record;
    else db.runStates.push(record);
    await persist();
    return record;
  }

  /** Inc396 tri-state read for the CAS path: uncertainty (load
   *  failure) is never reported as absence. */
  async getRunStateChecked(
    userId: string,
    cert: CertSlug,
    mode: ExamRunState["mode"],
  ): Promise<
    | { kind: "found"; record: ExamRunStateRecord }
    | { kind: "absent" }
    | { kind: "unavailable" }
  > {
    const db = await load();
    if (loadUnavailable) return { kind: "unavailable" };
    const record =
      db.runStates.find((r) => r.userId === userId && r.cert === cert && r.mode === mode) ?? null;
    return record ? { kind: "found", record } : { kind: "absent" };
  }

  /** Inc396 compare-and-swap save (claimGradeMark discipline): the
   *  expected-vs-standing check and the mutation run in ONE
   *  synchronous section — no await between them — so a writer
   *  validated against a superseded identity cannot land over the
   *  winner in this process.
   *
   *  Inc411 queued-write successor, Layer 1: that synchronous
   *  section now runs INSIDE the save's own slot on the persist
   *  chain, together with its snapshot, write, and any rollback —
   *  one queued unit. A queued save does not mutate the shared
   *  cache, and is not visible to reads, until its slot runs, so it
   *  can no longer validate against (or stage over) a predecessor
   *  that is not yet durable, and a predecessor's rollback discards
   *  only the predecessor itself. Inside the slot, `expected` is
   *  revalidated against the authoritative standing record at that
   *  moment: a mismatch against a phantom predecessor identity
   *  (expected hash never committed — see
   *  neverCommittedTokenHashes) answers "unavailable" (503, no
   *  token, explicit retry is the door); any other mismatch is a
   *  newer committed standing identity and answers "superseded"
   *  (409, Inc396 semantics unchanged). No mutation is applied on
   *  either rejection, so no token is ever persisted for a rejected
   *  slot.
   *
   *  Layer 2: "committed" is answered only after commit-identity
   *  verification against the exact bytes that landed
   *  (snapshotCarriesRecord). A successful write of some other
   *  state is never reported as this save's commit. */
  async saveRunStateCAS(
    record: ExamRunStateRecord,
    expected: RunStateExpected,
  ): Promise<"committed" | "superseded" | "unavailable"> {
    await load();
    if (loadUnavailable) return "unavailable";
    return enqueueOnPersistChain(async () => {
      if (loadUnavailable || !cache) return "unavailable" as const;
      // Authoritative cache at slot time — never a reference captured
      // before queueing, which a rollback or refresh may have swapped.
      const db = cache;
      const i = db.runStates.findIndex(
        (r) => r.userId === record.userId && r.cert === record.cert && r.mode === record.mode,
      );
      const standing = i >= 0 ? db.runStates[i] : null;
      const standingHash = standing?.runIdentity?.tokenHash ?? null;
      const matches =
        expected.kind === "any"
          ? true
          : expected.kind === "absent"
            ? standing === null
            : expected.kind === "legacy"
              ? standing !== null && standingHash === null
              : standingHash === expected.tokenHash;
      // Only an identity this save would newly introduce can become
      // a phantom; an autosave carrying the standing identity must
      // never poison that (already committed) hash.
      const introducesIdentity =
        !!record.runIdentity?.tokenHash && record.runIdentity.tokenHash !== standingHash;
      if (!matches) {
        const phantomPredecessor =
          expected.kind === "hash" && neverCommittedTokenHashes.has(expected.tokenHash);
        if (introducesIdentity) noteNeverCommitted(record);
        return phantomPredecessor ? ("unavailable" as const) : ("superseded" as const);
      }
      if (i >= 0) db.runStates[i] = record;
      else db.runStates.push(record);
      // C9: "committed" is a durable claim, not a memory claim. A
      // write that failed has already rolled the cache back to the
      // previous committed state (see writeCacheSnapshot()); the
      // save reports "unavailable" so the route answers 503 and
      // issues NO token, instead of the pre-cure 200 + fresh token
      // over a write that never landed. The slot writes directly —
      // calling persist() here would enqueue behind itself.
      const landedRaw = await writeCacheSnapshot();
      if (landedRaw === null) {
        // Layer 2 converse: if this exact record already stood in
        // the committed bytes (an earlier snapshot carried it), the
        // mutation IS durable and standing — do not report failure
        // for it. Identity alone is not enough here; the exact
        // serialized record must stand, so a failed content update
        // under a standing identity still answers honestly.
        if (
          lastCommittedRaw !== undefined &&
          lastCommittedRaw !== null &&
          JSON.stringify(
            parseDb(lastCommittedRaw).runStates.find(
              (r) =>
                r.userId === record.userId && r.cert === record.cert && r.mode === record.mode,
            ) ?? null,
          ) === JSON.stringify(record)
        ) {
          noteCommitted(record);
          return "committed" as const;
        }
        if (introducesIdentity) noteNeverCommitted(record);
        return "unavailable" as const;
      }
      if (!snapshotCarriesRecord(landedRaw, record)) {
        if (introducesIdentity) noteNeverCommitted(record);
        return "unavailable" as const;
      }
      noteCommitted(record);
      return "committed" as const;
    });
  }

  async clearRunState(
    userId: string,
    cert: CertSlug,
    mode: ExamRunState["mode"],
  ): Promise<boolean> {
    const db = await load();
    const before = db.runStates.length;
    db.runStates = db.runStates.filter(
      (r) => !(r.userId === userId && r.cert === cert && r.mode === mode),
    );
    const removed = db.runStates.length !== before;
    if (removed) await persist();
    return removed;
  }

  /** Annex #11 (Nov 1, 2026): the item ids this member's saved runs
   *  on a cert have touched — answered or dwelt on. The dev face of
   *  the practice-exposure read (lib/attempts.server.ts
   *  listPracticeSeenIds): the dev store keeps no per-item graded
   *  detail, so the run-state records are its exposure evidence.
   *  Read-only; never persists. */
  async listRunStateItemIds(userId: string, cert: CertSlug): Promise<string[]> {
    const db = await load();
    const out = new Set<string>();
    for (const r of db.runStates) {
      if (r.userId !== userId || r.cert !== cert) continue;
      for (const id of Object.keys(r.answers)) out.add(id);
      for (const id of Object.keys(r.multiAnswers)) out.add(id);
      for (const id of Object.keys(r.dwell)) out.add(id);
    }
    return [...out];
  }

  /** RC-1 durable grade marks: the recorded result for one submission
   *  identity, if this account has already graded under it (see
   *  GradeMarkRecord). Independent of the run record by design — a
   *  consumed, deleted, or never-saved run leaves its mark intact. */
  async getGradeMark(userId: string, submissionId: string): Promise<GradeMarkRecord | null> {
    const db = await load();
    return (
      db.gradeMarks.find((m) => m.userId === userId && m.submissionId === submissionId) ?? null
    );
  }

  /** Upsert by (userId, submissionId): the first grade of a submission
   *  writes its mark; the grade route never calls this for a duplicate,
   *  so a re-write could only restate the same recorded result. */
  async recordGradeMark(record: GradeMarkRecord): Promise<void> {
    const db = await load();
    const i = db.gradeMarks.findIndex(
      (m) => m.userId === record.userId && m.submissionId === record.submissionId,
    );
    if (i >= 0) db.gradeMarks[i] = record;
    else db.gradeMarks.push(record);
    await persist();
  }

  /** Atomic insert-if-absent claim for F-D1. After `load()` resolves,
   *  the existence check and insertion run in one synchronous section,
   *  so two in-flight requests in this process cannot both win. The
   *  winner persists the completed grade result before the route is
   *  allowed to record its one attempt; a loser observes the row and
   *  reads the winner's result back instead. */
  async claimGradeMark(record: GradeMarkRecord): Promise<boolean> {
    const db = await load();
    if (
      db.gradeMarks.some(
        (m) => m.userId === record.userId && m.submissionId === record.submissionId,
      )
    ) {
      return false;
    }
    db.gradeMarks.push(record);
    await persist();
    return true;
  }

  /** EMT pilot items (seat ruling, Oct 27, 2026; migration 0050's
   *  dev face): record one graded run's pilot responses — one row
   *  per PRESENTED pilot (answered or not), keyed by the item's
   *  TRUE pool id — and accumulate the per-item stat in the same
   *  write, mirroring the production trigger's semantics exactly:
   *  presented +1 always, answered +1 when a choice was submitted,
   *  correct +1 when the answer was right. Called once per graded
   *  run, by the grade route's claim winner only (the same call
   *  that records the attempt), so a retried submission can never
   *  double-count a response. */
  async recordPilotResponses(
    userId: string,
    scoredPct: number,
    entries: { questionId: string; chosen: number | null; correct: boolean }[],
  ): Promise<void> {
    if (entries.length === 0) return;
    const db = await load();
    const now = new Date().toISOString();
    for (const e of entries) {
      db.pilotResponses.push({
        questionId: e.questionId,
        userId,
        scoredPct,
        chosen: e.chosen,
        correct: e.correct,
        createdAt: now,
      });
      const stat: PilotItemStat = db.pilotStats[e.questionId] ?? {
        presented: 0,
        answered: 0,
        correct: 0,
        updatedAt: now,
      };
      stat.presented += 1;
      if (e.chosen !== null) stat.answered += 1;
      if (e.correct) stat.correct += 1;
      stat.updatedAt = now;
      db.pilotStats[e.questionId] = stat;
    }
    await persist();
  }

  /** The accumulated pilot evidence, keyed by true pool id — the
   *  promotion read (evidence first; Eric's accuracy pass gates the
   *  act). Returns the live map; callers must not mutate it. */
  async getPilotStats(): Promise<Record<string, PilotItemStat>> {
    const db = await load();
    return db.pilotStats;
  }

  async listEntitlements(userId: string): Promise<Entitlement[]> {
    const db = await load();
    return db.entitlements[userId] ?? [];
  }

  /** Rewrite every entitlement row's expiry for a user (dev face).
   *  Exists for the reviewer-comp program: its proof compresses the
   *  7-day term by moving a profile's rows into the past so the real
   *  lapse path (isActive honoring expiresAt) is what closes the
   *  surfaces — and as the ops tool for correcting a term. Returns the
   *  number of rows rewritten. */
  async setEntitlementsExpiry(userId: string, expiresAt: string): Promise<number> {
    const db = await load();
    const rows = db.entitlements[userId] ?? [];
    for (const e of rows) e.expiresAt = expiresAt;
    await persist();
    return rows.length;
  }

  async grantEntitlement(
    userId: string,
    productSlug: string,
    source: Entitlement["source"],
    orderId: string | null = null,
    termDays: number | null = null,
  ): Promise<Entitlement> {
    const db = await load();
    const now = new Date();
    const ent: Entitlement = {
      id: newId("ent"),
      userId,
      productSlug,
      source,
      orderId,
      editionYear: editionYearOfSlug(productSlug),
      startsAt: now.toISOString(),
      expiresAt: termDays ? new Date(now.getTime() + termDays * 86_400_000).toISOString() : null,
    };
    db.entitlements[userId] = [...(db.entitlements[userId] ?? []), ent];
    await persist();
    return ent;
  }

  /** Bureau Stage 2 (Oct 27, 2026): expire every row a seat's
   *  occupancy granted — keyed by (user, order) so a move/leave/
   *  revoke ends exactly the seat grant and nothing personal.
   *  Returns the number of rows expired. */
  /** Every entitlement row in the dev store, all users (the §F
   *  reconciliation census on the dev face). */
  async listAllEntitlements(): Promise<Entitlement[]> {
    const db = await load();
    return Object.values(db.entitlements).flat();
  }

  async expireEntitlementsForOrder(userId: string, orderId: string): Promise<number> {
    const db = await load();
    const now = new Date().toISOString();
    let n = 0;
    for (const e of db.entitlements[userId] ?? []) {
      if (e.orderId === orderId && e.source === "admin" && (!e.expiresAt || e.expiresAt > now)) {
        e.expiresAt = now;
        n++;
      }
    }
    if (n > 0) await persist();
    return n;
  }

  async recordOrder(order: OrderRecord): Promise<void> {
    const db = await load();
    if (!db.orders.some((o) => o.id === order.id)) db.orders.push(order);
    await persist();
  }

  /** Append an ops grant record (see GrantRecord). Grant records are
   *  business audit rows — appended once per grant run, never rewritten
   *  by a re-run (an idempotent re-run appends its own record showing
   *  zero slugs granted, which is what makes the trail auditable). */
  async recordGrant(record: GrantRecord): Promise<void> {
    const db = await load();
    db.grants.push(record);
    await persist();
  }

  async listGrants(): Promise<GrantRecord[]> {
    const db = await load();
    return [...db.grants];
  }
}

export interface DevDeletionTargets {
  /** Every server-side id belonging to this account: the session id plus
   *  the /api/dev/register mirror row (same email, its own id). */
  userIds: string[];
  /** Voucher grant keys (processor order ids / `ent:<id>`) across every
   *  entitlement the account holds under any of those ids. */
  grantKeys: string[];
}

/**
 * Account deletion, phase 1 (read-only): resolve the full id set for a dev
 * account. The browser session id and the webhook mirror id are DIFFERENT
 * rows for the same person — deleting only one would leave the other's
 * profile, entitlements, and attempts behind to resurrect on re-register.
 */
export async function collectDevDeletionTargets(user: {
  id: string;
  email: string;
}): Promise<DevDeletionTargets> {
  const db = await load();
  const ids = new Set<string>([user.id]);
  // EVERY row carrying this email — find() alone returns the session row
  // itself when it was written first, and the mirror survives to be
  // "re-registered" back into existence (account-deletion audit catch).
  const normalized = user.email.trim().toLowerCase();
  for (const u of db.users) {
    if (u.email === normalized) ids.add(u.id);
  }
  const grantKeys: string[] = [];
  for (const id of ids) {
    for (const e of db.entitlements[id] ?? []) grantKeys.push(grantKeyFor(e));
  }
  return { userIds: [...ids], grantKeys };
}

export interface DevDeletionResult {
  usersRemoved: number;
  attemptsRemoved: number;
  /** In-progress run states (RR-L15-02) are the user's own work product
   *  in the making — deleted with the account, never retained. */
  runStatesRemoved: number;
  /** Durable grade marks (RC-1) are the user's own recorded results —
   *  deleted with the account, never retained (production cascades
   *  them from auth.users, migration 0010). */
  gradeMarksRemoved: number;
  /** Library favorites + member-entered dates (rank 8) are the
   *  member's own data — deleted with the account, never retained. */
  favoritesRemoved: number;
  memberDatesRemoved: number;
  /** Question flags (S4-01; migration 0007) are the user's own rows —
   *  deleted with the account, never retained. The production FK has
   *  no ON DELETE action, so the Supabase path deletes them explicitly
   *  before the auth delete; this dev face mirrors that deletion. */
  questionFlagsRemoved: number;
  /** Content-error reports (Hour 87) are ANONYMIZED, not removed:
   *  the member's reporter key + note address are struck (the key
   *  becomes "member:deleted", the email null) while the report
   *  and its disposition stand — the Register's record is never
   *  erased (the challenge log's standing rule), and no identity
   *  survives the account. The production face mirrors this as an
   *  anonymizing update (lib/account.server.ts). */
  correctionReportsAnonymized: number;
  /** Miss journal entries (Hour 111) are PURGED whole, never
   *  anonymized: privacy absolute means erasure — nothing outside
   *  the member's account depends on a journal row, so no record
   *  stands and no identity can survive (the deliberate contrast
   *  with the corrections anonymization above). The count only —
   *  never content — rides the deletion report. */
  missJournalEntriesRemoved: number;
  /** The Notebook is device-first (Eric's ruling, Nov 4, 2026):
   *  it lives on the member's device and is not in this database,
   *  so deletion removes no notebook rows and reports no count. */
  /** Career tools (migration 0017): the member's resume document, saved
   *  reviews, and practice-application submissions are the member's own
   *  private career content — deleted with the account, never retained
   *  (production cascades them from auth.users). */
  careerResumesRemoved: number;
  careerReviewsRemoved: number;
  practiceApplicationsRemoved: number;
  /** Get Hired (migration 0026; branch 0018): the member's PRACTICE
   *  runs, letters, interviews, and unlock tokens (spent or not) are
   *  the member's own private career content — deleted with the
   *  account, never retained (production cascades them from
   *  auth.users). */
  getHiredRunsRemoved: number;
  getHiredLettersRemoved: number;
  getHiredInterviewsRemoved: number;
  getHiredUnlocksRemoved: number;
  /** Background Packet Builder (migration 0019): the member's
   *  personal-history packet document is the member's own most
   *  sensitive private content — deleted with the account, never
   *  retained (production cascades it from auth.users). */
  backgroundPacketsRemoved: number;
  /** Export requests (migration 0021): the request record names the
   *  member, so it is deleted with the account like the rest. */
  exportRequestsRemoved: number;
  /** Crew-shared collections (FORK-3; migration 0022): the member's
   *  crew memberships end with the account; collections they created
   *  are deleted with their items, and items they added to teammates'
   *  collections go too (production cascades all three from
   *  profiles). Crews themselves survive — the other seat holders'
   *  memberships are untouched, and a deleted buyer's crew keeps its
   *  remaining members. */
  crewMembershipsRemoved: number;
  collectionsRemoved: number;
  collectionItemsRemoved: number;
  /** Professional record applications (migration 0025): the member's
   *  private tracker rows — deleted with the account, never retained
   *  (production cascades them from auth.users). Story/goal live on
   *  the profile row and wallet entries are member_dates rows, both
   *  already counted in their own removals above. */
  applicationsRemoved: number;
  memberFilesRemoved: number;
  /** Interview recordings (migration 0031): metadata rows +
   *  consent stamps — R-5 data, deleted with the account. */
  recordingsRemoved: number;
  recordingConsentsRemoved: number;
  /** Order rows are business records: kept, with the buyer detached. */
  ordersAnonymized: number;
}

/**
 * Account deletion, phase 2 (the mutation): remove the user rows,
 * profiles, entitlements, and attempts for every id in the set, and
 * anonymize — never delete — their order rows. Runs only after the
 * voucher and tutor stores have done their parts (lib/account.server.ts).
 */
export async function applyDevDeletion(userIds: string[]): Promise<DevDeletionResult> {
  const db = await load();
  const ids = new Set(userIds);
  const usersBefore = db.users.length;
  db.users = db.users.filter((u) => !ids.has(u.id));
  for (const id of ids) {
    delete db.profiles[id];
    delete db.entitlements[id];
  }
  const attemptsBefore = db.attempts.length;
  db.attempts = db.attempts.filter((a) => !ids.has(a.userId));
  const runStatesBefore = db.runStates.length;
  db.runStates = db.runStates.filter((r) => !ids.has(r.userId));
  const gradeMarksBefore = db.gradeMarks.length;
  db.gradeMarks = db.gradeMarks.filter((m) => !ids.has(m.userId));
  let favoritesRemoved = 0;
  for (const id of ids) {
    favoritesRemoved += (db.favorites[id] ?? []).length;
    delete db.favorites[id];
  }
  const memberDatesBefore = db.memberDates.length;
  db.memberDates = db.memberDates.filter((d) => !ids.has(d.userId));
  const questionFlagsBefore = db.questionFlags.length;
  db.questionFlags = db.questionFlags.filter((f) => !ids.has(f.userId));
  let correctionReportsAnonymized = 0;
  for (const row of db.correctionReports) {
    if (row.reporterKey.startsWith("member:") && ids.has(row.reporterKey.slice("member:".length))) {
      row.reporterKey = "member:deleted";
      row.reporterEmail = null;
      correctionReportsAnonymized++;
    }
  }
  const missJournalEntriesBefore = db.missJournalEntries.length;
  db.missJournalEntries = db.missJournalEntries.filter((e) => !ids.has(e.ownerId));
  let careerResumesRemoved = 0;
  for (const id of ids) {
    if (db.careerResumes[id]) careerResumesRemoved++;
    delete db.careerResumes[id];
  }
  const careerReviewsBefore = db.careerReviews.length;
  db.careerReviews = db.careerReviews.filter((r) => !ids.has(r.userId));
  const practiceApplicationsBefore = db.practiceApplications.length;
  db.practiceApplications = db.practiceApplications.filter((r) => !ids.has(r.userId));
  const getHiredRunsBefore = db.getHiredRuns.length;
  db.getHiredRuns = db.getHiredRuns.filter((r) => !ids.has(r.userId));
  const getHiredLettersBefore = db.getHiredLetters.length;
  db.getHiredLetters = db.getHiredLetters.filter((r) => !ids.has(r.userId));
  const getHiredInterviewsBefore = db.getHiredInterviews.length;
  db.getHiredInterviews = db.getHiredInterviews.filter((r) => !ids.has(r.userId));
  const getHiredUnlocksBefore = db.getHiredUnlocks.length;
  db.getHiredUnlocks = db.getHiredUnlocks.filter((r) => !ids.has(r.userId));
  let backgroundPacketsRemoved = 0;
  for (const id of ids) {
    if (db.backgroundPackets[id]) backgroundPacketsRemoved++;
    delete db.backgroundPackets[id];
  }
  const exportRequestsBefore = db.exportRequests.length;
  db.exportRequests = db.exportRequests.filter((r) => !ids.has(r.userId));
  const applicationsBefore = db.applications.length;
  db.applications = db.applications.filter((a) => !ids.has(a.userId));
  const memberFilesBefore = db.memberFiles.length;
  db.memberFiles = db.memberFiles.filter((f) => !ids.has(f.userId));
  /** Interview recordings (migration 0031): the member's recorded
   *  practice answers — metadata rows, transcripts, and coaching —
   *  are R-5 data and die with the account, never retained (the
   *  audio OBJECTS are removed by lib/recordings.server.ts's
   *  deleteAllRecordings before this runs, proven from the bucket
   *  listing; production cascades these rows from auth.users). */
  const recordingsBefore = db.recordings.length;
  db.recordings = db.recordings.filter((r) => !ids.has(r.userId));
  let recordingConsentsRemoved = 0;
  for (const id of ids) {
    if (db.recordingConsents[id]) recordingConsentsRemoved++;
    delete db.recordingConsents[id];
  }
  const crewMembershipsBefore = db.crewMembers.length;
  db.crewMembers = db.crewMembers.filter((m) => !ids.has(m.userId));
  const ownCollectionIds = new Set(
    db.collections.filter((c) => ids.has(c.createdBy)).map((c) => c.id),
  );
  const collectionsBefore = db.collections.length;
  db.collections = db.collections.filter((c) => !ownCollectionIds.has(c.id));
  const collectionItemsBefore = db.collectionItems.length;
  db.collectionItems = db.collectionItems.filter(
    (i) => !ownCollectionIds.has(i.collectionId) && !ids.has(i.addedBy),
  );
  for (const crew of db.crews) {
    if (crew.buyerUserId && ids.has(crew.buyerUserId)) crew.buyerUserId = null;
  }
  let ordersAnonymized = 0;
  for (const order of db.orders) {
    if (order.userId && ids.has(order.userId)) {
      order.userId = null;
      // A healed order (A3) carries the buyer email for claim matching;
      // anonymization detaches the buyer fully, or a future account with
      // the same email could claim a deleted account's purchase.
      order.userEmail = null;
      ordersAnonymized++;
    }
  }
  // Ops grant records follow the orders rule: the audit row survives,
  // the person is detached (id + email nulled) — a grant record must
  // never become a path back to a deleted account's identity.
  for (const grant of db.grants) {
    if (grant.userId && ids.has(grant.userId)) {
      grant.userId = null;
      grant.email = null;
    }
  }
  await persist();
  return {
    usersRemoved: usersBefore - db.users.length,
    attemptsRemoved: attemptsBefore - db.attempts.length,
    runStatesRemoved: runStatesBefore - db.runStates.length,
    gradeMarksRemoved: gradeMarksBefore - db.gradeMarks.length,
    favoritesRemoved,
    memberDatesRemoved: memberDatesBefore - db.memberDates.length,
    questionFlagsRemoved: questionFlagsBefore - db.questionFlags.length,
    correctionReportsAnonymized,
    missJournalEntriesRemoved: missJournalEntriesBefore - db.missJournalEntries.length,
    careerResumesRemoved,
    careerReviewsRemoved: careerReviewsBefore - db.careerReviews.length,
    practiceApplicationsRemoved: practiceApplicationsBefore - db.practiceApplications.length,
    getHiredRunsRemoved: getHiredRunsBefore - db.getHiredRuns.length,
    getHiredLettersRemoved: getHiredLettersBefore - db.getHiredLetters.length,
    getHiredInterviewsRemoved: getHiredInterviewsBefore - db.getHiredInterviews.length,
    getHiredUnlocksRemoved: getHiredUnlocksBefore - db.getHiredUnlocks.length,
    backgroundPacketsRemoved,
    exportRequestsRemoved: exportRequestsBefore - db.exportRequests.length,
    crewMembershipsRemoved: crewMembershipsBefore - db.crewMembers.length,
    collectionsRemoved: collectionsBefore - db.collections.length,
    collectionItemsRemoved: collectionItemsBefore - db.collectionItems.length,
    applicationsRemoved: applicationsBefore - db.applications.length,
    memberFilesRemoved: memberFilesBefore - db.memberFiles.length,
    recordingsRemoved: recordingsBefore - db.recordings.length,
    recordingConsentsRemoved,
    ordersAnonymized,
  };
}

/**
 * Hunt #4 H4-02 — the grant path's ladder fence (the backstop behind the
 * buy surface's purchaseGate). Seven SKUs are priced for guide owners
 * (lib/entitlements.ts LADDER_RUNGS); a purchase grant for one of them is
 * honored ONLY when the buyer's account actively holds the prerequisite,
 * directly or through a covering bundle. A refused grant writes NOTHING
 * to entitlements and records the paid order on the buyer's own account
 * with this status — deliberately NOT the unmatched shape, so the A3
 * claim-heal can never launder it into a grant later, and deliberately
 * sticky per order: an LS redelivery changes nothing. Reconciliation is
 * a human act with a paper trail: verify the buyer completed the ladder,
 * then grant by hand — or refund under the Refund Ops Runbook.
 */
export const LADDER_HELD_STATUS = "held_ladder_prerequisite";

/**
 * The PLUS10 fence's held statuses (Discount & Group-Seat Integrity
 * Audit, Oct 20, 2026 — plusDiscountFence, lib/entitlements.ts). A
 * PLUS-priced order is recorded under one of these and grants NOTHING
 * when the buyer doesn't actively hold PLUS (the member price paid by
 * a non-member — the discount code is a public bearer string), or when
 * the discount would push the term's cumulative PLUS10 savings past
 * the term price (the adopted per-term cap). Same convention as the
 * ladder hold: sticky, visible in every order listing, reconciled by
 * a human — grant by hand or refund. Distinct statuses so the hold
 * reasons never blur in the ledger. (The fence itself retired with
 * PLUS10 — Move 1, Oct 28, 2026; these two statuses remain the
 * ledger's vocabulary for any row recorded under them, and new
 * retired-price refusals record under PLUS10_RETIRED_HELD_STATUS
 * below.)
 */
export const PLUS_HELD_STATUS = "held_plus_membership";
export const PLUS_CAP_HELD_STATUS = "held_plus_savings_cap";

/**
 * The RETIRED PLUS10 fence's held status (Pricing Simplification
 * Move 1, Oct 28, 2026 — retiredPlus10Fence, lib/entitlements.ts).
 * An order paid at exactly the retired member price (90% of shelf)
 * for a formerly in-scope product is recorded under this status and
 * grants NOTHING — the price no longer exists, so there is nothing
 * to verify or grant by hand at it; reconciliation is a REFUND
 * under the universal refund law. Same held-family convention:
 * sticky, visible in every order listing, deliberately NOT in
 * HEALABLE_STATUSES. The two statuses above stay as historical
 * vocabulary: rows recorded under them before the retirement keep
 * their meaning in the ledger.
 */
export const PLUS10_RETIRED_HELD_STATUS = "held_plus10_retired";

/**
 * The TD member seat-discount fence's held status (Commerce Wiring
 * Batch, Oct 28, 2026 — tdSeatDiscountFence, lib/entitlements.ts). A
 * seat (crew) order paid at the Training Division member price by an
 * account that does NOT actively hold the membership — or at any
 * amount that is neither shelf nor the member price (no other seat
 * discount exists in the estate) —
 * is recorded under this status and grants NOTHING. Same held-family
 * convention: sticky per order, visible in every order listing,
 * deliberately NOT in HEALABLE_STATUSES, reconciled by a human —
 * verify membership → grant by hand; otherwise refund under the
 * universal refund law.
 */
export const TD_SEAT_HELD_STATUS = "held_td_seat_discount";

/**
 * The discount-binding hold (PLUS10 pool & binding register design
 * §3.3, Oct 26, 2026): an order that redeemed a discount code bound
 * to a DIFFERENT account — or a pooled code that was never issued to
 * anyone — is recorded under this status on the buyer's account and
 * grants NOTHING. Lemon Squeezy cannot reject an unbound-but-valid
 * code, so this hold is the enforcement: the code is burned in the
 * register (lib/discount-codes.server.ts) and the order sits for
 * the human act
 * (grant by hand, or refund under the universal refund law) — no
 * auto-grant, no auto-refund, no timeout release, exactly like the
 * ladder and PLUS10 holds. The status is deliberately NOT in
 * HEALABLE_STATUSES, so the claim-heal can never launder it.
 */
export const DISCOUNT_BINDING_HELD_STATUS = "held_discount_binding";

/**
 * The CFI pre-re-base hold (Review 002 Decision 1 — NO CFI SALE
 * BEFORE THE FLIP, Oct 26, 2026). A paid order for a CFI packet can
 * only arrive if a checkout link escaped the tree's fences (the buy
 * surface mints none — lib/checkout.ts; gifts refuse the packets —
 * lib/gifts.ts): it is recorded under this status and grants
 * NOTHING, in the held family convention — sticky per order, never
 * in HEALABLE_STATUSES, so neither a redelivery nor the A3
 * claim-heal can launder it into a grant. Reconciliation differs
 * from the other holds in one ruled way: before the flip the facts
 * can never check out (the sale itself is barred), so the human act
 * is a REFUND under the universal refund law; only after the flip
 * may a held order be granted by hand instead.
 */
export const CFI_HELD_STATUS = "held_cfi_prerebase";

/**
 * The teen purchase fence's held status (Teen Account Model,
 * Nov 1, 2026; spec §5 — the entitlement fence is an invariant):
 * an order whose BUYER resolves to a teen-kind account (teen ·
 * suspended) is held, never granted — a teen account
 * cannot buy, and an order under its email attaches NOTHING. In
 * the held family convention: sticky per order, never in
 * HEALABLE_STATUSES, so neither a redelivery nor the A3
 * claim-heal can launder it. Reconciliation is the refund/review
 * queue's: refund under the universal law, or — when an adult
 * placed the order intending the teen as beneficiary — the Desk
 * attaches it by hand as the adult's grant (the invariant's one
 * admitted path, §11 Q4 as ruled). The parent of record is
 * notified at the fence (QA §10(ii)).
 */
export const TEEN_HELD_STATUS = "held_teen_account";

/**
 * The grant path's teen-kind read: the buyer's derived kind from
 * the two facts the model keeps (profile birth month/year + the
 * latest teen notification record's state), derived by the pure core
 * (lib/teen-account.ts). Read directly here rather than through
 * lib/teen-account.server.ts — that module imports this one
 * (DevFileStore), and the fence must not close an import cycle;
 * the READS are duplicated, the RULE is not (the derivation
 * itself is the core's one implementation). Fail-soft: any read
 * failure derives standard (a pre-0062 estate has no teen
 * accounts to fence; a broken read must not hold strangers'
 * orders).
 */
async function teenKindForBuyer(
  userId: string,
): Promise<{ kind: AccountKind; parentEmail: string | null }> {
  try {
    if (supabaseConfigured()) {
      if (!supabaseAdminConfigured()) return { kind: "standard", parentEmail: null };
      const admin = supabaseAdmin();
      const prof = await admin
        .from("profiles")
        .select("birth_month, birth_year")
        .eq("id", userId)
        .maybeSingle();
      const birthMonth = (prof.data?.birth_month as number | null) ?? null;
      const birthYear = (prof.data?.birth_year as number | null) ?? null;
      if (birthMonth === null || birthYear === null) return { kind: "standard", parentEmail: null };
      const notifications = await admin
        .from("teen_notification_records")
        .select("status, revocation_channel, parent_email, created_at")
        .eq("account_id", userId)
        .order("created_at", { ascending: false })
        .limit(1);
      const row = (notifications.data ?? [])[0] as
        | { status: "notified" | "notice-failed" | "revoked" | "closed"; revocation_channel: string | null; parent_email: string }
        | undefined;
      if (!row) return { kind: "standard", parentEmail: null };
      return {
        kind: deriveAccountKind({
          birthMonth,
          birthYear,
          notificationStatus: row.status,
          revocationChannel: (row.revocation_channel as never) ?? null,
          now: new Date(),
        }),
        parentEmail: row.parent_email,
      };
    }
    const db = await load();
    const profile = db.profiles[userId];
    const birthMonth = profile?.birthMonth ?? null;
    const birthYear = profile?.birthYear ?? null;
    if (birthMonth === null || birthYear === null) return { kind: "standard", parentEmail: null };
    const teenPath = path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), ".devdb-teen-accounts.json");
    const raw = await fs.readFile(teenPath, "utf8").catch(() => "");
    const parsed = raw ? (JSON.parse(raw) as { records?: unknown[] }) : { records: [] };
    const mine = (Array.isArray(parsed.records) ? parsed.records : [])
      .filter(
        (r): r is { accountId: string; status: "notified" | "notice-failed" | "revoked" | "closed"; revocationChannel: string | null; parentEmail: string; createdAt: string } =>
          typeof r === "object" && r !== null && (r as { accountId?: unknown }).accountId === userId,
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const rec = mine[0];
    if (!rec) return { kind: "standard", parentEmail: null };
    return {
      kind: deriveAccountKind({
        birthMonth,
        birthYear,
        notificationStatus: rec.status,
        revocationChannel: (rec.revocationChannel as never) ?? null,
        now: new Date(),
      }),
      parentEmail: rec.parentEmail,
    };
  } catch (e) {
    console.error("[webhook] teen-kind read failed (fail-soft to standard):", e);
    return { kind: "standard", parentEmail: null };
  }
}

/** The fence's parent notice — the parent of record learns the
 *  order was held, in the same act that holds it (QA §10(ii)).
 *  Best-effort: a mail failure never un-holds the order. */
async function notifyTeenOrderHeld(input: {
  parentEmail: string | null;
  teenEmail: string;
  productSlug: string;
  orderId: string;
}): Promise<void> {
  if (!input.parentEmail) return;
  try {
    const { randomUUID } = await import("crypto");
    await sendTeenMail(
      buildOrderBlockedParentMail({
        messageId: randomUUID(),
        to: input.parentEmail,
        teenEmail: input.teenEmail,
        productSlug: input.productSlug,
        nowIso: new Date().toISOString(),
      }),
    );
  } catch (e) {
    console.error(`[webhook] teen-held parent notice failed for order ${input.orderId}:`, e);
  }
}

/**
 * The founding-reservation statuses (R-01 deposit test — Instrument
 * Spec, files/Deposit Test - Instrument Spec - 2026-10-25.md; ruled
 * AS BUILT Oct 26, 2026; intake built Oct 28, 2026). A reservation
 * is a paid, refundable 50% deposit on a catalog product: NOT a
 * sale, NOT revenue (spec §1 — the deposit is a liability line,
 * "Founding deposits held, refundable"), and it grants NOTHING
 * before gate-off. The status family is built, deliberately, to be
 * invisible to every computation that reads orders as sales:
 *  - NOT "paid"/"active" → outside HEALABLE_STATUSES (the A3
 *    claim-heal can never launder a deposit into a grant — gate-off
 *    conversion is the spec §4 balance-code act, reconciled 1:1
 *    against Money's tracker, never an automatic heal);
 *  - NOT in refund-class.ts's UNIT_STATUSES ("paid"/"refunded") →
 *    a deposit never counts as a sold unit, and a refunded deposit
 *    (status reservation_refunded, NOT bare "refunded") never
 *    enters the refund panel's unit denominators — the panel names
 *    these rows on its excluded-statuses line instead, and Money's
 *    tally reads the instrument from its own tracker;
 *  - NOT counted by the paid/active readers (the PLUS-savings
 *    fence inputs, the discount register's rotation math) that
 *    treat "paid"/"active" as completed purchases.
 * The row itself carries the reserved CATALOG slug in product_slug
 * (the orders.product_slug FK target — a reserve-* slug there
 * would violate the FK on the Supabase face) and the reservation's
 * own identity in raw / the dev row's `reservation` field.
 * Lifecycle: reservation_deposit → reservation_refunded |
 * reservation_disputed (the webhook's reservation revoke flip —
 * revokeReservationForOrder below; the generic revoke tiers never
 * touch a reservation row). At gate-off the balance act converts
 * the reservation against a NEW ordinary order; this row's terminal
 * state stays as its audit.
 */
export const RESERVATION_STATUS = "reservation_deposit";
export const RESERVATION_REFUNDED_STATUS = "reservation_refunded";
export const RESERVATION_DISPUTED_STATUS = "reservation_disputed";

/** True when `productSlug` may be granted to an account holding these
 *  entitlements: always for non-ladder products; for a ladder rung, only
 *  when the prerequisite is actively held (directly or via a cover). */
export function ladderPrerequisiteHeld(entitlements: Entitlement[], productSlug: string): boolean {
  const rung = ladderRung(productSlug);
  if (!rung) return true;
  const owned = new Set(activeEntitlements(entitlements).map((e) => e.productSlug));
  return coveringSlug(rung.prerequisite, owned) !== null;
}

export interface GrantInput {
  userEmail: string;
  /** Checkout custom-data user id, when the buyer was signed in. Preferred
   *  over the email match — emails get typed wrong; ids don't. */
  userId?: string | null;
  productSlug: string;
  orderId: string;
  /** The event's own order status, recorded on the order row as-is. The
   *  webhook's payment gate only lets completed payments reach this
   *  function ("paid", or "paid"/"active" for subscriptions), so this is
   *  never a pending/failed state. Defaults to "paid" for internal calls. */
  orderStatus?: string | null;
  amountCents?: number;
  termDays?: number | null;
  /** Gift purchases (lib/gifts.ts): when present, userEmail names
   *  the RECIPIENT — the account the entitlement is born in — and
   *  this carries the purchaser + the recipient's name for the
   *  order record. The grant machinery treats the call exactly like
   *  any other (the fences judge the recipient's own holdings);
   *  only the order row's bookkeeping differs. */
  gift?: { recipientName: string; purchaserEmail: string } | null;
  /** Discount-register reconciliation (Oct 26, 2026): when the
   *  webhook's follow-up read found this order redeemed a code the
   *  register never minted, the string rides here so the order row
   *  is its reconciliation record (design §3.2.3 — the fence path
   *  still decides the grant). Mismatch holds do NOT travel through
   *  the grant path at all — they are recorded by
   *  recordDiscountBindingHold below, granting nothing. */
  discount?: { code: string; state: "unknown_code" } | null;
  /** BYOB provisioning (lib/byob.ts, Oct 27, 2026): the buyer's
   *  pick for a Build Your Own Bundle order, parsed from the
   *  checkout's custom data by the webhook (parseByobPicks). The
   *  grant path RE-VALIDATES it before writing anything — a caller
   *  can never widen a pick by handing this function a list it
   *  didn't check. A BYOB slug with no valid pick grants NOTHING:
   *  the order records held_byob_pick and reconciles by hand. */
  byobPicks?: readonly string[] | null;
  /** The pick string EXACTLY as the checkout carried it (evidence
   *  for the held record — what the buyer/bookmark actually claimed,
   *  so the human reconciliation works from the claim, not a
   *  reconstruction). Recorded only on held rows. */
  byobPicksRaw?: string | null;
}

/** The OrderRecord gift object for a grant call, or undefined for
 *  an ordinary purchase (the field stays absent, never null, on
 *  non-gift rows). */
function giftRecordOf(input: GrantInput): OrderRecord["gift"] {
  if (!input.gift) return undefined;
  return {
    recipientName: input.gift.recipientName,
    recipientEmail: input.userEmail.trim().toLowerCase(),
    purchaserEmail: input.gift.purchaserEmail,
  };
}

/** The Supabase raw gift keys for a grant call (merged into the
 *  order row's raw beside the via/user_email keys). */
function giftRawOf(input: GrantInput): Record<string, unknown> {
  if (!input.gift) return {};
  return {
    gift: true,
    recipient_name: input.gift.recipientName,
    recipient_email: input.userEmail.trim().toLowerCase(),
    purchaser_email: input.gift.purchaserEmail,
  };
}

/** The OrderRecord discount object for a grant call, or undefined
 *  when the order's redemption was not an unknown code (the field
 *  stays absent on ordinary rows). */
function discountRecordOf(input: GrantInput): OrderRecord["discount"] {
  if (!input.discount) return undefined;
  return { code: input.discount.code, boundEmail: null, state: "unknown_code" };
}

/** The Supabase raw discount keys for a grant call. */
function discountRawOf(input: GrantInput): Record<string, unknown> {
  if (!input.discount) return {};
  return { discount_code: input.discount.code, discount_state: "unknown_code" };
}

/** The BYOB verdict for a grant call: non-null only when the
 *  purchased product is a BYOB tier. The grant faces branch on it —
 *  ok → provision the components; not ok → hold the order. Re-run
 *  at every write point (validation is pure; a stored or handed-in
 *  list is never trusted on its own say-so). */
function byobVerdictOf(input: GrantInput): ByobPickVerdict | null {
  if (!isByobSlug(input.productSlug)) return null;
  return validateByobPicks(input.byobPicks ?? [], input.productSlug);
}

/** The OrderRecord BYOB object for a grant call, or undefined when
 *  the order is not BYOB or its pick did not validate (the field
 *  stays absent on held rows — an unvalidated pick is recorded as
 *  the raw claim in raw / the hold log, never in this shape). */
function byobRecordOf(input: GrantInput): OrderRecord["byob"] {
  const verdict = byobVerdictOf(input);
  if (!verdict || !verdict.ok) return undefined;
  return { picks: verdict.picks };
}

/** The OrderRecord BYOB-held claim for a grant call, or undefined
 *  when the order is not BYOB or its pick validated (the field
 *  stays absent on ordinary and granted rows). The dev-face twin of
 *  byobRawOf's held branch: the failure class + detail + the raw
 *  pick string ride the row, so a dev reconciliation reads the same
 *  claim the Supabase raw carries (provisioning verify F-1 — the
 *  dev held rows originally recorded none of it). */
function byobHeldRecordOf(input: GrantInput): OrderRecord["byobHeld"] {
  const verdict = byobVerdictOf(input);
  if (!verdict || verdict.ok) return undefined;
  return {
    reason: verdict.reason,
    detail: verdict.detail,
    picksRaw: input.byobPicksRaw ?? null,
  };
}

/** The Supabase raw BYOB keys for a grant call: the validated pick
 *  list on granted/unmatched rows (the claim-heal reads it back);
 *  on held rows the reason + the raw claim instead. */
function byobRawOf(input: GrantInput): Record<string, unknown> {
  const verdict = byobVerdictOf(input);
  if (!verdict) return {};
  if (verdict.ok) return { byob_picks: verdict.picks };
  return {
    byob_held: verdict.reason,
    byob_picks_raw: input.byobPicksRaw ?? null,
  };
}

/**
 * RETIRED (Pricing Simplification Move 1, Oct 28, 2026): issuance
 * at the PLUS term grant is gone with PLUS10 — the register issues
 * nothing, so there is nothing to draw at a term grant. The hook
 * and its call sites stand as a deliberate no-op so the grant
 * paths' shape is unchanged; the register's own issueOnTermGrant
 * answers the retired null to any other caller.
 */
async function afterTermGrant(_input: GrantInput, _userId: string): Promise<void> {
  // No-op by retirement (see the note above).
  void _input;
  void _userId;
}

/**
 * Webhook entry point: grant a purchased product to the buyer. Dispatches on
 * mode — Postgres (service role) in production, the dev JSON store locally.
 * Returns the entitlement, or null when the buyer could not be resolved
 * (the order is still recorded for reconciliation where the schema allows).
 */
export async function grantForOrder(input: GrantInput): Promise<Entitlement | null> {
  if (supabaseConfigured()) return grantForOrderSupabase(input);
  return grantForOrderDev(input);
}

/**
 * DIAGNOSTIC ENROLMENT GRANTS (Diagnostic Code Enforcement, Oct 26,
 * 2026) — the grant write at the pilot path's enrolment seam. The
 * Diagnostic has NO checkout: enrolments are issued by the Desk
 * against the pilot ledger (institutional cohorts at Money's $495
 * ledger; individual seats on the pilot path), so this function is
 * the one write that turns an issued enrolment into the entitlement
 * the access layer's canDiagnostic predicate binds to. The grant is
 * ROUTE-LEVEL: one call writes exactly one route's slug
 * (diagnostic-2021 | diagnostic-2024). Idempotent per account+route —
 * re-issuing an enrolment returns the live row instead of stacking a
 * second one. No orders row is written on either face: pilot sales
 * are not processor orders, and the pilot ledger is their record of
 * record (an invented app-side order row would corrupt the revenue
 * counts that read public.orders).
 */
export interface DiagnosticEnrollmentInput {
  /** The enrolled account, resolved by the caller at issue time (the
   *  pilot path issues seats to named accounts; resolution is never
   *  guessed here). Verified against the store on both faces. */
  userId: string;
  userEmail: string;
  /** The ONE route this enrolment opens. */
  edition: DiagnosticEdition;
  /** Paid enrolment: the pilot ledger / invoice reference, recorded
   *  as the entitlement's order_id (text, no FK). Comp: null. */
  orderRef: string | null;
  /** Who issued the enrolment (audit — never blank). */
  grantedBy: string;
}

export async function grantDiagnosticEnrollment(
  input: DiagnosticEnrollmentInput,
): Promise<Entitlement | null> {
  if (supabaseConfigured()) return grantDiagnosticEnrollmentSupabase(input);
  return grantDiagnosticEnrollmentDev(input);
}

async function grantDiagnosticEnrollmentDev(
  input: DiagnosticEnrollmentInput,
): Promise<Entitlement | null> {
  const slug = diagnosticSlugForEdition(input.edition);
  const store = new DevFileStore();
  const db = await load();
  const byId = db.users.find((u) => u.id === input.userId) ?? null;
  const user = byId ?? (await store.findUserByEmail(input.userEmail.trim().toLowerCase()));
  if (!user) {
    console.error(
      `[diagnostic-grant] no dev account for ${input.userEmail} — enrolment NOT granted`,
    );
    return null;
  }
  const now = new Date();
  const existing = (await store.listEntitlements(user.id)).find(
    (e) => e.productSlug === slug && isActive(e, now),
  );
  if (existing) return existing;
  const ent = await store.grantEntitlement(
    user.id,
    slug,
    input.orderRef ? "purchase" : "admin",
    input.orderRef,
    null,
  );
  if (!input.orderRef) {
    const grant: GrantRecord = {
      id: newId("grant"),
      kind: "owner-comp",
      userId: user.id,
      email: user.email,
      grantedBy: input.grantedBy,
      grantedAt: now.toISOString(),
      slugsGranted: [slug],
      slugsAlreadyActive: [],
    };
    await store.recordGrant(grant);
  }
  return ent;
}

async function grantDiagnosticEnrollmentSupabase(
  input: DiagnosticEnrollmentInput,
): Promise<Entitlement | null> {
  if (!supabaseAdminConfigured()) {
    console.error(
      `[diagnostic-grant] SUPABASE_SERVICE_ROLE_KEY unset — cannot write the enrolment for ${input.userEmail}`,
    );
    return null;
  }
  const slug = diagnosticSlugForEdition(input.edition);
  const admin = supabaseAdmin();
  const email = input.userEmail.trim().toLowerCase();
  let userId: string | null = null;
  const byId = await admin.from("profiles").select("id").eq("id", input.userId).maybeSingle();
  if (byId.data) userId = byId.data.id as string;
  if (!userId) {
    const byEmail = await admin.from("profiles").select("id").eq("email", email).maybeSingle();
    if (byEmail.data) userId = byEmail.data.id as string;
  }
  if (!userId) {
    console.error(
      `[diagnostic-grant] no account for ${email} — enrolment NOT granted (pilot seats issue to named accounts; nothing written)`,
    );
    return null;
  }
  const now = new Date();
  const priorRows = await admin.from("entitlements").select("*").eq("user_id", userId);
  const prior = (priorRows.data ?? [])
    .map((row) => entitlementFromRow(row))
    .find((e) => e.productSlug === slug && isActive(e, now));
  if (prior) return prior;
  const entRes = await admin
    .from("entitlements")
    .insert({
      user_id: userId,
      product_slug: slug,
      source: input.orderRef ? "purchase" : "admin",
      order_id: input.orderRef,
      starts_at: now.toISOString(),
      expires_at: null,
    })
    .select("*")
    .single();
  if (entRes.error) {
    console.error(`[diagnostic-grant] entitlement insert failed for ${email}: ${entRes.error.message}`);
    return null;
  }
  if (!input.orderRef) {
    const grantRes = await admin.from("ops_grants").insert({
      user_id: userId,
      email,
      source: "owner-comp",
      granted_by: input.grantedBy,
      slugs_granted: [slug],
      slugs_already_active: [],
    });
    if (grantRes.error) {
      console.error(`[diagnostic-grant] ops_grants insert failed for ${email}: ${grantRes.error.message}`);
    }
  }
  return entitlementFromRow(entRes.data);
}

/**
 * GIFT HOLDS (the narrow gift exception, Oct 24, 2026): a gift order
 * the webhook refuses BEFORE the grant path — recipient fence,
 * full-price fence, non-giftable product — is recorded under its
 * held status and grants NOTHING, following the held family
 * convention (ladder / PLUS10): the row is the reconciliation
 * record, a human grants by hand when the facts check out or
 * refunds under the universal refund law. The row's status is
 * deliberately NOT healable (HEALABLE_STATUSES is paid/active), so
 * the A3 claim-heal can never launder a held gift into a grant.
 * Idempotent per order id: a redelivery of a held gift changes
 * nothing.
 */
export async function recordGiftHold(input: {
  orderId: string;
  productSlug: string;
  amountCents: number;
  status: string;
  recipientName: string;
  recipientEmail: string;
  purchaserEmail: string;
  purchaserUserId: string | null;
}): Promise<void> {
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) {
      console.error(`[webhook] gift hold for order ${input.orderId} could not be recorded — service key unset`);
      return;
    }
    const admin = supabaseAdmin();
    const existing = await admin.from("orders").select("id").eq("id", input.orderId).maybeSingle();
    if (existing.data) return;
    const { error } = await admin.from("orders").insert({
      id: input.orderId,
      user_id: null,
      product_slug: input.productSlug,
      amount_cents: input.amountCents,
      status: input.status,
      raw: {
        user_email: input.recipientEmail || input.purchaserEmail,
        via: "lemonsqueezy",
        gift: true,
        gift_hold: input.status,
        recipient_name: input.recipientName,
        recipient_email: input.recipientEmail,
        purchaser_email: input.purchaserEmail,
        purchaser_user_id: input.purchaserUserId,
      },
    });
    if (error) console.error(`[webhook] gift hold insert failed for ${input.orderId}: ${error.message}`);
    return;
  }
  const store = new DevFileStore();
  await store.recordOrder({
    id: input.orderId,
    userId: null,
    userEmail: input.recipientEmail || input.purchaserEmail,
    productSlug: input.productSlug,
    amountCents: input.amountCents,
    status: input.status,
    gift: {
      recipientName: input.recipientName,
      recipientEmail: input.recipientEmail,
      purchaserEmail: input.purchaserEmail,
    },
    createdAt: new Date().toISOString(),
  });
}

/**
 * BYOB PICK HOLDS (fulfillment/provisioning design, Oct 27, 2026 —
 * lib/byob.ts carries the pick law): a BYOB order whose pick cannot
 * be read or fails validation is recorded under held_byob_pick and
 * grants NOTHING, in the held family convention — the row is the
 * reconciliation record (the raw claim rides it, so the human works
 * from what the checkout actually carried), and the status is
 * deliberately NOT in HEALABLE_STATUSES, so neither a redelivery nor
 * the A3 claim-heal can launder it into a grant. The human act:
 * the buyer names the picks → grant by hand; otherwise refund under
 * the universal refund law. Idempotent per order id: a redelivery
 * of a held BYOB order changes nothing (the webhook answers it as
 * the hold it is, before the grant path is ever reached).
 * buyerEmail names the account the grant WOULD have been born in —
 * the buyer, or the gift recipient for a gift order (whose
 * purchaser is recorded in the gift block, as on every gift row).
 */
export async function recordByobHold(input: {
  orderId: string;
  productSlug: string;
  amountCents: number;
  buyerEmail: string;
  buyerUserId: string | null;
  /** The ByobPickFailure class + its detail, from lib/byob.ts. */
  reason: string;
  detail: string;
  /** The pick string exactly as the checkout carried it (null when
   *  the order carried none) — evidence, never parsed here. */
  picksRaw: string | null;
  gift?: { recipientName: string; purchaserEmail: string } | null;
}): Promise<void> {
  const email = input.buyerEmail.trim().toLowerCase();
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) {
      console.error(`[webhook] byob hold for order ${input.orderId} could not be recorded — service key unset`);
      return;
    }
    const admin = supabaseAdmin();
    const existing = await admin.from("orders").select("id").eq("id", input.orderId).maybeSingle();
    if (existing.data) return;
    const { error } = await admin.from("orders").insert({
      id: input.orderId,
      user_id: input.buyerUserId,
      product_slug: input.productSlug,
      amount_cents: input.amountCents,
      status: BYOB_HELD_STATUS,
      raw: {
        user_email: email,
        via: "lemonsqueezy",
        byob_held: input.reason,
        byob_picks_raw: input.picksRaw,
        ...(input.gift
          ? {
              gift: true,
              recipient_name: input.gift.recipientName,
              recipient_email: email,
              purchaser_email: input.gift.purchaserEmail,
            }
          : {}),
      },
    });
    if (error) console.error(`[webhook] byob hold insert failed for ${input.orderId}: ${error.message}`);
    return;
  }
  const store = new DevFileStore();
  await store.recordOrder({
    id: input.orderId,
    userId: input.buyerUserId,
    userEmail: email,
    productSlug: input.productSlug,
    amountCents: input.amountCents,
    status: BYOB_HELD_STATUS,
    // Verify F-1 cure: the dev row carries the same claim the
    // Supabase insert writes into raw (class + raw pick string),
    // plus the detail — the reconciler works from the claim on
    // either face.
    byobHeld: {
      reason: input.reason,
      detail: input.detail,
      picksRaw: input.picksRaw,
    },
    gift: input.gift
      ? {
          recipientName: input.gift.recipientName,
          recipientEmail: email,
          purchaserEmail: input.gift.purchaserEmail,
        }
      : undefined,
    createdAt: new Date().toISOString(),
  });
}

/**
 * DISCOUNT-BINDING HOLDS (register design §3.3, Oct 26, 2026): an
 * order whose redeemed discount code was bound to a different
 * account — or was still pooled, never issued — is recorded on the
 * BUYER's account under held_discount_binding and grants NOTHING.
 * The register burn + the holder's automatic re-issue happen in
 * lib/discount-codes.server.ts; this row is the order-side record
 * the human reconciliation act works from. That act is
 * closeDiscountBindingHold (below): grant by hand moves this row
 * to its granted state, a refund closure moves it to "refunded",
 * and the register appends reconciled_grant / reconciled_refund at
 * the act (audit S-4 cure, Oct 26, 2026). Idempotent per order id:
 * a redelivery changes nothing.
 * buyerUserId is null when the buyer resolves to no account (the
 * row still records, unmatched-shaped but NOT healable — its status
 * is outside HEALABLE_STATUSES by design).
 */
export async function recordDiscountBindingHold(input: {
  orderId: string;
  productSlug: string;
  amountCents: number;
  buyerUserId: string | null;
  buyerEmail: string;
  code: string;
  boundEmail: string | null;
}): Promise<void> {
  const email = input.buyerEmail.trim().toLowerCase();
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) {
      console.error(`[webhook] discount-binding hold for order ${input.orderId} could not be recorded — service key unset`);
      return;
    }
    const admin = supabaseAdmin();
    const existing = await admin.from("orders").select("id").eq("id", input.orderId).maybeSingle();
    if (existing.data) return;
    const { error } = await admin.from("orders").insert({
      id: input.orderId,
      user_id: input.buyerUserId,
      product_slug: input.productSlug,
      amount_cents: input.amountCents,
      status: DISCOUNT_BINDING_HELD_STATUS,
      raw: {
        user_email: email,
        via: "lemonsqueezy",
        discount_hold: DISCOUNT_BINDING_HELD_STATUS,
        discount_code: input.code,
        discount_bound_email: input.boundEmail,
      },
    });
    if (error) console.error(`[webhook] discount-binding hold insert failed for ${input.orderId}: ${error.message}`);
    return;
  }
  const store = new DevFileStore();
  await store.recordOrder({
    id: input.orderId,
    userId: input.buyerUserId,
    userEmail: email,
    productSlug: input.productSlug,
    amountCents: input.amountCents,
    status: DISCOUNT_BINDING_HELD_STATUS,
    discount: { code: input.code, boundEmail: input.boundEmail, state: "held_binding" },
    createdAt: new Date().toISOString(),
  });
}

/**
 * FOUNDING RESERVATIONS (R-01 — see RESERVATION_STATUS above for
 * the law). A paid reservation order is recorded under
 * reservation_deposit and grants NOTHING: no entitlement row is
 * written on either face, ever, by this function. The buyer is
 * resolved by the caller (the webhook resolves via
 * resolveGrantBuyer — checkout user id hint first, then email);
 * buyerUserId is null when the buyer has no account yet, which is
 * the EXPECTED shape for this instrument (the gate face is a
 * signed-out stranger intake): the row records under the checkout
 * email and reconciles at gate-off by email under the spec §4
 * balance act. Idempotent per order id, in the held family's
 * convention: a redelivery of the same order inserts nothing
 * twice and changes nothing.
 */
export async function recordReservation(input: {
  orderId: string;
  /** The reservation slug (reserve-<catalog slug>) — the
   *  deposit's own identity, from lib/reservations.ts. */
  reservationSlug: string;
  /** The catalog product held (lib/products.ts) — the orders
   *  row's product_slug (FK) and the gate-off conversion target. */
  reservedProductSlug: string;
  /** The deposit actually paid, in cents — the webhook's
   *  reservation arm has already verified it equals the line's
   *  ruled deposit exactly. */
  amountCents: number;
  /** The founding price held for this buyer, in cents (spec
   *  §1.2) — recorded so the gate-off balance act charges the
   *  held price even if the shelf price has stepped up. */
  fullPriceCents: number;
  buyerEmail: string;
  buyerUserId: string | null;
}): Promise<void> {
  const email = input.buyerEmail.trim().toLowerCase();
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) {
      console.error(`[webhook] reservation for order ${input.orderId} could not be recorded — service key unset`);
      return;
    }
    const admin = supabaseAdmin();
    const existing = await admin.from("orders").select("id").eq("id", input.orderId).maybeSingle();
    if (existing.data) return;
    const { error } = await admin.from("orders").insert({
      id: input.orderId,
      user_id: input.buyerUserId,
      product_slug: input.reservedProductSlug,
      amount_cents: input.amountCents,
      status: RESERVATION_STATUS,
      raw: {
        user_email: email,
        via: "lemonsqueezy",
        reservation: true,
        reservation_slug: input.reservationSlug,
        deposit_cents: input.amountCents,
        full_price_cents: input.fullPriceCents,
      },
    });
    if (error) console.error(`[webhook] reservation insert failed for ${input.orderId}: ${error.message}`);
    return;
  }
  const store = new DevFileStore();
  await store.recordOrder({
    id: input.orderId,
    userId: input.buyerUserId,
    userEmail: email,
    productSlug: input.reservedProductSlug,
    amountCents: input.amountCents,
    status: RESERVATION_STATUS,
    reservation: {
      slug: input.reservationSlug,
      depositCents: input.amountCents,
      fullPriceCents: input.fullPriceCents,
    },
    createdAt: new Date().toISOString(),
  });
}

const RESERVATION_STATUSES: ReadonlySet<string> = new Set([
  RESERVATION_STATUS,
  RESERVATION_REFUNDED_STATUS,
  RESERVATION_DISPUTED_STATUS,
]);

/** The status of the order row for `orderId` when that row is a
 *  RESERVATION row (any status in the reservation family), else
 *  null — the webhook's revoke branch reads this to route a refund
 *  / dispute for a deposit to the reservation flip even when the
 *  event payload carries no mappable variant (the stored order
 *  record is the authority, RT-04 discipline). */
export async function reservationStatusFor(orderId: string): Promise<string | null> {
  const status = await orderStatusFor(orderId);
  return status !== null && RESERVATION_STATUSES.has(status) ? status : null;
}

/**
 * (D) THE RESERVATION ORDER-ID CLAIM (seat ruling, Nov 12, 2026 —
 * design of record: files/Reservation Cure - BUILD RECORD (App) -
 * 2026-11-12.md §4.2–4.3, proof ruled as §4.3's (i)+(ii) together).
 *
 * Why this exists: reservation rows are deliberately OUTSIDE the
 * A3 claim-heal (the family sits outside HEALABLE_STATUSES, and
 * recordReservation writes no `unmatched` flag) so a deposit can
 * never launder into a grant — but the heal is EMAIL-keyed, so a
 * reservation whose checkout email was typed wrong (the exhibit:
 * order 10018662, `eejmill48@gmail.com`, matching no account) can
 * never reconcile by email. This claim is the order-ID-keyed
 * counterpart, and it is categorically narrower than the heal:
 * ATTACH-ONLY. It sets `user_id` on the reservation row and
 * grants, mints, and converts NOTHING — the spec §4 balance act
 * at gate-off is untouched, the row's status and amounts never
 * move, and `raw.user_email` stays exactly as typed at checkout
 * (it is the audit of what the buyer typed, typo and all).
 *
 * THE PROOF — the buyer's receipt triple (seat ruling): the LS
 * order id + the amount paid (exact cents) + the checkout email
 * AS TYPED. LS order ids are sequential, so the id alone proves
 * nothing; the amount and the as-typed email are both printed on
 * the buyer's own Lemon Squeezy receipt and held by nobody else
 * in combination. All three must match the row (id ·
 * amount_cents · raw.user_email — the email compared trimmed +
 * case-insensitively, the heal layer's comparison form; the
 * stored value was itself recorded trimmed + lowercased by
 * recordReservation). The claim attaches exactly when: the row
 * exists ∧ its status ∈ RESERVATION_STATUSES (the whole family —
 * a refunded or disputed deposit's row attaches too: the attach
 * confers nothing, and the reconciliation record should name
 * the account the deposit was the buyer's; conversion reads the
 * status, and a refunded row converts nothing) ∧ `user_id` is
 * null. Every other shape refuses with NO write: unknown id ·
 * non-reservation order · already attached · any proof element
 * wrong.
 *
 * THE KEYING CONFORM (seat ruling, Nov 12, 2026): the typed
 * identifier may be ANY of the three LS identifiers — the row id
 * (the identifier UUID) · raw.ls_order_id (the numeric API id) ·
 * raw.order_number (the buyer-facing № form). The receipt prints
 * the order number; the other two appear nowhere a buyer can see
 * them, so a claim keyed only on the row id could never be made
 * by a buyer holding only their receipt. Resolution prefers the
 * exact id, then ls_order_id, then order_number; a winning key
 * that matches MORE THAN ONE row is ambiguous and refuses
 * (proof-mismatch, logged). The rest of the proof — exact amount
 * + the as-typed checkout email — is unchanged and still required
 * in full, and the attach UPDATE keys on the RESOLVED row's id,
 * never the typed string.
 *
 * REFUSAL SEMANTICS: the result's reason is internal (server
 * logs name the failed element — the heal's ops posture); the
 * calling route collapses every refusal into ONE generic body,
 * so a claimer learns nothing about which element failed or
 * whether the order exists. Fail-closed throughout: a store
 * error refuses, never throws across the caller, never writes.
 */
export type ClaimReservationResult =
  | { claimed: true }
  | {
      claimed: false;
      reason:
        | "unknown-order"
        | "not-reservation"
        | "already-claimed"
        | "proof-mismatch"
        | "store-unavailable";
    };

export interface ReservationClaimProof {
  /** Any one of the order's three LS identifiers, exactly as the
   *  buyer holds it: the order number (the № form the receipt
   *  prints) · the numeric LS order id · the identifier UUID. */
  orderId: string;
  /** The amount paid, in exact cents. */
  amountCents: number;
  /** The checkout email as the buyer typed it at checkout. */
  checkoutEmail: string;
}

export async function claimReservationByOrderId(
  user: { id: string; email: string },
  proof: ReservationClaimProof,
): Promise<ClaimReservationResult> {
  const orderId = typeof proof.orderId === "string" ? proof.orderId.trim() : "";
  const email =
    typeof proof.checkoutEmail === "string" ? proof.checkoutEmail.trim().toLowerCase() : "";
  if (
    !orderId ||
    !email ||
    typeof proof.amountCents !== "number" ||
    !Number.isInteger(proof.amountCents) ||
    proof.amountCents <= 0
  ) {
    return { claimed: false, reason: "proof-mismatch" };
  }
  const normalized: ReservationClaimProof = { orderId, amountCents: proof.amountCents, checkoutEmail: email };
  return supabaseConfigured()
    ? claimReservationByOrderIdSupabase(user, normalized)
    : claimReservationByOrderIdDev(user, normalized);
}

async function claimReservationByOrderIdSupabase(
  user: { id: string },
  proof: ReservationClaimProof,
): Promise<ClaimReservationResult> {
  if (!supabaseAdminConfigured()) {
    console.error(
      `[claim] reservation claim for order ${proof.orderId} could not run — service key unset`,
    );
    return { claimed: false, reason: "store-unavailable" };
  }
  const admin = supabaseAdmin();
  // The keying conform's resolution: the typed string is tried
  // against all three identifiers, in the ruled precedence —
  // exact row id · raw.ls_order_id · raw.order_number. The first
  // key that matches decides; a winning key matching more than
  // one row is ambiguous and refuses (the keys are order-unique
  // by construction, so multiplicity is a data defect, not a
  // claim). Any store error refuses fail-closed.
  type ClaimRow = {
    id: string;
    status?: unknown;
    amount_cents?: unknown;
    user_id?: unknown;
    raw?: { user_email?: unknown } | null;
  };
  const cols = "id, status, amount_cents, user_id, raw";
  const byId = await admin.from("orders").select(cols).eq("id", proof.orderId).limit(2);
  if (byId.error) {
    console.error(`[claim] reservation claim read failed for order ${proof.orderId}: ${byId.error.message}`);
    return { claimed: false, reason: "store-unavailable" };
  }
  const byLsOrderId = await admin
    .from("orders")
    .select(cols)
    .contains("raw", { ls_order_id: proof.orderId })
    .limit(2);
  if (byLsOrderId.error) {
    console.error(`[claim] reservation claim read failed for order ${proof.orderId}: ${byLsOrderId.error.message}`);
    return { claimed: false, reason: "store-unavailable" };
  }
  const byOrderNumber = await admin
    .from("orders")
    .select(cols)
    .contains("raw", { order_number: proof.orderId })
    .limit(2);
  if (byOrderNumber.error) {
    console.error(`[claim] reservation claim read failed for order ${proof.orderId}: ${byOrderNumber.error.message}`);
    return { claimed: false, reason: "store-unavailable" };
  }
  const keyed: { key: string; rows: ClaimRow[] }[] = [
    { key: "id", rows: (byId.data ?? []) as ClaimRow[] },
    { key: "ls_order_id", rows: (byLsOrderId.data ?? []) as ClaimRow[] },
    { key: "order_number", rows: (byOrderNumber.data ?? []) as ClaimRow[] },
  ];
  const winner = keyed.find((k) => k.rows.length > 0);
  if (!winner) return { claimed: false, reason: "unknown-order" };
  const winnerIds = [...new Set(winner.rows.map((r) => r.id))];
  if (winnerIds.length > 1) {
    console.log(
      `[claim] reservation claim for order ${proof.orderId} refused — ambiguous ${winner.key} key matches ${winnerIds.length} rows`,
    );
    return { claimed: false, reason: "proof-mismatch" };
  }
  const row = winner.rows[0];
  const shadowed = keyed
    .filter((k) => k.key !== winner.key)
    .flatMap((k) => k.rows)
    .filter((r) => r.id !== row.id);
  if (shadowed.length > 0) {
    console.log(
      `[claim] reservation claim for order ${proof.orderId} resolved by ${winner.key} to row ${row.id}; ` +
        `${shadowed.length} lower-precedence match(es) shadowed`,
    );
  }
  if (typeof row.status !== "string" || !RESERVATION_STATUSES.has(row.status)) {
    console.log(`[claim] reservation claim for order ${proof.orderId} refused — not a reservation row`);
    return { claimed: false, reason: "not-reservation" };
  }
  if (row.user_id !== null && row.user_id !== undefined) {
    console.log(`[claim] reservation claim for order ${proof.orderId} refused — already attached`);
    return { claimed: false, reason: "already-claimed" };
  }
  const storedEmail =
    typeof row.raw?.user_email === "string" ? row.raw.user_email.trim().toLowerCase() : "";
  if (row.amount_cents !== proof.amountCents || !storedEmail || storedEmail !== proof.checkoutEmail) {
    console.log(`[claim] reservation claim for order ${proof.orderId} refused — proof mismatch`);
    return { claimed: false, reason: "proof-mismatch" };
  }
  const now = new Date();
  const claimedRaw = {
    ...(row.raw ?? {}),
    reservation_claimed_at: now.toISOString(),
    claimed_via: "order-id-claim",
  };
  // The user_id-null predicate rides the UPDATE itself, so a
  // concurrent claim that won the race makes this write land on
  // zero rows instead of overwriting the winner's attach. The
  // UPDATE keys on the RESOLVED row's id — the typed string may
  // be any of the three identifiers, never the row key itself.
  const upd = await admin
    .from("orders")
    .update({ user_id: user.id, raw: claimedRaw })
    .eq("id", row.id)
    .is("user_id", null)
    .select("id");
  if (upd.error) {
    console.error(`[claim] reservation claim write failed for order ${proof.orderId}: ${upd.error.message}`);
    return { claimed: false, reason: "store-unavailable" };
  }
  if (!upd.data || upd.data.length === 0) {
    console.log(`[claim] reservation claim for order ${proof.orderId} refused — already attached`);
    return { claimed: false, reason: "already-claimed" };
  }
  console.log(`[claim] reservation order ${proof.orderId} attached to account ${user.id} (order-id claim)`);
  return { claimed: true };
}

async function claimReservationByOrderIdDev(
  user: { id: string; email: string },
  proof: ReservationClaimProof,
): Promise<ClaimReservationResult> {
  // The dev face of the heal's mirror rule (claimUnmatchedOrdersDev):
  // the browser session id and the server store's mirror row are
  // different ids for one person — the attach names the MIRROR, the
  // account every server-side reader resolves. No mirror, no claim.
  const store = new DevFileStore();
  const srvUser = await store.findUserByEmail(user.email);
  if (!srvUser) {
    console.log(`[claim] reservation claim for order ${proof.orderId} refused — no dev mirror for the signed-in email`);
    return { claimed: false, reason: "store-unavailable" };
  }
  const db = await load();
  // The keying conform's resolution, dev face: the same
  // precedence as the Supabase face (id · lsOrderId ·
  // orderNumber) and the same ambiguity refusal. The dev
  // reservation detail carries the buyer keys beside the slug,
  // where the Supabase face carries them in raw.
  const detailOf = (o: OrderRecord) =>
    o.reservation as { lsOrderId?: unknown; orderNumber?: unknown } | null | undefined;
  const keyed: { key: string; rows: OrderRecord[] }[] = [
    { key: "id", rows: db.orders.filter((o) => o.id === proof.orderId) },
    { key: "lsOrderId", rows: db.orders.filter((o) => detailOf(o)?.lsOrderId === proof.orderId) },
    { key: "orderNumber", rows: db.orders.filter((o) => detailOf(o)?.orderNumber === proof.orderId) },
  ];
  const winner = keyed.find((k) => k.rows.length > 0);
  if (!winner) return { claimed: false, reason: "unknown-order" };
  if (new Set(winner.rows.map((o) => o.id)).size > 1) {
    console.log(
      `[claim] dev reservation claim for order ${proof.orderId} refused — ambiguous ${winner.key} key matches multiple rows`,
    );
    return { claimed: false, reason: "proof-mismatch" };
  }
  const order = winner.rows[0];
  if (!RESERVATION_STATUSES.has(order.status)) {
    console.log(`[claim] dev reservation claim for order ${proof.orderId} refused — not a reservation row`);
    return { claimed: false, reason: "not-reservation" };
  }
  if (order.userId) {
    console.log(`[claim] dev reservation claim for order ${proof.orderId} refused — already attached`);
    return { claimed: false, reason: "already-claimed" };
  }
  const storedEmail = typeof order.userEmail === "string" ? order.userEmail.trim().toLowerCase() : "";
  if (order.amountCents !== proof.amountCents || !storedEmail || storedEmail !== proof.checkoutEmail) {
    console.log(`[claim] dev reservation claim for order ${proof.orderId} refused — proof mismatch`);
    return { claimed: false, reason: "proof-mismatch" };
  }
  order.userId = srvUser.id;
  order.reservationClaim = { claimedAt: new Date().toISOString(), via: "order-id-claim" };
  await persist();
  console.log(`[claim] dev reservation order ${proof.orderId} attached to account ${srvUser.id} (order-id claim)`);
  return { claimed: true };
}

/**
 * The reservation flip for refund / dispute events — the narrow
 * counterpart to revokeForOrder, built beside it rather than
 * through it, for two structural reasons:
 *  1. revokeForOrder's fallback tiers are GRANT-shaped: with zero
 *     entitlements revoked (always true for a deposit — none exist)
 *     tier 2 would expire the buyer's entitlement for the named
 *     product and tier 3 the buyer's term entitlements. A deposit
 *     refund must have ZERO grant-side effects — the buyer may
 *     hold real purchases a reservation event has no business
 *     touching — so the generic path can never see a reservation
 *     order. This flip touches the reservation order row ONLY.
 *  2. The flip target keeps the instrument's identity
 *     (reservation_refunded / reservation_disputed, never the bare
 *     "refunded" of a completed sale), so the refund panel's
 *     UNIT_STATUSES never count a deposit as a sold unit (see
 *     RESERVATION_STATUS).
 * What DOES carry over from revokeForOrder, exactly: the F-5
 * classification capture — inseparable from the refund act,
 * UNCLASSIFIED by default, fail-soft (Money's sharpening, Oct 27,
 * 2026; a deposit refund therefore classifies unclassified until
 * Eric's determination supersedes — never d4_removal by any
 * default). Disputes are not refunds and are never captured, as in
 * the generic dispatcher. Idempotent: flipping an already-flipped
 * row reports true and changes nothing. Returns whether the order
 * row stands in the target reservation state.
 */
export async function revokeReservationForOrder(input: {
  orderId: string;
  /** The event class: "refunded" or "disputed". */
  status: "refunded" | "disputed";
  /** F-5: the refund act's reference for the classification
   *  capture (the webhook event name) — provenance only, exactly
   *  as on RevokeInput. */
  refundActRef?: string | null;
}): Promise<boolean> {
  const target =
    input.status === "refunded" ? RESERVATION_REFUNDED_STATUS : RESERVATION_DISPUTED_STATUS;
  let flipped: boolean;
  if (supabaseConfigured()) {
    flipped = false;
    if (!supabaseAdminConfigured()) {
      console.error(
        `[webhook] SUPABASE_SERVICE_ROLE_KEY unset — cannot flip reservation for order ${input.orderId}`,
      );
    } else {
      const admin = supabaseAdmin();
      const res = await admin
        .from("orders")
        .update({ status: target })
        .eq("id", input.orderId)
        .eq("status", RESERVATION_STATUS)
        .select("id");
      if (res.error) {
        console.error(`[webhook] reservation flip failed for ${input.orderId}: ${res.error.message}`);
      } else if ((res.data?.length ?? 0) > 0) {
        flipped = true;
      } else {
        // No row in the deposit state: a redelivery of an already-
        // flipped event reads the standing state as success.
        flipped = (await reservationStatusFor(input.orderId)) === target;
      }
    }
  } else {
    const db = await load();
    const order = db.orders.find((o) => o.id === input.orderId);
    if (order && order.status === RESERVATION_STATUS) {
      order.status = target;
      await persist();
      flipped = true;
    } else {
      flipped = order?.status === target;
    }
  }
  if (flipped) {
    console.log(`[webhook] reservation ${input.status} — order ${input.orderId} now ${target}`);
  }
  // F-5 CAPTURE — identical to revokeForOrder's dispatcher block
  // (see its comment): written BY the refund act itself,
  // UNCLASSIFIED by default, fail-soft. Fires whenever this
  // dispatcher records a reservation refund, whether the flip was
  // fresh or a redelivery — the capture's own ensure-semantics
  // (lib/refund-class.server.ts) make a repeat capture a no-op.
  if (input.status === "refunded") {
    try {
      await captureRefundClassification({
        orderId: input.orderId,
        refundClass: "unclassified",
        actor: "webhook",
        actRef: input.refundActRef ?? "webhook:revoke",
      });
    } catch (e) {
      console.error(
        `[webhook] F-5 refund-class capture failed for reservation order ${input.orderId}: ${e instanceof Error ? e.message : String(e)} — the flip stands; the order reads unclassified until an ops classification lands.`,
      );
    }
  }
  return flipped;
}

/** The recorded status of one order row, or null when no row
 *  exists (the webhook's redelivery handling reads this to tell an
 *  already-held order apart from an already-granted one). */
/**
 * GIFT REFUND LOCKOUT — the read-side half (lib/gifts.ts carries
 * the law; built Nov 5, 2026 on the Panel Skeptic Q3 charge): of
 * the given order ids, the ones that are GIFT orders standing in a
 * lockout status (refunded / disputed). The access seam
 * (lib/entitlements.server.ts) drops a user's entitlements bound
 * to these orders, so a born gift whose refund expiry ever missed
 * its rows still confers no access at any later read — the second
 * line behind revokeForOrder's tier-1 expiry, decided from the
 * order row's own standing state. Gift-scoped by construction:
 * non-gift orders are never returned, whatever their status (the
 * generic revoke owns those). FAIL-SOFT by design: an unreadable
 * orders state returns an empty set and logs — the primary defense
 * (expiry at refund time) has already run, and a degraded lockout
 * read must never lock a payer out of what they own (the heal's
 * fail-soft precedent); the gap is a log line, never silent.
 */
export async function giftRefundedOrderIds(orderIds: string[]): Promise<Set<string>> {
  const wanted = [...new Set(orderIds.filter((id) => typeof id === "string" && id.length > 0))];
  if (wanted.length === 0) return new Set();
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) return new Set();
    const { data, error } = await supabaseAdmin()
      .from("orders")
      .select("id, status, raw")
      .in("id", wanted);
    if (error) {
      console.error(`[gift-lockout] orders read failed for the read-side lockout: ${error.message} — proceeding unfiltered (the revoke's expiry stands as the defense)`);
      return new Set();
    }
    const locked = new Set<string>();
    for (const row of (data ?? []) as { id?: unknown; status?: unknown; raw?: { gift?: unknown } | null }[]) {
      if (row.raw?.gift === true && giftRefundLockout(typeof row.status === "string" ? row.status : null)) {
        if (typeof row.id === "string") locked.add(row.id);
      }
    }
    return locked;
  }
  const db = await load();
  const wantedSet = new Set(wanted);
  const locked = new Set<string>();
  for (const order of db.orders) {
    if (wantedSet.has(order.id) && order.gift && giftRefundLockout(order.status)) {
      locked.add(order.id);
    }
  }
  return locked;
}

export async function orderStatusFor(orderId: string): Promise<string | null> {
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) return null;
    const { data, error } = await supabaseAdmin()
      .from("orders")
      .select("status")
      .eq("id", orderId)
      .limit(1)
      .maybeSingle();
    if (error) {
      console.error(`[store] order status read failed for ${orderId}: ${error.message}`);
      return null;
    }
    return data ? String(data.status ?? "") : null;
  }
  const db = await load();
  return db.orders.find((o) => o.id === orderId)?.status ?? null;
}

/**
 * F-5 capture for the hold-closure refund act (Money's sharpening,
 * Oct 27, 2026): the classification is written inside the closure's
 * own flow — the class the operator stated at the act
 * (input.refundClass) or UNCLASSIFIED by default — via the same
 * ensure-semantics as the webhook capture (a standing human
 * classification is never overwritten; a webhook capture can be
 * superseded by the class this act carries). FAIL-SOFT: the
 * closure has landed; a capture failure is logged, never thrown,
 * and the order still reads unclassified at computation.
 */
async function captureHoldClosureClassification(input: {
  orderId: string;
  actor: string;
  refundClass?: RefundClass;
}): Promise<void> {
  try {
    await captureRefundClassification({
      orderId: input.orderId,
      refundClass: input.refundClass ?? "unclassified",
      actor: input.actor,
      actRef: "hold-closure",
    });
  } catch (e) {
    console.error(
      `[ops] F-5 refund-class capture failed for hold-closure refund of order ${input.orderId}: ${e instanceof Error ? e.message : String(e)} — the closure stands; the order reads unclassified until an ops classification lands.`,
    );
  }
}

/**
 * HOLD CLOSURE — the human reconciliation act for a
 * held_discount_binding order (register design §3.3; audit S-4
 * cure, Oct 26, 2026). This is the ONLY code path that closes such
 * a hold, it runs only when an operator invokes it (the dev ops
 * face in dev; a service-role ops act at the sitting), and there
 * is NO automated caller — no webhook arm, cron, or heal path
 * reaches it. Closure remains Eric's act; this function is its
 * paper trail:
 *   - action "grant" (grant by hand): the entitlement is granted
 *     to the BUYER's account through the same low-level writers
 *     the claim-heal uses (the fences are deliberately NOT re-run
 *     — the human verified the facts; that judgment is the act),
 *     the order row moves OFF held_discount_binding to its granted
 *     state ("paid"), the register appends `reconciled_grant`,
 *     and the buyer's code position is regularized (§3.3: a fresh
 *     draw if they hold an active PLUS term with none live).
 *   - action "refund": the refund itself is Eric's act in LS
 *     under the universal refund law; this records its estate
 *     half — the order row moves to "refunded" (any entitlement
 *     carrying the order id is expired, mirroring revoke tier 1;
 *     a held order granted none) and the register appends
 *     `reconciled_refund`. When the LS refund instead arrives as
 *     order_refunded first, revokeForOrder flips the row and the
 *     webhook appends the same event — both doors land in the
 *     same place, idempotently.
 * Idempotent: closing an already-closed hold appends nothing and
 * grants nothing twice (the register's reconciliation event is
 * the once-only marker, checked before any write).
 *
 * F-5 (Oct 27, 2026): a "refund" closure is a human refund act, so
 * it captures its refund classification inside its own flow
 * (captureHoldClosureClassification below) — the class the act
 * carries (input.refundClass, when the operator states one) or
 * UNCLASSIFIED by default. Money's rule: the class record is
 * written BY the act, never reconciled after.
 */
export async function closeDiscountBindingHold(input: {
  orderId: string;
  action: "grant" | "refund";
  actor: string;
  /** F-5: the refund class the closure act carries, when the
   *  operator states one at the act. Absent → the capture records
   *  "unclassified" and Eric's determination supersedes later. */
  refundClass?: RefundClass;
}): Promise<{ closed: boolean; already?: boolean; reason?: string; grantedUserId?: string }> {
  // The register event is the once-only closure marker: if this
  // order's hold already closed (either door), nothing re-fires.
  const status = await orderStatusFor(input.orderId);
  if (status === null) return { closed: false, reason: "order_not_found" };
  if (status !== DISCOUNT_BINDING_HELD_STATUS) {
    // Not (or no longer) a held row. A row already sitting in the
    // action's target state (paid / refunded) may still owe its
    // register event — or may already carry it, which is the
    // idempotent re-close answer. appendReconciliationEvent is
    // itself idempotent and hold-gated (it appends nothing for an
    // order that was never a binding hold), so consulting it here
    // is a safe completion, never a spurious trail.
    const target = input.action === "grant" ? "paid" : "refunded";
    if (status === target) {
      const rec = await appendReconciliationEvent({
        orderId: input.orderId,
        outcome: input.action,
        actor: input.actor,
      });
      if (rec.recorded || rec.already) {
        // The row already sits refunded (the webhook door landed
        // first): the F-5 capture's ensure-semantics make this a
        // no-op when the revoke capture already wrote the row, and
        // the guarantee when it somehow did not.
        if (input.action === "refund") await captureHoldClosureClassification(input);
        return { closed: true, already: true };
      }
      return { closed: false, reason: rec.reason ?? "not_a_binding_hold" };
    }
    return { closed: false, reason: "not_held" };
  }

  if (input.action === "refund") {
    // Expire anything carrying this order id (a held order granted
    // nothing, so this is belt-and-braces parity with revokeForOrder
    // tier 1), then move the row and append the register event.
    if (supabaseConfigured()) {
      if (!supabaseAdminConfigured()) return { closed: false, reason: "service_key_unset" };
      const admin = supabaseAdmin();
      const nowIso = new Date().toISOString();
      await admin
        .from("entitlements")
        .update({ expires_at: nowIso })
        .eq("order_id", input.orderId)
        .or(`expires_at.is.null,expires_at.gt.${nowIso}`);
      const rowRes = await admin.from("orders").select("raw").eq("id", input.orderId).maybeSingle();
      const raw =
        rowRes.data?.raw && typeof rowRes.data.raw === "object" && !Array.isArray(rowRes.data.raw)
          ? { ...(rowRes.data.raw as Record<string, unknown>) }
          : {};
      const upd = await admin
        .from("orders")
        .update({
          status: "refunded",
          raw: { ...raw, discount_hold_closed: "refund", discount_closed_by: input.actor, discount_closed_at: nowIso },
        })
        .eq("id", input.orderId);
      if (upd.error) return { closed: false, reason: `order_update_failed: ${upd.error.message}` };
    } else {
      const db = await load();
      const order = db.orders.find((o) => o.id === input.orderId);
      if (!order) return { closed: false, reason: "order_not_found" };
      const nowIso = new Date().toISOString();
      for (const list of Object.values(db.entitlements)) {
        for (const e of list) if (e.orderId === input.orderId && !e.expiresAt) e.expiresAt = nowIso;
      }
      order.status = "refunded";
      if (order.discount) order.discount = { ...order.discount, state: "reconciled_refund" };
      await persist();
    }
    const rec = await appendReconciliationEvent({
      orderId: input.orderId,
      outcome: "refund",
      actor: input.actor,
    });
    if (rec.recorded || rec.already) {
      // F-5: this closure IS the refund act for this order — its
      // classification is captured here, inside the act's own flow.
      await captureHoldClosureClassification(input);
      return { closed: true, already: rec.already };
    }
    return { closed: false, reason: rec.reason ?? "register_event_failed" };
  }

  // action "grant" — grant by hand to the buyer of record.
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) return { closed: false, reason: "service_key_unset" };
    const admin = supabaseAdmin();
    const rowRes = await admin
      .from("orders")
      .select("id, user_id, product_slug, amount_cents, raw")
      .eq("id", input.orderId)
      .maybeSingle();
    if (rowRes.error || !rowRes.data) return { closed: false, reason: "order_not_found" };
    const row = rowRes.data as {
      user_id: string | null;
      product_slug: string | null;
      raw: unknown;
    };
    if (!row.product_slug) return { closed: false, reason: "order_has_no_product" };
    const raw =
      row.raw && typeof row.raw === "object" && !Array.isArray(row.raw)
        ? { ...(row.raw as Record<string, unknown>) }
        : {};
    const buyerEmail = typeof raw.user_email === "string" ? raw.user_email : "";
    let userId = row.user_id;
    if (!userId && buyerEmail) {
      const byEmail = await admin.from("profiles").select("id").eq("email", buyerEmail).maybeSingle();
      if (byEmail.data) userId = String(byEmail.data.id);
    }
    if (!userId) return { closed: false, reason: "buyer_unresolved" };
    // Never double-grant: an entitlement already carrying this
    // order id means the grant half already landed.
    const priorEnt = await admin
      .from("entitlements")
      .select("id")
      .eq("order_id", input.orderId)
      .limit(1)
      .maybeSingle();
    const now = new Date();
    let grantedUserId = userId;
    if (!priorEnt.data) {
      const entRes = await admin
        .from("entitlements")
        .insert({
          user_id: userId,
          product_slug: row.product_slug,
          source: "purchase",
          order_id: input.orderId,
          starts_at: now.toISOString(),
          expires_at: (() => {
            const days = termDaysForSlug(row.product_slug);
            return days ? new Date(now.getTime() + days * 86_400_000).toISOString() : null;
          })(),
        })
        .select("*")
        .single();
      if (entRes.error) return { closed: false, reason: `grant_failed: ${entRes.error.message}` };
      const granted = entitlementFromRow(entRes.data);
      grantedUserId = granted.userId;
      await assignVoucherForGrant(userId, granted);
      await assignComponentCodeForGrant(userId, granted);
    }
    const upd = await admin
      .from("orders")
      .update({
        status: "paid",
        user_id: userId,
        raw: { ...raw, discount_hold_closed: "grant", discount_closed_by: input.actor, discount_closed_at: now.toISOString() },
      })
      .eq("id", input.orderId);
    if (upd.error) return { closed: false, reason: `order_update_failed: ${upd.error.message}` };
    const rec = await appendReconciliationEvent({
      orderId: input.orderId,
      outcome: "grant",
      actor: input.actor,
    });
    if (!rec.recorded && !rec.already) return { closed: false, reason: rec.reason ?? "register_event_failed" };
    return { closed: true, grantedUserId };
  }

  const store = new DevFileStore();
  const db = await load();
  const order = db.orders.find((o) => o.id === input.orderId);
  if (!order) return { closed: false, reason: "order_not_found" };
  if (!order.productSlug) return { closed: false, reason: "order_has_no_product" };
  let user: UserRecord | null = null;
  if (order.userId) user = db.users.find((u) => u.id === order.userId) ?? null;
  if (!user && order.userEmail) user = await store.findUserByEmail(order.userEmail);
  if (!user) return { closed: false, reason: "buyer_unresolved" };
  const prior = Object.values(db.entitlements)
    .flat()
    .find((e) => e.orderId === input.orderId);
  if (!prior) {
    const ent = await store.grantEntitlement(
      user.id,
      order.productSlug,
      "purchase",
      input.orderId,
      termDaysForSlug(order.productSlug),
    );
    await assignVoucherForGrant(user.id, ent);
    await assignComponentCodeForGrant(user.id, ent);
  }
  order.userId = user.id;
  order.status = "paid";
  if (order.discount) order.discount = { ...order.discount, state: "reconciled_grant" };
  await persist();
  const rec = await appendReconciliationEvent({
    orderId: input.orderId,
    outcome: "grant",
    actor: input.actor,
  });
  if (!rec.recorded && !rec.already) return { closed: false, reason: rec.reason ?? "register_event_failed" };
  return { closed: true, grantedUserId: user.id };
}

/**
 * The grant path's own buyer resolution, exported for the webhook's
 * discount reconciliation (which must compare a code's binding
 * against the account the grant WOULD land on): checkout user id
 * first (verified against the account store), then the buyer email
 * — exactly grantForOrder's order, in both modes. Returns null when
 * neither resolves (the grant would record unmatched).
 */
export async function resolveGrantBuyer(input: {
  userEmail: string;
  userIdHint?: string | null;
}): Promise<{ id: string; email: string } | null> {
  const email = input.userEmail.trim().toLowerCase();
  if (!email && !input.userIdHint) return null;
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) return null;
    const admin = supabaseAdmin();
    if (input.userIdHint) {
      const byId = await admin.from("profiles").select("id, email").eq("id", input.userIdHint).maybeSingle();
      if (byId.data) return { id: String(byId.data.id), email: String(byId.data.email) };
    }
    if (email) {
      const byEmail = await admin.from("profiles").select("id, email").eq("email", email).maybeSingle();
      if (byEmail.data) return { id: String(byEmail.data.id), email: String(byEmail.data.email) };
    }
    return null;
  }
  const db = await load();
  if (input.userIdHint) {
    const hinted = db.users.find((u) => u.id === input.userIdHint) ?? null;
    if (hinted) return { id: hinted.id, email: hinted.email };
  }
  if (email) {
    const store = new DevFileStore();
    const byEmail = await store.findUserByEmail(email);
    if (byEmail) return { id: byEmail.id, email: byEmail.email };
  }
  return null;
}

/** The display name a profile carries, by email — the gift
 *  delivery's giver line (Nov 6, 2026). Same two faces as
 *  resolveGrantBuyer; null when no profile or no name stands,
 *  and the caller falls back to the email itself. */
export async function profileDisplayName(emailRaw: string): Promise<string | null> {
  const email = emailRaw.trim().toLowerCase();
  if (!email) return null;
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) return null;
    const admin = supabaseAdmin();
    const byEmail = await admin
      .from("profiles")
      .select("display_name")
      .eq("email", email)
      .maybeSingle();
    const name = byEmail.data?.display_name;
    return typeof name === "string" && name.trim() ? name.trim() : null;
  }
  const db = await load();
  const user = db.users.find((u) => u.email.toLowerCase() === email) ?? null;
  if (!user) return null;
  const profile = db.profiles[user.id];
  return profile?.displayName?.trim() ? profile.displayName.trim() : null;
}

/**
 * The buyer's fence inputs — entitlements + orders in the shapes
 * the grant fences consume — loaded the way each mode's grant path
 * loads them. The webhook's discount reconciliation reads through
 * here so there is one loading discipline. (The orders limb's
 * original consumer, the PLUS10 savings fence, retired with PLUS10
 * — Move 1, Oct 28, 2026; the shape stands for the remaining fence
 * and reconciliation readers.)
 */
export interface FenceOrderShape {
  productSlug: string | null;
  amountCents: number;
  status: string;
  createdAt: string; // ISO
}

export async function fenceInputsForUser(
  userId: string,
): Promise<{ entitlements: Entitlement[]; orders: FenceOrderShape[] }> {
  if (supabaseConfigured()) {
    // QA-42 cure (Oct 27, 2026) — SIBLING INSTANCE, cured in the same
    // pass under its own sentence: this function used to run its own
    // admin read of the entitlements table and ignore the error
    // entirely ((data ?? [])), the same mask shape as the seam read
    // but with a DESTRUCTIVE consumer: fed a false empty, the era's
    // issuance read "PLUS term ended" and EXPIRED the member's live
    // PLUS10 code. (That consumer retired with PLUS10 — Move 1,
    // Oct 28, 2026; the discriminated-read discipline stands for
    // every fence reader.) The entitlements limb now rides the
    // discriminated seam read, and a degraded read THROWS — every
    // caller already treats a fence-input failure as "skip, the
    // reveal retry covers it", so the code is never judged on an
    // unverified set. The orders limb's error is checked the same
    // way; the configured-but-keyless posture throws too instead of
    // returning a silent empty.
    if (!supabaseAdminConfigured()) {
      throw new Error(
        "[discount-codes] fence inputs unavailable: Supabase configured but SUPABASE_SERVICE_ROLE_KEY unset — refusing to judge on an unverified empty set",
      );
    }
    const admin = supabaseAdmin();
    const read = await listEntitlementsAdmin(userId);
    if (read.status === "degraded") {
      throw new Error(
        `[discount-codes] fence inputs degraded for ${userId} (${read.errorClass}: ${read.errorMessage}) — refusing to judge a PLUS term on an unverified read`,
      );
    }
    const entitlements = read.entitlements;
    const ordRows = await admin
      .from("orders")
      .select("product_slug, amount_cents, status, created_at")
      .eq("user_id", userId);
    if (ordRows.error) {
      throw new Error(
        `[discount-codes] fence order read failed for ${userId}: ${ordRows.error.message}`,
      );
    }
    const orders = (ordRows.data ?? []).map((row) => ({
      productSlug: (row.product_slug as string | null) ?? null,
      amountCents: (row.amount_cents as number) ?? 0,
      status: (row.status as string) ?? "",
      createdAt: (row.created_at as string) ?? "",
    }));
    return { entitlements, orders };
  }
  const store = new DevFileStore();
  const entitlements = await store.listEntitlements(userId);
  const db = await load();
  const orders = db.orders
    .filter((o) => o.userId === userId)
    .map((o) => ({ productSlug: o.productSlug, amountCents: o.amountCents, status: o.status, createdAt: o.createdAt }));
  return { entitlements, orders };
}

/* PORT NOTE (Get Hired Entrance port, 2026-10-22): the two functions
 * below — entitlementForOrder and userForOrder — are ported verbatim
 * from the gethired-build branch's lib/store.server.ts. They are pure
 * additions (canonical exported neither); the Lemon Squeezy webhook's
 * Run Pack arms are their only caller. Nothing else in this file is
 * taken from the branch — canonical's grant/revoke paths, including
 * the PLUS discount fence, stand as they were. */

/**
 * The entitlement a given processor order already granted, or null —
 * the grants-by-order marker read (wave 2c). The webhook's consumable
 * grants (Run Pack unlock tokens) have no dedupe of their own: they
 * ride THIS marker. grantForOrder writes exactly one entitlement row
 * per order id (guarded by its order-row dedupe, and in production by
 * the entitlements(order_id) unique index, migration 0014), so "an
 * entitlement exists for this order" is the proof the order's grants
 * already landed; a duplicate delivery checks the marker first and
 * grants nothing twice. An order recorded UNMATCHED (no account at
 * first delivery) has no entitlement and no marker — its later heal
 * through grantForOrder is what creates the marker, so the marker can
 * never suppress a first real grant.
 */
/**
 * RT-04 buyer authority for the Run Pack (branch port, Oct 22, 2026):
 * resolve who a FRESH pack delivery may grant to. The buyer EMAIL's
 * account is the authority; the checkout custom-data user id may only
 * CORROBORATE it (the named account exists AND its email is the buyer
 * email). A hint naming any other account resolves to NO ONE — the
 * delivery records unmatched and the claim-heal attaches it later.
 * (The generic grantForOrder resolution keeps canonical's id-first
 * order for every other product; the pack's stricter authority is
 * applied by the webhook's Run Pack arm passing the RESOLVED id —
 * or null — as the grant's userId.)
 */
export async function resolvePackBuyer(input: {
  userEmail: string;
  userIdHint: string | null;
}): Promise<{ id: string; email: string } | null> {
  const email = input.userEmail.trim().toLowerCase();
  if (!email) return null;
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) return null;
    const admin = supabaseAdmin();
    const byEmail = await admin.from("profiles").select("id, email").eq("email", email).maybeSingle();
    if (byEmail.data) return { id: String(byEmail.data.id), email: String(byEmail.data.email) };
    if (input.userIdHint) {
      const byId = await admin.from("profiles").select("id, email").eq("id", input.userIdHint).maybeSingle();
      if (byId.data && String(byId.data.email).trim().toLowerCase() === email) {
        return { id: String(byId.data.id), email: String(byId.data.email) };
      }
    }
    return null;
  }
  const store = new DevFileStore();
  const byEmail = await store.findUserByEmail(email);
  if (byEmail) return { id: byEmail.id, email: byEmail.email };
  if (input.userIdHint) {
    const db = await load();
    const hinted = db.users.find((u) => u.id === input.userIdHint) ?? null;
    if (hinted && hinted.email === email) return { id: hinted.id, email: hinted.email };
  }
  return null;
}

export async function entitlementForOrder(orderId: string): Promise<Entitlement | null> {
  if (!orderId) return null;
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) return null;
    const { data, error } = await supabaseAdmin()
      .from("entitlements")
      .select("*")
      .eq("order_id", orderId)
      .limit(1)
      .maybeSingle();
    if (error) {
      console.error(`[webhook] entitlement marker read failed for order ${orderId}: ${error.message}`);
      return null;
    }
    return data ? entitlementFromRow(data) : null;
  }
  const db = await load();
  return Object.values(db.entitlements).flat().find((e) => e.orderId === orderId) ?? null;
}

/**
 * RT-04 (Oct 19, 2026) — the buyer a STORED ORDER RECORD names, or
 * null. The order record (written from the verified purchase at grant
 * time) is the authority for who bought what: revocations and dispute
 * actions resolve their buyer HERE, never from a webhook payload's
 * buyer-editable custom_data. A payload hint that names a different
 * user than this record is a mismatch to log for human
 * reconciliation — it moves nothing.
 */
export async function userForOrder(orderId: string): Promise<{ id: string; email: string } | null> {
  if (!orderId) return null;
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) return null;
    const admin = supabaseAdmin();
    const ord = await admin.from("orders").select("user_id").eq("id", orderId).maybeSingle();
    const uid = ord.data ? (ord.data as { user_id?: unknown }).user_id : null;
    if (!uid) return null;
    const prof = await admin.from("profiles").select("id, email").eq("id", String(uid)).maybeSingle();
    if (prof.data) return { id: String(prof.data.id), email: String(prof.data.email) };
    return { id: String(uid), email: "" };
  }
  const db = await load();
  const order = db.orders.find((o) => o.id === orderId);
  if (!order || !order.userId) return null;
  const user = db.users.find((u) => u.id === order.userId);
  return { id: order.userId, email: user?.email ?? order.userEmail ?? "" };
}


async function grantForOrderDev(input: GrantInput): Promise<Entitlement | null> {
  const store = new DevFileStore();
  const db = await load();

  // CFI SALE FENCE (Review 002 Decision 1, Oct 26, 2026): a CFI
  // packet order is held, never granted, until the re-base flip —
  // recorded under CFI_HELD_STATUS (non-healable) with the buyer
  // attached when resolvable, exactly the held family shape. Runs
  // before dedupe: a fenced slug can hold no legitimate prior grant
  // through this path (admin grants write no order rows).
  {
    const fencedProduct = productBySlug(input.productSlug);
    if (fencedProduct && isCfiSaleFenced(fencedProduct)) {
      const existing = db.orders.find((o) => o.id === input.orderId);
      if (!existing) {
        const buyer =
          (input.userId ? db.users.find((u) => u.id === input.userId) ?? null : null) ??
          (await store.findUserByEmail(input.userEmail));
        await store.recordOrder({
          id: input.orderId,
          userId: buyer?.id ?? null,
          userEmail: input.userEmail.trim().toLowerCase(),
          productSlug: input.productSlug,
          amountCents: input.amountCents ?? 0,
          gift: giftRecordOf(input),
          discount: discountRecordOf(input),
          status: CFI_HELD_STATUS,
          createdAt: new Date().toISOString(),
        });
      }
      console.error(
        `[webhook] CFI REFUSAL — order ${input.orderId} (${input.productSlug}) NOT granted to ` +
          `${input.userEmail}: CFI packets are non-orderable until the NFPA 1030 (2024) re-base flip ` +
          `(Review 002 Decision 1). Order recorded ${CFI_HELD_STATUS} — reconcile by REFUND under the ` +
          `universal refund law (grant by hand only after the flip).`,
      );
      return null;
    }
  }

  // TEEN PURCHASE FENCE (Teen Account Model, Nov 1, 2026; spec
  // §5): an order whose buyer resolves to a teen-kind account is
  // held, never granted — teen accounts cannot buy, and the
  // entitlement fence is an invariant with no webhook-shaped
  // hole in it. Recorded under TEEN_HELD_STATUS in the held
  // family shape (the CFI fence's dev form: buyer attached when
  // resolvable; the status is outside HEALABLE_STATUSES, so the
  // claim-heal can never launder it). The parent is notified in
  // the same act. A buyer who does not resolve falls through to
  // the ordinary unmatched path — the fence judges accounts, not
  // email strings.
  {
    const buyer =
      (input.userId ? db.users.find((u) => u.id === input.userId) ?? null : null) ??
      (await store.findUserByEmail(input.userEmail));
    if (buyer) {
      const { kind, parentEmail } = await teenKindForBuyer(buyer.id);
      if (kind !== "standard") {
        const existing = db.orders.find((o) => o.id === input.orderId);
        if (!existing) {
          await store.recordOrder({
            id: input.orderId,
            userId: buyer.id,
            userEmail: input.userEmail.trim().toLowerCase(),
            productSlug: input.productSlug,
            amountCents: input.amountCents ?? 0,
            gift: giftRecordOf(input),
            discount: discountRecordOf(input),
            status: TEEN_HELD_STATUS,
            createdAt: new Date().toISOString(),
          });
        }
        await notifyTeenOrderHeld({
          parentEmail,
          teenEmail: buyer.email,
          productSlug: input.productSlug,
          orderId: input.orderId,
        });
        console.error(
          `[webhook] TEEN REFUSAL — order ${input.orderId} (${input.productSlug}) NOT granted to ` +
            `${input.userEmail}: the buyer account's derived kind is ${kind} — teen accounts cannot buy ` +
            `(Teen Account Model §5). Order recorded ${TEEN_HELD_STATUS} — reconcile by REFUND under the ` +
            `universal refund law, or attach by hand as the adult buyer's grant when an adult placed it.`,
        );
        return null;
      }
    }
  }

  const grantTo = async (user: UserRecord): Promise<Entitlement | null> => {
    // RETIRED PLUS10 fence (Move 1, Oct 28, 2026): an order paid at
    // exactly the retired member price (90% of shelf) for a formerly
    // in-scope product is refused BY NAME — the price no longer
    // exists, for members and non-members alike. Nothing else about
    // the amount is judged here; every other amount falls through
    // to the remaining fences and the webhook's amount check.
    {
      const fence = retiredPlus10Fence(input.productSlug, input.amountCents);
      if (!fence.ok) {
        const heldStatus = PLUS10_RETIRED_HELD_STATUS;
        const existing = db.orders.find((o) => o.id === input.orderId);
        if (existing) {
          existing.userId = user.id;
          existing.status = heldStatus;
          await persist();
        } else {
          await store.recordOrder({
            id: input.orderId,
            userId: user.id,
            userEmail: input.userEmail.trim().toLowerCase(),
            productSlug: input.productSlug,
            amountCents: input.amountCents ?? 0,
            gift: giftRecordOf(input),
            status: heldStatus,
            createdAt: new Date().toISOString(),
          });
        }
        console.error(
          `[webhook] PLUS10 RETIRED REFUSAL — order ${input.orderId} (${input.productSlug}) NOT granted to ` +
            `${input.userEmail}: paid at the retired PLUS10 member price; PLUS10 retired Oct 28, 2026 (Pricing Simplification Move 1). ` +
            `Order recorded ${heldStatus} for reconciliation (refund under the universal refund law — the member price no longer exists).`,
        );
        return null;
      }
    }
    // TD member seat-discount fence (Commerce Wiring Batch, Oct 28,
    // 2026): a seat order paid at the Training Division member price
    // grants only to an account actively holding the membership, and
    // any seat amount that is neither shelf nor the member price is
    // held — no other seat discount exists in the estate.
    {
      const buyerEnts = await store.listEntitlements(user.id);
      const fence = tdSeatDiscountFence(buyerEnts, input.productSlug, input.amountCents);
      if (!fence.ok) {
        const existing = db.orders.find((o) => o.id === input.orderId);
        if (existing) {
          existing.userId = user.id;
          existing.status = TD_SEAT_HELD_STATUS;
          await persist();
        } else {
          await store.recordOrder({
            id: input.orderId,
            userId: user.id,
            userEmail: input.userEmail.trim().toLowerCase(),
            productSlug: input.productSlug,
            amountCents: input.amountCents ?? 0,
            gift: giftRecordOf(input),
            status: TD_SEAT_HELD_STATUS,
            createdAt: new Date().toISOString(),
          });
        }
        console.error(
          `[webhook] TD SEAT REFUSAL — order ${input.orderId} (${input.productSlug}) NOT granted to ` +
            `${input.userEmail}: ${fence.reason === "not_td_member" ? "member seat price paid without an active Training Division membership" : "seat amount is neither shelf nor the TD member price"}. ` +
            `Order recorded ${TD_SEAT_HELD_STATUS} for reconciliation (verify membership → grant by hand; otherwise refund per the runbook).`,
        );
        return null;
      }
    }
    // H4-02 ladder fence: refuse the grant (recorded held, granted
    // nothing) when the buyer does not hold the rung's prerequisite.
    if (!ladderPrerequisiteHeld(await store.listEntitlements(user.id), input.productSlug)) {
      const rung = ladderRung(input.productSlug);
      const existing = db.orders.find((o) => o.id === input.orderId);
      if (existing) {
        existing.userId = user.id;
        existing.status = LADDER_HELD_STATUS;
        await persist();
      } else {
        await store.recordOrder({
          id: input.orderId,
          userId: user.id,
          userEmail: input.userEmail.trim().toLowerCase(),
          productSlug: input.productSlug,
          amountCents: input.amountCents ?? 0,
          gift: giftRecordOf(input),
          status: LADDER_HELD_STATUS,
          createdAt: new Date().toISOString(),
        });
      }
      console.error(
        `[webhook] LADDER REFUSAL — order ${input.orderId} (${input.productSlug}) NOT granted to ` +
          `${input.userEmail}: prerequisite ${rung?.prerequisite} not owned. Order recorded ` +
          `${LADDER_HELD_STATUS} for reconciliation (complete the ladder → grant by hand; ` +
          `otherwise refund per the runbook).`,
      );
      return null;
    }
    // BYOB provisioning (lib/byob.ts): a bundle-pick order grants
    // its COMPONENTS, never a bare byob-N row. The pick is
    // re-validated here, at the write, whatever the caller checked:
    // an invalid pick records the order held_byob_pick ON the
    // buyer's account (never the unmatched shape, so the claim-heal
    // cannot launder it) and grants nothing. A valid pick expands
    // to one entitlement per picked packet below — each row source
    // "purchase", each bound to this order id, so revocation and
    // the refund law's kept-set math read them at order grain.
    const byobVerdict = byobVerdictOf(input);
    if (byobVerdict && !byobVerdict.ok) {
      const existing = db.orders.find((o) => o.id === input.orderId);
      if (existing) {
        existing.userId = user.id;
        existing.status = BYOB_HELD_STATUS;
        existing.byobHeld = byobHeldRecordOf(input);
        await persist();
      } else {
        await store.recordOrder({
          id: input.orderId,
          userId: user.id,
          userEmail: input.userEmail.trim().toLowerCase(),
          productSlug: input.productSlug,
          amountCents: input.amountCents ?? 0,
          gift: giftRecordOf(input),
          byobHeld: byobHeldRecordOf(input),
          status: BYOB_HELD_STATUS,
          createdAt: new Date().toISOString(),
        });
      }
      console.error(
        `[webhook] BYOB REFUSAL — order ${input.orderId} (${input.productSlug}) NOT granted to ` +
          `${input.userEmail}: pick ${byobVerdict.reason} — ${byobVerdict.detail}. ` +
          `Order recorded ${BYOB_HELD_STATUS} for reconciliation (buyer names the picks → grant by hand; ` +
          `otherwise refund per the runbook).`,
      );
      return null;
    }
    const grantSlugs = byobVerdict ? byobVerdict.picks : [input.productSlug];
    let ent: Entitlement | null = null;
    for (const slug of grantSlugs) {
      const granted = await store.grantEntitlement(
        user.id,
        slug,
        "purchase",
        input.orderId,
        input.termDays ?? null,
      );
      await assignVoucherForGrant(user.id, granted);
      await assignComponentCodeForGrant(user.id, granted);
      ent ??= granted;
    }
    // Attach the order row: record it fresh, or (the retried-unmatched
    // case) claim the unmatched row this delivery recorded earlier.
    const existing = db.orders.find((o) => o.id === input.orderId);
    if (existing) {
      existing.userId = user.id;
      await persist();
    } else {
      await store.recordOrder({
        id: input.orderId,
        userId: user.id,
        productSlug: input.productSlug,
        amountCents: input.amountCents ?? 0,
        gift: giftRecordOf(input),
        discount: discountRecordOf(input),
        byob: byobRecordOf(input),
        status: input.orderStatus ?? "paid",
        createdAt: new Date().toISOString(),
      });
    }
    if (existing && input.discount) existing.discount = discountRecordOf(input);
    if (existing && byobVerdict) existing.byob = byobRecordOf(input);
    console.log(
      byobVerdict
        ? `[webhook] granted BYOB ${input.productSlug} to ${input.userEmail} (order ${input.orderId}) — components: ${grantSlugs.join(", ")}`
        : `[webhook] granted ${input.productSlug} to ${input.userEmail} (order ${input.orderId})`,
    );
    await afterTermGrant(input, user.id);
    return ent;
  };

  // Dedupe: LS retries deliveries. If this order was already recorded, the
  // grant already happened — return it instead of appending a second
  // entitlement for the same purchase.
  const existingOrder = db.orders.find((o) => o.id === input.orderId);
  if (existingOrder) {
    const prior =
      Object.values(db.entitlements)
        .flat()
        .find((e) => e.orderId === input.orderId) ?? null;
    // A first delivery whose voucher draw failed (empty shelf at the time)
    // heals here: assignment is idempotent per order, so re-firing is safe.
    if (prior) {
      console.log(`[webhook] duplicate order ${input.orderId} — already granted, skipping`);
      await assignVoucherForGrant(prior.userId, prior);
      await assignComponentCodeForGrant(prior.userId, prior);
      await afterTermGrant(input, prior.userId);
      return prior;
    }
    // Recorded but never granted = an unmatched row (no account existed at
    // first delivery). The buyer may have created the account since —
    // re-resolve before giving up (the retry-side of the A3 claim-heal).
    // The status gate is load-bearing (gift checker catch, Oct 24, 2026):
    // gift holds are recorded in this same unmatched SHAPE (userId null +
    // userEmail) under held_gift_* statuses, and a status-blind re-resolve
    // would flip a held gift into a live grant on a differing redelivery.
    // Only rows the webhook itself recorded as completed payments
    // (HEALABLE_STATUSES) may re-resolve — the same gate the claim-heal
    // applies.
    // GIFT REFUND LOCKOUT (lib/gifts.ts; Nov 5, 2026): a recorded
    // gift order standing refunded/disputed is named as such on a
    // redelivery — it falls through to the skip below and can never
    // re-resolve into a grant (the status gate already refuses it;
    // this names the refusal in gift law's own voice).
    if (!existingOrder.userId && existingOrder.gift && giftRefundLockout(existingOrder.status)) {
      console.log(
        `[webhook] duplicate gift order ${input.orderId} — GIFT REFUND LOCKOUT: the order stands ${existingOrder.status}; a refunded gift never re-resolves into a grant`,
      );
    }
    // GIFT CLAIM WINDOW (lib/gifts.ts): a recorded gift whose
    // 12-month claim window has closed is named as such on a
    // redelivery and never re-resolves into a grant — the
    // re-resolve is a claim, and the window bounds every claim.
    const giftWindowClosed =
      !!existingOrder.gift && giftClaimWindowExpired(existingOrder.createdAt);
    if (!existingOrder.userId && giftWindowClosed) {
      console.log(
        `[webhook] duplicate gift order ${input.orderId} — GIFT CLAIM WINDOW EXPIRED: the order was purchased ${existingOrder.createdAt}; an unredeemed gift never re-resolves into a grant after its window`,
      );
    }
    if (
      !existingOrder.userId &&
      existingOrder.userEmail &&
      HEALABLE_STATUSES.has(existingOrder.status) &&
      !giftWindowClosed
    ) {
      const lateUser = await store.findUserByEmail(existingOrder.userEmail);
      if (lateUser) {
        console.log(
          `[webhook] duplicate order ${input.orderId} — buyer account now exists, granting on retry`,
        );
        return grantTo(lateUser);
      }
    }
    console.log(`[webhook] duplicate order ${input.orderId} — already recorded, skipping`);
    return null;
  }
  // Resolve the buyer: checkout custom-data user id first (only matches in
  // dev when the file store holds that exact id), then the email mirror.
  let user: UserRecord | null = null;
  if (input.userId) {
    user = db.users.find((u) => u.id === input.userId) ?? null;
  }
  if (!user) user = await store.findUserByEmail(input.userEmail);
  if (!user) {
    // BYOB with an unreadable pick holds even with no account to
    // attach it to: the row takes the unmatched SHAPE (userId null +
    // buyer email) but the held STATUS — outside HEALABLE_STATUSES,
    // so the claim-heal can never launder it when the account
    // appears. A BYOB order with a VALID pick takes the ordinary
    // unmatched path below, its validated pick recorded on the row
    // for the heal to provision from.
    const unmatchedVerdict = byobVerdictOf(input);
    if (unmatchedVerdict && !unmatchedVerdict.ok) {
      await store.recordOrder({
        id: input.orderId,
        userId: null,
        userEmail: input.userEmail.trim().toLowerCase(),
        productSlug: input.productSlug,
        amountCents: input.amountCents ?? 0,
        gift: giftRecordOf(input),
        byobHeld: byobHeldRecordOf(input),
        status: BYOB_HELD_STATUS,
        createdAt: new Date().toISOString(),
      });
      console.error(
        `[webhook] BYOB REFUSAL — order ${input.orderId} (${input.productSlug}) NOT granted to ` +
          `${input.userEmail}: pick ${unmatchedVerdict.reason} — ${unmatchedVerdict.detail}. ` +
          `Order recorded ${BYOB_HELD_STATUS} (unmatched) for reconciliation.`,
      );
      return null;
    }
    // No account: record the order UNMATCHED with the buyer email, exactly
    // the shape the Supabase path writes (user_id NULL + raw email there;
    // userId null + userEmail here). The A3 claim-heal attaches it the
    // moment an account with this email shows up. Grants nothing now.
    await store.recordOrder({
      id: input.orderId,
      userId: null,
      userEmail: input.userEmail.trim().toLowerCase(),
      productSlug: input.productSlug,
      amountCents: input.amountCents ?? 0,
      gift: giftRecordOf(input),
      discount: discountRecordOf(input),
      byob: byobRecordOf(input),
      status: input.orderStatus ?? "paid",
      createdAt: new Date().toISOString(),
    });
    console.log(
      `[webhook] no dev user for ${input.userEmail} — order ${input.orderId} (${input.productSlug}) recorded unmatched, not granted`,
    );
    return null;
  }
  return grantTo(user);
}

async function grantForOrderSupabase(input: GrantInput): Promise<Entitlement | null> {
  if (!supabaseAdminConfigured()) {
    // Production auth without the service key: nowhere safe to write. Fail
    // loud, grant nothing — the order can be reconciled from the LS
    // dashboard once the key is set. Never silently fall back to the file
    // store: production gates do not read it.
    console.error(
      "[webhook] SUPABASE_SERVICE_ROLE_KEY unset — cannot write the grant for order " +
        `${input.orderId} (${input.productSlug}, ${input.userEmail})`,
    );
    return null;
  }
  const admin = supabaseAdmin();
  const email = input.userEmail.trim().toLowerCase();

  // Dedupe first (LS retries): an existing order row means the grant was
  // already written — return it rather than appending a duplicate.
  const priorOrder = await admin.from("orders").select("id").eq("id", input.orderId).maybeSingle();
  if (priorOrder.data) {
    const priorEnt = await admin
      .from("entitlements")
      .select("*")
      .eq("order_id", input.orderId)
      .limit(1)
      .maybeSingle();
    console.log(`[webhook] duplicate order ${input.orderId} — already granted, skipping`);
    const prior = priorEnt.data ? entitlementFromRow(priorEnt.data) : null;
    // Heal a missed voucher draw the same way the fresh-grant path does
    // (idempotent per order — see the dev path note).
    if (prior) { await assignVoucherForGrant(prior.userId, prior); await assignComponentCodeForGrant(prior.userId, prior); await afterTermGrant(input, prior.userId); }
    return prior;
  }

  // CFI SALE FENCE (Review 002 Decision 1, Oct 26, 2026): a CFI
  // packet order is held, never granted, until the re-base flip.
  // Recorded BEFORE buyer resolution under CFI_HELD_STATUS with the
  // buyer email in raw (user_id NULL — the status is non-healable,
  // so the claim-heal can never launder this row regardless of the
  // id shape; the dev face carries the same fence). Reconcile by
  // REFUND under the universal refund law; grant by hand only after
  // the flip.
  {
    const fencedProduct = productBySlug(input.productSlug);
    if (fencedProduct && isCfiSaleFenced(fencedProduct)) {
      const heldRes = await admin.from("orders").insert({
        id: input.orderId,
        user_id: null,
        product_slug: input.productSlug,
        amount_cents: input.amountCents ?? 0,
        status: CFI_HELD_STATUS,
        raw: {
          user_email: email,
          via: "lemonsqueezy",
          cfi_held: true,
          ...giftRawOf(input),
          ...discountRawOf(input),
        },
      });
      if (heldRes.error) {
        console.error(`[webhook] cfi-held order insert failed for ${input.orderId}: ${heldRes.error.message}`);
      }
      console.error(
        `[webhook] CFI REFUSAL — order ${input.orderId} (${input.productSlug}) NOT granted to ` +
          `${email}: CFI packets are non-orderable until the NFPA 1030 (2024) re-base flip ` +
          `(Review 002 Decision 1). Order recorded ${CFI_HELD_STATUS} — reconcile by REFUND under the ` +
          `universal refund law (grant by hand only after the flip).`,
      );
      return null;
    }
  }

  // Resolve the buyer: custom-data user id (verified against profiles),
  // then the profile email mirror. The FK to products requires the catalog
  // seed (supabase/migrations/0002_seed_products.sql) to have run.
  let userId: string | null = null;
  if (input.userId) {
    const byId = await admin.from("profiles").select("id").eq("id", input.userId).maybeSingle();
    if (byId.data) userId = byId.data.id as string;
  }
  if (!userId) {
    const byEmail = await admin.from("profiles").select("id").eq("email", email).maybeSingle();
    if (byEmail.data) userId = byEmail.data.id as string;
  }

  // TEEN PURCHASE FENCE (Teen Account Model, Nov 1, 2026; spec
  // §5): the resolved buyer's derived kind is teen/
  // suspended → the order is held, never granted (the CFI
  // fence's supabase form: user_id NULL, the buyer email in raw,
  // the status outside HEALABLE_STATUSES so the claim-heal can
  // never launder it). The parent of record is notified in the
  // same act. An unresolved buyer falls through to the ordinary
  // unmatched path below — the fence judges accounts, not email
  // strings.
  if (userId) {
    const { kind, parentEmail } = await teenKindForBuyer(userId);
    if (kind !== "standard") {
      const heldRes = await admin.from("orders").insert({
        id: input.orderId,
        user_id: null,
        product_slug: input.productSlug,
        amount_cents: input.amountCents ?? 0,
        status: TEEN_HELD_STATUS,
        raw: {
          user_email: email,
          via: "lemonsqueezy",
          teen_held: true,
          teen_buyer_id: userId,
          ...giftRawOf(input),
          ...discountRawOf(input),
        },
      });
      if (heldRes.error) {
        console.error(`[webhook] teen-held order insert failed for ${input.orderId}: ${heldRes.error.message}`);
      }
      await notifyTeenOrderHeld({
        parentEmail,
        teenEmail: email,
        productSlug: input.productSlug,
        orderId: input.orderId,
      });
      console.error(
        `[webhook] TEEN REFUSAL — order ${input.orderId} (${input.productSlug}) NOT granted to ` +
          `${email}: the buyer account's derived kind is ${kind} — teen accounts cannot buy ` +
          `(Teen Account Model §5). Order recorded ${TEEN_HELD_STATUS} — reconcile by REFUND under the ` +
          `universal refund law, or attach by hand as the adult buyer's grant when an adult placed it.`,
      );
      return null;
    }
  }

  const now = new Date();
  const expiresAt = input.termDays
    ? new Date(now.getTime() + input.termDays * 86_400_000).toISOString()
    : null;

  // BYOB provisioning (lib/byob.ts): the pick is re-validated at the
  // write, whatever the caller checked. An invalid pick records the
  // order held_byob_pick (buyer attached when resolved; the status
  // is outside HEALABLE_STATUSES either way, so the claim-heal can
  // never launder it) and grants nothing. A valid pick expands to
  // component inserts at the grant below — never a bare byob-N row.
  const byobVerdict = byobVerdictOf(input);
  if (byobVerdict && !byobVerdict.ok) {
    const heldRes = await admin.from("orders").insert({
      id: input.orderId,
      user_id: userId,
      product_slug: input.productSlug,
      amount_cents: input.amountCents ?? 0,
      status: BYOB_HELD_STATUS,
      raw: {
        user_email: email,
        via: "lemonsqueezy",
        ...byobRawOf(input),
        ...giftRawOf(input),
        ...discountRawOf(input),
      },
    });
    if (heldRes.error) {
      console.error(`[webhook] byob-held order insert failed for ${input.orderId}: ${heldRes.error.message}`);
    }
    console.error(
      `[webhook] BYOB REFUSAL — order ${input.orderId} (${input.productSlug}) NOT granted to ` +
        `${email}: pick ${byobVerdict.reason} — ${byobVerdict.detail}. ` +
        `Order recorded ${BYOB_HELD_STATUS} for reconciliation (buyer names the picks → grant by hand; ` +
        `otherwise refund per the runbook).`,
    );
    return null;
  }

  if (!userId) {
    // No account matched (guest checkout under a different email, typo).
    // Record the order with user_id NULL and the buyer email in raw, so the
    // launch runbook's reconciliation pass can attach it by hand. A BYOB
    // order's validated pick rides raw.byob_picks — the claim-heal
    // provisions the components from it.
    const { error } = await admin.from("orders").insert({
      id: input.orderId,
      user_id: null,
      product_slug: input.productSlug,
      amount_cents: input.amountCents ?? 0,
      status: input.orderStatus ?? "paid",
      raw: { user_email: email, unmatched: true, via: "lemonsqueezy", ...giftRawOf(input), ...discountRawOf(input), ...byobRawOf(input) },
    });
    if (error) console.error(`[webhook] unmatched order insert failed: ${error.message}`);
    console.log(
      `[webhook] no account for ${email} — order ${input.orderId} (${input.productSlug}) recorded unmatched, not granted`,
    );
    return null;
  }

  // RETIRED PLUS10 fence (Move 1, Oct 28, 2026): an order paid at
  // exactly the retired member price (90% of shelf) for a formerly
  // in-scope product is refused BY NAME — the price no longer
  // exists, for members and non-members alike. Refused = held order
  // on the buyer's account, no entitlement; reconciliation is a
  // refund under the universal refund law.
  {
    const fence = retiredPlus10Fence(input.productSlug, input.amountCents);
    if (!fence.ok) {
      const heldStatus = PLUS10_RETIRED_HELD_STATUS;
      const heldRes = await admin.from("orders").insert({
        id: input.orderId,
        user_id: userId,
        product_slug: input.productSlug,
        amount_cents: input.amountCents ?? 0,
        status: heldStatus,
        raw: {
          user_email: email,
          via: "lemonsqueezy",
          plus_held: fence.reason,
          ...giftRawOf(input),
        },
      });
      if (heldRes.error) {
        console.error(`[webhook] plus10-retired order insert failed for ${input.orderId}: ${heldRes.error.message}`);
      }
      console.error(
        `[webhook] PLUS10 RETIRED REFUSAL — order ${input.orderId} (${input.productSlug}) NOT granted to ` +
          `${email}: paid at the retired PLUS10 member price; PLUS10 retired Oct 28, 2026 (Pricing Simplification Move 1). ` +
          `Order recorded ${heldStatus} for reconciliation (refund under the universal refund law — the member price no longer exists).`,
      );
      return null;
    }
  }

  // TD member seat-discount fence (Commerce Wiring Batch, Oct 28,
  // 2026 — the Supabase mirror of the dev face's fence): a seat order
  // paid at the Training Division member price grants only to an
  // account actively holding the membership; any other non-shelf
  // seat amount is held. No other seat discount exists.
  if (productBySlug(input.productSlug)?.kind === "crew") {
    const entRows = await admin.from("entitlements").select("*").eq("user_id", userId);
    const buyerEnts = (entRows.data ?? []).map((row) => entitlementFromRow(row));
    const fence = tdSeatDiscountFence(buyerEnts, input.productSlug, input.amountCents);
    if (!fence.ok) {
      const heldRes = await admin.from("orders").insert({
        id: input.orderId,
        user_id: userId,
        product_slug: input.productSlug,
        amount_cents: input.amountCents ?? 0,
        status: TD_SEAT_HELD_STATUS,
        raw: {
          user_email: email,
          via: "lemonsqueezy",
          td_seat_held: fence.reason,
          ...giftRawOf(input),
        },
      });
      if (heldRes.error) {
        console.error(`[webhook] td-seat-held order insert failed for ${input.orderId}: ${heldRes.error.message}`);
      }
      console.error(
        `[webhook] TD SEAT REFUSAL — order ${input.orderId} (${input.productSlug}) NOT granted to ` +
          `${email}: ${fence.reason === "not_td_member" ? "member seat price paid without an active Training Division membership" : "seat amount is neither shelf nor the TD member price"}. ` +
          `Order recorded ${TD_SEAT_HELD_STATUS} for reconciliation (verify membership → grant by hand; otherwise refund per the runbook).`,
      );
      return null;
    }
  }

  // H4-02 ladder fence (the backstop behind the buy surface): a ladder
  // grant without the prerequisite is refused — nothing is written to
  // entitlements, and the paid order is recorded ON the buyer's account
  // with the held status (never user_id NULL, so the claim-heal below can
  // never launder it into a grant later). Reconciliation is manual and
  // auditable: complete the ladder → grant by hand; otherwise refund.
  const rung = ladderRung(input.productSlug);
  if (rung) {
    const heldRows = await admin.from("entitlements").select("*").eq("user_id", userId);
    const heldList = (heldRows.data ?? []).map((row) => entitlementFromRow(row));
    if (!ladderPrerequisiteHeld(heldList, input.productSlug)) {
      const heldRes = await admin.from("orders").insert({
        id: input.orderId,
        user_id: userId,
        product_slug: input.productSlug,
        amount_cents: input.amountCents ?? 0,
        status: LADDER_HELD_STATUS,
        raw: {
          user_email: email,
          via: "lemonsqueezy",
          ladder_held: true,
          ...giftRawOf(input),
          prerequisite: rung.prerequisite,
        },
      });
      if (heldRes.error) {
        console.error(`[webhook] ladder-held order insert failed for ${input.orderId}: ${heldRes.error.message}`);
      }
      console.error(
        `[webhook] LADDER REFUSAL — order ${input.orderId} (${input.productSlug}) NOT granted to ` +
          `${email}: prerequisite ${rung.prerequisite} not owned. Order recorded ` +
          `${LADDER_HELD_STATUS} for reconciliation (complete the ladder → grant by hand; ` +
          `otherwise refund per the runbook).`,
      );
      return null;
    }
  }

  const grantSlugs = byobVerdict ? byobVerdict.picks : [input.productSlug];
  let granted: Entitlement | null = null;
  for (const slug of grantSlugs) {
    const entRes = await admin
      .from("entitlements")
      .insert({
        user_id: userId,
        product_slug: slug,
        source: "purchase",
        order_id: input.orderId,
        starts_at: now.toISOString(),
        expires_at: expiresAt,
      })
      .select("*")
      .single();
    if (entRes.error) {
      console.error(`[webhook] entitlement insert failed for order ${input.orderId} (${slug}): ${entRes.error.message}`);
      return null;
    }
    const row = entitlementFromRow(entRes.data);
    await assignVoucherForGrant(userId, row);
    await assignComponentCodeForGrant(userId, row);
    granted ??= row;
  }
  const orderRes = await admin.from("orders").insert({
    id: input.orderId,
    user_id: userId,
    product_slug: input.productSlug,
    amount_cents: input.amountCents ?? 0,
    status: input.orderStatus ?? "paid",
    raw: { user_email: email, via: "lemonsqueezy", ...giftRawOf(input), ...discountRawOf(input), ...byobRawOf(input) },
  });
  if (orderRes.error) {
    console.error(`[webhook] order insert failed for ${input.orderId}: ${orderRes.error.message}`);
  }
  await afterTermGrant(input, userId);
  console.log(
    byobVerdict
      ? `[webhook] granted BYOB ${input.productSlug} to ${email} (order ${input.orderId}) — components: ${grantSlugs.join(", ")}`
      : `[webhook] granted ${input.productSlug} to ${email} (order ${input.orderId})`,
  );
  return granted;
}

/**
 * A3 CLAIM-HEAL (Tier Funnel Check fix loop, Oct 18, 2026) — belt and
 * braces behind A1's account-first buy gate. If a Lemon Squeezy order
 * ever completed without a matching account (a checkout URL that
 * circulated, a typo'd email), the webhook recorded it UNMATCHED and
 * granted nothing. When an account with that buyer email appears, the
 * orders heal into its library automatically: the entitlement is
 * granted and the order row attaches.
 *
 * The payment gate runs AGAIN on the recorded row: only the statuses
 * the webhook itself accepts as completed payment heal ("paid", plus
 * "active" — the subscription_created gate's paid-equivalent). Rows
 * only exist because a gate-passing event wrote them, so this is a
 * re-check, not the control — but a hand-edited or migrated row can
 * never launder a pending/failed order into a grant through here.
 * Term: recomputed from the catalog, the same rule the webhook applies
 * to order_created (PLUS terms carry their catalog term; packets are
 * permanent). Idempotent: an order with an entitlement already attached
 * is claimed, never double-granted.
 *
 * Called from the access seam (lib/entitlements.server.ts) on the
 * signed-in path, throttled per user per process. Returns how many
 * orders healed.
 */
const HEALABLE_STATUSES = new Set(["paid", "active"]);

export async function claimUnmatchedOrders(user: { id: string; email: string }): Promise<number> {
  if (supabaseConfigured()) return claimUnmatchedOrdersSupabase(user);
  return claimUnmatchedOrdersDev(user);
}

function termDaysForSlug(productSlug: string | null): number | null {
  if (!productSlug) return null;
  const product = productBySlug(productSlug);
  return product && isPlusCarryingSlug(product.slug) ? (product.termDays ?? null) : null;
}

interface UnmatchedOrderRow {
  id: string;
  product_slug: string | null;
  status: string;
  /** The amount the order actually paid — the PLUS fence needs it:
   *  without it a PLUS-priced unmatched order could heal into a grant
   *  the webhook fence would have refused. */
  amount_cents: number | null;
  created_at: string | null;
  raw: { user_email?: unknown; unmatched?: unknown; byob_picks?: unknown; gift?: unknown } | null;
}


const RUN_PACK_SLUG = "gethired-run-pack";

/**
 * Mint a claim-healed Run Pack order's unlock tokens — the heal-side
 * twin of the webhook's Run Pack branch (app/api/webhooks/
 * lemonsqueezy/route.ts: grantUnlocks(buyer, 4, "run_pack") +
 * grantUnlocks(buyer, 1, "ai_review")). DUPLICATED here on purpose,
 * not factored into a helper shared with the webhook:
 * lib/gethired.server.ts (grantUnlocks' home) value-imports
 * DevFileStore from THIS module, so a reverse value import would
 * close a runtime cycle — the type-only import at the top of this
 * file is the one safe direction, per its note. The duplicated mint
 * is small and backend-native: the same 5 ledger rows grantUnlocks
 * writes (4 loop tokens, then the review token as its OWN source —
 * never a 5th loop token), through each backend's own store.
 *
 * Callers invoke this ONLY on the branch where the heal just created
 * the order's marker entitlement — never on the prior-marker
 * (attach-only) branch — which is what makes the mint idempotent
 * across duplicate heals. Returns how many tokens landed (5 on
 * success); a failure logs and reports what landed — a short mint is
 * a reconciliation item, never a reason to un-heal the order.
 *
 * PORT NOTE (Get Hired Entrance port, 2026-10-22): ported from the
 * gethired-build branch with the claim arms below — the truncated
 * census never listed this file, but the heal is engine behavior
 * (battery C1–C3) and has no other home.
 */
async function mintRunPackUnlocksForClaim(
  target: { id: string; email: string },
  orderId: string,
): Promise<number> {
  const sources = ["run_pack", "run_pack", "run_pack", "run_pack", "ai_review"] as const;
  if (!supabaseConfigured()) {
    const store = new DevFileStore();
    const grantedAt = new Date().toISOString();
    let minted = 0;
    for (const source of sources) {
      // ORDER-bound mint (RT-04 re-attack): heal-minted tokens carry
      // their order id exactly like webhook-minted ones, so a later
      // refund/dispute for this order acts on them at order grain.
      await store.addGetHiredUnlock({
        id: newId("ghunl"),
        userId: target.id,
        source,
        grantedAt,
        purchaseId: orderId,
      });
      minted++;
    }
    console.log(
      `[claim] healed Run Pack order ${orderId} minted ${minted} unlock token(s) for ${target.email} (4 run_pack + 1 ai_review)`,
    );
    return minted;
  }
  if (!supabaseAdminConfigured()) {
    console.error(
      `[claim] SUPABASE_SERVICE_ROLE_KEY unset — cannot mint Run Pack unlocks for healed order ${orderId} (${target.email})`,
    );
    return 0;
  }
  const grantedAt = new Date().toISOString();
  const { data, error } = await supabaseAdmin()
    .from("career_get_hired_unlocks")
    .insert(
      sources.map((source) => ({
        user_id: target.id,
        source,
        granted_at: grantedAt,
        purchase_id: orderId,
      })),
    )
    .select("id");
  if (error) {
    console.error(`[claim] Run Pack unlock mint failed for healed order ${orderId}: ${error.message}`);
    return 0;
  }
  const minted = (data ?? []).length;
  console.log(
    `[claim] healed Run Pack order ${orderId} minted ${minted} unlock token(s) for ${target.email} (4 run_pack + 1 ai_review)`,
  );
  return minted;
}

async function claimUnmatchedOrdersSupabase(user: { id: string; email: string }): Promise<number> {
  if (!supabaseAdminConfigured()) return 0;
  const email = user.email.trim().toLowerCase();
  if (!email) return 0;
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("orders")
    .select("id, product_slug, status, amount_cents, created_at, raw")
    .is("user_id", null);
  if (error) {
    console.error(`[claim] unmatched order scan failed for ${email}: ${error.message}`);
    return 0;
  }
  const rows = ((data ?? []) as UnmatchedOrderRow[]).filter(
    (r) =>
      r.raw?.unmatched === true &&
      typeof r.raw?.user_email === "string" &&
      (r.raw.user_email as string).trim().toLowerCase() === email,
  );
  let healed = 0;
  const now = new Date();
  for (const row of rows) {
    // GIFT REFUND LOCKOUT (lib/gifts.ts; Nov 5, 2026): a gift row
    // standing refunded or disputed is refused BY NAME, ahead of
    // the generic payment gate below — the refusal reads as what
    // it is (the gift's money went back; the gift is dead), never
    // as a generic not-a-completed-payment skip, and the fence is
    // gift law, so no future widening of HEALABLE_STATUSES can
    // ever admit a refunded gift through here.
    if (row.raw?.gift === true && giftRefundLockout(row.status)) {
      console.log(`[claim] gift order ${row.id} for ${email} NOT healed — GIFT REFUND LOCKOUT: the order stands ${row.status}; a refunded gift never delivers`);
      continue;
    }
    // GIFT CLAIM WINDOW (lib/gifts.ts; GF-1 terms: an unredeemed
    // gift expires 12 months from purchase): a gift row whose claim
    // window has closed is refused BY NAME, beside the lockout
    // fence and ahead of the generic payment gate — the row stays
    // unmatched for human reconciliation. Gift law only: an
    // ordinary unmatched order carries no claim window and never
    // meets this fence. row.created_at is the estate's recording
    // of the purchase instant, already selected above.
    if (row.raw?.gift === true && giftClaimWindowExpired(row.created_at)) {
      console.log(`[claim] gift order ${row.id} for ${email} NOT healed — GIFT CLAIM WINDOW EXPIRED: the order was purchased ${row.created_at}; an unredeemed gift expires 12 months from purchase`);
      continue;
    }
    if (!HEALABLE_STATUSES.has(row.status)) {
      console.log(`[claim] order ${row.id} for ${email} NOT healed — recorded status ${row.status} is not a completed payment`);
      continue;
    }
    const healedRaw = {
      ...(row.raw ?? {}),
      unmatched: false,
      healed_at: now.toISOString(),
      healed_via: "claim-on-auth",
    };
    const priorEnt = await admin
      .from("entitlements")
      .select("*")
      .eq("order_id", row.id)
      .limit(1)
      .maybeSingle();
    if (priorEnt.data) {
      // Grant exists (a retried delivery won the race) — attach only.
      await admin.from("orders").update({ user_id: user.id, raw: healedRaw }).eq("id", row.id);
      healed++;
      continue;
    }
    // H4-02 fence, claim side: an unmatched ladder order heals only when
    // the account NOW holds the prerequisite (checked fresh per row, so
    // a guide order healed earlier in this same scan counts). Otherwise
    // the row stays unmatched and ungranted — the heal never becomes the
    // leak the webhook fence closed.
    const claimRung = ladderRung(row.product_slug ?? "");
    if (claimRung) {
      const entRows = await admin.from("entitlements").select("*").eq("user_id", user.id);
      const heldList = (entRows.data ?? []).map((r) => entitlementFromRow(r));
      if (!ladderPrerequisiteHeld(heldList, row.product_slug ?? "")) {
        console.log(
          `[claim] order ${row.id} for ${email} NOT healed — ladder prerequisite ${claimRung.prerequisite} not owned (H4-02 fence)`,
        );
        continue;
      }
    }
    // RETIRED PLUS10 fence, claim side (Move 1, Oct 28, 2026): an
    // unmatched order paid at the retired member price NEVER heals —
    // the price no longer exists. The row stays unmatched and
    // ungranted; reconciliation refunds it by hand.
    {
      const fence = retiredPlus10Fence(row.product_slug ?? "", row.amount_cents);
      if (!fence.ok) {
        console.log(
          `[claim] order ${row.id} for ${email} NOT healed — PLUS10 retired: paid at the retired member price (plus10_retired)`,
        );
        continue;
      }
    }
    // TD member seat-discount fence, claim side: an unmatched seat
    // order at the member price heals only when the claiming account
    // actively holds the membership; any other non-shelf seat amount
    // never heals (Commerce Wiring Batch, Oct 28, 2026).
    if (productBySlug(row.product_slug ?? "")?.kind === "crew") {
      const entRows = await admin.from("entitlements").select("*").eq("user_id", user.id);
      const claimList = (entRows.data ?? []).map((r) => entitlementFromRow(r));
      const fence = tdSeatDiscountFence(claimList, row.product_slug ?? "", row.amount_cents);
      if (!fence.ok) {
        console.log(
          `[claim] order ${row.id} for ${email} NOT healed — TD seat fence: ${fence.reason} (member seat price requires an active Training Division membership)`,
        );
        continue;
      }
    }
    const termDays = termDaysForSlug(row.product_slug);
    const expiresAt = termDays ? new Date(now.getTime() + termDays * 86_400_000).toISOString() : null;
    // BYOB heal (lib/byob.ts): an unmatched bundle-pick order heals
    // into its COMPONENTS, provisioned from the pick recorded on the
    // row at delivery — re-validated here, at the write. A row whose
    // recorded pick no longer validates (or never carried one) does
    // NOT heal: it stays unmatched for human reconciliation. The
    // heal never invents a pick.
    let healSlugs: string[] = [row.product_slug ?? ""];
    if (row.product_slug && byobPickCount(row.product_slug) !== null) {
      const stored = Array.isArray(row.raw?.byob_picks)
        ? (row.raw.byob_picks as unknown[]).filter(
            (s): s is string => typeof s === "string",
          )
        : [];
      const verdict = validateByobPicks(stored, row.product_slug);
      if (!verdict.ok) {
        console.log(
          `[claim] order ${row.id} for ${email} NOT healed — BYOB pick ${verdict.reason}: ${verdict.detail} (reconcile by hand)`,
        );
        continue;
      }
      healSlugs = verdict.picks;
    }
    let healedEnt: Entitlement | null = null;
    let healInsertFailed = false;
    for (const slug of healSlugs) {
      const entRes = await admin
        .from("entitlements")
        .insert({
          user_id: user.id,
          product_slug: slug,
          source: "purchase",
          order_id: row.id,
          starts_at: now.toISOString(),
          expires_at: expiresAt,
        })
        .select("*")
        .single();
      if (entRes.error) {
        console.error(`[claim] entitlement insert failed for order ${row.id} (${slug}): ${entRes.error.message}`);
        healInsertFailed = true;
        break;
      }
      const healedRow = entitlementFromRow(entRes.data);
      await assignVoucherForGrant(user.id, healedRow);
      await assignComponentCodeForGrant(user.id, healedRow);
      healedEnt ??= healedRow;
    }
    if (healInsertFailed || !healedEnt) continue;
    await admin.from("orders").update({ user_id: user.id, raw: healedRaw }).eq("id", row.id);
    // Run Pack: this heal just created the marker (the branch above is
    // the ONLY mint site — the prior-marker branch attaches and never
    // reaches here), so the healed pack buyer lands the full token
    // grant the webhook would have minted at delivery.
    if (row.product_slug === RUN_PACK_SLUG) {
      await mintRunPackUnlocksForClaim(user, row.id);
    }
    console.log(`[claim] healed unmatched order ${row.id} (${row.product_slug}) into ${email}'s library`);
    healed++;
  }
  return healed;
}

async function claimUnmatchedOrdersDev(user: { id: string; email: string }): Promise<number> {
  const email = user.email.trim().toLowerCase();
  if (!email) return 0;
  const store = new DevFileStore();
  // The webhook resolves buyers against the file store's mirror rows
  // (/api/dev/register), whose ids differ from the browser session id —
  // claims grant to the mirror, the same account the webhook would have
  // found had it existed at delivery time.
  const srvUser = await store.findUserByEmail(email);
  if (!srvUser) return 0;
  const db = await load();
  let healed = 0;
  for (const order of db.orders) {
    if (order.userId || !order.userEmail || order.userEmail !== email) continue;
    // GIFT REFUND LOCKOUT (lib/gifts.ts; Nov 5, 2026) — the dev
    // face of the Supabase heal's fence: a refunded/disputed gift
    // is refused by name and never heals into a grant.
    if (order.gift && giftRefundLockout(order.status)) {
      console.log(`[claim] dev gift order ${order.id} for ${email} NOT healed — GIFT REFUND LOCKOUT: the order stands ${order.status}; a refunded gift never delivers`);
      continue;
    }
    // GIFT CLAIM WINDOW (lib/gifts.ts) — the dev face of the
    // Supabase heal's window fence: an unredeemed gift first
    // claimed after its 12-month window does not heal.
    if (order.gift && giftClaimWindowExpired(order.createdAt)) {
      console.log(`[claim] dev gift order ${order.id} for ${email} NOT healed — GIFT CLAIM WINDOW EXPIRED: the order was purchased ${order.createdAt}; an unredeemed gift expires 12 months from purchase`);
      continue;
    }
    if (!HEALABLE_STATUSES.has(order.status)) {
      console.log(`[claim] dev order ${order.id} for ${email} NOT healed — recorded status ${order.status} is not a completed payment`);
      continue;
    }
    const prior = Object.values(db.entitlements)
      .flat()
      .find((e) => e.orderId === order.id);
    if (!prior) {
      // H4-02 fence, claim side: same rule as the Supabase path — an
      // unmatched ladder order heals only when the account now holds
      // the prerequisite (listEntitlements reads the live store, so a
      // guide healed earlier in this loop counts).
      const claimRung = ladderRung(order.productSlug ?? "");
      if (
        claimRung &&
        !ladderPrerequisiteHeld(await store.listEntitlements(srvUser.id), order.productSlug ?? "")
      ) {
        console.log(
          `[claim] dev order ${order.id} for ${email} NOT healed — ladder prerequisite ${claimRung.prerequisite} not owned (H4-02 fence)`,
        );
        continue;
      }
      // RETIRED PLUS10 fence, claim side: same rule as the Supabase
      // path — an unmatched order paid at the retired member price
      // never heals; the price no longer exists.
      {
        const fence = retiredPlus10Fence(order.productSlug ?? "", order.amountCents);
        if (!fence.ok) {
          console.log(
            `[claim] dev order ${order.id} for ${email} NOT healed — PLUS10 retired: paid at the retired member price (plus10_retired)`,
          );
          continue;
        }
      }
      // TD member seat-discount fence, claim side (dev mirror): an
      // unmatched seat order at the member price heals only for an
      // account actively holding the membership; any other non-shelf
      // seat amount never heals.
      {
        const buyerEnts = await store.listEntitlements(srvUser.id);
        const fence = tdSeatDiscountFence(buyerEnts, order.productSlug ?? "", order.amountCents);
        if (!fence.ok) {
          console.log(
            `[claim] dev order ${order.id} for ${email} NOT healed — TD seat fence: ${fence.reason} (member seat price requires an active Training Division membership)`,
          );
          continue;
        }
      }
      // BYOB heal (lib/byob.ts): an unmatched bundle-pick order
      // heals into its COMPONENTS, provisioned from the pick
      // recorded on the row at delivery — re-validated here. A row
      // whose recorded pick fails validation does NOT heal: it
      // stays unmatched for human reconciliation (the heal never
      // invents a pick, and never grants a bare byob-N row).
      if (order.productSlug && byobPickCount(order.productSlug) !== null) {
        const verdict = validateByobPicks(
          order.byob?.picks ?? [],
          order.productSlug,
        );
        if (!verdict.ok) {
          console.log(
            `[claim] dev order ${order.id} for ${email} NOT healed — BYOB pick ${verdict.reason}: ${verdict.detail} (reconcile by hand)`,
          );
          continue;
        }
        for (const pick of verdict.picks) {
          const component = await store.grantEntitlement(
            srvUser.id,
            pick,
            "purchase",
            order.id,
            null,
          );
          await assignVoucherForGrant(srvUser.id, component);
          await assignComponentCodeForGrant(srvUser.id, component);
        }
      } else {
        const ent = await store.grantEntitlement(
          srvUser.id,
          order.productSlug ?? "",
          "purchase",
          order.id,
          termDaysForSlug(order.productSlug),
        );
        await assignVoucherForGrant(srvUser.id, ent);
        await assignComponentCodeForGrant(srvUser.id, ent);
        // Run Pack: grantEntitlement just wrote the marker on THIS heal
        // (the !prior branch is the only mint site — a prior marker
        // skips it entirely), so mint the pack's tokens for the mirror
        // account the webhook would have granted to.
        if (order.productSlug === RUN_PACK_SLUG) {
          await mintRunPackUnlocksForClaim(srvUser, order.id);
        }
      }
    }
    order.userId = srvUser.id;
    healed++;
    console.log(`[claim] healed unmatched dev order ${order.id} (${order.productSlug}) into ${email}'s library`);
  }
  if (healed) await persist();
  return healed;
}

export interface RevokeInput {
  orderId: string;
  userEmail?: string | null;
  userId?: string | null;
  productSlug?: string | null;
  /** orders.status to record: "refunded" or "disputed". */
  status: "refunded" | "disputed";
  /** F-5: the refund act's reference for the classification capture
   *  (the webhook event name, e.g. "order_refunded"). Carried for
   *  provenance only — the capture fires on status === "refunded"
   *  whether or not a reference is supplied. */
  refundActRef?: string | null;
}

/**
 * Webhook entry point for refund / dispute events: expire the entitlements
 * the purchase granted and mark the order. Expiry (not deletion) keeps the
 * audit row; every access predicate already treats an expired entitlement
 * as no access. Returns how many entitlements were revoked.
 *
 * Match order (first hit wins): the order id recorded at grant time → the
 * buyer's entitlement for the named product → (subscription-invoice refunds
 * carry neither) the buyer's term entitlements.
 */
export async function revokeForOrder(input: RevokeInput): Promise<number> {
  const revoked = supabaseConfigured()
    ? await revokeForOrderSupabase(input)
    : await revokeForOrderDev(input);
  // F-5 CAPTURE — INSEPARABLE FROM THE ACT (Money's sharpening,
  // Oct 27, 2026: the class record is written BY the refund act
  // itself, not reconciled after). Every refund this dispatcher
  // records captures its classification event in the same call —
  // UNCLASSIFIED by default (the webhook payload carries no class;
  // Eric's determination lands later as a superseding ops event →
  // lib/refund-class.server.ts). Disputes are not refunds and are
  // never captured. FAIL-SOFT by design: the revoke has landed; a
  // capture failure is logged, never thrown (a throw here would
  // 500 a completed revoke into a redelivery loop), and the unit
  // still reads unclassified at computation — the gap is visible
  // on the panel, never silent.
  if (input.status === "refunded") {
    try {
      await captureRefundClassification({
        orderId: input.orderId,
        refundClass: "unclassified",
        actor: "webhook",
        actRef: input.refundActRef ?? "webhook:revoke",
      });
    } catch (e) {
      console.error(
        `[webhook] F-5 refund-class capture failed for order ${input.orderId}: ${e instanceof Error ? e.message : String(e)} — the revoke stands; the order reads unclassified until an ops classification lands.`,
      );
    }
  }
  return revoked;
}

async function revokeForOrderDev(input: RevokeInput): Promise<number> {
  const db = await load();
  const nowIso = new Date().toISOString();
  let revoked = 0;
  const expire = (e: Entitlement): void => {
    if (!e.expiresAt || new Date(e.expiresAt).getTime() > Date.now()) {
      e.expiresAt = nowIso;
      revoked++;
    }
  };

  const order = db.orders.find((o) => o.id === input.orderId);
  if (order) order.status = input.status;

  // Tier 1: entitlements carrying this order id.
  for (const list of Object.values(db.entitlements)) {
    for (const e of list) if (e.orderId === input.orderId) expire(e);
  }
  // Tier 2: the buyer's entitlement for the named product.
  if (revoked === 0) {
    const store = new DevFileStore();
    const user = input.userEmail ? await store.findUserByEmail(input.userEmail) : null;
    if (user && input.productSlug) {
      for (const e of db.entitlements[user.id] ?? []) {
        if (e.productSlug === input.productSlug && e.source === "purchase") expire(e);
      }
    } else if (user) {
      // Tier 3: term entitlements (subscription-invoice refund shape).
      for (const e of db.entitlements[user.id] ?? []) {
        if (e.expiresAt && e.source === "purchase") expire(e);
      }
    }
  }
  await persist();
  // Runbook carve-out: an UNREVEALED voucher code whose order was revoked
  // returns to inventory. Revealed codes are untouched (never re-sold).
  if (revoked > 0) { await releaseVoucherForOrder(input.orderId); await releaseComponentCodesForOrder(input.orderId); }
  console.log(
    `[webhook] ${input.status} order ${input.orderId} — revoked ${revoked} entitlement(s)`,
  );
  return revoked;
}

async function revokeForOrderSupabase(input: RevokeInput): Promise<number> {
  if (!supabaseAdminConfigured()) {
    console.error(
      `[webhook] SUPABASE_SERVICE_ROLE_KEY unset — cannot revoke for order ${input.orderId}`,
    );
    return 0;
  }
  const admin = supabaseAdmin();
  const nowIso = new Date().toISOString();

  const orderRes = await admin
    .from("orders")
    .update({ status: input.status })
    .eq("id", input.orderId)
    .select("id");
  if (orderRes.error) {
    console.error(`[webhook] order status update failed for ${input.orderId}: ${orderRes.error.message}`);
  }

  // Tier 1: entitlements carrying this order id.
  const tier1 = await admin
    .from("entitlements")
    .update({ expires_at: nowIso })
    .eq("order_id", input.orderId)
    .or(`expires_at.is.null,expires_at.gt.${nowIso}`)
    .select("id");
  if (tier1.error) {
    console.error(`[webhook] revoke tier 1 failed for ${input.orderId}: ${tier1.error.message}`);
    return 0;
  }
  let revoked = tier1.data?.length ?? 0;

  if (revoked === 0) {
    // Resolve the buyer for the fallback tiers.
    let userId: string | null = null;
    if (input.userId) {
      const byId = await admin.from("profiles").select("id").eq("id", input.userId).maybeSingle();
      if (byId.data) userId = byId.data.id as string;
    }
    if (!userId && input.userEmail) {
      const byEmail = await admin
        .from("profiles")
        .select("id")
        .eq("email", input.userEmail.trim().toLowerCase())
        .maybeSingle();
      if (byEmail.data) userId = byEmail.data.id as string;
    }
    if (userId) {
      let q = admin
        .from("entitlements")
        .update({ expires_at: nowIso })
        .eq("user_id", userId)
        .eq("source", "purchase")
        .or(`expires_at.is.null,expires_at.gt.${nowIso}`);
      // Tier 2 matches the named product; tier 3 (no product known) limits
      // itself to term entitlements so a subscription refund can't strip
      // unrelated permanent packets.
      q = input.productSlug ? q.eq("product_slug", input.productSlug) : q.not("expires_at", "is", null);
      const tier23 = await q.select("id");
      if (tier23.error) {
        console.error(`[webhook] revoke fallback failed for ${input.orderId}: ${tier23.error.message}`);
      } else {
        revoked = tier23.data?.length ?? 0;
      }
    }
  }
  // Runbook carve-out, same as the dev path: an UNREVEALED voucher code
  // whose order was revoked returns to inventory; revealed codes never do.
  if (revoked > 0) { await releaseVoucherForOrder(input.orderId); await releaseComponentCodesForOrder(input.orderId); }
  console.log(
    `[webhook] ${input.status} order ${input.orderId} — revoked ${revoked} entitlement(s)`,
  );
  return revoked;
}
