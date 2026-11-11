import { createHash, randomBytes, randomUUID, timingSafeEqual } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { DevFileStore } from "./store.server";
import {
  TEEN_NOTIFICATION_RECORD_KEYS,
  beginTeenClosing,
  cancelTeenClosing,
  closeTeenNotification,
  conversionMonthIndex,
  conversionNoticeDue,
  deriveAccountKind,
  hasConverted,
  newTeenActionToken,
  newTeenIncident,
  newTeenNotification,
  revokeTeenNotification,
  teenActionTokenRedeemable,
  teenClosingIsDue,
  TEEN_SELF_CONFIRM_ATTESTATION,
  type AccountKind,
  type TeenActionScope,
  type TeenActionToken,
  type TeenDeletionRequest,
  type TeenIncidentAssessment,
  type TeenIncidentBasis,
  type TeenIncidentRecord,
  type TeenIncidentTrigger,
  type TeenNotificationRecord,
  type TeenPurchaseBlock,
  type TeenReviewFlag,
  type TeenVendorName,
} from "./teen-account";
import {
  TEEN_CLOSED_RETENTION_YEARS,
  TEEN_CLOSING_RECOVERY_DAYS,
  TEEN_NOTICE_VERSION,
  TEEN_NOTICE_SECTIONS,
  teenNoticeCanonicalText,
} from "./teen-account-notice";
import {
  buildActionTokenParentMail,
  buildCloseCancelledParentMail,
  buildCloseCancelledTeenMail,
  buildCloseScheduledParentMail,
  buildCloseScheduledTeenMail,
  buildConversionAheadParentMail,
  buildConversionAheadTeenMail,
  buildConversionDayParentMail,
  buildConversionDayTeenMail,
  buildDeletionRequestedParentMail,
  buildExportNoticeTeenMail,
  buildIncidentClosedParentMail,
  buildIncidentClosedTeenMail,
  buildIncidentOpenParentMail,
  buildParentNotificationMail,
  buildRevokedParentMail,
  buildRevokedTeenMail,
  buildSelfConfirmTeenMail,
  buildTeenOpenMail,
  sendTeenMail,
  type TeenMailResult,
} from "./teen-account-mail.server";
import {
  countTeenTutorProgress,
  expireTeenTutorOperationalDetail,
  listTeenTutorProgress,
  type TeenTutorProgressRow,
} from "./teen-tutor-progress.server";
import type { AttemptRecord, Profile } from "./types";

/**
 * SERVER-ONLY — the teen account store + flows (Teen Account
 * Model, spec §§1–8 as RECALIBRATED Nov 1, 2026: the account is
 * live at signup; the parent is notified at signup and holds
 * standing rights).
 *
 * Dual-face persistence in the estate's pattern (the Academy
 * consent store's shape): with Supabase configured, migration
 * 0062's tables + the profiles birth columns through the service
 * role; without it, the DevFileStore's profiles + a dev JSON
 * store (`.devdb-teen-accounts.json`) for notification records
 * and purchase blocks. All transitions run through the pure core
 * (lib/teen-account.ts) — this module is persistence + tokens +
 * mail + the account acts, never a second copy of the rules.
 *
 * TOKEN DISCIPLINE (the Academy shape): the manage token is
 * minted here as a 256-bit random; only its SHA-256 hash is
 * stored. The plain value exists exactly once — in the signup
 * notification message that delivers it.
 *
 * DELIVERY IS RECORDED, NEVER ASSUMED: the signup notification's
 * outcome is stamped onto the record it creates (deliveryState +
 * the failure's class). An undeliverable notice leaves status
 * "notice-failed" — readable by census (listTeenNoticeFailures)
 * and by the record itself. The account is live either way: the
 * recalibration holds access open, and the failure is the Desk's
 * defect to cure, not the teen's closed door.
 *
 * THE ACCOUNT ACTS that reach beyond this store — closing an
 * account at revocation (entitlements fall with it, spec §4) —
 * run through the estate's ONE deletion path
 * (lib/account.server.ts deleteOwnAccount), injected by the
 * caller (see TeenAccountDeleter). This module never invents a
 * second account store, and never imports the deletion path —
 * the dependency points the other way (account.server imports
 * this module's closure hook).
 *
 * ANNEX #12 (Nov 1, 2026) adds the authority layer on the same
 * discipline: action tokens (issue/redeem here; only hashes are
 * stored, the plain value rides one email), the SPLIT closing
 * (beginTeenClosing suspends now; the sweep executes the
 * deletion when the recovery window runs, through the same
 * injected deleter), the incident run (open → assess → delete,
 * vendor ledger on the record), review flags (suspicion
 * restricts, never deletes), the teen's own privacy acts, and
 * the self-confirm conversion. The export is the NARROWED
 * settled form (Eric's Q2 word): data set + learning record
 * (attempts · tutor progress) — raw tutor transcripts are not
 * retained by the model (lib/teen-tutor-progress.server.ts) and
 * so are never in it. The learning record's attempts read is
 * INJECTED (TeenAttemptsReader) for the same reason the deleter
 * is: this module does not grow a second read of another
 * store's rows.
 */

export function currentTeenNoticeHash(): string {
  return createHash("sha256").update(teenNoticeCanonicalText(), "utf8").digest("hex");
}

function sha256(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function mintToken(): string {
  return randomBytes(32).toString("base64url");
}

function secretMatches(storedHash: string, candidate: string): boolean {
  const a = Buffer.from(storedHash, "utf8");
  const b = Buffer.from(sha256(candidate), "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

function iso(nowMs: number): string {
  return new Date(nowMs).toISOString();
}

/** The notice as plain text for the parent's notification
 *  message — the full words, so the email carries the direct
 *  notice itself (Recalibration Addendum §4). */
export function teenNoticePlainText(): string {
  const out: string[] = [];
  for (const s of TEEN_NOTICE_SECTIONS) {
    out.push(`## ${s.heading}`);
    for (const p of s.paragraphs) out.push(p);
    out.push("");
  }
  return out.join("\n").trim();
}

/* ── Persistence faces ─────────────────────────────────────────── */

interface TeenPersistence {
  listRecords(): Promise<TeenNotificationRecord[]>;
  saveRecord(r: TeenNotificationRecord): Promise<void>;
  deleteRecord(notificationId: string): Promise<void>;
  listBlocks(): Promise<TeenPurchaseBlock[]>;
  saveBlock(b: TeenPurchaseBlock): Promise<void>;
  listTokens(): Promise<TeenActionToken[]>;
  saveToken(t: TeenActionToken): Promise<void>;
  listIncidents(): Promise<TeenIncidentRecord[]>;
  saveIncident(i: TeenIncidentRecord): Promise<void>;
  deleteIncident(incidentId: string): Promise<void>;
  listFlags(): Promise<TeenReviewFlag[]>;
  saveFlag(f: TeenReviewFlag): Promise<void>;
  listDeletionRequests(): Promise<TeenDeletionRequest[]>;
  saveDeletionRequest(r: TeenDeletionRequest): Promise<void>;
  getProfileBirth(
    accountId: string,
  ): Promise<{ birthMonth: number | null; birthYear: number | null }>;
  setProfileBirth(
    accountId: string,
    birthMonth: number,
    birthYear: number,
  ): Promise<void>;
  getProfileEmail(accountId: string): Promise<string | null>;
  getProfileFacts(
    accountId: string,
  ): Promise<{ email: string; displayName: string } | null>;
  setProfileDisplayName(accountId: string, displayName: string): Promise<void>;
}

interface TeenDevShape {
  records: TeenNotificationRecord[];
  blocks: TeenPurchaseBlock[];
  tokens: TeenActionToken[];
  incidents: TeenIncidentRecord[];
  flags: TeenReviewFlag[];
  deletionRequests: TeenDeletionRequest[];
}

function devPath(): string {
  return path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), ".devdb-teen-accounts.json");
}

async function devRead(): Promise<TeenDevShape> {
  try {
    const raw = await fs.readFile(devPath(), "utf8");
    const parsed = JSON.parse(raw) as Partial<TeenDevShape>;
    return {
      records: Array.isArray(parsed.records) ? parsed.records : [],
      blocks: Array.isArray(parsed.blocks) ? parsed.blocks : [],
      tokens: Array.isArray(parsed.tokens) ? parsed.tokens : [],
      incidents: Array.isArray(parsed.incidents) ? parsed.incidents : [],
      flags: Array.isArray(parsed.flags) ? parsed.flags : [],
      deletionRequests: Array.isArray(parsed.deletionRequests)
        ? parsed.deletionRequests
        : [],
    };
  } catch {
    return { records: [], blocks: [], tokens: [], incidents: [], flags: [], deletionRequests: [] };
  }
}

async function devWrite(shape: TeenDevShape): Promise<void> {
  const file = devPath();
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(shape, null, 2), "utf8");
}

const devFace: TeenPersistence = {
  async listRecords() {
    return (await devRead()).records;
  },
  async saveRecord(r) {
    const shape = await devRead();
    const i = shape.records.findIndex((x) => x.notificationId === r.notificationId);
    if (i >= 0) shape.records[i] = r;
    else shape.records.push(r);
    await devWrite(shape);
  },
  async deleteRecord(notificationId) {
    const shape = await devRead();
    shape.records = shape.records.filter((x) => x.notificationId !== notificationId);
    await devWrite(shape);
  },
  async listBlocks() {
    return (await devRead()).blocks;
  },
  async saveBlock(b) {
    const shape = await devRead();
    shape.blocks.push(b);
    await devWrite(shape);
  },
  async listTokens() {
    return (await devRead()).tokens;
  },
  async saveToken(t) {
    const shape = await devRead();
    const i = shape.tokens.findIndex((x) => x.tokenId === t.tokenId);
    if (i >= 0) shape.tokens[i] = t;
    else shape.tokens.push(t);
    await devWrite(shape);
  },
  async listIncidents() {
    return (await devRead()).incidents;
  },
  async saveIncident(inc) {
    const shape = await devRead();
    const i = shape.incidents.findIndex((x) => x.incidentId === inc.incidentId);
    if (i >= 0) shape.incidents[i] = inc;
    else shape.incidents.push(inc);
    await devWrite(shape);
  },
  async deleteIncident(incidentId) {
    const shape = await devRead();
    shape.incidents = shape.incidents.filter((x) => x.incidentId !== incidentId);
    await devWrite(shape);
  },
  async listFlags() {
    return (await devRead()).flags;
  },
  async saveFlag(f) {
    const shape = await devRead();
    const i = shape.flags.findIndex((x) => x.flagId === f.flagId);
    if (i >= 0) shape.flags[i] = f;
    else shape.flags.push(f);
    await devWrite(shape);
  },
  async listDeletionRequests() {
    return (await devRead()).deletionRequests;
  },
  async saveDeletionRequest(r) {
    const shape = await devRead();
    const i = shape.deletionRequests.findIndex((x) => x.requestId === r.requestId);
    if (i >= 0) shape.deletionRequests[i] = r;
    else shape.deletionRequests.push(r);
    await devWrite(shape);
  },
  async getProfileBirth(accountId) {
    const profile = await new DevFileStore().getProfile(accountId);
    return {
      birthMonth: profile?.birthMonth ?? null,
      birthYear: profile?.birthYear ?? null,
    };
  },
  async setProfileBirth(accountId, birthMonth, birthYear) {
    const store = new DevFileStore();
    const profile = await store.getProfile(accountId);
    if (!profile) return;
    await store.updateProfile(accountId, { birthMonth, birthYear });
  },
  async getProfileEmail(accountId) {
    const profile = await new DevFileStore().getProfile(accountId);
    return profile?.email ?? null;
  },
  async getProfileFacts(accountId) {
    const profile = await new DevFileStore().getProfile(accountId);
    if (!profile) return null;
    return { email: profile.email, displayName: profile.displayName ?? "" };
  },
  async setProfileDisplayName(accountId, displayName) {
    const store = new DevFileStore();
    const profile = await store.getProfile(accountId);
    if (!profile) return;
    await store.updateProfile(accountId, { displayName });
  },
};

/* Supabase face — migration 0062's tables + the profiles birth
   columns, service role only. */

interface TeenNotificationRow {
  notification_id: string;
  account_id: string;
  parent_email: string;
  teen_email: string;
  notice_version: string;
  notice_hash: string;
  scope: string;
  notified_at: string;
  delivery_state: TeenNotificationRecord["deliveryState"];
  delivery_error: string | null;
  status: TeenNotificationRecord["status"];
  status_changed_at: string;
  revocation_channel: TeenNotificationRecord["revocationChannel"];
  closing_due_at: string | null;
  pre_closing_status: "notified" | "notice-failed" | null;
  created_at: string;
  manage_token_hash: string | null;
}

function rowToRecord(row: TeenNotificationRow): TeenNotificationRecord {
  return {
    notificationId: row.notification_id,
    accountId: row.account_id,
    parentEmail: row.parent_email,
    teenEmail: row.teen_email,
    noticeVersion: row.notice_version,
    noticeHash: row.notice_hash,
    scope: "teen-account-v1",
    notifiedAt: row.notified_at,
    deliveryState: row.delivery_state,
    deliveryError: row.delivery_error,
    status: row.status,
    statusChangedAt: row.status_changed_at,
    revocationChannel: row.revocation_channel,
    closingDueAt: row.closing_due_at,
    preClosingStatus: row.pre_closing_status,
    createdAt: row.created_at,
    manageTokenHash: row.manage_token_hash,
  };
}

function recordToRow(r: TeenNotificationRecord): TeenNotificationRow {
  return {
    notification_id: r.notificationId,
    account_id: r.accountId,
    parent_email: r.parentEmail,
    teen_email: r.teenEmail,
    notice_version: r.noticeVersion,
    notice_hash: r.noticeHash,
    scope: r.scope,
    notified_at: r.notifiedAt,
    delivery_state: r.deliveryState,
    delivery_error: r.deliveryError,
    status: r.status,
    status_changed_at: r.statusChangedAt,
    revocation_channel: r.revocationChannel,
    closing_due_at: r.closingDueAt,
    pre_closing_status: r.preClosingStatus,
    created_at: r.createdAt,
    manage_token_hash: r.manageTokenHash,
  };
}

interface TeenActionTokenRow {
  token_id: string;
  notification_id: string;
  account_id: string;
  scope: TeenActionScope;
  token_hash: string;
  issued_at: string;
  expires_at: string;
  used_at: string | null;
}

interface TeenIncidentRow {
  incident_id: string;
  account_id: string;
  trigger: TeenIncidentRecord["trigger"];
  basis: TeenIncidentRecord["basis"];
  status: TeenIncidentRecord["status"];
  opened_at: string;
  collection_suspended_at: string | null;
  restricted_at: string | null;
  assessed_at: string | null;
  assessment: TeenIncidentAssessment | null;
  deleted_at: string | null;
  vendor_deletions: TeenIncidentRecord["vendorDeletions"];
  closed_at: string | null;
  reentry_path: TeenIncidentRecord["reentryPath"];
}

interface TeenReviewFlagRow {
  flag_id: string;
  account_id: string;
  trigger: TeenReviewFlag["trigger"];
  flagged_at: string;
  state: TeenReviewFlag["state"];
  cleared_at: string | null;
}

interface TeenDeletionRequestRow {
  request_id: string;
  account_id: string;
  requested_at: string;
  state: TeenDeletionRequest["state"];
}

const supabaseFace: TeenPersistence = {
  async listRecords() {
    const { data, error } = await supabaseAdmin().from("teen_notification_records").select("*");
    if (error) throw new Error(`teen_notification_records read failed: ${error.message}`);
    return (data as TeenNotificationRow[]).map(rowToRecord);
  },
  async saveRecord(r) {
    const { error } = await supabaseAdmin()
      .from("teen_notification_records")
      .upsert(recordToRow(r), { onConflict: "notification_id" });
    if (error) throw new Error(`teen_notification_records save failed: ${error.message}`);
  },
  async deleteRecord(notificationId) {
    const { error } = await supabaseAdmin()
      .from("teen_notification_records")
      .delete()
      .eq("notification_id", notificationId);
    if (error) throw new Error(`teen_notification_records delete failed: ${error.message}`);
  },
  async listBlocks() {
    const { data, error } = await supabaseAdmin().from("teen_purchase_blocks").select("*");
    if (error) throw new Error(`teen_purchase_blocks read failed: ${error.message}`);
    return (data as { block_id: string; account_id: string; surface: string; attempted_at: string }[]).map(
      (row) => ({
        blockId: row.block_id,
        accountId: row.account_id,
        surface: row.surface,
        attemptedAt: row.attempted_at,
      }),
    );
  },
  async saveBlock(b) {
    const { error } = await supabaseAdmin().from("teen_purchase_blocks").insert({
      block_id: b.blockId,
      account_id: b.accountId,
      surface: b.surface,
      attempted_at: b.attemptedAt,
    });
    if (error) throw new Error(`teen_purchase_blocks save failed: ${error.message}`);
  },
  async listTokens() {
    const { data, error } = await supabaseAdmin().from("teen_action_tokens").select("*");
    if (error) throw new Error(`teen_action_tokens read failed: ${error.message}`);
    return (data as TeenActionTokenRow[]).map((row) => ({
      tokenId: row.token_id,
      notificationId: row.notification_id,
      accountId: row.account_id,
      scope: row.scope,
      tokenHash: row.token_hash,
      issuedAt: row.issued_at,
      expiresAt: row.expires_at,
      usedAt: row.used_at,
    }));
  },
  async saveToken(t) {
    const { error } = await supabaseAdmin()
      .from("teen_action_tokens")
      .upsert(
        {
          token_id: t.tokenId,
          notification_id: t.notificationId,
          account_id: t.accountId,
          scope: t.scope,
          token_hash: t.tokenHash,
          issued_at: t.issuedAt,
          expires_at: t.expiresAt,
          used_at: t.usedAt,
        },
        { onConflict: "token_id" },
      );
    if (error) throw new Error(`teen_action_tokens save failed: ${error.message}`);
  },
  async listIncidents() {
    const { data, error } = await supabaseAdmin().from("teen_incidents").select("*");
    if (error) throw new Error(`teen_incidents read failed: ${error.message}`);
    return (data as TeenIncidentRow[]).map((row) => ({
      incidentId: row.incident_id,
      accountId: row.account_id,
      trigger: row.trigger,
      basis: row.basis,
      status: row.status,
      openedAt: row.opened_at,
      collectionSuspendedAt: row.collection_suspended_at,
      restrictedAt: row.restricted_at,
      assessedAt: row.assessed_at,
      assessment: row.assessment,
      deletedAt: row.deleted_at,
      vendorDeletions: row.vendor_deletions,
      closedAt: row.closed_at,
      reentryPath: row.reentry_path,
    }));
  },
  async saveIncident(inc) {
    const { error } = await supabaseAdmin()
      .from("teen_incidents")
      .upsert(
        {
          incident_id: inc.incidentId,
          account_id: inc.accountId,
          trigger: inc.trigger,
          basis: inc.basis,
          status: inc.status,
          opened_at: inc.openedAt,
          collection_suspended_at: inc.collectionSuspendedAt,
          restricted_at: inc.restrictedAt,
          assessed_at: inc.assessedAt,
          assessment: inc.assessment,
          deleted_at: inc.deletedAt,
          vendor_deletions: inc.vendorDeletions,
          closed_at: inc.closedAt,
          reentry_path: inc.reentryPath,
        },
        { onConflict: "incident_id" },
      );
    if (error) throw new Error(`teen_incidents save failed: ${error.message}`);
  },
  async deleteIncident(incidentId) {
    const { error } = await supabaseAdmin()
      .from("teen_incidents")
      .delete()
      .eq("incident_id", incidentId);
    if (error) throw new Error(`teen_incidents delete failed: ${error.message}`);
  },
  async listFlags() {
    const { data, error } = await supabaseAdmin().from("teen_review_flags").select("*");
    if (error) throw new Error(`teen_review_flags read failed: ${error.message}`);
    return (data as TeenReviewFlagRow[]).map((row) => ({
      flagId: row.flag_id,
      accountId: row.account_id,
      trigger: row.trigger,
      flaggedAt: row.flagged_at,
      state: row.state,
      clearedAt: row.cleared_at,
    }));
  },
  async saveFlag(f) {
    const { error } = await supabaseAdmin()
      .from("teen_review_flags")
      .upsert(
        {
          flag_id: f.flagId,
          account_id: f.accountId,
          trigger: f.trigger,
          flagged_at: f.flaggedAt,
          state: f.state,
          cleared_at: f.clearedAt,
        },
        { onConflict: "flag_id" },
      );
    if (error) throw new Error(`teen_review_flags save failed: ${error.message}`);
  },
  async listDeletionRequests() {
    const { data, error } = await supabaseAdmin().from("teen_deletion_requests").select("*");
    if (error) throw new Error(`teen_deletion_requests read failed: ${error.message}`);
    return (data as TeenDeletionRequestRow[]).map((row) => ({
      requestId: row.request_id,
      accountId: row.account_id,
      requestedAt: row.requested_at,
      state: row.state,
    }));
  },
  async saveDeletionRequest(r) {
    const { error } = await supabaseAdmin()
      .from("teen_deletion_requests")
      .upsert(
        {
          request_id: r.requestId,
          account_id: r.accountId,
          requested_at: r.requestedAt,
          state: r.state,
        },
        { onConflict: "request_id" },
      );
    if (error) throw new Error(`teen_deletion_requests save failed: ${error.message}`);
  },
  async getProfileBirth(accountId) {
    const { data, error } = await supabaseAdmin()
      .from("profiles")
      .select("birth_month, birth_year")
      .eq("id", accountId)
      .maybeSingle();
    if (error) throw new Error(`profiles birth read failed: ${error.message}`);
    const row = data as { birth_month: number | null; birth_year: number | null } | null;
    return { birthMonth: row?.birth_month ?? null, birthYear: row?.birth_year ?? null };
  },
  async setProfileBirth(accountId, birthMonth, birthYear) {
    const { error } = await supabaseAdmin()
      .from("profiles")
      .update({ birth_month: birthMonth, birth_year: birthYear })
      .eq("id", accountId);
    if (error) throw new Error(`profiles birth save failed: ${error.message}`);
  },
  async getProfileEmail(accountId) {
    const { data, error } = await supabaseAdmin()
      .from("profiles")
      .select("email")
      .eq("id", accountId)
      .maybeSingle();
    if (error) throw new Error(`profiles email read failed: ${error.message}`);
    return (data as { email: string } | null)?.email ?? null;
  },
  async getProfileFacts(accountId) {
    const { data, error } = await supabaseAdmin()
      .from("profiles")
      .select("email, display_name")
      .eq("id", accountId)
      .maybeSingle();
    if (error) throw new Error(`profiles facts read failed: ${error.message}`);
    const row = data as { email: string; display_name: string | null } | null;
    if (!row) return null;
    return { email: row.email, displayName: row.display_name ?? "" };
  },
  async setProfileDisplayName(accountId, displayName) {
    const { error } = await supabaseAdmin()
      .from("profiles")
      .update({ display_name: displayName })
      .eq("id", accountId);
    if (error) throw new Error(`profiles display-name save failed: ${error.message}`);
  },
};

function store(): TeenPersistence {
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) {
      throw new Error("Supabase is configured but the admin (service-role) client is not.");
    }
    return supabaseFace;
  }
  return devFace;
}

/* ── The kind read (spec §1 — the access layer's one door) ─────── */

export interface TeenState {
  kind: AccountKind;
  birthMonth: number | null;
  birthYear: number | null;
  notificationStatus: TeenNotificationRecord["status"] | null;
  notificationId: string | null;
  /** ANNEX #12 limb (4), step 1: an OPEN incident suspends
   *  collection — the kind read folds it in, so every consumer
   *  of the kind (access layer · tutor · faces) sees the
   *  suspension from the one read, with no second flag. */
  incidentOpen: boolean;
}

/** The latest notification record for an account (an account
 *  holds at most one live record; a fresh signup after closure
 *  mints a new one, so the latest by creation governs). */
async function latestRecordFor(
  db: TeenPersistence,
  accountId: string,
): Promise<TeenNotificationRecord | null> {
  const records = await db.listRecords();
  const mine = records
    .filter((r) => r.accountId === accountId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return mine[0] ?? null;
}

export async function getTeenState(
  accountId: string,
  now: Date = new Date(),
): Promise<TeenState> {
  const db = store();
  const birth = await db.getProfileBirth(accountId);
  const record = await latestRecordFor(db, accountId);
  const derived = deriveAccountKind({
    birthMonth: birth.birthMonth,
    birthYear: birth.birthYear,
    notificationStatus: record?.status ?? null,
    revocationChannel: record?.revocationChannel ?? null,
    now,
  });
  const incidentOpen = (await db.listIncidents()).some(
    (i) => i.accountId === accountId && i.status === "open",
  );
  return {
    kind: incidentOpen ? "suspended" : derived,
    birthMonth: birth.birthMonth,
    birthYear: birth.birthYear,
    notificationStatus: record?.status ?? null,
    notificationId: record?.notificationId ?? null,
    incidentOpen,
  };
}

/* ── Restriction reads (ANNEX #12 limb (4)) ────────────────────── */

async function openIncidentFor(
  db: TeenPersistence,
  accountId: string,
): Promise<TeenIncidentRecord | null> {
  return (
    (await db.listIncidents()).find(
      (i) => i.accountId === accountId && i.status === "open",
    ) ?? null
  );
}

/**
 * Are this account's SENSITIVE actions frozen? Two sources, two
 * weights (PLI's protocol): an OPEN INCIDENT freezes everything
 * (step 2 — exports, grants, parent actions, account changes);
 * an open REVIEW FLAG (suspicion, short of knowledge) restricts
 * new sensitive actions the same way at this model's surfaces,
 * while the account itself stays live and nothing deletes.
 */
export async function teenSensitiveActionsFrozen(accountId: string): Promise<boolean> {
  const db = store();
  if (await openIncidentFor(db, accountId)) return true;
  return (await db.listFlags()).some((f) => f.accountId === accountId && f.state === "open");
}

/* ── Signup notification (spec §3 as recalibrated) ─────────────── */

export type StartTeenResult =
  | { state: "notified"; mail: TeenMailResult }
  | { state: "notice-failed"; mail: TeenMailResult }
  | { state: "already-active" };

/**
 * Bind a just-created account to the teen model: stamp the age
 * record onto the profile, TELL the parent (the notification
 * carries the full notice + the manage link, live from that
 * message), and write the notification record WITH ITS DELIVERY
 * OUTCOME. Called by the signup completion (the account exists
 * already — created through the estate's auth — and is LIVE from
 * creation: nothing in this act gates it; the kind derives teen
 * from the record this writes, and would derive teen even if the
 * telling failed).
 */
export async function startTeenNotification(input: {
  accountId: string;
  teenEmail: string;
  parentEmail: string;
  birthMonth: number;
  birthYear: number;
  baseUrl: string;
  nowMs?: number;
}): Promise<StartTeenResult> {
  const nowMs = input.nowMs ?? Date.now();
  const db = store();
  const existing = await latestRecordFor(db, input.accountId);
  if (existing?.status === "notified" || existing?.status === "notice-failed") {
    return { state: "already-active" };
  }

  await db.setProfileBirth(input.accountId, input.birthMonth, input.birthYear);
  const parentEmail = input.parentEmail.trim().toLowerCase();
  const managePlain = mintToken();
  const message = buildParentNotificationMail({
    messageId: randomUUID(),
    to: parentEmail,
    teenEmail: input.teenEmail,
    manageUrl: `${input.baseUrl}/teen-manage?key=${encodeURIComponent(managePlain)}`,
    noticeVersion: TEEN_NOTICE_VERSION,
    noticeSummary: teenNoticePlainText(),
    nowIso: iso(nowMs),
  });
  const mail = await sendTeenMail(message);
  const record: TeenNotificationRecord = {
    ...newTeenNotification({
      notificationId: randomUUID(),
      accountId: input.accountId,
      parentEmail,
      teenEmail: input.teenEmail,
      noticeVersion: TEEN_NOTICE_VERSION,
      noticeHash: currentTeenNoticeHash(),
      notifiedAt: iso(nowMs),
      deliveryState: mail.delivered ? "delivered" : "failed",
      deliveryError: mail.delivered ? null : mail.channel,
    }),
    manageTokenHash: sha256(managePlain),
  };
  await db.saveRecord(record);
  await sendTeenMail(
    buildTeenOpenMail({
      messageId: randomUUID(),
      to: input.teenEmail,
      parentEmail: record.parentEmail,
      nowIso: iso(nowMs),
    }),
  );
  return { state: mail.delivered ? "notified" : "notice-failed", mail };
}

/** The notice-failure census read (QA §10 Amendment Note 4): every
 *  record whose telling did not land — account, parent email,
 *  when, the failure's class. A silently lost notice is a defect;
 *  this read is how the census finds it. */
export async function listTeenNoticeFailures(): Promise<TeenNotificationRecord[]> {
  const db = store();
  return (await db.listRecords()).filter((r) => r.deliveryState === "failed");
}

/* ── The parent's manage surface (spec §4; Q2 full export · Q3 links only) ── */

export interface TeenParentView {
  notificationId: string;
  teenEmail: string;
  parentEmail: string;
  noticeVersion: string;
  notifiedAt: string;
  deliveryState: TeenNotificationRecord["deliveryState"];
  status: TeenNotificationRecord["status"];
  statusChangedAt: string;
  kind: AccountKind;
  /** ANNEX #12 limb (2): a split closing in flight shows its
   *  deletion date on the manage surface — the window is the
   *  parent's to cancel from the same page. */
  closingDueAt: string | null;
  /** ANNEX #12 limb (4): an open incident review freezes the
   *  surface's acts; the view says so in neutral terms. */
  incidentOpen: boolean;
}

export function parentView(
  r: TeenNotificationRecord,
  teenEmail: string = "",
  kind: AccountKind = "standard",
  incidentOpen: boolean = false,
): TeenParentView {
  return {
    notificationId: r.notificationId,
    teenEmail,
    parentEmail: r.parentEmail,
    noticeVersion: r.noticeVersion,
    notifiedAt: r.notifiedAt,
    deliveryState: r.deliveryState,
    status: r.status,
    statusChangedAt: r.statusChangedAt,
    kind,
    closingDueAt: r.closingDueAt,
    incidentOpen,
  };
}

async function findByManageToken(
  db: TeenPersistence,
  manageToken: string,
): Promise<TeenNotificationRecord | null> {
  const records = await db.listRecords();
  return (
    records.find(
      (r) => r.manageTokenHash !== null && secretMatches(r.manageTokenHash, manageToken),
    ) ?? null
  );
}

export async function getTeenManageView(
  manageToken: string,
  now: Date = new Date(),
): Promise<TeenParentView | null> {
  const db = store();
  const record = await findByManageToken(db, manageToken);
  if (!record) return null;
  const teenEmail = (await db.getProfileEmail(record.accountId)) ?? "";
  const state = await getTeenState(record.accountId, now);
  return parentView(record, teenEmail, state.kind, state.incidentOpen);
}

/* ── The verification step (ANNEX #12 limb (1)) ────────────────── */

export type IssueActionTokenResult =
  | { state: "sent" }
  | { state: "unauthorized" }
  | { state: "frozen" }
  | { state: "not-live" };

/**
 * Issue a fresh action token for one of the parent's two
 * sensitive acts. The manage credential authorizes the ASKING;
 * the token itself travels to the parent's email of record and
 * nowhere else — this function's result never carries it. The
 * claim the token verifies is the PARENT-CLAIM: whoever uses it
 * arrived through the email of record, at the moment of the
 * act, for that act alone. (No ID uploads exist in this step —
 * Eric's word, closed.)
 */
export async function issueTeenActionToken(input: {
  manageToken: string;
  scope: Extract<TeenActionScope, "export" | "close-account">;
  baseUrl: string;
  nowMs?: number;
}): Promise<IssueActionTokenResult> {
  const nowMs = input.nowMs ?? Date.now();
  const db = store();
  const record = await findByManageToken(db, input.manageToken);
  if (!record) return { state: "unauthorized" };
  if (record.status !== "notified" && record.status !== "notice-failed") {
    return { state: "not-live" };
  }
  if (await teenSensitiveActionsFrozen(record.accountId)) return { state: "frozen" };
  const plain = mintToken();
  const token = newTeenActionToken({
    tokenId: randomUUID(),
    notificationId: record.notificationId,
    accountId: record.accountId,
    scope: input.scope,
    tokenHash: sha256(plain),
    issuedAtMs: nowMs,
  });
  await db.saveToken(token);
  const actionUrl =
    `${input.baseUrl}/teen-manage?key=${encodeURIComponent(input.manageToken)}` +
    `&act=${encodeURIComponent(plain)}`;
  await sendTeenMail(
    buildActionTokenParentMail({
      messageId: randomUUID(),
      to: record.parentEmail,
      teenEmail: record.teenEmail,
      scope: input.scope,
      actionUrl,
      nowIso: iso(nowMs),
    }),
  );
  return { state: "sent" };
}

/**
 * Redeem an action token for its one act: found by hash, scope-
 * checked, account-checked, single-use, unexpired — then burned
 * in the same read, so a replay (even a second later, even for
 * the same act) finds a used token and fails. Returns the token
 * row on success, null on any failure — the failure modes are
 * deliberately indistinguishable to the caller.
 */
async function redeemTeenActionToken(
  db: TeenPersistence,
  plain: string,
  scope: TeenActionScope,
  accountId: string,
  nowMs: number,
): Promise<TeenActionToken | null> {
  const tokens = await db.listTokens();
  const token = tokens.find((t) => secretMatches(t.tokenHash, plain)) ?? null;
  if (!token) return null;
  if (!teenActionTokenRedeemable(token, scope, accountId, nowMs)) return null;
  const used: TeenActionToken = { ...token, usedAt: iso(nowMs) };
  await db.saveToken(used);
  return used;
}

/**
 * The learning record's attempts read, injected by the caller
 * (the route passes the estate's attempts store read; the
 * harness passes a double). The teen module never grows a
 * second read of another store's rows — the same one-way
 * dependency the deleter injection holds.
 */
export type TeenAttemptsReader = (
  accountId: string,
  email: string,
) => Promise<AttemptRecord[]>;

/**
 * Q2 AS SETTLED (Eric, Nov 1, 2026, 13:45 PST) — THE NARROWED
 * EXPORT: the account's data set (§2) + the educational
 * progress record — practice attempts (run records: cert ·
 * mode · score · when) and tutor progress (item ids · outcomes
 * · when) — plus the notification record's facts and the
 * purchase-block log. It does NOT contain raw tutor transcripts:
 * the model does not retain them (lib/teen-tutor-progress
 * .server.ts), so there are none to export — the definition on
 * the document's face says so, and QA's §10 fenced pair reads
 * it. The notification record is projected to its FACTS: the
 * manage credential's hash is mechanism, not record, and never
 * leaves the store.
 */
export interface TeenRecordExport {
  exportedAt: string;
  definition: string;
  containsRawTutorTranscripts: false;
  account: {
    id: string;
    email: string;
    displayName: string;
    birthMonth: number | null;
    birthYear: number | null;
  };
  notification: {
    notificationId: string;
    parentEmail: string;
    teenEmail: string;
    noticeVersion: string;
    notifiedAt: string;
    deliveryState: TeenNotificationRecord["deliveryState"];
    status: TeenNotificationRecord["status"];
    statusChangedAt: string;
  };
  purchaseBlocks: TeenPurchaseBlock[];
  practiceAttempts: AttemptRecord[];
  tutorProgress: TeenTutorProgressRow[];
}

async function buildTeenExportDocument(
  db: TeenPersistence,
  record: TeenNotificationRecord,
  readAttempts: TeenAttemptsReader,
  now: Date,
): Promise<TeenRecordExport> {
  const birth = await db.getProfileBirth(record.accountId);
  const facts = await db.getProfileFacts(record.accountId);
  const teenEmail = facts?.email ?? record.teenEmail;
  const blocks = (await db.listBlocks()).filter((b) => b.accountId === record.accountId);
  const practiceAttempts = await readAttempts(record.accountId, teenEmail);
  const tutorProgress = await listTeenTutorProgress(record.accountId);
  return {
    exportedAt: now.toISOString(),
    definition:
      "The account's data set and educational progress record (attempts · progress), released under the teen account model's export definition. Raw tutor transcripts are not retained by the model and are not part of this export.",
    containsRawTutorTranscripts: false,
    account: {
      id: record.accountId,
      email: teenEmail,
      displayName: facts?.displayName ?? "",
      birthMonth: birth.birthMonth,
      birthYear: birth.birthYear,
    },
    notification: {
      notificationId: record.notificationId,
      parentEmail: record.parentEmail,
      teenEmail: record.teenEmail,
      noticeVersion: record.noticeVersion,
      notifiedAt: record.notifiedAt,
      deliveryState: record.deliveryState,
      status: record.status,
      statusChangedAt: record.statusChangedAt,
    },
    purchaseBlocks: blocks,
    practiceAttempts,
    tutorProgress,
  };
}

export type ExportTeenRecordResult =
  | { state: "exported"; record: TeenRecordExport }
  | { state: "unauthorized" }
  | { state: "token-invalid" }
  | { state: "frozen" };

/**
 * THE PARENT'S EXPORT (limb (1) + Q2 settled): the manage
 * credential identifies the claim; the FRESH action token
 * (scope "export", redeemed in this call) verifies it. An
 * unverified claim — manage link alone — receives nothing
 * (QA's §10 fenced pair, first leg). The teen is told the
 * export happened (limb (1): sensitive actions are notified
 * where safe — the account's own email is always safe for its
 * own facts).
 */
export async function exportTeenRecord(
  manageToken: string,
  actionToken: string,
  readAttempts: TeenAttemptsReader,
  nowMs: number = Date.now(),
): Promise<ExportTeenRecordResult> {
  const db = store();
  const record = await findByManageToken(db, manageToken);
  if (!record) return { state: "unauthorized" };
  if (await teenSensitiveActionsFrozen(record.accountId)) return { state: "frozen" };
  const redeemed = await redeemTeenActionToken(db, actionToken, "export", record.accountId, nowMs);
  if (!redeemed) return { state: "token-invalid" };
  const document = await buildTeenExportDocument(db, record, readAttempts, new Date(nowMs));
  const teenEmail = (await db.getProfileEmail(record.accountId)) ?? record.teenEmail;
  if (teenEmail) {
    await sendTeenMail(
      buildExportNoticeTeenMail({
        messageId: randomUUID(),
        to: teenEmail,
        parentEmail: record.parentEmail,
        nowIso: iso(nowMs),
      }),
    );
  }
  return { state: "exported", record: document };
}

/* ── Revocation + closure (spec §4) ────────────────────────────── */

/**
 * Whole-account deletion is the estate's ONE deletion path —
 * lib/account.server.ts deleteOwnAccount (both faces, fail-closed,
 * audit-proved; GRANTS FALL WITH THE ACCOUNT there — QA §10
 * Note 3). This module never grows a second deleter: the acts
 * that close an account take the deleter as an injected
 * parameter, and their callers (the API route · the harness)
 * pass the estate's. The dependency points one way —
 * account.server imports THIS module's closure hook, never the
 * reverse.
 */
export type TeenAccountDeleter = (accountId: string, email: string) => Promise<void>;

export type RevokeTeenResult =
  | { state: "revoked" }
  | { state: "already-closed" }
  | { state: "unauthorized" };

export type CloseTeenResult =
  | { state: "closing-scheduled"; deletionDueAt: string }
  | { state: "already-closed" }
  | { state: "unauthorized" }
  | { state: "token-invalid" }
  | { state: "frozen" };

/** The closing is told to BOTH addresses (Recalibration
 *  Addendum §7): the account's own email and the parent's email
 *  of record. Best-effort per message — a failed telling never
 *  un-closes an account. */
async function sendRevocationNotices(
  record: TeenNotificationRecord,
  teenEmail: string,
  nowMs: number,
): Promise<void> {
  await sendTeenMail(
    buildRevokedParentMail({
      messageId: randomUUID(),
      to: record.parentEmail,
      teenEmail,
      nowIso: iso(nowMs),
    }),
  );
  if (teenEmail) {
    await sendTeenMail(
      buildRevokedTeenMail({
        messageId: randomUUID(),
        to: teenEmail,
        nowIso: iso(nowMs),
      }),
    );
  }
}

/**
 * THE PARENT'S CLOSING ACT (ANNEX #12 limbs (1)+(2) — the act
 * SPLITS). With a fresh close-account token redeemed in this
 * call, the FIRST half runs now: the record flips to revoked
 * (live sessions die at the access layer's next read — kind
 * derives suspended, §1) and the deletion is SCHEDULED at the
 * recovery window's end (TEEN_CLOSING_RECOVERY_DAYS — the
 * number the notice prints). The account itself is NOT deleted
 * here: the sweep executes the deletion when the window runs
 * (through the same injected estate deleter), the manage token
 * survives the window so the parent can cancel, and both
 * addresses are told a closing has begun and when it completes.
 */
export async function closeTeenAccountByManage(
  manageToken: string,
  actionToken: string,
  nowMs: number = Date.now(),
): Promise<CloseTeenResult> {
  const db = store();
  const record = await findByManageToken(db, manageToken);
  if (!record) return { state: "unauthorized" };
  if (await teenSensitiveActionsFrozen(record.accountId)) return { state: "frozen" };
  const redeemed = await redeemTeenActionToken(
    db,
    actionToken,
    "close-account",
    record.accountId,
    nowMs,
  );
  if (!redeemed) return { state: "token-invalid" };
  const dueMs = nowMs + TEEN_CLOSING_RECOVERY_DAYS * 24 * 60 * 60 * 1000;
  const closing = beginTeenClosing(record, iso(dueMs), iso(nowMs));
  if (!closing) return { state: "already-closed" };
  await db.saveRecord(closing);
  const teenEmail = (await db.getProfileEmail(record.accountId)) ?? record.teenEmail;
  const deletionDate = new Date(dueMs).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
  await sendTeenMail(
    buildCloseScheduledParentMail({
      messageId: randomUUID(),
      to: record.parentEmail,
      teenEmail,
      deletionDate,
      nowIso: iso(nowMs),
    }),
  );
  if (teenEmail) {
    await sendTeenMail(
      buildCloseScheduledTeenMail({
        messageId: randomUUID(),
        to: teenEmail,
        parentEmail: record.parentEmail,
        deletionDate,
        nowIso: iso(nowMs),
      }),
    );
  }
  return { state: "closing-scheduled", deletionDueAt: closing.closingDueAt! };
}

/**
 * THE WINDOW'S CANCEL (limb (2)): inside the recovery window,
 * the manage credential alone restores the account to the exact
 * live state it held — cancelling a close is a protective act,
 * so it carries no verification step of its own. Both addresses
 * are told the closing was cancelled.
 */
export async function cancelTeenClosingByManage(
  manageToken: string,
  nowMs: number = Date.now(),
): Promise<{ state: "cancelled" | "not-closing" | "unauthorized" }> {
  const db = store();
  const record = await findByManageToken(db, manageToken);
  if (!record) return { state: "unauthorized" };
  const restored = cancelTeenClosing(record, iso(nowMs));
  if (!restored) return { state: "not-closing" };
  await db.saveRecord(restored);
  const teenEmail = (await db.getProfileEmail(record.accountId)) ?? record.teenEmail;
  await sendTeenMail(
    buildCloseCancelledParentMail({
      messageId: randomUUID(),
      to: record.parentEmail,
      teenEmail,
      nowIso: iso(nowMs),
    }),
  );
  if (teenEmail) {
    await sendTeenMail(
      buildCloseCancelledTeenMail({
        messageId: randomUUID(),
        to: teenEmail,
        nowIso: iso(nowMs),
      }),
    );
  }
  return { state: "cancelled" };
}

/** Misrepresentation revocation (spec §3A as restated against
 *  misuse): the same path, on the discovery ground — exercised
 *  by the Desk, not the parent. The account closes whole
 *  identically, and the closing is told to both addresses. */
export async function revokeTeenForMisrepresentation(
  accountId: string,
  deleteAccount: TeenAccountDeleter,
  nowMs: number = Date.now(),
): Promise<RevokeTeenResult> {
  const db = store();
  const record = await latestRecordFor(db, accountId);
  if (!record) return { state: "unauthorized" };
  const revoked = revokeTeenNotification(record, "misrepresentation", iso(nowMs));
  if (!revoked) return { state: "already-closed" };
  await db.saveRecord({ ...revoked, manageTokenHash: null });
  const teenEmail = (await db.getProfileEmail(accountId)) ?? "";
  await deleteAccount(accountId, teenEmail);
  await sendRevocationNotices(record, teenEmail, nowMs);
  return { state: "revoked" };
}

/** Account-deletion closure (spec §4, the Academy pattern):
 *  every live teen notification record the account holds closes
 *  on the account-deletion channel through the retention
 *  schedule — an account deletion never strands an orphan
 *  notification. Called by lib/account.server.ts
 *  deleteOwnAccount BEFORE either face deletes anything.
 *  Already-revoked records keep their own stamp (their closure
 *  is the revocation's, already running). */
export async function closeTeenNotificationsForAccount(
  userId: string,
  nowMs: number = Date.now(),
): Promise<number> {
  const db = store();
  const records = await db.listRecords();
  let closed = 0;
  for (const r of records) {
    if (r.accountId !== userId) continue;
    if (r.status !== "notified" && r.status !== "notice-failed") continue;
    const next = closeTeenNotification(r, "account-deletion", iso(nowMs));
    if (next) {
      await db.saveRecord(next);
      closed++;
    }
  }
  return closed;
}

/* ── Suspicion: the review flag (ANNEX #12 limb (4), first half) ── */

/**
 * Flag an account for review on suspicion short of knowledge.
 * The ONLY effects are the restriction reads above (sensitive
 * actions refuse while a flag is open) — the account stays
 * live, nothing is deleted, no incident exists. A Desk act (a
 * support surface calls it); there is deliberately no route
 * action for it.
 */
export async function flagTeenForReview(
  accountId: string,
  trigger: TeenIncidentTrigger,
  nowMs: number = Date.now(),
): Promise<TeenReviewFlag> {
  const db = store();
  const flag: TeenReviewFlag = {
    flagId: randomUUID(),
    accountId,
    trigger,
    flaggedAt: iso(nowMs),
    state: "open",
    clearedAt: null,
  };
  await db.saveFlag(flag);
  return flag;
}

export async function clearTeenReviewFlag(
  accountId: string,
  nowMs: number = Date.now(),
): Promise<boolean> {
  const db = store();
  const open = (await db.listFlags()).find(
    (f) => f.accountId === accountId && f.state === "open",
  );
  if (!open) return false;
  await db.saveFlag({ ...open, state: "cleared", clearedAt: iso(nowMs) });
  return true;
}

/* ── The incident run (ANNEX #12 limb (4) — PLI's protocol) ────── */

/**
 * OPEN the incident (steps 1–2 run in the opening act):
 * collection suspends immediately (the record's existence folds
 * the kind read to suspended — no sign-in, no tutor, no new
 * records) and the account restricts (the freeze read above
 * covers exports, parent actions, and changes at this model's
 * surfaces; grant attachment reads the same suspended kind at
 * the access layer). The notified parent's channel is told a
 * review is open, in neutral terms. One open incident per
 * account: a second opening while one runs returns the running
 * one.
 */
export async function openTeenIncident(input: {
  accountId: string;
  trigger: TeenIncidentTrigger;
  basis: TeenIncidentBasis;
  nowMs?: number;
}): Promise<TeenIncidentRecord> {
  const nowMs = input.nowMs ?? Date.now();
  const db = store();
  const running = await openIncidentFor(db, input.accountId);
  if (running) return running;
  const incident = newTeenIncident({
    incidentId: randomUUID(),
    accountId: input.accountId,
    trigger: input.trigger,
    basis: input.basis,
    nowIso: iso(nowMs),
  });
  await db.saveIncident(incident);
  const record = await latestRecordFor(db, input.accountId);
  if (record) {
    await sendTeenMail(
      buildIncidentOpenParentMail({
        messageId: randomUUID(),
        to: record.parentEmail,
        teenEmail: record.teenEmail,
        nowIso: iso(nowMs),
      }),
    );
  }
  return incident;
}

/**
 * STEP 3 — ASSESS: what data exists, collected when, under what
 * claimed basis — written into the incident record as COUNTS
 * (the notification record's presence · purchase blocks · tutor
 * progress rows · practice attempts). The claimed basis is the
 * record itself: the account rests on the signup declaration +
 * this notification; the assessment names that by holding the
 * counts beside the notification fact, never by copying data.
 */
export async function assessTeenIncident(
  incidentId: string,
  readAttempts: TeenAttemptsReader,
  nowMs: number = Date.now(),
): Promise<TeenIncidentRecord | null> {
  const db = store();
  const incident = (await db.listIncidents()).find((i) => i.incidentId === incidentId) ?? null;
  if (!incident || incident.status !== "open") return null;
  const record = await latestRecordFor(db, incident.accountId);
  const email = record?.teenEmail ?? "";
  const attempts = await readAttempts(incident.accountId, email);
  const assessment: TeenIncidentAssessment = {
    notificationRecordHeld: record !== null,
    purchaseBlocks: (await db.listBlocks()).filter((b) => b.accountId === incident.accountId)
      .length,
    tutorProgressRows: await countTeenTutorProgress(incident.accountId),
    practiceAttempts: attempts.length,
  };
  const next: TeenIncidentRecord = { ...incident, assessedAt: iso(nowMs), assessment };
  await db.saveIncident(next);
  return next;
}

/**
 * STEP 4 — DELETE / REMEDIATE, with vendor deletion riding the
 * same act. Requires the assessment (the run's order is the
 * protocol's, enforced here): the account and its data delete
 * through the estate's ONE path (injected); the notification
 * record stamps revoked on the misrepresentation channel where
 * it still stands live, and its manage token burns. The vendor
 * ledger records, per subprocessor: the tutor provider and the
 * email provider receive their deletion requests in this act
 * (state "requested" — their confirmations land through
 * recordTeenVendorConfirmation as they arrive); analytics is
 * "not-applicable" on the construction of record (Clarity never
 * loads on a teen session; the estate's product analytics hold
 * no per-user teen data — nothing exists there to delete). The
 * incident then CLOSES with its re-entry path: intent never
 * changes this response — only the path named in the closure
 * notices differs by basis.
 */
export async function executeTeenIncidentDeletion(
  incidentId: string,
  deleteAccount: TeenAccountDeleter,
  nowMs: number = Date.now(),
): Promise<{ state: "deleted" | "not-assessed" | "unknown" }> {
  const db = store();
  const incident = (await db.listIncidents()).find((i) => i.incidentId === incidentId) ?? null;
  if (!incident || incident.status !== "open") return { state: "unknown" };
  if (!incident.assessedAt) return { state: "not-assessed" };
  const record = await latestRecordFor(db, incident.accountId);
  // The teen's email is read BEFORE the account deletes.
  const teenEmail = record
    ? ((await db.getProfileEmail(incident.accountId)) ?? record.teenEmail)
    : "";
  await deleteAccount(incident.accountId, teenEmail);
  if (record && (record.status === "notified" || record.status === "notice-failed")) {
    const revoked = revokeTeenNotification(record, "misrepresentation", iso(nowMs));
    if (revoked) await db.saveRecord({ ...revoked, manageTokenHash: null });
  } else if (record && record.manageTokenHash !== null) {
    await db.saveRecord({ ...record, manageTokenHash: null });
  }
  const vendorDeletions = incident.vendorDeletions.map((v) => {
    if (v.vendor === "analytics") {
      return { ...v, requestedAt: iso(nowMs), confirmation: "not-applicable" as const };
    }
    return { ...v, requestedAt: iso(nowMs), confirmation: "requested" as const };
  });
  const closed: TeenIncidentRecord = {
    ...incident,
    status: "closed",
    deletedAt: iso(nowMs),
    vendorDeletions,
    closedAt: iso(nowMs),
    reentryPath:
      incident.basis === "under-13" ? "academy-device-only" : "fresh-truthful-signup",
  };
  await db.saveIncident(closed);
  if (record) {
    await sendTeenMail(
      buildIncidentClosedParentMail({
        messageId: randomUUID(),
        to: record.parentEmail,
        teenEmail,
        basis: incident.basis,
        nowIso: iso(nowMs),
      }),
    );
  }
  if (teenEmail) {
    await sendTeenMail(
      buildIncidentClosedTeenMail({
        messageId: randomUUID(),
        to: teenEmail,
        basis: incident.basis,
        nowIso: iso(nowMs),
      }),
    );
  }
  return { state: "deleted" };
}

/** A vendor's deletion confirmation lands against the incident
 *  (PLI step 4: confirmations are RECORDED). Only a requested
 *  vendor can confirm; the estate-store deletion itself is the
 *  incident's delete act, already stamped. */
export async function recordTeenVendorConfirmation(
  incidentId: string,
  vendor: TeenVendorName,
  nowMs: number = Date.now(),
): Promise<boolean> {
  const db = store();
  const incident = (await db.listIncidents()).find((i) => i.incidentId === incidentId) ?? null;
  if (!incident) return false;
  let changed = false;
  const vendorDeletions = incident.vendorDeletions.map((v) => {
    if (v.vendor === vendor && v.confirmation === "requested") {
      changed = true;
      return { ...v, confirmation: "confirmed" as const, confirmedAt: iso(nowMs) };
    }
    return v;
  });
  if (!changed) return false;
  await db.saveIncident({ ...incident, vendorDeletions });
  return true;
}

/** The incident census read (QA's protocol tests + the Desk's
 *  own register): every incident for an account, open or closed. */
export async function listTeenIncidents(accountId: string): Promise<TeenIncidentRecord[]> {
  const db = store();
  return (await db.listIncidents()).filter((i) => i.accountId === accountId);
}

/* ── The teen's own privacy path (ANNEX #12 limb (6)) ──────────── */

export interface TeenSelfView {
  accountId: string;
  email: string;
  displayName: string;
  birthMonth: number | null;
  birthYear: number | null;
  kind: AccountKind;
  parentEmail: string | null;
  notifiedAt: string | null;
  noticeVersion: string | null;
  tutorProgressRows: number;
  deletionRequestOpen: boolean;
}

/** VIEW: the teen's own facts, from their own session — the
 *  data set, the notification facts about their account, and
 *  the shape of the record held. Nothing here is another
 *  person's data beyond what the model already tells the teen
 *  at signup (the parent was told, and at what address — the
 *  teen named that address). */
export async function getTeenSelfView(
  accountId: string,
  now: Date = new Date(),
): Promise<TeenSelfView | null> {
  const db = store();
  const record = await latestRecordFor(db, accountId);
  if (!record) return null;
  const state = await getTeenState(accountId, now);
  if (state.kind !== "teen") return null;
  const facts = await db.getProfileFacts(accountId);
  const birth = await db.getProfileBirth(accountId);
  const requests = await db.listDeletionRequests();
  return {
    accountId,
    email: facts?.email ?? record.teenEmail,
    displayName: facts?.displayName ?? "",
    birthMonth: birth.birthMonth,
    birthYear: birth.birthYear,
    kind: state.kind,
    parentEmail: record.parentEmail,
    notifiedAt: record.notifiedAt,
    noticeVersion: record.noticeVersion,
    tutorProgressRows: await countTeenTutorProgress(accountId),
    deletionRequestOpen: requests.some((r) => r.accountId === accountId && r.state === "open"),
  };
}

/** EXPORT (the teen's own): the same narrowed document the
 *  parent's verified claim releases — the teen's learning
 *  record is the teen's, under the same retention posture (no
 *  raw tutor transcripts exist to include). No action token:
 *  the session is the teen's own credential over their own
 *  record. Frozen under an incident/flag like every sensitive
 *  act. */
export async function exportTeenSelfRecord(
  accountId: string,
  readAttempts: TeenAttemptsReader,
  nowMs: number = Date.now(),
): Promise<{ state: "exported"; record: TeenRecordExport } | { state: "not-teen" | "frozen" }> {
  const db = store();
  const record = await latestRecordFor(db, accountId);
  if (!record) return { state: "not-teen" };
  const state = await getTeenState(accountId, new Date(nowMs));
  if (state.kind !== "teen") return { state: "not-teen" };
  if (await teenSensitiveActionsFrozen(accountId)) return { state: "frozen" };
  const document = await buildTeenExportDocument(db, record, readAttempts, new Date(nowMs));
  return { state: "exported", record: document };
}

/** CORRECT: the display name is the one field in the §2 set the
 *  teen owns outright (they chose it; they can change it). The
 *  age declaration is never an edit — a false declaration is
 *  the misrepresentation path, and no surface in this model
 *  offers to "correct" it. */
export async function correctTeenDisplayName(
  accountId: string,
  displayName: string,
  nowMs: number = Date.now(),
): Promise<{ state: "corrected" | "not-teen" | "frozen" | "invalid" }> {
  const name = displayName.trim();
  if (!name || name.length > 80) return { state: "invalid" };
  const db = store();
  const record = await latestRecordFor(db, accountId);
  if (!record) return { state: "not-teen" };
  const state = await getTeenState(accountId, new Date(nowMs));
  if (state.kind !== "teen") return { state: "not-teen" };
  if (await teenSensitiveActionsFrozen(accountId)) return { state: "frozen" };
  await db.setProfileDisplayName(accountId, name);
  return { state: "corrected" };
}

/** REQUEST DELETION: the request is recorded (census-readable),
 *  the parent is told, and the deletion itself runs the
 *  estate's ONE path from the account's own deletion step —
 *  this act never becomes a second deleter. One open request
 *  per account: a second ask while one stands is the same
 *  request. */
export async function requestTeenSelfDeletion(
  accountId: string,
  nowMs: number = Date.now(),
): Promise<{ state: "requested" | "already-open" | "not-teen" | "frozen" }> {
  const db = store();
  const record = await latestRecordFor(db, accountId);
  if (!record) return { state: "not-teen" };
  const state = await getTeenState(accountId, new Date(nowMs));
  if (state.kind !== "teen") return { state: "not-teen" };
  if (await teenSensitiveActionsFrozen(accountId)) return { state: "frozen" };
  const existing = (await db.listDeletionRequests()).find(
    (r) => r.accountId === accountId && r.state === "open",
  );
  if (existing) return { state: "already-open" };
  await db.saveDeletionRequest({
    requestId: randomUUID(),
    accountId,
    requestedAt: iso(nowMs),
    state: "open",
  });
  await sendTeenMail(
    buildDeletionRequestedParentMail({
      messageId: randomUUID(),
      to: record.parentEmail,
      teenEmail: record.teenEmail,
      nowIso: iso(nowMs),
    }),
  );
  return { state: "requested" };
}

/* ── Conversion self-confirm (ANNEX #12 limb (7)) ──────────────── */

/**
 * The holder asks to convert early: a self-confirm token is
 * minted against their own record and delivered to the
 * ACCOUNT's email (the holder's own inbox — the same token
 * discipline as the parent's step, pointed at the other
 * claimant). The request itself changes nothing.
 */
export async function requestTeenSelfConfirm(
  accountId: string,
  baseUrl: string,
  nowMs: number = Date.now(),
): Promise<{ state: "sent" | "not-teen" | "frozen" }> {
  const db = store();
  const record = await latestRecordFor(db, accountId);
  if (!record) return { state: "not-teen" };
  const state = await getTeenState(accountId, new Date(nowMs));
  if (state.kind !== "teen") return { state: "not-teen" };
  if (await teenSensitiveActionsFrozen(accountId)) return { state: "frozen" };
  const plain = mintToken();
  await db.saveToken(
    newTeenActionToken({
      tokenId: randomUUID(),
      notificationId: record.notificationId,
      accountId,
      scope: "self-confirm",
      tokenHash: sha256(plain),
      issuedAtMs: nowMs,
    }),
  );
  const actionUrl = `${baseUrl}/profile?sc=${encodeURIComponent(plain)}`;
  await sendTeenMail(
    buildSelfConfirmTeenMail({
      messageId: randomUUID(),
      to: record.teenEmail,
      actionUrl,
      nowIso: iso(nowMs),
    }),
  );
  return { state: "sent" };
}

/**
 * The holder confirms: token redeemed (scope self-confirm,
 * single-use, unexpired) + the attestation given as the exact
 * statement string. On both, conversion acts: the notification
 * record closes on the SELF-CONFIRMED channel and the kind
 * derives standard from the closure — the same derivation flip
 * as the automatic date, ahead of it. THE PARENT NOTICE OF
 * CONVERSION STANDS: the conversion-day notices go to both
 * addresses in this act, as they do on the automatic path.
 */
export async function confirmTeenSelfConversion(
  accountId: string,
  actionToken: string,
  attestation: string,
  nowMs: number = Date.now(),
): Promise<{ state: "converted" | "not-teen" | "token-invalid" | "attestation-required" }> {
  if (attestation !== TEEN_SELF_CONFIRM_ATTESTATION) {
    return { state: "attestation-required" };
  }
  const db = store();
  const record = await latestRecordFor(db, accountId);
  if (!record) return { state: "not-teen" };
  const state = await getTeenState(accountId, new Date(nowMs));
  if (state.kind !== "teen") return { state: "not-teen" };
  const redeemed = await redeemTeenActionToken(db, actionToken, "self-confirm", accountId, nowMs);
  if (!redeemed) return { state: "token-invalid" };
  const closed = closeTeenNotification(record, "self-confirmed-conversion", iso(nowMs));
  if (!closed) return { state: "not-teen" };
  await db.saveRecord(closed);
  const teenEmail = (await db.getProfileEmail(accountId)) ?? record.teenEmail;
  await sendTeenMail(
    buildConversionDayParentMail({
      messageId: randomUUID(),
      to: record.parentEmail,
      teenEmail,
      nowIso: iso(nowMs),
    }),
  );
  if (teenEmail) {
    await sendTeenMail(
      buildConversionDayTeenMail({
        messageId: randomUUID(),
        to: teenEmail,
        nowIso: iso(nowMs),
      }),
    );
  }
  return { state: "converted" };
}

/* ── The purchase-block log (spec §5) ──────────────────────────── */

export async function logTeenPurchaseBlock(
  accountId: string,
  surface: string,
  nowMs: number = Date.now(),
): Promise<void> {
  const db = store();
  await db.saveBlock({
    blockId: randomUUID(),
    accountId,
    surface,
    attemptedAt: iso(nowMs),
  });
}

export async function listTeenPurchaseBlocks(accountId: string): Promise<TeenPurchaseBlock[]> {
  const db = store();
  return (await db.listBlocks()).filter((b) => b.accountId === accountId);
}

/* ── The sweep (spec §§4, §6) ──────────────────────────────────── */

export interface TeenSweepResult {
  recordsRetentionDeleted: number;
  conversionsClosed: number;
  aheadNoticesSent: number;
  /** ANNEX #12 limb (2): split closings whose window ran,
   *  deleted through the injected estate path in this pass. */
  closingsExecuted: number;
  /** Split closings due but NOT executed because this pass ran
   *  without a deleter — counted, never silently skipped. */
  closingsDue: number;
  /** ANNEX #12 limb (4): closed incident records deleted at
   *  the notification schedule (PLI step 5: the incident record
   *  is retained on the same schedule as the notification
   *  record). */
  incidentsRetentionDeleted: number;
  /** ANNEX #12 limb (3): tutor progress rows whose operational
   *  metering detail aged past its named period and was
   *  dropped (the progress facts remain). */
  tutorOperationalExpired: number;
}

const RETENTION_MS = TEEN_CLOSED_RETENTION_YEARS * 365.25 * 24 * 60 * 60 * 1000;

/**
 * The model's clock-keeper, run by the estate's sweep cadence
 * (the harness drives it directly; the sitting wires the
 * production cadence). There is NO pending limb — signup is the
 * activation, so nothing un-acted ever ages out. What remains:
 *   · split closings whose recovery window has run → the
 *     account deletes whole through the injected estate path
 *     (the split's second half; without a deleter the pass
 *     counts them due and executes nothing);
 *   · live records whose teen has converted → the record closes
 *     on the conversion channel, the conversion-day notices
 *     land, and the account simply derives standard from here
 *     (§6);
 *   · live records inside the 30-day-ahead window → the ahead
 *     notices land (windowed to the final two days of the
 *     window so a daily cadence sends once);
 *   · revoked/closed records past the retention schedule → the
 *     record itself deletes (the second deletion, QA §10(iii));
 *   · closed incident records past the same schedule → deleted
 *     (the incident record's retention, PLI step 5);
 *   · the teen's open deletion requests whose account is gone
 *     → completed (the request's outcome, recorded);
 *   · tutor progress rows past the operational period → their
 *     metering detail drops (the facts remain).
 */
export async function sweepTeenAccounts(
  nowMs: number = Date.now(),
  deleteAccount?: TeenAccountDeleter,
): Promise<TeenSweepResult> {
  const db = store();
  const now = new Date(nowMs);
  const result: TeenSweepResult = {
    recordsRetentionDeleted: 0,
    conversionsClosed: 0,
    aheadNoticesSent: 0,
    closingsExecuted: 0,
    closingsDue: 0,
    incidentsRetentionDeleted: 0,
    tutorOperationalExpired: 0,
  };
  const records = await db.listRecords();
  for (const record of records) {
    if (teenClosingIsDue(record, nowMs)) {
      if (deleteAccount) {
        // The teen's email is read BEFORE the account deletes.
        const teenEmail = (await db.getProfileEmail(record.accountId)) ?? "";
        await deleteAccount(record.accountId, teenEmail);
        // Executed: the manage token burns and the closing is no
        // longer in flight (closingDueAt clears — the record
        // stands revoked on its retention schedule from here).
        await db.saveRecord({ ...record, manageTokenHash: null, closingDueAt: null });
        await sendRevocationNotices(record, teenEmail, nowMs);
        result.closingsExecuted++;
      } else {
        result.closingsDue++;
      }
      continue;
    }
    if (
      (record.status === "revoked" || record.status === "closed") &&
      nowMs - Date.parse(record.statusChangedAt) >= RETENTION_MS
    ) {
      await db.deleteRecord(record.notificationId);
      result.recordsRetentionDeleted++;
      continue;
    }
    if (record.status === "notified" || record.status === "notice-failed") {
      const birth = await db.getProfileBirth(record.accountId);
      if (birth.birthMonth !== null && birth.birthYear !== null) {
        if (hasConverted(birth.birthMonth, birth.birthYear, now)) {
          const closed = closeTeenNotification(record, "conversion", iso(nowMs));
          if (closed) {
            await db.saveRecord(closed);
            result.conversionsClosed++;
            const teenEmail = (await db.getProfileEmail(record.accountId)) ?? "";
            await sendTeenMail(
              buildConversionDayParentMail({
                messageId: randomUUID(),
                to: record.parentEmail,
                teenEmail,
                nowIso: iso(nowMs),
              }),
            );
            await sendTeenMail(
              buildConversionDayTeenMail({
                messageId: randomUUID(),
                to: teenEmail,
                nowIso: iso(nowMs),
              }),
            );
          }
          continue;
        }
        if (conversionNoticeDue(birth.birthMonth, birth.birthYear, now)) {
          // Send-once discipline: the notice fires only while the
          // conversion start sits 28–30 days out — a two-day
          // firing window that a daily sweep cadence lands in
          // exactly once (the core's conversionNoticeDue spans
          // the whole 30 days; this window is the sweep's).
          const convIdx = conversionMonthIndex(birth.birthMonth, birth.birthYear);
          const convStartMs = Date.UTC(Math.floor(convIdx / 12), convIdx % 12, 1);
          const untilMs = convStartMs - nowMs;
          const DAY = 24 * 60 * 60 * 1000;
          if (untilMs > 28 * DAY && untilMs <= 30 * DAY) {
            const teenEmail = (await db.getProfileEmail(record.accountId)) ?? "";
            await sendTeenMail(
              buildConversionAheadParentMail({
                messageId: randomUUID(),
                to: record.parentEmail,
                teenEmail,
                nowIso: iso(nowMs),
              }),
            );
            await sendTeenMail(
              buildConversionAheadTeenMail({
                messageId: randomUUID(),
                to: teenEmail,
                nowIso: iso(nowMs),
              }),
            );
            result.aheadNoticesSent++;
          }
        }
      }
    }
  }
  // The incident record's retention (PLI step 5): closed
  // incidents delete on the notification record's schedule.
  for (const incident of await db.listIncidents()) {
    if (
      incident.status === "closed" &&
      incident.closedAt !== null &&
      nowMs - Date.parse(incident.closedAt) >= RETENTION_MS
    ) {
      await db.deleteIncident(incident.incidentId);
      result.incidentsRetentionDeleted++;
    }
  }
  // The teen's deletion requests: an open request whose account
  // no longer exists has run its course — complete it.
  for (const req of await db.listDeletionRequests()) {
    if (req.state !== "open") continue;
    const facts = await db.getProfileFacts(req.accountId);
    if (!facts) {
      await db.saveDeletionRequest({ ...req, state: "completed" });
    }
  }
  // The tutor progress record's operational expiry (limb (3)).
  result.tutorOperationalExpired = await expireTeenTutorOperationalDetail(nowMs);
  return result;
}

/* ── Harness/rig seam ──────────────────────────────────────────── */

/** The whole store, for the exclusion census and the §10 reads
 *  (ANNEX #12: the token ledger — hashes only, as stored — the
 *  incident register, the flags, and the deletion requests ride
 *  along; QA's six gates census from this one read). Production
 *  surfaces never call this. */
export async function debugTeenStoreSnapshot(): Promise<{
  records: TeenNotificationRecord[];
  blocks: TeenPurchaseBlock[];
  tokens: TeenActionToken[];
  incidents: TeenIncidentRecord[];
  flags: TeenReviewFlag[];
  deletionRequests: TeenDeletionRequest[];
}> {
  const db = store();
  return {
    records: await db.listRecords(),
    blocks: await db.listBlocks(),
    tokens: await db.listTokens(),
    incidents: await db.listIncidents(),
    flags: await db.listFlags(),
    deletionRequests: await db.listDeletionRequests(),
  };
}

export { TEEN_NOTIFICATION_RECORD_KEYS };
export type { Profile };
