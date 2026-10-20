import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Entitlement, SessionUser } from "./types";

/**
 * SERVER-ONLY Supabase access. This module reads SUPABASE_SERVICE_ROLE_KEY —
 * a credential that bypasses Row-Level Security — and must never be imported
 * by client code. Only route handlers and server components reach it (via
 * lib/store.server.ts and lib/entitlements.server.ts, themselves server-only).
 *
 * Two jobs:
 *  1. The admin client: webhook grants/revocations write entitlements and
 *     orders with the service role (the schema's write path — clients hold
 *     no insert policy on those tables by design).
 *  2. Session verification: a browser-mirrored access token is checked with
 *     Supabase Auth (auth.getUser) before any entitlement is read, so the
 *     production access seam trusts the Auth server, never a client claim.
 */

export function supabaseAdminConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

let admin: SupabaseClient | null = null;

export function supabaseAdmin(): SupabaseClient {
  if (!supabaseAdminConfigured()) {
    throw new Error(
      "Supabase admin is not configured (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY unset).",
    );
  }
  if (!admin) {
    admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
  }
  return admin;
}

interface EntitlementRow {
  id: string;
  user_id: string;
  product_slug: string;
  source: Entitlement["source"];
  order_id: string | null;
  starts_at: string;
  expires_at: string | null;
}

export function entitlementFromRow(row: EntitlementRow): Entitlement {
  return {
    id: row.id,
    userId: row.user_id,
    productSlug: row.product_slug,
    source: row.source,
    orderId: row.order_id,
    startsAt: row.starts_at,
    expiresAt: row.expires_at,
  };
}

/** Verify a Supabase access token with the Auth server. Returns the user it
 *  belongs to, or null for an expired/forged/unknown token. Uses a throwaway
 *  anon-key client — no session state is kept server-side. */
export async function verifySupabaseAccessToken(token: string): Promise<SessionUser | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey || !token) return null;
  const client = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user) return null;
  return { id: data.user.id, email: data.user.email ?? "" };
}

/** All entitlement rows for a user (the access predicates filter by
 *  activity window, so expired/revoked rows are harmless to include). */
export async function listEntitlementsAdmin(userId: string): Promise<Entitlement[]> {
  const { data, error } = await supabaseAdmin()
    .from("entitlements")
    .select("*")
    .eq("user_id", userId);
  if (error) {
    console.error(`[supabase] entitlement read failed for ${userId}: ${error.message}`);
    return [];
  }
  return ((data ?? []) as EntitlementRow[]).map(entitlementFromRow);
}

/** The account's display name from its profiles row (blank/missing -> null).
 *  Used by /api/app/unlock for the app's "Licensed to" line (Fix Loop B):
 *  resolved server-side from the VERIFIED user id, never from client input.
 *  The line is a presentation detail, so any failure degrades to null
 *  rather than failing the caller. */
export async function getProfileDisplayNameAdmin(userId: string): Promise<string | null> {
  try {
    const { data, error } = await supabaseAdmin()
      .from("profiles")
      .select("display_name")
      .eq("id", userId)
      .maybeSingle();
    if (error || !data) return null;
    const name = (data as { display_name?: unknown }).display_name;
    return typeof name === "string" && name.trim() ? name.trim() : null;
  } catch {
    return null;
  }
}
