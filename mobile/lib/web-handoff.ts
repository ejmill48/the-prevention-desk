/**
 * The web handoff client (App Mirror, Route W, Dec 11, 2026; server
 * side: webapp/lib/web-handoff.server.ts +
 * webapp/app/api/mobile/web-handoff/route.ts).
 *
 * The contract: the app's ONE credential, the mobile bearer token,
 * never enters a URL and never enters the WebView. When the member
 * opens a mirrored surface, the app trades the token (as an
 * Authorization header, the only way it is ever presented) for a
 * ONE-TIME CODE at POST /api/mobile/web-handoff. The code — opaque,
 * account-bound, 120-second, single-use — is the only thing that
 * rides the WebView's first navigation:
 *
 *   {API_BASE_URL}/mobile-handoff?code=…&next=<path>
 *
 * The page redeems the code for a fresh Supabase session of the
 * same account and installs it; from there the embedded site is
 * the member's own web session, and the code is spent. A leaked
 * code is worth at most one session mint inside 120 seconds, and
 * only until the app itself uses it.
 */

import { API_BASE_URL, deskApiHeaders } from "./config";
import { mobileAuthHeaders } from "./mobile-session";

export class WebHandoffError extends Error {
  readonly status: number | null;
  constructor(status: number | null, message: string) {
    super(message);
    this.name = "WebHandoffError";
    this.status = status;
  }
}

/** Mint a one-time handoff code with the held mobile token. Throws
 *  WebHandoffError on any answered failure (401 = the session is
 *  over; 503 = the handoff is not available yet) and the fetch
 *  error itself on a network failure. The code is returned to the
 *  caller only — never stored, never logged. */
export async function mintWebHandoffCode(): Promise<string> {
  const headers = { ...(await mobileAuthHeaders()), ...deskApiHeaders() };
  const res = await fetch(`${API_BASE_URL}/api/mobile/web-handoff`, {
    method: "POST",
    headers,
  });
  if (!res.ok) {
    throw new WebHandoffError(res.status, "The Desk could not open just now.");
  }
  const body = (await res.json()) as { code?: unknown };
  if (typeof body.code !== "string") {
    throw new WebHandoffError(res.status, "The Desk could not open just now.");
  }
  return body.code;
}

/** The first-navigation URL for a mirrored surface: the handoff
 *  page carrying the one-time code and the member's destination
 *  (a same-origin path — the page sanitizes it again server-side). */
export function handoffUrl(code: string, nextPath: string): string {
  const next = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/profile";
  return `${API_BASE_URL}/mobile-handoff?code=${encodeURIComponent(code)}&next=${encodeURIComponent(next)}`;
}
