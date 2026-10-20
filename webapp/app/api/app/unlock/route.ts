import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { getVaultKeys } from "@/lib/vault.server";
import { supabaseConfigured } from "@/lib/auth.supabase";
import { getProfileDisplayNameAdmin } from "@/lib/supabase.server";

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
 *      The PLUS key is included ONLY when access.isPlus — computed
 *      server-side from the account's own entitlements, never from any
 *      client claim. (Before the split, one key opened every dataset and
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
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json(
      { error: "Sign in first — the app vault opens for account holders." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }
  const keys = getVaultKeys();
  if (!keys.member) {
    return NextResponse.json(
      { error: "The app vault is not configured on this server." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  const grantKeys: { member: string; plus?: string } = { member: keys.member };
  if (access.isPlus && keys.plus) grantKeys.plus = keys.plus;
  const name = supabaseConfigured()
    ? await getProfileDisplayNameAdmin(access.user.id)
    : null;
  return NextResponse.json(
    {
      keys: grantKeys,
      tier: access.isPlus ? "plus" : "member",
      name,
      email: access.user.email,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
