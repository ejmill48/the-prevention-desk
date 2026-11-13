import { promises as fs } from "fs";
import path from "path";
import { supabaseConfigured } from "./auth.supabase";

/**
 * SERVER-ONLY — the consent mail seam (Junior Fire Academy Stage 2,
 * Oct 26, 2026).
 *
 * THE ESTATE FACT this seam is shaped by: no outbound mail sender
 * exists in the estate today — the launch-list route states it in
 * its own header ("no sender exists until the launch sitting wires
 * the provider of record — Resend, free tier; seat decision Nov 1,
 * 2026 — Postmark was a planned line, never bought"). So this seam
 * has exactly two honest modes:
 *
 *  · DEV (Supabase not configured): the message is appended, whole,
 *    to the dev mail capture — `.devdb-kids-consent-mail.json`
 *    beside the devdb (the estate's .devdb*.json convention) — and
 *    reported DELIVERED-TO-CAPTURE. The rig and the harness read
 *    the confirmation + manage links out of the capture, which is
 *    how the email-plus flow is proven end-to-end without a single
 *    byte leaving the machine.
 *
 *  · PRODUCTION-SHAPED (Supabase configured): there is no sender
 *    to call, so the seam reports NOT SENT and the caller records
 *    the message id as the pending record's evidence pointer with
 *    the unsent state visible in the record's own trail. Nothing
 *    is silently dropped and nothing pretends to have been sent.
 *    Wiring a real sender (Resend, at the launch sitting) is a
 *    one-function change inside this file; the consent machinery
 *    neither knows nor cares which transport sits behind it.
 *
 * Message bodies contain the parent's own email address and links
 * carrying single-use tokens — the parent's data, about the
 * parent. They NEVER contain child data: no caller of this seam is
 * given a field that could carry any (the bodies are built from
 * the fixed templates below, and the harness greps the capture for
 * attack strings to prove it).
 */

export interface ConsentMailMessage {
  messageId: string;
  to: string;
  kind: "confirmation";
  subject: string;
  body: string;
  confirmUrl: string;
  noticeVersion: string;
  sentAt: string;
}

export type ConsentMailResult =
  | { delivered: true; channel: "dev-capture"; messageId: string }
  | { delivered: false; channel: "no-sender"; messageId: string };

function capturePath(): string {
  return path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), ".devdb-kids-consent-mail.json");
}

export function buildConfirmationMail(input: {
  messageId: string;
  to: string;
  confirmUrl: string;
  manageUrl: string;
  noticeVersion: string;
  noticeSummary: string;
  nowIso: string;
}): ConsentMailMessage {
  const body = [
    "Hello — this is The Prevention Desk.",
    "",
    "You asked to consent to a Junior Fire Academy profile for your child. The notice you are agreeing to is below, in full — the same words the consent screen showed you.",
    "",
    `To confirm your consent, open this link: ${input.confirmUrl}`,
    "",
    "The link works once, for the parent who asked for it. If you did not ask for this, ignore this message: nothing happens, and this contact is deleted automatically 30 days after it was given.",
    "",
    `Keep this second link — it is how you see or withdraw your consent later, without an account: ${input.manageUrl}`,
    "",
    `— The notice (version ${input.noticeVersion}) —`,
    "",
    input.noticeSummary,
  ].join("\n");
  return {
    messageId: input.messageId,
    to: input.to,
    kind: "confirmation",
    subject: "Confirm your Junior Fire Academy consent — The Prevention Desk",
    body,
    confirmUrl: input.confirmUrl,
    noticeVersion: input.noticeVersion,
    sentAt: input.nowIso,
  };
}

/** "Send" through the seam. Never throws: a transport failure is a
 *  result, not an exception, so the caller's state machine decides
 *  what an unsent confirmation means (the pending record survives;
 *  the parent can resend, within the cap). */
export async function sendConsentMail(message: ConsentMailMessage): Promise<ConsentMailResult> {
  if (supabaseConfigured()) {
    // No sender exists in the estate yet (see header). Fail closed
    // and say so — the launch sitting wires the real transport.
    console.error(
      `[kids-consent-mail] no outbound sender is wired in this estate; message ${message.messageId} NOT sent.`,
    );
    return { delivered: false, channel: "no-sender", messageId: message.messageId };
  }
  const file = capturePath();
  let existing: ConsentMailMessage[] = [];
  try {
    const raw = await fs.readFile(file, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) existing = parsed as ConsentMailMessage[];
  } catch {
    /* no capture yet — this is the first message */
  }
  existing.push(message);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(existing, null, 2), "utf8");
  return { delivered: true, channel: "dev-capture", messageId: message.messageId };
}

/** Test/rig seam: read the dev capture back (the confirmation and
 *  manage links are extracted from here by the proofs). */
export async function readConsentMailCapture(): Promise<ConsentMailMessage[]> {
  try {
    const raw = await fs.readFile(capturePath(), "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ConsentMailMessage[]) : [];
  } catch {
    return [];
  }
}
