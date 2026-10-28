import type { CertSlug, GradeResult, SessionUser } from "./types";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { DevFileStore } from "./store.server";

/**
 * SERVER-ONLY durable grade marks — RC-1 (Oct 18, 2026), the repair of
 * TDOC-2 F2's dedupe.
 *
 * F2 made /api/grade idempotent per submission: the engine mints one
 * submission identity per run (seed | startedAt) and reuses it across
 * retries, and the server recorded an "already graded" mark. But the
 * mark lived INSIDE the run record (dev store field; a __gradeMark
 * key in the exam_run_state JSONB) — and the anchored past-deadline
 * grade consumes the run in the very request that writes the mark.
 * The mark died with the row, so a retry of that submission (late
 * submit past deadline + grace, grade response lost, student retries
 * — the matrix's cells (b)×(c) composed) found neither mark nor saved
 * run, graded the POSTed answers as-sent, and recorded a SECOND
 * attempt. The charter's pass bar forbids any double-grade.
 *
 * The mark now lives in its own store, keyed by (user, submissionId),
 * holding the RECORDED GradeResult:
 *   · Production: public.grade_marks (migration 0010), written with
 *     the service role; RLS enabled with no policies; account
 *     deletion cascades from auth.users.
 *   · Dev: the gradeMarks collection in the JSON file store; account
 *     deletion purges it in applyDevDeletion.
 * Its lifetime is independent of the run row: consumption, deletion,
 * or replacement of a run can never burn a mark, and a grade for a
 * run that never reached the server can now be marked too (the old
 * "no saved run → nothing to mark" residual is retired). Keying is
 * per submission, not one mark per run-of-record — a stale identity
 * replayed after a newer run graded still resolves to its own mark.
 *
 * Failure posture mirrors the code it replaces: reads degrade to
 * null (dedupe unavailable, the grade proceeds — a failed mark read
 * must never fail a grade), writes log and never throw. Until
 * migration 0010 is applied, production reads hit a missing table
 * and degrade the same way; grading is unaffected, dedupe is not —
 * the sitting run order (…0009 → 0010) is part of the fix.
 *
 * F-D1 (Oct 18, 2026): the original route checked for a mark, graded,
 * recorded the attempt, and only then wrote the mark. Simultaneous
 * duplicates therefore both passed the check and both recorded an
 * attempt. claimGradeMark() below reverses the persistence order:
 * after the (pure) grade is computed, the completed result is put
 * into grade_marks with an atomic insert-if-absent. Only the claim
 * winner may record the attempt; a loser reads back the winner's
 * result. If the claim store itself is unavailable, the route still
 * returns the grade but withholds the attempt rather than reopening
 * the double-record race.
 */

export async function getGradeMark(
  user: SessionUser,
  submissionId: string,
): Promise<GradeResult | null> {
  try {
    if (!supabaseConfigured()) {
      const rec = await new DevFileStore().getGradeMark(user.id, submissionId);
      return rec ? rec.result : null;
    }
    if (!supabaseAdminConfigured()) return null;
    const { data, error } = await supabaseAdmin()
      .from("grade_marks")
      .select("result")
      .eq("user_id", user.id)
      .eq("submission_id", submissionId)
      .maybeSingle();
    if (error || !data?.result) return null;
    return data.result as GradeResult;
  } catch {
    return null; // a failed mark read degrades to no-dedupe, never a failed grade
  }
}

export type GradeMarkClaim =
  | { status: "claimed"; result: GradeResult }
  | { status: "existing"; result: GradeResult }
  | { status: "unavailable"; result: null };

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Atomically claim one submission for the caller, carrying the grade
 * that has just been computed but not yet recorded as an attempt.
 *
 * - Supabase: a plain INSERT against the (user_id, submission_id)
 *   primary key. Postgres makes exactly one concurrent insert win;
 *   a unique-violation loser then reads the winner's committed row.
 * - Dev file store: DevFileStore.claimGradeMark performs its check
 *   and insert in one synchronous section after loading the cache.
 *
 * The result is stored with the claim, so a loser never has to wait
 * for the winner to finish recording the attempt before it can be
 * answered with the already-graded result shape.
 */
export async function claimGradeMark(
  user: SessionUser,
  cert: CertSlug,
  mode: "system" | "sim" | "cite" | "inspection",
  submissionId: string,
  result: GradeResult,
): Promise<GradeMarkClaim> {
  const record: GradeMarkRecordInput = {
    userId: user.id,
    submissionId,
    cert,
    mode,
    result,
    createdAt: new Date().toISOString(),
  };
  try {
    if (!supabaseConfigured()) {
      const claimed = await new DevFileStore().claimGradeMark(record);
      if (claimed) return { status: "claimed", result };
      for (let attempt = 0; attempt < 5; attempt++) {
        const existing = await getGradeMark(user, submissionId);
        if (existing) return { status: "existing", result: existing };
        await sleep(25);
      }
      return { status: "unavailable", result: null };
    }
    if (!supabaseAdminConfigured()) {
      console.error("[grade] SUPABASE_SERVICE_ROLE_KEY unset — grade claim unavailable.");
      return { status: "unavailable", result: null };
    }
    const { error } = await supabaseAdmin().from("grade_marks").insert({
      user_id: user.id,
      submission_id: submissionId,
      cert,
      mode,
      result,
      created_at: record.createdAt,
    });
    if (!error) return { status: "claimed", result };
    const code = (error as { code?: string }).code;
    const uniqueViolation =
      code === "23505" || /duplicate key|unique constraint/i.test(error.message);
    if (uniqueViolation) {
      for (let attempt = 0; attempt < 5; attempt++) {
        const existing = await getGradeMark(user, submissionId);
        if (existing) return { status: "existing", result: existing };
        await sleep(25);
      }
    }
    console.error(
      `[grade] grade claim failed for user ${user.id} (${cert}/${mode}): ${error.message}`,
    );
    return { status: "unavailable", result: null };
  } catch (e) {
    console.error(
      `[grade] grade claim failed for user ${user.id} (${cert}/${mode}): ${
        e instanceof Error ? e.message : String(e)
      }`,
    );
    return { status: "unavailable", result: null };
  }
}

interface GradeMarkRecordInput {
  userId: string;
  submissionId: string;
  cert: CertSlug;
  mode: "system" | "sim" | "cite" | "inspection";
  result: GradeResult;
  createdAt: string;
}

export async function recordGradeMark(
  user: SessionUser,
  cert: CertSlug,
  mode: "system" | "sim" | "cite" | "inspection",
  submissionId: string,
  result: GradeResult,
): Promise<void> {
  try {
    if (!supabaseConfigured()) {
      await new DevFileStore().recordGradeMark({
        userId: user.id,
        submissionId,
        cert,
        mode,
        result,
        createdAt: new Date().toISOString(),
      });
      return;
    }
    if (!supabaseAdminConfigured()) {
      console.error("[grade] SUPABASE_SERVICE_ROLE_KEY unset — grade mark not persisted.");
      return;
    }
    const { error } = await supabaseAdmin()
      .from("grade_marks")
      .upsert(
        {
          user_id: user.id,
          submission_id: submissionId,
          cert,
          mode,
          result,
          created_at: new Date().toISOString(),
        },
        { onConflict: "user_id,submission_id" },
      );
    if (error) {
      console.error(
        `[grade] grade mark failed for user ${user.id} (${cert}/${mode}): ${error.message}`,
      );
    }
  } catch (e) {
    console.error(
      `[grade] grade mark failed for user ${user.id} (${cert}/${mode}): ${e instanceof Error ? e.message : String(e)}`,
    );
  }
}
