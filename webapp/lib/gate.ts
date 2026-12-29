/**
 * Site-wide password gate (gated soft launch, Oct 19, 2026).
 *
 * One shared gate password lets Eric and invited testers into the preview
 * while Lemon Squeezy approval and the production sitting are pending.
 * The password itself lives ONLY in the GATE_PASSWORD env var. What rides
 * in the visitor's cookie is an HMAC token derived from it — the password
 * never leaves the server and never appears in a cookie, page, or log.
 *
 * Web Crypto only, so the same helper runs in the edge proxy and in the
 * Node route handler that sets the cookie.
 */

export const GATE_COOKIE = "pd_gate";

const TOKEN_MESSAGE = "the-prevention-desk:gate:v1";

/** HMAC-SHA256(password, fixed message) as lowercase hex — the cookie value. */
export async function gateToken(password: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(TOKEN_MESSAGE));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Length-safe constant-time comparison for equal-format strings. */
export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * True when a presented cookie value is the valid gate token for the
 * configured password. No configured password => nobody passes (fail closed).
 */
export async function gateCookieValid(
  cookieValue: string | undefined,
  password: string | undefined,
): Promise<boolean> {
  if (!password || !cookieValue) return false;
  const expected = await gateToken(password);
  return constantTimeEqual(cookieValue, expected);
}
