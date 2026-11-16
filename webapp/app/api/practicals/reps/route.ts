import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { deriveInsiderFlag, parseRepEventInput } from "@/lib/rep-log";
import { listRepEventsForMember, recordRepEvent } from "@/lib/rep-log.server";

/**
 * The Skills Check rep log's member door (CURE-08, Oct 30, 2026;
 * grammar + bounds: lib/rep-log.ts; spec: R&I's requirements note
 * in the R-12 record).
 *
 * POST appends one rep event for the signed-in member. The member
 * key and the insider flag are resolved HERE, from the server
 * access seam — the body cannot carry either (the validator
 * refuses both as unknown fields), and a signed-out POST records
 * nothing: an event without an account has no member key and no
 * honest insider flag, and the instrument counts members.
 *
 * GET is the member's own read-back: a member's rep record is
 * theirs, visible to themselves — their events in recorded order,
 * nobody else's.
 */
export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json(
      { recorded: false, error: "Sign in to log a rep." },
      { status: 401 },
    );
  }
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json(
      { recorded: false, error: "body must be JSON" },
      { status: 400 },
    );
  }
  const parsed = parseRepEventInput(raw);
  if (!parsed.ok) {
    return NextResponse.json(
      { recorded: false, error: parsed.error },
      { status: 400 },
    );
  }
  const recorded = await recordRepEvent(parsed.input, {
    memberKey: access.user.id,
    insider: deriveInsiderFlag(access.user, access.entitlements),
  });
  if (!recorded) {
    return NextResponse.json(
      { recorded: false, error: "the rep log write failed" },
      { status: 500 },
    );
  }
  return NextResponse.json({ recorded: true });
}

export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json(
      { error: "Sign in to read your rep record." },
      { status: 401 },
    );
  }
  const events = await listRepEventsForMember(access.user.id);
  return NextResponse.json({ events });
}
