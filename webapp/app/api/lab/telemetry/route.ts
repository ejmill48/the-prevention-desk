import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { scenarioDoor, type RunPhase } from "@/lib/scenario-telemetry";
import { recordScenarioEvent } from "@/lib/scenario-telemetry.server";

/**
 * Scenario-run telemetry (the data build, Oct 24, 2026) — the capture
 * seam behind the scenario-door labels.
 *
 *   POST { scenarioId, phase: "start"|"complete", runId, station? }
 *
 * Identity comes ONLY from the server access seam; a signed-out post
 * gets a 401 and records nothing. The server stamps the time (client
 * clocks are never trusted for durations) and derives the context:
 * tier from the door of record, crew from the account's own
 * entitlements (a crew-derived Lab seat) or a Station Mode session's
 * declared flag. Events from the estate's own harnesses carry
 * source "exercise" ONLY when the dev routes are open — production
 * posts are always member rows. Best-effort: the route answers 202
 * even when the store write fails, because a member's run never
 * breaks over a telemetry receipt.
 */
export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }
  let body: { scenarioId?: unknown; phase?: unknown; runId?: unknown; station?: unknown; source?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Bad body." }, { status: 400 });
  }
  const door = typeof body.scenarioId === "string" ? scenarioDoor(body.scenarioId) : null;
  const phase = body.phase === "start" || body.phase === "complete" ? (body.phase as RunPhase) : null;
  const runId = typeof body.runId === "string" && body.runId.length >= 8 && body.runId.length <= 64 ? body.runId : null;
  if (!door || !phase || !runId) {
    return NextResponse.json({ error: "Unknown scenario, phase, or run." }, { status: 400 });
  }
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  if (door.tier === "plus" && !access.isPlus) {
    const anySystem = (["fi1", "fi2", "cfi", "ff1", "ff2", "emt"] as const).some((c) => access.canSystem(c));
    if (!anySystem) {
      return NextResponse.json({ error: "This scenario requires PLUS or the matching system." }, { status: 403 });
    }
  }
  const viaCrew =
    body.station === true ||
    access.entitlements.some((e) => (e as { slug?: string }).slug?.includes("crew"));
  const source = body.source === "exercise" && process.env.PD_DEV_ROUTES === "1" ? "exercise" : "member";
  await recordScenarioEvent({
    scenarioId: door.id,
    phase,
    runId,
    source,
    viaCrew,
    at: Date.now(),
  });
  return NextResponse.json({ ok: true }, { status: 202 });
}
