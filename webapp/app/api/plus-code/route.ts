import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";

/**
 * RETIRED (Pricing Simplification Move 1, Oct 28, 2026): PLUS10 and
 * the PLUS member packet price are retired — no discount code is
 * issued to any account, and this route answers the NAMED retired
 * state so a stale client reads a deliberate refusal, never a 404
 * ambiguity or a silent empty. The route stays mounted for exactly
 * that reason; it touches no register (the register's issuing side
 * is retired with it — lib/discount-codes.server.ts). PLUS itself
 * is unchanged: the terms, the games, the timed runs, and the
 * archives all stand; only the packet discount is gone.
 *
 * The pre-retirement reveal read (register design §2.2, Oct 26,
 * 2026) stands in this file's pre-edit snapshot of record.
 */
const NO_STORE = { "Cache-Control": "no-store" } as const;

export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ code: null, state: "signed-out" }, { status: 401, headers: NO_STORE });
  }
  return NextResponse.json({ code: null, state: "retired" }, { headers: NO_STORE });
}
