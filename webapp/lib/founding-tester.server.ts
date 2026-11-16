import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import type { FoundingTesterEntry } from "./founding-tester";

/**
 * SERVER-ONLY — the Founding Tester entry store (Eric's
 * funnel-cure ruling via the seat, Nov 11, 2026).
 *
 * Production: public.founding_tester_entries (migration 0071),
 * written with the service role (RLS enabled, no policies — the
 * 0060/0070 posture): the table is insert-and-count from this
 * module only; nothing reads the entries back through any face,
 * and the pick works from the store at the Desk, after the
 * window closes.
 *
 * COUNTED: an entry's number is the store's row count taken
 * immediately after its insert lands — entry #1 is the first
 * row. The count rides the route's success answer, so "counted"
 * is a served fact, not a promise. Duplicate emails are stored
 * as separate entries (an entry is a person's act of entering;
 * the pick de-duplicates at pick time, at the Desk).
 *
 * THE APPLICATION OF 0071 IS OWED. The migration stands
 * STAGED-NOT-APPLIED — it applies on Eric's word with the
 * funnel-cure composition fire, ahead of QA's served test
 * entry. Until it applies, every store call here fails and
 * recordFoundingTesterEntry reports { persisted: false }; the
 * route answers 503 and says the entry wasn't recorded. Never
 * a fake success, never a silent drop (the corrections
 * intake's fail-safe posture, Hour 87).
 */

const TABLE = "founding_tester_entries";

export type FoundingTesterRecordResult =
  | { persisted: true; entryNumber: number }
  | { persisted: false };

export async function recordFoundingTesterEntry(
  entry: FoundingTesterEntry,
): Promise<FoundingTesterRecordResult> {
  if (!supabaseAdminConfigured()) {
    console.error(
      "[founding-tester] supabase admin not configured — entry not recorded.",
    );
    return { persisted: false };
  }
  try {
    const db = supabaseAdmin();
    const insert = await db
      .from(TABLE)
      .insert({ name: entry.name, email: entry.email })
      .select("id")
      .single();
    if (insert.error) {
      console.error(
        `[founding-tester] store failed: insert (${insert.error.code ?? "?"}: ${insert.error.message}) — entry not recorded.`,
      );
      return { persisted: false };
    }
    const counted = await db
      .from(TABLE)
      .select("id", { count: "exact", head: true });
    if (counted.error || typeof counted.count !== "number") {
      // The row landed; only the count read failed. The entry IS
      // recorded — answer with its row id as the floor of its
      // number rather than refusing a stored entry.
      const id =
        typeof (insert.data as { id?: unknown } | null)?.id === "number"
          ? (insert.data as { id: number }).id
          : 0;
      console.error(
        `[founding-tester] count read failed after a landed insert (id ${id}) — answering with the row id.`,
      );
      return { persisted: true, entryNumber: id };
    }
    return { persisted: true, entryNumber: counted.count };
  } catch (e) {
    console.error(
      `[founding-tester] store failed: ${e instanceof Error ? e.message : String(e)} — entry not recorded.`,
    );
    return { persisted: false };
  }
}
