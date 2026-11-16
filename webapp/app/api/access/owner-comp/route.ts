import { NextResponse } from "next/server";
import { supabaseConfigured } from "@/lib/auth.supabase";
import { getServerAccess } from "@/lib/entitlements.server";
import { hasOwnerCompGrant } from "@/lib/ownercomp.server";
import { DevFileStore } from "@/lib/store.server";

/**
 * GET /api/access/owner-comp — the owner-comp marker's one client
 * channel (Owner Defect #7 follow-on, Oct 30, 2026).
 *
 * The ops grant records that distinguish the owner's account are
 * service-role only (public.ops_grants, migration 0012) — the
 * client can never read them, and must never be handed them. This
 * route derives the account from the VERIFIED session
 * (getServerAccess — the cookie session in dev mode, the verified
 * Supabase token in production, the mobile bearer <redacted> where it
 * applies), resolves the marker server-side
 * (lib/ownercomp.server.ts), and returns exactly one boolean.
 * Nothing about the records — no slugs, no dates, no grantor —
 * crosses. lib/auth.tsx rides this fetch on session applications
 * the same way the creation signal rides its POST (politeness
 * refs client-side; the answer is a read, idempotent and cheap).
 *
 * Dev mode: the file store keys its grant records on the MIRROR
 * account (the /api/dev/register mirror), whose id can differ
 * from the browser session's local id — so the mirror the
 * session's email resolves to is checked alongside the session
 * id, the same resolution /api/dev/entitlements performs.
 * Signed out (or any failure resolving the marker) answers
 * { ownerComp: false } — the label then derives from the
 * entitlement rows alone, exactly as the Defect #7 cure built.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ ownerComp: false }, { headers: { "Cache-Control": "no-store" } });
  }
  const ids = [access.user.id];
  if (!supabaseConfigured()) {
    try {
      const mirror = await new DevFileStore().findUserByEmail(access.user.email);
      if (mirror) ids.push(mirror.id);
    } catch {
      // The session id alone still gets its read; a mirror
      // resolution failure never invents a marker.
    }
  }
  const ownerComp = await hasOwnerCompGrant(ids);
  return NextResponse.json({ ownerComp }, { headers: { "Cache-Control": "no-store" } });
}
