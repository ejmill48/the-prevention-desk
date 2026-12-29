import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { latestExportRequest, recordExportRequest } from "@/lib/exportrequest.server";

/**
 * Own-data export REQUEST initiation (Phase 2 Lane C; Account
 * Deletion Spec §4, B-X2).
 *
 * The Oct 20, 2026 boundary: personal-data export is a by-request
 * right, fulfilled by hand through the HereToHelp path — it is NOT
 * an in-product download. This route therefore never returns member
 * data. It records the signed-in member's request (identity from the
 * access seam only; there is no parameter that names another member)
 * and reads back the member's own latest request so the profile card
 * can show its confirmation state.
 *
 *   GET  → { request: ExportRequestRecord | null }
 *   POST → { ok: true, request } — records a new request
 *
 * Signed-out gets a 401 and records nothing. This route REPLACES the
 * former GET /api/member/export download payload (removed in the
 * same lane): the member-facing behavior of that route — a GET that
 * returned the member's data for in-browser download — has ended.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to see your export requests." }, { status: 401 });
  }
  return NextResponse.json({ request: await latestExportRequest(access.user) });
}

export async function POST() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to request your data export." }, { status: 401 });
  }
  const request = await recordExportRequest(access.user);
  if (!request) {
    return NextResponse.json(
      { error: "That request didn't file — try again, or email HereToHelp@thepreventiondesk.com." },
      { status: 502 },
    );
  }
  return NextResponse.json({ ok: true, request });
}
