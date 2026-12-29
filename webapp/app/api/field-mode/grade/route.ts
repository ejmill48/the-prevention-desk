import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { gradeFieldDrill } from "@/lib/fieldmode";

/**
 * Grade a Field Mode lookup drill (Run #5, Oct 27, 2026).
 *
 * The key never leaves the server: the client holds PublicDrills
 * (scenario, prompt, options — no answerIndex, no why), and this
 * route is the only path that can judge a choice. The wire is never
 * trusted and the refusals are layered, each in the estate's shape:
 * no session → 401; a session without an issued field-mode grant →
 * 403 (the enrolment gate, enforced here and not merely on the
 * page); an unknown jurisdiction, an unbuilt jurisdiction, an
 * unknown drill, or a malformed choice → 404, answered identically
 * so the response itself teaches nothing about what exists behind
 * the gate. Grading reads only built overlays — for an unbuilt
 * jurisdiction there is no key material on the server to leak.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "That request didn't parse." }, { status: 400 });
  }
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to run Field Mode drills." }, { status: 401 });
  }
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  if (!access.canFieldMode()) {
    return NextResponse.json(
      { error: "Field Mode opens under an issued grant, and this account doesn't hold one." },
      { status: 403 },
    );
  }
  const state = typeof body.state === "string" ? body.state : "";
  const drillId = typeof body.drillId === "string" ? body.drillId : "";
  const grade = gradeFieldDrill(state, drillId, body.choice);
  if (!grade) {
    return NextResponse.json({ error: "That drill isn't on file." }, { status: 404 });
  }
  return NextResponse.json({ grade });
}
