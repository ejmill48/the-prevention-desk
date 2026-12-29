import { NextResponse } from "next/server";
import { tutorRuntime } from "@/lib/tutor/service";
import { tutorPublicLive } from "@/lib/tutor/standup";
import { resolveDispatchStatus, welcomeDefaultScope, welcomeTextFor } from "@/lib/tutor/welcome";

/**
 * GET /api/tutor/welcome — the Dispatch welcome for THIS caller
 * (Eric's ruling, Oct 21, 2026, 15:21 PDT: the welcome differs by
 * member status). Status is resolved server-side from the same
 * entitlement/scope resolution every Dispatch request goes through,
 * and the variant text is composed in lib/tutor/welcome.ts from
 * that resolved scope — the response can never claim a status or a
 * capability the caller doesn't hold. Visitors get 401: signed-out,
 * the panel shows the sign-in door + the recorded demo instead.
 * Chrome, not a message — nothing is logged or metered here.
 *
 * STAND-UP POSTURE (Oct 29, 2026): the response also carries the
 * tutor's public posture (`live`, lib/tutor/standup.ts) from the
 * same switch the model endpoints enforce, so the panel's face and
 * the endpoints underneath can never disagree: while the posture
 * is disabled the panel renders its honest still-completing state
 * and makes no model call of any kind.
 */
export async function GET() {
  const rt = await tutorRuntime();
  if (!rt.access.user) {
    return NextResponse.json(
      { error: "Sign in to talk to Dispatch." },
      { status: 401 },
    );
  }
  const status = resolveDispatchStatus(rt.access, rt.scope);
  return NextResponse.json({
    status,
    welcome: welcomeTextFor(status, rt.scope),
    defaultScope: welcomeDefaultScope(status),
    live: tutorPublicLive(),
  });
}
