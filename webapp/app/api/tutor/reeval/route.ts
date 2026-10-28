import { NextResponse } from "next/server";
import { reevaluate, tutorRuntime } from "@/lib/tutor/service";

/**
 * POST /api/tutor/reeval — the Tool Roll re-evaluation coaching note
 * (spec §2.5). PLUS members for any cert; packet owners for owned certs.
 * Counts as one chat message against the daily cap.
 */
export async function POST(req: Request) {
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
