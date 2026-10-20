"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CertSlug, Entitlement, ExamEditions, Profile, SessionUser } from "./types";
import { EDITIONS_BY_CERT, editionStorageKey, sanitizeExamEditions } from "./memberdata";
import { DevLocalStore, newId } from "./store";
import { SB_TOKEN_COOKIE } from "./cookies";

/**
 * The Supabase backend (and its SDK, ~260 KB of client JS) is loaded LAZILY:
 * AuthProvider wraps every page, so a static import put the whole SDK in the
 * shared bundle for every anonymous visitor — and for everyone in dev mode,
 * where it is never used. The mode check reads the same NEXT_PUBLIC_ env
 * vars (inlined at build time) that lib/auth.supabase.ts checks; the backend
 * module itself is untouched and still self-guards.
 */
function supabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

type SupabaseBackend = typeof import("./auth.supabase").supabaseBackend;

async function loadSupabaseBackend(): Promise<SupabaseBackend> {
  return (await import("./auth.supabase")).supabaseBackend;
}

/**
 * The auth interface every page uses. Two backends, one shape:
 *  - dev:      DevLocalStore over localStorage (selected when Supabase env
 *              vars are absent). Fully functional locally; signups also mirror
 *              to /api/dev/register so the payment webhook can find the user,
 *              and session/entitlement cookies are written so SERVER-side
 *              gates can enforce access.
 *  - supabase: Supabase Auth + Postgres (selected when the env vars exist).
 */

export type AuthMode = "dev" | "supabase";

export interface AuthState {
  user: SessionUser | null;
  profile: Profile | null;
  entitlements: Entitlement[];
}

export interface SignUpResult {
  error?: string;
  /** Supabase mode with email confirmation on: the account exists but
   *  nobody is signed in until the emailed link is clicked (audit B4).
   *  The signup page shows its check-your-email state on this flag. */
  needsConfirmation?: boolean;
  /** TS-L3-01: the email already has an account. GoTrue's obfuscated
   *  duplicate-signup response, detected in the backend — the signup
   *  page shows its already-have-an-account state (log in / reset)
   *  instead of promising a confirmation email that is never sent. */
  alreadyRegistered?: boolean;
}

export interface AuthContextValue extends AuthState {
  mode: AuthMode;
  ready: boolean;
  signUp(
    email: string,
    password: string,
    displayName: string,
    targetCerts?: CertSlug[],
    interest?: string | null,
    examDate?: string | null,
  ): Promise<SignUpResult>;
  /** unconfirmedEmail is set when sign-in failed ONLY because the
   *  account's email was never confirmed (TS-L3-02) — the login page
   *  offers resendConfirmation for that address. */
  signIn(
    email: string,
    password: string,
  ): Promise<{ error?: string; unconfirmedEmail?: string }>;
  /** TS-L3-02: resend the signup confirmation email (Supabase mode).
   *  Dev-mode accounts are confirmed automatically, so there it
   *  returns an explanatory error instead of pretending to send. */
  resendConfirmation(email: string): Promise<{ error?: string }>;
  signOut(): Promise<void>;
  updateProfile(patch: {
    displayName?: string;
    targetCerts?: CertSlug[];
    examDate?: string | null;
    examEditions?: ExamEditions;
  }): Promise<{ error?: string }>;
  /** B3: start the password-reset flow. Supabase emails a real link; in
   *  dev mode the result carries devLink — the on-screen stand-in for the
   *  email, labeled as such by the page that shows it. */
  requestPasswordReset(email: string): Promise<{ error?: string; devLink?: string }>;
  /** Finish the reset with a new password. Supabase mode: acts on the
   *  recovery session the email link established. Dev mode goes through
   *  resetPasswordDev instead. */
  updatePassword(newPassword: string): Promise<{ error?: string }>;
  /** DEV ONLY: finish a reset started by requestPasswordReset, checked
   *  against the one-time token it issued. */
  resetPasswordDev(email: string, token: string, newPassword: string): Promise<{ error?: string }>;
  /** Delete the signed-in account end-to-end. The server route removes
   *  the account and its data (and expires the session cookies on its
   *  response); in dev mode this browser's store copy is purged too.
   *  Either way the local session ends signed-out. */
  deleteAccount(confirmEmail: string): Promise<{ error?: string }>;
  /** DEV ONLY: grant a product without payment, to demo the paid tier. */
  simulatePurchase(productSlug: string): Promise<void>;
  clearEntitlements(): Promise<void>;
  refresh(): Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

let devStoreSingleton: DevLocalStore | null = null;
function devStore(): DevLocalStore {
  if (!devStoreSingleton) devStoreSingleton = new DevLocalStore();
  return devStoreSingleton;
}

const SESSION_KEY = "pd_session_user";

function encode(value: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

/** `; secure` on HTTPS only (Security audit F5): production gets the Secure
 *  flag on the mirrored session cookies, while local HTTP dev keeps working
 *  (a Secure cookie set over plain HTTP would be dropped by the browser). */
function secureAttr(): string {
  return typeof location !== "undefined" && location.protocol === "https:"
    ? "; secure"
    : "";
}

function setCookie(name: string, value: string | null): void {
  if (value === null) {
    document.cookie = `${name}=; path=/; max-age=0; samesite=lax${secureAttr()}`;
  } else {
    document.cookie = `${name}=${value}; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax${secureAttr()}`;
  }
}

/** Mirror identity + entitlements into cookies the server can read. This is
 *  what lets the paid-practice server gate refuse free accounts for real. */
function syncCookies(state: AuthState): void {
  setCookie("pd_session", state.user ? encode(state.user) : null);
  setCookie("pd_ent", state.entitlements.length ? encode(state.entitlements) : null);
}

async function mirrorRegister(email: string, displayName: string): Promise<void> {
  try {
    await fetch("/api/dev/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, displayName }),
    });
  } catch {
    // best-effort — the browser store is the dev source of truth
  }
}

/**
 * Exam-Edition Tab (Oct 19, 2026): the visitor's edition picks live in
 * localStorage (one key per fenced cert, shared by the static site,
 * the app, and the webapp). At signup they ride along — as Supabase
 * auth metadata in production (the 0011 trigger + loadSession
 * backfill land them on the profile), into the dev profile directly,
 * and mirrored to the server dev store through the member API.
 */
export function localExamEditions(): ExamEditions {
  const raw: Record<string, unknown> = {};
  try {
    for (const cert of Object.keys(EDITIONS_BY_CERT) as CertSlug[]) {
      raw[cert] = localStorage.getItem(editionStorageKey(cert));
    }
  } catch {
    return {};
  }
  return sanitizeExamEditions(raw);
}

async function mirrorEditions(editions: ExamEditions): Promise<void> {
  for (const [cert, edition] of Object.entries(editions)) {
    try {
      await fetch("/api/member/editions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cert, edition }),
      });
    } catch {
      // best-effort — the tab re-syncs from local on its next mount
    }
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const mode: AuthMode = supabaseConfigured() ? "supabase" : "dev";

  const [state, setState] = useState<AuthState>({ user: null, profile: null, entitlements: [] });
  const [ready, setReady] = useState(false);

  const apply = useCallback((next: AuthState) => {
    setState(next);
    if (mode === "dev") syncCookies(next);
  }, [mode]);

  const refresh = useCallback(async () => {
    if (mode === "supabase") {
      const session = await (await loadSupabaseBackend()).getSession();
      apply(
        session
          ? { user: session.user, profile: session.profile, entitlements: session.entitlements }
          : { user: null, profile: null, entitlements: [] },
      );
      return;
    }
    const store = devStore();
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      const user = raw ? (JSON.parse(raw) as SessionUser) : null;
      if (!user) {
        apply({ user: null, profile: null, entitlements: [] });
        return;
      }
      const [profile, localEntitlements] = await Promise.all([
        store.getProfile(user.id),
        store.listEntitlements(user.id),
      ]);
      // Dev entitlement sync (Oct 19, 2026): server-side grants (the
      // webhook's, the owner comp's) land in the server file store
      // against the mirror account and never flowed back — a granted
      // account's browser session stayed locked in dev. Pull the
      // mirror's rows and merge them in (idempotent; lib/devsync.ts).
      // Best-effort like mirrorRegister: a failed pull keeps the local
      // state rather than locking the session out of what it holds.
      let entitlements = localEntitlements;
      try {
        const res = await fetch("/api/dev/entitlements");
        if (res.ok) {
          const data = (await res.json()) as { entitlements?: Entitlement[] };
          if (Array.isArray(data.entitlements) && data.entitlements.length) {
            entitlements = await store.importEntitlements(user.id, data.entitlements);
          }
        }
      } catch {
        // sync is best-effort — local state stands
      }
      apply({ user, profile, entitlements });
    } catch {
      apply({ user: null, profile: null, entitlements: [] });
    }
  }, [apply, mode]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      await refresh();
      if (cancelled) return;
      setReady(true);
      // pd_sb_token refresh-retry (audit §1.4): if the mirrored Supabase
      // token this page loaded with had expired, the SDK has now refreshed
      // it — reload ONCE so server-gated pages re-render against the fresh
      // token instead of showing a returning payer a lock. The session
      // flag makes a loop impossible; it clears on the next fresh load.
      if (mode === "supabase") {
        try {
          const { refreshTokenCookie } = await import("./auth.supabase");
          const { wasStale } = await refreshTokenCookie();
          if (wasStale && !sessionStorage.getItem("pd_token_reloaded")) {
            sessionStorage.setItem("pd_token_reloaded", "1");
            window.location.reload();
          } else if (!wasStale) {
            sessionStorage.removeItem("pd_token_reloaded");
          }
        } catch {
          // token hygiene is best-effort — a failure here changes nothing
          // about the session the user already has
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refresh, mode]);

  const signUp = useCallback(
    async (
      email: string,
      password: string,
      displayName: string,
      targetCerts: CertSlug[] = [],
      interest: string | null = null,
      examDate: string | null = null,
    ): Promise<SignUpResult> => {
      try {
        const editions = localExamEditions();
        if (mode === "supabase") {
          const s = await (await loadSupabaseBackend()).signUp(
            email,
            password,
            displayName,
            targetCerts,
            interest,
            examDate,
            editions,
          );
          if (s.alreadyRegistered) {
            // TS-L3-01: this email already has an account. Nobody is
            // signed in and no email was sent — the signup page shows
            // the already-have-an-account state with login/reset
            // actions instead of the confirmation promise.
            apply({ user: null, profile: null, entitlements: [] });
            return { alreadyRegistered: true };
          }
          if (s.needsConfirmation || !s.session) {
            // Signed OUT until the email is confirmed — do not apply a
            // phantom session (the old bug: /profile until first reload,
            // then gone). The signup page shows the confirm state.
            apply({ user: null, profile: null, entitlements: [] });
            return { needsConfirmation: true };
          }
          apply({
            user: s.session.user,
            profile: s.session.profile,
            entitlements: s.session.entitlements,
          });
          return {};
        }
        const store = devStore();
        const user = await store.createUser(email, password, displayName, targetCerts, interest, examDate, editions);
        const sessionUser: SessionUser = { id: user.id, email: user.email };
        localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
        await mirrorRegister(user.email, displayName);
        const profile = await store.getProfile(user.id);
        apply({ user: sessionUser, profile, entitlements: [] });
        // The session cookie is set by apply() — mirror the carried
        // editions into the server dev store too (best-effort).
        if (Object.keys(editions).length) void mirrorEditions(editions);
        return {};
      } catch (e) {
        return { error: e instanceof Error ? e.message : "Sign-up failed. Try again." };
      }
    },
    [apply, mode],
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      try {
        if (mode === "supabase") {
          const s = await (await loadSupabaseBackend()).signIn(email, password);
          apply({ user: s.user, profile: s.profile, entitlements: s.entitlements });
          return {};
        }
        const store = devStore();
        const user = await store.verifyUser(email, password);
        if (!user) return { error: "Email or password didn't match. Check both and try again." };
        const sessionUser: SessionUser = { id: user.id, email: user.email };
        localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
        await mirrorRegister(user.email, "");
        const [profile, entitlements] = await Promise.all([
          store.getProfile(user.id),
          store.listEntitlements(user.id),
        ]);
        apply({ user: sessionUser, profile, entitlements });
        return {};
      } catch (e) {
        // TS-L3-02: Supabase auth failures arrive as AuthApiError —
        // their message is already the user copy for the specific
        // GoTrue code (invalid credentials, email not confirmed, rate
        // limit), so pass it through instead of flattening every
        // failure into one generic string. email_not_confirmed also
        // returns the address so the login page can offer a resend.
        // Anything without a code (network, session assembly) keeps
        // the generic line.
        const code = (e as { code?: unknown } | null)?.code;
        if (typeof code === "string" && e instanceof Error) {
          if (code === "email_not_confirmed") {
            return { error: e.message, unconfirmedEmail: email.trim().toLowerCase() };
          }
          return { error: e.message };
        }
        return { error: "Sign-in failed. Try again." };
      }
    },
    [apply, mode],
  );

  const resendConfirmation = useCallback(
    async (email: string): Promise<{ error?: string }> => {
      if (mode !== "supabase") {
        // Dev-mode accounts are usable the moment they're created —
        // there is no confirmation email in this mode to resend.
        return {
          error:
            "Dev mode: accounts here are confirmed automatically — there's no confirmation email to resend.",
        };
      }
      try {
        await (await loadSupabaseBackend()).resendConfirmation(email);
        return {};
      } catch (e) {
        // AuthApiError messages are already user copy (incl. the
        // hourly mailer-cap case); anything else gets an honest line.
        return {
          error:
            e instanceof Error
              ? e.message
              : "The confirmation email couldn't be resent. Try again in a few minutes.",
        };
      }
    },
    [mode],
  );

  const signOut = useCallback(async () => {
    if (mode === "supabase") {
      await (await loadSupabaseBackend()).signOut();
      // The backend's auth listener clears this too; clear here as well so
      // the server seam stops seeing the session even if the listener lags.
      setCookie(SB_TOKEN_COOKIE, null);
    } else {
      localStorage.removeItem(SESSION_KEY);
      setCookie("pd_session", null);
      setCookie("pd_ent", null);
    }
    apply({ user: null, profile: null, entitlements: [] });
  }, [apply, mode]);

  const updateProfile = useCallback(
    async (patch: {
      displayName?: string;
      targetCerts?: CertSlug[];
      examDate?: string | null;
      examEditions?: ExamEditions;
    }) => {
      if (!state.user) return { error: "You're not signed in." };
      try {
        const profile =
          mode === "supabase"
            ? await (await loadSupabaseBackend()).updateProfile(state.user.id, patch)
            : await devStore().updateProfile(state.user.id, patch);
        apply({ ...state, profile });
        return {};
      } catch (e) {
        return { error: e instanceof Error ? e.message : "Couldn't save. Try again." };
      }
    },
    [apply, mode, state],
  );

  const requestPasswordReset = useCallback(
    async (email: string): Promise<{ error?: string; devLink?: string }> => {
      const normalized = email.trim().toLowerCase();
      try {
        if (mode === "supabase") {
          await (await loadSupabaseBackend()).requestPasswordReset(normalized);
          return {};
        }
        // Dev stand-in for the reset email: a one-time token in local
        // storage, surfaced as an on-screen link by the forgot page and
        // labeled dev-only there. Unknown emails get the same quiet
        // success with no link — the flow never confirms an account
        // exists.
        const store = devStore();
        const user = await store.findUserByEmail(normalized);
        if (!user) return {};
        const token = newId("rst");
        localStorage.setItem(
          "pd_dev_reset",
          JSON.stringify({ email: normalized, token, exp: Date.now() + 30 * 60_000 }),
        );
        return {
          devLink: `/reset-password?email=${encodeURIComponent(normalized)}&token=${encodeURIComponent(token)}`,
        };
      } catch (e) {
        return { error: e instanceof Error ? e.message : "Couldn't send the reset email. Try again." };
      }
    },
    [mode],
  );

  const updatePassword = useCallback(
    async (newPassword: string): Promise<{ error?: string }> => {
      try {
        if (mode !== "supabase") {
          return { error: "Dev mode resets go through the emailed-link stand-in on this page." };
        }
        await (await loadSupabaseBackend()).updatePassword(newPassword);
        await refresh();
        return {};
      } catch (e) {
        return { error: e instanceof Error ? e.message : "Couldn't set the new password. Try again." };
      }
    },
    [mode, refresh],
  );

  const resetPasswordDev = useCallback(
    async (email: string, token: string, newPassword: string): Promise<{ error?: string }> => {
      if (mode !== "dev") return { error: "That reset link isn't valid in this mode." };
      try {
        const raw = localStorage.getItem("pd_dev_reset");
        const saved = raw
          ? (JSON.parse(raw) as { email?: string; token?: string; exp?: number })
          : null;
        if (
          !saved ||
          saved.email !== email.trim().toLowerCase() ||
          saved.token !== token ||
          typeof saved.exp !== "number" ||
          saved.exp < Date.now()
        ) {
          return { error: "That reset link has expired or doesn't match. Request a fresh one." };
        }
        const ok = await devStore().setPassword(email, newPassword);
        if (!ok) return { error: "No account with that email exists in this browser." };
        localStorage.removeItem("pd_dev_reset");
        return {};
      } catch {
        return { error: "Couldn't set the new password. Try again." };
      }
    },
    [mode],
  );

  const deleteAccount = useCallback(
    async (confirmEmail: string): Promise<{ error?: string }> => {
      if (!state.user) return { error: "You're not signed in." };
      try {
        const res = await fetch("/api/account/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirmEmail }),
        });
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) {
          return { error: data.error ?? "Deletion didn't complete. Your account is still active." };
        }
      } catch {
        return { error: "Deletion didn't complete. Your account is still active." };
      }
      // The server side is gone. In dev mode, purge this browser's store
      // copy as well — it is the dev source of truth, so leaving it would
      // leave the account resurrectable on this device. Then end the
      // local session exactly the way signOut does.
      if (mode === "dev") {
        try {
          await devStore().deleteUserData(state.user.id);
        } catch {
          // best-effort — the session teardown below still applies
        }
      }
      await signOut();
      return {};
    },
    [mode, signOut, state.user],
  );

  const simulatePurchase = useCallback(
    async (productSlug: string) => {
      if (mode !== "dev" || !state.user) return;
      // Lazy: the catalog data shouldn't ride in the shared layout bundle
      // just for this dev-only helper.
      const { productBySlug } = await import("./products");
      const product = productBySlug(productSlug);
      if (!product) return;
      const store = devStore();
      await store.grantEntitlement(state.user.id, productSlug, "promo", "dev-simulated", product.termDays ?? null);
      await store.recordOrder({
        id: `dev_${Date.now()}`,
        userId: state.user.id,
        productSlug,
        amountCents: product.price * 100,
        status: "paid (simulated)",
        createdAt: new Date().toISOString(),
      });
      await refresh();
    },
    [mode, refresh, state.user],
  );

  const clearEntitlements = useCallback(async () => {
    if (mode !== "dev" || !state.user) return;
    try {
      const all = JSON.parse(localStorage.getItem("pd_entitlements") ?? "{}") as Record<string, unknown>;
      delete all[state.user.id];
      localStorage.setItem("pd_entitlements", JSON.stringify(all));
    } catch {
      // ignore
    }
    await refresh();
  }, [mode, refresh, state.user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      mode,
      ready,
      signUp,
      signIn,
      resendConfirmation,
      signOut,
      updateProfile,
      requestPasswordReset,
      updatePassword,
      resetPasswordDev,
      deleteAccount,
      simulatePurchase,
      clearEntitlements,
      refresh,
    }),
    [
      state,
      mode,
      ready,
      signUp,
      signIn,
      resendConfirmation,
      signOut,
      updateProfile,
      requestPasswordReset,
      updatePassword,
      resetPasswordDev,
      deleteAccount,
      simulatePurchase,
      clearEntitlements,
      refresh,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
