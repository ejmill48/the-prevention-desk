import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { hasSprintInterest, recordSprintInterest } from "@/lib/memberdata.server";

/**
 * Sprint Challenge waitlist — the record behind "Join the Sprint
 * waitlist" (L6A-F-08 cure). Joining must RECORD interest, not just
 * route to a generic signup:
 *
 *   GET  → { joined: boolean }   (the member's recorded state)
 *   POST → records the sprint-waitlist interest token on the member's
 *          profile (profiles.sprint_interest + profiles.interest via
 *          migration 0015; the dev store keeps it on profile.interest)
 *          and returns { joined: true }.
 *
 * Signed-out visitors never reach this route from the products card —
 * the button sends them to /signup?interest=sprint, where the signup
 * form pre-checks the Sprint box and the same token is captured in the
 * new account's interest record. Identity comes ONLY from the server
 * access seam; a signed-out request gets a 401 and writes nothing.
 * Writes report failure honestly (502) so the UI never shows a join
 * the store didn't keep.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to see your waitlist state." }, { status: 401 });
  }
  return NextResponse.json({ joined: await hasSprintInterest(access.user) });
}

export async function POST() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to join the waitlist." }, { status: 401 });
  }
  const ok = await recordSprintInterest(access.user);
  if (!ok) {
    return NextResponse.json(
      { error: "We couldn't record your interest just now — please try again, or email HereToHelp@thepreventiondesk.com and we'll add you by hand." },
      { status: 502 },
    );
  }
  return NextResponse.json({ joined: true });
}
