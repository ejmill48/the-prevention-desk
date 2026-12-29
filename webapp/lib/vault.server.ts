import { createHash } from "node:crypto";
import { supabaseConfigured } from "./auth.supabase";

/**
 * The app vault keys (Security F3 remedy, Oct 17, 2026; tier split added by
 * Fix Loop B, Oct 17, 2026 — License Enforcement Gap 2).
 *
 * The static app's keyed datasets ship AES-256-GCM encrypted in ONE file
 * (vault.enc.json) holding TWO envelopes: `member` (what a free member
 * unlocks) and `plus` (Lookup Racer + the QOTD pool/archive), each under
 * its own key. PDVault in the app asks /api/app/unlock for the keys with
 * the user's own session; the route returns the member key to any
 * signed-in member and the PLUS key ONLY when the account's tier is PLUS
 * (server-side, from entitlements). The keys are server-only secrets:
 * never in the repo, never in the app payload, never returned to a
 * signed-out request.
 *
 * Production (Supabase configured): APP_VAULT_KEY_MEMBER and
 * APP_VAULT_KEY_PLUS must be set in the environment — the SAME values the
 * production app bake used as PD_VAULT_KEY_MEMBER / PD_VAULT_KEY_PLUS
 * (the sitting hard gate proves both pairs). A key unset in this mode =
 * fail closed (null for that tier; a null member key makes the route
 * answer 503, a null PLUS key simply never unlocks PLUS datasets).
 *
 * Dev mode: each tier falls back to its labeled DEV key — base64(sha256
 * of the tier's label below) — so the local bake → dev-server unlock loop
 * works end-to-end. They are published in the build tooling on purpose
 * and are NOT secrets; they protect nothing beyond the dev stack's own
 * trust model.
 */
const DEV_KEY_LABELS = {
  member: "prevention-desk-vault-dev-key-NOT-A-SECRET",
  plus: "prevention-desk-vault-plus-dev-key-NOT-A-SECRET",
} as const;

export type VaultTier = keyof typeof DEV_KEY_LABELS;

function devKey(tier: VaultTier): string {
  return createHash("sha256").update(DEV_KEY_LABELS[tier]).digest("base64");
}

function keyFromEnv(envName: string, tier: VaultTier): string | null {
  const env = process.env[envName];
  if (!env) return supabaseConfigured() ? null : devKey(tier);
  // A malformed key would silently break every unlock of that tier; treat
  // it as unset in production rather than handing out a bad key.
  try {
    if (Buffer.from(env, "base64").length !== 32) {
      return supabaseConfigured() ? null : devKey(tier);
    }
  } catch {
    return supabaseConfigured() ? null : devKey(tier);
  }
  return env;
}

export interface VaultKeys {
  member: string | null;
  plus: string | null;
}

export function getVaultKeys(): VaultKeys {
  return {
    member: keyFromEnv("APP_VAULT_KEY_MEMBER", "member"),
    plus: keyFromEnv("APP_VAULT_KEY_PLUS", "plus"),
  };
}
