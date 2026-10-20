import { NextResponse } from "next/server";
import { grantOwnerComp } from "@/lib/ownergrant.server";

/**
 * DEV ONLY ops face for the owner-comp grant (scripts/owner-grant.mjs
 * drives this; hidden_files/Owner Account - Full Access Build -
 * 2026-10-19.md is the record). Same family and same gate as
 * /api/dev/register: in Supabase mode it refuses (409) — production
 * grants run through the ops script's service-role path, never through
 * a route the deployed app carries.
 *
 * The grant keys on the account's email alone and writes ordinary
 * entitlement rows + an ops grant record (lib/ownergrant.server.ts).
 * No password is accepted, created, or returned here — the account is
 * registered by its owner through the normal signup first.
 */
export async function POST(request: Request) {
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({ ok: false, reason: "supabase mode" }, { status: 409 });
  }
  let body: { email?: unknown; grantedBy?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; grantedBy?: unknown };
  } catch {
    return NextResponse.json({ ok: false, reason: "invalid json" }, { status: 400 });
  }
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const grantedBy = typeof body.grantedBy === "string" ? body.grantedBy.trim() : "";
  if (!email || !email.includes("@")) {
    return NextResponse.json({ ok: false, reason: "email required" }, { status: 400 });
  }
  if (!grantedBy) {
    return NextResponse.json(
      { ok: false, reason: "grantedBy required — a grant with no grantor named is not auditable" },
      { status: 400 },
    );
  }
  const result = await grantOwnerComp({ email, grantedBy });
  if (!result) {
    return NextResponse.json(
      { ok: false, reason: "no account with that email — register the account first" },
      { status: 404 },
    );
  }
  return NextResponse.json({
    ok: true,
    userId: result.userId,
    email: result.email,
    grantedNow: result.grantedNow,
    alreadyActive: result.alreadyActive,
    recordId: result.record.id,
    grantedAt: result.record.grantedAt,
  });
}
