import { NextResponse } from "next/server";
import { DevFileStore, grantDiagnosticEnrollment } from "@/lib/store.server";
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
 * DEV ONLY ops face for diagnostic enrolment grants
 * (scripts/diagnostic-grant.mjs drives this; Diagnostic Code
 * Enforcement, Oct 26, 2026). The pilot path issues enrolments to
 * named accounts; this route is the dev-face write of
 * grantDiagnosticEnrollment (lib/store.server.ts) — one route per
 * call, route-level by construction. Production enrolment grants run
 * through the ops execution pattern (service-role writes of record,
 * per the Desk test-accounts execution), never through a route the
 * deployed app carries.
 *
 * Fenced exactly like /api/dev/owner-grant (Error Hunt F-2 cure):
 *   1. the dev-routes flag (PD_DEV_ROUTES=1) — default OFF everywhere;
 *   2. the grant key header against PD_DEV_GRANT_SECRET;
 *   3. the Supabase-mode 409 below.
 */
export async function POST(request: Request) {
  if (!devRoutesEnabled()) {
    return refuseDevRoute("dev/diagnostic-grant", FENCE_CLOSED_DETAIL);
  }
  if (!grantKeyConfigured()) {
    return refuseDevRoute("dev/diagnostic-grant", GRANT_KEY_UNCONFIGURED_DETAIL);
  }
  const presentedKey = request.headers.get(DEV_GRANT_KEY_HEADER);
  if (!devGrantKeyValid(presentedKey)) {
    return refuseDevRoute(
      "dev/diagnostic-grant",
      presentedKey ? GRANT_KEY_MISMATCH_DETAIL : GRANT_KEY_MISSING_DETAIL,
    );
  }
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({ ok: false, reason: "supabase mode" }, { status: 409 });
  }
  let body: { email?: unknown; edition?: unknown; orderRef?: unknown; grantedBy?: unknown };
  try {
    body = (await request.json()) as {
      email?: unknown;
      edition?: unknown;
      orderRef?: unknown;
      grantedBy?: unknown;
    };
  } catch {
    return NextResponse.json({ ok: false, reason: "invalid json" }, { status: 400 });
  }
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const grantedBy = typeof body.grantedBy === "string" ? body.grantedBy.trim() : "";
  const edition = body.edition === 2024 ? 2024 : body.edition === 2021 ? 2021 : null;
  const orderRef =
    typeof body.orderRef === "string" && body.orderRef.trim() ? body.orderRef.trim() : null;
  if (!email || !email.includes("@")) {
    return NextResponse.json({ ok: false, reason: "email required" }, { status: 400 });
  }
  if (edition === null) {
    return NextResponse.json(
      { ok: false, reason: "edition required — the grant is route-level: 2021 or 2024, exactly one" },
      { status: 400 },
    );
  }
  if (!grantedBy) {
    return NextResponse.json(
      { ok: false, reason: "grantedBy required — a grant with no grantor named is not auditable" },
      { status: 400 },
    );
  }
  const store = new DevFileStore();
  const user = await store.findUserByEmail(email);
  if (!user) {
    return NextResponse.json(
      { ok: false, reason: "no account with that email — register the account first" },
      { status: 404 },
    );
  }
  const ent = await grantDiagnosticEnrollment({
    userId: user.id,
    userEmail: user.email,
    edition,
    orderRef,
    grantedBy,
  });
  if (!ent) {
    return NextResponse.json({ ok: false, reason: "grant failed" }, { status: 500 });
  }
  return NextResponse.json({
    ok: true,
    userId: user.id,
    email: user.email,
    entitlement: ent,
  });
}
