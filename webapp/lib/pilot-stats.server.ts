import type { GradeResult, PilotItemStat, SessionUser } from "./types";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { DevFileStore } from "./store.server";
import { pilotByPresentationId } from "./pilots.server";

/**
 * SERVER-ONLY pilot-response persistence — seat ruling (Oct 27,
 * 2026), limb 4: pilot performance data feeds item promotion.
 *
 * Every graded EMT Exam System run that presented pilots records,
 * per presented pilot item, the member's response (chosen index or
 * null), whether it was correct, and the run's SCORED percentage —
 * the covariate a discrimination read needs. Per-item totals
 * (presented / answered / correct) accumulate alongside, so a
 * promotion case can be read as difficulty + discrimination
 * evidence. A pilot joins the scored bank only on that evidence AND
 * Eric's accuracy pass — this module collects; it never promotes.
 *
 * The single write moment is the grade route's claim winner, in the
 * same block that records the attempt: retries and concurrent
 * losers are answered from the grade mark and never reach the
 * write, so a run's responses land exactly once.
 *
 * Production: public.pilot_responses (migration 0050), written with
 * the service role; public.pilot_item_stats is accumulated FROM the
 * response rows by the migration's trigger, so the aggregate can
 * never drift from the rows. Until 0050 is applied at the sitting,
 * the insert fails, is logged, and the grade is unaffected — the
 * wave carrying this code deploys only after 0050 applies (the
 * attempts/bookSplit/tagging posture, migrations 0035/0042).
 *
 * Dev: the JSON file store, which accumulates the same aggregate
 * in the same write (lib/store.server.ts recordPilotResponses).
 *
 * Writes are BEST-EFFORT by design, mirroring recordAttempt: a
 * persistence failure is logged and never fails the grade the
 * student already earned.
 */
export async function recordPilotResponses(
  user: SessionUser,
  result: GradeResult,
): Promise<void> {
  const pilot = result.pilot;
  if (!pilot || pilot.review.length === 0) return;
  // The result's review rows carry PRESENTATION ids (the ids the
  // run presented); the stats store keys on TRUE pool ids. A row
  // whose id no longer resolves (the pool was re-seeded between the
  // run's serving and its grade) is skipped, never mis-keyed: the
  // evidence belongs to the item the member actually saw, and an
  // unresolvable row cannot prove which that was.
  const entries: { questionId: string; chosen: number | null; correct: boolean }[] = [];
  for (const item of pilot.review) {
    const entry = pilotByPresentationId(item.questionId);
    if (!entry) continue;
    entries.push({
      questionId: entry.trueId,
      chosen: item.chosen,
      correct: item.correct,
    });
  }
  if (entries.length === 0) return;
  try {
    if (supabaseConfigured()) {
      if (!supabaseAdminConfigured()) {
        console.error(
          "[pilot-stats] SUPABASE_SERVICE_ROLE_KEY unset — pilot responses not persisted (grade unaffected).",
        );
        return;
      }
      const rows = entries.map((e) => ({
        question_id: e.questionId,
        user_id: user.id,
        scored_pct: result.pct,
        chosen_index: e.chosen,
        correct: e.correct,
      }));
      const { error } = await supabaseAdmin().from("pilot_responses").insert(rows);
      if (error) {
        console.error(
          `[pilot-stats] response insert failed (${result.cert}/${result.mode}): ${error.message}`,
        );
      }
      return;
    }
    await new DevFileStore().recordPilotResponses(user.id, result.pct, entries);
  } catch (e) {
    console.error(
      `[pilot-stats] persist failed for user ${user.id} (${result.cert}/${result.mode}): ${
        e instanceof Error ? e.message : String(e)
      }`,
    );
  }
}

/**
 * The accumulated per-item evidence, keyed by true pool id — the
 * promotion read. Empty object when nothing has been recorded (or,
 * in production before migration 0050 applies, when the table does
 * not exist yet: the read degrades to empty, like every read in
 * this seam family, and says so in the log).
 */
export async function getPilotItemStats(): Promise<Record<string, PilotItemStat>> {
  try {
    if (supabaseConfigured()) {
      if (!supabaseAdminConfigured()) return {};
      const { data, error } = await supabaseAdmin()
        .from("pilot_item_stats")
        .select("question_id, presented, answered, correct, updated_at");
      if (error || !data) {
        if (error) {
          console.error(`[pilot-stats] stats read failed: ${error.message}`);
        }
        return {};
      }
      const out: Record<string, PilotItemStat> = {};
      for (const row of data as {
        question_id: string;
        presented: number;
        answered: number;
        correct: number;
        updated_at: string;
      }[]) {
        out[row.question_id] = {
          presented: row.presented,
          answered: row.answered,
          correct: row.correct,
          updatedAt: row.updated_at,
        };
      }
      return out;
    }
    return await new DevFileStore().getPilotStats();
  } catch (e) {
    console.error(
      `[pilot-stats] stats read failed: ${e instanceof Error ? e.message : String(e)}`,
    );
    return {};
  }
}
