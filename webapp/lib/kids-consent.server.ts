import { createHash, randomBytes, randomUUID, timingSafeEqual } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import {
  CONSENT_RECORD_KEYS,
  MAX_CONFIRM_RESENDS,
  closeConsentForAccount,
  confirmConsent,
  deriveReceiptValidation,
  newAffirmedConsent,
  newPendingConsent,
  parseReceiptToken,
  pendingExpired,
  publicReceipt,
  receiptToken,
  revokeConsentRecord,
  type ConsentRecord,
  type ConsentReceiptRecord,
  type DeviceReceipt,
  type PublicReceipt,
  type ReceiptValidation,
} from "./kids-consent";
import {
  CONSENT_SCOPE,
  NOTICE_SECTIONS,
  NOTICE_VERSION,
  noticeCanonicalText,
} from "./kids-consent-notice";
import { buildConfirmationMail, sendConsentMail, type ConsentMailResult } from "./kids-consent-mail.server";

/**
 * SERVER-ONLY — the Junior Fire Academy consent store (Stage 2,
 * Oct 26, 2026; design §3.2–§3.5; DP-1 both anchors · DP-9 retention
 * · DP-11 parents only).
 *
 * Dual-face persistence in the estate's pattern: with Supabase
 * configured, migration 0045's tables through the service role;
 * without it, a dev JSON store (`.devdb-kids-consent.json` beside
 * the devdb). All state transitions run through the pure core
 * (lib/kids-consent.ts) — this module is persistence + tokens +
 * mail, never a second copy of the rules.
 *
 * TOKEN DISCIPLINE: confirmation tokens, manage tokens, and receipt
 * secrets are minted here as 256-bit randoms; only their SHA-256
 * hashes are ever stored. The plain values exist exactly once — in
 * the confirmation message, the manage link, or the response that
 * hands a receipt to the device that asked for it.
 *
 * WHAT NEVER ENTERS THIS MODULE: anything about a child. The
 * functions below accept an email or an account identity and
 * nothing else; the route's whitelist (pickConsentInput) drops
 * every other field before this module is called, and the record
 * shape (CONSENT_RECORD_KEYS) has no field that could hold child
 * data. The band a parent selects in the flow is never a parameter
 * anywhere in this file — it is never transmitted (design §3.2).
 */

export function currentNoticeHash(): string {
  return createHash("sha256").update(noticeCanonicalText(), "utf8").digest("hex");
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

/** The notice as plain text for the confirmation message — the
 *  full words, so the email carries the direct notice itself
 *  (design §3.2 step 4(b): the message contains the direct notice
 *  and the confirmation link). */
export function noticePlainText(): string {
  const out: string[] = [];
  for (const s of NOTICE_SECTIONS) {
    out.push(`## ${s.heading}`);
    for (const p of s.paragraphs) out.push(p);
    out.push("");
  }
  return out.join("\n").trim();
}

/* ── Persistence faces ─────────────────────────────────────────── */

interface ConsentPersistence {
  listRecords(): Promise<ConsentRecord[]>;
  saveRecord(r: ConsentRecord): Promise<void>;
  deleteRecord(consentId: string): Promise<void>;
  listReceipts(): Promise<ConsentReceiptRecord[]>;
  saveReceipt(r: ConsentReceiptRecord): Promise<void>;
  getResends(consentId: string): Promise<number>;
  setResends(consentId: string, n: number): Promise<void>;
}

interface DevShape {
  records: ConsentRecord[];
  receipts: ConsentReceiptRecord[];
  resends: Record<string, number>;
}

function devPath(): string {
  return path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), ".devdb-kids-consent.json");
}

async function devRead(): Promise<DevShape> {
  try {
    const raw = await fs.readFile(devPath(), "utf8");
    const parsed = JSON.parse(raw) as Partial<DevShape>;
    return {
      records: Array.isArray(parsed.records) ? parsed.records : [],
      receipts: Array.isArray(parsed.receipts) ? parsed.receipts : [],
      resends: parsed.resends && typeof parsed.resends === "object" ? parsed.resends : {},
    };
  } catch {
    return { records: [], receipts: [], resends: {} };
  }
}

async function devWrite(shape: DevShape): Promise<void> {
  const file = devPath();
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(shape, null, 2), "utf8");
}

const devFace: ConsentPersistence = {
  async listRecords() {
    return (await devRead()).records;
  },
  async saveRecord(r) {
    const shape = await devRead();
    const i = shape.records.findIndex((x) => x.consentId === r.consentId);
    if (i >= 0) shape.records[i] = r;
    else shape.records.push(r);
    await devWrite(shape);
  },
  async deleteRecord(consentId) {
    const shape = await devRead();
    shape.records = shape.records.filter((x) => x.consentId !== consentId);
    delete shape.resends[consentId];
    await devWrite(shape);
  },
  async listReceipts() {
    return (await devRead()).receipts;
  },
  async saveReceipt(r) {
    const shape = await devRead();
    const i = shape.receipts.findIndex((x) => x.receiptId === r.receiptId);
    if (i >= 0) shape.receipts[i] = r;
    else shape.receipts.push(r);
    await devWrite(shape);
  },
  async getResends(consentId) {
    return (await devRead()).resends[consentId] ?? 0;
  },
  async setResends(consentId, n) {
    const shape = await devRead();
    shape.resends[consentId] = n;
    await devWrite(shape);
  },
};

/* Supabase face — migration 0045's tables, service role only. Row
   columns are §3.4's fields in snake_case plus the mechanism
   columns (created_at · confirm_token_hash · manage_token_hash ·
   confirm_resends), named as mechanism in the migration. */

interface ConsentRow {
  consent_id: string;
  parent_ref: string;
  method: ConsentRecord["method"];
  method_evidence_ref: string | null;
  notice_version: string;
  notice_hash: string;
  scope: string;
  consented_at: string | null;
  status: ConsentRecord["status"];
  status_changed_at: string;
  revocation_channel: ConsentRecord["revocationChannel"];
  receipts_issued: number;
  created_at: string;
  confirm_token_hash: string | null;
  manage_token_hash: string | null;
  confirm_resends: number;
}

function rowToRecord(row: ConsentRow): ConsentRecord {
  return {
    consentId: row.consent_id,
    parentRef: row.parent_ref,
    method: row.method,
    methodEvidenceRef: row.method_evidence_ref,
    noticeVersion: row.notice_version,
    noticeHash: row.notice_hash,
    scope: CONSENT_SCOPE,
    consentedAt: row.consented_at,
    status: row.status,
    statusChangedAt: row.status_changed_at,
    revocationChannel: row.revocation_channel,
    receiptsIssued: row.receipts_issued,
    createdAt: row.created_at,
    confirmTokenHash: row.confirm_token_hash,
    manageTokenHash: row.manage_token_hash,
  };
}

function recordToRow(r: ConsentRecord, resends: number): ConsentRow {
  return {
    consent_id: r.consentId,
    parent_ref: r.parentRef,
    method: r.method,
    method_evidence_ref: r.methodEvidenceRef,
    notice_version: r.noticeVersion,
    notice_hash: r.noticeHash,
    scope: r.scope,
    consented_at: r.consentedAt,
    status: r.status,
    status_changed_at: r.statusChangedAt,
    revocation_channel: r.revocationChannel,
    receipts_issued: r.receiptsIssued,
    created_at: r.createdAt,
    confirm_token_hash: r.confirmTokenHash,
    manage_token_hash: r.manageTokenHash,
    confirm_resends: resends,
  };
}

interface ReceiptRow {
  receipt_id: string;
  consent_id: string;
  secret_hash: string;
  scope: string;
  notice_version: string;
  issued_at: string;
  status: ConsentReceiptRecord["status"];
  revoked_at: string | null;
}

function rowToReceipt(row: ReceiptRow): ConsentReceiptRecord {
  return {
    receiptId: row.receipt_id,
    consentId: row.consent_id,
    secretHash: row.secret_hash,
    scope: CONSENT_SCOPE,
    noticeVersion: row.notice_version,
    issuedAt: row.issued_at,
    status: row.status,
    revokedAt: row.revoked_at,
  };
}

const supabaseFace: ConsentPersistence = {
  async listRecords() {
    const { data, error } = await supabaseAdmin().from("kids_consent_records").select("*");
    if (error) throw new Error(`kids_consent_records read failed: ${error.message}`);
    return (data as ConsentRow[]).map(rowToRecord);
  },
  async saveRecord(r) {
    const resends = await this.getResends(r.consentId);
    const { error } = await supabaseAdmin()
      .from("kids_consent_records")
      .upsert(recordToRow(r, resends), { onConflict: "consent_id" });
    if (error) throw new Error(`kids_consent_records write failed: ${error.message}`);
  },
  async deleteRecord(consentId) {
    const { error } = await supabaseAdmin().from("kids_consent_records").delete().eq("consent_id", consentId);
    if (error) throw new Error(`kids_consent_records delete failed: ${error.message}`);
  },
  async listReceipts() {
    const { data, error } = await supabaseAdmin().from("kids_consent_receipts").select("*");
    if (error) throw new Error(`kids_consent_receipts read failed: ${error.message}`);
    return (data as ReceiptRow[]).map(rowToReceipt);
  },
  async saveReceipt(r) {
    const { error } = await supabaseAdmin()
      .from("kids_consent_receipts")
      .upsert(
        {
          receipt_id: r.receiptId,
          consent_id: r.consentId,
          secret_hash: r.secretHash,
          scope: r.scope,
          notice_version: r.noticeVersion,
          issued_at: r.issuedAt,
          status: r.status,
          revoked_at: r.revokedAt,
        },
        { onConflict: "receipt_id" },
      );
    if (error) throw new Error(`kids_consent_receipts write failed: ${error.message}`);
  },
  async getResends(consentId) {
    const { data, error } = await supabaseAdmin()
      .from("kids_consent_records")
      .select("confirm_resends")
      .eq("consent_id", consentId)
      .maybeSingle();
    if (error) throw new Error(`kids_consent_records resend read failed: ${error.message}`);
    return (data as { confirm_resends: number } | null)?.confirm_resends ?? 0;
  },
  async setResends(consentId, n) {
    const { error } = await supabaseAdmin()
      .from("kids_consent_records")
      .update({ confirm_resends: n })
      .eq("consent_id", consentId);
    if (error) throw new Error(`kids_consent_records resend write failed: ${error.message}`);
  },
};

function store(): ConsentPersistence {
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) {
      throw new Error("Supabase is configured but the service role is unavailable — no safe consent write path.");
    }
    return supabaseFace;
  }
  return devFace;
}

/* ── Shared helpers ────────────────────────────────────────────── */

function iso(nowMs: number): string {
  return new Date(nowMs).toISOString();
}

async function issueReceipt(
  db: ConsentPersistence,
  record: ConsentRecord,
  nowMs: number,
): Promise<{ record: ConsentRecord; receipt: DeviceReceipt }> {
  const secret = mintToken();
  const row: ConsentReceiptRecord = {
    receiptId: randomUUID(),
    consentId: record.consentId,
    secretHash: sha256(secret),
    scope: CONSENT_SCOPE,
    noticeVersion: record.noticeVersion,
    issuedAt: iso(nowMs),
    status: "issued",
    revokedAt: null,
  };
  await db.saveReceipt(row);
  const updated: ConsentRecord = { ...record, receiptsIssued: record.receiptsIssued + 1 };
  await db.saveRecord(updated);
  return {
    record: updated,
    receipt: {
      token: receiptToken(row.receiptId, secret),
      receiptId: row.receiptId,
      scope: row.scope,
      noticeVersion: row.noticeVersion,
      issuedAt: row.issuedAt,
    },
  };
}

async function revokeAllReceipts(db: ConsentPersistence, consentId: string, nowMs: number): Promise<void> {
  const receipts = await db.listReceipts();
  for (const r of receipts) {
    if (r.consentId === consentId && r.status === "issued") {
      await db.saveReceipt({ ...r, status: "revoked", revokedAt: iso(nowMs) });
    }
  }
}

/** The 30-day pending cleanup (design §3.4): pending records past
 *  the TTL are DELETED whole — the sole-purpose contact leaves no
 *  residue. Runs lazily at the head of every store operation (the
 *  estate has no in-app scheduler; read/write-time expiry is the
 *  mechanism, and this function is the seam a scheduled caller
 *  would use). Returns how many records were deleted. */
export async function sweepExpiredPendingConsents(nowMs: number = Date.now()): Promise<number> {
  const db = store();
  const records = await db.listRecords();
  let deleted = 0;
  for (const r of records) {
    if (pendingExpired(r, nowMs)) {
      await db.deleteRecord(r.consentId);
      deleted++;
    }
  }
  return deleted;
}

/** The parent-facing view of their own record: §3.4's fields, the
 *  token hashes never included. This is all any surface may show —
 *  there is no child data in it because there is none to show. */
export interface ParentConsentView {
  consentId: string;
  method: ConsentRecord["method"];
  noticeVersion: string;
  scope: typeof CONSENT_SCOPE;
  consentedAt: string | null;
  status: ConsentRecord["status"];
  statusChangedAt: string;
  receiptsIssued: number;
}

export function parentView(r: ConsentRecord): ParentConsentView {
  return {
    consentId: r.consentId,
    method: r.method,
    noticeVersion: r.noticeVersion,
    scope: r.scope,
    consentedAt: r.consentedAt,
    status: r.status,
    statusChangedAt: r.statusChangedAt,
    receiptsIssued: r.receiptsIssued,
  };
}

/* ── Anchor B: email-plus ──────────────────────────────────────── */

export type StartEmailResult =
  | { state: "pending"; mail: ConsentMailResult }
  | { state: "resent"; mail: ConsentMailResult }
  | { state: "capped" }
  | { state: "already-active" };

async function sendConfirmation(
  db: ConsentPersistence,
  record: ConsentRecord,
  confirmPlain: string,
  managePlain: string,
  baseUrl: string,
  nowMs: number,
): Promise<ConsentMailResult> {
  const messageId = randomUUID();
  const confirmUrl = `${baseUrl}/junior-fire-academy/confirm?token=${encodeURIComponent(confirmPlain)}`;
  const manageUrl = `${baseUrl}/junior-fire-academy?manage=${encodeURIComponent(managePlain)}`;
  const message = buildConfirmationMail({
    messageId,
    to: record.parentRef,
    confirmUrl,
    manageUrl,
    noticeVersion: record.noticeVersion,
    noticeSummary: noticePlainText(),
    nowIso: iso(nowMs),
  });
  const result = await sendConsentMail(message);
  // The evidence pointer is the message ID — recorded whether the
  // transport delivered or reported no-sender, so the trail never
  // pretends a send happened that didn't.
  await db.saveRecord({ ...record, methodEvidenceRef: `mail:${messageId}:${result.channel}` });
  return result;
}

/**
 * Start (or resend) an email-plus consent for a parent's OWN email.
 * Idempotent-shaped: an existing active consent for the address
 * reports already-active; an existing live pending rotates its
 * token and resends (cap MAX_CONFIRM_RESENDS; rotation never
 * extends the 30-day clock, which runs from creation).
 */
export async function startEmailConsent(
  emailRaw: string,
  baseUrl: string,
  nowMs: number = Date.now(),
): Promise<StartEmailResult> {
  const email = emailRaw.trim().toLowerCase();
  const db = store();
  await sweepExpiredPendingConsents(nowMs);
  const records = await db.listRecords();
  const mine = records.filter((r) => r.method === "email-plus" && r.parentRef === email);
  if (mine.some((r) => r.status === "active")) return { state: "already-active" };
  const pending = mine.find((r) => r.status === "pending");
  if (pending) {
    const resends = await db.getResends(pending.consentId);
    if (resends >= MAX_CONFIRM_RESENDS) return { state: "capped" };
    const confirmPlain = mintToken();
    const managePlain = mintToken();
    const rotated: ConsentRecord = {
      ...pending,
      confirmTokenHash: sha256(confirmPlain),
      manageTokenHash: sha256(managePlain),
    };
    await db.saveRecord(rotated);
    await db.setResends(pending.consentId, resends + 1);
    const mail = await sendConfirmation(db, rotated, confirmPlain, managePlain, baseUrl, nowMs);
    return { state: "resent", mail };
  }
  const confirmPlain = mintToken();
  const managePlain = mintToken();
  const record: ConsentRecord = {
    ...newPendingConsent({
      consentId: randomUUID(),
      parentRef: email,
      method: "email-plus",
      noticeVersion: NOTICE_VERSION,
      noticeHash: currentNoticeHash(),
      nowIso: iso(nowMs),
    }),
    confirmTokenHash: sha256(confirmPlain),
    manageTokenHash: sha256(managePlain),
  };
  await db.saveRecord(record);
  await db.setResends(record.consentId, 0);
  const mail = await sendConfirmation(db, record, confirmPlain, managePlain, baseUrl, nowMs);
  return { state: "pending", mail };
}

export type ConfirmResult =
  | { state: "confirmed"; view: ParentConsentView; receipt: DeviceReceipt }
  | { state: "invalid" }
  | { state: "expired" };

/**
 * The plus step: a confirmation token proves inbox control and
 * completes the consent. Single-use — the token is burned by the
 * transition, so a replayed link proves nothing and changes
 * nothing. The parent's manage credential is the one the
 * confirmation message already carried (its hash was set at send
 * time and survives confirmation untouched); the landing page
 * tells the parent to keep that link, since the server never
 * retains a plain credential to re-issue from.
 */
export async function confirmEmailConsent(
  token: string,
  nowMs: number = Date.now(),
): Promise<ConfirmResult> {
  const db = store();
  const records = await db.listRecords();
  const hash = sha256(token);
  const record = records.find((r) => r.confirmTokenHash === hash);
  if (!record) return { state: "invalid" };
  if (pendingExpired(record, nowMs)) {
    await db.deleteRecord(record.consentId);
    return { state: "expired" };
  }
  const confirmed = confirmConsent(record, record.methodEvidenceRef ?? "mail:unknown", iso(nowMs));
  if (!confirmed) return { state: "invalid" };
  await db.saveRecord(confirmed);
  const { record: withReceipt, receipt } = await issueReceipt(db, confirmed, nowMs);
  return { state: "confirmed", view: parentView(withReceipt), receipt };
}

/* ── Anchor A: account affirmation ─────────────────────────────── */

export type AffirmResult =
  | { state: "affirmed"; view: ParentConsentView; receipt: DeviceReceipt }
  | { state: "already-active"; view: ParentConsentView; receipt: DeviceReceipt };

/**
 * A signed-in parent affirms in their own session. The identity
 * anchor is the authenticated account (getServerAccess upstream);
 * the evidence ref is the account's own ID. Idempotent: affirming
 * again under the SAME notice version returns the live record and
 * issues this device its receipt (design §3.4's second-device
 * step). Affirming under a NEW version is the re-consent of §3.5:
 * the record's version, hash, and consent timestamp move to the
 * new words in the same act, and receipts minted under the old
 * version go stale (they fail validation until re-issued).
 */
export async function affirmAccountConsent(
  user: { id: string; email: string },
  nowMs: number = Date.now(),
): Promise<AffirmResult> {
  const db = store();
  await sweepExpiredPendingConsents(nowMs);
  const records = await db.listRecords();
  const existing = records.find(
    (r) => r.method === "account-affirmation" && r.parentRef === user.id && r.status === "active",
  );
  if (existing) {
    let record = existing;
    if (record.noticeVersion !== NOTICE_VERSION) {
      record = {
        ...record,
        noticeVersion: NOTICE_VERSION,
        noticeHash: currentNoticeHash(),
        consentedAt: iso(nowMs),
        statusChangedAt: iso(nowMs),
      };
      await db.saveRecord(record);
    }
    const { record: updated, receipt } = await issueReceipt(db, record, nowMs);
    return {
      state: record === existing ? "already-active" : "affirmed",
      view: parentView(updated),
      receipt,
    };
  }
  const record = newAffirmedConsent({
    consentId: randomUUID(),
    parentRef: user.id,
    method: "account-affirmation",
    noticeVersion: NOTICE_VERSION,
    noticeHash: currentNoticeHash(),
    nowIso: iso(nowMs),
    evidenceRef: `account:${user.id}`,
  });
  await db.saveRecord(record);
  const { record: updated, receipt } = await issueReceipt(db, record, nowMs);
  return { state: "affirmed", view: parentView(updated), receipt };
}

/* ── Views, receipts, revocation ───────────────────────────────── */

export async function getAccountConsent(userId: string): Promise<ParentConsentView | null> {
  const db = store();
  await sweepExpiredPendingConsents();
  const records = await db.listRecords();
  const mine = records
    .filter((r) => r.method === "account-affirmation" && r.parentRef === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return mine[0] ? parentView(mine[0]) : null;
}

async function findByManageToken(db: ConsentPersistence, manageToken: string): Promise<ConsentRecord | null> {
  const records = await db.listRecords();
  const hash = sha256(manageToken);
  return records.find((r) => r.manageTokenHash === hash) ?? null;
}

export async function getManageConsent(manageToken: string): Promise<ParentConsentView | null> {
  const db = store();
  await sweepExpiredPendingConsents();
  const record = await findByManageToken(db, manageToken);
  return record ? parentView(record) : null;
}

export type IssueReceiptResult =
  | { state: "issued"; receipt: DeviceReceipt }
  | { state: "stale-version" }
  | { state: "not-active" }
  | { state: "unauthorized" };

/** A further device receipt under a live consent (§3.4): the
 *  parent re-proves themselves — signed-in session or manage
 *  credential — and this device gets its own receipt. A consent
 *  whose notice version has moved refuses here: re-affirmation
 *  against the current words comes first (§3.5). */
export async function issueReceiptFor(
  auth: { kind: "account"; userId: string } | { kind: "manage"; manageToken: string },
  nowMs: number = Date.now(),
): Promise<IssueReceiptResult> {
  const db = store();
  let record: ConsentRecord | null = null;
  if (auth.kind === "account") {
    const records = await db.listRecords();
    record =
      records.find(
        (r) => r.method === "account-affirmation" && r.parentRef === auth.userId && r.status === "active",
      ) ?? null;
  } else {
    record = await findByManageToken(db, auth.manageToken);
  }
  if (!record) return { state: "unauthorized" };
  if (record.status !== "active") return { state: "not-active" };
  if (record.noticeVersion !== NOTICE_VERSION) return { state: "stale-version" };
  const { receipt } = await issueReceipt(db, record, nowMs);
  return { state: "issued", receipt };
}

/** The receipt read path (what Stage 3's parent gate will call):
 *  parse, match the secret by hash, join the parent record, and
 *  derive the state. A forged, stale, or revoked receipt proves
 *  nothing (design §3.3). */
export async function validateReceipt(
  token: string,
  nowMs: number = Date.now(),
): Promise<ReceiptValidation & { receipt?: PublicReceipt }> {
  void nowMs;
  const parsed = parseReceiptToken(token);
  if (!parsed) return { state: "unknown", canCreateProfiles: false };
  const db = store();
  const receipts = await db.listReceipts();
  const receipt = receipts.find((r) => r.receiptId === parsed.receiptId) ?? null;
  if (!receipt || !secretMatches(receipt.secretHash, parsed.secret)) {
    return { state: "unknown", canCreateProfiles: false };
  }
  const records = await db.listRecords();
  const record = records.find((r) => r.consentId === receipt.consentId) ?? null;
  const validation = deriveReceiptValidation(receipt, record, NOTICE_VERSION);
  return validation.state === "valid" || validation.state === "stale-version"
    ? { ...validation, receipt: publicReceipt(receipt) }
    : validation;
}

export type RevokeResult = { state: "revoked" } | { state: "already-closed" } | { state: "unauthorized" };

/**
 * Revocation (design §3.5): the record flips to revoked with its
 * channel stamped, and every receipt under it dies in the same
 * act. The record itself is RETAINED on the DP-9 schedule — it is
 * the Desk's proof the consent existed. Device-side profile
 * deletion remains the parent's own act on the device (the notice
 * says so, in those words); nothing here reaches into a device.
 */
export async function revokeConsent(
  auth: { kind: "account"; userId: string } | { kind: "manage"; manageToken: string },
  nowMs: number = Date.now(),
): Promise<RevokeResult> {
  const db = store();
  let record: ConsentRecord | null = null;
  let channel: "account" | "email-link";
  if (auth.kind === "account") {
    channel = "account";
    const records = await db.listRecords();
    record =
      records.find(
        (r) => r.method === "account-affirmation" && r.parentRef === auth.userId,
      ) ?? null;
  } else {
    channel = "email-link";
    record = await findByManageToken(db, auth.manageToken);
  }
  if (!record) return { state: "unauthorized" };
  const revoked = revokeConsentRecord(record, channel, iso(nowMs));
  if (!revoked) return { state: "already-closed" };
  await db.saveRecord(revoked);
  await revokeAllReceipts(db, record.consentId, nowMs);
  return { state: "revoked" };
}

/** Account closure (design §3.4): every consent record the account
 *  holds closes through the same schedule — account deletion never
 *  strands an orphan consent. Called by the account-deletion flow. */
export async function closeConsentsForAccount(userId: string, nowMs: number = Date.now()): Promise<number> {
  const db = store();
  const records = await db.listRecords();
  let closed = 0;
  for (const r of records) {
    if (r.method === "account-affirmation" && r.parentRef === userId) {
      const next = closeConsentForAccount(r, iso(nowMs));
      if (next) {
        await db.saveRecord(next);
        await revokeAllReceipts(db, r.consentId, nowMs);
        closed++;
      }
    }
  }
  return closed;
}

/** Harness/rig seam: the whole store, for the exclusion census and
 *  the zero-child-data grep. Production surfaces never call this. */
export async function debugConsentStoreSnapshot(): Promise<{
  records: ConsentRecord[];
  receipts: ConsentReceiptRecord[];
}> {
  const db = store();
  return { records: await db.listRecords(), receipts: await db.listReceipts() };
}

export { CONSENT_RECORD_KEYS };
