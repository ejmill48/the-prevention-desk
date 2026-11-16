import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { CertSlug, Entitlement, ExamEditions, Profile, SessionUser } from "./types";
import { sanitizeBaselines, sanitizeExamEditions } from "./memberdata";
import { SB_TOKEN_COOKIE } from "./cookies";

/**
 * Production auth backend: Supabase Auth + the Postgres schema in
 * supabase/migrations/0001_init.sql. Selected automatically by lib/auth.tsx
 * when NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set.
 * Passwords are hashed and held by Supabase Auth — never by this codebase.
 */

export function supabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

let client: SupabaseClient | null = null;
let tokenCookieSyncStarted = false;

/** `; secure` on HTTPS only (Security audit F5): production gets the Secure
 *  flag on the pd_sb_token mirror cookie, while local HTTP dev keeps working
 *  (a Secure cookie set over plain HTTP would be dropped by the browser). */
function secureAttr(): string {
  return typeof location !== "undefined" && location.protocol === "https:"
    ? "; secure"
    : "";
}

/**
 * Mirror the session's access token into the pd_sb_token cookie so the
 * server access seam (lib/entitlements.server.ts) can verify it with
 * Supabase Auth and gate paid pages for real. The listener fires on
 * sign-in, token refresh, and sign-out, so the cookie never outlives the
 * session it came from. The token is a JWT (base64url — cookie-safe as-is);
 * the server trusts the Auth server's verdict, never the cookie alone.
 */
function startTokenCookieSync(sb: SupabaseClient): void {
  if (tokenCookieSyncStarted || typeof document === "undefined") return;
  tokenCookieSyncStarted = true;
  sb.auth.onAuthStateChange((_event, session) => {
    const token = session?.access_token ?? null;
    document.cookie = token
      ? `${SB_TOKEN_COOKIE}=${token}; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax${secureAttr()}`
      : `${SB_TOKEN_COOKIE}=; path=/; max-age=0; samesite=lax${secureAttr()}`;
  });
}

export function supabase(): SupabaseClient {
  if (!supabaseConfigured()) {
    throw new Error("Supabase is not configured (NEXT_PUBLIC_SUPABASE_URL / _ANON_KEY unset).");
  }
  if (!client) {
    client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );
    startTokenCookieSync(client);
  }
  return client;
}

interface ProfileRow {
  id: string;
  email: string;
  display_name: string;
  target_certs: string[];
  exam_date: string | null;
  /** Migration 0011. Optional in the type because a pre-0011 database
   *  answers select * without the column — reads must not break. */
  exam_editions?: unknown;
  /** Migration 0074. Optional in the type because a pre-0074 database
   *  answers select * without the column — reads must not break. */
  baselines?: unknown;
  created_at: string;
  updated_at: string;
}

interface EntitlementRow {
  id: string;
  user_id: string;
  product_slug: string;
  source: Entitlement["source"];
  order_id: string | null;
  starts_at: string;
  expires_at: string | null;
  edition_year?: number | null;
}

function toProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    targetCerts: (row.target_certs ?? []) as CertSlug[],
    examDate: row.exam_date ?? null,
    examEditions: sanitizeExamEditions(row.exam_editions),
    baselines: sanitizeBaselines(row.baselines),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toEntitlement(row: EntitlementRow): Entitlement {
  return {
    id: row.id,
    userId: row.user_id,
    productSlug: row.product_slug,
    source: row.source,
    orderId: row.order_id,
    startsAt: row.starts_at,
    expiresAt: row.expires_at,
    editionYear: row.edition_year === 2021 || row.edition_year === 2024 ? row.edition_year : null,
  };
}

export interface SupabaseSession {
  user: SessionUser;
  profile: Profile | null;
  entitlements: Entitlement[];
}

async function loadSession(): Promise<SupabaseSession | null> {
  const sb = supabase();
  const { data } = await sb.auth.getSession();
  const session = data.session;
  if (!session?.user) return null;
  const user: SessionUser = { id: session.user.id, email: session.user.email ?? "" };
  const [profileRes, entRes] = await Promise.all([
    sb.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    sb.from("entitlements").select("*").eq("user_id", user.id),
  ]);
  let profile = profileRes.data ? toProfile(profileRes.data as ProfileRow) : null;
  // B4 backfill: the 0003 trigger writes display_name / target_certs from
  // signup metadata, but accounts created before it (or under a metadata
  // shape it couldn't read) can land with an empty profile. With a live
  // session the RLS update is allowed, so repair from the auth metadata
  // here — checked, never silent — instead of trusting the signup write.
  if (profile) {
    const meta = session.user.user_metadata ?? {};
    const metaName = typeof meta.display_name === "string" ? meta.display_name.trim() : "";
    const metaCerts = Array.isArray(meta.target_certs)
      ? (meta.target_certs.filter((c): c is string => typeof c === "string") as CertSlug[])
      : [];
    const metaExamDate =
      typeof meta.exam_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(meta.exam_date)
        ? meta.exam_date
        : null;
    // Exam-Edition Tab (Oct 19, 2026): the visitor's local edition
    // pick rides signup metadata; the 0011 trigger coerces it onto
    // the profile, and this backfill covers any row it couldn't —
    // fill ONLY when the profile declares nothing yet, so a member's
    // later tab change is never clobbered by stale metadata.
    const metaEditions = sanitizeExamEditions(meta.exam_editions);
    const patch: {
      displayName?: string;
      targetCerts?: CertSlug[];
      examDate?: string | null;
      examEditions?: ExamEditions;
    } = {};
    if (!profile.displayName && metaName) patch.displayName = metaName;
    if (profile.targetCerts.length === 0 && metaCerts.length > 0) patch.targetCerts = metaCerts;
    if (!profile.examDate && metaExamDate) patch.examDate = metaExamDate;
    if (Object.keys(profile.examEditions).length === 0 && Object.keys(metaEditions).length > 0)
      patch.examEditions = metaEditions;
    if (
      patch.displayName !== undefined ||
      patch.targetCerts !== undefined ||
      patch.examDate !== undefined ||
      patch.examEditions !== undefined
    ) {
      try {
        profile = await supabaseBackend.updateProfile(user.id, patch);
      } catch (e) {
        console.error(
          `[auth] profile backfill failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`,
        );
      }
    }
  }
  return {
    user,
    profile,
    entitlements: ((entRes.data ?? []) as EntitlementRow[]).map(toEntitlement),
  };
}

/** Decode a JWT's exp claim (seconds) without verifying — used only to
 *  notice that the mirrored cookie token has expired; the server seam
 *  still verifies every token it acts on. */
function jwtExp(token: string): number | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const json = JSON.parse(atob(payload.replaceAll("-", "+").replaceAll("_", "/"))) as {
      exp?: unknown;
    };
    return typeof json.exp === "number" ? json.exp : null;
  } catch {
    return null;
  }
}

/**
 * pd_sb_token refresh-retry (Profiles audit §1.4): the mirrored cookie
 * carries a ~1-hour JWT inside a 30-day cookie, so a returning member's
 * FIRST page load can be server-rendered against an expired token and
 * show locked gates for content they own. getSession() forces the SDK to
 * refresh an expired session; if the cookie we started with was expired
 * and a fresh token now exists, report `wasStale` so the caller can reload
 * ONCE and let the server re-render against the fresh token — instead of
 * the member staring at a lock until they think to reload themselves.
 */
export async function refreshTokenCookie(): Promise<{ wasStale: boolean }> {
  if (typeof document === "undefined") return { wasStale: false };
  const match = document.cookie.match(new RegExp(`(?:^|; )${SB_TOKEN_COOKIE}=([^;]*)`));
  const before = match ? decodeURIComponent(match[1]!) : null;
  const beforeExp = before ? jwtExp(before) : null;
  const wasExpired = beforeExp !== null && beforeExp * 1000 <= Date.now();
  const { data } = await supabase().auth.getSession();
  const fresh = data.session?.access_token ?? null;
  if (fresh) {
    document.cookie = `${SB_TOKEN_COOKIE}=${fresh}; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax${secureAttr()}`;
  }
  return { wasStale: Boolean(wasExpired && fresh && fresh !== before) };
}

/** An auth failure already translated into user-ready copy. `code`
 *  carries the GoTrue error code (or "auth_error" when GoTrue sent
 *  none) so callers can branch on the case — TS-L3-02 branches on
 *  email_not_confirmed to offer a confirmation resend — while
 *  `message` is safe to show exactly as written. */
export class AuthApiError extends Error {
  code: string;
  constructor(message: string, code: string) {
    super(message);
    this.name = "AuthApiError";
    this.code = code;
  }
}

/** TS-L3-02 (Trust Sweep): sign-in error codes → truthful, helpful
 *  copy. Every message names what happened and the next action.
 *  invalid_credentials is the SAME string for a wrong password and for
 *  an unknown email, so the login form never reveals whether an email
 *  is registered. */
export function signInErrorCopy(code: string | null | undefined): string {
  switch (code) {
    case "invalid_credentials":
      return "Email or password didn't match. Check both and try again.";
    case "email_not_confirmed":
      return "Confirm your email first — check your inbox for the confirmation link we sent when you signed up. If it's not there, resend it below.";
    case "over_request_rate_limit":
      return "Too many sign-in attempts just now — wait a minute, then try again.";
    default:
      return "Sign-in failed. Try again.";
  }
}

/** Resend-confirmation failures → copy. The hourly-cap case is the one
 *  a real user hits (the built-in mailer allows very few sends an
 *  hour), so it names the wait instead of pretending another send
 *  right now will help. */
export function resendErrorCopy(code: string | null | undefined): string {
  switch (code) {
    case "over_email_send_rate_limit":
      return "A confirmation email was already sent recently, and the mailer is at its hourly limit — check your inbox and spam folder, and give it a few minutes before resending.";
    default:
      return "The confirmation email couldn't be resent. Try again in a few minutes — or write us at HereToHelp@thepreventiondesk.com and we'll sort it out.";
  }
}

export const supabaseBackend = {
  async getSession(): Promise<SupabaseSession | null> {
    return loadSession();
  },

  /** The current session's access token (for cookie-mirror diagnostics). */
  async getAccessToken(): Promise<string | null> {
    const { data } = await supabase().auth.getSession();
    return data.session?.access_token ?? null;
  },

  async signUp(
    email: string,
    password: string,
    displayName: string,
    targetCerts: CertSlug[] = [],
    interest: string | null = null,
    examDate: string | null = null,
    examEditions: ExamEditions = {},
  ): Promise<{
    session: SupabaseSession | null;
    needsConfirmation: boolean;
    alreadyRegistered?: boolean;
  }> {
    const sb = supabase();
    const cleanEditions = sanitizeExamEditions(examEditions);
    const { data, error } = await sb.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      // The 0003 trigger reads display_name + target_certs from metadata
      // when it creates the profile row — that write happens with or
      // without a session, unlike any client-side profiles.update.
      // Interest (Wave 1A, G11) rides as an extra metadata key when set —
      // the 0003 trigger reads only display_name/target_certs, so the key
      // is inert there and lands in the user's raw metadata as the
      // demand-capture record for in-development desks.
      options: {
        // F2-01 (Fresh-Eyes #2): the confirmation link must land on the
        // SAME origin the member signed up on — never the auth project's
        // configured Site URL (a different/preview origin strands the
        // first session there). /auth/confirm is the named landing: it
        // picks the session up from the link and doors onward.
        emailRedirectTo:
          typeof window !== "undefined" ? `${window.location.origin}/auth/confirm` : undefined,
        data: {
          display_name: displayName.trim(),
          target_certs: targetCerts,
          ...(interest ? { interest } : {}),
          // COMP2-1 finish: the exam date rides metadata like the
          // interest does — the 0003 trigger ignores the key, and the
          // loadSession backfill lands it on profiles.exam_date, so
          // the countdown plan renders from the member's first login.
          ...(examDate ? { exam_date: examDate } : {}),
          // Exam-Edition Tab (Oct 19, 2026): declared editions ride
          // metadata the same way — the 0011 trigger coerces them onto
          // profiles.exam_editions at row creation, and loadSession's
          // backfill covers any row the trigger couldn't.
          ...(Object.keys(cleanEditions).length ? { exam_editions: cleanEditions } : {}),
        },
      },
    });
    if (error) {
      // S-6/S-7 (Remediation, Oct 22, 2026): carry the GoTrue CODE (as
      // signIn/resend already do) so the auth layer can record the
      // failed-login / sign-up trail with a reason code — never the
      // password, never free text beyond the existing user copy.
      const code = (error as { code?: string }).code ?? "auth_error";
      throw new AuthApiError(error.message, code);
    }
    if (!data.user) throw new Error("Sign-up did not return a user.");
    if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      // TS-L3-01 (Trust Sweep): GoTrue answers a signup for an
      // already-registered email with an obfuscated success object —
      // a user whose identities array is EMPTY and who gets no
      // session. No confirmation email is sent for it, so falling
      // through to the needsConfirmation state would promise an email
      // that never comes. Name it instead: the caller shows the
      // already-have-an-account state.
      return { session: null, needsConfirmation: false, alreadyRegistered: true };
    }
    if (!data.session) {
      // B4: the project requires email confirmation. There is NO session
      // to write the profile with (RLS would deny it) and nobody is signed
      // in — the caller shows the "check your email" state instead of
      // routing to /profile, and the trigger-written profile (plus the
      // loadSession backfill) makes the name + certs land on first login.
      return { session: null, needsConfirmation: true };
    }
    // Session exists: loadSession applies the metadata backfill, so the
    // profile the user lands on already carries their name and certs.
    const session = await loadSession();
    if (!session) throw new Error("Signed up, but no session was returned.");
    return { session, needsConfirmation: false };
  },

  /** B3: ask Supabase to email a password-reset link. The link lands on
   *  /reset-password, where the recovery session lets the member set a
   *  new password (updatePassword below). */
  async requestPasswordReset(email: string): Promise<void> {
    const { error } = await supabase().auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) {
      // S-6/S-7: GoTrue code rides along for the auth-event trail.
      const code = (error as { code?: string }).code ?? "auth_error";
      throw new AuthApiError(error.message, code);
    }
  },

  /** TS-L3-02: ask GoTrue to send the signup confirmation email again
   *  (POST /auth/v1/resend, type "signup") — the recovery path for a
   *  member whose original link expired, landed in spam, or never
   *  arrived. Failures surface as AuthApiError with resend copy. */
  async resendConfirmation(email: string): Promise<void> {
    const { error } = await supabase().auth.resend({
      type: "signup",
      email: email.trim().toLowerCase(),
      // F2-01: a resent confirmation obeys the same same-origin rule
      // as the original signup.
      options: {
        emailRedirectTo:
          typeof window !== "undefined" ? `${window.location.origin}/auth/confirm` : undefined,
      },
    });
    if (error) {
      const code = (error as { code?: string }).code ?? "auth_error";
      throw new AuthApiError(resendErrorCopy(code), code);
    }
  },

  /** Set a new password for the user behind the current session — on the
   *  reset page that session is the recovery session from the email link. */
  async updatePassword(newPassword: string): Promise<void> {
    const { error } = await supabase().auth.updateUser({ password: newPassword });
    if (error) {
      // S-6/S-7: GoTrue code rides along for the auth-event trail
      // (password-reset completion success/failure).
      const code = (error as { code?: string }).code ?? "auth_error";
      throw new AuthApiError(error.message, code);
    }
  },

  async signIn(email: string, password: string): Promise<SupabaseSession> {
    const sb = supabase();
    const { error } = await sb.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) {
      // TS-L3-02: keep GoTrue's error code and translate it to user
      // copy HERE, where the code still exists — the old throw kept
      // only the message, and the caller flattened even that into one
      // generic string, so an unconfirmed-email user looped forever
      // with no hint of the actual cause.
      const code = (error as { code?: string }).code ?? "auth_error";
      throw new AuthApiError(signInErrorCopy(code), code);
    }
    const session = await loadSession();
    if (!session) throw new Error("Signed in, but no session was returned.");
    return session;
  },

  async signOut(): Promise<void> {
    await supabase().auth.signOut();
  },

  async updateProfile(
    userId: string,
    patch: {
      displayName?: string;
      targetCerts?: CertSlug[];
      examDate?: string | null;
      examEditions?: ExamEditions;
    },
  ): Promise<Profile> {
    const sb = supabase();
    const update: Record<string, unknown> = {};
    if (patch.displayName !== undefined) update.display_name = patch.displayName.trim();
    if (patch.targetCerts !== undefined) update.target_certs = patch.targetCerts;
    if (patch.examDate !== undefined) update.exam_date = patch.examDate;
    if (patch.examEditions !== undefined)
      update.exam_editions = sanitizeExamEditions(patch.examEditions);
    const { data, error } = await sb
      .from("profiles")
      .update(update)
      .eq("id", userId)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return toProfile(data as ProfileRow);
  },
};
