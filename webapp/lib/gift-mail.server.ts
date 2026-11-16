import { promises as fs } from "fs";
import path from "path";
import { supabaseConfigured } from "./auth.supabase";

/**
 * SERVER-ONLY — the gift delivery mail seam (Eric's ruling,
 * Nov 6, 2026: gift delivery by Desk email, AT PURCHASE).
 *
 * The same two honest modes as the estate's other mail seams
 * (lib/teen-account-mail.server.ts · lib/kids-consent-mail
 * .server.ts), for the same estate fact: no outbound sender
 * is wired until the Launch Sitting connects the provider of
 * record (Resend; seat decision Nov 1, 2026). DEV: messages
 * append whole to the dev mail capture
 * (`.devdb-gift-mail.json` beside the devdb), reported
 * DELIVERED-TO-CAPTURE — rigs prove the flow end-to-end with
 * no byte leaving the machine. PRODUCTION-SHAPED: the seam
 * reports NOT SENT (channel "no-sender") and the caller
 * records the outcome — a delivery that did not go out is an
 * auditable record, never a silent loss.
 *
 * WIRED (the pulled-forward launch sequence, Nov 12, 2026):
 * when RESEND_API_KEY + RESEND_FROM stand in the server env,
 * sendGiftMail sends through Resend (the provider of record)
 * before either honest mode below is consulted — a delivered
 * send reports channel "resend"; a refused or failed send
 * reports NOT delivered (channel "resend-error") and the
 * caller records it exactly as it records "no-sender". With
 * no key in env the seam's behavior is byte-for-byte the
 * pre-wiring behavior: rigs and dev never send by accident,
 * and a production deploy that somehow lost the key falls
 * back to the auditable NOT SENT record, never to a silent
 * capture. The wiring is the one-function change this file
 * always promised (sendGiftMail), exactly as the sibling
 * seams provide for theirs.
 *
 * INSTRUMENTED (seat order, Nov 12, 2026 — on the first
 * production refusal: the Part 4 gift delivery, ops_errors
 * 3dedf4ba, recorded NOT DELIVERED with the cause stranded
 * in the function console): a failure result now carries
 * WHY — the missing env half on the no-sender channel,
 * Resend's HTTP status + error class on a refusal, the
 * thrown class on a failed send — and the caller's ops
 * detail inscribes it via giftDeliveryFailureDetail, so a
 * refusal's cause is read off the record, never chased
 * through console output. The send itself is unchanged:
 * same fetch, same outcomes, same idempotency; only the
 * record grew.
 *
 * COPY STATE: the subject/body text below is the Creative
 * Director's v2, PASSED by Eric at the seat (Nov 7, 2026)
 * and swapped in whole per CD's swap pack of record
 * (files/brand/Gift Copy - Swap Pack for App Builders (CD)
 * - 2026-11-06.md). The swap killed two draft defects of
 * record: the account mail's clock line ("runs from today"
 * — clocks run from REDEMPTION under the ruled gift law)
 * and the unruled non-transferability line, which is not a
 * messaged term and returns only by ruling. No refund is
 * mentioned anywhere in the pair, per the v2 ruling. The
 * DATA the templates carry is fixed by the ruling: the
 * product's name, its condensed one-liner when the catalog
 * carries one, the giver's name, the giver's note verbatim
 * when one was written, and the one door (sign in / make an
 * account) the recipient's state calls for.
 */

export type GiftMailKind = "gift-account" | "gift-signup";

export interface GiftMailMessage {
  messageId: string;
  to: string;
  kind: GiftMailKind;
  subject: string;
  body: string;
  sentAt: string;
}

export type GiftMailResult =
  | { delivered: true; channel: "dev-capture"; messageId: string }
  | { delivered: true; channel: "resend"; messageId: string }
  | {
      delivered: false;
      channel: "no-sender";
      messageId: string;
      /** Which half of the wired sender is absent: the gate
       *  key (RESEND_API_KEY) or, with the key standing, its
       *  From identity (RESEND_FROM). */
      missing: "RESEND_API_KEY" | "RESEND_FROM";
    }
  | {
      delivered: false;
      channel: "resend-error";
      messageId: string;
      /** A refusal: the HTTP status Resend answered. */
      httpStatus?: number;
      /** A refusal: the error's class — the body's `name`
       *  field when the JSON carries one, else "unnamed-body"
       *  (JSON without a name) or "unparseable-body". Never
       *  the raw body. */
      providerError?: string;
      /** A refusal: the provider's `message`, one-lined and
       *  truncated to 200 chars, when the body carries one. */
      providerMessage?: string;
      /** A thrown send: the exception's class name. */
      errorClass?: string;
    };

const DESK_ORIGIN = "https://thepreventiondesk.com";

function capturePath(): string {
  return path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), ".devdb-gift-mail.json");
}

export interface GiftMailInput {
  messageId: string;
  to: string;
  recipientName: string;
  productName: string;
  /** The product's condensed one-liner (the Condense card
   *  line), sourced from the product data at send time.
   *  Absent = the gift line ends at the product name (the
   *  swap pack's fallback — grammar holds, never a dangling
   *  dash). */
  productWhatItIs?: string | null;
  giverName: string;
  /** The giver's note, verbatim, when one was written. */
  giftMessage?: string | null;
  nowIso: string;
}

/** The note stands alone as a quoted block (the swap pack's
 *  noteBlock conform — no heading line above it). */
function noteBlock(input: GiftMailInput): string[] {
  const note = (input.giftMessage ?? "").trim();
  if (!note) return [];
  return ["", `"${note}"`];
}

function giftLine(input: GiftMailInput): string {
  const what = (input.productWhatItIs ?? "").trim().replace(/\.$/, "");
  return what
    ? `${input.giverName} wanted you to have this: ${input.productName} from The Prevention Desk — ${what}. It's yours, with their thanks and ours.`
    : `${input.giverName} wanted you to have this: ${input.productName} from The Prevention Desk. It's yours, with their thanks and ours.`;
}

function giftSubject(input: GiftMailInput): string {
  return `${input.giverName} sent you ${input.productName} — welcome to the team`;
}

/** The recipient HAS an account: the gift is already in it —
 *  the email doors them to sign in and open it. */
export function buildGiftAccountMail(input: GiftMailInput): GiftMailMessage {
  const body = [
    `Hi ${input.recipientName} — and welcome to the team.`,
    "",
    giftLine(input),
    ...noteBlock(input),
    "",
    `Claim your gift — sign in and it's in your library, ready when you are: ${DESK_ORIGIN}/login`,
    "",
    "Good to claim for 12 months from purchase. Once you claim it, it's yours outright.",
    "",
    "Glad you're here. Time to train.",
    "— The Prevention Desk",
  ].join("\n");
  return {
    messageId: input.messageId,
    to: input.to,
    kind: "gift-account",
    subject: giftSubject(input),
    body,
    sentAt: input.nowIso,
  };
}

/** The recipient has NO account yet: the gift waits under
 *  their email and attaches the moment the account exists —
 *  the email tells them what arrived and how to claim it. */
export function buildGiftSignupMail(input: GiftMailInput): GiftMailMessage {
  const body = [
    `Hi ${input.recipientName} — and welcome to the team.`,
    "",
    giftLine(input),
    ...noteBlock(input),
    "",
    "Claiming it takes one step: make your free account with this email address — the gift is waiting under it, and it lands in your library the moment you sign up. Two minutes, no card.",
    "",
    `Create my account and claim: ${DESK_ORIGIN}/signup`,
    "",
    "Good to claim for 12 months from purchase. Once you claim it, it's yours outright.",
    "",
    "Glad you're here. Time to train.",
    "— The Prevention Desk · Built from the book. Taught until it makes sense.",
  ].join("\n");
  return {
    messageId: input.messageId,
    to: input.to,
    kind: "gift-signup",
    subject: giftSubject(input),
    body,
    sentAt: input.nowIso,
  };
}

/** The ops-record-safe form of a provider message: one line,
 *  no double quotes to break the detail's quoting, capped at
 *  200 chars. */
function providerMessageForRecord(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const clean = raw.replace(/[\s"]+/g, " ").trim();
  return clean ? clean.slice(0, 200) : undefined;
}

interface ResendRefusal {
  providerError: string;
  providerMessage?: string;
}

/** Read a refused send's body ONCE and reduce it to its class:
 *  the `name` field when the JSON object carries one, a short
 *  class string otherwise. The raw body never reaches a
 *  record — class + status + (truncated) message only. A body
 *  that cannot even be read still classes as a refusal. */
async function resendRefusal(res: Response): Promise<ResendRefusal> {
  let text = "";
  try {
    text = await res.text();
  } catch {
    return { providerError: "unparseable-body" };
  }
  try {
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { providerError: "unparseable-body" };
    }
    const name = (parsed as { name?: unknown }).name;
    const message = providerMessageForRecord((parsed as { message?: unknown }).message);
    return {
      providerError: typeof name === "string" && name ? name : "unnamed-body",
      ...(message ? { providerMessage: message } : {}),
    };
  } catch {
    return { providerError: "unparseable-body" };
  }
}

/** A thrown send's class: the exception's constructor name,
 *  "Error" when nothing nameable was thrown. */
function thrownClass(e: unknown): string {
  if (e instanceof Error) return e.constructor?.name || "Error";
  const ctor = (e as { constructor?: { name?: unknown } } | null)?.constructor?.name;
  return typeof ctor === "string" && ctor ? ctor : "Error";
}

export async function sendGiftMail(message: GiftMailMessage): Promise<GiftMailResult> {
  // THE WIRED SENDER (launch sequence, Nov 12, 2026): Resend is
  // the provider of record (seat decision Nov 1, 2026). The key
  // and the From identity are env-only — no credential and no
  // sender identity is ever carried in code. The message id (the
  // order's) rides as Resend's Idempotency-Key, so a redelivered
  // webhook re-entering this seam cannot send the delivery twice.
  const resendKey = process.env.RESEND_API_KEY;
  const resendFrom = process.env.RESEND_FROM;
  if (resendKey && resendFrom) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
          "Idempotency-Key": message.messageId,
        },
        body: JSON.stringify({
          from: resendFrom,
          to: message.to,
          subject: message.subject,
          text: message.body,
        }),
      });
      if (res.ok) {
        return { delivered: true, channel: "resend", messageId: message.messageId };
      }
      const refusal = await resendRefusal(res);
      console.error(
        `[gift-mail] Resend refused message ${message.messageId} (HTTP ${res.status}, ${refusal.providerError}); NOT delivered.`,
      );
      return {
        delivered: false,
        channel: "resend-error",
        messageId: message.messageId,
        httpStatus: res.status,
        providerError: refusal.providerError,
        ...(refusal.providerMessage ? { providerMessage: refusal.providerMessage } : {}),
      };
    } catch (e) {
      console.error(
        `[gift-mail] Resend send for message ${message.messageId} threw: ${e instanceof Error ? e.message : String(e)}; NOT delivered.`,
      );
      return {
        delivered: false,
        channel: "resend-error",
        messageId: message.messageId,
        errorClass: thrownClass(e),
      };
    }
  }
  if (resendKey && !resendFrom) {
    // Half-wired is a configuration error, not a launch state:
    // name it in the log and fall through to the honest record.
    console.error(
      "[gift-mail] RESEND_API_KEY is set but RESEND_FROM is not; the wired sender cannot send without its From identity.",
    );
  }
  if (supabaseConfigured()) {
    console.error(
      `[gift-mail] no outbound sender is wired in this estate; message ${message.messageId} NOT sent.`,
    );
    // Standing here with the key set means the From is the
    // absent half (the both-present case returned above);
    // with no key, the key is the missing piece — it is the
    // gate the wired branch tests first.
    return {
      delivered: false,
      channel: "no-sender",
      messageId: message.messageId,
      missing: resendKey ? "RESEND_FROM" : "RESEND_API_KEY",
    };
  }
  const file = capturePath();
  let existing: GiftMailMessage[] = [];
  try {
    const raw = await fs.readFile(file, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) existing = parsed as GiftMailMessage[];
  } catch {
    /* no capture yet — this is the first message */
  }
  // Idempotent per message id (the message id is the order's):
  // a redelivered webhook re-enters the seam and must not
  // capture the same delivery twice.
  if (existing.some((m) => m.messageId === message.messageId)) {
    return { delivered: true, channel: "dev-capture", messageId: message.messageId };
  }
  existing.push(message);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(existing, null, 2), "utf8");
  return { delivered: true, channel: "dev-capture", messageId: message.messageId };
}

/** The recorded WHY of a failed delivery, in the ops detail's
 *  stable tail format:
 *    channel=no-sender missing=RESEND_API_KEY
 *    channel=no-sender missing=RESEND_FROM
 *    channel=resend-error http=403 provider=validation_error msg="..."
 *    channel=resend-error thrown=TypeError
 *  A delivered result has no failure to explain — the bare
 *  channel only; callers record failures only. */
export function giftMailFailureDiagnostic(result: GiftMailResult): string {
  if (result.delivered) return `channel=${result.channel}`;
  if (result.channel === "no-sender") {
    return `channel=no-sender missing=${result.missing}`;
  }
  if (typeof result.httpStatus === "number") {
    const base = `channel=resend-error http=${result.httpStatus} provider=${result.providerError ?? "unnamed-body"}`;
    return result.providerMessage ? `${base} msg="${result.providerMessage}"` : base;
  }
  return `channel=resend-error thrown=${result.errorClass ?? "Error"}`;
}

/** The ops detail for a gift delivery that did not go out —
 *  the standing wording (the grant stands; the delivery is
 *  re-sendable from the record) plus the failure's diagnostic
 *  tail, so the next refusal reads its cause off the record
 *  instead of the function console. */
export function giftDeliveryFailureDetail(
  orderId: string,
  productSlug: string,
  result: GiftMailResult,
): string {
  return `gift delivery for order ${orderId} (${productSlug}) to the recipient was not delivered; the grant stands and the delivery is re-sendable from the ops record; ${giftMailFailureDiagnostic(result)}`;
}

/** Test/rig seam: read the dev capture back. */
export async function readGiftMailCapture(): Promise<GiftMailMessage[]> {
  try {
    const raw = await fs.readFile(capturePath(), "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GiftMailMessage[]) : [];
  } catch {
    return [];
  }
}
