/**
 * Teen accounts (13–17) — THE PURE CORE.
 *
 * Spec of record: files/Teen Account Model - Spec (Design Phase,
 * Assembly Draft) - 2026-11-01.md (App's machinery limb, §§1–8;
 * shape approved Nov 1, 2026, then RECALIBRATED by Eric the same
 * day, 12:16 PST — the account is LIVE AT SIGNUP and the parent
 * is NOTIFIED with standing rights; see the spec's RECALIBRATION
 * CONFORM section). Built in the Academy mechanism's idiom
 * (lib/kids-consent.ts): this module is the discipline with no
 * I/O — the kind derivation, the notification record's state
 * machine, the conversion math, the delivery record, and the
 * route whitelist. Persistence lives in
 * lib/teen-account.server.ts; the words live in
 * lib/teen-account-notice.ts; the harness
 * (scripts/teen-account-harness.mjs) drives this module plus the
 * server module's dev face.
 *
 * THE SHAPE, in one paragraph (spec §§1–2 as recalibrated): an
 * account's KIND IS DERIVED, NEVER A FLAG — teen while today is
 * before the conversion date AND the account's notification
 * record stands live (told, or its telling recorded as failed —
 * a lost notice is a Desk-side defect to cure, never a reason to
 * hold a student's access back), read at the access layer from
 * two facts (birth month+year on the profile · the notification
 * record's state) and nothing else. There is NO pending state:
 * signup is the activation. The data set is the §2 minimum:
 * email · display name · birth month+year (two integers, never a
 * day) · the parent's email on the notification record · the
 * learning record the account's own use generates. Never a
 * phone, address, school, ID, or payment anything — no field
 * exists that could hold one.
 *
 * ANNEX #12 CONFORMS (Nov 1, 2026 — the authority pass; Eric's
 * recalibration stands in every line: activation at signup,
 * notice + standing rights, NO consent-before-activation
 * anywhere): notification is NOT authority — export and account
 * deletion require a parent-claim verification step beyond
 * inbox possession (action-scoped, single-use, short-lived
 * tokens, below; NO ID uploads, Eric's word, closed); the
 * parent's closing act SPLITS (suspension immediate, deletion
 * only after the authority step + a recovery window); the
 * actual-knowledge incident protocol runs as a record (trigger ·
 * suspend-collection · restrict · assess · delete/remediate ·
 * vendor confirmations — never the child's content); grants stay
 * one-way and non-social (a purchase confers no authority); the
 * teen holds their own privacy path; conversion gains a
 * holder self-confirm path ahead of the conservative date.
 */

import { TEEN_NOTIFICATION_SCOPE } from "./teen-account-notice";

export { TEEN_NOTIFICATION_SCOPE };

/* ── Month math (the design's only clock) ──────────────────────── */

/** A month as a single comparable integer. Birth data is month +
 *  year only — the design never holds a day, so every age read in
 *  the model is month-granular by construction. */
export function monthIndex(year: number, month: number): number {
  return year * 12 + (month - 1);
}

export function nowMonthIndex(now: Date): number {
  return monthIndex(now.getUTCFullYear(), now.getUTCMonth() + 1);
}

/** Sane-input bounds for the screen: a birth month/year must be a
 *  real month and a year within living range of today. */
export function validBirthMonthYear(
  birthMonth: unknown,
  birthYear: unknown,
  now: Date,
): birthMonth is number {
  if (
    typeof birthMonth !== "number" ||
    typeof birthYear !== "number" ||
    !Number.isInteger(birthMonth) ||
    !Number.isInteger(birthYear)
  ) {
    return false;
  }
  if (birthMonth < 1 || birthMonth > 12) return false;
  const nowY = now.getUTCFullYear();
  if (birthYear < nowY - 120 || birthYear > nowY) return false;
  return monthIndex(birthYear, birthMonth) <= nowMonthIndex(now);
}

/* ── The neutral screen's routing (spec §3.0) ──────────────────── */

export type ScreenBand = "under13" | "teen" | "adult";

/**
 * Where the screen's answer sends the entrant. Month-granular:
 * 18+ when the current month reaches the birth month of the
 * 18th year; 13–17 from the birth month of the 13th year. The
 * screen itself signals none of this (its copy is notice-module
 * data, read by QA's §10(i)); this function is the routing, not
 * the wording. On the adult route the caller DISCARDS the datum
 * (spec §3.0) — it is retained only where a mechanism needs it:
 * the teen route, for conversion.
 */
export function screenBand(
  birthMonth: number,
  birthYear: number,
  now: Date,
): ScreenBand {
  const ageMonths = nowMonthIndex(now) - monthIndex(birthYear, birthMonth);
  if (ageMonths >= 18 * 12) return "adult";
  if (ageMonths >= 13 * 12) return "teen";
  return "under13";
}

/* ── Conversion (spec §6): automatic, by construction ──────────── */

/**
 * The conversion date as a month index: the FIRST of the month
 * AFTER (birth month, birth year + 18). Never a day early (the
 * latest possible 18th birthday in the birth month — its last
 * day — still precedes it) and at most one month late.
 */
export function conversionMonthIndex(birthMonth: number, birthYear: number): number {
  return monthIndex(birthYear + 18, birthMonth) + 1;
}

export function hasConverted(
  birthMonth: number,
  birthYear: number,
  now: Date,
): boolean {
  return nowMonthIndex(now) >= conversionMonthIndex(birthMonth, birthYear);
}

/** The 30-days-ahead notice window (spec §6): the conversion
 *  month begins within the next 30 days and has not yet begun. */
export function conversionNoticeDue(
  birthMonth: number,
  birthYear: number,
  now: Date,
): boolean {
  const conv = conversionMonthIndex(birthMonth, birthYear);
  const convStart = Date.UTC(
    Math.floor(conv / 12),
    conv % 12,
    1,
  );
  const ms = convStart - now.getTime();
  return ms > 0 && ms <= 30 * 24 * 60 * 60 * 1000;
}

/* ── The notification record (spec §3 as recalibrated) ─────────── */

export type TeenNotificationStatus = "notified" | "notice-failed" | "revoked" | "closed";

export type TeenDeliveryState = "delivered" | "failed";

export type TeenRevocationChannel =
  | "email-link"
  | "conversion"
  | "account-deletion"
  | "misrepresentation"
  | "self-confirmed-conversion";

/**
 * The teen notification record: a record about an ACCOUNT and
 * the telling of its parent — the account's id, the parent's
 * email + the teen's email as given at signup, the notice told,
 * WHEN it was told, and WHETHER the telling landed. The age
 * record itself (birth month+year) lives on the profile (§2),
 * never here: this record proves NOTIFICATION, not age. The
 * manage token secret exists only as a SHA-256 hash; the plain
 * value exists once, in the notification message that delivers
 * it. Delivery failure is data, not silence: status
 * "notice-failed" + deliveryState "failed" + the error's CLASS
 * (never its payload) — the census-readable entry QA's §10
 * Amendment Note 4 requires.
 */
export interface TeenNotificationRecord {
  /** UUID, server-generated. */
  notificationId: string;
  /** The teen account's user id. */
  accountId: string;
  /** The parent's email — the notification's address, as given at signup. */
  parentEmail: string;
  /** The teen account's email, as given at signup. */
  teenEmail: string;
  /** The notice version told. */
  noticeVersion: string;
  /** sha256 of the notice's canonical text at telling. */
  noticeHash: string;
  /** The §3 scope enum. */
  scope: typeof TEEN_NOTIFICATION_SCOPE;
  /** Server timestamp of the notification attempt (signup). */
  notifiedAt: string;
  /** Whether the notification reached its channel. */
  deliveryState: TeenDeliveryState;
  /** The delivery failure's class only (e.g. "no-sender");
   *  null when delivered. Never an error payload. */
  deliveryError: string | null;
  /** Lifecycle. */
  status: TeenNotificationStatus;
  /** When status last changed (server clock). */
  statusChangedAt: string;
  /** Where a closure came from, when one happened. */
  revocationChannel: TeenRevocationChannel | null;
  /** ANNEX #12 limb (2) — the revocation SPLIT: when a parent's
   *  closing act has suspended the account but the deletion is
   *  still inside its recovery window, the instant the deletion
   *  falls due. Null when no closing is in flight (the record is
   *  live, or the closure was an immediate one — the Desk's
   *  misrepresentation/incident path, which does not split). */
  closingDueAt: string | null;
  /** The live status the record held when the split closing
   *  began — what a cancellation inside the window restores. */
  preClosingStatus: "notified" | "notice-failed" | null;
  /* — mechanism (not notification data) — */
  /** Record creation (server clock) — the signup moment. */
  createdAt: string;
  /** sha256 of the parent's manage credential, issued at signup
   *  and riding the notification; dies at closure. */
  manageTokenHash: string | null;
}

/** The exact key census the harness asserts — the notification
 *  fields plus the mechanism keys, and NOTHING else. */
export const TEEN_NOTIFICATION_RECORD_KEYS: readonly string[] = [
  "notificationId",
  "accountId",
  "parentEmail",
  "teenEmail",
  "noticeVersion",
  "noticeHash",
  "scope",
  "notifiedAt",
  "deliveryState",
  "deliveryError",
  "status",
  "statusChangedAt",
  "revocationChannel",
  "closingDueAt",
  "preClosingStatus",
  "createdAt",
  "manageTokenHash",
];

/* ── Kind derivation (spec §1: derived, never a flag) ──────────── */

export type AccountKind = "standard" | "teen" | "suspended";

/**
 * THE DERIVATION, pure. Inputs are the only facts the model
 * keeps: the profile's birth month+year (null on standard-route
 * and pre-model accounts) and the notification record's status
 * (null when no record exists). Reads:
 *   · no birth data, or no notification record where none is
 *     needed → standard (the pre-model estate, untouched);
 *   · record live (notified · notice-failed) → teen until the
 *     conversion month, then standard (conversion is this read
 *     flipping, §6 — no job, no admin act, no flag). A FAILED
 *     notice changes nothing here: the account is live at
 *     signup by the recalibration's plain terms, and the
 *     failure is the Desk's auditable defect, not the teen's
 *     closed door;
 *   · record revoked → suspended (never standard, never
 *     purchasable — revocation suspends, it never converts, §1);
 *   · record closed on the CONVERSION channel → standard (the
 *     record closed BECAUSE the account converted — §6; the
 *     closure is the proof trail, not a suspension);
 *   · record closed on any other channel → suspended (the
 *     account is closing or gone).
 */
export function deriveAccountKind(input: {
  birthMonth: number | null;
  birthYear: number | null;
  notificationStatus: TeenNotificationStatus | null;
  revocationChannel?: TeenRevocationChannel | null;
  now: Date;
}): AccountKind {
  const { birthMonth, birthYear, notificationStatus, revocationChannel, now } = input;
  if (birthMonth === null || birthYear === null || notificationStatus === null) {
    return "standard";
  }
  if (notificationStatus === "revoked") return "suspended";
  if (notificationStatus === "closed") {
    return revocationChannel === "conversion" ||
      revocationChannel === "self-confirmed-conversion"
      ? "standard"
      : "suspended";
  }
  return hasConverted(birthMonth, birthYear, now) ? "standard" : "teen";
}

/* ── The state machine ─────────────────────────────────────────── */

export interface NewTeenNotificationInput {
  notificationId: string;
  accountId: string;
  parentEmail: string;
  teenEmail: string;
  noticeVersion: string;
  noticeHash: string;
  notifiedAt: string;
  deliveryState: TeenDeliveryState;
  deliveryError: string | null;
}

/** A fresh record at signup: the telling attempted, its outcome
 *  stamped. The manage token hash is set by the caller (the
 *  secret never enters this module's records). */
export function newTeenNotification(
  input: NewTeenNotificationInput,
): TeenNotificationRecord {
  return {
    notificationId: input.notificationId,
    accountId: input.accountId,
    parentEmail: input.parentEmail,
    teenEmail: input.teenEmail,
    noticeVersion: input.noticeVersion,
    noticeHash: input.noticeHash,
    scope: TEEN_NOTIFICATION_SCOPE,
    notifiedAt: input.notifiedAt,
    deliveryState: input.deliveryState,
    deliveryError: input.deliveryError,
    status: input.deliveryState === "delivered" ? "notified" : "notice-failed",
    statusChangedAt: input.notifiedAt,
    revocationChannel: null,
    closingDueAt: null,
    preClosingStatus: null,
    createdAt: input.notifiedAt,
    manageTokenHash: null,
  };
}

/** live → revoked (the parent's one closing act, §4 · or the
 *  Desk's act on the misuse ground, §3A restated). The account
 *  suspends immediately and enters closure; the record is
 *  RETAINED as proof-of-notification on the §4 schedule. Session
 *  death is the access layer's read of this state (§1) — no
 *  session store is touched here. */
export function revokeTeenNotification(
  record: TeenNotificationRecord,
  channel: Extract<TeenRevocationChannel, "email-link" | "misrepresentation">,
  nowIso: string,
): TeenNotificationRecord | null {
  if (record.status !== "notified" && record.status !== "notice-failed") return null;
  return {
    ...record,
    status: "revoked",
    statusChangedAt: nowIso,
    revocationChannel: channel,
  };
}

/** any live state → closed. Channels: conversion (the record
 *  closes at 18 and is retained on its schedule — QA §10(iv)
 *  censuses it post-conversion) · account-deletion (a deletion
 *  never strands an orphan notification) ·
 *  self-confirmed-conversion (ANNEX #12 limb (7): the holder
 *  attested adulthood through the token discipline ahead of the
 *  conservative date; the record closes on that attestation and
 *  the kind derives standard from the closure, exactly as on
 *  the automatic channel). Burns the manage token. */
export function closeTeenNotification(
  record: TeenNotificationRecord,
  channel: Extract<
    TeenRevocationChannel,
    "conversion" | "account-deletion" | "self-confirmed-conversion"
  >,
  nowIso: string,
): TeenNotificationRecord | null {
  if (record.status === "closed" || record.status === "revoked") return null;
  return {
    ...record,
    status: "closed",
    statusChangedAt: nowIso,
    revocationChannel: channel,
    manageTokenHash: null,
  };
}

/* ── The revocation split (ANNEX #12 limb (2)) ─────────────────── */

/**
 * The parent's closing act, FIRST HALF: suspension is immediate
 * (the record flips to revoked; the access layer derives
 * suspended at its next read), but the account's DELETION does
 * not happen in this act — it falls due at `dueIso` (the
 * recovery window named by TEEN_CLOSING_RECOVERY_DAYS in the
 * notice module; copy and code carry the same number). The
 * manage token SURVIVES this half: the window's cancel act
 * authenticates with it. The Desk's misrepresentation path does
 * NOT split (revokeTeenNotification + the incident run govern
 * it) — the split is the shape of a parent's verified claim,
 * not of a compliance remediation.
 */
export function beginTeenClosing(
  record: TeenNotificationRecord,
  dueIso: string,
  nowIso: string,
): TeenNotificationRecord | null {
  if (record.status !== "notified" && record.status !== "notice-failed") return null;
  return {
    ...record,
    status: "revoked",
    statusChangedAt: nowIso,
    revocationChannel: "email-link",
    closingDueAt: dueIso,
    preClosingStatus: record.status,
  };
}

/** The window's second door: a cancellation restores the record
 *  to the exact live state it held when the closing began. Only
 *  a split closing in flight can be cancelled — an immediate
 *  revocation (misrepresentation · incident) has no window and
 *  no cancel. */
export function cancelTeenClosing(
  record: TeenNotificationRecord,
  nowIso: string,
): TeenNotificationRecord | null {
  if (
    record.status !== "revoked" ||
    record.revocationChannel !== "email-link" ||
    record.closingDueAt === null ||
    record.preClosingStatus === null
  ) {
    return null;
  }
  return {
    ...record,
    status: record.preClosingStatus,
    statusChangedAt: nowIso,
    revocationChannel: null,
    closingDueAt: null,
    preClosingStatus: null,
  };
}

/** A record whose deletion is due (or overdue) under the split:
 *  revoked on the parent's channel with a closing instant at or
 *  before now. The sweep executes these — and only these —
 *  through the estate's deletion path. */
export function teenClosingIsDue(
  record: TeenNotificationRecord,
  nowMs: number,
): boolean {
  return (
    record.status === "revoked" &&
    record.revocationChannel === "email-link" &&
    record.closingDueAt !== null &&
    Date.parse(record.closingDueAt) <= nowMs
  );
}

/* ── The purchase-block log (spec §5: attempts logged) ─────────── */

/**
 * One blocked purchase attempt, kept minimal on purpose: the
 * account, the surface, the moment. No cart contents, no product
 * beyond the surface that refused — the log proves the fence was
 * met, nothing more (QA §10(ii): block attempts logged and
 * auditable).
 */
export interface TeenPurchaseBlock {
  blockId: string;
  accountId: string;
  surface: string;
  attemptedAt: string;
}

export const TEEN_PURCHASE_BLOCK_KEYS: readonly string[] = [
  "blockId",
  "accountId",
  "surface",
  "attemptedAt",
];

/* ── Action tokens (ANNEX #12 limb (1): notification ≠ authority) ── */

/**
 * The parent-claim verification step, as a record. Possession of
 * the manage link proves the parent was TOLD; it does not by
 * itself authorize the two acts that reach the record's
 * substance — export, and the closing of the account. Those
 * begin with a FRESH token: minted for ONE named action
 * (scope), on ONE account, living minutes (TEEN_ACTION_TOKEN_
 * TTL_MS), redeemable exactly once. The secret exists only as a
 * SHA-256 hash here; the plain value exists once, in the message
 * that delivers it to the email of record. NO ID upload exists
 * anywhere in this step (Eric's word, closed) — the step is the
 * token discipline itself: a stale or forwarded manage link,
 * however old, can neither export nor close.
 *
 * Scopes: "export" and "close-account" are the parent's (issued
 * against the manage credential, delivered to the parent's
 * email); "self-confirm" is the account holder's (ANNEX #12
 * limb (7) — issued against the teen's own session, delivered
 * to the account's email, redeemed with the holder's attestation
 * of adulthood). One machinery, one discipline, two claimants.
 */
export type TeenActionScope = "export" | "close-account" | "self-confirm";

/** Fifteen minutes: long enough to cross an inbox, short enough
 *  that a forwarded or stale token is dead on arrival. */
export const TEEN_ACTION_TOKEN_TTL_MS = 15 * 60 * 1000;

export interface TeenActionToken {
  tokenId: string;
  /** The notification record the claim rides on. */
  notificationId: string;
  accountId: string;
  scope: TeenActionScope;
  /** sha256 of the plain token — the plain value is never stored. */
  tokenHash: string;
  issuedAt: string;
  expiresAt: string;
  /** Set at redemption; a used token can never redeem again. */
  usedAt: string | null;
}

export const TEEN_ACTION_TOKEN_KEYS: readonly string[] = [
  "tokenId",
  "notificationId",
  "accountId",
  "scope",
  "tokenHash",
  "issuedAt",
  "expiresAt",
  "usedAt",
];

export interface NewTeenActionTokenInput {
  tokenId: string;
  notificationId: string;
  accountId: string;
  scope: TeenActionScope;
  tokenHash: string;
  issuedAtMs: number;
}

export function newTeenActionToken(input: NewTeenActionTokenInput): TeenActionToken {
  return {
    tokenId: input.tokenId,
    notificationId: input.notificationId,
    accountId: input.accountId,
    scope: input.scope,
    tokenHash: input.tokenHash,
    issuedAt: new Date(input.issuedAtMs).toISOString(),
    expiresAt: new Date(input.issuedAtMs + TEEN_ACTION_TOKEN_TTL_MS).toISOString(),
    usedAt: null,
  };
}

/** May this token redeem for this act, on this account, now?
 *  The four checks are the limb: scope matches the act · the
 *  account matches the claim · never used · not expired. */
export function teenActionTokenRedeemable(
  token: TeenActionToken,
  scope: TeenActionScope,
  accountId: string,
  nowMs: number,
): boolean {
  return (
    token.scope === scope &&
    token.accountId === accountId &&
    token.usedAt === null &&
    nowMs < Date.parse(token.expiresAt)
  );
}

/* ── The actual-knowledge incident (ANNEX #12 limb (4)) ────────── */

/**
 * PLI's protocol, as a record. The Desk KNOWS — from a source it
 * can name — that a holder is under 13 or that an account rests
 * on age misrepresentation, and the incident runs in order:
 * suspend collection → restrict → assess → delete/remediate
 * (vendor deletion riding the same act) → the record. The
 * record is the Desk's compliance evidence: it holds the
 * minimum (account id · the knowledge source · dates · the
 * actions taken · vendor confirmations) and NEVER the child's
 * content — there is no free-text field on it, by construction:
 * the trigger is an enum, the assessment is counts, the vendor
 * states are enums. Intent never changes the data response
 * (mistake and deliberate abuse delete alike); it changes only
 * re-entry, which the closure names.
 */
export type TeenIncidentTrigger =
  | "parent-report"
  | "holder-statement"
  | "support-contents"
  | "credible-signal";

export type TeenIncidentBasis = "under-13" | "misrepresentation";

/** The subprocessor set of record for a teen account's data:
 *  the tutor provider's logs · the email provider's stores ·
 *  the analytics stores. */
export type TeenVendorName = "tutor-provider" | "email-provider" | "analytics";

export type TeenVendorConfirmation =
  | "not-requested"
  | "requested"
  | "confirmed"
  | "not-applicable";

export interface TeenVendorDeletion {
  vendor: TeenVendorName;
  requestedAt: string | null;
  confirmation: TeenVendorConfirmation;
  confirmedAt: string | null;
}

/** The assessment step's whole content: WHAT data exists, as
 *  counts — never the data. */
export interface TeenIncidentAssessment {
  notificationRecordHeld: boolean;
  purchaseBlocks: number;
  tutorProgressRows: number;
  practiceAttempts: number;
}

export interface TeenIncidentRecord {
  incidentId: string;
  accountId: string;
  trigger: TeenIncidentTrigger;
  basis: TeenIncidentBasis;
  status: "open" | "closed";
  openedAt: string;
  /** Step 1 — collection suspended (the open act itself). */
  collectionSuspendedAt: string | null;
  /** Step 2 — exports, grants, parent actions, changes frozen. */
  restrictedAt: string | null;
  /** Step 3 — the counts above, written. */
  assessedAt: string | null;
  assessment: TeenIncidentAssessment | null;
  /** Step 4 — the account and its data deleted through the
   *  estate's one path; vendor deletion riding the same act. */
  deletedAt: string | null;
  vendorDeletions: TeenVendorDeletion[];
  closedAt: string | null;
  /** The lawful path the closure notice states: an under-13
   *  holder goes to the Academy (device-only, no account); a
   *  teen whose declaration was false opens a new account on a
   *  truthful one. The deleted account never resurrects. */
  reentryPath: "academy-device-only" | "fresh-truthful-signup" | null;
}

export const TEEN_INCIDENT_RECORD_KEYS: readonly string[] = [
  "incidentId",
  "accountId",
  "trigger",
  "basis",
  "status",
  "openedAt",
  "collectionSuspendedAt",
  "restrictedAt",
  "assessedAt",
  "assessment",
  "deletedAt",
  "vendorDeletions",
  "closedAt",
  "reentryPath",
];

export function newTeenIncident(input: {
  incidentId: string;
  accountId: string;
  trigger: TeenIncidentTrigger;
  basis: TeenIncidentBasis;
  nowIso: string;
}): TeenIncidentRecord {
  return {
    incidentId: input.incidentId,
    accountId: input.accountId,
    trigger: input.trigger,
    basis: input.basis,
    status: "open",
    openedAt: input.nowIso,
    collectionSuspendedAt: input.nowIso,
    restrictedAt: input.nowIso,
    assessedAt: null,
    assessment: null,
    deletedAt: null,
    vendorDeletions: [
      { vendor: "tutor-provider", requestedAt: null, confirmation: "not-requested", confirmedAt: null },
      { vendor: "email-provider", requestedAt: null, confirmation: "not-requested", confirmedAt: null },
      { vendor: "analytics", requestedAt: null, confirmation: "not-requested", confirmedAt: null },
    ],
    closedAt: null,
    reentryPath: null,
  };
}

/* ── Suspicion, short of knowledge (ANNEX #12 limb (4), first half) ── */

/**
 * A review flag is what suspicion earns: the account is flagged
 * and NEW SENSITIVE ACTIONS restrict (no export token issues, no
 * closing, no self-export) — and nothing else happens. The
 * account stays live, nothing deletes, no incident opens. Only
 * actual knowledge opens an incident; only a Desk review clears
 * a flag.
 */
export interface TeenReviewFlag {
  flagId: string;
  accountId: string;
  trigger: TeenIncidentTrigger;
  flaggedAt: string;
  state: "open" | "cleared";
  clearedAt: string | null;
}

export const TEEN_REVIEW_FLAG_KEYS: readonly string[] = [
  "flagId",
  "accountId",
  "trigger",
  "flaggedAt",
  "state",
  "clearedAt",
];

/* ── The teen's own deletion request (ANNEX #12 limb (6)) ──────── */

/**
 * The teen's request-deletion act, recorded: the request is a
 * fact on the model's store (census-readable), the parent is
 * told (their standing rights run alongside the teen's), and the
 * deletion itself runs the estate's ONE path — this record
 * never becomes a second deleter.
 */
export interface TeenDeletionRequest {
  requestId: string;
  accountId: string;
  requestedAt: string;
  state: "open" | "completed";
}

export const TEEN_DELETION_REQUEST_KEYS: readonly string[] = [
  "requestId",
  "accountId",
  "requestedAt",
  "state",
];

/* ── The route whitelist (the exclusion discipline, at the door) ─ */

/**
 * The ONLY fields the teen-account API route reads from a request
 * body, per action. Anything else a client sends — a birth DAY, a
 * phone, a school, a document — is dropped here, before any logic
 * runs: never stored, never echoed, never logged. (The day is the
 * sharp case: §2 holds month+year only, so `birthDay` is
 * deliberately NOT a whitelisted field on any action.)
 */
export const TEEN_ACTIONS = [
  "start-notification",
  "manage-view",
  "manage-export",
  "revoke",
  "purchase-blocked",
  "request-action-token",
  "cancel-close",
  "self-view",
  "self-export",
  "self-correct",
  "self-request-deletion",
  "self-confirm-request",
  "self-confirm",
] as const;

export type TeenAction = (typeof TEEN_ACTIONS)[number];

const ACTION_FIELDS: Record<TeenAction, readonly string[]> = {
  // birthMonth/birthYear ride start-notification because the
  // route RE-DERIVES the band server-side (§3.0's server twin) —
  // they are the teen's own declaration, validated + band-checked
  // there, and discarded unless the derivation is teen.
  "start-notification": ["parentEmail", "birthMonth", "birthYear"],
  "manage-view": ["manageToken"],
  // ANNEX #12 limb (1): the export carries the FRESH action
  // token beside the manage credential — possession of the
  // notice link alone no longer exports anything.
  "manage-export": ["manageToken", "actionToken"],
  // The closing act likewise: manage credential + a fresh
  // close-account token, redeemed in the same call.
  revoke: ["manageToken", "actionToken"],
  // The buy surface's suppression report: the client names the
  // surface it refused on; the server re-derives the kind and
  // logs only a genuine teen fence event (§5's auditable log).
  "purchase-blocked": ["surface"],
  // The verification step's front door: the manage credential
  // asks for a fresh token for ONE named scope; the token itself
  // travels by email to the address of record, never by this
  // response.
  "request-action-token": ["manageToken", "scope"],
  // The recovery window's cancel: the manage credential alone —
  // cancelling a close is a protective act, not a sensitive one.
  "cancel-close": ["manageToken"],
  // The teen's own privacy path (limb (6)) — the session is the
  // credential; no body fields are read at all.
  "self-view": [],
  "self-export": [],
  // The one correctable field in the §2 data set the teen owns
  // outright: the display name they chose. (The age declaration
  // is NOT a correction field — a false declaration is the
  // misrepresentation path, never an edit.)
  "self-correct": ["displayName"],
  "self-request-deletion": [],
  // The self-confirm path (limb (7)): the request reads nothing
  // (the session names the account; the token travels to the
  // account's own email); the confirm carries the token + the
  // holder's attestation, as the exact statement string.
  "self-confirm-request": [],
  "self-confirm": ["actionToken", "attestation"],
};

/** The self-confirm attestation, as the exact string the client
 *  sends when the holder checks the statement "I am 18 or
 *  older." Anything else is not an attestation. */
export const TEEN_SELF_CONFIRM_ATTESTATION = "i-am-18-or-older";

export function pickTeenInput(
  action: string,
  body: Record<string, unknown>,
): { action: TeenAction; fields: Record<string, string> } | null {
  if (!(TEEN_ACTIONS as readonly string[]).includes(action)) return null;
  const a = action as TeenAction;
  const fields: Record<string, string> = {};
  for (const key of ACTION_FIELDS[a]) {
    const v = body[key];
    if (typeof v === "string") fields[key] = v;
  }
  return { action: a, fields };
}
