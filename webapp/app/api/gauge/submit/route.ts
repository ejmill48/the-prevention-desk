import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { gradeGaugeSession } from "@/lib/gauge.server";

/**
 * Grade a Gauge run (The Gauge, adopted Oct 29, 2026). The wire is
 * never trusted: the answers are sanitized against the session's
 * own fifty items and graded server-side, from the bank. The
 * session must belong to the signed-in account that minted it. A
 * session grades once — a second submit is refused, and its first
 * result stands as issued (the client holds it; the face re-reads
 * it from the account's latest graded session).
 */
export async function POST(request: Request) {
  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "That request didn't parse." }, { status: 400 });
  }
  const token = typeof body.token === "string" ? body.token : "";
  if (!token) return NextResponse.json({ error: "No session token." }, { status: 400 });
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to grade your Gauge." }, { status: 401 });
  }
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;

  const outcome = await gradeGaugeSession(token, access.user.id, body.answers, body.elapsedSec);
  if ("state" in outcome) {
    if (outcome.state === "unknown") {
      return NextResponse.json({ error: "That Gauge session isn't on file." }, { status: 404 });
    }
    if (outcome.state === "not-yours") {
      return NextResponse.json({ error: "That Gauge session belongs to another account." }, { status: 403 });
    }
    return NextResponse.json(
      { error: "This Gauge has already been graded — a session grades once." },
      { status: 409 },
    );
  }
  return NextResponse.json({ result: outcome.result });
}
