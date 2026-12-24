import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { getServerAccess } from "@/lib/entitlements.server";
import { supabaseConfigured } from "@/lib/auth.supabase";
import { verifySupabaseAccessToken } from "@/lib/supabase.server";
import {
  bearerValue,
  isMobileTokenShape,
  mintMobileToken,
  parseBearerToken,
  revokeAllMobileTokens,
  revokeMobileToken,
} from "@/lib/mobile-tokens.server";
import { recordOpsError } from "@/lib/observability.server";
import type { SessionUser } from "@/lib/types";

/**
 * The mobile session exchange (Mobile Bearer-Token Session Bridge,
 * Oct 27, 2026) — the ONE new surface of the mobile program's
 * platform change. Everything else in the bridge is the existing
 * access seam accepting a second transport.
 *
 *   POST   — exchange an existing session for a mobile bearer
 *            token. Session-gated, twice over:
 *              1. a cookie session (the web session — the browser /
 *                 dev-rig path), via the access seam with transport
 *                 "cookie"; or
 *              2. in Supabase mode, a Supabase access token
 *                 presented as the bearer (the native client's own
 *                 session — its only credential before it holds a
 *                 mobile token), verified with Supabase Auth here,
 *                 at this endpoint only. The resolver never accepts
 *                 a raw Supabase token as a bearer anywhere else.
 *            A mobile token itself can NOT mint (transport "bearer"
 *            is refused here) — minting always roots in a session.
 *            An unauthenticated request mints nothing and learns
 *            nothing: one generic 401 for every failure.
 *   DELETE — revocation. With a bearer token: that token is
 *            revoked (the app sign-out and Station Mode wipe path).
 *            With a cookie session and no bearer: EVERY token the
 *            account holds is revoked. Idempotent and leak-free —
 *            the answer is the same whether or not a live token
 *            stood behind the request.
 *
 * The token appears ONLY in the POST response body (never a URL,
 * never a cookie, never a log line) and is answered no-store. The
 * token's properties (opaque · account-bound · 30-day absolute
 * expiry · revocable · single-purpose) live in
 * lib/mobile-tokens.server.ts.
 */

const SIGN_IN_FIRST = { error: "Sign in first." } as const;
const NO_STORE = { "Cache-Control": "no-store" } as const;

export async function POST() {
  const access = await getServerAccess();
  let user: SessionUser | null = access.transport === "cookie" ? access.user : null;

  if (!user && supabaseConfigured()) {
    // The exchange path: the caller presents its Supabase session
    // token as the bearer. A mobile-shaped value is NOT this path
    // (a mobile token never mints — refused below with the rest).
    const presented = bearerValue((await headers()).get("authorization"));
    if (presented && !isMobileTokenShape(presented)) {
      user = await verifySupabaseAccessToken(presented);
    }
  }

  if (!user) {
    return NextResponse.json(SIGN_IN_FIRST, { status: 401, headers: NO_STORE });
  }

  // QA-pass fence (Eric's ruling, Dec 23, 2026; identity pin per
  // Samsonite's independent verification, Dec 23, 2026): on PREVIEW
  // deployments only, a request that arrived through the Vercel
  // Protection Bypass (the header is present — Vercel validates
  // the value at the edge; an invalid value never reaches this
  // route) may exchange ONLY for the one approved QA identity,
  // pinned by exact address — a domain match is not enough, any
  // other confirmed account on the QA mail domain is refused.
  // The bypass exists so Antigravity's vc8 checks can walk the
  // confirmed QA account past the deployment-protection wall; it
  // is not a general preview sign-in door. Cookie sessions never
  // carry the header and are untouched, and on production
  // deployments (VERCEL_ENV=production) the fence never arms.
  // The refusal is the generic 401 — leak-free, the same answer
  // an unauthenticated request gets.
  const QA_PASS_IDENTITY = "lt1c4.qa-vc8@inbox.testmail.app";
  const arrivedViaBypass = (await headers()).get("x-vercel-protection-bypass");
  if (
    process.env.VERCEL_ENV === "preview" &&
    arrivedViaBypass &&
    access.transport !== "cookie" &&
    user.email.toLowerCase() !== QA_PASS_IDENTITY
  ) {
    return NextResponse.json(SIGN_IN_FIRST, { status: 401, headers: NO_STORE });
  }

  try {
    const minted = await mintMobileToken(user);
    return NextResponse.json(
      { token: minted.token, expiresAt: minted.expiresAt, tokenType: "Bearer" },
      { headers: NO_STORE },
    );
  } catch (e) {
    await recordOpsError({
      scope: "mobile-tokens",
      operation: "mint",
      detail: e instanceof Error ? e.message : String(e),
      userId: user.id,
    });
    return NextResponse.json(
      { error: "The mobile sign-in bridge is not available yet." },
      { status: 503, headers: NO_STORE },
    );
  }
}

export async function DELETE() {
  const presented = parseBearerToken((await headers()).get("authorization"));
  if (presented) {
    // Revoke exactly the presented token. The boolean outcome is
    // deliberately not revealed: unknown, already-revoked, and
    // freshly-revoked all answer the same.
    await revokeMobileToken(presented);
    return NextResponse.json({ ok: true }, { headers: NO_STORE });
  }
  const access = await getServerAccess();
  if (access.user) {
    const revoked = await revokeAllMobileTokens(access.user.id);
    return NextResponse.json({ ok: true, revoked }, { headers: NO_STORE });
  }
  return NextResponse.json(SIGN_IN_FIRST, { status: 401, headers: NO_STORE });
}
