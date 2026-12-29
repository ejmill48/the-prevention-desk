/**
 * The dev-routes fence (Error Hunt F-2 cure, Oct 22, 2026).
 *
 * The /api/dev/* family (register · entitlements · owner-grant) exists
 * for the LOCAL dev stack and the audit batteries: browser signups
 * mirror to the server file store, server-side grants flow back to the
 * browser session, and the owner-comp grant runs against a locally
 * booted server. As found by the Error Hunt, the ONLY thing disabling
 * them in a deployment used to be NEXT_PUBLIC_SUPABASE_URL being set —
 * a one-env-var-thick wall around an unauthenticated "grant everything
 * to any email" endpoint, and the wall disappears in any deploy where
 * that one variable is missing or misnamed.
 *
 * The fence is now explicit and DEFAULT-OFF in every runtime:
 *
 *   PD_DEV_ROUTES === "1"  → the family is reachable (subject to each
 *                            route's own checks, incl. the legacy
 *                            Supabase-mode 409 and, for owner-grant,
 *                            the grant-key below).
 *   anything else / unset  → the routes refuse 404 as if they did not
 *                            exist, and the proxy answers 404 for the
 *                            whole /api/dev/* prefix before any route
 *                            code runs. Attempts are logged (proxy:
 *                            console line; route: durable ops record
 *                            via lib/devroutes.server.ts).
 *
 * Who sets it: a developer's local env (.env.local / shell) and every
 * server-booting audit battery's CLEAN_ENV — the batteries boot
 * `next start` (a production build) on isolated stores, so the flag in
 * their server env is their documented opt-in. A real deployment
 * (Vercel, any NODE_ENV) NEVER sets it, so the grant paths do not
 * exist as reachable routes in production — independent of whether
 * the Supabase variables happen to be present.
 *
 * This module is intentionally import-free so proxy.ts can use it;
 * the server-only half (grant-key check + durable refusal record)
 * lives in lib/devroutes.server.ts.
 */
export function devRoutesEnabled(): boolean {
  return (process.env.PD_DEV_ROUTES ?? "").trim() === "1";
}

/**
 * Dev-auth fail-closed cure (Inc237, Dec 26, 2026 — auth/session
 * posture census residual). The dev auth backend trusts
 * client-written pd_session / pd_ent cookies, so it may exist ONLY
 * behind this same explicit flag: absent Supabase config alone no
 * longer selects dev mode. The three postures, decided here once
 * for client and server alike:
 *
 *   Supabase configured            → "supabase" (flag irrelevant)
 *   unconfigured + PD_DEV_ROUTES=1 → "dev" (local dev + audit rigs,
 *                                    existing behavior preserved)
 *   unconfigured, flag absent      → "closed" — signed out, the dev
 *                                    cookies are never trusted; a
 *                                    deployment that loses its
 *                                    Supabase env fails closed
 *                                    instead of trusting forged
 *                                    identity/entitlement cookies.
 *
 * Server callers pass devRoutesEnabled() directly. The browser
 * cannot read a non-NEXT_PUBLIC_ env var, so proxy.ts stamps the
 * flag's state into the pd_dev_auth marker cookie
 * (lib/cookies.ts) on pass-through responses and the client
 * provider passes the marker's presence here. The marker is a
 * display hint, never a credential: the server seam
 * (lib/entitlements.server.ts getServerAccess) re-checks the real
 * flag and refuses the dev cookies without it, so a hand-set
 * marker can only fool the forger's own browser UI.
 */
export function resolveAuthMode(
  supabaseConfigured: boolean,
  devFlag: boolean,
): "dev" | "supabase" | "closed" {
  if (supabaseConfigured) return "supabase";
  return devFlag ? "dev" : "closed";
}

/** Header that carries the owner-grant key (lib/devroutes.server.ts). */
export const DEV_GRANT_KEY_HEADER = "x-pd-dev-grant-key";
