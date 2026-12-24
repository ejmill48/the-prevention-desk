import * as SecureStore from 'expo-secure-store';
import { deskApiHeaders } from './config';

/**
 * The mobile session contract (Mobile Bearer-Token Session Bridge,
 * Oct 27, 2026; server side: webapp/lib/mobile-tokens.server.ts +
 * webapp/app/api/mobile/session/route.ts).
 *
 * THE CONTRACT
 *   The app holds exactly ONE credential of its own: the opaque
 *   bearer token (`pdmt_…`) the server mints at POST
 *   /api/mobile/session in exchange for an existing session (in the
 *   app, its Supabase session token, verified by the server at the
 *   exchange endpoint only). The token:
 *     - lives ONLY in expo-secure-store (the OS keystore/keychain),
 *       under the single key below — never in AsyncStorage, never
 *       in localStorage, never in a URL, never in a log line;
 *     - is presented ONLY as an `Authorization: Bearer …` header;
 *     - authorizes the same member reads/writes the web session
 *       does — one entitlement truth, two transports;
 *     - expires absolutely 30 days after mint (the app re-exchanges
 *       against its still-valid Supabase session silently);
 *     - dies on sign-out: revoke on the server, wipe locally, in
 *       that order — and the wipe happens even if the revoke call
 *       cannot reach the server.
 *
 * STATION MODE (seal-and-wipe): the wipe seam is
 * `destroyMobileToken()` — it deletes the SecureStore item, which
 * is the whole of the token on the device (there is no second
 * copy anywhere: not in memory beyond the caller's own variable,
 * not in any cache this module keeps — this module caches
 * NOTHING). Seal-and-wipe calls `signOutMobileSession()` when the
 * network is up (revoke + destroy) and `destroyMobileToken()`
 * alone when it is not; a token that survives only server-side is
 * bounded by its 30-day expiry and the member's revoke-all.
 *
 * This module is the contract only — no journey logic, no screens.
 * The one-journey build wires it into the auth flow.
 */

export const MOBILE_TOKEN_STORAGE_KEY = 'pd.mobile.bearer-token.v1';

export interface MobileSessionInfo {
  expiresAt: string;
}

/** Save the token from a successful exchange. The ONLY write of
 *  the token anywhere in the app. */
export async function saveMobileToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(MOBILE_TOKEN_STORAGE_KEY, token);
}

/** Read the held token, or null when signed out / wiped. */
export async function readMobileToken(): Promise<string | null> {
  return SecureStore.getItemAsync(MOBILE_TOKEN_STORAGE_KEY);
}

/** Destroy the token on this device (Station Mode seal-and-wipe,
 *  and the local half of sign-out). Idempotent. */
export async function destroyMobileToken(): Promise<void> {
  await SecureStore.deleteItemAsync(MOBILE_TOKEN_STORAGE_KEY);
}

/** The Authorization header for a member API call, or an empty
 *  header set when no token is held (the server then answers as
 *  it does any signed-out request). */
export async function mobileAuthHeaders(): Promise<{ Authorization: string } | Record<string, never>> {
  const token = await readMobileToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * Exchange a Supabase session access token for the mobile bearer
 * token and store it. The Supabase token is presented once, as the
 * exchange's bearer, and is not kept by this module.
 *
 * Failure is typed, because the face must distinguish it: when the
 * server ANSWERS with an error (any non-OK, or a 200 without a
 * token/expiry), this throws ServerAnsweredError carrying the
 * status and the server's own error text when it gave one. A
 * network failure throws the fetch error itself — the caller
 * reports that as unreachable, never as an answered error. Error
 * text never carries either token.
 */
export class ServerAnsweredError extends Error {
  readonly status: number;
  readonly serverText: string | null;
  constructor(status: number, serverText: string | null) {
    super(serverText ?? "Mobile sign-in exchange failed — sign in again.");
    this.name = "ServerAnsweredError";
    this.status = status;
    this.serverText = serverText;
  }
}

export async function exchangeSupabaseSession(
  baseUrl: string,
  supabaseAccessToken: string,
): Promise<MobileSessionInfo> {
  const res = await fetch(`${baseUrl}/api/mobile/session`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${supabaseAccessToken}`, ...deskApiHeaders() },
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: unknown } | null;
    const text = typeof body?.error === 'string' ? body.error : null;
    throw new ServerAnsweredError(res.status, text);
  }
  const body = (await res.json()) as { token?: unknown; expiresAt?: unknown };
  if (typeof body.token !== 'string' || typeof body.expiresAt !== 'string') {
    throw new ServerAnsweredError(res.status, null);
  }
  await saveMobileToken(body.token);
  return { expiresAt: body.expiresAt };
}

/**
 * Sign out of the mobile session: revoke the held token on the
 * server (best effort — offline still signs out locally), then
 * destroy the local copy ALWAYS. The Supabase session itself is
 * the auth layer's to end; this contract owns only the mobile
 * token.
 */
export async function signOutMobileSession(baseUrl: string): Promise<void> {
  const token = await readMobileToken();
  try {
    if (token) {
      await fetch(`${baseUrl}/api/mobile/session`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}`, ...deskApiHeaders() },
      });
    }
  } catch {
    // Best effort: revocation may fail offline; the local wipe
    // below is the guarantee the device can make on its own.
  } finally {
    await destroyMobileToken();
  }
}
