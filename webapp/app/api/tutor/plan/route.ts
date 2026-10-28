import { NextResponse } from "next/server";
import { makePlan, tutorRuntime } from "@/lib/tutor/service";

/**
 * POST /api/tutor/plan — PLUS study-plan synthesis (spec §2.1/§2.6).
 * PLUS only, with its own ≤1/day sub-cap in tutor_usage_daily.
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
  const result = await makePlan(rt, typeof body.cert === "string" ? body.cert : null);
  return NextResponse.json(result.body, { status: result.status });
}
