import type { SessionUser } from "./types";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { DevFileStore } from "./store.server";
import {
  MISS_JOURNAL_SESSION_CAP,
  missCauseLabel,
  missJournalRetryDueAt,
  type MissJournalEntry,
  type ParsedMissJournalEntry,
} from "./miss-journal";

/**
 * SERVER-ONLY miss-journal seam (Hour 111) — the journal's ONLY
 * read/write path, behind /api/miss-journal. The vocabulary, the
 * parser, and the derivations live in lib/miss-journal.ts; this
 * seam owns owner derivation, persistence, and the projections.
 *
 * PRIVACY ABSOLUTE (ruling 5) is enforced here, mechanically:
 *  - Every verb is keyed by the session user's id, derived by the
 *    route from the access seam — a request body can never name
 *    an owner (the parser in lib/miss-journal.ts builds its record
 *    from an allowlist that has no owner field).
 *  - The store's only read is one owner's rows (the dev store has
 *    deliberately no all-owners list verb); the Supabase read is
 *    filtered by owner_id the same way.
 *  - ownerId is PROJECTED OFF every entry before it leaves this
 *    seam: the field exists on the stored record so the seam can
 *    filter by it, and it is never rendered, never returned.
 *  - Nothing here logs entry text — failure logs carry the user
 *    id and the error message only (the career seam's discipline).
 *  - Journal content never enters the tutor corpus: no verb in
 *    this seam writes anywhere but the journal's own store.
 *
 * Backends, the house pattern (career.server.ts):
 *  - Dev (Supabase not configured): the JSON file store
 *    (lib/store.server.ts) — its insert performs the session-cap
 *    count check in-process, the twin of migration 0065's BEFORE
 *    INSERT trigger; a capped insert returns null and writes
 *    nothing.
 *  - Production: public.miss_journal_entries (migration 0065),
 *    service role; rows keyed by owner_id text (the account
 *    purge's attested surface). MIGRATION 0065 IS NOT IN THIS
 *    TREE — until it applies, every production call fails soft:
 *    reads and writes report UNAVAILABLE, so the routes answer
 *    503 and the faces show their honest not-open state. Nothing
 *    here throws into a route, and no failure is ever dressed as
 *    an empty journal or a landed save.
 */

export type MissJournalRead =
  | { ok: true; entries: Array<Omit<MissJournalEntry, "ownerId">> }
  | { ok: false };

export type MissJournalCreate =
  | { ok: true; entry: Omit<MissJournalEntry, "ownerId"> }
  | { ok: false; reason: "capped" | "unavailable" };

export type MissJournalEntryAct =
  | { ok: true; entry: Omit<MissJournalEntry, "ownerId"> }
  | { ok: false; reason: "missing" | "unavailable" };

export type MissJournalDelete =
  | { ok: true; removed: boolean }
  | { ok: false };

function project(entry: MissJournalEntry): Omit<MissJournalEntry, "ownerId"> {
  const { ownerId, ...rest } = entry;
  void ownerId; // the field is the seam's filter key — projected off, never returned
  return rest;
}

function noAdmin(what: string): void {
  console.error(`[miss-journal] SUPABASE_SERVICE_ROLE_KEY unset — ${what} unavailable.`);
}

/* The row shape the seam reads back from migration 0065's table:
 * the stored record's fields, snake_cased, with the two composite
 * fields (item_ref, retry) as jsonb. A row that does not carry the
 * full shape is not served — the seam drops it rather than dress a
 * partial row as a journal entry. */
function rowToEntry(row: Record<string, unknown>): MissJournalEntry | null {
  const itemRef = row.item_ref as MissJournalEntry["itemRef"] | null;
  const retry = row.retry as MissJournalEntry["retry"] | null;
  if (
    typeof row.id !== "string" ||
    typeof row.owner_id !== "string" ||
    typeof row.session_id !== "string" ||
    typeof row.cert !== "string" ||
    typeof row.mode !== "string" ||
    typeof row.thought !== "string" ||
    typeof row.cause_id !== "string" ||
    typeof row.cause_label !== "string" ||
    typeof row.fix !== "string" ||
    typeof row.created_at !== "string" ||
    !itemRef ||
    typeof itemRef !== "object" ||
    !retry ||
    typeof retry !== "object" ||
    typeof retry.dueAt !== "string" ||
    !Array.isArray(retry.history)
  ) {
    return null;
  }
  return {
    id: row.id,
    ownerId: row.owner_id,
    sessionId: row.session_id,
    cert: row.cert as MissJournalEntry["cert"],
    mode: row.mode as MissJournalEntry["mode"],
    itemRef,
    thought: row.thought,
    causeId: row.cause_id as MissJournalEntry["causeId"],
    causeLabel: row.cause_label,
    pairA: typeof row.pair_a === "string" ? row.pair_a : null,
    pairB: typeof row.pair_b === "string" ? row.pair_b : null,
    fix: row.fix,
    createdAt: row.created_at,
    retry,
  };
}

/* Reads ------------------------------------------------------------------ */

/** The owner's own entries, oldest first (the store's order).
 *  { ok: false } is UNAVAILABLE — never an empty journal. */
export async function listMissJournalEntries(user: SessionUser): Promise<MissJournalRead> {
  try {
    if (!supabaseConfigured()) {
      const rows = await new DevFileStore().listMissJournalEntries(user.id);
      return { ok: true, entries: rows.map(project) };
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("journal read");
      return { ok: false };
    }
    const { data, error } = await supabaseAdmin()
      .from("miss_journal_entries")
      .select("*")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: true });
    if (error) {
      console.error(`[miss-journal] read failed for ${user.id}: ${error.message}`);
      return { ok: false };
    }
    const entries: MissJournalEntry[] = [];
    for (const row of (data ?? []) as Array<Record<string, unknown>>) {
      const entry = rowToEntry(row);
      if (entry) entries.push(entry);
    }
    return { ok: true, entries: entries.map(project) };
  } catch (e) {
    console.error(
      `[miss-journal] read failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`,
    );
    return { ok: false };
  }
}

/* Create ----------------------------------------------------------------- */

/** File one entry for the owner. The session cap is a HARD RULE:
 *  at the cap the answer is "capped" and NOTHING is written (the
 *  dev store enforces it in its insert; the production path counts
 *  first and 0065's trigger is the backstop of record). */
export async function createMissJournalEntry(
  user: SessionUser,
  parsed: ParsedMissJournalEntry,
): Promise<MissJournalCreate> {
  const causeLabel = missCauseLabel(parsed.causeId);
  try {
    if (!supabaseConfigured()) {
      const record = await new DevFileStore().insertMissJournalEntry({
        ownerId: user.id,
        sessionId: parsed.sessionId,
        cert: parsed.cert,
        mode: parsed.mode,
        itemRef: parsed.itemRef,
        thought: parsed.thought,
        causeId: parsed.causeId,
        causeLabel,
        pairA: parsed.pairA,
        pairB: parsed.pairB,
        fix: parsed.fix,
        // The store stamps createdAt and derives dueAt from the
        // (empty) history via missJournalRetryDueAt.
        retry: { history: [], dueAt: "" },
      });
      if (!record) return { ok: false, reason: "capped" };
      return { ok: true, entry: project(record) };
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("journal create");
      return { ok: false, reason: "unavailable" };
    }
    const admin = supabaseAdmin();
    const standing = await admin
      .from("miss_journal_entries")
      .select("id", { count: "exact", head: true })
      .eq("owner_id", user.id)
      .eq("session_id", parsed.sessionId);
    if (standing.error) {
      console.error(`[miss-journal] cap count failed for ${user.id}: ${standing.error.message}`);
      return { ok: false, reason: "unavailable" };
    }
    if ((standing.count ?? 0) >= MISS_JOURNAL_SESSION_CAP) {
      return { ok: false, reason: "capped" };
    }
    const createdAt = new Date().toISOString();
    const { data, error } = await admin
      .from("miss_journal_entries")
      .insert({
        owner_id: user.id,
        session_id: parsed.sessionId,
        cert: parsed.cert,
        mode: parsed.mode,
        item_ref: parsed.itemRef,
        thought: parsed.thought,
        cause_id: parsed.causeId,
        cause_label: causeLabel,
        pair_a: parsed.pairA,
        pair_b: parsed.pairB,
        fix: parsed.fix,
        created_at: createdAt,
        retry: { history: [], dueAt: missJournalRetryDueAt(createdAt, []) },
      })
      .select("*")
      .single();
    if (error) {
      console.error(`[miss-journal] create failed for ${user.id}: ${error.message}`);
      return { ok: false, reason: "unavailable" };
    }
    const entry = rowToEntry(data as Record<string, unknown>);
    if (!entry) return { ok: false, reason: "unavailable" };
    return { ok: true, entry: project(entry) };
  } catch (e) {
    console.error(
      `[miss-journal] create failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`,
    );
    return { ok: false, reason: "unavailable" };
  }
}

/* Entry acts --------------------------------------------------------------- */

/** Remove one of the owner's own entries. A foreign or unknown id
 *  removes nothing ({ ok: true, removed: false }) — the route
 *  answers 404; the seam never confirms another owner's row exists. */
export async function deleteMissJournalEntry(
  user: SessionUser,
  id: string,
): Promise<MissJournalDelete> {
  try {
    if (!supabaseConfigured()) {
      const removed = await new DevFileStore().deleteMissJournalEntry(id, user.id);
      return { ok: true, removed };
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("journal delete");
      return { ok: false };
    }
    const { data, error } = await supabaseAdmin()
      .from("miss_journal_entries")
      .delete()
      .eq("id", id)
      .eq("owner_id", user.id)
      .select("id");
    if (error) {
      console.error(`[miss-journal] delete failed for ${user.id}: ${error.message}`);
      return { ok: false };
    }
    return { ok: true, removed: (data ?? []).length > 0 };
  } catch (e) {
    console.error(
      `[miss-journal] delete failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`,
    );
    return { ok: false };
  }
}

/** Append the member's own retry outcome (held / still shaky) to
 *  one of their entries and re-derive its due moment by the single
 *  rule in lib/miss-journal.ts. Append-only: history is never
 *  rewritten, only extended. */
export async function appendMissJournalRetry(
  user: SessionUser,
  id: string,
  held: boolean,
): Promise<MissJournalEntryAct> {
  try {
    if (!supabaseConfigured()) {
      const store = new DevFileStore();
      const mine = await store.listMissJournalEntries(user.id);
      const entry = mine.find((e) => e.id === id);
      if (!entry) return { ok: false, reason: "missing" };
      const history = [...entry.retry.history, { at: new Date().toISOString(), held }];
      const updated = await store.updateMissJournalEntry(id, {
        retry: { history, dueAt: missJournalRetryDueAt(entry.createdAt, history) },
      });
      if (!updated) return { ok: false, reason: "missing" };
      return { ok: true, entry: project(updated) };
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("journal retry");
      return { ok: false, reason: "unavailable" };
    }
    const admin = supabaseAdmin();
    const { data: rows, error: readError } = await admin
      .from("miss_journal_entries")
      .select("*")
      .eq("id", id)
      .eq("owner_id", user.id);
    if (readError) {
      console.error(`[miss-journal] retry read failed for ${user.id}: ${readError.message}`);
      return { ok: false, reason: "unavailable" };
    }
    const entry = rows && rows.length > 0 ? rowToEntry(rows[0] as Record<string, unknown>) : null;
    if (!entry) return { ok: false, reason: "missing" };
    const history = [...entry.retry.history, { at: new Date().toISOString(), held }];
    const retry = { history, dueAt: missJournalRetryDueAt(entry.createdAt, history) };
    const { data, error } = await admin
      .from("miss_journal_entries")
      .update({ retry })
      .eq("id", id)
      .eq("owner_id", user.id)
      .select("*")
      .single();
    if (error) {
      console.error(`[miss-journal] retry failed for ${user.id}: ${error.message}`);
      return { ok: false, reason: "unavailable" };
    }
    const updated = rowToEntry(data as Record<string, unknown>);
    if (!updated) return { ok: false, reason: "unavailable" };
    return { ok: true, entry: project(updated) };
  } catch (e) {
    console.error(
      `[miss-journal] retry failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`,
    );
    return { ok: false, reason: "unavailable" };
  }
}
