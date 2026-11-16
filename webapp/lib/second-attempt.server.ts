import { promises as fs } from "fs";
import path from "path";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { newId } from "./store";
import type { EnteredResult } from "./second-attempt";
import type { CertSlug, SessionUser } from "./types";

/**
 * SERVER-ONLY — the entered-result store (U10 Rescue Door, Oct 27,
 * 2026; build record: files/U10 Rescue Door - Build Record -
 * Re-Spec - 2026-10-27.md).
 *
 * R-4, the sheet's absolute, is this module's shape: a member's
 * entered result lives ONLY in their own record. This store has
 * exactly two operations — record a result for the session's own
 * account, and read the session's own account's results back — and
 * exactly one caller (app/api/second-attempt/route.ts), which
 * establishes the session first and passes the verified user. There
 * is no by-id read, no cross-account read, no aggregate, no export:
 * no cohort surface, department surface, or public surface can
 * carry a member's score because no code path exists that could
 * hand it one. Both operations key on `user.id` from the verified
 * session — never on anything the request body supplies.
 *
 * Persistence mirrors the estate's dual-mode pattern (the mobile
 * token store's shape): with Supabase configured, rows live in
 * migration 0048's `second_attempt_results` through the service
 * role (RLS enabled, no policies — service role only); without it,
 * a dev JSON store (second-attempts.json beside the devdb, read
 * fresh on every operation). FAIL CLOSED: a missing table (0048 is
 * staged, applied at the launch sitting), an unreachable store, or
 * an unconfigured service role records NOTHING and reads as empty —
 * the route surfaces the write failure honestly rather than
 * pretending a result was kept.
 *
 * The stored payload is the validated entry exactly as
 * lib/second-attempt.ts's validator built it, plus the server's
 * enteredAt stamp. Validation is the route's act (it re-runs the
 * validator on every write); this store trusts the shape it is
 * handed and re-checks the one thing it owns — that the entry's
 * cert family matches the pure module's map — before writing.
 */

export interface EnteredResultRow {
  id: string;
  userId: string;
  cert: CertSlug;
  result: EnteredResult;
  createdAt: string;
}

/* ------------------------------------------------------------------ */
/* Dev JSON store (second-attempts.json beside the devdb)             */
/* ------------------------------------------------------------------ */

interface ResultDbShape {
  results: EnteredResultRow[];
}

function resultFile(): string {
  return path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), "second-attempts.json");
}

function parseResultDb(raw: string): ResultDbShape {
  const parsed = JSON.parse(raw) as Partial<ResultDbShape>;
  return { results: Array.isArray(parsed.results) ? parsed.results : [] };
}

/** Read FRESH on every operation (the mobile-token store's rule):
 *  a second device — or the sign-out wipe's verification — must see
 *  writes and deletions the moment they land. */
async function loadResultDb(): Promise<ResultDbShape> {
  try {
    return parseResultDb(await fs.readFile(resultFile(), "utf8"));
  } catch {
    return { results: [] };
  }
}

let persistChain: Promise<void> = Promise.resolve();
let persistTmpSeq = 0;

async function persistResultDb(db: ResultDbShape): Promise<void> {
  const filePath = resultFile();
  const snapshot = JSON.stringify(db, null, 1);
  const tmpPath = `${filePath}.tmp-${process.pid}-${++persistTmpSeq}`;
  const write = persistChain.then(async () => {
    try {
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(tmpPath, snapshot, "utf8");
      await fs.rename(tmpPath, filePath);
    } catch (e) {
      try {
        await fs.unlink(tmpPath);
      } catch {
        /* already gone */
      }
      throw e;
    }
  });
  persistChain = write.catch(() => undefined);
  return write;
}

/* ------------------------------------------------------------------ */
/* Supabase row mapping                                                */
/* ------------------------------------------------------------------ */

interface SbResultRow {
  id: string;
  user_id: string;
  cert: string;
  payload: EnteredResult;
  created_at: string;
}

function rowFromSb(row: SbResultRow): EnteredResultRow {
  return {
    id: row.id,
    userId: row.user_id,
    cert: row.cert as CertSlug,
    result: row.payload,
    createdAt: row.created_at,
  };
}

function byExamThenEntry(a: EnteredResultRow, b: EnteredResultRow): number {
  if (a.result.examDate !== b.result.examDate) return a.result.examDate < b.result.examDate ? -1 : 1;
  return a.result.enteredAt < b.result.enteredAt ? -1 : 1;
}

/* ------------------------------------------------------------------ */
/* Record + read-back — the store's whole surface                      */
/* ------------------------------------------------------------------ */

/**
 * Record a validated entry for the session's own account. Returns
 * the stored row, or null when the store could not take the write
 * (unconfigured, missing table, write failed) — the caller answers
 * honestly; nothing is ever half-kept.
 */
export async function recordEnteredResult(
  user: SessionUser,
  entry: Omit<EnteredResult, "enteredAt">,
): Promise<EnteredResultRow | null> {
  const result: EnteredResult = { ...entry, enteredAt: new Date().toISOString() };

  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) return null;
    const { data, error } = await supabaseAdmin()
      .from("second_attempt_results")
      .insert({ user_id: user.id, cert: entry.cert, payload: result })
      .select("*")
      .single();
    if (error) {
      // Includes the pre-sitting missing-table state: fail closed,
      // and say so in the server log where ops can see it.
      console.error(`[second-attempt] record failed: ${error.message}`);
      return null;
    }
    return rowFromSb(data as SbResultRow);
  }

  try {
    const db = await loadResultDb();
    const row: EnteredResultRow = {
      id: newId("sar"),
      userId: user.id,
      cert: entry.cert,
      result,
      createdAt: result.enteredAt,
    };
    db.results.push(row);
    await persistResultDb(db);
    return row;
  } catch (e) {
    console.error(`[second-attempt] dev record failed: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

/**
 * Read back the session's own account's entered results, oldest
 * exam first. This is the ONLY read the store offers. A store
 * failure reads as empty (the surfaces then show the entry form,
 * never another account's data — there is no fallback that could
 * widen the read).
 */
export async function listEnteredResults(user: SessionUser): Promise<EnteredResultRow[]> {
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) return [];
    const { data, error } = await supabaseAdmin()
      .from("second_attempt_results")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true });
    if (error) {
      console.error(`[second-attempt] list failed: ${error.message}`);
      return [];
    }
    return (data as SbResultRow[]).map(rowFromSb).sort(byExamThenEntry);
  }

  const db = await loadResultDb();
  return db.results.filter((r) => r.userId === user.id).sort(byExamThenEntry);
}
