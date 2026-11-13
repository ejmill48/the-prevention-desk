import { promises as fs } from "fs";
import path from "path";
import { supabaseConfigured } from "./auth.supabase";
import type { CorrectionNoteState } from "./corrections";

/**
 * SERVER-ONLY — the corrections close-the-loop mail seam
 * (Hour 87 D6: EVERY verdict carries one short note to the
 * reporter, including "no change" with its readable reason; one
 * note per verdict, no debate thread).
 *
 * This seam is the kids-consent seam's twin (lib/kids-consent-
 * mail.server.ts), shaped by the same estate fact: NO outbound
 * mail sender exists in the estate today — Resend (free tier) is
 * the provider of record, wired at the launch sitting; it has
 * never been bought or connected. So this seam has exactly two
 * honest modes:
 *
 *  · DEV (Supabase not configured): the note is appended, whole,
 *    to the dev mail capture — `.devdb-corrections-mail.json`
 *    beside the devdb — and reported as the capture state. The
 *    rig reads verdict notes out of the capture, which is how
 *    D6 is proven end-to-end without a byte leaving the machine.
 *
 *  · PRODUCTION-SHAPED (Supabase configured): there is no sender
 *    to call, so the seam reports NOT SENT and the verdict record
 *    carries that state in its own trail (noteState). The
 *    verdict still lands; the note is recorded, never silently
 *    dropped, and never pretends to have been sent. Wiring the
 *    real sender is a one-function change inside this file.
 *
 * Bodies are built from the seam's fixed frame + the triage
 * author's verdict note (the Desk's own words, written at the
 * decision). A reporter's inbound free text NEVER enters a body.
 */

export interface CorrectionMailMessage {
  messageId: string;
  to: string;
  kind: "verdict-note";
  subject: string;
  body: string;
  reportId: string;
  sentAt: string;
}

function capturePath(): string {
  return path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), ".devdb-corrections-mail.json");
}

export function buildVerdictNoteMail(input: {
  messageId: string;
  to: string;
  reportId: string;
  itemRef: string;
  verdictNote: string;
  nowIso: string;
}): CorrectionMailMessage {
  const body = [
    "Hello — this is The Prevention Desk.",
    "",
    `You reported a possible error in: ${input.itemRef}`,
    "A reviewer has checked it against the source of record. The decision:",
    "",
    input.verdictNote,
    "",
    "This note is the whole of the follow-up — the Desk does not run a debate thread on a report. If you find a different error, a new report is always welcome.",
    "",
    "— The Prevention Desk",
  ].join("\n");
  return {
    messageId: input.messageId,
    to: input.to,
    kind: "verdict-note",
    subject: "Your content-error report — the check is complete",
    body,
    reportId: input.reportId,
    sentAt: input.nowIso,
  };
}

/** "Send" through the seam. Never throws: the result's state is
 *  what the verdict record carries. */
export async function sendCorrectionNote(
  message: CorrectionMailMessage,
): Promise<{ state: Exclude<CorrectionNoteState, "none"> }> {
  if (supabaseConfigured()) {
    console.error(
      `[corrections-mail] no outbound sender is wired in this estate; note ${message.messageId} NOT sent.`,
    );
    return { state: "not-sent-no-sender" };
  }
  const file = capturePath();
  let existing: CorrectionMailMessage[] = [];
  try {
    const raw = await fs.readFile(file, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) existing = parsed as CorrectionMailMessage[];
  } catch {
    /* no capture yet — this is the first note */
  }
  existing.push(message);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(existing, null, 2), "utf8");
  return { state: "sent-capture" };
}

/** Test/rig seam: read the dev capture back. */
export async function readCorrectionMailCapture(): Promise<CorrectionMailMessage[]> {
  try {
    const raw = await fs.readFile(capturePath(), "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CorrectionMailMessage[]) : [];
  } catch {
    return [];
  }
}
