import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { listDiagnosticSessions, stampOrientation } from "@/lib/diagnostic.server";
import { RouteNotClearedError, type SprintRouteEdition } from "@/lib/diagnostic";

/**
 * Early Training completion (§5.1: the sprint's first recorded
 * event; audit F-08). ROUTE-EXPLICIT (audit SF-2, Oct 26, 2026):
 * the caller names its route edition (?edition=2021|2024 — each
 * Early Training page passes its own), and the stamp is read from
 * / written to THAT route's enrolment only. A 2024 stamp with no
 * 2024 enrolment begins nothing on 2021: enrolment creation goes
 * through route assembly and answers the route-not-cleared truth
 * (409) until the 2024 route clears. An absent/invalid edition
 * reads as the historical 2021 route.
 */
function editionOf(request: Request): SprintRouteEdition {
  return new URL(request.url).searchParams.get("edition") === "2024" ? 2024 : 2021;
}

export async function GET(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in." }, { status: 401 });
  }
  const edition = editionOf(request);
  // Enrolment gate (Diagnostic Code Enforcement, Oct 26, 2026): the
  // stamp is enrolment state — served only to a grant holder OF
  // THE ROUTE ASKED FOR.
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  if (!access.canDiagnostic(edition)) {
    return NextResponse.json(
      { error: `The diagnostic is an enrolled program — this account doesn't hold a diagnostic enrolment for the ${edition} route.` },
      { status: 403 },
    );
  }
  const sessions = (await listDiagnosticSessions(access.user)).filter(
    (s) => (s.routeEdition ?? 2021) === edition,
  );
  const open = sessions.find((s) => !s.submissions.A || !s.submissions.B) ?? sessions[0] ?? null;
  return NextResponse.json({
    orientationCompletedAt: open?.orientationCompletedAt ?? null,
    routeEdition: edition,
  });
}

export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in." }, { status: 401 });
  }
  const edition = editionOf(request);
  // Enrolment gate (Diagnostic Code Enforcement, Oct 26, 2026):
  // stamping requires the ASKED route's grant — never another
  // route's. A non-holder can neither stamp nor begin an enrolment
  // here.
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  if (!access.canDiagnostic(edition)) {
    return NextResponse.json(
      {
        error: `The diagnostic is an enrolled program — this account doesn't hold a diagnostic enrolment for the ${edition} route.`,
      },
      { status: 403 },
    );
  }
  // Bureau Console Stage 1: if this begins the enrolment, it is
  // tagged at creation under F-1 (S0-1 N-1) — the caller's
  // entitlements ride along for exactly that case.
  try {
    const session = await stampOrientation(access.user, edition, {
      entitlements: access.entitlements,
    });
    return NextResponse.json({
      orientationCompletedAt: session.orientationCompletedAt,
      sessionId: session.id,
      routeEdition: edition,
    });
  } catch (e) {
    if (e instanceof RouteNotClearedError) {
      // The asked route cannot begin an enrolment yet — the stamp
      // has nowhere lawful to land, and no other route's enrolment
      // is created or touched in its place.
      return NextResponse.json(
        {
          error: `The ${edition} route is not cleared to run yet — no enrolment can begin on it, so there is nothing to stamp.`,
          routeEdition: edition,
          assemblyBlockers: e.blockers,
        },
        { status: 409 },
      );
    }
    throw e;
  }
}
