import { NextResponse } from "next/server";
import { explainQuestion, tutorRuntime } from "@/lib/tutor/service";
import { tutorDisabledBody, tutorPublicLive } from "@/lib/tutor/standup";

/**
 * POST /api/tutor/explain — the shared Explain-this cache (spec §2.1/§2.4).
 * Visitors get 401 (visitor tutor content is pre-rendered, never routed).
 * Entitlement is checked before the cache is consulted; a cache miss for a
 * question the caller may not learn generates nothing (battery D2).
 *
 * STAND-UP POSTURE (Oct 29, 2026): until the Launch Sitting flips
 * TUTOR_PUBLIC_ENABLED, this endpoint refuses every invocation at
 * the API layer (503, state "disabled") before the runtime, the
 * service, or the cache is reached (lib/tutor/standup.ts).
 */
export async function POST(req: Request) {
  if (!tutorPublicLive()) {
    return NextResponse.json(tutorDisabledBody(), { status: 503 });
  }
  const rt = await tutorRuntime();
  if (!rt.access.user) {
    return NextResponse.json(
      { error: "Sign in to talk to Dispatch about a question." },
      { status: 401 },
    );
  }
  let body: { questionId?: unknown };
  try {
    body = (await req.json()) as { questionId?: unknown };
  } catch {
    return NextResponse.json({ error: "Expected a JSON body." }, { status: 400 });
  }
  if (typeof body.questionId !== "string" || !body.questionId) {
    return NextResponse.json({ error: "questionId is required." }, { status: 400 });
  }
  const result = await explainQuestion(rt, body.questionId);
  return NextResponse.json(result.body, { status: result.status });
}
