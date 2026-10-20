import { createHash } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import type { AttemptRecord, CertSlug, Entitlement, ExamRunState, ExamRunStateRecord, GradeMarkRecord, GradeResult, GrantRecord, MemberDateEntry, MemberDateRecord, OrderRecord, Profile, QuestionFlagRecord } from "./types";
import { sanitizeExamEditions } from "./memberdata";
import { activeEntitlements, ladderRung } from "./entitlements";
import { coveringSlug } from "./library";
import { productBySlug } from "./products";
import { devHashPassword, newId, type Store, type UserRecord } from "./store";
import { supabaseConfigured } from "./auth.supabase";
import {
  entitlementFromRow,
  supabaseAdmin,
  supabaseAdminConfigured,
} from "./supabase.server";
import { assignVoucherForGrant, grantKeyFor, releaseVoucherForOrder } from "./vouchers.server";
import type { CareerResumeRecord, CareerReviewRecord, PracticeSubmissionRecord } from "./career";
import type { BackgroundPacketRecord } from "./packet";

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
  /** Background Packet Builder (2026-10-19; migration 0019's dev
   *  face): the member's real personal-history packet document (one
   *  per account) — the most sensitive class the Desk holds. Member-
   *  private, owner-keyed exactly as the Postgres table is, deleted
   *  with the account, never read by any other feature. */
  backgroundPackets: Record<string, BackgroundPacketRecord>;
}

// PD_DEVDB_DIR lets test batteries run against a per-run isolated store
// directory (harness hygiene, V-2 lineage); unset it resolves exactly as
// before — the server cwd (webapp/.devdb.json).
const DB_PATH = path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), ".devdb.json");
const EMPTY: DbShape = { users: [], profiles: {}, entitlements: {}, orders: [], attempts: [], questionFlags: [], runStates: [], gradeMarks: [], favorites: {}, memberDates: [], grants: [], careerResumes: {}, careerReviews: [], practiceApplications: [], backgroundPackets: {} };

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
const NO_FILE = "no-file";
function fingerprint(raw: string | null): string {
  return raw === null ? NO_FILE : createHash("sha256").update(raw).digest("hex");
}
function freshEmpty(): DbShape {
  return {
    users: [], profiles: {}, entitlements: {}, orders: [], attempts: [],
    questionFlags: [], runStates: [], gradeMarks: [], favorites: {}, memberDates: [],
    grants: [], careerResumes: {}, careerReviews: [], practiceApplications: [],
    backgroundPackets: {},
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
    backgroundPackets:
      typeof parsed.backgroundPackets === "object" && parsed.backgroundPackets !== null
        ? parsed.backgroundPackets
        : {},
  };
}

async function load(): Promise<DbShape> {
  if (cache) return cache;
  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    cache = parseDb(raw);
    cacheFingerprint = fingerprint(raw);
  } catch {
    cache = { ...EMPTY };
    cacheFingerprint = fingerprint(null);
  }
  return cache;
}

async function persist(): Promise<void> {
  if (!cache) return;
  const raw = JSON.stringify(cache, null, 1);
  try {
    await fs.writeFile(DB_PATH, raw, "utf8");
    cacheFingerprint = fingerprint(raw);
  } catch {
    // read-only filesystem etc. — dev store degrades to in-memory
  }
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
    return;
  }
  try {
    cache = parseDb(raw);
    cacheFingerprint = fingerprint(raw);
  } catch {
    // torn read — keep the cache; do not destroy state on a guess
  }
}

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

  async getProfile(userId: string): Promise<Profile | null> {
    const db = await load();
    const found = db.profiles[userId] ?? null;
    return found
      ? {
          ...found,
          examDate: found.examDate ?? null,
          examEditions: sanitizeExamEditions(found.examEditions),
        }
      : null;
  }

  async updateProfile(
    userId: string,
    patch: {
      displayName?: string;
      targetCerts?: CertSlug[];
      examDate?: string | null;
      examEditions?: Profile["examEditions"];
      interest?: string | null;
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
      interest: patch.interest !== undefined ? patch.interest : current.interest,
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
      createdAt: new Date().toISOString(),
      durationSeconds,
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
      .map(({ id, name, kind, date }) => ({ id, name, kind, date }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  async addMemberDate(
    userId: string,
    input: { name: string; kind: MemberDateEntry["kind"]; date: string },
  ): Promise<MemberDateEntry> {
    const db = await load();
    const record: MemberDateRecord = { id: newId("mdate"), userId, ...input };
    db.memberDates.push(record);
    await persist();
    const { id, name, kind, date } = record;
    return { id, name, kind, date };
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

  async listEntitlements(userId: string): Promise<Entitlement[]> {
    const db = await load();
    return db.entitlements[userId] ?? [];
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
      startsAt: now.toISOString(),
      expiresAt: termDays ? new Date(now.getTime() + termDays * 86_400_000).toISOString() : null,
    };
    db.entitlements[userId] = [...(db.entitlements[userId] ?? []), ent];
    await persist();
    return ent;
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
  /** Career tools (migration 0017): the member's resume document, saved
   *  reviews, and practice-application submissions are the member's own
   *  private career content — deleted with the account, never retained
   *  (production cascades them from auth.users). */
  careerResumesRemoved: number;
  careerReviewsRemoved: number;
  practiceApplicationsRemoved: number;
  /** Background Packet Builder (migration 0019): the member's
   *  personal-history packet document is the member's own most
   *  sensitive private content — deleted with the account, never
   *  retained (production cascades it from auth.users). */
  backgroundPacketsRemoved: number;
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
  let careerResumesRemoved = 0;
  for (const id of ids) {
    if (db.careerResumes[id]) careerResumesRemoved++;
    delete db.careerResumes[id];
  }
  const careerReviewsBefore = db.careerReviews.length;
  db.careerReviews = db.careerReviews.filter((r) => !ids.has(r.userId));
  const practiceApplicationsBefore = db.practiceApplications.length;
  db.practiceApplications = db.practiceApplications.filter((r) => !ids.has(r.userId));
  let backgroundPacketsRemoved = 0;
  for (const id of ids) {
    if (db.backgroundPackets[id]) backgroundPacketsRemoved++;
    delete db.backgroundPackets[id];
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
    careerResumesRemoved,
    careerReviewsRemoved: careerReviewsBefore - db.careerReviews.length,
    practiceApplicationsRemoved: practiceApplicationsBefore - db.practiceApplications.length,
    backgroundPacketsRemoved,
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

async function grantForOrderDev(input: GrantInput): Promise<Entitlement | null> {
  const store = new DevFileStore();
  const db = await load();

  const grantTo = async (user: UserRecord): Promise<Entitlement | null> => {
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
    const ent = await store.grantEntitlement(
      user.id,
      input.productSlug,
      "purchase",
      input.orderId,
      input.termDays ?? null,
    );
    await assignVoucherForGrant(user.id, ent);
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
        status: input.orderStatus ?? "paid",
        createdAt: new Date().toISOString(),
      });
    }
    console.log(`[webhook] granted ${input.productSlug} to ${input.userEmail} (order ${input.orderId})`);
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
      return prior;
    }
    // Recorded but never granted = an unmatched row (no account existed at
    // first delivery). The buyer may have created the account since —
    // re-resolve before giving up (the retry-side of the A3 claim-heal).
    if (!existingOrder.userId && existingOrder.userEmail) {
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
    if (prior) await assignVoucherForGrant(prior.userId, prior);
    return prior;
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

  const now = new Date();
  const expiresAt = input.termDays
    ? new Date(now.getTime() + input.termDays * 86_400_000).toISOString()
    : null;

  if (!userId) {
    // No account matched (guest checkout under a different email, typo).
    // Record the order with user_id NULL and the buyer email in raw, so the
    // launch runbook's reconciliation pass can attach it by hand.
    const { error } = await admin.from("orders").insert({
      id: input.orderId,
      user_id: null,
      product_slug: input.productSlug,
      amount_cents: input.amountCents ?? 0,
      status: input.orderStatus ?? "paid",
      raw: { user_email: email, unmatched: true, via: "lemonsqueezy" },
    });
    if (error) console.error(`[webhook] unmatched order insert failed: ${error.message}`);
    console.log(
      `[webhook] no account for ${email} — order ${input.orderId} (${input.productSlug}) recorded unmatched, not granted`,
    );
    return null;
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

  const entRes = await admin
    .from("entitlements")
    .insert({
      user_id: userId,
      product_slug: input.productSlug,
      source: "purchase",
      order_id: input.orderId,
      starts_at: now.toISOString(),
      expires_at: expiresAt,
    })
    .select("*")
    .single();
  if (entRes.error) {
    console.error(`[webhook] entitlement insert failed for order ${input.orderId}: ${entRes.error.message}`);
    return null;
  }
  const orderRes = await admin.from("orders").insert({
    id: input.orderId,
    user_id: userId,
    product_slug: input.productSlug,
    amount_cents: input.amountCents ?? 0,
    status: input.orderStatus ?? "paid",
    raw: { user_email: email, via: "lemonsqueezy" },
  });
  if (orderRes.error) {
    console.error(`[webhook] order insert failed for ${input.orderId}: ${orderRes.error.message}`);
  }
  const granted = entitlementFromRow(entRes.data);
  await assignVoucherForGrant(userId, granted);
  console.log(`[webhook] granted ${input.productSlug} to ${email} (order ${input.orderId})`);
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
  return product && product.kind === "plus_term" ? (product.termDays ?? null) : null;
}

interface UnmatchedOrderRow {
  id: string;
  product_slug: string | null;
  status: string;
  raw: { user_email?: unknown; unmatched?: unknown } | null;
}

async function claimUnmatchedOrdersSupabase(user: { id: string; email: string }): Promise<number> {
  if (!supabaseAdminConfigured()) return 0;
  const email = user.email.trim().toLowerCase();
  if (!email) return 0;
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("orders")
    .select("id, product_slug, status, raw")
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
    const termDays = termDaysForSlug(row.product_slug);
    const expiresAt = termDays ? new Date(now.getTime() + termDays * 86_400_000).toISOString() : null;
    const entRes = await admin
      .from("entitlements")
      .insert({
        user_id: user.id,
        product_slug: row.product_slug,
        source: "purchase",
        order_id: row.id,
        starts_at: now.toISOString(),
        expires_at: expiresAt,
      })
      .select("*")
      .single();
    if (entRes.error) {
      console.error(`[claim] entitlement insert failed for order ${row.id}: ${entRes.error.message}`);
      continue;
    }
    await admin.from("orders").update({ user_id: user.id, raw: healedRaw }).eq("id", row.id);
    await assignVoucherForGrant(user.id, entitlementFromRow(entRes.data));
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
      const ent = await store.grantEntitlement(
        srvUser.id,
        order.productSlug ?? "",
        "purchase",
        order.id,
        termDaysForSlug(order.productSlug),
      );
      await assignVoucherForGrant(srvUser.id, ent);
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
  if (supabaseConfigured()) return revokeForOrderSupabase(input);
  return revokeForOrderDev(input);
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
  if (revoked > 0) await releaseVoucherForOrder(input.orderId);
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
  if (revoked > 0) await releaseVoucherForOrder(input.orderId);
  console.log(
    `[webhook] ${input.status} order ${input.orderId} — revoked ${revoked} entitlement(s)`,
  );
  return revoked;
}
