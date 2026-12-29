import { NextResponse } from "next/server";
import { resolveMiniConsent } from "@/lib/mini-diagnostic.server";

/**
 * The result screen's consent decision (Idea Run #1). consent=true
 * writes the anonymous benchmark row and purges the pending
 * telemetry; consent=false purges only. Nothing about the run is
 * counted unless this call says so — the checkbox on the surface is
 * unchecked by default and there is no pre-ticked path to true.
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
  const outcome = await resolveMiniConsent(token, body.consent === true);
  if (!outcome.ok) {
    return NextResponse.json({ error: "Nothing pending for that session." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, counted: outcome.counted });
}
