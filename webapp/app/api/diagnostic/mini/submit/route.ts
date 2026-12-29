import { NextResponse } from "next/server";
import { gradeMiniSession } from "@/lib/mini-diagnostic.server";

/**
 * Grade a mini-check run (Idea Run #1). The wire is never trusted:
 * telemetry is sanitized against the session's own ten items and
 * graded server-side, from the bank. A session grades once — a
 * second submit is refused, and its first result stands as issued
 * (the client holds it). The graded telemetry pends on the session
 * only until the result screen's consent decision resolves it.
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

  const outcome = await gradeMiniSession(token, body.telemetry);
  if ("state" in outcome) {
    if (outcome.state === "unknown") {
      return NextResponse.json({ error: "That mini-check session isn't on file." }, { status: 404 });
    }
    return NextResponse.json(
      { error: "This mini-check has already been graded — a session grades once." },
      { status: 409 },
    );
  }
  return NextResponse.json({ result: outcome.result });
}
