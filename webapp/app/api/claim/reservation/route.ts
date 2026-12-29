import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { claimReservationByOrderId } from "@/lib/store.server";

/**
 * (D) THE RESERVATION ORDER-ID CLAIM (seat ruling, Nov 12, 2026 —
 * design of record: files/Reservation Cure - BUILD RECORD (App) -
 * 2026-11-12.md §4.2–4.3). A founding reservation whose checkout
 * email was typed wrong can never reconcile through the A3
 * claim-heal (email-keyed, and reservation rows sit outside it by
 * law). This route is the buyer's deliberate counterpart: signed
 * in, they prove the purchase with the receipt triple — LS order
 * id + amount paid + the checkout email AS TYPED, all three
 * printed on their Lemon Squeezy receipt — and the reservation
 * row attaches to their account. Attach-only: the store function
 * grants, mints, and converts nothing; the row's status, amount,
 * and recorded email never move.
 *
 * Guards mirror the A3 heal's, at the surface (lib/
 * entitlements.server.ts maybeClaimUnmatched):
 *   - signed-in only — identity comes ONLY from the server access
 *     seam; a signed-out request gets a 401 and writes nothing;
 *   - the TEEN FENCE — access.kind is the seam's own kindFor
 *     derivation, the same read the heal gates on; a non-standard
 *     kind is refused (checkout is fenced for teen accounts, and
 *     a reservation claim is a checkout-family act);
 *   - the THROTTLE — one claim attempt per user per 5 minutes per
 *     process, the heal's CLAIM_THROTTLE_MS posture. LS order ids
 *     are sequential; the throttle + the triple are the
 *     anti-enumeration pair.
 *
 * REFUSAL SEMANTICS: every outcome past the 401 is one of two
 * bodies — { claimed: true } or { claimed: false }. Teen fence,
 * throttle, malformed body, and every store refusal (unknown id,
 * non-reservation, already attached, any proof element wrong)
 * return the IDENTICAL { claimed: false }: the response never
 * says which element failed or whether the order exists.
 */
const claimAttempts = new Map<string, number>();
const CLAIM_THROTTLE_MS = 5 * 60 * 1000;

export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to claim your reservation." }, { status: 401 });
  }
  if (access.kind !== "standard") {
    return NextResponse.json({ claimed: false });
  }
  const now = Date.now();
  if (now - (claimAttempts.get(access.user.id) ?? 0) < CLAIM_THROTTLE_MS) {
    return NextResponse.json({ claimed: false });
  }
  claimAttempts.set(access.user.id, now);

  let body: { orderId?: unknown; amountCents?: unknown; checkoutEmail?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ claimed: false });
  }
  const orderId = typeof body.orderId === "string" ? body.orderId.trim() : "";
  const checkoutEmail = typeof body.checkoutEmail === "string" ? body.checkoutEmail.trim() : "";
  const amountCents = body.amountCents;
  if (
    !orderId ||
    !checkoutEmail ||
    typeof amountCents !== "number" ||
    !Number.isInteger(amountCents) ||
    amountCents <= 0
  ) {
    return NextResponse.json({ claimed: false });
  }

  const result = await claimReservationByOrderId(access.user, {
    orderId,
    amountCents,
    checkoutEmail,
  });
  return NextResponse.json({ claimed: result.claimed });
}
