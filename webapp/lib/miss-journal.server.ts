import { supabaseConfigured } from "./auth.supabase";
import { getServerAccess } from "./entitlements.server";
import { newId } from "./store";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { DevFileStore } from "./store.server";
import {
  MISS_JOURNAL_SESSION_CAP,
  missCauseLabel,
  missJournalRetryDueAt,
  type MissJournalEntry,
  type MissJournalRetryOutcome,
  type ParsedMissJournalEntry,
} from "./miss-journal";
import type { SessionUser } from "./types";

/**
 * SERVER-ONLY — the miss journal's ONE seam (Hour 111, ruled
 * whole Nov 3, 2026; build spec: files/Miss Journal - Build Spec
 * (P2 GAP a) - 2026-11-03.md). Every journal read and write in
 * the estate passes through this module, and every function in
 * it resolves the session via getServerAccess() and derives the
 * owner from the SESSION's account id — an owner id is never
 * accepted from the client, a request body, or a query string.
 * Every read and write filters ownerId = the session account id;
 * there is no code path that reads another owner's rows,
 * including by entry id (a foreign id answers as not-found).
 *
 * PRIVACY ABSOLUTE (ruling 5) is structural here, not promised:
 *  - The only reader is the owner's own session. There is no
 *    public projection (no second audience exists to protect the
 *    data FROM — there is no second audience at all), no admin
 *    face, no triage, no support view, no owner-comp read.
 *  - No module in the tutor, corpus, cohort, analytics, or
 *    grading families imports this seam (the §3.4 fence: journal
 *    content never enters the tutor's corpus inputs, so the
 *    configFingerprint stays byte-identical with entries
 *    standing — QA proves it by grep + fingerprint).
 *  - The pattern view's counts are computed on read from the
 *    owner's own rows (lib/miss-journal.ts) and never stored,
 *    logged, or shipped.
 *
 * Production: public.miss_journal_entries (migration 0065),
 * service role only (RLS enabled, no policies — the 0063
 * posture). Dev: the file store's missJournalEntries collection.
 *
 * THE APPLICATION OF 0065 IS OWED. The migration stands
 * STAGED-NOT-APPLIED (it applies at the Launch Sitting with the
 * staged set), so in a production-shaped environment the table
 * does not exist yet and every store call fails. THE FAIL-SAFE
 * POSTURE, by surface:
 *  - CREATES refuse honestly: the create answers 503 — "the
 *    journal isn't open yet; nothing was recorded." Never a
 *    fake success, never a silent drop.
 *  - READS report the store unavailable: the journal face
 *    renders its honest unavailable state rather than an
 *    empty-journal impostor (an empty journal and a missing
 *    store are different facts, and the face says which).
 *  - ACTS on an entry (retry · delete) answer 503 likewise.
 *
 * THE CAP, TWICE (§4 of the spec): this seam counts the owner's
 * standing entries for the session before inserting and refuses
 * at the cap with the standing count; migration 0065's BEFORE
 * INSERT trigger enforces the same count at the database (a
 * trigger refusal surfaces here as an insert error, re-counted
 * and answered as the same cap refusal); the dev store's insert
 * helper performs the count in-process. Deleting an entry frees
 * its slot — the cap counts standing entries.
 *
 * ACCOUNT DELETION PURGES the journal whole (both backends,
 * every row, no anonymized retention — lib/account.server.ts;
 * the report carries a count only).
 */

const TABLE = "miss_journal_entries";

/* The session ---------------------------------------------------------------- */

/** The journal's session gate: any signed-in member (the journal
 *  is open to every signed-in account, free included — P2's loop
 *  is the free loop too, and no ruling tiers this feature).
 *  Fails closed: any resolution error answers null. */
export async function missJournalUser(): Promise<SessionUser | null> {
  try {
    const access = await getServerAccess();
    return access.user ?? null;
  } catch {
    return null;
  }
}

/* Supabase row mapping --------------------------------------------------------- */

interface EntryRow {
  id: string;
  owner_id: string;
  session_id: string;
  cert: string;
  mode: string;
  item_ref: MissJournalEntry["itemRef"];
  thought: string;
  cause_id: string;
  cause_label: string;
  pair_a: string | null;
  pair_b: string | null;
  fix: string;
  retry_history: MissJournalRetryOutcome[] | null;
  created_at: string;
}

/** The one normalization every read passes through: the retry
 *  due moment is DERIVED from createdAt + history by the
 *  vocabulary's single rule — never trusted from storage — so
 *  both backends read identically. */
function normalizeEntry(e: MissJournalEntry): MissJournalEntry {
  const history = Array.isArray(e.retry?.history) ? e.retry.history : [];
  return {
    ...e,
    retry: { history, dueAt: missJournalRetryDueAt(e.createdAt, history) },
  };
}

function rowToRecord(r: EntryRow): MissJournalEntry {
  return normalizeEntry({
    id: r.id,
    ownerId: r.owner_id,
    sessionId: r.session_id,
    cert: r.cert as MissJournalEntry["cert"],
    mode: r.mode as MissJournalEntry["mode"],
    itemRef: r.item_ref,
    thought: r.thought,
    causeId: r.cause_id as MissJournalEntry["causeId"],
    causeLabel: r.cause_label,
    pairA: r.pair_a,
    pairB: r.pair_b,
    fix: r.fix,
    createdAt: r.created_at,
    retry: { history: r.retry_history ?? [], dueAt: r.created_at },
  });
}

/* Store verbs ------------------------------------------------------------------ */

/** The owner's own entries, oldest first — or NULL when the
 *  production store is unavailable (0065 unapplied / admin
 *  unconfigured). The null is load-bearing: creates treat it as
 *  "refuse honestly," reads as "store unavailable," never as an
 *  empty journal. There is deliberately no all-owners read. */
export async function loadOwnMissJournalEntries(
  ownerId: string,
): Promise<MissJournalEntry[] | null> {
  try {
    if (!supabaseConfigured()) {
      const rows = await new DevFileStore().listMissJournalEntries(ownerId);
      return rows.map(normalizeEntry);
    }
    if (!supabaseAdminConfigured()) {
      console.error("[miss-journal] SUPABASE_SERVICE_ROLE_KEY unset — journal store unavailable.");
      return null;
    }
    const { data, error } = await supabaseAdmin()
      .from(TABLE)
      .select("*")
      .eq("owner_id", ownerId)
      .order("created_at", { ascending: true });
    if (error) {
      console.error(`[miss-journal] entry read failed: ${error.message}`);
      return null;
    }
    return ((data ?? []) as EntryRow[]).map(rowToRecord);
  } catch (e) {
    console.error(`[miss-journal] entry read failed: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

function standingFor(
  entries: MissJournalEntry[],
  sessionId: string,
): number {
  return entries.filter((e) => e.sessionId === sessionId).length;
}

/* Create ----------------------------------------------------------------------- */

export type CreateMissJournalResult =
  | { kind: "created"; entry: MissJournalEntry }
  | { kind: "capped"; standing: number }
  | { kind: "unavailable" };

export async function createMissJournalEntry(
  ownerId: string,
  parsed: ParsedMissJournalEntry,
): Promise<CreateMissJournalResult> {
  const existing = await loadOwnMissJournalEntries(ownerId);
  if (existing === null) return { kind: "unavailable" };
  const standing = standingFor(existing, parsed.sessionId);
  if (standing >= MISS_JOURNAL_SESSION_CAP) return { kind: "capped", standing };

  const base: Omit<MissJournalEntry, "id" | "createdAt"> = {
    ownerId,
    sessionId: parsed.sessionId,
    cert: parsed.cert,
    mode: parsed.mode,
    itemRef: parsed.itemRef,
    thought: parsed.thought,
    causeId: parsed.causeId,
    causeLabel: missCauseLabel(parsed.causeId),
    pairA: parsed.pairA,
    pairB: parsed.pairB,
    fix: parsed.fix,
    retry: { history: [], dueAt: new Date(Date.now()).toISOString() },
  };

  try {
    if (!supabaseConfigured()) {
      const record = await new DevFileStore().insertMissJournalEntry(base);
      if (record === null) {
        // The dev helper's in-process cap check refused — the
        // standing count is the honest refusal's payload.
        const now = await loadOwnMissJournalEntries(ownerId);
        return { kind: "capped", standing: now ? standingFor(now, parsed.sessionId) : standing };
      }
      return { kind: "created", entry: normalizeEntry(record) };
    }
    if (!supabaseAdminConfigured()) return { kind: "unavailable" };
    const { data, error } = await supabaseAdmin()
      .from(TABLE)
      .insert({
        id: newId("mjr"),
        owner_id: base.ownerId,
        session_id: base.sessionId,
        cert: base.cert,
        mode: base.mode,
        item_ref: base.itemRef,
        thought: base.thought,
        cause_id: base.causeId,
        cause_label: base.causeLabel,
        pair_a: base.pairA,
        pair_b: base.pairB,
        fix: base.fix,
        retry_history: [],
      })
      .select("*")
      .single();
    if (error) {
      // 0065's trigger refusing the insert (check_violation,
      // 23514) is the cap speaking through the database — recount
      // and answer the cap refusal; any other failure is the
      // store's honest unavailability.
      const now = await loadOwnMissJournalEntries(ownerId);
      if (now !== null && standingFor(now, parsed.sessionId) >= MISS_JOURNAL_SESSION_CAP) {
        return { kind: "capped", standing: standingFor(now, parsed.sessionId) };
      }
      console.error(`[miss-journal] entry insert failed: ${error.message}`);
      return { kind: "unavailable" };
    }
    return { kind: "created", entry: rowToRecord(data as EntryRow) };
  } catch (e) {
    console.error(`[miss-journal] entry insert failed: ${e instanceof Error ? e.message : String(e)}`);
    return { kind: "unavailable" };
  }
}

/* Entry acts --------------------------------------------------------------------- */

export type EntryActResult = "ok" | "not-found" | "unavailable";

/** Append one retry outcome to one of the owner's own entries.
 *  The outcome is the member's own mark (held / still shaky)
 *  after a self-check — it never writes an attempt, never
 *  touches a score, and never enters any corpus. */
export async function appendMissJournalRetry(
  ownerId: string,
  entryId: string,
  held: boolean,
): Promise<{ result: EntryActResult; entry: MissJournalEntry | null }> {
  const entries = await loadOwnMissJournalEntries(ownerId);
  if (entries === null) return { result: "unavailable", entry: null };
  const entry = entries.find((e) => e.id === entryId);
  if (!entry) return { result: "not-found", entry: null };
  const history: MissJournalRetryOutcome[] = [
    ...entry.retry.history,
    { at: new Date().toISOString(), held },
  ];
  const retry = {
    history,
    dueAt: missJournalRetryDueAt(entry.createdAt, history),
  };
  try {
    if (!supabaseConfigured()) {
      const updated = await new DevFileStore().updateMissJournalEntry(entryId, { retry });
      if (!updated) return { result: "not-found", entry: null };
      return { result: "ok", entry: normalizeEntry(updated) };
    }
    if (!supabaseAdminConfigured()) return { result: "unavailable", entry: null };
    const { data, error } = await supabaseAdmin()
      .from(TABLE)
      .update({ retry_history: history })
      .eq("id", entryId)
      .eq("owner_id", ownerId)
      .select("*")
      .single();
    if (error) {
      console.error(`[miss-journal] retry append failed: ${error.message}`);
      return { result: "unavailable", entry: null };
    }
    return { result: "ok", entry: rowToRecord(data as EntryRow) };
  } catch (e) {
    console.error(`[miss-journal] retry append failed: ${e instanceof Error ? e.message : String(e)}`);
    return { result: "unavailable", entry: null };
  }
}

/** Delete one of the owner's own entries. A foreign or unknown
 *  id answers not-found — existence is never leaked across
 *  owners. Deleting frees the entry's cap slot. */
export async function deleteMissJournalEntry(
  ownerId: string,
  entryId: string,
): Promise<EntryActResult> {
  const entries = await loadOwnMissJournalEntries(ownerId);
  if (entries === null) return "unavailable";
  if (!entries.some((e) => e.id === entryId)) return "not-found";
  try {
    if (!supabaseConfigured()) {
      return (await new DevFileStore().deleteMissJournalEntry(entryId, ownerId))
        ? "ok"
        : "not-found";
    }
    if (!supabaseAdminConfigured()) return "unavailable";
    const { error } = await supabaseAdmin()
      .from(TABLE)
      .delete()
      .eq("id", entryId)
      .eq("owner_id", ownerId);
    if (error) {
      console.error(`[miss-journal] entry delete failed: ${error.message}`);
      return "unavailable";
    }
    return "ok";
  } catch (e) {
    console.error(`[miss-journal] entry delete failed: ${e instanceof Error ? e.message : String(e)}`);
    return "unavailable";
  }
}

/** The member's delete-all: every entry they hold, erased at
 *  once, no retention copy. Returns the count erased, or null
 *  when the store is unavailable. */
export async function deleteAllMissJournalEntries(
  ownerId: string,
): Promise<number | null> {
  try {
    if (!supabaseConfigured()) {
      return await new DevFileStore().deleteAllMissJournalEntries(ownerId);
    }
    if (!supabaseAdminConfigured()) return null;
    const { data, error } = await supabaseAdmin()
      .from(TABLE)
      .delete()
      .eq("owner_id", ownerId)
      .select("id");
    if (error) {
      console.error(`[miss-journal] delete-all failed: ${error.message}`);
      return null;
    }
    return (data ?? []).length;
  } catch (e) {
    console.error(`[miss-journal] delete-all failed: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}
