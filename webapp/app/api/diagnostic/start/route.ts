import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import {
  createDiagnosticSession,
  listDiagnosticSessions,
  persistSession,
} from "@/lib/diagnostic.server";
import { diagnosticPoolForRoute, DIAG_BUDGET_SEC, RouteNotClearedError, sprintEndState, type SprintRouteEdition } from "@/lib/diagnostic";
import { toPublicSet } from "@/lib/questions";

/**
 * Start (or resume) the signed-in candidate's diagnostic session.
 * Forms are assembled server-side from the candidate's per-enrolment
 * seed; the response carries PublicQuestions only — no answer key
 * ever reaches the browser. The active form is A until A is
 * submitted, then B (the Day 14 retest); a session with both forms
 * submitted is complete and a fresh POST starts a new enrolment.
 *
 * Intake selections (audit F-12): budget and delivery route are
 * live choices until Form A is submitted — a fresh POST updates and
 * persists them. After Form A they are locked (measurement
 * conditions do not change mid-enrolment) and the response says so.
 *
 * Enrolment gate (Diagnostic Code Enforcement, Oct 26, 2026): sign-in
 * alone never sufficed — the account must HOLD the diagnostic grant
 * for the governing route (an open session's own route, else the
 * requested route). A holder asking for the not-yet-cleared 2024
 * route still reaches the assembly 409 below; a non-holder is
 * refused here, before any session state is read or written.
 */
export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to run the diagnostic." }, { status: 401 });
  }
  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }
  const budgetRaw = typeof body.budgetSecPerQ === "number" ? body.budgetSecPerQ : DIAG_BUDGET_SEC;
  const budgetSecPerQ = [120, 150, 180, 240].includes(budgetRaw) ? budgetRaw : DIAG_BUDGET_SEC;
  const deliveryRoute = body.deliveryRoute === "paper" ? "paper" : "pronto";
  // Sprint route (Run #9): the route is chosen at enrolment and is a
  // property of the session. An existing open session keeps its own
  // route — a mid-enrolment route switch is a NEW enrolment, never a
  // mix (wrong-year buyers move routes, they never blend them).
  const routeEdition: SprintRouteEdition = body.routeEdition === 2024 ? 2024 : 2021;

  const existing = await listDiagnosticSessions(access.user);
  // The governing route: an open enrolment's own route (routes never
  // mix), else the route this POST asks to begin.
  const openSession = existing.find((s) => !s.submissions.A || !s.submissions.B) ?? null;
  const governingEdition: SprintRouteEdition = openSession
    ? (openSession.routeEdition ?? 2021)
    : routeEdition;
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  if (!access.canDiagnostic(governingEdition)) {
    return NextResponse.json(
      {
        error: `The diagnostic is an enrolled program — this account doesn't hold a diagnostic enrolment for the ${governingEdition} route.`,
        routeEdition: governingEdition,
      },
      { status: 403 },
    );
  }
  let session = existing.find((s) => !s.submissions.A || !s.submissions.B) ?? null;
  // FIX-3: an A-only session whose window has closed is ENDED —
  // Form B is never served for it (the submission would be
  // refused at the seam regardless). The start answers with the
  // end state instead of a form: the candidate learns the sprint
  // ended before spending a run, not after.
  if (session?.submissions.A && !session.submissions.B) {
    const sprint = sprintEndState(session.submissions);
    if (sprint.status === "ended-incomplete") {
      return NextResponse.json(
        {
          error: "Form B is closed — this sprint ended when its 14-day window closed.",
          routeEdition: session.routeEdition ?? 2021,
          sprint,
        },
        { status: 409 },
      );
    }
  }
  let settingsLocked = false;
  if (!session) {
    // Bureau Console Stage 1: a fresh enrolment is tagged at creation
    // under F-1 (S0-1 N-1) from the caller's entitlements.
    try {
      session = await createDiagnosticSession(
        access.user,
        { budgetSecPerQ, deliveryRoute, routeEdition },
        { entitlements: access.entitlements },
      );
    } catch (e) {
      if (e instanceof RouteNotClearedError) {
        // The route exists and is selectable; it does not serve
        // until assembly clears. The payload names these ASSEMBLY
        // blockers (audit SF-1): route clearance is the separate
        // routeClearance() checklist, never this list.
        return NextResponse.json(
          { error: "This sprint route is not cleared to run yet.", routeEdition, assemblyBlockers: e.blockers },
          { status: 409 },
        );
      }
      throw e;
    }
  } else if (!session.submissions.A) {
    if (session.budgetSecPerQ !== budgetSecPerQ || session.deliveryRoute !== deliveryRoute) {
      session.budgetSecPerQ = budgetSecPerQ;
      session.deliveryRoute = deliveryRoute;
      await persistSession(access.user, session);
    }
  } else {
    settingsLocked = true;
  }
  const formId: "A" | "B" = session.submissions.A ? "B" : "A";
  const routeNote =
    (session.routeEdition ?? 2021) !== routeEdition
      ? "Your open enrolment is on the " + String(session.routeEdition ?? 2021) + " route; routes never mix mid-enrolment — finish it or let it close before starting the other route."
      : null;
  const form = session.forms[formId];
  const pool = diagnosticPoolForRoute(session.routeEdition ?? 2021);
  const byId = new Map(pool.map((q) => [q.id, q]));
  const questions = toPublicSet(form.itemIds.map((id) => byId.get(id)!).filter(Boolean));
  return NextResponse.json({
    sessionId: session.id,
    formId,
    budgetSecPerQ: session.budgetSecPerQ,
    deliveryRoute: session.deliveryRoute,
    routeEdition: session.routeEdition ?? 2021,
    routeNote,
    settingsLocked,
    totalSec: session.budgetSecPerQ * form.itemIds.length,
    mix: form.mix,
    targetMix: form.targetMix,
    // Annex #11 (Nov 1, 2026): the form's counted draw basis, so
    // the runner's done face can state what the score was drawn
    // from. Null on forms assembled before the field existed.
    basis: form.basis ?? null,
    questions,
    alreadySubmitted: {
      A: Boolean(session.submissions.A),
      B: Boolean(session.submissions.B),
    },
  });
}
