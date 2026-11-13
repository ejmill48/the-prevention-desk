import type { MemberApplicationEntry, MemberDateEntry, SessionUser } from "./types";
import {
  EMPTY_GOAL,
  EMPTY_STORY,
  sanitizeGoal,
  sanitizeStory,
  type ApplicationInput,
  type Goal,
  type Story,
} from "./career-record";
import { listMemberDates } from "./memberdata.server";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { DevFileStore } from "./store.server";

/**
 * SERVER-ONLY professional record (Package 5 P2; Profile Enrichment
 * Exploration E2/E3/E6/E7(a), migration 0025) — the seam behind
 * /api/member/record and /api/member/applications.
 *
 * ED-10 SEPARATION (binding): everything in this module is PRIVATE
 * row data. It is never read by entitlement gates
 * (lib/entitlements.ts / lib/entitlements.server.ts), any Bridge or
 * department code, or any account gate — those modules do not import
 * this one, and this one does not import them except for the access
 * seam's identity type. Identity comes ONLY from the caller's
 * session user (resolved by the route through the access seam); a
 * payload can never name another member.
 *
 * Production: profiles story/goal columns + public.member_applications
 * (migration 0025), service role only — RLS enabled with no policies.
 * Wallet credentials are member_dates rows (lib/memberdata.server.ts).
 * Dev: the JSON file store, same owner keying.
 *
 * Failure posture mirrors the house rules: reads degrade to empty,
 * writes REPORT failure (null / false) so the UI never claims a save
 * the store didn't keep. Nothing here ever throws into a route.
 */

function noAdmin(what: string): void {
  console.error(`[career-record] SUPABASE_SERVICE_ROLE_KEY unset — ${what} unavailable.`);
}

/* Story + goal ----------------------------------------------------------- */

interface StoryGoalRow {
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
  target_certs?: string[] | null;
  exam_date?: string | null;
}

function storyFromRow(r: StoryGoalRow): Story {
  return (
    sanitizeStory({
      started: r.story_started ?? "",
      now: r.story_now ?? "",
      headed: r.story_headed ?? "",
      why: r.story_why ?? "",
      serviceType: r.service_type ?? null,
      serviceYearsBand: r.service_years_band ?? null,
    }) ?? EMPTY_STORY
  );
}

function goalFromRow(r: StoryGoalRow): Goal {
  return (
    sanitizeGoal({
      type: r.goal_type ?? null,
      cert: r.goal_cert ?? null,
      statement: r.goal_statement ?? "",
      date: r.goal_date ?? null,
      state: r.goal_state ?? null,
    }) ?? EMPTY_GOAL
  );
}

function storyFromProfile(p: {
  storyStarted?: string | null;
  storyNow?: string | null;
  storyHeaded?: string | null;
  storyWhy?: string | null;
  serviceType?: string | null;
  serviceYearsBand?: string | null;
}): Story {
  return storyFromRow({
    story_started: p.storyStarted,
    story_now: p.storyNow,
    story_headed: p.storyHeaded,
    story_why: p.storyWhy,
    service_type: p.serviceType,
    service_years_band: p.serviceYearsBand,
  });
}

function goalFromProfile(p: {
  goalType?: string | null;
  goalCert?: string | null;
  goalStatement?: string | null;
  goalDate?: string | null;
  goalState?: string | null;
}): Goal {
  return goalFromRow({
    goal_type: p.goalType,
    goal_cert: p.goalCert,
    goal_statement: p.goalStatement,
    goal_date: p.goalDate,
    goal_state: p.goalState,
  });
}

export interface StoryGoal {
  story: Story;
  goal: Goal;
}

export async function getStoryGoal(user: SessionUser): Promise<StoryGoal> {
  try {
    if (!supabaseConfigured()) {
      const profile = await new DevFileStore().getProfile(user.id);
      if (!profile) return { story: EMPTY_STORY, goal: EMPTY_GOAL };
      return { story: storyFromProfile(profile), goal: goalFromProfile(profile) };
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("professional record read");
      return { story: EMPTY_STORY, goal: EMPTY_GOAL };
    }
    const { data, error } = await supabaseAdmin()
      .from("profiles")
      .select(
        "story_started, story_now, story_headed, story_why, service_type, service_years_band, goal_type, goal_cert, goal_statement, goal_date, goal_state",
      )
      .eq("id", user.id)
      .maybeSingle();
    if (error) {
      console.error(`[career-record] record read failed for ${user.id}: ${error.message}`);
      return { story: EMPTY_STORY, goal: EMPTY_GOAL };
    }
    if (!data) return { story: EMPTY_STORY, goal: EMPTY_GOAL };
    const row = data as StoryGoalRow;
    return { story: storyFromRow(row), goal: goalFromRow(row) };
  } catch (e) {
    console.error(
      `[career-record] record read failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`,
    );
    return { story: EMPTY_STORY, goal: EMPTY_GOAL };
  }
}

/**
 * Save the story and/or the goal. The goal is the primary editor of
 * the precursor fields: a pass-certification goal writes its linked
 * cert into target_certs (added, never removing other targets) and
 * its date into exam_date — the same stored fields the My Record
 * form edits, never a forked copy. Returns the stored pair, or null
 * when the write failed.
 */
export async function saveStoryGoal(
  user: SessionUser,
  patch: { story?: Story; goal?: Goal },
): Promise<StoryGoal | null> {
  try {
    const current = await getStoryGoal(user);
    const story = patch.story ?? current.story;
    const goal = patch.goal ?? current.goal;
    if (!supabaseConfigured()) {
      const store = new DevFileStore();
      const profile = await store.ensureProfile(user.id, user.email);
      const extra: {
        targetCerts?: typeof profile.targetCerts;
        examDate?: string | null;
      } = {};
      if (patch.goal && goal.type === "pass-certification") {
        if (goal.cert && !profile.targetCerts.includes(goal.cert as (typeof profile.targetCerts)[number])) {
          extra.targetCerts = [
            ...profile.targetCerts,
            goal.cert as (typeof profile.targetCerts)[number],
          ];
        }
        if (goal.date) extra.examDate = goal.date;
      }
      await store.updateProfile(user.id, {
        storyStarted: story.started || null,
        storyNow: story.now || null,
        storyHeaded: story.headed || null,
        storyWhy: story.why || null,
        serviceType: story.serviceType,
        serviceYearsBand: story.serviceYearsBand,
        goalType: goal.type,
        goalCert: goal.cert,
        goalStatement: goal.statement || null,
        goalDate: goal.date,
        goalState: goal.state,
        ...extra,
      });
      await appendEntries(user, current, story, goal, patch);
      return { story, goal };
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("professional record save");
      return null;
    }
    const admin = supabaseAdmin();
    const update: Record<string, unknown> = {
      story_started: story.started || null,
      story_now: story.now || null,
      story_headed: story.headed || null,
      story_why: story.why || null,
      service_type: story.serviceType,
      service_years_band: story.serviceYearsBand,
      goal_type: goal.type,
      goal_cert: goal.cert,
      goal_statement: goal.statement || null,
      goal_date: goal.date,
      goal_state: goal.state,
    };
    if (patch.goal && goal.type === "pass-certification") {
      if (goal.date) update.exam_date = goal.date;
      if (goal.cert) {
        const { data } = await admin
          .from("profiles")
          .select("target_certs")
          .eq("id", user.id)
          .maybeSingle();
        const existing = ((data as StoryGoalRow | null)?.target_certs ?? []) as string[];
        if (!existing.includes(goal.cert)) update.target_certs = [...existing, goal.cert];
      }
    }
    const { error } = await admin.from("profiles").update(update).eq("id", user.id);
    if (error) {
      console.error(`[career-record] record save failed for ${user.id}: ${error.message}`);
      return null;
    }
    await appendEntries(user, current, story, goal, patch);
    return { story, goal };
  } catch (e) {
    console.error(
      `[career-record] record save failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`,
    );
    return null;
  }
}

/* Entries — the accumulation (Eric's Entries ruling, Nov 7, 2026) ------------
 * Your Story and Your Goal are ENTRIES in the member's Entries home:
 * a story that is added to over a career, goals that accumulate
 * rather than vanish on update. Every saveStoryGoal whose story or
 * goal arm CHANGES the stored value appends one dated entry (an
 * unchanged re-save mints nothing — the accumulation is of
 * substance, not clicks). The profile columns remain the CURRENT
 * story/goal every existing reader reads; entries are the growth
 * behind them. Production rows live in story_entries/goal_entries
 * (migration 0067, STAGED-NOT-APPLIED — until the Launch Sitting
 * applies it, appends log and pass: the columns carry the record,
 * exactly the journal's staged posture). Dev parity: entry arrays
 * on the dev profile record. ED-10 separation stands: entries are
 * private row data behind this seam, read by no gate. */

import { randomUUID } from "node:crypto";
import type { GoalEntryRecord, StoryEntryRecord } from "./types";

function sameStory(a: Story, b: Story): boolean {
  return (
    a.started === b.started &&
    a.now === b.now &&
    a.headed === b.headed &&
    a.why === b.why &&
    a.serviceType === b.serviceType &&
    a.serviceYearsBand === b.serviceYearsBand
  );
}

function sameGoal(a: Goal, b: Goal): boolean {
  return (
    a.type === b.type &&
    a.cert === b.cert &&
    a.statement === b.statement &&
    a.date === b.date &&
    a.state === b.state
  );
}

function storyHasText(s: Story): boolean {
  return Boolean(s.started || s.now || s.headed || s.why);
}

function goalHasSubstance(g: Goal): boolean {
  return Boolean(g.statement || g.type);
}

async function appendEntries(
  user: SessionUser,
  current: StoryGoal,
  story: Story,
  goal: Goal,
  patch: { story?: Story; goal?: Goal },
): Promise<void> {
  const storyEntry: StoryEntryRecord | null =
    patch.story && !sameStory(story, current.story) && storyHasText(story)
      ? {
          id: randomUUID(),
          started: story.started,
          now: story.now,
          headed: story.headed,
          why: story.why,
          serviceType: story.serviceType,
          serviceYearsBand: story.serviceYearsBand,
          createdAt: new Date().toISOString(),
        }
      : null;
  const goalEntry: GoalEntryRecord | null =
    patch.goal && !sameGoal(goal, current.goal) && goalHasSubstance(goal)
      ? {
          id: randomUUID(),
          type: goal.type,
          cert: goal.cert,
          statement: goal.statement,
          date: goal.date,
          state: goal.state,
          createdAt: new Date().toISOString(),
        }
      : null;
  if (!storyEntry && !goalEntry) return;
  try {
    if (!supabaseConfigured()) {
      const store = new DevFileStore();
      const profile = await store.getProfile(user.id);
      if (!profile) return;
      await store.updateProfile(user.id, {
        ...(storyEntry
          ? { storyEntries: [...(profile.storyEntries ?? []), storyEntry] }
          : {}),
        ...(goalEntry ? { goalEntries: [...(profile.goalEntries ?? []), goalEntry] } : {}),
      });
      return;
    }
    if (!supabaseAdminConfigured()) return;
    const admin = supabaseAdmin();
    if (storyEntry) {
      const { error } = await admin.from("story_entries").insert({
        id: storyEntry.id,
        owner_id: user.id,
        story_started: storyEntry.started || null,
        story_now: storyEntry.now || null,
        story_headed: storyEntry.headed || null,
        story_why: storyEntry.why || null,
        service_type: storyEntry.serviceType,
        service_years_band: storyEntry.serviceYearsBand,
        created_at: storyEntry.createdAt,
      });
      if (error) {
        console.error(`[career-record] story entry append failed (0067 staged?): ${error.message}`);
      }
    }
    if (goalEntry) {
      const { error } = await admin.from("goal_entries").insert({
        id: goalEntry.id,
        owner_id: user.id,
        goal_type: goalEntry.type,
        goal_cert: goalEntry.cert,
        goal_statement: goalEntry.statement || null,
        goal_date: goalEntry.date,
        goal_state: goalEntry.state,
        created_at: goalEntry.createdAt,
      });
      if (error) {
        console.error(`[career-record] goal entry append failed (0067 staged?): ${error.message}`);
      }
    }
  } catch (e) {
    console.error(
      `[career-record] entry append failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`,
    );
  }
}

/** The member's story entries, oldest first — or NULL when the
 *  production store is unavailable (0067 unapplied / admin
 *  unconfigured), the journal's honest-null pattern. */
export async function listStoryEntries(
  user: SessionUser,
): Promise<StoryEntryRecord[] | null> {
  try {
    if (!supabaseConfigured()) {
      const profile = await new DevFileStore().getProfile(user.id);
      return profile?.storyEntries ?? [];
    }
    if (!supabaseAdminConfigured()) return null;
    const { data, error } = await supabaseAdmin()
      .from("story_entries")
      .select("*")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: true });
    if (error) {
      console.error(`[career-record] story entries read failed: ${error.message}`);
      return null;
    }
    return ((data ?? []) as Record<string, unknown>[]).map((r) => ({
      id: String(r.id),
      started: (r.story_started as string) ?? "",
      now: (r.story_now as string) ?? "",
      headed: (r.story_headed as string) ?? "",
      why: (r.story_why as string) ?? "",
      serviceType: (r.service_type as string) ?? null,
      serviceYearsBand: (r.service_years_band as string) ?? null,
      createdAt: String(r.created_at),
    }));
  } catch (e) {
    console.error(
      `[career-record] story entries read failed: ${e instanceof Error ? e.message : String(e)}`,
    );
    return null;
  }
}

/** The member's goal entries, oldest first — NULL on the same
 *  honest-unavailable terms as listStoryEntries. */
export async function listGoalEntries(
  user: SessionUser,
): Promise<GoalEntryRecord[] | null> {
  try {
    if (!supabaseConfigured()) {
      const profile = await new DevFileStore().getProfile(user.id);
      return profile?.goalEntries ?? [];
    }
    if (!supabaseAdminConfigured()) return null;
    const { data, error } = await supabaseAdmin()
      .from("goal_entries")
      .select("*")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: true });
    if (error) {
      console.error(`[career-record] goal entries read failed: ${error.message}`);
      return null;
    }
    return ((data ?? []) as Record<string, unknown>[]).map((r) => ({
      id: String(r.id),
      type: (r.goal_type as string) ?? null,
      cert: (r.goal_cert as string) ?? null,
      statement: (r.goal_statement as string) ?? "",
      date: (r.goal_date as string) ?? null,
      state: (r.goal_state as string) ?? null,
      createdAt: String(r.created_at),
    }));
  } catch (e) {
    console.error(
      `[career-record] goal entries read failed: ${e instanceof Error ? e.message : String(e)}`,
    );
    return null;
  }
}

/* Applications ------------------------------------------------------------- */

interface ApplicationRow {
  id: string;
  department: string;
  position: string | null;
  applied_date: string | null;
  status: string;
  next_step: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

function rowToApplication(r: ApplicationRow): MemberApplicationEntry {
  return {
    id: r.id,
    department: r.department,
    position: r.position ?? "",
    appliedDate: r.applied_date ?? null,
    status: r.status,
    nextStep: r.next_step ?? "",
    notes: r.notes ?? "",
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

const APP_COLUMNS =
  "id, department, position, applied_date, status, next_step, notes, created_at, updated_at";

export async function listApplications(user: SessionUser): Promise<MemberApplicationEntry[]> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().listApplications(user.id);
    if (!supabaseAdminConfigured()) {
      noAdmin("applications");
      return [];
    }
    const { data, error } = await supabaseAdmin()
      .from("member_applications")
      .select(APP_COLUMNS)
      .eq("user_id", user.id)
      .order("created_at", { ascending: true });
    if (error) {
      console.error(`[career-record] applications read failed for ${user.id}: ${error.message}`);
      return [];
    }
    return ((data ?? []) as ApplicationRow[]).map(rowToApplication);
  } catch (e) {
    console.error(
      `[career-record] applications read failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`,
    );
    return [];
  }
}

export async function addApplication(
  user: SessionUser,
  input: ApplicationInput,
): Promise<MemberApplicationEntry | null> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().addApplication(user.id, input);
    if (!supabaseAdminConfigured()) {
      noAdmin("application save");
      return null;
    }
    const { data, error } = await supabaseAdmin()
      .from("member_applications")
      .insert({
        user_id: user.id,
        department: input.department,
        position: input.position || null,
        applied_date: input.appliedDate,
        status: input.status,
        next_step: input.nextStep || null,
        notes: input.notes || null,
      })
      .select(APP_COLUMNS)
      .single();
    if (error) {
      console.error(`[career-record] application save failed for ${user.id}: ${error.message}`);
      return null;
    }
    return rowToApplication(data as ApplicationRow);
  } catch (e) {
    console.error(
      `[career-record] application save failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`,
    );
    return null;
  }
}

export async function updateApplication(
  user: SessionUser,
  id: string,
  input: ApplicationInput,
): Promise<MemberApplicationEntry | null> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().updateApplication(user.id, id, input);
    if (!supabaseAdminConfigured()) {
      noAdmin("application update");
      return null;
    }
    // Owner-scoped update: another member's id matches nothing.
    const { data, error } = await supabaseAdmin()
      .from("member_applications")
      .update({
        department: input.department,
        position: input.position || null,
        applied_date: input.appliedDate,
        status: input.status,
        next_step: input.nextStep || null,
        notes: input.notes || null,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", user.id)
      .eq("id", id)
      .select(APP_COLUMNS)
      .maybeSingle();
    if (error) {
      console.error(`[career-record] application update failed for ${user.id}: ${error.message}`);
      return null;
    }
    return data ? rowToApplication(data as ApplicationRow) : null;
  } catch (e) {
    console.error(
      `[career-record] application update failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`,
    );
    return null;
  }
}

export async function deleteApplication(user: SessionUser, id: string): Promise<boolean> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().deleteApplication(user.id, id);
    if (!supabaseAdminConfigured()) {
      noAdmin("application delete");
      return false;
    }
    const { data, error } = await supabaseAdmin()
      .from("member_applications")
      .delete()
      .eq("user_id", user.id)
      .eq("id", id)
      .select("id");
    if (error) {
      console.error(`[career-record] application delete failed for ${user.id}: ${error.message}`);
      return false;
    }
    return (data ?? []).length > 0;
  } catch (e) {
    console.error(
      `[career-record] application delete failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`,
    );
    return false;
  }
}

/* Export reads ------------------------------------------------------------- */

/**
 * By-request export reads (TDOC-9 lineage): enrichment row data joins
 * the member's own export like every other row set. These are reads
 * for the fulfillment path only — no product surface downloads them.
 * Credentials are the wallet's member_dates rows (certification kind).
 */
export async function listCredentialsForExport(
  user: SessionUser,
): Promise<MemberDateEntry[]> {
  const dates = await listMemberDates(user);
  return dates.filter((d) => d.kind === "certification");
}

export async function listApplicationsForExport(
  user: SessionUser,
): Promise<MemberApplicationEntry[]> {
  return listApplications(user);
}

export async function getStoryGoalForExport(user: SessionUser): Promise<StoryGoal> {
  return getStoryGoal(user);
}
