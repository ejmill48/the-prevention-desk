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

/** The production sign-in backend when true; the dev seam when not. */
export function supabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}
