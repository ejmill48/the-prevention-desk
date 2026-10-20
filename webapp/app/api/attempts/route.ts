import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { listAttempts } from "@/lib/attempts.server";

/**
 * The signed-in member's graded-run history (newest first) — the data
 * behind the profile's diagnostics / Desk Check history card. Identity
 * comes only from the server access seam (verified Supabase token in
 * production, the dev session cookie locally); a visitor gets a 401 and
 * no data, mirroring /api/grade's posture.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to see your diagnostics." }, { status: 401 });
  }
  const attempts = await listAttempts(access.user);
  return NextResponse.json({ attempts });
}
