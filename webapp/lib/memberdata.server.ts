import type { BaselineUnitSlug, CertSlug, ExamEdition, ExamEditions, MemberBaselines, MemberDateEntry, Profile, SessionUser } from "./types";
import { sanitizeBaselines, sanitizeExamEditions } from "./memberdata";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { DevFileStore } from "./store.server";

/**
 * SERVER-ONLY member-library data (rank 8: VDOC-2 favorites, MDOC-8
 * member dates, TDOC-9 export reads) — the seam behind /api/member/*.
 *
 * Production: public.member_favorites + public.member_dates
 * (migration 0009), read/written with the service role; RLS is
 * enabled with no policies, so these service-role calls are the only
 * path, and every one is keyed by the session user's id from the
 * access seam — a payload can never name another member. Dev: the
 * JSON file store, same owner keying.
 *
 * Failure posture mirrors the house rules: reads degrade to empty
 * (the library renders its honest empty state), writes REPORT
 * failure (false / null) so the UI never claims a favorite or a date
 * saved when it didn't. Nothing here ever throws into a route.
 */

function noAdmin(what: string): void {
  console.error(`[member] SUPABASE_SERVICE_ROLE_KEY unset — ${what} unavailable.`);
}

/* Favorites ------------------------------------------------------------ */

export async function listFavorites(user: SessionUser): Promise<string[]> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().listFavorites(user.id);
    if (!supabaseAdminConfigured()) {
      noAdmin("favorites");
      return [];
    }
    const { data, error } = await supabaseAdmin()
      .from("member_favorites")
      .select("item_key")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true });
    if (error) {
      console.error(`[member] favorites read failed for ${user.id}: ${error.message}`);
      return [];
    }
    return ((data ?? []) as { item_key: string }[]).map((r) => r.item_key);
  } catch (e) {
    console.error(`[member] favorites read failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return [];
  }
}

export async function addFavorite(user: SessionUser, itemKey: string): Promise<boolean> {
  try {
    if (!supabaseConfigured()) {
      await new DevFileStore().addFavorite(user.id, itemKey);
      return true;
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("favorite save");
      return false;
    }
    const { error } = await supabaseAdmin()
      .from("member_favorites")
      .upsert({ user_id: user.id, item_key: itemKey }, { onConflict: "user_id,item_key" });
    if (error) {
      console.error(`[member] favorite save failed for ${user.id}: ${error.message}`);
      return false;
    }
    return true;
  } catch (e) {
    console.error(`[member] favorite save failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return false;
  }
}

export async function removeFavorite(user: SessionUser, itemKey: string): Promise<boolean> {
  try {
    if (!supabaseConfigured()) {
      await new DevFileStore().removeFavorite(user.id, itemKey);
      return true;
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("favorite remove");
      return false;
    }
    const { error } = await supabaseAdmin()
      .from("member_favorites")
      .delete()
      .eq("user_id", user.id)
      .eq("item_key", itemKey);
    if (error) {
      console.error(`[member] favorite remove failed for ${user.id}: ${error.message}`);
      return false;
    }
    return true;
  } catch (e) {
    console.error(`[member] favorite remove failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return false;
  }
}

/* Sprint Challenge waitlist ----------------------------------------------- */

/** The interest token the signup form and the waitlist button record.
 *  Signup already lands the comma-joined interest string in the auth
 *  user's metadata; the 0015 migration teaches handle_new_user() to
 *  copy it onto profiles.interest and raise profiles.sprint_interest
 *  when this token is present. */
export const SPRINT_INTEREST_TOKEN = "sprint-waitlist";

function interestHasToken(interest: string | null | undefined): boolean {
  return (interest ?? "")
    .split(",")
    .map((t) => t.trim())
    .includes(SPRINT_INTEREST_TOKEN);
}

function interestWithToken(interest: string | null | undefined): string {
  const tokens = (interest ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  if (!tokens.includes(SPRINT_INTEREST_TOKEN)) tokens.push(SPRINT_INTEREST_TOKEN);
  return tokens.join(",");
}

export async function hasSprintInterest(user: SessionUser): Promise<boolean> {
  try {
    if (!supabaseConfigured()) {
      const profile = await new DevFileStore().getProfile(user.id);
      return interestHasToken(profile?.interest);
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("sprint interest read");
      return false;
    }
    const { data, error } = await supabaseAdmin()
      .from("profiles")
      .select("interest, sprint_interest")
      .eq("id", user.id)
      .maybeSingle();
    if (error) {
      console.error(`[member] sprint interest read failed for ${user.id}: ${error.message}`);
      return false;
    }
    const row = data as { interest?: string | null; sprint_interest?: boolean | null } | null;
    return row?.sprint_interest === true || interestHasToken(row?.interest);
  } catch (e) {
    console.error(`[member] sprint interest read failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return false;
  }
}

/** Record a signed-in member's Sprint Challenge waitlist join. Returns
 *  false when the write failed so the API never claims a join the
 *  store didn't keep. */
export async function recordSprintInterest(user: SessionUser): Promise<boolean> {
  try {
    if (!supabaseConfigured()) {
      const store = new DevFileStore();
      const profile = await store.getProfile(user.id);
      if (!profile) return false;
      await store.updateProfile(user.id, { interest: interestWithToken(profile.interest) });
      return true;
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("sprint interest record");
      return false;
    }
    const admin = supabaseAdmin();
    const { data } = await admin
      .from("profiles")
      .select("interest")
      .eq("id", user.id)
      .maybeSingle();
    const merged = interestWithToken((data as { interest?: string | null } | null)?.interest);
    const { error } = await admin
      .from("profiles")
      .update({ interest: merged, sprint_interest: true })
      .eq("id", user.id);
    if (error) {
      console.error(`[member] sprint interest record failed for ${user.id}: ${error.message}`);
      return false;
    }
    return true;
  } catch (e) {
    console.error(`[member] sprint interest record failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return false;
  }
}

/* Member dates ----------------------------------------------------------- */

interface MemberDateRow {
  id: string;
  name: string;
  kind: MemberDateEntry["kind"];
  date: string;
  issuer?: string | null;
  credential_number?: string | null;
  issued_date?: string | null;
  credential_key?: string | null;
}

function rowToEntry(r: MemberDateRow): MemberDateEntry {
  return {
    id: r.id,
    name: r.name,
    kind: r.kind,
    date: r.date,
    issuer: r.issuer ?? null,
    credentialNumber: r.credential_number ?? null,
    issuedDate: r.issued_date ?? null,
    credentialKey: r.credential_key ?? null,
  };
}

export async function listMemberDates(user: SessionUser): Promise<MemberDateEntry[]> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().listMemberDates(user.id);
    if (!supabaseAdminConfigured()) {
      noAdmin("member dates");
      return [];
    }
    const { data, error } = await supabaseAdmin()
      .from("member_dates")
      .select("id, name, kind, date, issuer, credential_number, issued_date, credential_key")
      .eq("user_id", user.id)
      .order("date", { ascending: true });
    if (error) {
      console.error(`[member] dates read failed for ${user.id}: ${error.message}`);
      return [];
    }
    return ((data ?? []) as MemberDateRow[]).map(rowToEntry);
  } catch (e) {
    console.error(`[member] dates read failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return [];
  }
}

export async function addMemberDate(
  user: SessionUser,
  input: {
    name: string;
    kind: MemberDateEntry["kind"];
    date: string;
    issuer?: string | null;
    credentialNumber?: string | null;
    issuedDate?: string | null;
    credentialKey?: string | null;
  },
): Promise<MemberDateEntry | null> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().addMemberDate(user.id, input);
    if (!supabaseAdminConfigured()) {
      noAdmin("member date save");
      return null;
    }
    const { data, error } = await supabaseAdmin()
      .from("member_dates")
      .insert({
        user_id: user.id,
        name: input.name,
        kind: input.kind,
        date: input.date,
        issuer: input.issuer ?? null,
        credential_number: input.credentialNumber ?? null,
        issued_date: input.issuedDate ?? null,
        credential_key: input.credentialKey ?? null,
      })
      .select("id, name, kind, date, issuer, credential_number, issued_date, credential_key")
      .single();
    if (error) {
      console.error(`[member] date save failed for ${user.id}: ${error.message}`);
      return null;
    }
    return rowToEntry(data as MemberDateRow);
  } catch (e) {
    console.error(`[member] date save failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

export async function deleteMemberDate(user: SessionUser, id: string): Promise<boolean> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().deleteMemberDate(user.id, id);
    if (!supabaseAdminConfigured()) {
      noAdmin("member date delete");
      return false;
    }
    // Owner-scoped delete: another member's id matches nothing.
    const { data, error } = await supabaseAdmin()
      .from("member_dates")
      .delete()
      .eq("user_id", user.id)
      .eq("id", id)
      .select("id");
    if (error) {
      console.error(`[member] date delete failed for ${user.id}: ${error.message}`);
      return false;
    }
    return (data ?? []).length > 0;
  } catch (e) {
    console.error(`[member] date delete failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return false;
  }
}

/* Declared exam editions ------------------------------------------------- */

/**
 * The member's declared editions (migration 0011: profiles.exam_editions).
 * Reads degrade to the empty map (every surface falls back to the 2021
 * posture — honest, never a manufactured declaration). Writes REPORT
 * failure (null) so the tab never claims a pick saved when it didn't;
 * the local pick still stands on the device either way.
 */
export async function getExamEditions(user: SessionUser): Promise<ExamEditions> {
  try {
    if (!supabaseConfigured()) {
      const profile = await new DevFileStore().getProfile(user.id);
      return sanitizeExamEditions(profile?.examEditions);
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("exam editions");
      return {};
    }
    const { data, error } = await supabaseAdmin()
      .from("profiles")
      .select("exam_editions")
      .eq("id", user.id)
      .maybeSingle();
    if (error) {
      console.error(`[member] editions read failed for ${user.id}: ${error.message}`);
      return {};
    }
    return sanitizeExamEditions((data as { exam_editions?: unknown } | null)?.exam_editions);
  } catch (e) {
    console.error(`[member] editions read failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return {};
  }
}

export async function setExamEdition(
  user: SessionUser,
  cert: CertSlug,
  edition: ExamEdition,
): Promise<ExamEditions | null> {
  try {
    const next: ExamEditions = { ...(await getExamEditions(user)), [cert]: edition };
    if (!supabaseConfigured()) {
      await new DevFileStore().updateProfile(user.id, { examEditions: next });
      return next;
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("exam edition save");
      return null;
    }
    const { error } = await supabaseAdmin()
      .from("profiles")
      .update({ exam_editions: next })
      .eq("id", user.id);
    if (error) {
      console.error(`[member] edition save failed for ${user.id}: ${error.message}`);
      return null;
    }
    return next;
  } catch (e) {
    console.error(`[member] edition save failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

/* Member baselines ------------------------------------------------------- */

/**
 * The member's Stage 1 baseline answers (migration 0074:
 * profiles.baselines) — the baseline follows the member (the seat's
 * ruling, Nov 14, 2026). Reads degrade to the empty map (the unit
 * faces fall back to the device mirror — honest, never a
 * manufactured answer). Writes REPORT failure (null) so the client
 * never treats an unsaved record as saved; the device mirror still
 * stands either way and the next signed-in mount carries it up.
 */
export async function getBaselines(user: SessionUser): Promise<MemberBaselines> {
  try {
    if (!supabaseConfigured()) {
      const profile = await new DevFileStore().getProfile(user.id);
      return sanitizeBaselines(profile?.baselines);
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("baselines");
      return {};
    }
    const { data, error } = await supabaseAdmin()
      .from("profiles")
      .select("baselines")
      .eq("id", user.id)
      .maybeSingle();
    if (error) {
      console.error(`[member] baselines read failed for ${user.id}: ${error.message}`);
      return {};
    }
    return sanitizeBaselines((data as { baselines?: unknown } | null)?.baselines);
  } catch (e) {
    console.error(`[member] baselines read failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return {};
  }
}

export async function setBaseline(
  user: SessionUser,
  unit: BaselineUnitSlug,
  answers: string[],
): Promise<MemberBaselines | null> {
  try {
    const next: MemberBaselines = { ...(await getBaselines(user)), [unit]: answers };
    if (!supabaseConfigured()) {
      await new DevFileStore().updateProfile(user.id, { baselines: next });
      return next;
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("baseline save");
      return null;
    }
    const { error } = await supabaseAdmin()
      .from("profiles")
      .update({ baselines: next })
      .eq("id", user.id);
    if (error) {
      console.error(`[member] baseline save failed for ${user.id}: ${error.message}`);
      return null;
    }
    return next;
  } catch (e) {
    console.error(`[member] baseline save failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

/* Profile (export read) ---------------------------------------------------- */

interface ProfileRow {
  id: string;
  email: string;
  display_name: string;
  target_certs: string[] | null;
  exam_date: string | null;
  exam_editions?: unknown;
  baselines?: unknown;
  interest?: string | null;
  story_started?: string | null;
  story_now?: string | null;
  story_headed?: string | null;
  story_why?: string | null;
  service_type?: string | null;
  service_years_band?: string | null;
  goal_type?: string | null;
  goal_cert?: string | null;
  goal_statement?: string | null;
  goal_date?: string | null;
  goal_state?: string | null;
  created_at: string;
  updated_at: string;
}

export async function getProfileForExport(user: SessionUser): Promise<Profile | null> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().getProfile(user.id);
    if (!supabaseAdminConfigured()) {
      noAdmin("profile export read");
      return null;
    }
    const { data, error } = await supabaseAdmin()
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();
    if (error || !data) {
      if (error) console.error(`[member] profile read failed for ${user.id}: ${error.message}`);
      return null;
    }
    const r = data as ProfileRow;
    return {
      id: r.id,
      email: r.email,
      displayName: r.display_name ?? "",
      targetCerts: (r.target_certs ?? []).filter((c): c is Profile["targetCerts"][number] =>
        ["fi1", "fi2", "cfi", "ff1", "ff2", "emt"].includes(c),
      ),
      interest: r.interest ?? null,
      examDate: r.exam_date ?? null,
      examEditions: sanitizeExamEditions(r.exam_editions),
      baselines: sanitizeBaselines(r.baselines),
      // Professional record (0025): enrichment row data joins the
      // by-request export like every other row set — story + goal
      // ride the profile read (credential + application reads live
      // in lib/career-record.server.ts).
      storyStarted: r.story_started ?? null,
      storyNow: r.story_now ?? null,
      storyHeaded: r.story_headed ?? null,
      storyWhy: r.story_why ?? null,
      serviceType: r.service_type ?? null,
      serviceYearsBand: r.service_years_band ?? null,
      goalType: r.goal_type ?? null,
      goalCert: r.goal_cert ?? null,
      goalStatement: r.goal_statement ?? null,
      goalDate: r.goal_date ?? null,
      goalState: r.goal_state ?? null,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  } catch (e) {
    console.error(`[member] profile read failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}
