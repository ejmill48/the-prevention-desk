/**
 * The journey state machine (Mobile One-Journey Build, Oct 27, 2026).
 *
 * One provider owns the session and the progress spine for all five
 * tabs. Its states are the honest set a member can actually be in:
 *
 *   "booting"         — reading the device's token store.
 *   "signed-out"      — no token held. No access is claimed.
 *   "signing-in"      — a sign-in is in flight.
 *   "signed-in"       — the server confirmed the spine just now.
 *   "session-expired" — the server answered 401: the token is dead
 *                       (expired, revoked, account gone). The spine
 *                       is cleared in the same transition — stale
 *                       access is never shown as live.
 *   "offline"         — the Desk could not be reached. Any spine
 *                       on screen is labeled last-confirmed, never
 *                       live, and no action is offered off it.
 *   "server-error"    — the Desk WAS reached, but answered with
 *                       an error (not a 401, not unreachable).
 *                       The face says so, shows the server's text
 *                       when it gave one, and offers Try again —
 *                       never the offline card. An answered error
 *                       is not offline.
 *
 * Sign-in has the estate's two backends (lib/signin.ts, selected
 * the way the web selects its own): Supabase Auth, or the dev
 * seam. Both end at the same place: an opaque bridge token in
 * SecureStore, and every member read after that is the bearer
 * transport.
 *
 * Sign-out is the bridge contract's: revoke on the server
 * (best effort), destroy the local token ALWAYS. Account deletion
 * ends the same way locally — the account's tokens are revoked by
 * the deletion itself server-side; the device wipes its copy.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { API_BASE_URL } from "./config";
import { signInToDesk, signUpToDesk } from "./signin";
import {
  ApiError,
  deleteAccount as apiDeleteAccount,
  fetchAttempts,
  fetchDiagnosticSessions,
  fetchFavorites,
  fetchRecord,
  fetchUnlock,
  hasLocalToken,
  type AttemptRow,
  type DiagnosticSession,
  type MemberRecord,
  type UnlockInfo,
} from "./api";
import {
  destroyMobileToken,
  readMobileToken,
  signOutMobileSession,
} from "./mobile-session";

export type JourneyStatus =
  | "booting"
  | "signed-out"
  | "signing-in"
  | "signed-in"
  | "session-expired"
  | "offline"
  | "server-error";

export interface Spine {
  unlock: UnlockInfo;
  record: MemberRecord;
  favorites: string[];
  /** The diagnostic read's own outcome: sessions when enrolled,
   *  the server's refusal text when not — both are facts about
   *  the account, kept distinct from transport failures. */
  diagnostic: { enrolled: true; sessions: DiagnosticSession[] } | { enrolled: false; note: string };
  attempts: AttemptRow[];
  loadedAt: string;
}

interface JourneyValue {
  status: JourneyStatus;
  spine: Spine | null;
  /** The server's error text when status is "server-error", so
   *  the face can show what the Desk actually answered. Null
   *  otherwise — never a stale error carried across states. */
  serverError: string | null;
  /** Set after a deletion completes, so the signed-out face can
   *  say what happened once. */
  notice: string | null;
  signIn(email: string, pass: string): Promise<{ error?: string }>;
  signUp(email: string, pass: string): Promise<{ error?: string; confirmSent?: boolean }>;
  signOut(): Promise<void>;
  refreshSpine(): Promise<void>;
  deleteAccount(confirmEmail: string): Promise<{ error?: string }>;
  clearNotice(): void;
}

const JourneyContext = createContext<JourneyValue | null>(null);

export function useJourney(): JourneyValue {
  const v = useContext(JourneyContext);
  if (!v) throw new Error("useJourney outside JourneyProvider");
  return v;
}

export function JourneyProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<JourneyStatus>("booting");
  const [spine, setSpine] = useState<Spine | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const statusRef = useRef(status);
  statusRef.current = status;

  const loadSpine = useCallback(async (): Promise<void> => {
    try {
      const unlock = await fetchUnlock();
      const [record, favorites, attempts] = await Promise.all([
        fetchRecord(),
        fetchFavorites(),
        fetchAttempts(),
      ]);
      let diagnostic: Spine["diagnostic"];
      try {
        const sessions = await fetchDiagnosticSessions();
        diagnostic = { enrolled: true, sessions };
      } catch (e) {
        if (e instanceof ApiError && e.kind === "server" && e.status === 403) {
          diagnostic = { enrolled: false, note: e.serverError ?? "Not enrolled in the diagnostic." };
        } else {
          throw e;
        }
      }
      setSpine({ unlock, record, favorites, attempts, diagnostic, loadedAt: new Date().toISOString() });
      setServerError(null);
      setStatus("signed-in");
    } catch (e) {
      if (e instanceof ApiError && e.kind === "session-expired") {
        // The token is dead server-side; the device forgets it too,
        // and the spine clears in the same transition.
        await destroyMobileToken();
        setSpine(null);
        setStatus("session-expired");
        return;
      }
      if (e instanceof ApiError && e.kind === "offline") {
        setStatus("offline");
        return;
      }
      if (e instanceof ApiError && e.kind === "server") {
        // The Desk answered — a 403 outside the diagnostic limb,
        // a 500/503, any non-401 the transport classified as
        // server. That is not offline, and it never renders as
        // offline: the face names the answered error and offers
        // Try again.
        setServerError(e.serverError ?? "The Desk answered, but the request failed.");
        setStatus("server-error");
        return;
      }
      throw e;
    }
  }, []);

  useEffect(() => {
    let live = true;
    (async () => {
      const held = await hasLocalToken();
      if (!live) return;
      if (!held) {
        setStatus("signed-out");
        return;
      }
      await loadSpine();
    })().catch(() => {
      if (live) setStatus("offline");
    });
    return () => {
      live = false;
    };
  }, [loadSpine]);

  const signIn = useCallback(
    async (email: string, pass: string): Promise<{ error?: string }> => {
      setStatus("signing-in");
      setServerError(null);
      setNotice(null);
      const res = await signInToDesk(email, pass);
      if (!res.ok) {
        setStatus(res.unreachable ? "offline" : "signed-out");
        return { error: res.error };
      }
      await loadSpine();
      if (statusRef.current === "signed-in") return {};
      if (statusRef.current === "server-error") {
        return { error: "Sign-in did not complete — the Desk answered with an error." };
      }
      return { error: "Sign-in did not complete." };
    },
    [loadSpine],
  );

  const signUp = useCallback(
    async (email: string, pass: string): Promise<{ error?: string; confirmSent?: boolean }> => {
      setStatus("signing-in");
      setServerError(null);
      setNotice(null);
      const res = await signUpToDesk(email, pass);
      if (!res.ok) {
        setStatus(res.unreachable ? "offline" : "signed-out");
        return { error: res.error };
      }
      if (res.confirmSent) {
        // The account exists; production confirms by email before
        // the first sign-in. Back to the signed-out face, carrying
        // the fact so the form can say what happens next.
        setStatus("signed-out");
        return { confirmSent: true };
      }
      await loadSpine();
      if (statusRef.current === "signed-in") return {};
      if (statusRef.current === "server-error") {
        return { error: "Account creation did not complete — the Desk answered with an error." };
      }
      return { error: "Account creation did not complete." };
    },
    [loadSpine],
  );

  const signOut = useCallback(async (): Promise<void> => {
    await signOutMobileSession(API_BASE_URL);
    setSpine(null);
    setServerError(null);
    setStatus("signed-out");
  }, []);

  const refreshSpine = useCallback(async (): Promise<void> => {
    if ((await readMobileToken()) === null) {
      setSpine(null);
      setStatus("signed-out");
      return;
    }
    await loadSpine();
  }, [loadSpine]);

  const deleteAccount = useCallback(
    async (confirmEmail: string): Promise<{ error?: string }> => {
      try {
        await apiDeleteAccount(confirmEmail);
      } catch (e) {
        if (e instanceof ApiError) {
          return { error: e.serverError ?? "Deletion didn't complete — your account is still active." };
        }
        return { error: "Deletion didn't complete — your account is still active." };
      }
      // The account is gone; its tokens were revoked by the
      // deletion server-side. The device wipes its copy and the
      // spine in the same act.
      await destroyMobileToken();
      setSpine(null);
      setServerError(null);
      setStatus("signed-out");
      setNotice("Your account has been deleted.");
      return {};
    },
    [],
  );

  const value = useMemo<JourneyValue>(
    () => ({
      status,
      spine,
      serverError,
      notice,
      signIn,
      signUp,
      signOut,
      refreshSpine,
      deleteAccount,
      clearNotice: () => setNotice(null),
    }),
    [status, spine, serverError, notice, signIn, signUp, signOut, refreshSpine, deleteAccount],
  );

  return <JourneyContext.Provider value={value}>{children}</JourneyContext.Provider>;
}
