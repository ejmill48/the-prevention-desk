import { promises as fs } from "node:fs";
import path from "node:path";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";

/**
 * SERVER-ONLY rail state (Next-Rep build, Oct 24, 2026) — the
 * suppression + impression record the ranker reads (§5 payload:
 * dismissed_skus · last_paid_impression_at · target impressions ·
 * recent primary kinds · taste states). Production:
 * public.rail_member_state via the service role (migration 0033,
 * staged). Dev: a JSON file beside the dev database. Best-effort
 * like every telemetry write: a failed write never breaks a member's
 * page; reads degrade to the empty state (which renders free reps).
 */

export interface RailMemberState {
  dismissedSkus: string[];
  tasteStates: Record<string, string>;
  impressions: { patternId: string; variant: string; kind: "paid" | "free"; at: string }[];
}

const EMPTY: RailMemberState = { dismissedSkus: [], tasteStates: {}, impressions: [] };
const DEV_FILE = () => path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), ".rail-state.json");

type FileShape = Record<string, RailMemberState>;

async function readFileShape(): Promise<FileShape> {
  try {
    return JSON.parse(await fs.readFile(DEV_FILE(), "utf8")) as FileShape;
  } catch {
    return {};
  }
}

export async function getRailState(userId: string): Promise<RailMemberState> {
  try {
    if (!supabaseConfigured()) {
      const shape = await readFileShape();
      return shape[userId] ?? EMPTY;
    }
    if (!supabaseAdminConfigured()) return EMPTY;
    const { data, error } = await supabaseAdmin()
      .from("rail_member_state")
      .select("state")
      .eq("user_id", userId)
      .maybeSingle();
    if (error || !data) return EMPTY;
    return (data.state as RailMemberState) ?? EMPTY;
  } catch {
    return EMPTY;
  }
}

export async function mutateRailState(
  userId: string,
  fn: (s: RailMemberState) => RailMemberState,
): Promise<boolean> {
  try {
    const current = await getRailState(userId);
    const next = fn({ ...current, impressions: [...current.impressions] });
    if (!supabaseConfigured()) {
      const shape = await readFileShape();
      shape[userId] = next;
      await fs.writeFile(DEV_FILE(), JSON.stringify(shape), "utf8");
      return true;
    }
    if (!supabaseAdminConfigured()) return false;
    const { error } = await supabaseAdmin()
      .from("rail_member_state")
      .upsert({ user_id: userId, state: next, updated_at: new Date().toISOString() });
    return !error;
  } catch {
    return false;
  }
}
