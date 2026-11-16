import { NextResponse } from "next/server";
import { devRoutesEnabled } from "@/lib/devroutes";
import { FENCE_CLOSED_DETAIL, refuseDevRoute } from "@/lib/devroutes.server";
import { getRepLogTally } from "@/lib/rep-log.server";

/**
 * DEV ONLY — the rep log's derived-measures tally (CURE-08,
 * Oct 30, 2026): Stage B's instrument read (completion ·
 * second-clean-rep return · pool gating · most-failed rubric
 * lines), computed from the three rep events and nothing else,
 * in the /api/dev/* family's fenced posture — reachable only
 * while PD_DEV_ROUTES=1; the proxy 404s the prefix before this
 * handler runs when the fence is closed, and the handler
 * re-checks. The production face of the same log is the
 * rep_events table (migration 0059, staged for the Launch
 * Sitting); the measures are a Launch-Sitting-era analysis read,
 * exercised here on the rig face so the instrument is proven
 * before Stage B can open on it.
 */
export async function GET() {
  if (!devRoutesEnabled()) {
    return refuseDevRoute("dev/rep-log/tally", FENCE_CLOSED_DETAIL);
  }
  const tally = await getRepLogTally();
  return NextResponse.json({ ok: true, tally });
}
