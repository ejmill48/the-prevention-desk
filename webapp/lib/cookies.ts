/**
 * Cookie names shared by the client auth layer (lib/auth.tsx) and the
 * server access seam (lib/entitlements.server.ts). This module is pure
 * constants — no imports — so either side can depend on it without pulling
 * the other side's runtime into its bundle.
 */

/** Dev mode only: base64url JSON of the SessionUser, written by the client. */
export const SESSION_COOKIE = "pd_session";

/** Dev mode only: base64url JSON of the entitlement list, written by the
 *  client. NEVER trusted in production — see getServerAccess(). */
export const ENTITLEMENTS_COOKIE = "pd_ent";

/** Production (Supabase mode): the Supabase session's access token (a JWT),
 *  mirrored here by the browser client so server components can read it.
 *  The token is not trusted as-is: the server verifies it against Supabase
 *  Auth (auth.getUser) on every read, and entitlements are then loaded from
 *  Postgres with the service role — the cookie carries identity proof only,
 *  never access claims. */
export const SB_TOKEN_COOKIE = "pd_sb_token";
