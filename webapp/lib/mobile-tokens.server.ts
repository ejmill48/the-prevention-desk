import { createHash, randomBytes, timingSafeEqual } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { newId } from "./store";
import type { SessionUser } from "./types";

/**
 * SERVER-ONLY — the mobile bearer-token store (Mobile Bearer-Token
 * Session Bridge, Oct 27, 2026; build record: files/Mobile
 * Bearer-Token Session Bridge - Build Record - 2026-10-27.md).
 *
 * The bridge in one paragraph: a signed-in member exchanges their
 * EXISTING session for an opaque bearer token at POST
 * /api/mobile/session; the native app holds that token in
 * expo-secure-store and presents it as `Authorization: Bearer …`;
 * the access seam (lib/entitlements.server.ts) accepts it as a
 * second TRANSPORT for the same identity and derives the identical
 * access shape the cookie session derives — one entitlement truth,
 * two transports. The token is a transport credential for the
 * resolver only: it is NOT a session cookie and is never accepted
 * as one anywhere (the cookie decoders and Supabase verification
 * reject its shape), it never appears in a URL, and no other seam
 * (gate, dev routes, webhooks) reads it.
 *
 * Token properties, each deliberate:
 *   - OPAQUE: `pdmt_` + 32 CSPRNG bytes, base64url (48 chars
 *     total). The string carries no claims at all — no user id, no
 *     email, no expiry; everything the resolver needs is in this
 *     store, keyed by the token's SHA-256 hash. The raw token is
 *     never stored, logged, or recorded anywhere server-side.
 *   - BOUND TO ONE ACCOUNT: a row names exactly one user_id; the
 *     resolver derives identity from the row, never from anything
 *     the caller supplies, so a token can only ever resolve its
 *     own account.
 *   - EXPIRING — 30 days, ABSOLUTE (no sliding renewal): the
 *     lifetime matches the estate's existing session mirror (the
 *     pd_sb_token cookie's 30-day max-age in lib/auth.supabase.ts),
 *     so the app re-exchanges silently against its still-valid
 *     Supabase session long before the cap bites; an absolute cap
 *     bounds a leaked token's useful life and keeps resolution a
 *     pure read (no write per request).
 *   - REVOCABLE: DELETE /api/mobile/session revokes the presented
 *     token, or — with a cookie session — every token the account
 *     holds. App sign-out revokes + wipes local storage; Station
 *     Mode's seal-and-wipe destroys the local copy immediately and
 *     revokes best-effort (see mobile/lib/mobile-session.ts).
 *     Account deletion revokes all of the account's tokens in its
 *     prep phase (lib/account.server.ts). Web sign-out revokes all
 *     of the account's tokens too (SF-1 conform, Oct 27, 2026): the
 *     auth layer fires this store's cookie-session revoke-all as
 *     part of the sign-out act, while the session still exists to
 *     name the account — signing out ends the account's sessions
 *     on every transport.
 *   - NO DEVICE BINDING and NO PER-ACCOUNT CAP: device limits are
 *     OFF by doctrine (firehouses share devices); several live
 *     tokens per account (phone + tablet) are normal, each
 *     independently revocable, all bounded by the 30-day expiry.
 *
 * Persistence mirrors the estate's dual-mode pattern (the
 * discount-code register's shape): with Supabase configured, rows
 * live in migration 0046's `mobile_session_tokens` through the
 * service role (RLS enabled, no policies — service role only);
 * without it, a dev JSON store (mobile-tokens.json beside the
 * devdb). FAIL CLOSED everywhere: a missing table (0046 is staged,
 * applied at the launch sitting), an unreachable store, a revoked
 * or expired row, or a deleted account all resolve to NO session —
 * never to an error a caller could distinguish from "unknown
 * token", and never to a grant.
 */

export const MOBILE_TOKEN_PREFIX = "pdmt_";

/** Absolute token lifetime: 30 days (see the header for why). */
export const MOBILE_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const TOKEN_SHAPE = /^pdmt_[A-Za-z0-9_-]{43}$/;
/** A presented Authorization header longer than this is refused
 *  before any parsing or store read (abuse bound, not a format). */
const MAX_AUTHORIZATION_CHARS = 512;
const MAX_TOKEN_CHARS = 128;

export interface MobileTokenRow {
  id: string;
  userId: string;
  /** Dev store only: the minting session's email, kept because dev
   *  mode has no auth server to resolve it from. Production rows
   *  carry user_id only — the email is resolved from Supabase Auth
   *  at resolve time, which also proves the account still exists. */
  email: string | null;
  tokenHash: string;
  createdAt: string;
  expiresAt: string;
  revokedAt: string | null;
}

export class MobileTokenStoreError extends Error {
  readonly kind: "not_configured" | "table_missing" | "store_failed";
  constructor(kind: MobileTokenStoreError["kind"], message: string) {
    super(message);
    this.kind = kind;
  }
}

/* ------------------------------------------------------------------ */
/* Token shape                                                         */
/* ------------------------------------------------------------------ */

/** True only for the exact minted shape — the resolver's bearer
 *  branch and the exchange endpoint both gate on this, so a
 *  Supabase JWT (or any other bearer string) is refused as a
 *  mobile token by format before any store read. */
export function isMobileTokenShape(value: unknown): value is string {
  return typeof value === "string" && value.length <= MAX_TOKEN_CHARS && TOKEN_SHAPE.test(value);
}

/** Parse an Authorization header into the presented mobile token,
 *  or null. The scheme is case-insensitive (RFC 6750); anything
 *  that is not exactly `Bearer <one token>` yields null. */
export function parseBearerToken(authorization: string | null | undefined): string | null {
  if (!authorization || authorization.length > MAX_AUTHORIZATION_CHARS) return null;
  const match = /^Bearer[ \t]+(\S+)$/i.exec(authorization.trim());
  if (!match) return null;
  return isMobileTokenShape(match[1]) ? match[1] : null;
}

/** The raw bearer VALUE of an Authorization header (any shape), or
 *  null — the exchange endpoint uses this to reach the Supabase-JWT
 *  exchange path; the value is verified by Supabase Auth there,
 *  never trusted. */
export function bearerValue(authorization: string | null | undefined): string | null {
  if (!authorization || authorization.length > 4096) return null;
  const match = /^Bearer[ \t]+(\S+)$/i.exec(authorization.trim());
  return match ? match[1] : null;
}

function hashToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

function hashEquals(a: string, b: string): boolean {
  const ba = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

function isMissingTable(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return /42P01|PGRST205|does not exist|schema cache/i.test(`${error.code ?? ""} ${error.message ?? ""}`);
}

/* ------------------------------------------------------------------ */
/* Dev JSON store (mobile-tokens.json beside the devdb)                */
/* ------------------------------------------------------------------ */

interface TokenDbShape {
  tokens: MobileTokenRow[];
}

function tokenFile(): string {
  return path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), "mobile-tokens.json");
}

function parseTokenDb(raw: string): TokenDbShape {
  const parsed = JSON.parse(raw) as Partial<TokenDbShape>;
  return { tokens: Array.isArray(parsed.tokens) ? parsed.tokens : [] };
}

/** The dev store is read FRESH on every operation (no module
 *  cache): resolution must see revocations and edits the moment
 *  they land, and the estate's cached dev stores have a known
 *  stale-cache failure class this bridge does not inherit. */
async function loadTokenDb(): Promise<TokenDbShape> {
  try {
    return parseTokenDb(await fs.readFile(tokenFile(), "utf8"));
  } catch {
    return { tokens: [] };
  }
}

let persistChain: Promise<void> = Promise.resolve();
let persistTmpSeq = 0;

async function persistTokenDb(db: TokenDbShape): Promise<void> {
  const filePath = tokenFile();
  const snapshot = JSON.stringify(db, null, 1);
  const tmpPath = `${filePath}.tmp-${process.pid}-${++persistTmpSeq}`;
  const write = persistChain.then(async () => {
    try {
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(tmpPath, snapshot, "utf8");
      await fs.rename(tmpPath, filePath);
    } catch (e) {
      try {
        await fs.unlink(tmpPath);
      } catch {
        /* already gone */
      }
      throw e;
    }
  });
  persistChain = write.catch(() => undefined);
  return write;
}

/* ------------------------------------------------------------------ */
/* Supabase row mapping                                                */
/* ------------------------------------------------------------------ */

interface SbTokenRow {
  id: string;
  user_id: string;
  token_hash: string;
  created_at: string;
  expires_at: string;
  revoked_at: string | null;
}

function rowFromSb(row: SbTokenRow): MobileTokenRow {
  return {
    id: row.id,
    userId: row.user_id,
    email: null,
    tokenHash: row.token_hash,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    revokedAt: row.revoked_at,
  };
}

/* ------------------------------------------------------------------ */
/* Mint                                                                */
/* ------------------------------------------------------------------ */

/**
 * Mint a token for an ALREADY-AUTHENTICATED session user. This
 * function performs no authentication itself — the exchange
 * endpoint establishes the session first and passes the verified
 * user; nothing here can be reached with a client-supplied
 * identity. Returns the raw token (shown to the caller exactly
 * once, in the exchange response) and its absolute expiry.
 */
export async function mintMobileToken(
  user: SessionUser,
): Promise<{ token: string; expiresAt: string }> {
  const token = MOBILE_TOKEN_PREFIX + randomBytes(32).toString("base64url");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + MOBILE_TOKEN_TTL_MS).toISOString();
  const tokenHash = hashToken(token);

  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) {
      throw new MobileTokenStoreError(
        "not_configured",
        "SUPABASE_SERVICE_ROLE_KEY unset — no mobile token can be minted",
      );
    }
    const { error } = await supabaseAdmin().from("mobile_session_tokens").insert({
      user_id: user.id,
      token_hash: tokenHash,
      expires_at: expiresAt,
    });
    if (error) {
      if (isMissingTable(error)) {
        throw new MobileTokenStoreError(
          "table_missing",
          "mobile_session_tokens does not exist yet (migration 0046 is staged for the launch sitting)",
        );
      }
      throw new MobileTokenStoreError("store_failed", `mobile token insert failed: ${error.message}`);
    }
    return { token, expiresAt };
  }

  const db = await loadTokenDb();
  db.tokens.push({
    id: newId("mtok"),
    userId: user.id,
    email: user.email,
    tokenHash,
    createdAt: now.toISOString(),
    expiresAt,
    revokedAt: null,
  });
  await persistTokenDb(db);
  return { token, expiresAt };
}

/* ------------------------------------------------------------------ */
/* Resolve                                                             */
/* ------------------------------------------------------------------ */

/**
 * Resolve a presented mobile token to its account, or null. Null
 * is the ONLY failure answer — unknown, malformed, expired,
 * revoked, store-unreachable, and account-deleted are
 * indistinguishable to the caller, by design (no oracle).
 */
export async function resolveMobileToken(token: string): Promise<SessionUser | null> {
  if (!isMobileTokenShape(token)) return null;
  const tokenHash = hashToken(token);
  const nowIso = new Date().toISOString();

  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) return null;
    const { data, error } = await supabaseAdmin()
      .from("mobile_session_tokens")
      .select("*")
      .eq("token_hash", tokenHash)
      .limit(1)
      .maybeSingle();
    if (error) {
      // Includes the pre-sitting missing-table state: fail closed.
      console.error(`[mobile-tokens] resolve read failed: ${error.message}`);
      return null;
    }
    if (!data) return null;
    const row = rowFromSb(data as SbTokenRow);
    if (row.revokedAt || row.expiresAt <= nowIso) return null;
    // Email + continued existence come from Supabase Auth itself:
    // a deleted account's token resolves to nothing.
    const found = await supabaseAdmin().auth.admin.getUserById(row.userId);
    if (found.error || !found.data.user) return null;
    return { id: row.userId, email: found.data.user.email ?? "" };
  }

  const db = await loadTokenDb();
  const row = db.tokens.find((t) => hashEquals(t.tokenHash, tokenHash));
  if (!row) return null;
  if (row.revokedAt || row.expiresAt <= nowIso) return null;
  return { id: row.userId, email: row.email ?? "" };
}

/* ------------------------------------------------------------------ */
/* Revocation                                                          */
/* ------------------------------------------------------------------ */

/** Revoke the row behind a presented token string (any shape —
 *  the hash of a malformed string simply matches nothing).
 *  Idempotent; returns whether a LIVE row was revoked. Callers
 *  answering the member never reveal the distinction. */
export async function revokeMobileToken(token: string): Promise<boolean> {
  if (typeof token !== "string" || !token || token.length > MAX_TOKEN_CHARS) return false;
  const tokenHash = hashToken(token);
  const nowIso = new Date().toISOString();

  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) return false;
    const { data, error } = await supabaseAdmin()
      .from("mobile_session_tokens")
      .update({ revoked_at: nowIso })
      .eq("token_hash", tokenHash)
      .is("revoked_at", null)
      .select("id");
    if (error) {
      console.error(`[mobile-tokens] revoke failed: ${error.message}`);
      return false;
    }
    return (data ?? []).length > 0;
  }

  const db = await loadTokenDb();
  const row = db.tokens.find((t) => hashEquals(t.tokenHash, tokenHash));
  if (!row || row.revokedAt) return false;
  row.revokedAt = nowIso;
  await persistTokenDb(db);
  return true;
}

/** Revoke EVERY live token an account holds (the cookie-session
 *  DELETE, and account deletion's prep). Returns the count. */
export async function revokeAllMobileTokens(userId: string): Promise<number> {
  if (!userId) return 0;
  const nowIso = new Date().toISOString();

  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) {
      throw new MobileTokenStoreError(
        "not_configured",
        "SUPABASE_SERVICE_ROLE_KEY unset — cannot revoke mobile tokens",
      );
    }
    const { data, error } = await supabaseAdmin()
      .from("mobile_session_tokens")
      .update({ revoked_at: nowIso })
      .eq("user_id", userId)
      .is("revoked_at", null)
      .select("id");
    if (error) {
      if (isMissingTable(error)) return 0;
      throw new MobileTokenStoreError("store_failed", `revoke-all failed: ${error.message}`);
    }
    return (data ?? []).length;
  }

  const db = await loadTokenDb();
  let revoked = 0;
  for (const row of db.tokens) {
    if (row.userId === userId && !row.revokedAt) {
      row.revokedAt = nowIso;
      revoked++;
    }
  }
  if (revoked) await persistTokenDb(db);
  return revoked;
}

/**
 * Account-deletion prep, called by lib/account.server.ts BEFORE
 * the identity delete (the discount-register prep's pattern): a
 * deleted account must hold no live mobile token, in either store.
 * Production rows would also cascade with the profile delete
 * (migration 0046's FK) — this prep is what makes the guarantee
 * hold in dev mode, and what revokes (rather than silently drops)
 * the rows in production. Pre-sitting tolerance: until 0046
 * applies there is no table to prep (no-op). Real failures throw —
 * deletion fails closed, like every prep step in that flow.
 */
export async function prepareMobileTokensForAccountDeletion(
  userIds: string[],
): Promise<{ revoked: number }> {
  let revoked = 0;
  for (const userId of userIds) {
    if (userId) revoked += await revokeAllMobileTokens(userId);
  }
  return { revoked };
}
