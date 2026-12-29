import { NextResponse } from "next/server";
import { reevaluate, tutorRuntime } from "@/lib/tutor/service";
import { tutorDisabledBody, tutorPublicLive } from "@/lib/tutor/standup";

/**
 * POST /api/tutor/reeval — the Tool Roll re-evaluation coaching note
 * (spec §2.5). PLUS members for any cert; packet owners for owned certs.
 * Counts as one chat message against the daily cap.
 *
 * STAND-UP POSTURE (Oct 29, 2026): until the Launch Sitting flips
 * TUTOR_PUBLIC_ENABLED, this endpoint refuses every invocation at
 * the API layer (503, state "disabled") before the runtime or the
 * service is reached (lib/tutor/standup.ts).
 */
export async function POST(req: Request) {
  if (!tutorPublicLive()) {
    return NextResponse.json(tutorDisabledBody(), { status: 503 });
  }
  const rt = await tutorRuntime();
  if (!rt.access.user) {
    return NextResponse.json({ error: "Sign in to talk to Dispatch." }, { status: 401 });
  }
  let body: { cert?: unknown };
  try {
    body = (await req.json()) as { cert?: unknown };
  } catch {
    return NextResponse.json({ error: "Expected a JSON body." }, { status: 400 });
  }
  const result = await reevaluate(rt, typeof body.cert === "string" ? body.cert : null);
  return NextResponse.json(result.body, { status: result.status });
}
