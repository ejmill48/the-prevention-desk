import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { getVaultKeys } from "@/lib/vault.server";
import { supabaseConfigured } from "@/lib/auth.supabase";
import { getProfileDisplayNameAdmin } from "@/lib/supabase.server";
import { recordAuthEvent } from "@/lib/observability.server";

/**
 * App vault unlock (Security F3 remedy, Oct 17, 2026; tier split + identity
 * added by Fix Loop B, Oct 17, 2026 — License Enforcement Gap 2 + §f).
 *
 * The static app ships its keyed datasets encrypted (AES-256-GCM) in one
 * vault.enc.json holding TWO envelopes: `member` and `plus`, each under
 * its own key. A signed-in user's app calls this route with its session;
 * the server returns the keys the account is entitled to, the app's tier,
 * and the account identity for the app's "Licensed to" line; the app
 * decrypts locally (and caches keys + ciphertext in IndexedDB on that
 * device for offline study).
 *
 * Gate order, matching the house pattern:
 *   1. No verified session -> 401. Identity comes from getServerAccess():
 *      in Supabase mode the pd_sb_token is verified against Supabase Auth
 *      and the dev cookies are never read — a forged pd_session/pd_ent
 *      grants nothing (the dev-mode trust model stays dev-only, F10).
 *   2. Signed in but the MEMBER key is not configured (production env
 *      missing APP_VAULT_KEY_MEMBER) -> 503, fail closed.
 *   3. Signed in -> { keys: { member, plus? }, tier, name, email }.
 *      The PLUS key is included ONLY when the account holds PLUS or
 *      All-Access — the canAccessArchives set (U-4 ruling, Eric, seat,
 *      Oct 21, 2026, 19:58 PDT: All-Access IN the app PLUS envelope,
 *      following U-2; crew seats stay OUT — a seat grant alone never
 *      opens this envelope) — computed server-side from the account's
 *      own entitlements, never from any client claim. (Before the split, one key opened every dataset and
 *      PLUS gating inside the app rested on this route's tier string; now
 *      a member session never receives the PLUS key material at all.) If
 *      the PLUS key is unconfigured in production, a PLUS account still
 *      gets its member unlock and the app keeps the PLUS datasets locked —
 *      degraded, honest, and loud at the sitting hard gate, which proves
 *      both key pairs.
 *
 * Identity: `email` is the verified session's own email; `name` is the
 * account's display name from its profiles row (Supabase mode). Dev mode
 * has no server-side profile store, so `name` is null there and the app
 * renders the line from the email alone — the same fallback the webapp
 * /profile header uses. Both fields are server-derived only.
 *
 * The response is never cached.
 *
 * S-6/S-7 (Remediation, Oct 22, 2026): every grant and every refusal
 * leaves a durable auth_events row through the observability seam —
 * user id and tier on grants, refusal reason CLASS on refusals
 * ("unauthenticated" / "vault_unconfigured"). The vault keys
 * themselves are NEVER recorded; the seam's record shape has no field
 * that could hold one. Recording never throws, so a failed write can
 * never change the unlock's answer.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    await recordAuthEvent({
      event: "unlock-refusal",
      outcome: "refused",
      reason: "unauthenticated",
    });
    return NextResponse.json(
      { error: "Sign in first — the app vault opens for account holders." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }
  const keys = getVaultKeys();
  if (!keys.member) {
    await recordAuthEvent({
      event: "unlock-refusal",
      userId: access.user.id,
      outcome: "refused",
      reason: "vault_unconfigured",
    });
    return NextResponse.json(
      { error: "The app vault is not configured on this server." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  const grantKeys: { member: string; plus?: string } = { member: keys.member };
  // U-4 (ruled Oct 21, 2026): the PLUS envelope opens for PLUS and for
  // All-Access — the same predicate of record as the archives (U-2).
  const plusEnvelope = access.canArchives();
  if (plusEnvelope && keys.plus) grantKeys.plus = keys.plus;
  const name = supabaseConfigured()
    ? await getProfileDisplayNameAdmin(access.user.id)
    : null;
  // The tier string is computed exactly as the response carries it
  // below; the recorded row reuses that same value.
  const tier = access.isPlus ? "plus" : plusEnvelope ? "all-access" : "member";
  await recordAuthEvent({
    event: "unlock-grant",
    userId: access.user.id,
    outcome: "success",
    tier,
  });
  return NextResponse.json(
    {
      keys: grantKeys,
      // The tier string is a GRANT-BASIS string, never a membership
      // label: "all-access" is distinct from "plus" precisely so no
      // surface can print an All-Access holder as a PLUS member
      // (U-4 build-truth flag). The app maps it to the PLUS body
      // class for envelope display only and prints its own truthful
      // All-Access member line (files/app/vault.js + profile.html).
      tier,
      name,
      email: access.user.email,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
