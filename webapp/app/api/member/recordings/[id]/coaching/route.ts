import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { generateCoaching } from "@/lib/recordings-coaching.server";

/**
 * Coaching — generated on the member's explicit request, on the
 * CORRECTED TRANSCRIPT only (design §7). No model ever receives
 * audio (the voice fence, GH-K4).
 *
 * Until Eric passes the coaching criteria (D-OB-2 — his reserved
 * approval), the engine answers the honest awaiting state and
 * nothing is scored: the criteria seam in
 * lib/recordings-coaching.server.ts is the whole story, and this
 * route adds no path around it.
 *
 *   POST → { state: "generated", coaching } |
 *          { state: "awaiting_criteria" } |
 *          { state: "no_transcript" } |
 *          { state: "unavailable" } | 404 (not the member's
 *          recording — indistinguishable from missing)
 */
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to hear your coaching." }, { status: 401 });
  }
  const { id } = await params;
  const outcome = await generateCoaching(access.user, id);
  if (outcome.state === "missing") {
    return NextResponse.json({ error: "That recording isn't on your shelf." }, { status: 404 });
  }
  if (outcome.state === "generated") {
    return NextResponse.json({ state: outcome.state, coaching: outcome.coaching });
  }
  return NextResponse.json({ state: outcome.state });
}
