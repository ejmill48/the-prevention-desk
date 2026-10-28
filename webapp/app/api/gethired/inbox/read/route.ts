import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { markLetterRead } from "@/lib/gethired.server";

/** POST { letterId } → mark a Desk-inbox letter read (owner-only). */
export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ ok: false, error: "Sign in to update your inbox." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }
  const letterId =
    typeof body === "object" && body !== null ? (body as Record<string, unknown>).letterId : null;
  if (typeof letterId !== "string" || !letterId) {
    return NextResponse.json({ ok: false, error: "A letter id is required." }, { status: 400 });
  }
  const done = await markLetterRead(access.user, letterId);
  if (!done) {
    return NextResponse.json({ ok: false, error: "That letter isn't in your inbox." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
