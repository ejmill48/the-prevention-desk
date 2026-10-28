import type { SessionUser } from "./types";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { DevFileStore } from "./store.server";
import { sanitizePacketDoc, type PacketDoc } from "./packet";

/**
 * SERVER-ONLY background-packet data (Background Packet Builder,
 * 2026-10-19) — the seam behind /api/career/background-packet.
 *
 * Production: public.career_background_packets (migration 0019), read/
 * written with the service role; RLS is enabled with an owner-only
 * SELECT policy and no write policies, so these service-role calls are
 * the only write path, and every one is keyed by the session user's id
 * from the access seam — a payload can never name another member. Dev:
 * the JSON file store, same owner keying.
 *
 * PRIVACY (the build record's §3 posture — the design gate for this
 * product, signed before build): this is the most sensitive data class
 * the Desk touches — a member's real residences, employment history,
 * references, and disclosures.
 *   - Draft on the device; store only on the member's explicit Save.
 *     The saved document lives in the member's own account space (one
 *     row per member), owner-keyed from the session.
 *   - Minimization: the builder NEVER asks for a Social Security
 *     number (in full or in part), a driver's-license number, any
 *     financial account number, or any document upload. The document
 *     checklist tracks what the member has gathered — the Desk never
 *     receives copies of a member's real documents.
 *   - Packet content is NEVER logged — failure logs below carry the
 *     user id and the error message only, never document text. It is
 *     never scored, never shared, and read by NO judge, NO game
 *     system, and NO entitlement gate. Check reports are computed on
 *     demand and never stored; the cross-check runs only at the
 *     member's explicit request, server-side, against the member's
 *     OWN resume document and latest practice submission.
 *   - Retention: the document lives until the member deletes it
 *     (in-tool Delete) or deletes their account (FK cascade in
 *     production; dev-store purge in applyDevDeletion). Export
 *     includes it: it is the member's own data (TDOC-9 pattern).
 *
 * Failure posture mirrors the house rules: reads degrade to the honest
 * empty state, writes REPORT failure (false) so the UI never claims a
 * save that didn't land. Nothing here throws into a route. Until
 * migration 0019 runs, production reads/writes fail soft the same
 * way — the tool shows its empty state, never another member's data
 * and never a fake save.
 */

function noAdmin(what: string): void {
  console.error(`[packet] SUPABASE_SERVICE_ROLE_KEY unset — ${what} unavailable.`);
}

/* Background packet document ------------------------------------------- */

export async function getPacketDoc(user: SessionUser): Promise<PacketDoc | null> {
  try {
    if (!supabaseConfigured()) {
      const rec = await new DevFileStore().getBackgroundPacket(user.id);
      return rec ? sanitizePacketDoc(rec.doc) : null;
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("packet read");
      return null;
    }
    const { data, error } = await supabaseAdmin()
      .from("career_background_packets")
      .select("doc")
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) {
      console.error(`[packet] packet read failed for ${user.id}: ${error.message}`);
      return null;
    }
    return data ? sanitizePacketDoc((data as { doc: unknown }).doc) : null;
  } catch (e) {
    console.error(`[packet] packet read failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

export async function savePacketDoc(user: SessionUser, doc: PacketDoc): Promise<boolean> {
  const stamped: PacketDoc = { ...doc, updatedAt: new Date().toISOString() };
  try {
    if (!supabaseConfigured()) {
      await new DevFileStore().saveBackgroundPacket({ userId: user.id, doc: stamped });
      return true;
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("packet save");
      return false;
    }
    const { error } = await supabaseAdmin()
      .from("career_background_packets")
      .upsert({ user_id: user.id, doc: stamped, updated_at: stamped.updatedAt }, { onConflict: "user_id" });
    if (error) {
      console.error(`[packet] packet save failed for ${user.id}: ${error.message}`);
      return false;
    }
    return true;
  } catch (e) {
    console.error(`[packet] packet save failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return false;
  }
}

export async function deletePacketDoc(user: SessionUser): Promise<boolean> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().deleteBackgroundPacket(user.id);
    if (!supabaseAdminConfigured()) {
      noAdmin("packet delete");
      return false;
    }
    const { error } = await supabaseAdmin().from("career_background_packets").delete().eq("user_id", user.id);
    if (error) {
      console.error(`[packet] packet delete failed for ${user.id}: ${error.message}`);
      return false;
    }
    return true;
  } catch (e) {
    console.error(`[packet] packet delete failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return false;
  }
}
