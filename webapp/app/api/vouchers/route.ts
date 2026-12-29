import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { getVoucherState } from "@/lib/vouchers.server";

/**
 * The signed-in member's EMT voucher state — the data behind the profile
 * library's "Your NREMT voucher" card (migration 0005). Identity comes
 * only from the server access seam; a visitor gets a 401.
 *
 * Response discipline (codes are cash): a non-owner gets { state: "none" }
 * and nothing else; an owner's pre-reveal states carry NO code value —
 * the `code` field exists only once the buyer's own code is revealed.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to see your voucher." }, { status: 401 });
  }
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  const view = await getVoucherState(access.user, access.entitlements);
  return NextResponse.json(view);
}
