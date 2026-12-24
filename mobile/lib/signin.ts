/**
 * The sign-in backends (Mobile One-Journey Build, Oct 27, 2026) —
 * framework-free transport, called by the journey provider.
 *
 * The estate's two backends, selected the way the web selects its
 * own (lib/auth.tsx): Supabase configured → Supabase Auth itself
 * (GoTrue password grant); the access token is then presented
 * ONCE, to the exchange endpoint only (lib/mobile-session.ts
 * exchangeSupabaseSession), and never kept. Not configured → the
 * dev seam: mirror the account to the dev store
 * (POST /api/dev/register, the same mirror the web's dev signups
 * use), build the dev session cookie value in its wire shape
 * (base64url JSON of { id, email } — webapp lib/cookies.ts), and
 * present it to the same exchange endpoint, the same door a
 * browser session uses. The dev store keeps no server password —
 * the web's dev password is a local fiction too — so the dev
 * backend takes none and the sign-in form says so on dev builds.
 *
 * Both backends end in the identical place: an opaque bridge
 * token in SecureStore, minted by the server. Errors come back
 * as values; a network failure is reported as unreachable, while
 * a server-answered error is reported with the server's text and
 * NO unreachable flag — so the face keeps the sign-in form and
 * its error instead of rendering the offline card.
 */

import { API_BASE_URL, SUPABASE_ANON_KEY, SUPABASE_URL, deskApiHeaders, supabaseConfigured } from "./config";
import {
  ServerAnsweredError,
  exchangeSupabaseSession,
  saveMobileToken,
} from "./mobile-session";

export type SignInResult =
  | { ok: true; via: "supabase" | "dev" }
  | { ok: false; error: string; unreachable?: boolean };

export type SignUpResult =
  | { ok: true; via: "supabase" | "dev"; confirmSent?: boolean }
  | { ok: false; error: string; unreachable?: boolean };

/** base64url of a UTF-8 JSON string — the dev session cookie's
 *  wire shape, built without a Buffer dependency. */
function base64UrlEncodeJson(value: unknown): string {
  const json = JSON.stringify(value);
  const utf8 = encodeURIComponent(json).replace(/%([0-9A-F]{2})/g, (_, hex) =>
    String.fromCharCode(parseInt(hex, 16)),
  );
  const b64 = globalThis.btoa(utf8);
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function signInToDesk(email: string, pass: string): Promise<SignInResult> {
  try {
    if (supabaseConfigured()) {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_ANON_KEY as string,
        },
        body: JSON.stringify({ email, password: pass }),
      });
      const body = (await res.json().catch(() => null)) as {
        access_token?: unknown;
        error_description?: unknown;
        msg?: unknown;
      } | null;
      if (!res.ok || typeof body?.access_token !== "string") {
        const msg =
          typeof body?.error_description === "string"
            ? body.error_description
            : typeof body?.msg === "string"
              ? body.msg
              : "Sign-in failed — check the email and password.";
        return { ok: false, error: msg };
      }
      await exchangeSupabaseSession(API_BASE_URL, body.access_token);
      return { ok: true, via: "supabase" };
    }

    // The dev seam.
    const reg = await fetch(`${API_BASE_URL}/api/dev/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const regBody = (await reg.json().catch(() => null)) as {
      ok?: unknown;
      userId?: unknown;
    } | null;
    if (!reg.ok || regBody?.ok !== true || typeof regBody.userId !== "string") {
      return { ok: false, error: "The dev sign-in seam refused the account mirror." };
    }
    const sessionCookie = base64UrlEncodeJson({ id: regBody.userId, email });
    const minted = await fetch(`${API_BASE_URL}/api/mobile/session`, {
      method: "POST",
      headers: { Cookie: `pd_session=${sessionCookie}`, ...deskApiHeaders() },
    });
    const mintedBody = (await minted.json().catch(() => null)) as {
      token?: unknown;
    } | null;
    if (!minted.ok || typeof mintedBody?.token !== "string") {
      return { ok: false, error: "Sign in first." };
    }
    await saveMobileToken(mintedBody.token);
    return { ok: true, via: "dev" };
  } catch (e) {
    if (e instanceof ServerAnsweredError) {
      // The server answered the exchange with an error (a 401
      // "Sign in first.", a 503 bridge refusal, or a malformed
      // 200). That is not offline: the form stays, with the
      // server's text, so the member can correct and retry.
      return { ok: false, error: e.serverText ?? "Sign-in failed — try again." };
    }
    return {
      ok: false,
      error: "The Desk is unreachable — check the connection and try again.",
      unreachable: true,
    };
  }
}

/**
 * Create an account (the gate build, Dec 6, 2026 — Eric's ruling:
 * first open lands on sign-in / create-account; no content before
 * login). Supabase backend: GoTrue sign-up. Production requires
 * email confirmation, so the ordinary outcome is confirmSent —
 * the account exists, a confirmation email is on its way, and
 * sign-in works once the member confirms. If the project ever
 * returns a session at sign-up (confirmations off), the session
 * is exchanged exactly as at sign-in and the member is in. The
 * dev seam mirrors the account the same way its sign-in does.
 * Error semantics match signInToDesk's: a server-answered error
 * carries the server's text and no unreachable flag.
 */
export async function signUpToDesk(email: string, pass: string): Promise<SignUpResult> {
  try {
    if (supabaseConfigured()) {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_ANON_KEY as string,
        },
        body: JSON.stringify({ email, password: pass }),
      });
      const body = (await res.json().catch(() => null)) as {
        access_token?: unknown;
        user?: { id?: unknown } | null;
        id?: unknown;
        error_description?: unknown;
        msg?: unknown;
        message?: unknown;
      } | null;
      if (!res.ok) {
        const msg =
          typeof body?.error_description === "string"
            ? body.error_description
            : typeof body?.msg === "string"
              ? body.msg
              : typeof body?.message === "string"
                ? body.message
                : "Account creation failed — try again.";
        return { ok: false, error: msg };
      }
      if (typeof body?.access_token === "string") {
        await exchangeSupabaseSession(API_BASE_URL, body.access_token);
        return { ok: true, via: "supabase", confirmSent: false };
      }
      if (body?.user && typeof body.user.id === "string") {
        // No session: production confirms by email first. (GoTrue
        // returns this same shape when the address is already
        // registered; the form's copy covers both — confirm, or
        // sign in if the account already exists.)
        return { ok: true, via: "supabase", confirmSent: true };
      }
      if (typeof body?.id === "string") {
        // GoTrue v2 also answers a confirmation-pending sign-up
        // with the FLAT user shape ({id, email, ...} at the top
        // level, no nested user, no session). The account exists
        // server-side — the same confirmSent outcome, never the
        // generic failure (the vc8 Part 2 false-negative,
        // Dec 23, 2026: "Account creation failed" displayed while
        // the account was created and awaiting confirmation).
        return { ok: true, via: "supabase", confirmSent: true };
      }
      return { ok: false, error: "Account creation failed — try again." };
    }

    // The dev seam: the mirror IS the account on a dev build.
    const reg = await fetch(`${API_BASE_URL}/api/dev/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const regBody = (await reg.json().catch(() => null)) as {
      ok?: unknown;
      userId?: unknown;
    } | null;
    if (!reg.ok || regBody?.ok !== true || typeof regBody.userId !== "string") {
      return { ok: false, error: "The dev sign-in seam refused the account mirror." };
    }
    const sessionCookie = base64UrlEncodeJson({ id: regBody.userId, email });
    const minted = await fetch(`${API_BASE_URL}/api/mobile/session`, {
      method: "POST",
      headers: { Cookie: `pd_session=${sessionCookie}`, ...deskApiHeaders() },
    });
    const mintedBody = (await minted.json().catch(() => null)) as {
      token?: unknown;
    } | null;
    if (!minted.ok || typeof mintedBody?.token !== "string") {
      return { ok: false, error: "Sign in first." };
    }
    await saveMobileToken(mintedBody.token);
    return { ok: true, via: "dev" };
  } catch (e) {
    if (e instanceof ServerAnsweredError) {
      return { ok: false, error: e.serverText ?? "Account creation failed — try again." };
    }
    return {
      ok: false,
      error: "The Desk is unreachable — check the connection and try again.",
      unreachable: true,
    };
  }
}
