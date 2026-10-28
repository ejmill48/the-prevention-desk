import { NextResponse } from "next/server";
import { grantOwnerComp } from "@/lib/ownergrant.server";
import { DEV_GRANT_KEY_HEADER, devRoutesEnabled } from "@/lib/devroutes";
import {
  FENCE_CLOSED_DETAIL,
  GRANT_KEY_MISMATCH_DETAIL,
  GRANT_KEY_MISSING_DETAIL,
  GRANT_KEY_UNCONFIGURED_DETAIL,
  devGrantKeyValid,
  grantKeyConfigured,
  refuseDevRoute,
} from "@/lib/devroutes.server";

/**
 * DEV ONLY ops face for the owner-comp grant (scripts/owner-grant.mjs
 * drives this; hidden_files/Owner Account - Full Access Build -
 * 2026-10-19.md is the record). Production grants run through the ops
 * script's service-role path, never through a route the deployed app
 * carries.
 *
 * The grant keys on the account's email alone and writes ordinary
 * entitlement rows + an ops grant record (lib/ownergrant.server.ts).
 * No password is accepted, created, or returned here — the account is
 * registered by its owner through the normal signup first.
 *
 * FENCE (Error Hunt F-2 cure, Oct 22, 2026) — this is the route the
 * hunt proved could grant the ENTIRE catalog to any email with no
 * credentials, fenced only by NEXT_PUBLIC_SUPABASE_URL being set. It
 * now stands behind three independent layers, in order:
 *   1. the dev-routes flag (PD_DEV_ROUTES=1) — default OFF everywhere;
 *      closed ⇒ 404, attempt durably logged (lib/devroutes.server.ts);
 *   2. the grant key — header `x-pd-dev-grant-key` must match the
 *      server's PD_DEV_GRANT_SECRET (constant-time). An unset server
 *      secret passes NOTHING, so an opted-in but unkeyed server still
 *      cannot grant. scripts/owner-grant.mjs presents the key.
 *   3. the legacy Supabase-mode 409 below.
 * A failure at any layer is the same 404 to the caller; the layer is
 * distinguishable only in the server's own log/record.
 */
export async function POST(request: Request) {
  if (!devRoutesEnabled()) {
    return refuseDevRoute("dev/owner-grant", FENCE_CLOSED_DETAIL);
  }
  if (!grantKeyConfigured()) {
    return refuseDevRoute("dev/owner-grant", GRANT_KEY_UNCONFIGURED_DETAIL);
  }
  const presentedKey = request.headers.get(DEV_GRANT_KEY_HEADER);
  if (!devGrantKeyValid(presentedKey)) {
    return refuseDevRoute(
      "dev/owner-grant",
      presentedKey ? GRANT_KEY_MISMATCH_DETAIL : GRANT_KEY_MISSING_DETAIL,
    );
  }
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
