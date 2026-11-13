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
 * auditable record, never a silent loss. Wiring Resend at
 * the sitting is a one-function change inside this file
 * (sendGiftMail), exactly as the sibling seams provide.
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
  | { delivered: false; channel: "no-sender"; messageId: string };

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

export async function sendGiftMail(message: GiftMailMessage): Promise<GiftMailResult> {
  if (supabaseConfigured()) {
    console.error(
      `[gift-mail] no outbound sender is wired in this estate; message ${message.messageId} NOT sent.`,
    );
    return { delivered: false, channel: "no-sender", messageId: message.messageId };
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
