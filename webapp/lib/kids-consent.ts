/**
 * Junior Fire Academy — VERIFIABLE PARENTAL CONSENT: the pure core
 * (Junior Fire Academy Design, Oct 26, 2026, §3; built Oct 26, 2026
 * under Eric's Stage 2 charge; DP-1 both anchors · DP-9 retention ·
 * DP-11 parents only).
 *
 * This module is the state machine and the discipline, with no I/O:
 * the record factory, every legal status transition, the 30-day
 * pending expiry, the receipt shape and its validation states, and
 * the input whitelist the API route enforces. The persistence faces
 * live in lib/kids-consent.server.ts; the words live in
 * lib/kids-consent-notice.ts. The harness
 * (scripts/kids-consent-harness.mjs) drives THIS module plus the
 * dev face of the server module.
 *
 * THE SHAPE OF THE WHOLE DESIGN, in one paragraph: the server holds
 * a record about a PARENT — that they consented, when, by which
 * method, to which notice version, for the one scope. It holds
 * nothing about any child: no name, no age, no band, no profile.
 * The consent flow's band selection (design §3.2 step 2) happens on
 * the device, is stored only on the device, and is NEVER transmitted
 * — no function in this module accepts a band, and the API route's
 * whitelist drops one if a client tries to send it.
 *
 * STAGE DISCIPLINE: this is Stage 2 (consent mechanism) only. No
 * profile exists here (Stage 3). A validated receipt is what
 * Stage 3's profile creation will consume; nothing in this stage
 * renders anything differently for a child.
 */

import {
  CONSENT_SCOPE,
  PENDING_CONSENT_TTL_DAYS,
} from "./kids-consent-notice";

export { CONSENT_SCOPE };

/* ── The record (design §3.4 — the complete field list) ────────── */

export type ConsentMethod = "account-affirmation" | "email-plus";

export type ConsentStatus =
  | "pending"
  | "active"
  | "revoked"
  | "closed-transition"
  | "closed-account";

export type RevocationChannel = "account" | "email-link" | "graduation";

/**
 * The parent's consent record — the ONLY server-side artifact in
 * the Academy design. The first eleven properties are design §3.4's
 * field list, complete: a property not on that list does not exist
 * as consent data. The three mechanism properties after them
 * (createdAt, confirmToken, manageToken) are flow machinery, not
 * consent data: the pending deletion clock and the two single-
 * purpose credentials. Token SECRETS are never stored — only their
 * SHA-256 hashes; the plain values exist once, in the message or
 * response that delivers them.
 *
 * EXCLUSION LIST, enforced by construction + the route whitelist +
 * the harness census: no child name or nickname · no birth date,
 * age, or band · no profile ID · no device ID or fingerprint · no
 * progress, artwork, or plan data. Nothing about a child can be
 * written through this shape because no field can hold it.
 */
export interface ConsentRecord {
  /** §3.4 · UUID, server-generated. */
  consentId: string;
  /** §3.4 · the parent's account ID (method a) or email (method b). */
  parentRef: string;
  /** §3.4 · which §3.2 path proved the parent. */
  method: ConsentMethod;
  /** §3.4 · session ID / confirmation-message ID — the proof chain's pointer. */
  methodEvidenceRef: string | null;
  /** §3.4 · the notice version affirmed. */
  noticeVersion: string;
  /** §3.4 · sha256 of the notice's canonical text at affirmation. */
  noticeHash: string;
  /** §3.4 · the §3.1 scope enum. */
  scope: typeof CONSENT_SCOPE;
  /** §3.4 · server timestamp of affirmation; null while pending. */
  consentedAt: string | null;
  /** §3.4 · lifecycle. */
  status: ConsentStatus;
  /** §3.4 · when status last changed (server clock). */
  statusChangedAt: string;
  /** §3.4 · where a revocation/closure came from, when one happened. */
  revocationChannel: RevocationChannel | null;
  /** §3.4 · count of device receipts issued under this record. */
  receiptsIssued: number;
  /* — mechanism (not consent data) — */
  /** Record creation (server clock). The pending 30-day clock runs from here. */
  createdAt: string;
  /** sha256 of the single-use email confirmation token (method b, pending only); nulled at confirmation. */
  confirmTokenHash: string | null;
  /** sha256 of the manage credential (method b); the parent's own key to view/revoke signed-out. */
  manageTokenHash: string | null;
}

/** The exact key census the harness asserts — §3.4's eleven consent
 *  fields (statusChangedAt + revocationChannel are one design row)
 *  plus the three mechanism keys, and NOTHING else. */
export const CONSENT_RECORD_KEYS: readonly string[] = [
  "consentId",
  "parentRef",
  "method",
  "methodEvidenceRef",
  "noticeVersion",
  "noticeHash",
  "scope",
  "consentedAt",
  "status",
  "statusChangedAt",
  "revocationChannel",
  "receiptsIssued",
  "createdAt",
  "confirmTokenHash",
  "manageTokenHash",
];

/* ── Receipts (design §3.2 step 5 + §3.4 per-device receipts) ──── */

export type ReceiptStatus = "issued" | "revoked";

/**
 * A device receipt as stored server-side. The receipt's PROOF
 * payload — what the device holds and what may be displayed — is
 * exactly {receipt ID · scope · notice version · issue date}
 * (design §3.2 step 5): no child data, no parent email, nothing
 * about the child at all. The token the device stores pairs the ID
 * with a secret; only the secret's hash lives here, so the server
 * store alone can never mint a working receipt.
 */
export interface ConsentReceiptRecord {
  receiptId: string;
  consentId: string;
  secretHash: string;
  scope: typeof CONSENT_SCOPE;
  noticeVersion: string;
  issuedAt: string;
  status: ReceiptStatus;
  revokedAt: string | null;
}

/** What the device stores (localStorage, key below): the token is
 *  `<receiptId>.<secret>`; the four payload fields are derived for
 *  display and carry nothing else. */
export interface DeviceReceipt {
  token: string;
  receiptId: string;
  scope: typeof CONSENT_SCOPE;
  noticeVersion: string;
  issuedAt: string;
}

export const RECEIPT_STORAGE_KEY = "kids-academy-consent-receipt-v1";

export function receiptToken(receiptId: string, secret: string): string {
  return `${receiptId}.${secret}`;
}

export function parseReceiptToken(token: string): { receiptId: string; secret: string } | null {
  const dot = token.indexOf(".");
  if (dot <= 0 || dot === token.length - 1) return null;
  return { receiptId: token.slice(0, dot), secret: token.slice(dot + 1) };
}

/** Validation states a receipt read can return (design §3.3: a
 *  receipt with no record — forged, stale-version, or revoked —
 *  does not unlock creation of NEW profiles; existing on-device
 *  profiles are the parent's data and are never this read's to
 *  judge). */
export type ReceiptValidation =
  | { state: "valid"; canCreateProfiles: true; receipt: PublicReceipt }
  | { state: "stale-version"; canCreateProfiles: false; receipt: PublicReceipt }
  | { state: "revoked"; canCreateProfiles: false }
  | { state: "unknown"; canCreateProfiles: false };

export interface PublicReceipt {
  receiptId: string;
  scope: typeof CONSENT_SCOPE;
  noticeVersion: string;
  issuedAt: string;
}

export function publicReceipt(r: ConsentReceiptRecord): PublicReceipt {
  return {
    receiptId: r.receiptId,
    scope: r.scope,
    noticeVersion: r.noticeVersion,
    issuedAt: r.issuedAt,
  };
}

/**
 * The validation derivation, pure: given the stored receipt row,
 * its parent record, and the CURRENT notice version, what does
 * this receipt prove right now?
 */
export function deriveReceiptValidation(
  receipt: ConsentReceiptRecord | null,
  record: ConsentRecord | null,
  currentNoticeVersion: string,
): ReceiptValidation {
  if (!receipt || !record) return { state: "unknown", canCreateProfiles: false };
  if (receipt.status !== "issued" || record.status !== "active") {
    return { state: "revoked", canCreateProfiles: false };
  }
  if (receipt.noticeVersion !== currentNoticeVersion || record.noticeVersion !== currentNoticeVersion) {
    return { state: "stale-version", canCreateProfiles: false, receipt: publicReceipt(receipt) };
  }
  return { state: "valid", canCreateProfiles: true, receipt: publicReceipt(receipt) };
}

/* ── The state machine ─────────────────────────────────────────── */

const DAY_MS = 24 * 60 * 60 * 1000;

export const PENDING_TTL_MS = PENDING_CONSENT_TTL_DAYS * DAY_MS;

/** Confirmation-token lifetime: the pending window itself — a
 *  confirmation link lives exactly as long as its pending record
 *  may (design §3.4's 30 days), never longer. */
export const CONFIRM_TOKEN_TTL_MS = PENDING_TTL_MS;

/** Email-plus resend cap per pending record (the Bureau seam's
 *  proven shape: resend rotates, capped — here 3 per record, and
 *  rotation never extends the 30-day clock, which runs from the
 *  record's creation, not from the last send). */
export const MAX_CONFIRM_RESENDS = 3;

/** A pending record is expired when the full TTL has elapsed. */
export function pendingExpired(record: ConsentRecord, nowMs: number): boolean {
  if (record.status !== "pending") return false;
  return nowMs - Date.parse(record.createdAt) >= PENDING_TTL_MS;
}

export interface NewConsentInput {
  consentId: string;
  parentRef: string;
  method: ConsentMethod;
  noticeVersion: string;
  noticeHash: string;
  nowIso: string;
}

/** A fresh email-plus record: pending, unconsented, no evidence
 *  yet. The confirmation token's hash is set by the caller (the
 *  secret never enters this module's records). */
export function newPendingConsent(input: NewConsentInput): ConsentRecord {
  return {
    consentId: input.consentId,
    parentRef: input.parentRef,
    method: input.method,
    methodEvidenceRef: null,
    noticeVersion: input.noticeVersion,
    noticeHash: input.noticeHash,
    scope: CONSENT_SCOPE,
    consentedAt: null,
    status: "pending",
    statusChangedAt: input.nowIso,
    revocationChannel: null,
    receiptsIssued: 0,
    createdAt: input.nowIso,
    confirmTokenHash: null,
    manageTokenHash: null,
  };
}

/** A fresh account-affirmation record: the affirmation IS the
 *  confirmation, so it is born active with its evidence ref (the
 *  authenticated session's user identity). */
export function newAffirmedConsent(input: NewConsentInput & { evidenceRef: string }): ConsentRecord {
  return {
    ...newPendingConsent(input),
    methodEvidenceRef: input.evidenceRef,
    consentedAt: input.nowIso,
    status: "active",
  };
}

/** pending → active (email-plus confirmation). Stamps the server
 *  affirmation time + the confirmation message's evidence ref, and
 *  burns the confirmation token. Returns null from any other state
 *  — a confirmed, revoked, or closed record can never re-confirm. */
export function confirmConsent(
  record: ConsentRecord,
  evidenceRef: string,
  nowIso: string,
): ConsentRecord | null {
  if (record.status !== "pending") return null;
  return {
    ...record,
    status: "active",
    consentedAt: nowIso,
    statusChangedAt: nowIso,
    methodEvidenceRef: evidenceRef,
    confirmTokenHash: null,
  };
}

/** active → revoked. The record is RETAINED as proof-of-consent
 *  evidence on the DP-9 schedule (see the notice's retention
 *  section); revocation changes its status, never its existence. */
export function revokeConsentRecord(
  record: ConsentRecord,
  channel: Extract<RevocationChannel, "account" | "email-link">,
  nowIso: string,
): ConsentRecord | null {
  if (record.status !== "active") return null;
  return { ...record, status: "revoked", statusChangedAt: nowIso, revocationChannel: channel };
}

/** active → closed-transition (graduation, design §2.4). The
 *  closure act is Stage 3's graduation flow; the transition itself
 *  lives here so the state machine is complete in one place. */
export function closeConsentForTransition(record: ConsentRecord, nowIso: string): ConsentRecord | null {
  if (record.status !== "active") return null;
  return { ...record, status: "closed-transition", statusChangedAt: nowIso, revocationChannel: "graduation" };
}

/** any live state → closed-account (design §3.4: deleting a parent
 *  account closes its consent records through the same schedule —
 *  an account deletion never strands an orphan consent). */
export function closeConsentForAccount(record: ConsentRecord, nowIso: string): ConsentRecord | null {
  if (record.status === "closed-account") return null;
  return { ...record, status: "closed-account", statusChangedAt: nowIso, confirmTokenHash: null };
}

/* ── The route whitelist (the exclusion list, at the door) ─────── */

/**
 * The ONLY fields the consent API route reads from a request body,
 * per action. Anything else a client sends — a child's name, a
 * band, a birth date, a profile ID — is dropped here, before any
 * logic runs: it is never stored, never echoed, never logged.
 * (The band is the sharp case: design §3.2 step 2's selection is
 * device-local and never transmitted, so `band` is deliberately
 * NOT a whitelisted field on any action.)
 */
export const CONSENT_ACTIONS = [
  "start-email",
  "confirm",
  "affirm",
  "my-consent",
  "manage-view",
  "issue-receipt",
  "validate-receipt",
  "revoke",
] as const;

export type ConsentAction = (typeof CONSENT_ACTIONS)[number];

const ACTION_FIELDS: Record<ConsentAction, readonly string[]> = {
  "start-email": ["email"],
  confirm: ["token"],
  affirm: [],
  "my-consent": [],
  "manage-view": ["manageToken"],
  "issue-receipt": ["manageToken"],
  "validate-receipt": ["receiptToken"],
  revoke: ["manageToken"],
};

export function pickConsentInput(
  action: string,
  body: Record<string, unknown>,
): { action: ConsentAction; fields: Record<string, string> } | null {
  if (!(CONSENT_ACTIONS as readonly string[]).includes(action)) return null;
  const a = action as ConsentAction;
  const fields: Record<string, string> = {};
  for (const key of ACTION_FIELDS[a]) {
    const v = body[key];
    if (typeof v === "string") fields[key] = v;
  }
  return { action: a, fields };
}

/* ── Device-local receipt storage (the local half) ─────────────── */

/**
 * The receipt's on-device storage. These helpers touch ONLY
 * localStorage — no network, ever — so Stage 3's profile code may
 * import them under the Kids no-network fence: profile code reads
 * the receipt locally (§4.6 of the design); the network validation
 * read is grown-up-surface code, never profile code.
 */
export function saveDeviceReceipt(receipt: DeviceReceipt): void {
  try {
    localStorage.setItem(RECEIPT_STORAGE_KEY, JSON.stringify(receipt));
  } catch {
    /* storage unavailable (private mode, quota) — the receipt
       simply isn't kept on this device; nothing else changes. */
  }
}

export function readDeviceReceipt(): DeviceReceipt | null {
  try {
    const raw = localStorage.getItem(RECEIPT_STORAGE_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<DeviceReceipt>;
    if (
      typeof v.token !== "string" ||
      typeof v.receiptId !== "string" ||
      typeof v.noticeVersion !== "string" ||
      typeof v.issuedAt !== "string" ||
      v.scope !== CONSENT_SCOPE
    ) {
      return null;
    }
    return v as DeviceReceipt;
  } catch {
    return null;
  }
}

export function clearDeviceReceipt(): void {
  try {
    localStorage.removeItem(RECEIPT_STORAGE_KEY);
  } catch {
    /* nothing to clear */
  }
}
