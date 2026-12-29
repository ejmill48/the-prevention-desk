import type { CertSlug, ExamRunState, SessionUser } from "./types";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { DevFileStore, type RunStateExpected } from "./store.server";

export type { RunStateExpected };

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

/** Inc396 tri-state read for the PUT CAS path: absent, found, and
 *  unavailable are distinct — uncertainty is never read as absence,
 *  so no identity is minted against an unread standing row. GET and
 *  grade keep getRunState's degrade/fail-closed shape. */
export type RunStateChecked =
  | { kind: "found"; state: ExamRunState }
  | { kind: "absent" }
  | { kind: "unavailable" };

export async function getRunStateChecked(
  user: SessionUser,
  cert: CertSlug,
  mode: ExamRunState["mode"],
): Promise<RunStateChecked> {
  try {
    if (!supabaseConfigured()) {
      const checked = await new DevFileStore().getRunStateChecked(user.id, cert, mode);
      if (checked.kind !== "found") return checked;
      const state = stripOwner(checked.record);
      if (state.cert !== cert || state.mode !== mode) return { kind: "unavailable" };
      return { kind: "found", state };
    }
    if (!supabaseAdminConfigured()) {
      console.error("[runs] SUPABASE_SERVICE_ROLE_KEY unset — saved runs unavailable.");
      return { kind: "unavailable" };
    }
    const { data, error } = await supabaseAdmin()
      .from("exam_run_state")
      .select("state")
      .eq("user_id", user.id)
      .eq("cert", cert)
      .eq("mode", mode)
      .maybeSingle();
    if (error) {
      console.error(`[runs] checked read failed for user ${user.id} (${cert}/${mode}): ${error.message}`);
      return { kind: "unavailable" };
    }
    if (!data) return { kind: "absent" };
    const state = (data.state ?? null) as ExamRunState | null;
    if (!state || state.cert !== cert || state.mode !== mode) return { kind: "unavailable" };
    return { kind: "found", state };
  } catch (e) {
    console.error(
      `[runs] checked read failed for user ${user.id} (${cert}/${mode}): ${e instanceof Error ? e.message : String(e)}`,
    );
    return { kind: "unavailable" };
  }
}

export type RunStateSaveResult = "committed" | "superseded" | "unavailable";

/** Inc396 compare-and-swap save at the storage boundary. The write
 *  commits only if the standing row still matches `expected` in the
 *  same atomic operation: a conditional UPDATE whose JSON-path
 *  predicate is re-checked under the row lock (hash/legacy), an
 *  insert-if-absent against the PK (absent), or — sim mode only,
 *  out of the named defect — an unconditional replace (any). A
 *  superseded writer changes nothing; an unavailable store fails
 *  dark. There is NO fallback to an unconditional upsert, ever. */
export async function saveRunStateCAS(
  user: SessionUser,
  state: ExamRunState,
  expected: RunStateExpected,
): Promise<RunStateSaveResult> {
  try {
    if (!supabaseConfigured()) {
      return await new DevFileStore().saveRunStateCAS({ ...state, userId: user.id }, expected);
    }
    if (!supabaseAdminConfigured()) {
      console.error("[runs] SUPABASE_SERVICE_ROLE_KEY unset — run not persisted server-side.");
      return "unavailable";
    }
    const row = {
      user_id: user.id,
      cert: state.cert,
      mode: state.mode,
      seed: state.seed,
      state,
      updated_at: state.updatedAt,
    };
    if (expected.kind === "absent" || expected.kind === "any") {
      const { error } = await supabaseAdmin().from("exam_run_state").insert(row);
      if (!error) return "committed";
      if (error.code !== "23505") {
        console.error(
          `[runs] CAS insert failed for user ${user.id} (${state.cert}/${state.mode}): ${error.message}`,
        );
        return "unavailable";
      }
      if (expected.kind === "absent") return "superseded";
      // any (sim): the row stands — replace it unconditionally by PK.
      const { error: updateError } = await supabaseAdmin()
        .from("exam_run_state")
        .update({ seed: row.seed, state: row.state, updated_at: row.updated_at })
        .eq("user_id", user.id)
        .eq("cert", state.cert)
        .eq("mode", state.mode)
        .select("user_id");
      if (updateError) {
        console.error(
          `[runs] save failed for user ${user.id} (${state.cert}/${state.mode}): ${updateError.message}`,
        );
        return "unavailable";
      }
      return "committed";
    }
    let query = supabaseAdmin()
      .from("exam_run_state")
      .update({ seed: row.seed, state: row.state, updated_at: row.updated_at })
      .eq("user_id", user.id)
      .eq("cert", state.cert)
      .eq("mode", state.mode);
    query =
      expected.kind === "hash"
        ? query.eq("state->runIdentity->>tokenHash", expected.tokenHash)
        : query.is("state->runIdentity->>tokenHash", null);
    const { data, error } = await query.select("user_id");
    if (error) {
      console.error(
        `[runs] CAS update failed for user ${user.id} (${state.cert}/${state.mode}): ${error.message}`,
      );
      return "unavailable";
    }
    return data && data.length > 0 ? "committed" : "superseded";
  } catch (e) {
    console.error(
      `[runs] CAS save failed for user ${user.id} (${state.cert}/${state.mode}): ${e instanceof Error ? e.message : String(e)}`,
    );
    return "unavailable";
  }
}

export async function saveRunState(user: SessionUser, state: ExamRunState): Promise<boolean> {
  return (await saveRunStateCAS(user, state, { kind: "any" })) === "committed";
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
    exam: rec.exam,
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
    // Inc394: the bound identity rides the stored row server-side;
    // the raw token never does (hash only, inside runIdentity).
    runToken: null,
    runIdentityIssued: rec.runIdentity ? true : undefined,
    runIdentity: rec.runIdentity ?? null,
  };
}

/**
 * Grade idempotency does NOT live here anymore (RC-1): F2's mark rode
 * inside this record and died when an anchored grade consumed the
 * run. The durable per-submission mark — keyed by submission
 * identity, holding the recorded result, independent of this row's
 * lifetime — is lib/grademarks.server.ts (migration 0010).
 */
