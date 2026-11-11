import { supabaseConfigured } from "./auth.supabase";
import { getServerAccess } from "./entitlements.server";
import { hasOwnerCompGrant } from "./ownercomp.server";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { DevFileStore } from "./store.server";
import {
  CORRECTIONS_THROTTLE,
  correctionQueueCompare,
  emailReporterKey,
  memberReporterKey,
  projectCorrectionsRegister,
  type CorrectionChannel,
  type CorrectionDisposition,
  type CorrectionReportRecord,
  type CorrectionsRegisterEntry,
  type ParsedCorrectionReport,
} from "./corrections";
import { buildVerdictNoteMail, sendCorrectionNote } from "./corrections-mail.server";
import type { SessionUser } from "./types";

/**
 * SERVER-ONLY — the corrections intake's machinery (Hour 87,
 * ruled whole Nov 3, 2026; queue entry of record: files/Next
 * Composition - Queue Entry (Report a Content Error Intake -
 * Adopted with Fail-Safe) - 2026-11-03.md).
 *
 * Production: public.content_error_reports (migration 0063;
 * the D4 blocker column rides 0064, staged alongside it),
 * service role only (RLS enabled, no policies — the 0060
 * posture). Dev: the file store's correctionReports collection.
 *
 * THE APPLICATION OF 0063 IS OWED. The migration stands
 * STAGED-NOT-APPLIED (it applies at the Launch Sitting with the
 * staged set), so in a production-shaped environment the table
 * does not exist yet and every store call fails. THE FAIL-SAFE
 * POSTURE, by surface:
 *  - FILING refuses honestly: fileCorrectionReport reports
 *    { persisted: false } and the route answers 503 — "the
 *    report desk isn't open yet; nothing was recorded." Never a
 *    fake success, never a crash, never a silent drop (the G-19
 *    lesson: a store that isn't there must say so).
 *  - READS degrade to the honest zero state (memberdata's house
 *    rule): the Register renders "no reports have closed yet,"
 *    which is also the truth while the table is empty.
 *  - TRIAGE reports its store unavailable rather than rendering
 *    an empty queue that would lie about filings.
 *
 * THE FILING ALGORITHM (fileCorrectionReport), in order:
 *  1. NO PINPOINT → the filing is recorded and closed on receipt
 *     (disposition `no-pinpoint`), with its D6 note. It never
 *     enters the queue (fail-safe limb 2).
 *  2. THROTTLED → a reporter at the seat's threshold (5 filings
 *     in a rolling 30 days that ALL closed verified-correct or
 *     no-pinpoint, with ZERO verified errors in the window) has
 *     the filing recorded and closed on receipt, quietly — no
 *     note, no accusation, the same thank-you as any filing. A
 *     verified error anywhere in the window defeats the throttle
 *     (the zero-errors condition fails), which is how a
 *     verified-error report "resets the count and lifts it."
 *  3. FOLDING → a filing whose item already has an OPEN check
 *     folds into that check (recorded under it; it feeds the
 *     head's distinct-members signal, D5). Item identity is the
 *     pinpointed item reference exactly as filed (member flags
 *     carry the bank's question id; public filings carry the
 *     reporter's own reference, capped at the parser).
 *  4. Otherwise the filing opens a CHECK — a queue head. Nothing
 *     is edited, withdrawn, or answered on a filing alone; QA
 *     verifies against the source of record (limb 1).
 *
 * VERDICTS (closeCorrectionReport) are triage's act (the owner-
 * gated /corrections/triage surface): the disposition + the D6
 * note issue together; a verified-error verdict records the
 * correction's dated note (D8) as the Register will publish it.
 * No verdict touches any score (D7) — this module has no path
 * to the grading machinery at all.
 *
 * IDENTITY: rows carry the reporter key + note address for
 * triage only. The public Register is projected through
 * projectCorrectionsRegister (lib/corrections.ts), whose type
 * has no reporter field. Account deletion anonymizes the key
 * (store purge · lib/account.server.ts), never the record.
 */

const TABLE = "content_error_reports";

const NO_PINPOINT_NOTE =
  "No change — this report didn't name the item and a source to check it against, so there was nothing a reviewer could verify. A report that names both is always welcome, and it will be checked.";

/* Supabase row mapping ------------------------------------------------- */

interface ReportRow {
  id: string;
  created_at: string;
  reporter_key: string;
  reporter_email: string | null;
  channel: string;
  item_ref: string;
  source_ref: string | null;
  category: string | null;
  /** 0064's column — absent (undefined) on any row read before
   *  it applies; mapped to null, never to a false claim. */
  blocks_use?: boolean | null;
  note: string | null;
  status: string;
  folded_into_id: string | null;
  disposition: string | null;
  close_reason: string | null;
  verdict_note: string | null;
  note_state: string;
  corrected_note: string | null;
  corrected_on: string | null;
  decided_at: string | null;
}

function rowToRecord(r: ReportRow): CorrectionReportRecord {
  return {
    id: r.id,
    createdAt: r.created_at,
    reporterKey: r.reporter_key,
    reporterEmail: r.reporter_email,
    channel: r.channel as CorrectionReportRecord["channel"],
    itemRef: r.item_ref,
    sourceRef: r.source_ref,
    category: r.category as CorrectionReportRecord["category"],
    blocksUse: r.blocks_use ?? null,
    note: r.note,
    status: r.status as CorrectionReportRecord["status"],
    foldedIntoId: r.folded_into_id,
    disposition: r.disposition as CorrectionReportRecord["disposition"],
    closeReason: r.close_reason as CorrectionReportRecord["closeReason"],
    verdictNote: r.verdict_note,
    noteState: r.note_state as CorrectionReportRecord["noteState"],
    correctedNote: r.corrected_note,
    correctedOn: r.corrected_on,
    decidedAt: r.decided_at,
  };
}

function recordToRow(
  rec: Omit<CorrectionReportRecord, "id" | "createdAt">,
): Record<string, unknown> {
  return {
    reporter_key: rec.reporterKey,
    reporter_email: rec.reporterEmail,
    channel: rec.channel,
    item_ref: rec.itemRef,
    source_ref: rec.sourceRef,
    category: rec.category,
    blocks_use: rec.blocksUse ?? null,
    note: rec.note,
    status: rec.status,
    folded_into_id: rec.foldedIntoId,
    disposition: rec.disposition,
    close_reason: rec.closeReason,
    verdict_note: rec.verdictNote,
    note_state: rec.noteState,
    corrected_note: rec.correctedNote,
    corrected_on: rec.correctedOn,
    decided_at: rec.decidedAt,
  };
}

function patchToRow(patch: Partial<CorrectionReportRecord>): Record<string, unknown> {
  const map: Record<string, string> = {
    reporterKey: "reporter_key",
    reporterEmail: "reporter_email",
    channel: "channel",
    itemRef: "item_ref",
    sourceRef: "source_ref",
    category: "category",
    blocksUse: "blocks_use",
    note: "note",
    status: "status",
    foldedIntoId: "folded_into_id",
    disposition: "disposition",
    closeReason: "close_reason",
    verdictNote: "verdict_note",
    noteState: "note_state",
    correctedNote: "corrected_note",
    correctedOn: "corrected_on",
    decidedAt: "decided_at",
  };
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(patch)) {
    if (k === "id" || k === "createdAt") continue;
    const col = map[k];
    if (col) out[col] = v;
  }
  return out;
}

/* Store verbs ------------------------------------------------------------ */

/** All rows, oldest first — or NULL when the production store is
 *  unavailable (0063 unapplied / admin unconfigured). The null is
 *  load-bearing: filing treats it as "refuse honestly," triage
 *  as "store unavailable," the Register as the zero state. */
async function loadAllReports(): Promise<CorrectionReportRecord[] | null> {
  try {
    if (!supabaseConfigured()) {
      return await new DevFileStore().listCorrectionReports();
    }
    if (!supabaseAdminConfigured()) {
      console.error("[corrections] SUPABASE_SERVICE_ROLE_KEY unset — report store unavailable.");
      return null;
    }
    const { data, error } = await supabaseAdmin()
      .from(TABLE)
      .select("*")
      .order("created_at", { ascending: true });
    if (error) {
      console.error(`[corrections] report read failed: ${error.message}`);
      return null;
    }
    return ((data ?? []) as ReportRow[]).map(rowToRecord);
  } catch (e) {
    console.error(`[corrections] report read failed: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

async function insertReport(
  rec: Omit<CorrectionReportRecord, "id" | "createdAt">,
): Promise<CorrectionReportRecord | null> {
  try {
    if (!supabaseConfigured()) {
      return await new DevFileStore().insertCorrectionReport(rec);
    }
    if (!supabaseAdminConfigured()) return null;
    const { data, error } = await supabaseAdmin()
      .from(TABLE)
      .insert(recordToRow(rec))
      .select("*")
      .single();
    if (error) {
      console.error(`[corrections] report insert failed: ${error.message}`);
      return null;
    }
    return rowToRecord(data as ReportRow);
  } catch (e) {
    console.error(`[corrections] report insert failed: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

async function updateReport(
  id: string,
  patch: Partial<CorrectionReportRecord>,
): Promise<boolean> {
  try {
    if (!supabaseConfigured()) {
      return (await new DevFileStore().updateCorrectionReport(id, patch)) !== null;
    }
    if (!supabaseAdminConfigured()) return false;
    const { error } = await supabaseAdmin().from(TABLE).update(patchToRow(patch)).eq("id", id);
    if (error) {
      console.error(`[corrections] report update failed: ${error.message}`);
      return false;
    }
    return true;
  } catch (e) {
    console.error(`[corrections] report update failed: ${e instanceof Error ? e.message : String(e)}`);
    return false;
  }
}

/* The D6 note ------------------------------------------------------------ */

async function issueVerdictNote(record: CorrectionReportRecord, noteText: string): Promise<void> {
  if (!record.reporterEmail) {
    // The address is gone (account deleted) — the note text
    // stands on the record in triage; delivery is impossible and
    // nothing pretends otherwise.
    await updateReport(record.id, { verdictNote: noteText, noteState: "none" });
    return;
  }
  const message = buildVerdictNoteMail({
    messageId: `cor-${record.id}`,
    to: record.reporterEmail,
    reportId: record.id,
    itemRef: record.itemRef || "(no item named)",
    verdictNote: noteText,
    nowIso: new Date().toISOString(),
  });
  const { state } = await sendCorrectionNote(message);
  await updateReport(record.id, { verdictNote: noteText, noteState: state });
}

/* Triage authorization ------------------------------------------------------ */

/** The triage gate: a signed-in session carrying the owner-comp
 *  marker (the estate's owner label, lib/ownercomp.server.ts —
 *  the /api/access/owner-comp idiom, dev mirror id included).
 *  QA works the queue through the owner account; no other
 *  session can read a reporter key or issue a verdict. Fails
 *  closed: any resolution error answers null. */
export async function correctionsTriageUser(): Promise<SessionUser | null> {
  try {
    const access = await getServerAccess();
    if (!access.user) return null;
    const ids = [access.user.id];
    if (!supabaseConfigured()) {
      try {
        const mirror = await new DevFileStore().findUserByEmail(access.user.email);
        if (mirror) ids.push(mirror.id);
      } catch {
        /* the session id alone still gets its read */
      }
    }
    return (await hasOwnerCompGrant(ids)) ? access.user : null;
  } catch {
    return null;
  }
}

/* Filing ------------------------------------------------------------------ */

export type FileOutcome = "queued" | "folded" | "closed-on-receipt";

export interface FileResult {
  persisted: boolean;
  outcome: FileOutcome | null;
  id: string | null;
}

function isThrottled(all: CorrectionReportRecord[], reporterKey: string, now: Date): boolean {
  const windowStart = new Date(now.getTime() - CORRECTIONS_THROTTLE.windowDays * 24 * 3600 * 1000);
  const mine = all.filter(
    (r) =>
      r.reporterKey === reporterKey &&
      r.status === "closed" &&
      new Date(r.createdAt) >= windowStart,
  );
  const verifiedErrors = mine.filter((r) => r.disposition === "verified-error").length;
  if (verifiedErrors > 0) return false;
  const cleanCloses = mine.filter(
    (r) => r.disposition === "verified-correct" || r.disposition === "no-pinpoint",
  ).length;
  return cleanCloses >= CORRECTIONS_THROTTLE.count;
}

export async function fileCorrectionReport(input: {
  channel: CorrectionChannel;
  user: SessionUser | null;
  parsed: ParsedCorrectionReport;
}): Promise<FileResult> {
  const { channel, user, parsed } = input;
  const reporterKey = user
    ? memberReporterKey(user.id)
    : emailReporterKey(parsed.email ?? "");
  const reporterEmail = user ? user.email : parsed.email;
  const base: Omit<CorrectionReportRecord, "id" | "createdAt"> = {
    reporterKey,
    reporterEmail,
    channel,
    itemRef: parsed.itemRef,
    sourceRef: parsed.sourceRef,
    category: parsed.category,
    blocksUse: parsed.blocksUse,
    note: parsed.note,
    status: "open",
    foldedIntoId: null,
    disposition: null,
    closeReason: null,
    verdictNote: null,
    noteState: "none",
    correctedNote: null,
    correctedOn: null,
    decidedAt: null,
  };
  const now = new Date();

  /* 1 — pinpoint or no queue. */
  if (!parsed.pinpointOk) {
    const row = await insertReport({
      ...base,
      status: "closed",
      disposition: "no-pinpoint",
      closeReason: "no-pinpoint-on-receipt",
      decidedAt: now.toISOString(),
    });
    if (!row) return { persisted: false, outcome: null, id: null };
    await issueVerdictNote(row, NO_PINPOINT_NOTE);
    return { persisted: true, outcome: "closed-on-receipt", id: row.id };
  }

  const all = await loadAllReports();
  if (all === null) return { persisted: false, outcome: null, id: null };

  /* 2 — the bogus-pattern throttle (quiet). */
  if (isThrottled(all, reporterKey, now)) {
    const row = await insertReport({
      ...base,
      status: "closed",
      closeReason: "throttled-on-receipt",
      decidedAt: now.toISOString(),
    });
    if (!row) return { persisted: false, outcome: null, id: null };
    return { persisted: true, outcome: "closed-on-receipt", id: row.id };
  }

  /* 3 — folding: one open check per item. */
  const head = all.find(
    (r) => r.status === "open" && r.foldedIntoId === null && r.itemRef === parsed.itemRef,
  );
  if (head) {
    const row = await insertReport({
      ...base,
      status: "closed",
      closeReason: "folded",
      foldedIntoId: head.id,
      decidedAt: now.toISOString(),
    });
    if (!row) return { persisted: false, outcome: null, id: null };
    return { persisted: true, outcome: "folded", id: row.id };
  }

  /* 4 — a new check opens. */
  const row = await insertReport(base);
  if (!row) return { persisted: false, outcome: null, id: null };
  return { persisted: true, outcome: "queued", id: row.id };
}

/* Reads ------------------------------------------------------------------- */

/** The public Register: decided heads, projected, newest first.
 *  An unavailable store renders as the honest zero state. */
export async function listCorrectionsRegister(): Promise<CorrectionsRegisterEntry[]> {
  const all = await loadAllReports();
  if (all === null) return [];
  return all
    .filter((r) => r.status === "closed" && r.foldedIntoId === null && r.decidedAt !== null)
    .sort((a, b) => (b.decidedAt ?? "").localeCompare(a.decidedAt ?? ""))
    .map(projectCorrectionsRegister)
    .filter((e): e is CorrectionsRegisterEntry => e !== null);
}

export interface CorrectionQueueItem {
  head: CorrectionReportRecord;
  /** Folded filings under this head, oldest first. */
  filings: CorrectionReportRecord[];
  /** D5's signal: distinct reporter keys across head + filings. */
  distinctMembers: number;
}

export interface CorrectionQueue {
  items: CorrectionQueueItem[];
  /** Closed rows for the same sitting (triage's recent record),
   *  newest first — verdicts, receipt closes, throttles, folds. */
  recentlyClosed: CorrectionReportRecord[];
}

/** Triage's working read — NULL when the store is unavailable
 *  (the triage face says so rather than showing a lying empty
 *  queue). */
export async function listCorrectionsQueue(): Promise<CorrectionQueue | null> {
  const all = await loadAllReports();
  if (all === null) return null;
  const heads = all.filter((r) => r.status === "open" && r.foldedIntoId === null);
  const distinct = (headId: string): number => {
    const keys = new Set<string>();
    for (const r of all) {
      if (r.id === headId || r.foldedIntoId === headId) keys.add(r.reporterKey);
    }
    return keys.size;
  };
  const items = heads
    .map((head) => ({
      head,
      filings: all
        .filter((r) => r.foldedIntoId === head.id)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
      distinctMembers: distinct(head.id),
    }))
    .sort((x, y) => correctionQueueCompare(x.head, y.head, distinct));
  const recentlyClosed = all
    .filter((r) => r.status === "closed")
    .sort((a, b) => (b.decidedAt ?? b.createdAt).localeCompare(a.decidedAt ?? a.createdAt))
    .slice(0, 50);
  return { items, recentlyClosed };
}

/* Verdicts ------------------------------------------------------------------ */

export async function closeCorrectionReport(input: {
  id: string;
  disposition: CorrectionDisposition;
  verdictNote: string;
  correctedNote: string | null;
}): Promise<boolean> {
  const all = await loadAllReports();
  if (all === null) return false;
  const row = all.find((r) => r.id === input.id);
  if (!row || row.status !== "open" || row.foldedIntoId !== null) return false;
  const now = new Date();
  const patch: Partial<CorrectionReportRecord> = {
    status: "closed",
    disposition: input.disposition,
    closeReason: "verdict",
    decidedAt: now.toISOString(),
  };
  if (input.disposition === "verified-error" && input.correctedNote) {
    patch.correctedNote = input.correctedNote;
    patch.correctedOn = now.toISOString().slice(0, 10);
  }
  if (!(await updateReport(row.id, patch))) return false;
  await issueVerdictNote({ ...row, ...patch }, input.verdictNote);
  return true;
}
