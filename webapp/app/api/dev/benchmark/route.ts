import { NextResponse } from "next/server";
import { devRoutesEnabled } from "@/lib/devroutes";
import { FENCE_CLOSED_DETAIL, refuseDevRoute } from "@/lib/devroutes.server";
import { getBenchmarkReport } from "@/lib/lookup-benchmark.server";

/**
 * DEV ONLY — the Lookup Benchmark machinery's JSON face (Idea Run
 * #7, Oct 26, 2026): the same fenced posture as the whole /api/dev/*
 * family (reachable only while PD_DEV_ROUTES=1; the proxy 404s the
 * prefix before this handler runs when the fence is closed, and the
 * handler re-checks). Returns the suppression-shaped report ONLY —
 * the aggregator's output carries no totals and no suppressed
 * figures by construction (lib/lookup-benchmark.ts), so this face
 * cannot leak what the internal page cannot show. Harness +
 * operator use; no member surface calls it.
 */
export async function GET() {
  if (!devRoutesEnabled()) {
    return refuseDevRoute("dev/benchmark", FENCE_CLOSED_DETAIL);
  }
  const report = await getBenchmarkReport();
  return NextResponse.json({ ok: true, report });
}
