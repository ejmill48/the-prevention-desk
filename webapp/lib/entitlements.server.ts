import { cookies } from "next/headers";
import type { Entitlement, SessionUser } from "./types";
import { canAccessSim, canAccessSystem, isPlus } from "./entitlements";
import type { CertSlug } from "./types";
import { ENTITLEMENTS_COOKIE, SB_TOKEN_COOKIE, SESSION_COOKIE } from "./cookies";
import { supabaseConfigured } from "./auth.supabase";
import { claimUnmatchedOrders } from "./store.server";
import { listEntitlementsAdmin, verifySupabaseAccessToken } from "./supabase.server";

/**
 * THE server-side access seam. Paid pages call getServerAccess() and refuse
 * (upsell, no question data) when the check fails — enforcement happens here,
 * on the server, never by hiding UI.
 *
 * Dev mode: identity + entitlements arrive in the pd_session / pd_ent cookies
 * the dev auth actions set after login / simulated purchase.
 * Production (Supabase configured): the browser mirrors the Supabase access
 * token into the pd_sb_token cookie; the server verifies that token with
 * Supabase Auth and loads entitlements from Postgres with the service role.
 * The dev cookies are NOT read in this mode — a hand-forged pd_ent grants
 * nothing (GO-LIVE HARD GATE item 3). The return shape is identical either
 * way, so no caller changes.
 */

export { ENTITLEMENTS_COOKIE, SESSION_COOKIE };

export interface ServerAccess {
  user: SessionUser | null;
  entitlements: Entitlement[];
  isPlus: boolean;
  canSystem: (cert: CertSlug) => boolean;
  canSim: () => boolean;
}

function decodeCookie<T>(raw: string | undefined): T | null {
  if (!raw) return null;
  try {
    const json = Buffer.from(raw, "base64url").toString("utf8");
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

/**
 * Cookie payloads are client-written in dev mode, so their SHAPE is never
 * trusted: valid base64url JSON that isn't the expected shape must degrade
 * to "no session / no entitlements", never throw inside the entitlement
 * predicates (a non-array pd_ent used to 500 /api/grade — Oct 17 audit).
 */
function decodeUser(raw: string | undefined): SessionUser | null {
  const value = decodeCookie<unknown>(raw);
  if (typeof value !== "object" || value === null) return null;
  const { id, email } = value as { id?: unknown; email?: unknown };
  if (typeof id !== "string" || typeof email !== "string") return null;
  return { id, email };
}

function decodeEntitlements(raw: string | undefined): Entitlement[] {
  const value = decodeCookie<unknown>(raw);
  if (!Array.isArray(value)) return [];
  return value.filter(
    (e): e is Entitlement =>
      typeof e === "object" &&
      e !== null &&
      typeof (e as { productSlug?: unknown }).productSlug === "string",
  );
}

function buildAccess(user: SessionUser | null, entitlements: Entitlement[]): ServerAccess {
  return {
    user,
    entitlements,
    isPlus: isPlus(entitlements),
    canSystem: (cert) => canAccessSystem(entitlements, cert),
    canSim: () => canAccessSim(entitlements),
  };
}

/**
 * A3 claim-heal trigger (Tier Funnel Check fix loop): the first
 * authenticated access checks after an account appears attach any
 * unmatched orders recorded under its email, so the entitlement read
 * below already includes them. Throttled per user per process (the
 * heal is idempotent; the throttle only bounds the scan), and fail-soft
 * — a heal error logs and the access check proceeds unhealed rather
 * than locking a payer out of what they already own.
 */
const claimAttempts = new Map<string, number>();
const CLAIM_THROTTLE_MS = 5 * 60 * 1000;

async function maybeClaimUnmatched(user: SessionUser): Promise<void> {
  const now = Date.now();
  if (now - (claimAttempts.get(user.id) ?? 0) < CLAIM_THROTTLE_MS) return;
  claimAttempts.set(user.id, now);
  try {
    await claimUnmatchedOrders(user);
  } catch (e) {
    console.error("[claim] unmatched-order heal failed:", e);
  }
}

export async function getServerAccess(): Promise<ServerAccess> {
  const jar = await cookies();

  if (supabaseConfigured()) {
    // Production: verify the mirrored Supabase access token with the Auth
    // server, then read entitlements from Postgres. Any failure — no
    // cookie, expired or forged token — is a signed-out visitor, and the
    // dev cookies below are never consulted in this mode.
    const token = jar.get(SB_TOKEN_COOKIE)?.value;
    if (!token) return buildAccess(null, []);
    const user = await verifySupabaseAccessToken(token);
    if (!user) return buildAccess(null, []);
    await maybeClaimUnmatched(user);
    const entitlements = await listEntitlementsAdmin(user.id);
    return buildAccess(user, entitlements);
  }

  const user = decodeUser(jar.get(SESSION_COOKIE)?.value);
  // Dev mode: entitlements ride the cookie, but the claim-heal still runs
  // against the server file store (the mirror the webhook resolves
  // against), so an unmatched dev order attaches on the buyer's first
  // signed-in access check — the rehearsal of the production behavior.
  if (user) await maybeClaimUnmatched(user);
  const entitlements = decodeEntitlements(jar.get(ENTITLEMENTS_COOKIE)?.value);
  return buildAccess(user, entitlements);
}
