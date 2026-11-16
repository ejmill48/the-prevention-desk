import { NextResponse } from "next/server";
import { devRoutesEnabled } from "@/lib/devroutes";
import { FENCE_CLOSED_DETAIL, refuseDevRoute } from "@/lib/devroutes.server";
import { getB1ProbeTally } from "@/lib/b1-probe.server";

/**
 * DEV ONLY — the B1 probe's uptake tally (G-23, Oct 29, 2026): the
 * read surface for the probe's three counters (doors opened · sets
 * started · sets finished, whole-log and per IRC edition), in the
 * /api/dev/* family's fenced posture — reachable only while
 * PD_DEV_ROUTES=1; the proxy 404s the prefix before this handler
 * runs when the fence is closed, and the handler re-checks. This is
 * the surface the Secretary's tally reads on the rig face; the
 * production face of the same log is the b1_probe_events table
 * (migration 0057, staged for the Launch Sitting).
 */
export async function GET() {
  if (!devRoutesEnabled()) {
    return refuseDevRoute("dev/b1-probe/tally", FENCE_CLOSED_DETAIL);
  }
  const tally = await getB1ProbeTally();
  return NextResponse.json({ ok: true, tally });
}
