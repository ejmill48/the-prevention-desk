import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { getAllComponentCodeStates } from "@/lib/component-codes.server";

/**
 * The signed-in member's component-code states — the data behind the
 * profile library's shirt-code card (migration 0029). Identity comes
 * only from the server access seam; a visitor gets a 401.
 *
 * Response discipline (codes are value): a non-owner gets an empty
 * list; an owner's pre-reveal states carry NO code value — the `code`
 * field exists only once the buyer's own code is revealed.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to see your shirt code." }, { status: 401 });
  }
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  const views = await getAllComponentCodeStates(access.user, access.entitlements);
  return NextResponse.json({ codes: views });
}
