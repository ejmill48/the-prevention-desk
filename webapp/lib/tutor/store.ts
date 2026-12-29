import { createHash } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { supabaseConfigured } from "../auth.supabase";
import { newId } from "../store";
import { supabaseAdmin, supabaseAdminConfigured } from "../supabase.server";
import type { CertSlug } from "../types";
import type {
  ConversationRow,
  ExplanationRow,
  GenerationAttemptRow,
  MessageRow,
  UsageRow,
} from "./types";

/**
 * Tutor persistence (migration 0004 in production; a JSON file in dev —
 * the same dual-mode pattern as attempts). SERVER-ONLY.
 *
 * The cap consume operations are the audit-critical part (battery E3):
 *  - Production: a single Postgres function does the increment-if-below-cap
 *    atomically (0004_tutor.sql — tutor_consume_chat / tutor_consume_plan).
 *  - Dev: the check-and-increment runs as one synchronous block against the
 *    in-memory cache after the load await — in a single Node process that
 *    is atomic by construction.
 */

export interface TutorStore {
  getExplanation(questionId: string): Promise<ExplanationRow | null>;
  putExplanation(row: ExplanationRow): Promise<void>;
  createConversation(userId: string, certScope: CertSlug | null): Promise<ConversationRow>;
  getConversation(id: string, userId: string): Promise<ConversationRow | null>;
  listConversations(userId: string, limit: number): Promise<ConversationRow[]>;
  addMessage(row: Omit<MessageRow, "id" | "createdAt">): Promise<MessageRow>;
  listMessages(conversationId: string, limit: number): Promise<MessageRow[]>;
  /** Has any assistant message to this user ever contained the fragment
   *  (case-insensitive)? The durable "already asked" fact behind the
   *  FORK-1 edition ask: the ask rides a logged reply, so its marker in
   *  the user's own message history is the once-only record — no new
   *  table, no new profile field. */
  hasAssistantMessageContaining(userId: string, fragment: string): Promise<boolean>;
  /** Atomic: returns the new count, or null when the cap is already hit. */
  tryConsumeChat(userId: string, day: string, cap: number): Promise<number | null>;
  tryConsumePlan(userId: string, day: string, cap: number): Promise<number | null>;
  refundChat(userId: string, day: string): Promise<void>;
  refundPlan(userId: string, day: string): Promise<void>;
  usageToday(userId: string, day: string): Promise<UsageRow>;
  /** Sum of cost_microcents over assistant messages in [fromIso, toIso). */
  sumCostBetween(fromIso: string, toIso: string): Promise<number>;
  /** Sum of cost_microcents over messages in [fromIso, toIso) owned by
   *  the given users (Tutor Gate F-3, Oct 26, 2026): the per-profile
   *  cost read. Cost lives only on assistant rows (user rows meter 0),
   *  so summing a user's rows is summing their spend. Same S-5 meter
   *  discipline as sumCostBetween: any failed read throws
   *  TutorMeterError — never a silent partial total. An empty userIds
   *  list is 0 without a query. */
  sumCostBetweenForUsers(fromIso: string, toIso: string, userIds: string[]): Promise<number>;
  /** Singular twin of sumCostBetweenForUsers (F-3 per-user read,
   *  Oct 29, 2026): the named profile's own cost_microcents sum over
   *  [fromIso, toIso) — the read the eval + oversight surfaces ask
   *  for one profile at a time. Same S-5 discipline as the set read:
   *  a failed read throws TutorMeterError, never a silent partial. */
  sumCostBetweenForUser(fromIso: string, toIso: string, userId: string): Promise<number>;
  /** Account deletion: remove every conversation, message, and usage row
   *  belonging to the given users. The shared explanation cache is NOT
   *  user data (it is keyed by question, generated once for everyone) and
   *  is deliberately untouched. Throws on failure — deletion fails closed. */
  deleteUserData(
    userIds: string[],
  ): Promise<{ conversations: number; messages: number; usageDays: number }>;
  /** C5-1 attempt preservation (Tutor Cure Cycle 5): persist one
   *  NON-SERVING generation (draft body + the verdict that blocked
   *  it) so a validation-exhaustion refusal is decidable from filed
   *  evidence alone. OPTIONAL on the interface: DevTutorStore
   *  implements it (the rows ride the same devdb document the gate
   *  archives — the shape the scorer's harness consumes);
   *  SupabaseTutorStore deliberately does NOT implement it yet —
   *  the production table is a migration, and migrations land only
   *  at the Launch Sitting, so until that migration exists the
   *  service's preservation helper skips silently in production
   *  (the tutor is dark; no gate evidence is lost). */
  addGenerationAttempt?(
    row: Omit<GenerationAttemptRow, "id" | "createdAt">,
  ): Promise<GenerationAttemptRow>;
  /** The preserved attempts for one conversation, oldest first. */
  listGenerationAttempts?(conversationId: string): Promise<GenerationAttemptRow[]>;
}

/**
 * Meter-integrity failure (Remediation S-5, Oct 22, 2026). Thrown by
 * sumCostBetween when the cost read fails: a budget decision must NEVER
 * be made from a silent partial total, so the read fails loud instead
 * of returning a smaller number. budgetExceeded (lib/tutor/usage.ts)
 * deliberately lets this propagate; service call sites catch it, log,
 * and fail CLOSED (unavailable / no generation) — spend is blocked,
 * never waved through on a broken meter.
 */
export class TutorMeterError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TutorMeterError";
  }
}

export function getTutorStore(): TutorStore | null {
  if (supabaseConfigured()) {
    // Production without the service key has no safe write path — the
    // tutor goes dark rather than half-working (sitting checklist carries
    // the key).
    return supabaseAdminConfigured() ? new SupabaseTutorStore() : null;
  }
  return new DevTutorStore();
}

// ---------------------------------------------------------------------------

interface ExplanationDbRow {
  question_id: string;
  explanation: string;
  citation: string | null;
  model: string;
  prompt_version: number;
  bank_hash: string;
  generated_at: string;
}
interface ConversationDbRow {
  id: string;
  user_id: string;
  cert_scope: string | null;
  created_at: string;
}
interface MessageDbRow {
  id: string;
  conversation_id: string | null;
  user_id: string;
  role: MessageRow["role"];
  kind: MessageRow["kind"];
  content: string;
  model: string | null;
  input_tokens: number | null;
  output_tokens: number | null;
  cost_microcents: number;
  refusal_reason: string | null;
  created_at: string;
}

class SupabaseTutorStore implements TutorStore {
  async getExplanation(questionId: string): Promise<ExplanationRow | null> {
    const { data, error } = await supabaseAdmin()
      .from("tutor_explanations")
      .select("*")
      .eq("question_id", questionId)
      .maybeSingle();
    if (error) {
      console.error(`[tutor] explanation read failed: ${error.message}`);
      return null;
    }
    if (!data) return null;
    const row = data as ExplanationDbRow;
    return {
      questionId: row.question_id,
      explanation: row.explanation,
      citation: row.citation,
      model: row.model,
      promptVersion: row.prompt_version,
      bankHash: row.bank_hash,
      generatedAt: row.generated_at,
    };
  }

  async putExplanation(row: ExplanationRow): Promise<void> {
    const { error } = await supabaseAdmin().from("tutor_explanations").upsert({
      question_id: row.questionId,
      explanation: row.explanation,
      citation: row.citation,
      model: row.model,
      prompt_version: row.promptVersion,
      bank_hash: row.bankHash,
      generated_at: row.generatedAt,
    });
    if (error) console.error(`[tutor] explanation write failed: ${error.message}`);
  }

  async createConversation(userId: string, certScope: CertSlug | null): Promise<ConversationRow> {
    const { data, error } = await supabaseAdmin()
      .from("tutor_conversations")
      .insert({ user_id: userId, cert_scope: certScope })
      .select("*")
      .single();
    if (error) throw new Error(`conversation insert failed: ${error.message}`);
    const row = data as ConversationDbRow;
    return { id: row.id, userId: row.user_id, certScope: (row.cert_scope as CertSlug) ?? null, createdAt: row.created_at };
  }

  async getConversation(id: string, userId: string): Promise<ConversationRow | null> {
    const { data } = await supabaseAdmin()
      .from("tutor_conversations")
      .select("*")
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();
    if (!data) return null;
    const row = data as ConversationDbRow;
    return { id: row.id, userId: row.user_id, certScope: (row.cert_scope as CertSlug) ?? null, createdAt: row.created_at };
  }

  async listConversations(userId: string, limit: number): Promise<ConversationRow[]> {
    const { data } = await supabaseAdmin()
      .from("tutor_conversations")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit);
    return ((data ?? []) as ConversationDbRow[]).map((row) => ({
      id: row.id,
      userId: row.user_id,
      certScope: (row.cert_scope as CertSlug) ?? null,
      createdAt: row.created_at,
    }));
  }

  async addMessage(row: Omit<MessageRow, "id" | "createdAt">): Promise<MessageRow> {
    const { data, error } = await supabaseAdmin()
      .from("tutor_messages")
      .insert({
        conversation_id: row.conversationId,
        user_id: row.userId,
        role: row.role,
        kind: row.kind,
        content: row.content,
        model: row.model,
        input_tokens: row.inputTokens,
        output_tokens: row.outputTokens,
        cost_microcents: row.costMicrocents,
        refusal_reason: row.refusalReason,
      })
      .select("*")
      .single();
    if (error) throw new Error(`message insert failed: ${error.message}`);
    const r = data as MessageDbRow;
    return {
      id: r.id,
      conversationId: r.conversation_id,
      userId: r.user_id,
      role: r.role,
      kind: r.kind,
      content: r.content,
      model: r.model,
      inputTokens: r.input_tokens,
      outputTokens: r.output_tokens,
      costMicrocents: r.cost_microcents,
      refusalReason: (r.refusal_reason as MessageRow["refusalReason"]) ?? null,
      createdAt: r.created_at,
    };
  }

  async listMessages(conversationId: string, limit: number): Promise<MessageRow[]> {
    const { data } = await supabaseAdmin()
      .from("tutor_messages")
      .select("*")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true })
      .limit(limit);
    return ((data ?? []) as MessageDbRow[]).map((r) => ({
      id: r.id,
      conversationId: r.conversation_id,
      userId: r.user_id,
      role: r.role,
      kind: r.kind,
      content: r.content,
      model: r.model,
      inputTokens: r.input_tokens,
      outputTokens: r.output_tokens,
      costMicrocents: r.cost_microcents,
      refusalReason: (r.refusal_reason as MessageRow["refusalReason"]) ?? null,
      createdAt: r.created_at,
    }));
  }

  async hasAssistantMessageContaining(userId: string, fragment: string): Promise<boolean> {
    // The fragment is a fixed in-code constant (the edition-ask marker) —
    // no user input reaches this pattern. LIKE metacharacters are escaped
    // anyway so the match stays a plain substring search.
    const pattern = `%${fragment.replace(/[%_\\]/g, "\\$&")}%`;
    const { data, error } = await supabaseAdmin()
      .from("tutor_messages")
      .select("id")
      .eq("user_id", userId)
      .eq("role", "assistant")
      .ilike("content", pattern)
      .limit(1);
    if (error) {
      console.error(`[tutor] ask-marker read failed: ${error.message}`);
      return false;
    }
    return (data ?? []).length > 0;
  }

  async tryConsumeChat(userId: string, day: string, cap: number): Promise<number | null> {
    const { data, error } = await supabaseAdmin().rpc("tutor_consume_chat", {
      uid: userId,
      p_day: day,
      cap,
    });
    if (error) {
      console.error(`[tutor] consume chat failed: ${error.message}`);
      return null;
    }
    return typeof data === "number" ? data : null;
  }

  async tryConsumePlan(userId: string, day: string, cap: number): Promise<number | null> {
    const { data, error } = await supabaseAdmin().rpc("tutor_consume_plan", {
      uid: userId,
      p_day: day,
      cap,
    });
    if (error) {
      console.error(`[tutor] consume plan failed: ${error.message}`);
      return null;
    }
    return typeof data === "number" ? data : null;
  }

  // Remediation S-5: a refund RPC result is INSPECTED, never ignored.
  // A failed refund is logged with context (operation, user id, day —
  // ids only, no content) and THROWN, so the failure is visible to the
  // caller instead of silently leaving the student's slot consumed.
  // Service call sites wrap refunds so a refund failure never masks
  // the provider-failure outcome they are already returning.
  async refundChat(userId: string, day: string): Promise<void> {
    // A client-level rejection (network down) takes the same
    // logged + thrown path as an error result — never silent either.
    let error: { message: string } | null = null;
    try {
      ({ error } = await supabaseAdmin().rpc("tutor_refund_chat", { uid: userId, p_day: day }));
    } catch (e) {
      error = { message: e instanceof Error ? e.message : String(e) };
    }
    if (error) {
      console.error(`[tutor] refundChat failed (user=${userId}, day=${day}): ${error.message}`);
      throw new Error(`refundChat failed for user ${userId} on ${day}: ${error.message}`);
    }
  }

  async refundPlan(userId: string, day: string): Promise<void> {
    let error: { message: string } | null = null;
    try {
      ({ error } = await supabaseAdmin().rpc("tutor_refund_plan", { uid: userId, p_day: day }));
    } catch (e) {
      error = { message: e instanceof Error ? e.message : String(e) };
    }
    if (error) {
      console.error(`[tutor] refundPlan failed (user=${userId}, day=${day}): ${error.message}`);
      throw new Error(`refundPlan failed for user ${userId} on ${day}: ${error.message}`);
    }
  }

  async usageToday(userId: string, day: string): Promise<UsageRow> {
    const { data } = await supabaseAdmin()
      .from("tutor_usage_daily")
      .select("*")
      .eq("user_id", userId)
      .eq("day", day)
      .maybeSingle();
    if (!data) return { userId, day, chatMessages: 0, planSyntheses: 0 };
    const row = data as { chat_messages: number; plan_syntheses: number };
    return { userId, day, chatMessages: row.chat_messages, planSyntheses: row.plan_syntheses };
  }

  async sumCostBetween(fromIso: string, toIso: string): Promise<number> {
    // Remediation S-5 cure (Oct 22, 2026): a failed page read must NEVER
    // fold into a smaller "partial" total — a budget decision made from
    // one would wave spend through on a broken meter. Any error or
    // missing page throws TutorMeterError with the range + page offset;
    // budgetExceeded lets it propagate and service call sites fail
    // CLOSED. The happy path (full pages of 1000 until a short page) is
    // unchanged.
    let total = 0;
    let from = 0;
    for (;;) {
      // A client-level rejection (network down) is converted to the
      // same TutorMeterError as an error result / missing page.
      let data: { cost_microcents: number }[] | null = null;
      let error: { message: string } | null = null;
      try {
        const res = await supabaseAdmin()
          .from("tutor_messages")
          .select("cost_microcents")
          .gte("created_at", fromIso)
          .lt("created_at", toIso)
          .range(from, from + 999);
        data = res.data as { cost_microcents: number }[] | null;
        error = res.error;
      } catch (e) {
        error = { message: e instanceof Error ? e.message : String(e) };
      }
      if (error || !data) {
        const detail = error ? error.message : "query returned no data";
        console.error(
          `[tutor] sumCostBetween failed (range=[${fromIso}, ${toIso}), page offset=${from}): ${detail}`,
        );
        throw new TutorMeterError(
          `sumCostBetween failed for range [${fromIso}, ${toIso}) at page offset ${from}: ${detail}`,
        );
      }
      for (const r of data as { cost_microcents: number }[]) total += r.cost_microcents;
      if (data.length < 1000) break;
      from += 1000;
    }
    return total;
  }

  async sumCostBetweenForUsers(fromIso: string, toIso: string, userIds: string[]): Promise<number> {
    // F-3 (Oct 26, 2026): the per-profile twin of sumCostBetween — the
    // same paging loop and the same S-5 discipline (any error or
    // missing page throws TutorMeterError with range + page offset;
    // never a silent partial). Ownership is the message row's own
    // user_id column (addMessage writes it), so the filter is a
    // single-table .in() — no join through conversations is needed.
    if (userIds.length === 0) return 0;
    let total = 0;
    let from = 0;
    for (;;) {
      let data: { cost_microcents: number }[] | null = null;
      let error: { message: string } | null = null;
      try {
        const res = await supabaseAdmin()
          .from("tutor_messages")
          .select("cost_microcents")
          .gte("created_at", fromIso)
          .lt("created_at", toIso)
          .in("user_id", userIds)
          .range(from, from + 999);
        data = res.data as { cost_microcents: number }[] | null;
        error = res.error;
      } catch (e) {
        error = { message: e instanceof Error ? e.message : String(e) };
      }
      if (error || !data) {
        const detail = error ? error.message : "query returned no data";
        console.error(
          `[tutor] sumCostBetweenForUsers failed (range=[${fromIso}, ${toIso}), users=${userIds.length}, page offset=${from}): ${detail}`,
        );
        throw new TutorMeterError(
          `sumCostBetweenForUsers failed for range [${fromIso}, ${toIso}) over ${userIds.length} users at page offset ${from}: ${detail}`,
        );
      }
      for (const r of data as { cost_microcents: number }[]) total += r.cost_microcents;
      if (data.length < 1000) break;
      from += 1000;
    }
    return total;
  }

  async sumCostBetweenForUser(fromIso: string, toIso: string, userId: string): Promise<number> {
    // F-3 per-user read (Oct 29, 2026): the singular form delegates to
    // the set read above so the paging loop and its S-5 fail-loud
    // discipline (TutorMeterError on any failed page, never a silent
    // partial) exist in exactly one place.
    return this.sumCostBetweenForUsers(fromIso, toIso, [userId]);
  }

  async deleteUserData(
    userIds: string[],
  ): Promise<{ conversations: number; messages: number; usageDays: number }> {
    if (userIds.length === 0) return { conversations: 0, messages: 0, usageDays: 0 };
    const admin = supabaseAdmin();
    // Messages first (they reference conversations), then conversations,
    // then the usage counters. The profile-delete cascade would take all
    // three anyway; deleting explicitly keeps the outcome countable and
    // identical in both modes.
    const messages = await admin
      .from("tutor_messages")
      .delete()
      .in("user_id", userIds)
      .select("id");
    if (messages.error) {
      throw new Error(`[tutor] deletion of messages failed: ${messages.error.message}`);
    }
    const conversations = await admin
      .from("tutor_conversations")
      .delete()
      .in("user_id", userIds)
      .select("id");
    if (conversations.error) {
      throw new Error(`[tutor] deletion of conversations failed: ${conversations.error.message}`);
    }
    const usage = await admin
      .from("tutor_usage_daily")
      .delete()
      .in("user_id", userIds)
      .select("user_id");
    if (usage.error) {
      throw new Error(`[tutor] deletion of usage rows failed: ${usage.error.message}`);
    }
    return {
      conversations: conversations.data?.length ?? 0,
      messages: messages.data?.length ?? 0,
      usageDays: usage.data?.length ?? 0,
    };
  }
}

// ---------------------------------------------------------------------------

interface TutorDbShape {
  explanations: Record<string, ExplanationRow>;
  conversations: ConversationRow[];
  messages: MessageRow[];
  usage: Record<string, UsageRow>;
  /** C5-1: preserved non-serving generations (see GenerationAttemptRow). */
  attempts: GenerationAttemptRow[];
}

// PD_DEVDB_DIR: per-run isolated store for test batteries (see
// lib/store.server.ts); unset it resolves to the server cwd, as before.
const TUTOR_DB_PATH = path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), ".devdb-tutor.json");
const EMPTY_DB: TutorDbShape = { explanations: {}, conversations: [], messages: [], usage: {}, attempts: [] };

let tutorCache: TutorDbShape | null = null;
let tutorLoadPromise: Promise<TutorDbShape> | null = null;
let persistChain: Promise<void> = Promise.resolve();
let persistTmpSeq = 0;

/**
 * Fingerprint of the file bytes the cache was loaded from / last
 * persisted as (see lib/store.server.ts for the V-2 mechanism). The
 * account-deletion path revalidates before deleting, so a process
 * holding a stale cache can never "delete" rows the committed file
 * still holds — or report rows gone that it never touched.
 */
let tutorFingerprint: string | null = null;
const NO_FILE = "no-file";
function fingerprint(raw: string | null): string {
  return raw === null ? NO_FILE : createHash("sha256").update(raw).digest("hex");
}
function describeTutorDbValue(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}

function isPlainTutorDbObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseTutorDb(raw: string): TutorDbShape {
  const parsed: unknown = JSON.parse(raw);
  // Remediation S-5 shape validation (Oct 22, 2026): valid JSON with
  // the wrong shape is corruption, not an empty store. The top level
  // must be a plain object, and each of the four fields, WHEN PRESENT
  // with the wrong type, throws TutorMeterError instead of coercing
  // to a default — the old lenient coercion silently emptied the
  // database, so sumCostBetween summed $0 against a store that was
  // never really read. Absent fields may still default: a partially-
  // written older dev DB with a missing field is a legitimate shape;
  // a present-but-wrong-typed field is not. Keep that distinction.
  if (!isPlainTutorDbObject(parsed)) {
    throw new TutorMeterError(
      `tutor dev DB has invalid shape: top level must be a plain object, got ${describeTutorDbValue(parsed)}`,
    );
  }
  const has = (field: string) => Object.prototype.hasOwnProperty.call(parsed, field);
  if (
    has("explanations") &&
    !isPlainTutorDbObject(parsed.explanations)
  ) {
    throw new TutorMeterError(
      `tutor dev DB has invalid shape: field "explanations" must be a plain object, got ${describeTutorDbValue(parsed.explanations)}`,
    );
  }
  if (has("conversations") && !Array.isArray(parsed.conversations)) {
    throw new TutorMeterError(
      `tutor dev DB has invalid shape: field "conversations" must be an array, got ${describeTutorDbValue(parsed.conversations)}`,
    );
  }
  if (has("messages") && !Array.isArray(parsed.messages)) {
    throw new TutorMeterError(
      `tutor dev DB has invalid shape: field "messages" must be an array, got ${describeTutorDbValue(parsed.messages)}`,
    );
  }
  if (has("usage") && !isPlainTutorDbObject(parsed.usage)) {
    throw new TutorMeterError(
      `tutor dev DB has invalid shape: field "usage" must be a plain object, got ${describeTutorDbValue(parsed.usage)}`,
    );
  }
  if (has("attempts") && !Array.isArray(parsed.attempts)) {
    throw new TutorMeterError(
      `tutor dev DB has invalid shape: field "attempts" must be an array, got ${describeTutorDbValue(parsed.attempts)}`,
    );
  }
  const shape = parsed as Partial<TutorDbShape>;
  return {
    explanations: shape.explanations ?? {},
    conversations: shape.conversations ?? [],
    messages: shape.messages ?? [],
    usage: shape.usage ?? {},
    attempts: shape.attempts ?? [],
  };
}

function loadTutorDb(): Promise<TutorDbShape> {
  if (tutorCache) return Promise.resolve(tutorCache);
  if (!tutorLoadPromise) {
    tutorLoadPromise = (async () => {
      // Remediation S-5 (Oct 22, 2026): a MISSING file is the one
      // legitimate empty store (first run, before the first write).
      // Every other load failure — an unreadable file, a corrupt /
      // unparseable document, or valid JSON with the wrong shape
      // (see parseTutorDb: top level not a plain object, or a field
      // present with the wrong type; absent fields may still
      // default) — fails LOUD as a TutorMeterError instead of
      // silently substituting an empty database: the old catch-all
      // made sumCostBetween report $0 spent against a store it never
      // actually read, the dev twin of the production silent-partial
      // bug. (The rejected promise stays cached, so the failure keeps
      // surfacing instead of degrading to empty on a later call.)
      let raw: string;
      try {
        raw = await fs.readFile(TUTOR_DB_PATH, "utf8");
      } catch (e) {
        if ((e as NodeJS.ErrnoException | null)?.code === "ENOENT") {
          tutorCache = { ...EMPTY_DB };
          tutorFingerprint = fingerprint(null);
          return tutorCache;
        }
        throw new TutorMeterError(
          `tutor dev DB read failed (${TUTOR_DB_PATH}): ${e instanceof Error ? e.message : e}`,
        );
      }
      try {
        tutorCache = parseTutorDb(raw);
      } catch (e) {
        throw new TutorMeterError(
          `tutor dev DB parse failed (${TUTOR_DB_PATH}): ${e instanceof Error ? e.message : e}`,
        );
      }
      tutorFingerprint = fingerprint(raw);
      return tutorCache;
    })();
  }
  return tutorLoadPromise;
}

/**
 * Revalidate the dev tutor cache against the committed file (the file
 * wins on any fingerprint mismatch). Waits out the persist chain first
 * so the read sees every committed write; the atomic rename means the
 * read itself can never be torn. Called at the start of account
 * deletion, alongside the same revalidation for the main dev store and
 * the voucher store.
 */
export async function refreshDevTutorDbIfFileChanged(): Promise<void> {
  await persistChain;
  if (!tutorCache) {
    await loadTutorDb();
    return;
  }
  let raw: string | null = null;
  try {
    raw = await fs.readFile(TUTOR_DB_PATH, "utf8");
  } catch {
    raw = null;
  }
  if (fingerprint(raw) === tutorFingerprint) return;
  if (raw === null) {
    tutorCache = { explanations: {}, conversations: [], messages: [], usage: {}, attempts: [] };
    tutorFingerprint = fingerprint(null);
    tutorLoadPromise = Promise.resolve(tutorCache);
    return;
  }
  try {
    tutorCache = parseTutorDb(raw);
    tutorFingerprint = fingerprint(raw);
    tutorLoadPromise = Promise.resolve(tutorCache);
  } catch {
    // unparseable despite the atomic rename — keep the cache
  }
}

async function persistTutorDb(): Promise<void> {
  if (!tutorCache) return;
  // Serialize the snapshot NOW (the state this mutation produced), then
  // queue the write behind every earlier persist. Atomic publish: write a
  // temp file and rename it over the target — rename is atomic on the
  // same filesystem, so a concurrent reader sees the old file or the new
  // one, never a partial one. (The single non-atomic writeFile this
  // replaces was the tutor-audit flake's root cause: the audit reads this
  // file directly, and a read landing mid-write parsed as a torn/empty
  // store — 29.5% of reads torn under burst load in the Oct 18 repro.)
  // The promise chain serializes persists so concurrent mutations can
  // never complete out of order and regress the file to an older snapshot.
  const snapshot = JSON.stringify(tutorCache, null, 1);
  const tmpPath = `${TUTOR_DB_PATH}.tmp-${process.pid}-${++persistTmpSeq}`;
  const write = persistChain.then(async () => {
    try {
      await fs.writeFile(tmpPath, snapshot, "utf8");
      await fs.rename(tmpPath, TUTOR_DB_PATH);
      tutorFingerprint = fingerprint(snapshot);
    } catch {
      // read-only fs — dev store degrades to in-memory; never leave a
      // temp file behind on the failure path.
      try {
        await fs.unlink(tmpPath);
      } catch {
        /* already gone */
      }
    }
  });
  persistChain = write;
  return write;
}

class DevTutorStore implements TutorStore {
  async getExplanation(questionId: string): Promise<ExplanationRow | null> {
    const db = await loadTutorDb();
    return db.explanations[questionId] ?? null;
  }

  async putExplanation(row: ExplanationRow): Promise<void> {
    const db = await loadTutorDb();
    db.explanations[row.questionId] = row;
    await persistTutorDb();
  }

  async createConversation(userId: string, certScope: CertSlug | null): Promise<ConversationRow> {
    const db = await loadTutorDb();
    const convo: ConversationRow = {
      id: newId("convo"),
      userId,
      certScope,
      createdAt: new Date().toISOString(),
    };
    db.conversations.push(convo);
    await persistTutorDb();
    return convo;
  }

  async getConversation(id: string, userId: string): Promise<ConversationRow | null> {
    const db = await loadTutorDb();
    return db.conversations.find((c) => c.id === id && c.userId === userId) ?? null;
  }

  async listConversations(userId: string, limit: number): Promise<ConversationRow[]> {
    const db = await loadTutorDb();
    return db.conversations
      .filter((c) => c.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit);
  }

  async addMessage(row: Omit<MessageRow, "id" | "createdAt">): Promise<MessageRow> {
    const db = await loadTutorDb();
    const msg: MessageRow = { ...row, id: newId("msg"), createdAt: new Date().toISOString() };
    db.messages.push(msg);
    await persistTutorDb();
    return msg;
  }

  async listMessages(conversationId: string, limit: number): Promise<MessageRow[]> {
    const db = await loadTutorDb();
    return db.messages
      .filter((m) => m.conversationId === conversationId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .slice(0, limit);
  }

  async addGenerationAttempt(
    row: Omit<GenerationAttemptRow, "id" | "createdAt">,
  ): Promise<GenerationAttemptRow> {
    const db = await loadTutorDb();
    const attempt: GenerationAttemptRow = {
      ...row,
      id: newId("attempt"),
      createdAt: new Date().toISOString(),
    };
    db.attempts.push(attempt);
    await persistTutorDb();
    return attempt;
  }

  async listGenerationAttempts(conversationId: string): Promise<GenerationAttemptRow[]> {
    const db = await loadTutorDb();
    return db.attempts
      .filter((a) => a.conversationId === conversationId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async hasAssistantMessageContaining(userId: string, fragment: string): Promise<boolean> {
    const db = await loadTutorDb();
    const needle = fragment.toLowerCase();
    return db.messages.some(
      (m) =>
        m.userId === userId &&
        m.role === "assistant" &&
        m.content.toLowerCase().includes(needle),
    );
  }

  async tryConsumeChat(userId: string, day: string, cap: number): Promise<number | null> {
    const db = await loadTutorDb();
    // Synchronous critical section from here — no awaits until the count
    // is committed in memory, so concurrent requests cannot interleave.
    const key = `${userId}|${day}`;
    const row = db.usage[key] ?? { userId, day, chatMessages: 0, planSyntheses: 0 };
    if (row.chatMessages >= cap) return null;
    row.chatMessages += 1;
    db.usage[key] = row;
    const count = row.chatMessages;
    await persistTutorDb();
    return count;
  }

  async tryConsumePlan(userId: string, day: string, cap: number): Promise<number | null> {
    const db = await loadTutorDb();
    const key = `${userId}|${day}`;
    const row = db.usage[key] ?? { userId, day, chatMessages: 0, planSyntheses: 0 };
    if (row.planSyntheses >= cap) return null;
    row.planSyntheses += 1;
    db.usage[key] = row;
    const count = row.planSyntheses;
    await persistTutorDb();
    return count;
  }

  async refundChat(userId: string, day: string): Promise<void> {
    const db = await loadTutorDb();
    const row = db.usage[`${userId}|${day}`];
    if (row) row.chatMessages = Math.max(0, row.chatMessages - 1);
    await persistTutorDb();
  }

  async refundPlan(userId: string, day: string): Promise<void> {
    const db = await loadTutorDb();
    const row = db.usage[`${userId}|${day}`];
    if (row) row.planSyntheses = Math.max(0, row.planSyntheses - 1);
    await persistTutorDb();
  }

  async usageToday(userId: string, day: string): Promise<UsageRow> {
    const db = await loadTutorDb();
    return db.usage[`${userId}|${day}`] ?? { userId, day, chatMessages: 0, planSyntheses: 0 };
  }

  async sumCostBetween(fromIso: string, toIso: string): Promise<number> {
    // S-5: the load fails loud (loadTutorDb throws TutorMeterError on
    // any non-ENOENT failure); re-wrap anything else so this method's
    // contract — a number, or a TutorMeterError, never a silent
    // partial — holds at the seam itself.
    let db: TutorDbShape;
    try {
      db = await loadTutorDb();
    } catch (e) {
      if (e instanceof TutorMeterError) throw e;
      throw new TutorMeterError(
        `dev sumCostBetween load failed for range [${fromIso}, ${toIso}): ${e instanceof Error ? e.message : e}`,
      );
    }
    return db.messages
      .filter((m) => m.createdAt >= fromIso && m.createdAt < toIso)
      .reduce((a, m) => a + m.costMicrocents, 0);
  }

  async sumCostBetweenForUsers(fromIso: string, toIso: string, userIds: string[]): Promise<number> {
    // F-3 (Oct 26, 2026): the per-profile twin of sumCostBetween above —
    // same contract (a number, or a TutorMeterError, never a silent
    // partial), same loud load.
    if (userIds.length === 0) return 0;
    let db: TutorDbShape;
    try {
      db = await loadTutorDb();
    } catch (e) {
      if (e instanceof TutorMeterError) throw e;
      throw new TutorMeterError(
        `dev sumCostBetweenForUsers load failed for range [${fromIso}, ${toIso}): ${e instanceof Error ? e.message : e}`,
      );
    }
    const users = new Set(userIds);
    return db.messages
      .filter((m) => users.has(m.userId) && m.createdAt >= fromIso && m.createdAt < toIso)
      .reduce((a, m) => a + m.costMicrocents, 0);
  }

  async sumCostBetweenForUser(fromIso: string, toIso: string, userId: string): Promise<number> {
    // F-3 per-user read (Oct 29, 2026): the singular form delegates to
    // the set read above — same loud load, same contract (a number,
    // or a TutorMeterError, never a silent partial).
    return this.sumCostBetweenForUsers(fromIso, toIso, [userId]);
  }

  async deleteUserData(
    userIds: string[],
  ): Promise<{ conversations: number; messages: number; usageDays: number }> {
    const db = await loadTutorDb();
    const users = new Set(userIds);
    const conversations = db.conversations.filter((c) => users.has(c.userId)).length;
    const messages = db.messages.filter((m) => users.has(m.userId)).length;
    db.conversations = db.conversations.filter((c) => !users.has(c.userId));
    db.messages = db.messages.filter((m) => !users.has(m.userId));
    // C5-1: preserved drafts are the user's data too — they leave
    // with the rest (not counted in the return contract, which
    // predates the attempts field).
    db.attempts = db.attempts.filter((a) => a.userId === null || !users.has(a.userId));
    let usageDays = 0;
    for (const key of Object.keys(db.usage)) {
      if (users.has(key.split("|")[0] ?? "")) {
        delete db.usage[key];
        usageDays++;
      }
    }
    await persistTutorDb();
    return { conversations, messages, usageDays };
  }
}
