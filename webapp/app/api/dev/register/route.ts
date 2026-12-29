import { NextResponse } from "next/server";
import { DevFileStore } from "@/lib/store.server";
import { devRoutesEnabled } from "@/lib/devroutes";
import { FENCE_CLOSED_DETAIL, refuseDevRoute } from "@/lib/devroutes.server";

/**
 * DEV ONLY mirror: browser signups (localStorage store) register here too, so
 * the server-side dev store knows the user exists and the Lemon Squeezy
 * webhook can grant purchases to "a matching dev user". Idempotent.
 * In production this route is unnecessary — Supabase Auth owns identity.
 *
 * FENCE (Error Hunt F-2 cure, Oct 22, 2026): reachable only when the
 * dev-routes fence is explicitly open (PD_DEV_ROUTES=1 — local dev and
 * the audit batteries' server envs). Otherwise 404, attempt logged.
 * See lib/devroutes.ts. The Supabase-mode 409 below remains as a
 * second, independent layer.
 */
export async function POST(request: Request) {
  if (!devRoutesEnabled()) {
    return refuseDevRoute("dev/register", FENCE_CLOSED_DETAIL);
  }
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({ ok: false, reason: "supabase mode" }, { status: 409 });
  }
  let body: { email?: unknown; displayName?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; displayName?: unknown };
  } catch {
    return NextResponse.json({ ok: false, reason: "invalid json" }, { status: 400 });
  }
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email || !email.includes("@")) {
    return NextResponse.json({ ok: false, reason: "email required" }, { status: 400 });
  }
  const displayName = typeof body.displayName === "string" ? body.displayName : "";
  const store = new DevFileStore();
  const user = await store.createUser(email, "dev-mirror-no-login", displayName);
  return NextResponse.json({ ok: true, userId: user.id });
}
