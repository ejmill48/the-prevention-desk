import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { fenceInputsForUser } from "@/lib/store.server";
import { ensureIssuedCodeFor } from "@/lib/discount-codes.server";

/**
 * THE PLUS10 REVEAL READ (pool & binding register design §2.2, Oct
 * 26, 2026). The account's ONE issued code, read server-side keyed
 * to the SESSION account — the only client-facing read of the
 * register. It serves both reveal surfaces' data (the /profile PLUS
 * area and the auth context the buy path resolves through) and it is
 * the named server load for the §5.1 retry: a member whose term
 * grant found an empty pool draws here, at sign-in, once the pool is
 * refilled — ensureIssuedCodeFor performs exactly that draw (and
 * only that draw: no code for non-members, no second code for a
 * member who already holds one).
 *
 * Nothing about any other account is reachable through this route:
 * the user comes from the verified session (getServerAccess), never
 * from a parameter. Signed out → 401 with no code. The code never
 * appears in an email or on a public surface — it rides this
 * response to the signed-in account that owns it, and from there
 * into that account's OWN checkout URL at buy time (lib/checkout.ts
 * — LS hosted checkout takes the code as a URL parameter; the
 * audit's N-6 correction of record governs how that exposure is
 * described: single-use, bound, and reconciled).
 */
/** The response carries a member's live discount code — it wears
 *  `Cache-Control: no-store` on EVERY answer (audit N-6 cure, Oct
 *  26, 2026): the body is session-keyed and must never sit in a
 *  shared or intermediary cache, belt over the session keying. */
const NO_STORE = { "Cache-Control": "no-store" } as const;

export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ code: null }, { status: 401, headers: NO_STORE });
  }
  try {
    const inputs = await fenceInputsForUser(access.user.id);
    const row = await ensureIssuedCodeFor({
      userId: access.user.id,
      email: access.user.email,
      entitlements: inputs.entitlements,
    });
    return NextResponse.json(
      {
        code: row ? row.code : null,
        state: row ? row.state : null,
      },
      { headers: NO_STORE },
    );
  } catch (e) {
    // Fail-soft by law: a register read failure shows no code (the
    // buy path then charges shelf price, L1-05 intact) — it never
    // breaks the member's session surfaces.
    console.error(
      `[plus-code] reveal read failed for ${access.user.id}: ${e instanceof Error ? e.message : String(e)}`,
    );
    return NextResponse.json({ code: null, state: null }, { headers: NO_STORE });
  }
}
