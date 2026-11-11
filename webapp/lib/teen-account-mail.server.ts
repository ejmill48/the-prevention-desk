import { promises as fs } from "fs";
import path from "path";
import { supabaseConfigured } from "./auth.supabase";
import { TEEN_CLOSING_RECOVERY_DAYS, TEEN_MAIL_SUBJECTS } from "./teen-account-notice";

/**
 * SERVER-ONLY — the teen-account mail seam.
 *
 * The same two honest modes as the Academy consent mail seam
 * (lib/kids-consent-mail.server.ts), for the same estate fact: no
 * outbound sender exists until the launch sitting wires the
 * provider of record (Resend, free tier; seat decision Nov 1,
 * 2026). DEV: messages append whole to the dev mail capture
 * (`.devdb-teen-account-mail.json` beside the devdb), reported
 * DELIVERED-TO-CAPTURE — the rig and the harness read the manage
 * link out of the capture, proving the flows end-to-end with no
 * byte leaving the machine. PRODUCTION-SHAPED: the seam reports
 * NOT SENT and the caller records the outcome on the
 * notification record itself (delivery_state = failed, error
 * class "no-sender") — a notice that did not go out is an
 * auditable record, never a silent loss (QA §10 Amendment
 * Note 4). Wiring Resend at the sitting is a one-function change
 * inside this file.
 *
 * Bodies are built from fixed templates + the notice text. They
 * carry the parent's own email, the teen account's email, and a
 * link bearing a single-purpose token — the flow's own data. No
 * template has a field that could carry anything beyond the §2
 * data set, because the model's data set is all the flow holds.
 */

export type TeenMailKind =
  | "parent-notification"
  | "teen-open"
  | "conversion-ahead-parent"
  | "conversion-ahead-teen"
  | "conversion-day-parent"
  | "conversion-day-teen"
  | "revoked-parent"
  | "revoked-teen"
  | "order-blocked-parent"
  | "action-token-parent"
  | "close-scheduled-parent"
  | "close-scheduled-teen"
  | "close-cancelled-parent"
  | "close-cancelled-teen"
  | "export-notice-teen"
  | "incident-open-parent"
  | "incident-closed-parent"
  | "incident-closed-teen"
  | "deletion-requested-parent"
  | "self-confirm-teen";

export interface TeenMailMessage {
  messageId: string;
  to: string;
  kind: TeenMailKind;
  subject: string;
  body: string;
  /** Present on the notification message only — the manage link
   *  the harness and rig extract (the parent's own credential). */
  manageUrl?: string;
  /** Present on the verification + self-confirm messages — the
   *  single-use action link the harness and rig extract. */
  actionUrl?: string;
  sentAt: string;
}

export type TeenMailResult =
  | { delivered: true; channel: "dev-capture"; messageId: string }
  | { delivered: false; channel: "no-sender"; messageId: string };

function capturePath(): string {
  return path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), ".devdb-teen-account-mail.json");
}

function base(input: {
  messageId: string;
  to: string;
  kind: TeenMailKind;
  nowIso: string;
}): Omit<TeenMailMessage, "subject" | "body"> {
  return {
    messageId: input.messageId,
    to: input.to,
    kind: input.kind,
    sentAt: input.nowIso,
  };
}

/** The signup-time parent notification: the account is OPEN, the
 *  full notice, and the manage link (the parent's standing key —
 *  Q3: email-token links only, no parent account exists). The
 *  link is live from this message: review · export · close, from
 *  day one. */
export function buildParentNotificationMail(input: {
  messageId: string;
  to: string;
  teenEmail: string;
  manageUrl: string;
  noticeVersion: string;
  noticeSummary: string;
  nowIso: string;
}): TeenMailMessage {
  const body = [
    "Hello — this is The Prevention Desk.",
    "",
    `A teen account for ${input.teenEmail} is open — it opened at signup, because this is an educational resource and access is not held back. You were named at signup as the parent or guardian, and this message tells you the account is open and what you can do about it. The full notice is below.`,
    "",
    `This link is yours from now on — it is how you review the account's record at any time, without an account of your own: ${input.manageUrl}`,
    "",
    "Downloading the record or closing the account takes one more step from that page: we email you a fresh, single-use verification link for that one action, so this message by itself never acts on the account. If you did not expect this account, that same page is where a closing begins — the account suspends at once when you start one. Nothing about the account needed your approval, and nothing waits on you.",
    "",
    `— The notice (version ${input.noticeVersion}) —`,
    "",
    input.noticeSummary,
  ].join("\n");
  return {
    ...base({ ...input, kind: "parent-notification" }),
    subject: TEEN_MAIL_SUBJECTS.parentNotification,
    body,
    manageUrl: input.manageUrl,
  };
}

export function buildTeenOpenMail(input: {
  messageId: string;
  to: string;
  parentEmail: string;
  nowIso: string;
}): TeenMailMessage {
  const body = [
    "Your Prevention Desk account is open — sign in and start studying.",
    "",
    `We've told ${input.parentEmail} — the parent or guardian you named — that the account is open. That message carries a link they can use at any time to review the account's record; downloading it or closing the account starts with a short verification step from that page, and you are told when either happens. From your own profile you can view your record, export it, correct your display name, and request deletion at any time.`,
    "",
    "The free layer is yours; if an adult later attaches a course or a grant to this account, it opens here on its own.",
  ].join("\n");
  return {
    ...base({ ...input, kind: "teen-open" }),
    subject: TEEN_MAIL_SUBJECTS.teenOpen,
    body,
  };
}

export function buildConversionAheadParentMail(input: {
  messageId: string;
  to: string;
  teenEmail: string;
  nowIso: string;
}): TeenMailMessage {
  const body = [
    `The teen account for ${input.teenEmail} becomes a standard account soon — on the first day of next month, by the account's own rule.`,
    "",
    "Nothing is needed from you. When it happens, their learning record carries over, purchases open to them, and your rights under this notification come to an end.",
  ].join("\n");
  return {
    ...base({ ...input, kind: "conversion-ahead-parent" }),
    subject: TEEN_MAIL_SUBJECTS.conversionAheadParent,
    body,
  };
}

export function buildConversionAheadTeenMail(input: {
  messageId: string;
  to: string;
  nowIso: string;
}): TeenMailMessage {
  const body = [
    "Your account becomes a standard account soon — on the first day of next month, automatically.",
    "",
    "Your learning record and anything attached to your account carry over. From that day, purchases open to you like any standard account.",
  ].join("\n");
  return {
    ...base({ ...input, kind: "conversion-ahead-teen" }),
    subject: TEEN_MAIL_SUBJECTS.conversionAheadTeen,
    body,
  };
}

export function buildConversionDayParentMail(input: {
  messageId: string;
  to: string;
  teenEmail: string;
  nowIso: string;
}): TeenMailMessage {
  const body = [
    `The teen account for ${input.teenEmail} is now a standard account.`,
    "",
    "Your rights under the notification have ended, as the notice described. The notification record itself is kept for three years as proof you were told, then deleted.",
  ].join("\n");
  return {
    ...base({ ...input, kind: "conversion-day-parent" }),
    subject: TEEN_MAIL_SUBJECTS.conversionDayParent,
    body,
  };
}

export function buildConversionDayTeenMail(input: {
  messageId: string;
  to: string;
  nowIso: string;
}): TeenMailMessage {
  const body = [
    "Your account is now a standard account — it converted on its own, on the date the model set when you joined.",
    "",
    "Everything you had carries over. Purchases are open to you now.",
  ].join("\n");
  return {
    ...base({ ...input, kind: "conversion-day-teen" }),
    subject: TEEN_MAIL_SUBJECTS.conversionDayTeen,
    body,
  };
}

/** The purchase fence's parent notice (spec §5; QA §10(ii)): an
 *  order arrived under the teen account's email; nothing was
 *  granted; the order is held for refund/review. If the parent
 *  placed it themselves meaning to attach it, the reply path is
 *  the Desk's — the fence does not self-serve around itself. */
export function buildOrderBlockedParentMail(input: {
  messageId: string;
  to: string;
  teenEmail: string;
  productSlug: string;
  nowIso: string;
}): TeenMailMessage {
  const body = [
    `An order for ${input.productSlug} was placed using ${input.teenEmail} — the teen account you were told about when it opened.`,
    "",
    "Teen accounts can't buy, so nothing was granted and nothing opened. The order is held with us for refund and review under the account's name.",
    "",
    "If you placed this order yourself, intending to attach it to the account, reply to this email and we'll sort it with you — an adult's purchase can be attached to the account by the Desk. If you didn't place it, no action is needed; the account itself is unchanged.",
  ].join("\n");
  return {
    ...base({ ...input, kind: "order-blocked-parent" }),
    subject: TEEN_MAIL_SUBJECTS.orderBlockedParent,
    body,
  };
}

/** The revocation notices (Recalibration Addendum §7): the
 *  closing of a teen account is told to BOTH addresses — the
 *  parent's email of record and the account's own email. */
export function buildRevokedParentMail(input: {
  messageId: string;
  to: string;
  teenEmail: string;
  nowIso: string;
}): TeenMailMessage {
  const body = [
    `The teen account ${input.teenEmail} is closed.`,
    "",
    "Its learning record and anything granted to it were deleted with it. The notification record itself is kept for three years as proof you were told the account was open, then deleted. A new account can be opened with a fresh signup.",
  ].join("\n");
  return {
    ...base({ ...input, kind: "revoked-parent" }),
    subject: TEEN_MAIL_SUBJECTS.revokedParent,
    body,
  };
}

export function buildRevokedTeenMail(input: {
  messageId: string;
  to: string;
  nowIso: string;
}): TeenMailMessage {
  const body = [
    "Your Prevention Desk account is closed, and its learning record and anything granted to it were deleted with it.",
    "",
    "If this was your parent or guardian's act, their manage link closed it, as the notice described. If you believe this is a mistake, write us at HereToHelp@thepreventiondesk.com. A new account can be opened with a fresh signup.",
  ].join("\n");
  return {
    ...base({ ...input, kind: "revoked-teen" }),
    subject: TEEN_MAIL_SUBJECTS.revokedTeen,
    body,
  };
}

/** ANNEX #12 limb (1) — the verification step's delivery: a
 *  fresh, single-use link for ONE named action, to the parent's
 *  email of record. The link returns to the manage page carrying
 *  both credentials (the manage key + this token); the token is
 *  redeemed by the act itself, once, inside its minutes. The
 *  body names the action in plain words — a token for a download
 *  says download, a token for a closing says closing. */
export function buildActionTokenParentMail(input: {
  messageId: string;
  to: string;
  teenEmail: string;
  scope: "export" | "close-account";
  actionUrl: string;
  nowIso: string;
}): TeenMailMessage {
  const act =
    input.scope === "export" ? "download the account's record" : "close the account";
  const body = [
    `You asked to ${act} for the teen account ${input.teenEmail}.`,
    "",
    `This is the verification step: this link works once, for this one action, and only for a few minutes: ${input.actionUrl}`,
    "",
    "If you didn't ask for this, ignore this message — nothing has happened to the account, and the link dies unused.",
  ].join("\n");
  return {
    ...base({ ...input, kind: "action-token-parent" }),
    subject: TEEN_MAIL_SUBJECTS.actionTokenParent,
    body,
    actionUrl: input.actionUrl,
  };
}

/** ANNEX #12 limb (2) — the split closing's notices: suspension
 *  is now; deletion is scheduled; the window is named; the
 *  cancel door is named with it. */
export function buildCloseScheduledParentMail(input: {
  messageId: string;
  to: string;
  teenEmail: string;
  deletionDate: string;
  nowIso: string;
}): TeenMailMessage {
  const body = [
    `The teen account ${input.teenEmail} is closing. Sign-ins have stopped now, and the account and its learning record will be deleted on ${input.deletionDate} — ${TEEN_CLOSING_RECOVERY_DAYS} days from the closing act.`,
    "",
    "If this was a mistake, or the account should stay open, cancel the closing from the manage page in your original notification email any time before that date — the account returns exactly as it was.",
  ].join("\n");
  return {
    ...base({ ...input, kind: "close-scheduled-parent" }),
    subject: TEEN_MAIL_SUBJECTS.closeScheduledParent,
    body,
  };
}

export function buildCloseScheduledTeenMail(input: {
  messageId: string;
  to: string;
  parentEmail: string;
  deletionDate: string;
  nowIso: string;
}): TeenMailMessage {
  const body = [
    `Your Prevention Desk account is closing. Sign-ins have stopped now, and the account and its learning record will be deleted on ${input.deletionDate}.`,
    "",
    `This closing was started by ${input.parentEmail} — the parent or guardian named on the account — through their manage link, as the notice described. If it is a mistake, they can cancel it from that page before the date above, and the account returns exactly as it was.`,
  ].join("\n");
  return {
    ...base({ ...input, kind: "close-scheduled-teen" }),
    subject: TEEN_MAIL_SUBJECTS.closeScheduledTeen,
    body,
  };
}

export function buildCloseCancelledParentMail(input: {
  messageId: string;
  to: string;
  teenEmail: string;
  nowIso: string;
}): TeenMailMessage {
  const body = [
    `The closing of the teen account ${input.teenEmail} was cancelled inside its window. The account is open again, exactly as it was — its learning record and anything attached to it are untouched.`,
  ].join("\n");
  return {
    ...base({ ...input, kind: "close-cancelled-parent" }),
    subject: TEEN_MAIL_SUBJECTS.closeCancelledParent,
    body,
  };
}

export function buildCloseCancelledTeenMail(input: {
  messageId: string;
  to: string;
  nowIso: string;
}): TeenMailMessage {
  const body = [
    "The closing of your Prevention Desk account was cancelled. Your account is open again, exactly as it was — your learning record and anything attached to it are untouched.",
  ].join("\n");
  return {
    ...base({ ...input, kind: "close-cancelled-teen" }),
    subject: TEEN_MAIL_SUBJECTS.closeCancelledTeen,
    body,
  };
}

/** ANNEX #12 limb (1) — the teen is told of sensitive actions:
 *  the export happened; who asked is named by their channel
 *  (the parent's manage link), never by anything more. */
export function buildExportNoticeTeenMail(input: {
  messageId: string;
  to: string;
  parentEmail: string;
  nowIso: string;
}): TeenMailMessage {
  const body = [
    `The record of your Prevention Desk account was downloaded by ${input.parentEmail} — the parent or guardian named on the account — through their manage link, after the verification step the notice describes.`,
    "",
    "The export holds your account's data set and your learning record: attempts and progress. It never holds tutor conversations — those aren't kept.",
  ].join("\n");
  return {
    ...base({ ...input, kind: "export-notice-teen" }),
    subject: TEEN_MAIL_SUBJECTS.exportNoticeTeen,
    body,
  };
}

/** ANNEX #12 limb (4), step 2 — the incident-open notice to the
 *  notified parent's channel, in NEUTRAL terms: a review is
 *  open; nothing in it accuses, and nothing in it carries any of
 *  the child's content. */
export function buildIncidentOpenParentMail(input: {
  messageId: string;
  to: string;
  teenEmail: string;
  nowIso: string;
}): TeenMailMessage {
  const body = [
    `We are writing about the teen account ${input.teenEmail}, which you were told about when it opened.`,
    "",
    "A review of the account's eligibility is open. While it is open, the account is paused — sign-ins and activity are stopped — and no changes can be made to it. We will write again when the review is complete.",
  ].join("\n");
  return {
    ...base({ ...input, kind: "incident-open-parent" }),
    subject: TEEN_MAIL_SUBJECTS.incidentOpenParent,
    body,
  };
}

/** ANNEX #12 limb (4), step 4 — the incident closure notices:
 *  the account is deleted, and the closure states the lawful
 *  path (PLI's protocol): the Academy for an under-13 holder; a
 *  fresh account on a truthful declaration for a teen. */
export function buildIncidentClosedParentMail(input: {
  messageId: string;
  to: string;
  teenEmail: string;
  basis: "under-13" | "misrepresentation";
  nowIso: string;
}): TeenMailMessage {
  const path =
    input.basis === "under-13"
      ? "Desk accounts begin at 13. The Junior Fire Academy stays open to them with no account at all — its games, lessons, and stamps live on your family's device."
      : "A new account can be opened with a fresh signup on a truthful declaration.";
  const body = [
    `The review of the teen account ${input.teenEmail} is complete, and the account is closed. Its record and anything granted to it were deleted with it.`,
    "",
    path,
    "",
    "The notification record itself is kept for three years as proof you were told the account was open, then deleted.",
  ].join("\n");
  return {
    ...base({ ...input, kind: "incident-closed-parent" }),
    subject: TEEN_MAIL_SUBJECTS.incidentClosedParent,
    body,
  };
}

export function buildIncidentClosedTeenMail(input: {
  messageId: string;
  to: string;
  basis: "under-13" | "misrepresentation";
  nowIso: string;
}): TeenMailMessage {
  const path =
    input.basis === "under-13"
      ? "Desk accounts begin at 13. The Junior Fire Academy is open to you with no account at all — its games, lessons, and stamps live on your family's device."
      : "A new account can be opened with a fresh signup on a truthful declaration.";
  const body = [
    "Your Prevention Desk account is closed, and its learning record and anything granted to it were deleted with it.",
    "",
    path,
  ].join("\n");
  return {
    ...base({ ...input, kind: "incident-closed-teen" }),
    subject: TEEN_MAIL_SUBJECTS.incidentClosedTeen,
    body,
  };
}

/** ANNEX #12 limb (6) — the teen's own deletion request is told
 *  to the parent (standing rights run alongside the teen's own;
 *  the request itself is the teen's act and is named as such). */
export function buildDeletionRequestedParentMail(input: {
  messageId: string;
  to: string;
  teenEmail: string;
  nowIso: string;
}): TeenMailMessage {
  const body = [
    `The holder of the teen account ${input.teenEmail} has asked us to delete their account.`,
    "",
    "The request is recorded. Deleting the account runs through the account's own deletion step; if you hold rights you want to exercise first — reviewing or downloading the record — your manage link in the original notification email is where they live.",
  ].join("\n");
  return {
    ...base({ ...input, kind: "deletion-requested-parent" }),
    subject: TEEN_MAIL_SUBJECTS.deletionRequestedParent,
    body,
  };
}

/** ANNEX #12 limb (7) — the self-confirm delivery: a single-use
 *  link to the ACCOUNT's own email; the conversion acts on the
 *  holder's attestation when they use it. */
export function buildSelfConfirmTeenMail(input: {
  messageId: string;
  to: string;
  actionUrl: string;
  nowIso: string;
}): TeenMailMessage {
  const body = [
    "You asked to confirm that you are 18 or older, so your account can become a standard account now instead of on its automatic date.",
    "",
    `This link works once, for this one confirmation, and only for a few minutes: ${input.actionUrl}`,
    "",
    "Open it, make the statement, and the account converts at that moment. If you didn't ask for this, ignore this message — nothing changes.",
  ].join("\n");
  return {
    ...base({ ...input, kind: "self-confirm-teen" }),
    subject: TEEN_MAIL_SUBJECTS.selfConfirmTeen,
    body,
    actionUrl: input.actionUrl,
  };
}

/** "Send" through the seam. Never throws: a transport failure is
 *  a result, not an exception, so the caller's state machine
 *  decides what an unsent message means — for the signup
 *  notification, it means the failure is RECORDED on the
 *  notification record (delivery_state + error class). */
export async function sendTeenMail(message: TeenMailMessage): Promise<TeenMailResult> {
  if (supabaseConfigured()) {
    console.error(
      `[teen-account-mail] no outbound sender is wired in this estate; message ${message.messageId} NOT sent.`,
    );
    return { delivered: false, channel: "no-sender", messageId: message.messageId };
  }
  const file = capturePath();
  let existing: TeenMailMessage[] = [];
  try {
    const raw = await fs.readFile(file, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) existing = parsed as TeenMailMessage[];
  } catch {
    /* no capture yet — this is the first message */
  }
  existing.push(message);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(existing, null, 2), "utf8");
  return { delivered: true, channel: "dev-capture", messageId: message.messageId };
}

/** Test/rig seam: read the dev capture back. */
export async function readTeenMailCapture(): Promise<TeenMailMessage[]> {
  try {
    const raw = await fs.readFile(capturePath(), "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TeenMailMessage[]) : [];
  } catch {
    return [];
  }
}
