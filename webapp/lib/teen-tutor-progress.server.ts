import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { TEEN_TUTOR_OPERATIONAL_DAYS } from "./teen-account-notice";

/**
 * SERVER-ONLY — the teen tutor PROGRESS store (ANNEX #12 limb
 * (3): no raw teen tutor conversations are retained by default).
 *
 * THE MINIMUM-PROGRESS DEFINITION, exact. For a teen account,
 * one tutor turn persists exactly one progress row, and the row
 * holds ONLY:
 *   · progressId — a server UUID;
 *   · userId — the account;
 *   · conversationId — the conversation's id (an id, not its
 *     words; null for the non-conversation surfaces);
 *   · certScope — the certification desk the turn ran on, or
 *     null;
 *   · questionId — the bank item the turn was anchored to, or
 *     null;
 *   · kind — the surface class: chat · sitehelp · explain ·
 *     plan · reeval;
 *   · outcome — "answered", or the refusal/rejection class the
 *     turn ended in (the tutor's own refusal vocabulary, or
 *     "rejected:<class>" for a request refused before a turn
 *     existed);
 *   · editionAskServed — the one durable fact the FORK-1 edition
 *     machinery needs (its once-only marker used to live in the
 *     student's own logged history; for a teen it lives here);
 *   · createdAt — when the turn happened.
 * Plus OPERATIONAL metering — inputTokens · outputTokens ·
 * costMicrocents — which exists so the estate's tutor budget
 * meter stays whole (a teen turn costs what it costs; the meter
 * reads these rows too), is used for operations only, and is
 * DROPPED by the sweep after TEEN_TUTOR_OPERATIONAL_DAYS (the
 * period the notice names on its face): the sweep nulls the
 * three fields and the progress facts remain.
 *
 * WHAT NEVER PERSISTS for a teen account: the student's message
 * text · the tutor's reply text · rejected raw input · preserved
 * generation drafts. The service layer routes every teen write
 * here instead of the tutor message store (lib/tutor/service.ts)
 * and skips generation-attempt preservation for teen turns.
 *
 * Dual-face in the estate's pattern: Supabase (migration 0062's
 * teen_tutor_progress) through the service role when configured;
 * the dev JSON store (`.devdb-teen-tutor-progress.json`) when
 * not. Meter discipline (S-5's rule, applied here): a failed
 * read throws — a sum from a store that could not be read is
 * never returned as a smaller, silent number.
 */

export interface TeenTutorProgressRow {
  progressId: string;
  userId: string;
  conversationId: string | null;
  certScope: string | null;
  questionId: string | null;
  kind: "chat" | "sitehelp" | "explain" | "plan" | "reeval";
  outcome: string;
  editionAskServed: boolean;
  /* — operational metering: dropped after the named period — */
  inputTokens: number | null;
  outputTokens: number | null;
  costMicrocents: number | null;
  createdAt: string;
}

/** The exact key census the harness asserts: the progress facts
 *  plus the operational fields, and NOTHING else — above all, no
 *  field that could hold a word of a conversation. */
export const TEEN_TUTOR_PROGRESS_KEYS: readonly string[] = [
  "progressId",
  "userId",
  "conversationId",
  "certScope",
  "questionId",
  "kind",
  "outcome",
  "editionAskServed",
  "inputTokens",
  "outputTokens",
  "costMicrocents",
  "createdAt",
];

export type NewTeenTutorProgress = Omit<TeenTutorProgressRow, "progressId" | "createdAt">;

/* ── Persistence faces ─────────────────────────────────────────── */

interface TeenProgressDevShape {
  rows: TeenTutorProgressRow[];
}

function devPath(): string {
  return path.join(
    process.env.PD_DEVDB_DIR ?? process.cwd(),
    ".devdb-teen-tutor-progress.json",
  );
}

async function devRead(): Promise<TeenProgressDevShape> {
  try {
    const raw = await fs.readFile(devPath(), "utf8");
    const parsed = JSON.parse(raw) as Partial<TeenProgressDevShape>;
    if (!parsed || !Array.isArray(parsed.rows)) {
      throw new Error("teen tutor progress dev store has the wrong shape");
    }
    return { rows: parsed.rows };
  } catch (e) {
    if ((e as NodeJS.ErrnoException)?.code === "ENOENT") return { rows: [] };
    throw e;
  }
}

async function devWrite(shape: TeenProgressDevShape): Promise<void> {
  const file = devPath();
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(shape, null, 2), "utf8");
}

interface TeenProgressRowDb {
  progress_id: string;
  user_id: string;
  conversation_id: string | null;
  cert_scope: string | null;
  question_id: string | null;
  kind: TeenTutorProgressRow["kind"];
  outcome: string;
  edition_ask_served: boolean;
  input_tokens: number | null;
  output_tokens: number | null;
  cost_microcents: number | null;
  created_at: string;
}

function rowToProgress(row: TeenProgressRowDb): TeenTutorProgressRow {
  return {
    progressId: row.progress_id,
    userId: row.user_id,
    conversationId: row.conversation_id,
    certScope: row.cert_scope,
    questionId: row.question_id,
    kind: row.kind,
    outcome: row.outcome,
    editionAskServed: row.edition_ask_served,
    inputTokens: row.input_tokens,
    outputTokens: row.output_tokens,
    costMicrocents: row.cost_microcents,
    createdAt: row.created_at,
  };
}

function supabaseFaceActive(): boolean {
  if (!supabaseConfigured()) return false;
  if (!supabaseAdminConfigured()) {
    throw new Error("Supabase is configured but the admin (service-role) client is not.");
  }
  return true;
}

async function listAllRows(): Promise<TeenTutorProgressRow[]> {
  if (supabaseFaceActive()) {
    const { data, error } = await supabaseAdmin().from("teen_tutor_progress").select("*");
    if (error) throw new Error(`teen_tutor_progress read failed: ${error.message}`);
    return (data as TeenProgressRowDb[]).map(rowToProgress);
  }
  return (await devRead()).rows;
}

async function saveRow(row: TeenTutorProgressRow): Promise<void> {
  if (supabaseFaceActive()) {
    const { error } = await supabaseAdmin().from("teen_tutor_progress").insert({
      progress_id: row.progressId,
      user_id: row.userId,
      conversation_id: row.conversationId,
      cert_scope: row.certScope,
      question_id: row.questionId,
      kind: row.kind,
      outcome: row.outcome,
      edition_ask_served: row.editionAskServed,
      input_tokens: row.inputTokens,
      output_tokens: row.outputTokens,
      cost_microcents: row.costMicrocents,
      created_at: row.createdAt,
    });
    if (error) throw new Error(`teen_tutor_progress save failed: ${error.message}`);
    return;
  }
  const shape = await devRead();
  shape.rows.push(row);
  await devWrite(shape);
}

/* ── The acts ──────────────────────────────────────────────────── */

/** Record one teen tutor turn as progress — the ONLY write a
 *  teen turn makes. Returns the row as stored. */
export async function recordTeenTutorTurn(
  input: NewTeenTutorProgress,
  nowMs: number = Date.now(),
): Promise<TeenTutorProgressRow> {
  const row: TeenTutorProgressRow = {
    ...input,
    progressId: randomUUID(),
    createdAt: new Date(nowMs).toISOString(),
  };
  await saveRow(row);
  return row;
}

export async function listTeenTutorProgress(userId: string): Promise<TeenTutorProgressRow[]> {
  return (await listAllRows())
    .filter((r) => r.userId === userId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function countTeenTutorProgress(userId: string): Promise<number> {
  return (await listAllRows()).filter((r) => r.userId === userId).length;
}

/** The FORK-1 once-only marker, in progress form: has the
 *  edition ask ever been served to this teen? (Standard accounts
 *  read the marker from their logged history; a teen's history
 *  is not kept, so the progress record carries the fact.) */
export async function teenEditionAskServed(userId: string): Promise<boolean> {
  return (await listAllRows()).some((r) => r.userId === userId && r.editionAskServed);
}

/**
 * The teen share of the tutor's cost, for the budget meter: the
 * sum over progress rows in [fromIso, toIso), optionally scoped
 * to a user set — the exact twin of the message store's sums, so
 * the service's budget check adds the two and the meter stays
 * whole. THROWS on any read failure (S-5): the budget check
 * fails closed on a meter it cannot read.
 */
export async function sumTeenTutorCost(
  fromIso: string,
  toIso: string,
  userIds?: string[],
): Promise<number> {
  const rows = await listAllRows();
  const from = Date.parse(fromIso);
  const to = Date.parse(toIso);
  const scoped = userIds ? new Set(userIds) : null;
  let total = 0;
  for (const r of rows) {
    const t = Date.parse(r.createdAt);
    if (t < from || t >= to) continue;
    if (scoped && !scoped.has(r.userId)) continue;
    total += r.costMicrocents ?? 0;
  }
  return total;
}

/** Deletion completeness: the account's progress rows die with
 *  the account, through the same act as every other store —
 *  called by lib/account.server.ts deleteOwnAccount beside the
 *  teen notification closure. */
export async function deleteTeenTutorProgressForUser(userId: string): Promise<number> {
  if (supabaseFaceActive()) {
    const { data, error } = await supabaseAdmin()
      .from("teen_tutor_progress")
      .delete()
      .eq("user_id", userId)
      .select("progress_id");
    if (error) throw new Error(`teen_tutor_progress delete failed: ${error.message}`);
    return (data as unknown[]).length;
  }
  const shape = await devRead();
  const before = shape.rows.length;
  shape.rows = shape.rows.filter((r) => r.userId !== userId);
  if (shape.rows.length !== before) await devWrite(shape);
  return before - shape.rows.length;
}

/**
 * The operational-detail expiry (the sweep's limb): progress
 * rows older than the named period lose their three metering
 * fields — the facts (item · outcome · when) are the record and
 * stay. Returns how many rows were stripped.
 */
export async function expireTeenTutorOperationalDetail(
  nowMs: number = Date.now(),
): Promise<number> {
  const cutoff = nowMs - TEEN_TUTOR_OPERATIONAL_DAYS * 24 * 60 * 60 * 1000;
  const stale = (r: TeenTutorProgressRow) =>
    Date.parse(r.createdAt) < cutoff &&
    (r.inputTokens !== null || r.outputTokens !== null || r.costMicrocents !== null);
  if (supabaseFaceActive()) {
    const rows = (await listAllRows()).filter(stale);
    for (const r of rows) {
      const { error } = await supabaseAdmin()
        .from("teen_tutor_progress")
        .update({ input_tokens: null, output_tokens: null, cost_microcents: null })
        .eq("progress_id", r.progressId);
      if (error) throw new Error(`teen_tutor_progress expiry failed: ${error.message}`);
    }
    return rows.length;
  }
  const shape = await devRead();
  let stripped = 0;
  for (const r of shape.rows) {
    if (stale(r)) {
      r.inputTokens = null;
      r.outputTokens = null;
      r.costMicrocents = null;
      stripped++;
    }
  }
  if (stripped > 0) await devWrite(shape);
  return stripped;
}
