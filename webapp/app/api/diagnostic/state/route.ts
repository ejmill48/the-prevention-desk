import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { listDiagnosticSessions } from "@/lib/diagnostic.server";
import { deltaProfile, sprintEndState } from "@/lib/diagnostic";

/**
 * The candidate's diagnostic state: sessions with their stored
 * profiles, the FIX-3 sprint end state derived from the stored
 * submission stamps (lib/diagnostic.ts sprintEndState — the one
 * derivation), and the Day 0 → final form delta when the sprint
 * COMPLETED (Form B inside the window). An ended-incomplete
 * sprint serves its Form A profile and no delta — never a
 * fabricated one. Identity from the server access seam only.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to see your diagnostic." }, { status: 401 });
  }
  // Enrolment gate (Diagnostic Code Enforcement, Oct 26, 2026): the
  // state of a diagnostic enrolment is served only to an account
  // holding a diagnostic grant (either route).
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  if (!access.canDiagnostic()) {
    return NextResponse.json(
      { error: "The diagnostic is an enrolled program — this account doesn't hold a diagnostic enrolment." },
      { status: 403 },
    );
  }
  const sessions = await listDiagnosticSessions(access.user);
  const out = sessions.map((s) => {
    const a = s.submissions.A;
    const b = s.submissions.B;
    const sprint = sprintEndState(s.submissions);
    return {
      id: s.id,
      createdAt: s.createdAt,
      budgetSecPerQ: s.budgetSecPerQ,
      deliveryRoute: s.deliveryRoute,
      routeEdition: s.routeEdition ?? 2021,
      orientationCompletedAt: s.orientationCompletedAt,
      forms: {
        A: a
          ? {
              profile: a.profile,
              fix: a.fix,
              submittedAt: a.submittedAt,
              mix: s.forms.A.mix,
              basis: s.forms.A.basis ?? null,
            }
          : null,
        B: b
          ? {
              profile: b.profile,
              fix: b.fix,
              submittedAt: b.submittedAt,
              mix: s.forms.B.mix,
              basis: s.forms.B.basis ?? null,
            }
          : null,
      },
      sprint,
      delta: a && b && sprint.status === "complete" ? deltaProfile(a.profile, b.profile) : null,
    };
  });
  return NextResponse.json({ sessions: out });
}
