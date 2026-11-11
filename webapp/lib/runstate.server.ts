import type { CertSlug, ExamRunState, SessionUser } from "./types";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { DevFileStore } from "./store.server";

/**
 * SERVER-ONLY in-progress run persistence — RR-L15-02 (the webapp half
 * of CP-1; F-GAME S2-3's run shape). /api/runs reads and writes through
 * here; QuizEngine's autosave is the only writer. One live run per
 * (user, cert, mode): a save replaces the previous state wholesale.
 *
 * Production: public.exam_run_state, written with the service role
 * (requires migration 0008_exam_run_state.sql). Dev: the JSON file
 * store, keyed by the same user id the dev session cookie carries.
 *
 * Unlike attempt writes (best-effort — a grade must never fail because
 * its receipt didn't file), run-state SAVES report failure honestly:
 * saveRunState returns false and the engine tells the student the run
 * is being kept in this browser only. READS degrade to null (no saved
 * run found) — the engine then offers its device mirror, and only a
 * genuinely absent run starts fresh. Nothing here ever throws into a
 * route handler.
 */

export async function getRunState(
  user: SessionUser,
  cert: CertSlug,
  mode: ExamRunState["mode"],
  exam?: ExamRunState["exam"],
): Promise<ExamRunState | null> {
  try {
    if (!supabaseConfigured()) {
      const rec = await new DevFileStore().getRunState(user.id, cert, mode);
      const state = rec ? stripOwner(rec) : null;
      if (exam && state && state.exam !== exam) return null;
      return state;
    }
    if (!supabaseAdminConfigured()) {
      console.error("[runs] SUPABASE_SERVICE_ROLE_KEY unset — saved runs unavailable.");
      return null;
    }
    const { data, error } = await supabaseAdmin()
      .from("exam_run_state")
      .select("state")
      .eq("user_id", user.id)
      .eq("cert", cert)
      .eq("mode", mode)
      .maybeSingle();
    if (error) {
      console.error(`[runs] read failed for user ${user.id} (${cert}/${mode}): ${error.message}`);
      return null;
    }
    const state = (data?.state ?? null) as ExamRunState | null;
    if (!state || state.cert !== cert || state.mode !== mode) return null;
    // The four-way split (Nov 7, 2026): one live server row stands
    // per (user, cert, mode) - it holds the most recent exam's run.
    // A read naming an exam is served only that exam's own state,
    // never a sibling's; the per-exam device mirrors carry the
    // other exams' progress on the member's device.
    if (exam && state.exam !== exam) return null;
    return state;
  } catch (e) {
    console.error(
      `[runs] read failed for user ${user.id} (${cert}/${mode}): ${e instanceof Error ? e.message : String(e)}`,
    );
    return null;
  }
}

export async function saveRunState(user: SessionUser, state: ExamRunState): Promise<boolean> {
  try {
    if (!supabaseConfigured()) {
      await new DevFileStore().saveRunState({ ...state, userId: user.id });
      return true;
    }
    if (!supabaseAdminConfigured()) {
      console.error("[runs] SUPABASE_SERVICE_ROLE_KEY unset — run not persisted server-side.");
      return false;
    }
    const { error } = await supabaseAdmin()
      .from("exam_run_state")
      .upsert(
        {
          user_id: user.id,
          cert: state.cert,
          mode: state.mode,
          seed: state.seed,
          state,
          updated_at: state.updatedAt,
        },
        { onConflict: "user_id,cert,mode" },
      );
    if (error) {
      console.error(
        `[runs] save failed for user ${user.id} (${state.cert}/${state.mode}): ${error.message}`,
      );
      return false;
    }
    return true;
  } catch (e) {
    console.error(
      `[runs] save failed for user ${user.id} (${state.cert}/${state.mode}): ${e instanceof Error ? e.message : String(e)}`,
    );
    return false;
  }
}

export async function clearRunState(
  user: SessionUser,
  cert: CertSlug,
  mode: ExamRunState["mode"],
): Promise<void> {
  try {
    if (!supabaseConfigured()) {
      await new DevFileStore().clearRunState(user.id, cert, mode);
      return;
    }
    if (!supabaseAdminConfigured()) {
      console.error("[runs] SUPABASE_SERVICE_ROLE_KEY unset — saved run not cleared server-side.");
      return;
    }
    const { error } = await supabaseAdmin()
      .from("exam_run_state")
      .delete()
      .eq("user_id", user.id)
      .eq("cert", cert)
      .eq("mode", mode);
    if (error) {
      console.error(
        `[runs] clear failed for user ${user.id} (${cert}/${mode}): ${error.message}`,
      );
    }
  } catch (e) {
    console.error(
      `[runs] clear failed for user ${user.id} (${cert}/${mode}): ${e instanceof Error ? e.message : String(e)}`,
    );
  }
}

function stripOwner(rec: ExamRunState & { userId: string }): ExamRunState {
  return {
    cert: rec.cert,
    mode: rec.mode,
    seed: rec.seed,
    answers: rec.answers,
    multiAnswers: rec.multiAnswers,
    orderAnswers: rec.orderAnswers,
    orderTouched: rec.orderTouched,
    index: rec.index,
    dwell: rec.dwell,
    secondsLeft: rec.secondsLeft,
    deadlineAt: rec.deadlineAt ?? null,
    writer: rec.writer ?? null,
    startedAt: rec.startedAt,
    updatedAt: rec.updatedAt,
  };
}

/**
 * Grade idempotency does NOT live here anymore (RC-1): F2's mark rode
 * inside this record and died when an anchored grade consumed the
 * run. The durable per-submission mark — keyed by submission
 * identity, holding the recorded result, independent of this row's
 * lifetime — is lib/grademarks.server.ts (migration 0010).
 */
