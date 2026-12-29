import type { QuestionFlagRecord, SessionUser } from "./types";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { DevFileStore } from "./store.server";

/**
 * SERVER-ONLY question-flag persistence — the Learning Loop's SME queue
 * (files/Learning Loop - 2026-10-17.md, item 4; Wave 2 instrumentation,
 * Oct 18, 2026). POST /api/questions/flag calls recordQuestionFlag()
 * after its session + bank validation; the weekly digest reads the queue
 * back through service-role tooling only.
 *
 * Production: public.question_flags (migration 0007), written with the
 * service role. The table has RLS enabled with NO policies, so this
 * service-role insert is the only write path and no client can read the
 * queue back.
 *
 * Dev: the JSON file store, alongside the dev attempts.
 *
 * Writes are BEST-EFFORT, mirroring attempts: a persistence failure is
 * logged and reported to the route, never silently swallowed — the route
 * answers 502 so the member knows the flag didn't land.
 */
export async function recordQuestionFlag(
  user: SessionUser,
  questionId: string,
  note: string,
): Promise<QuestionFlagRecord> {
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) {
      throw new Error("SUPABASE_SERVICE_ROLE_KEY unset — flag not persisted.");
    }
    const admin = supabaseAdmin();
    const { data, error } = await admin
      .from("question_flags")
      .insert({ user_id: user.id, question_id: questionId, note })
      .select("id, created_at")
      .single();
    if (error) throw new Error(`question_flags insert failed: ${error.message}`);
    return {
      id: data.id as string,
      userId: user.id,
      questionId,
      note,
      createdAt: data.created_at as string,
    };
  }
  return new DevFileStore().recordQuestionFlag(user.id, questionId, note);
}
