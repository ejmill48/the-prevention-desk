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

/**
 * The entitlement read's result — DISCRIMINATED (QA-42 Break Test #1
 * cure, Oct 27, 2026). Before this cure the read failed soft: on any
 * query error it returned a bare `[]`, indistinguishable at every
 * face from a genuinely empty account — the mask that hid the
 * Oct 21–27 service-key failure for six days while every payer read
 * as owning nothing. The union makes the three states mechanically
 * distinguishable to every caller:
 *
 *   "ok"       — the read SUCCEEDED; `entitlements` is the true set
 *                (non-empty = ok-with-rows, empty = a TRUE empty —
 *                faces may print their true-empty shapes unchanged).
 *   "degraded" — the read FAILED (key rejected, table missing,
 *                upstream unreachable, admin unconfigured, throw).
 *                `entitlements` is an UNVERIFIED empty: callers must
 *                never present it as the member's holdings. Member
 *                faces print the degraded posture (lib/
 *                entitlements.server.ts ServerAccess.entitlementRead
 *                → components/EntitlementsDegradedNotice); data-
 *                bearing callers (account deletion, seat grants,
 *                reconciliation, the discount fence) refuse to act
 *                on it. `counted` reports whether the durable ops
 *                record landed (recordOpsError → ops_errors, via
 *                lib/observability.server.ts): it lands for every
 *                failure class where the service key itself still
 *                writes; when the key is the failure (the Lucas
 *                class) no service-role write can land anywhere and
 *                `counted` is false — that class is covered
 *                externally by QA-40's daily env-drift check, which
 *                this runtime counter complements, never replaces.
 *
 * THE SEAM: this function is the one place the degraded state is
 * decided. If the seat ever prefers the throw-loud shape instead,
 * the flip is local to this function (throw on the degraded branch)
 * plus the flag's consumers becoming unreachable — no other file's
 * contract changes.
 */
export type EntitlementRead =
  | { status: "ok"; entitlements: Entitlement[] }
  | {
      status: "degraded";
      entitlements: [];
      errorClass: string;
      errorMessage: string;
      counted: boolean;
    };

/** Named failure classes for a degraded entitlement read. The Lucas
 *  class (the Oct 21–27 incident) is "service_key_rejected". */
export function classifyEntitlementReadError(error: {
  message?: unknown;
  code?: unknown;
}): string {
  const message =
    typeof error?.message === "string" ? error.message : String(error?.message ?? "");
  const code = typeof error?.code === "string" ? error.code : "";
  const lower = message.toLowerCase();
  if (/invalid api key|invalid jwt|jwt expired|jwt malformed|api key/.test(lower)) {
    return "service_key_rejected";
  }
  if (code === "42P01" || (/does not exist/.test(lower) && /relation|table/.test(lower))) {
    return "relation_missing";
  }
  if (/fetch failed|network|econnrefused|econnreset|etimedout|timeout|timed out|socket/.test(lower)) {
    return "upstream_unreachable";
  }
  if (code) return `postgrest_${code}`;
  return "read_error";
}

/** The countable limb: one durable ops record per degraded read,
 *  through the estate's observability seam (NEVER a console line
 *  alone — that was the finding). Lazy import: lib/observability
 *  .server.ts imports this module's admin client, so a static import
 *  here would close a cycle; the record functions are only ever
 *  invoked at call time. Recording failures never escape — the
 *  seam itself never throws, and the wrapper honors that. */
async function recordEntitlementReadDegraded(
  userId: string,
  errorClass: string,
  errorMessage: string,
): Promise<boolean> {
  try {
    const { recordOpsError } = await import("./observability.server");
    return await recordOpsError({
      scope: "entitlements",
      operation: "read_degraded",
      detail: `${errorClass}: ${errorMessage}`,
      userId,
    });
  } catch {
    return false;
  }
}

/** All entitlement rows for a user (the access predicates filter by
 *  activity window, so expired/revoked rows are harmless to include).
 *  Returns the DISCRIMINATED EntitlementRead — see the type above.
 *  This function never throws and never fails soft to a bare []:
 *  failure is a first-class, countable, caller-visible state. */
export async function listEntitlementsAdmin(userId: string): Promise<EntitlementRead> {
  let data: unknown;
  let error: { message?: unknown; code?: unknown } | null;
  try {
    const res = await supabaseAdmin()
      .from("entitlements")
      .select("*")
      .eq("user_id", userId);
    data = res.data;
    error = res.error;
  } catch (e) {
    // supabaseAdmin() throws when the service key is unset; a query
    // builder throw lands here too. Both are degraded, never empty.
    const errorClass = supabaseAdminConfigured() ? "read_threw" : "admin_not_configured";
    const errorMessage = e instanceof Error ? e.message : String(e);
    console.error(`[supabase] entitlement read failed for ${userId}: ${errorMessage}`);
    const counted = await recordEntitlementReadDegraded(userId, errorClass, errorMessage);
    return { status: "degraded", entitlements: [], errorClass, errorMessage, counted };
  }
  if (error) {
    const errorClass = classifyEntitlementReadError(error);
    const errorMessage =
      typeof error.message === "string" ? error.message : String(error.message ?? "unknown error");
    console.error(`[supabase] entitlement read failed for ${userId}: ${errorMessage}`);
    const counted = await recordEntitlementReadDegraded(userId, errorClass, errorMessage);
    return { status: "degraded", entitlements: [], errorClass, errorMessage, counted };
  }
  return {
    status: "ok",
    entitlements: ((data ?? []) as EntitlementRow[]).map(entitlementFromRow),
  };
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
