/**
 * Cookie names shared by the client auth layer (lib/auth.tsx) and the
 * server access seam (lib/entitlements.server.ts). This module is pure
 * constants — no imports — so either side can depend on it without pulling
 * the other side's runtime into its bundle.
 */

/** Dev mode only: base64url JSON of the SessionUser, written by the client.
 *  Trusted by the server ONLY while PD_DEV_ROUTES=1 (Inc237 fail-closed
 *  cure) — see getServerAccess() and lib/devroutes.ts resolveAuthMode. */
export const SESSION_COOKIE = "pd_session";

/** Dev mode only: base64url JSON of the entitlement list, written by the
 *  client. NEVER trusted in production, and never trusted without the
 *  explicit dev flag either — see getServerAccess(). */
export const ENTITLEMENTS_COOKIE = "pd_ent";

/** Inc237: the dev-auth marker. proxy.ts stamps "1" here (and clears it
 *  otherwise) from the server's PD_DEV_ROUTES flag so the browser auth
 *  provider can select dev vs closed mode at runtime — the flag itself
 *  is not NEXT_PUBLIC_, so the client cannot read it directly. This
 *  cookie is a mode hint ONLY: the server never trusts it, and the
 *  dev cookies above stay refused server-side without the real flag. */
export const DEV_AUTH_COOKIE = "pd_dev_auth";

/** Production (Supabase mode): the Supabase session's access token (a JWT),
 *  mirrored here by the browser client so server components can read it.
 *  The token is not trusted as-is: the server verifies it against Supabase
 *  Auth (auth.getUser) on every read, and entitlements are then loaded from
 *  Postgres with the service role — the cookie carries identity proof only,
 *  never access claims. */
export const SB_TOKEN_COOKIE = "pd_sb_token";
