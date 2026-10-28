import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/cookies";
import { DevFileStore } from "@/lib/store.server";
import { devRoutesEnabled } from "@/lib/devroutes";
import { FENCE_CLOSED_DETAIL, refuseDevRoute } from "@/lib/devroutes.server";
import { armCompIfDormant, compStatusFor } from "@/lib/comp.server";
import type { SessionUser } from "@/lib/types";

/**
 * DEV ONLY — the server→browser entitlement sync (the seam the owner
 * account build named, Oct 19, 2026).
 *
 * In dev mode the browser's localStorage store is the session's source
 * of truth and writes the pd_ent cookie the server gates read — but
 * SERVER-side grants (the Lemon Squeezy webhook's, the owner-comp
 * grant's) land in the server file store against the mirror user
 * (/api/dev/register) and never flowed back, so a granted account's
 * browser session stayed locked in dev even though its server state
 * was fully granted. Production has no such seam: Supabase is the one
 * store and the session loads entitlements from Postgres directly.
 *
 * This route closes the dev seam the smallest honest way: for the
 * signed-in dev session (the pd_session cookie, whose SHAPE is
 * validated exactly as the access seam validates it), return the
 * server file store's entitlements for the mirror account bearing the
 * session's email. The browser merges them into its local store on
 * refresh (lib/auth.tsx + lib/devsync.ts) — from then on they are
 * ordinary local entitlements and ride the pd_ent cookie like any
 * other. Entitlements only ever flow server→browser here; nothing the
 * client sends can add a row to the server store through this route.
 *
 * In Supabase mode it refuses (409), same as /api/dev/register.
 */
export async function GET(request: Request) {
  // FENCE (Error Hunt F-2 cure, Oct 22, 2026): reachable only when the
  // dev-routes fence is explicitly open (PD_DEV_ROUTES=1). Otherwise
  // 404, attempt logged. See lib/devroutes.ts.
  if (!devRoutesEnabled()) {
    return refuseDevRoute("dev/entitlements", FENCE_CLOSED_DETAIL);
  }
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({ ok: false, reason: "supabase mode" }, { status: 409 });
  }
  const header = request.headers.get("cookie") ?? "";
  const raw = header
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`))
    ?.slice(SESSION_COOKIE.length + 1);
  let session: SessionUser | null = null;
  if (raw) {
    try {
      const parsed = JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as unknown;
      if (typeof parsed === "object" && parsed !== null) {
        const { id, email } = parsed as { id?: unknown; email?: unknown };
        if (typeof id === "string" && typeof email === "string") session = { id, email };
      }
    } catch {
      session = null;
    }
  }
  if (!session) {
    return NextResponse.json({ ok: false, reason: "no dev session" }, { status: 401 });
  }
  const store = new DevFileStore();
  const mirror = await store.findUserByEmail(session.email);
  if (!mirror) {
    return NextResponse.json({ ok: true, entitlements: [] });
  }
  // Reviewer-comp ARMING (Comp Review Program, Oct 26, 2026): this
  // sync is the dev face's first-authentication moment — a signed-in
  // session loading its entitlements. If the account is a DORMANT
  // comp profile, its 7-day grant arms HERE, at first sign-on, and
  // the rows written flow back in this same response. Fail-soft like
  // the claim-heal: an arming error logs and the sync proceeds with
  // whatever rows exist rather than locking the session out.
  try {
    await armCompIfDormant(session.email);
  } catch (e) {
    console.error("[comp] arming failed:", e);
  }
  const entitlements = await store.listEntitlements(mirror.id);
  const comp = await compStatusFor(session.email).catch(() => null);
  return NextResponse.json({ ok: true, entitlements, comp });
}
