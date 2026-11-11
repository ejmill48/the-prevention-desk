import { supabaseConfigured } from "./auth.supabase";
import { isOwnerCompRecord } from "./entitlements";
import { DevFileStore } from "./store.server";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";

/**
 * THE OWNER-COMP MARKER — server seam (Owner Defect #7 follow-on,
 * Oct 30, 2026; Eric ruled proposal (B) at the seat: an OWNER
 * label carried by a marker, never by a name).
 *
 * The marker's whole substance: an ops grant record of the
 * owner-comp operation stands for this account. The records live
 * server-side only by design — public.ops_grants is service-role
 * only (migration 0012: "clients get nothing, ever"), and the dev
 * face is the file store's GrantRecord list — so the client can
 * never read them, and this seam answers the one boolean the
 * label derivation needs (lib/entitlements.ts memberAccessClass's
 * opts.ownerComp) and nothing more: no record, no slug list, and
 * no identity crosses to the client. The account is identified by
 * the verified session's user id (plus, in dev mode, the mirror
 * account the session's email resolves to — the dev store keys
 * its grants on the mirror id; /api/dev/entitlements resolves the
 * same way).
 *
 * The read itself is isOwnerCompRecord (lib/entitlements.ts): the
 * "owner-comp" kind/source is shared with the Diagnostic
 * enrolment's admin arm, so kind alone names nothing — a record
 * counts only when its covered set carries the owner-comp's
 * full-access signature (every PLUS term + All-Access in one
 * record's partition), which the enrolment's one-route records
 * can never hold.
 *
 * FAIL-SOFT, toward the truth the rows alone tell: any read error
 * (admin unconfigured, store unreachable) answers false — the
 * face then derives paid/granted/free from the entitlement rows
 * exactly as the Defect #7 cure built — never an invented OWNER.
 */
export async function hasOwnerCompGrant(userIds: string[]): Promise<boolean> {
  const ids = [...new Set(userIds.filter((id) => typeof id === "string" && id.length > 0))];
  if (ids.length === 0) return false;
  try {
    if (supabaseConfigured()) {
      if (!supabaseAdminConfigured()) return false;
      const { data, error } = await supabaseAdmin()
        .from("ops_grants")
        .select("slugs_granted, slugs_already_active")
        .in("user_id", ids)
        .eq("source", "owner-comp");
      if (error) {
        console.error(`[owner-comp] ops_grants read failed: ${error.message}`);
        return false;
      }
      return (data ?? []).some((row) =>
        isOwnerCompRecord({
          kind: "owner-comp",
          slugsGranted: (row.slugs_granted ?? []) as string[],
          slugsAlreadyActive: (row.slugs_already_active ?? []) as string[],
        }),
      );
    }
    const grants = await new DevFileStore().listGrants();
    return grants.some(
      (g) => g.userId !== null && ids.includes(g.userId) && isOwnerCompRecord(g),
    );
  } catch (e) {
    console.error(`[owner-comp] marker read failed: ${e instanceof Error ? e.message : String(e)}`);
    return false;
  }
}
