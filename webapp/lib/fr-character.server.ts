/**
 * lib/fr-character.server.ts — SERVER-ONLY. FIRE & RESCUE: THE
 * CHARACTER SERVICE, SERVER MODULE (Stage 2, Nov 10, 2026).
 *
 * The S-2-form server layer on the estate's staged pattern (the
 * qotd-submit.server.ts / corrections.server.ts posture):
 * two faces of one shape —
 *  - DEV: a JSON file beside the dev store (PD_DEVDB_DIR,
 *    fire-rescue-characters.json), owner-keyed, so the rig/dev
 *    face round-trips exactly.
 *  - PRODUCTION: service-role reads/writes on
 *    public.fire_rescue_characters (migration 0070 —
 *    STAGED-NOT-APPLIED; filed in this build, applied at the
 *    Launch Sitting with the staged set). Until 0070 applies,
 *    production reads degrade to NO CHARACTER and production
 *    writes REPORT not-recorded (false) — the caller hears the
 *    truth instead of a silent drop, and no face ever claims a
 *    save the store didn't keep.
 *
 * Identity comes ONLY from the caller's session (the route
 * resolves it via getServerAccess); a payload can never name
 * another member. Nothing here throws into a route.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { sanitizeFrCharacter, type FrCharacter } from "./fr-character";

const TABLE = "fire_rescue_characters";

/* ── dev face ─────────────────────────────────────────────────── */

const DEV_DIR = process.env.PD_DEVDB_DIR ?? process.cwd();
const DEV_FILE = path.join(DEV_DIR, "fire-rescue-characters.json");

interface DevShape {
  rows?: Record<string, FrCharacter>;
}

async function devReadAll(): Promise<Record<string, FrCharacter>> {
  try {
    const raw = await fs.readFile(DEV_FILE, "utf8");
    const parsed = JSON.parse(raw) as DevShape;
    return parsed && typeof parsed.rows === "object" && parsed.rows ? parsed.rows : {};
  } catch {
    return {};
  }
}

async function devWriteAll(rows: Record<string, FrCharacter>): Promise<boolean> {
  try {
    await fs.mkdir(DEV_DIR, { recursive: true });
    await fs.writeFile(DEV_FILE, JSON.stringify({ rows }, null, 2), "utf8");
    return true;
  } catch (e) {
    console.error(`[fr-character] dev write failed: ${e instanceof Error ? e.message : String(e)}`);
    return false;
  }
}

/* ── the service ──────────────────────────────────────────────── */

/** The member's character, or null when none is recorded (or the
 * production store is unavailable — the honest zero state). */
export async function getFrCharacter(ownerId: string): Promise<FrCharacter | null> {
  if (!ownerId) return null;
  if (!supabaseConfigured()) {
    const rows = await devReadAll();
    const found = rows[ownerId];
    return found ? sanitizeFrCharacter(found) : null;
  }
  if (!supabaseAdminConfigured()) return null;
  try {
    const { data, error } = await supabaseAdmin()
      .from(TABLE)
      .select("record")
      .eq("owner_id", ownerId)
      .maybeSingle();
    if (error) {
      console.error(`[fr-character] read failed (0070 staged?): ${error.message}`);
      return null;
    }
    if (!data) return null;
    return sanitizeFrCharacter((data as { record?: unknown }).record);
  } catch (e) {
    console.error(`[fr-character] read threw: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

/** Save the member's character. Returns the sanitized record as
 * KEPT by the store, or null when the write did not land — the
 * caller must report failure honestly, never claim the save. */
export async function saveFrCharacter(ownerId: string, character: FrCharacter): Promise<FrCharacter | null> {
  if (!ownerId) return null;
  const clean = sanitizeFrCharacter(character);
  if (!clean || clean.name === "") return null;
  if (!supabaseConfigured()) {
    const rows = await devReadAll();
    const prior = rows[ownerId];
    const kept: FrCharacter = prior ? { ...clean, createdAt: prior.createdAt } : clean;
    rows[ownerId] = kept;
    return (await devWriteAll(rows)) ? kept : null;
  }
  if (!supabaseAdminConfigured()) return null;
  try {
    const { error } = await supabaseAdmin()
      .from(TABLE)
      .upsert(
        { owner_id: ownerId, record: clean, updated_at: clean.updatedAt },
        { onConflict: "owner_id" },
      );
    if (error) {
      console.error(`[fr-character] write failed (0070 staged?): ${error.message}`);
      return null;
    }
    return clean;
  } catch (e) {
    console.error(`[fr-character] write threw: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}
