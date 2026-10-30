import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { signalAccountCreation } from "@/lib/creation-signal.server";

/**
 * POST /api/welcome/creation-signal — the welcome flow's creation
 * signal (Welcome Architecture conform, Oct 28, 2026; build
 * record: files/Welcome Flow - Creation Signal Build and
 * Self-Proof Record - 2026-10-28.md).
 *
 * The client auth provider (lib/auth.tsx) pings this route
 * whenever it applies a signed-in state — insertion point C,
 * FIRST SESSION LOAD: the mount load, a sign-in, a sign-up, a
 * focus re-read, every door a member can arrive through. The ping
 * carries NO identity and NO body of consequence: the account is
 * derived from the verified session (getServerAccess — the
 * /api/plus-code pattern), never from a parameter, so nothing
 * about any other account is reachable through this route.
 *
 * The seam (lib/creation-signal.server.ts) then runs READ →
 * EXCLUDE → CLAIM → EMIT exactly once per profile, ever: the
 * `Created Account` Klaviyo event fires only for the one ping
 * that wins the atomic marker claim (migration 0054's
 * profiles.creation_signal_at); every later ping answers
 * already_signaled. Dev/comp/test profile shapes are excluded
 * before any claim. Until 0054 applies, the seam is inert by
 * fail-quiet design (marker_unavailable, recorded).
 *
 * FAIL-QUIET BY LAW: the ping is fire-and-forget from the client
 * and its answer never gates anything the member sees. Signed
 * out → 401 (the plus-code posture). Signed in → 200 with the
 * outcome, whatever it is — including the failure outcomes,
 * which the seam has already recorded through the observability
 * seam for a human's eyes. The body is session-keyed, so it
 * wears Cache-Control: no-store on every answer (the plus-code
 * audit N-6 posture).
 */
const NO_STORE = { "Cache-Control": "no-store" } as const;

export async function POST() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json(
      { signaled: false, reason: "signed_out" },
      { status: 401, headers: NO_STORE },
    );
  }
  // signalAccountCreation never throws by construction; the catch
  // is belt over that seam — a signal failure must still answer
  // the ping benignly rather than surface as a route error.
  const outcome = await signalAccountCreation(access.user).catch(() => ({
    signaled: false as const,
    reason: "error" as const,
  }));
  return NextResponse.json(outcome, { headers: NO_STORE });
}
