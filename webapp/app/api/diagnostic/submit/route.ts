import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { getDiagnosticSession, submitDiagnosticForm } from "@/lib/diagnostic.server";
import { sprintEndState } from "@/lib/diagnostic";

/**
 * Submit one diagnostic form. Telemetry is sanitized server-side
 * against the form's own item set, graded against the bank here, and
 * the computed pace profile + fix packet are stored with the session
 * and returned for the immediate readout. A form grades once.
 */
export async function POST(request: Request) {
  // FIX-3: the submission instant is the instant this request was
  // received — it governs the interval decision and becomes the
  // stored submittedAt, even if grading finishes after the close.
  const receivedAt = new Date();
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to submit the diagnostic." }, { status: 401 });
  }
  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const sessionId = typeof body.sessionId === "string" ? body.sessionId : "";
  const formId = body.formId === "B" ? "B" : body.formId === "A" ? "A" : null;
  if (!sessionId || !formId) {
    return NextResponse.json({ error: "sessionId and formId are required." }, { status: 400 });
  }
  // Enrolment gate (Diagnostic Code Enforcement, Oct 26, 2026): a
  // submission grades only for an account holding a diagnostic grant
  // — and for THIS session, the session's own route grant (routes
  // never mix; a lapsed or foreign-route grant grades nothing).
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  if (!access.canDiagnostic()) {
    return NextResponse.json(
      { error: "The diagnostic is an enrolled program — this account doesn't hold a diagnostic enrolment." },
      { status: 403 },
    );
  }
  const session = await getDiagnosticSession(access.user, sessionId);
  if (!session) {
    return NextResponse.json({ error: "Unknown diagnostic session." }, { status: 404 });
  }
  if (!access.canDiagnostic(session.routeEdition ?? 2021)) {
    return NextResponse.json(
      {
        error: `The diagnostic is an enrolled program — this account doesn't hold a diagnostic enrolment for the ${session.routeEdition ?? 2021} route.`,
      },
      { status: 403 },
    );
  }
  // FIX-3 refusal shape: a Form B for an ended-incomplete sprint
  // is refused HERE with its reason (409 + the end state), in the
  // estate's refusal language — never graded, never a bare 500.
  // The submit-path guard in submitDiagnosticForm re-derives the
  // same boundary from the same derivation (defense in depth).
  if (formId === "B") {
    const sprint = sprintEndState(session.submissions, receivedAt);
    if (sprint.status === "ended-incomplete") {
      return NextResponse.json(
        {
          error: "Form B is closed — this sprint ended when its 14-day window closed.",
          sprint,
        },
        { status: 409 },
      );
    }
  }
  const result = await submitDiagnosticForm(access.user, session, formId, body.telemetry, receivedAt);
  if (!result) {
    return NextResponse.json({ error: "Could not grade this form." }, { status: 500 });
  }
  return NextResponse.json({ formId, profile: result.profile, fix: result.fix });
}
