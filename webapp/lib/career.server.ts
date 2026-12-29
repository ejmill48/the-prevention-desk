import type { SessionUser } from "./types";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { DevFileStore } from "./store.server";
import { newId } from "./store";
import {
  sanitizePracticeAnswers,
  sanitizeResumeDoc,
  type CareerReviewRecord,
  type PracticeAnswers,
  type PracticeSubmissionRecord,
  type PracticeVerdict,
  type ResumeDoc,
} from "./career";

/**
 * SERVER-ONLY career-tools data (Career Path Deep Build, 2026-10-19) —
 * the seam behind /api/career/*.
 *
 * Production: public.career_resumes / career_resume_reviews /
 * career_practice_applications (migration 0017), read/written with the
 * service role; RLS is enabled with owner-only SELECT policies and no
 * write policies, so these service-role calls are the only write path,
 * and every one is keyed by the session user's id from the access seam
 * — a payload can never name another member. Dev: the JSON file store,
 * same owner keying.
 *
 * PRIVACY (E4/E5 law for this data): resume and application content is
 * the member's private career material. It is never shared, never shown
 * to another user, never read by any entitlement gate, and NEVER
 * logged — failure logs below carry the user id and the error message
 * only, never document text.
 *
 * Failure posture mirrors the house rules: reads degrade to the honest
 * empty state, writes REPORT failure (false / null) so the UI never
 * claims a save that didn't land. Nothing here throws into a route.
 * Until migration 0017 runs, production reads/writes fail soft the
 * same way — the tools show their empty state, never another member's
 * data and never a fake save.
 */

function noAdmin(what: string): void {
  console.error(`[career] SUPABASE_SERVICE_ROLE_KEY unset — ${what} unavailable.`);
}

/* Resume document ------------------------------------------------------ */

export async function getResumeDoc(user: SessionUser): Promise<ResumeDoc | null> {
  try {
    if (!supabaseConfigured()) {
      const rec = await new DevFileStore().getCareerResume(user.id);
      return rec ? sanitizeResumeDoc(rec.doc) : null;
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("resume read");
      return null;
    }
    const { data, error } = await supabaseAdmin()
      .from("career_resumes")
      .select("doc")
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) {
      console.error(`[career] resume read failed for ${user.id}: ${error.message}`);
      return null;
    }
    return data ? sanitizeResumeDoc((data as { doc: unknown }).doc) : null;
  } catch (e) {
    console.error(`[career] resume read failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

export async function saveResumeDoc(user: SessionUser, doc: ResumeDoc): Promise<boolean> {
  const stamped: ResumeDoc = { ...doc, updatedAt: new Date().toISOString() };
  try {
    if (!supabaseConfigured()) {
      await new DevFileStore().saveCareerResume({ userId: user.id, doc: stamped });
      return true;
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("resume save");
      return false;
    }
    const { error } = await supabaseAdmin()
      .from("career_resumes")
      .upsert({ user_id: user.id, doc: stamped, updated_at: stamped.updatedAt }, { onConflict: "user_id" });
    if (error) {
      console.error(`[career] resume save failed for ${user.id}: ${error.message}`);
      return false;
    }
    return true;
  } catch (e) {
    console.error(`[career] resume save failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return false;
  }
}

export async function deleteResumeDoc(user: SessionUser): Promise<boolean> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().deleteCareerResume(user.id);
    if (!supabaseAdminConfigured()) {
      noAdmin("resume delete");
      return false;
    }
    const { error } = await supabaseAdmin().from("career_resumes").delete().eq("user_id", user.id);
    if (error) {
      console.error(`[career] resume delete failed for ${user.id}: ${error.message}`);
      return false;
    }
    return true;
  } catch (e) {
    console.error(`[career] resume delete failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return false;
  }
}

/* Saved reviews -------------------------------------------------------- */

export async function addReview(
  user: SessionUser,
  review: Omit<CareerReviewRecord, "id" | "userId">,
): Promise<CareerReviewRecord | null> {
  try {
    if (!supabaseConfigured()) {
      const record: CareerReviewRecord = { ...review, id: newId("rev"), userId: user.id };
      await new DevFileStore().addCareerReview(record);
      return record;
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("review save");
      return null;
    }
    const { data, error } = await supabaseAdmin()
      .from("career_resume_reviews")
      .insert({
        user_id: user.id,
        provider: review.provider,
        source: review.source,
        findings: review.findings,
        dropped: review.dropped,
      })
      .select("id, created_at")
      .single();
    if (error) {
      console.error(`[career] review save failed for ${user.id}: ${error.message}`);
      return null;
    }
    const row = data as { id: string; created_at: string };
    return { ...review, id: row.id, userId: user.id, createdAt: row.created_at };
  } catch (e) {
    console.error(`[career] review save failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

export async function listReviews(user: SessionUser): Promise<CareerReviewRecord[]> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().listCareerReviews(user.id);
    if (!supabaseAdminConfigured()) {
      noAdmin("review list");
      return [];
    }
    const { data, error } = await supabaseAdmin()
      .from("career_resume_reviews")
      .select("id, provider, source, findings, dropped, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20);
    if (error) {
      console.error(`[career] review list failed for ${user.id}: ${error.message}`);
      return [];
    }
    return ((data ?? []) as Record<string, unknown>[]).map((r) => ({
      id: String(r.id),
      userId: user.id,
      createdAt: String(r.created_at),
      provider: String(r.provider),
      source: r.source === "draft" ? "draft" : "outline",
      findings: Array.isArray(r.findings) ? (r.findings as CareerReviewRecord["findings"]) : [],
      dropped: typeof r.dropped === "number" ? r.dropped : 0,
    }));
  } catch (e) {
    console.error(`[career] review list failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return [];
  }
}

/* Practice applications -------------------------------------------------- */

export async function addPracticeSubmission(
  user: SessionUser,
  answers: PracticeAnswers,
  verdict: PracticeVerdict,
): Promise<PracticeSubmissionRecord | null> {
  const createdAt = new Date().toISOString();
  try {
    if (!supabaseConfigured()) {
      const record: PracticeSubmissionRecord = {
        id: newId("papp"),
        userId: user.id,
        createdAt,
        answers,
        verdict,
      };
      await new DevFileStore().addPracticeSubmission(record);
      return record;
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("practice submission save");
      return null;
    }
    const { data, error } = await supabaseAdmin()
      .from("career_practice_applications")
      .insert({ user_id: user.id, answers, band: verdict.band, verdict })
      .select("id, created_at")
      .single();
    if (error) {
      console.error(`[career] practice submission save failed for ${user.id}: ${error.message}`);
      return null;
    }
    const row = data as { id: string; created_at: string };
    return { id: row.id, userId: user.id, createdAt: row.created_at, answers, verdict };
  } catch (e) {
    console.error(`[career] practice submission save failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

export async function listPracticeSubmissions(user: SessionUser): Promise<PracticeSubmissionRecord[]> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().listPracticeSubmissions(user.id);
    if (!supabaseAdminConfigured()) {
      noAdmin("practice submission list");
      return [];
    }
    const { data, error } = await supabaseAdmin()
      .from("career_practice_applications")
      .select("id, answers, verdict, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20);
    if (error) {
      console.error(`[career] practice submission list failed for ${user.id}: ${error.message}`);
      return [];
    }
    return ((data ?? []) as Record<string, unknown>[]).map((r) => ({
      id: String(r.id),
      userId: user.id,
      createdAt: String(r.created_at),
      answers: sanitizePracticeAnswers(r.answers) ?? ({} as PracticeAnswers),
      verdict: r.verdict as PracticeVerdict,
    }));
  } catch (e) {
    console.error(`[career] practice submission list failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return [];
  }
}
