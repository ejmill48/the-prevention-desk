/**
 * POST /api/member/rail/evaluate — the Next-Rep Rail's decision seam
 * (Block 4). Signed-in members only. The server builds the §5 payload
 * from the member's real records (lib/rail-payload.server.ts) and the
 * guard engine decides (lib/next-rep-engine.ts). The ONE client fact
 * merged in is the MissDeck due count — the deck lives in the
 * member's own browser, so its count is reported by the deck's owner
 * and is exactly as authoritative as the deck itself. Nothing is
 * written here; impressions/dismissals post to /api/member/rail.
 */
import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { buildRailPayload } from "@/lib/rail-payload.server";
import { evaluateRail } from "@/lib/next-rep-engine";
import type { SurfaceContext } from "@/lib/next-rep";


export async function POST(req: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }
  let body: { surface?: unknown; missDueCount?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }
  const surface: SurfaceContext = body.surface === "library" ? "library" : "dashboard";
  const dueRaw = typeof body.missDueCount === "number" ? body.missDueCount : null;
  const dueCount = dueRaw != null && Number.isFinite(dueRaw) && dueRaw >= 0 ? Math.floor(dueRaw) : null;

  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  const payload = await buildRailPayload(access.user, access.entitlements, surface);
  if (dueCount != null) payload.freeAlt = { dueCount, label: "MissDeck review" };
  const decision = evaluateRail(payload);
  return NextResponse.json({ decision });
}
