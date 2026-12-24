/**
 * Build configuration for the app (Mobile One-Journey Build,
 * Oct 27, 2026).
 *
 * Values resolve the way the estate's web client resolves its own
 * mode (lib/auth.tsx): EXPO_PUBLIC_* env, inlined at bundle time,
 * wins; app.json `extra` is the fallback; the production origin is
 * the default API base. The Supabase pair decides the sign-in
 * backend exactly as it does on the web — present: Supabase Auth;
 * absent: the dev seam — one interface, two backends, neither
 * pretending to be the other.
 */

import Constants from "expo-constants";

const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, unknown>;

function pick(envValue: string | undefined, extraValue: unknown): string | null {
  if (typeof envValue === "string" && envValue.length > 0) return envValue;
  if (typeof extraValue === "string" && extraValue.length > 0) return extraValue;
  return null;
}

export const API_BASE_URL: string =
  pick(process.env.EXPO_PUBLIC_PD_API_BASE_URL, extra.apiBaseUrl) ??
  "https://thepreventiondesk.com";

export const SUPABASE_URL: string | null = pick(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  extra.supabaseUrl,
);

export const SUPABASE_ANON_KEY: string | null = pick(
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  extra.supabaseAnonKey,
);

/**
 * QA pass (Eric's ruling, Dec 23, 2026): the Vercel Protection
 * Bypass for Automation value, carried ONLY by QA/preview builds.
 * Preview deployments sit behind Vercel Authentication, which
 * answers the app's API calls with its sign-in wall (302) before
 * any app code runs; presenting this header is what lets a QA
 * build's calls reach the Desk API on the dev line. The value is
 * supplied by Eric into the build environment (EAS preview env) —
 * it never lives in this repo or in app.json. Absent (every
 * production build): null, and no header is ever sent.
 */
export const VERCEL_PROTECTION_BYPASS: string | null = pick(
  process.env.EXPO_PUBLIC_VERCEL_PROTECTION_BYPASS,
  extra.vercelProtectionBypass,
);

/** Headers every Desk-API call carries (the QA pass, when armed). */
export function deskApiHeaders(): Record<string, string> {
  return VERCEL_PROTECTION_BYPASS
    ? { "x-vercel-protection-bypass": VERCEL_PROTECTION_BYPASS }
    : {};
}

/** The production sign-in backend when true; the dev seam when not. */
export function supabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}
