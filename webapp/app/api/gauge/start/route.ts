import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { createGaugeSession, gaugeBankById } from "@/lib/gauge.server";
import { isGaugeTrack, GAUGE_BUDGET_SEC, GAUGE_SIZE } from "@/lib/gauge";
import { toPublicSet } from "@/lib/questions";
import type { Question } from "@/lib/types";

/**
 * The Gauge's start door (The Gauge, adopted Oct 29, 2026).
 * Account-bound, unlike the free mini-check's: identity comes ONLY
 * from the server access seam, and the run requires the track's
 * Gauge entitlement (canGauge — the door or its completion rung).
 * POST { cert } mints a session for the account's track, or resumes
 * its live ungraded one — the same fifty, the mini's resume rule.
 * The response carries PublicQuestions only: no answer key ever
 * reaches the browser.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "That request didn't parse." }, { status: 400 });
  }
  const certRaw = typeof body.cert === "string" ? body.cert : "";
  if (!isGaugeTrack(certRaw)) {
    return NextResponse.json({ error: "Unknown Gauge track." }, { status: 400 });
  }
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to run your Gauge." }, { status: 401 });
  }
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  if (!access.canGauge(certRaw)) {
    return NextResponse.json(
      { error: "This account doesn't hold that track's Gauge." },
      { status: 403 },
    );
  }
  const { session, resumed } = await createGaugeSession(access.user.id, certRaw);
  const byId = gaugeBankById(certRaw);
  const questions = session.itemIds
    .map((id) => byId.get(id))
    .filter((q): q is Question => Boolean(q));
  return NextResponse.json({
    token: session.token,
    questions: toPublicSet(questions),
    budgetSec: GAUGE_BUDGET_SEC,
    size: GAUGE_SIZE,
    resumed,
  });
}
