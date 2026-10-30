import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { ownsVoucherGrant, revealVoucher } from "@/lib/vouchers.server";

/**
 * Reveal the signed-in buyer's own NREMT voucher code (migration 0005;
 * Refund Ops Runbook, voucher fulfillment). The reveal IS the delivery
 * record: the first call stamps revealed_at, and every later call returns
 * the same code with the ORIGINAL timestamp — never a second code.
 *
 * Gate order, fail closed at every step:
 *   401 — no verified session.
 *   403 — signed in but not an emt-voucher-bundle owner. The response
 *         carries no code data of any kind.
 *   200 — the owner's view: "revealed" (code + stamp), or "preparing"
 *         when inventory is empty (an honest state, never a fake code).
 */
export async function POST() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to reveal your voucher." }, { status: 401 });
  }
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  if (!ownsVoucherGrant(access.entitlements)) {
    return NextResponse.json(
      { error: "That voucher belongs to the EMT Voucher Bundle, which this account doesn't own." },
      { status: 403 },
    );
  }
  const view = await revealVoucher(access.user, access.entitlements);
  return NextResponse.json(view);
}
