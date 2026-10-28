import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { seamCohortRead, seamMemberMirror } from "@/lib/bureau.server";
import type { BureauPeriod } from "@/lib/bureau";

/**
 * Bureau Console — Stage 1 officer seam SKELETON (Oct 26, 2026).
 *
 * THE one server route every officer read passes through (Scope of
 * Record §3.5). Membership is verified per request inside the seam
 * functions against the officer-grant objects (IBS-1) — this route
 * only authenticates the session and shapes the wire. The threshold
 * gate, the consent join, and the consent-incident pause check all
 * run inside the seam on every read; whatever this route returns has
 * already passed them. The member mirror (action "mirror") reads
 * through the same projection — identical six fields.
 *
 * Skeleton only: no officer UI, no roster admin, no reporting
 * surfaces (Stages 2/4/5 own those). POST { action: "cohort",
 * orgId, periodStart, periodEnd, comparisonStart?, comparisonEnd? }
 * or { action: "mirror", seatId, periodStart, periodEnd }.
 */

function parsePeriod(body: Record<string, unknown>): BureauPeriod | null {
  const { periodStart, periodEnd } = body;
  if (typeof periodStart !== "string" || typeof periodEnd !== "string") return null;
  if (Number.isNaN(Date.parse(periodStart)) || Number.isNaN(Date.parse(periodEnd))) return null;
  if (periodStart >= periodEnd) return null;
  return { start: periodStart, end: periodEnd };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const fields = (body ?? {}) as Record<string, unknown>;

  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const period = parsePeriod(fields);
  if (!period) {
    return NextResponse.json({ error: "A valid period is required." }, { status: 400 });
  }

  if (fields.action === "cohort") {
    if (typeof fields.orgId !== "string" || fields.orgId.length === 0) {
      return NextResponse.json({ error: "orgId is required." }, { status: 400 });
    }
    let comparison: BureauPeriod | null = null;
    if (fields.comparisonStart !== undefined || fields.comparisonEnd !== undefined) {
      comparison = parsePeriod({
        periodStart: fields.comparisonStart,
        periodEnd: fields.comparisonEnd,
      });
      if (!comparison) {
        return NextResponse.json({ error: "Invalid comparison period." }, { status: 400 });
      }
    }
    const result = await seamCohortRead(access.user, fields.orgId, period, comparison);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(result.read);
  }

  if (fields.action === "mirror") {
    if (typeof fields.seatId !== "string" || fields.seatId.length === 0) {
      return NextResponse.json({ error: "seatId is required." }, { status: 400 });
    }
    const result = await seamMemberMirror(access.user, fields.seatId, period);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ row: result.row });
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
