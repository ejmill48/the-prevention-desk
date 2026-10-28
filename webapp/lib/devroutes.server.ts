import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { recordOpsError } from "@/lib/observability.server";

/**
 * SERVER-ONLY half of the dev-routes fence (lib/devroutes.ts carries
 * the shared flag check + the design note).
 *
 * OWNER-GRANT KEY. /api/dev/owner-grant is the one route in the family
 * that WRITES the whole catalog to an account on an email alone, so
 * the flag alone is not enough for it: the caller must also present
 * the grant key — header `x-pd-dev-grant-key` — matching the server's
 * PD_DEV_GRANT_SECRET, compared in constant time. The secret is
 * DEFAULT-OFF in the strong sense: when PD_DEV_GRANT_SECRET is unset
 * on the server, NO presented key can pass (the route refuses as
 * unconfigured), so an opted-in dev server that nobody keyed still
 * cannot grant. scripts/owner-grant.mjs reads the same variable from
 * the operator's env and fails loud locally when it is unset.
 * Production grants never use this route at all: the script's --prod
 * path writes through the service role directly (migration 0012's
 * ops_grants table), which is the sitting's documented path.
 *
 * REFUSALS ARE LOGGED, TWICE OVER: a console line (the runtime log)
 * and a durable ops record through the observability seam
 * (scope "dev-routes"). The record's detail is a fixed class string —
 * never the target email, never any presented key material: a blocked
 * attempt proves someone knocked; it does not need to say for whom.
 * recordOpsError never throws, so a logging failure can never turn a
 * refusal into a pass.
 */

export const FENCE_CLOSED_DETAIL = 'fence closed — PD_DEV_ROUTES is not "1"';
export const GRANT_KEY_UNCONFIGURED_DETAIL =
  "grant key not configured — PD_DEV_GRANT_SECRET is unset on the server";
export const GRANT_KEY_MISSING_DETAIL = "grant key missing";
export const GRANT_KEY_MISMATCH_DETAIL = "grant key mismatch";

/** Constant-time key check. Unset server secret ⇒ nothing passes. */
export function devGrantKeyValid(presented: string | null): boolean {
  const secret = process.env.PD_DEV_GRANT_SECRET ?? "";
  if (!secret || !presented) return false;
  const a = Buffer.from(presented, "utf8");
  const b = Buffer.from(secret, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function grantKeyConfigured(): boolean {
  return Boolean(process.env.PD_DEV_GRANT_SECRET);
}

/**
 * Log a blocked dev-route attempt and answer 404 — the route does not
 * exist, as far as the caller can tell. Awaited so the durable record
 * is written before the response leaves (the refusal path is rare and
 * cold; correctness of the trail beats its latency).
 */
export async function refuseDevRoute(
  route: string,
  detail: string,
): Promise<NextResponse> {
  console.error(`[dev-routes] blocked ${route}: ${detail}`);
  await recordOpsError({ scope: "dev-routes", operation: route, detail });
  return NextResponse.json({ ok: false, reason: "not found" }, { status: 404 });
}
