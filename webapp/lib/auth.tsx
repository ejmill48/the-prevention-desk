"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { CertSlug, Entitlement, ExamEditions, Profile, SessionUser } from "./types";
import { EDITIONS_BY_CERT, editionStorageKey, sanitizeExamEditions } from "./memberdata";
import { DevLocalStore, newId } from "./store";
import { DEV_AUTH_COOKIE, SB_TOKEN_COOKIE } from "./cookies";
import { resolveAuthMode } from "./devroutes";
import { clearDeviceProgressStores } from "./device-stores";
import { attemptSessionLoad } from "./session-load";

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
 * The auth interface every page uses. Two backends, one shape, and a
 * fail-closed third posture (Inc237, auth/session posture census):
 *  - dev:      DevLocalStore over localStorage (selected when Supabase env
 *              vars are absent AND the server's explicit PD_DEV_ROUTES=1
 *              flag is stamped into the pd_dev_auth marker cookie by
 *              proxy.ts). Fully functional locally; signups also mirror
 *              to /api/dev/register so the payment webhook can find the user,
 *              and session/entitlement cookies are written so SERVER-side
 *              gates can enforce access.
 *  - supabase: Supabase Auth + Postgres (selected when the env vars exist).
 *  - closed:   Supabase unconfigured and no dev flag — signed out, no
 *              backend, dev cookies cleared and never trusted, account
 *              actions refused with honest copy. A deployment that loses
 *              its Supabase env fails closed instead of falling back to
 *              trusting client-written identity/entitlement cookies.
 *              lib/devroutes.ts resolveAuthMode decides the posture;
 *              the server seam (getServerAccess) enforces the same rule
 *              against the real flag, so the marker alone grants nothing.
 */

export type AuthMode = "dev" | "supabase" | "closed";

/** The closed posture's one honest line for account actions. It names
 *  no env var and promises no timeline — the account system is simply
 *  not available in this deployment shape. */
const CLOSED_COPY =
  "Accounts aren't available right now. Nothing about your account changed — write us at HereToHelp@thepreventiondesk.com and we'll help.";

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

/** Reviewer-comp hint (Comp Review Program, Oct 26, 2026): present
 *  when the signed-in account is one of the Desk-issued Test profiles.
 *  Carried from the /api/dev/entitlements sync (the dev face's
 *  first-sign-on seam, where the grant arms); null for everyone else.
 *  Surfaces use it only for honest labeling and the persona tools. */
export interface CompHint {
  seat: string;
  state: string;
  expiresAt: string | null;
}

export interface AuthContextValue extends AuthState {
  mode: AuthMode;
  ready: boolean;
  comp: CompHint | null;
  /** The owner-comp marker (Owner Defect #7 follow-on, Oct 30,
   *  2026): true when the signed-in account is the one the Desk's
   *  owner-comp operation of record granted in full. Resolved
   *  SERVER-side from the ops grant records (which are service-
   *  role only and never reach the client) through
   *  /api/access/owner-comp, and consumed by exactly one thing:
   *  the member label's class derivation (lib/entitlements.ts
   *  memberAccessClass's opts.ownerComp), so the owner's face
   *  reads OWNER while every other granted account reads GRANTED
   *  MEMBER. It confers no access — access reads entitlements
   *  only, here and everywhere. False until resolved, and false
   *  for every account without the record. */
  ownerComp: boolean;
  /** Teen account model (Nov 1, 2026; spec §§1,5,7): the signed-in
   *  account's DERIVED kind, resolved server-side through
   *  GET /api/teen-account on the owner-comp pattern (the route
   *  derives the account from the verified session; the client
   *  never computes kind). "standard" until resolved and for
   *  every standard/pre-model account. Consumers: the buy
   *  surface (a teen session renders NO checkout control —
   *  lib/checkout's fence is server-side; this is its display
   *  twin) and the session faces that must speak honestly to a
   *  suspended account. It confers and denies nothing by
   *  itself — the server seam (getServerAccess) is the fence;
   *  this value only keeps the client from offering what the
   *  server would refuse. */
  accountKind: "standard" | "teen" | "suspended";
  /** F-W1 (Error Hunt, Oct 22, 2026): true when the last session load
   *  FAILED and the provider degraded to the signed-out posture. The
   *  provider renders the session-load notice (with retry) while this
   *  is set; a successful refresh() clears it. Distinct from "signed
   *  out": a member who simply has no session has sessionError false. */
  sessionError: boolean;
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
  /** DEV ONLY: grant a product without payment, to demo the paid tier.
   *  For a BYOB tier the caller passes the picker's live selection
   *  (byobPicks); the simulation runs lib/byob.ts's verdict on it —
   *  a valid pick grants the components, an unsuppliable or invalid
   *  one records held_byob_pick and grants nothing (verify F-2
   *  cure: the simulator never writes a bare byob-N row). */
  simulatePurchase(productSlug: string, byobPicks?: readonly string[] | null): Promise<void>;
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

/**
 * Prevention Limb 4 (Tester Access Standard / Prevention Program
 * limb 4, ruled Oct 27, 2026) — focus/visibility re-read tuning, for
 * the AuthProvider scheduler further down:
 *  - FOCUS_REREAD_FLOOR_MS: the minimum gap between state reads for
 *    NON-genuine focus events (rapid alt-tab flapping, focus noise).
 *    5 s caps a flapping tab at ~12 reads a minute; a read is a local
 *    getSession plus two indexed selects (Supabase mode) or one sync
 *    fetch (dev mode), so even the capped rate is cheap — the floor
 *    exists so flapping can never stampede the endpoint, not because
 *    a single read is dear.
 *  - FOCUS_REREAD_GENUINE_HIDDEN_MS: a tab hidden at least this long
 *    counts as a genuine switch-away-and-back (checking the inbox a
 *    grant email landed in, another app, another window) and re-reads
 *    IMMEDIATELY on return, floor or no floor. 1.5 s sits far above
 *    the millisecond hidden-blips of focus flapping and far below
 *    any real grant-checking detour, so the member's returning tab
 *    is never the thing left waiting on the throttle.
 */
const FOCUS_REREAD_FLOOR_MS = 5_000;
const FOCUS_REREAD_GENUINE_HIDDEN_MS = 1_500;

/** Value-equality for auth states: both sides are built by the same
 *  mappers (toProfile / toEntitlement, the dev store's JSON rows), so
 *  a serialized comparison is a sound "nothing changed" verdict —
 *  and it is the verdict that keeps an unchanged focus re-read from
 *  re-rendering every face in the app. */
function authStatesEqual(a: AuthState, b: AuthState): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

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
 * S-6/S-7 auth-event trail (Remediation, Oct 22, 2026): report a
 * completed auth operation to POST /api/auth-events, which writes the
 * durable auth_events row SERVER-side (lib/observability.server.ts).
 * Auth operations are client-side Supabase/dev calls, so this report is
 * the trustworthy seam: the route allowlists event/outcome/reason,
 * derives any user id from the verified session itself (a user id is
 * NEVER sent from here), and downgrades uncorroborated success claims.
 * What is sent is exactly { event, outcome, reason?, tier? } — reason
 * is a GoTrue error CODE or a fixed class, never a password, an email,
 * or a message. Fire-and-forget by design: recording must never break
 * or delay the auth flow it observes, so every failure is swallowed.
 */
type AuthEventReport = {
  event:
    | "sign-in"
    | "sign-up"
    | "sign-out"
    | "failed-login"
    | "password-reset-requested"
    | "password-reset-completed";
  outcome: "success" | "failure" | "refused";
  reason?: string;
};

function reportAuthEvent(report: AuthEventReport): void {
  try {
    void fetch("/api/auth-events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(report),
      // A report fired during sign-out / navigation must still land.
      keepalive: true,
    }).catch(() => {
      // fire-and-forget — see header
    });
  } catch {
    // fire-and-forget — see header
  }
}

/**
 * SF-1 conform (Mobile Bearer-Token Session Bridge, Oct 27, 2026):
 * signing out of the web ends the account's sessions on EVERY
 * transport — including the mobile bearer tokens the native app
 * holds (lib/mobile-tokens.server.ts). A DELETE to
 * /api/mobile/session with the cookie session still live and no
 * bearer presented is the token store's revoke-all: the route
 * derives the account from the verified session itself (a user id
 * is NEVER sent from here) and revokes every live mobile token the
 * account holds, in whichever store face is live (the Supabase
 * table in production, the dev JSON store locally).
 *
 * A revocation failure must never strand the member signed IN —
 * but the conform's first shape pursued that by fire-and-forget,
 * and the SF-1 re-verify caught what that costs (BLOCKER B-1,
 * Oct 27, 2026): the DELETE was initiated microseconds before the
 * same handler destroyed the session cookie the DELETE names its
 * account by, and Chrome attaches cookies in the network service
 * at request START — so the dispatch could slip past the
 * synchronous cookie clear and leave cookieless → generic 401,
 * swallowed without a trace (measured: 4 delivered / 3 silently
 * missed in seven real-door sign-outs, proven at CDP level).
 *
 * The cure is ordering, not hope: signOut AWAITS this call —
 * bounded — before any teardown touches the session cookie. The
 * request therefore dispatches AND completes while the cookie it
 * rides still exists; clearing the cookie afterwards cannot
 * un-send it. The never-strand posture is preserved BY THE BOUND,
 * not by the race: teardown proceeds on settlement (success or
 * failure) or on timeout, whichever comes first, so even a hung
 * store cannot trap the member signed in.
 *
 * The bound is 2 s. A healthy revocation is a single store write —
 * tens of milliseconds against the local dev store, a few hundred
 * against the Supabase table — so the bound sits an order of
 * magnitude above a healthy settle: in practice the await ends on
 * settlement and sign-out gains no perceptible delay. The bound
 * only ever ends the wait when the store is hung past 2 s, and
 * even then the request has long since dispatched with its cookie
 * attached (keepalive: a later cookie clear does not recall an
 * in-flight request), so it may yet land. The honest residue is
 * the narrower case where the write itself never completes — a
 * failed or cancelled request: any token it missed stays bounded
 * by the 30-day absolute expiry and reachable by every other
 * revocation path (mobile sign-out, a later revoke-all, account
 * deletion). A store failure the route does reach surfaces in the
 * server log as an error class and counts only: token values ride
 * in neither this request nor any log line.
 */
const MOBILE_TOKEN_REVOKE_TIMEOUT_MS = 2_000;

async function revokeMobileTokensOnSignOut(): Promise<void> {
  let bound: ReturnType<typeof setTimeout> | undefined;
  try {
    const settled = fetch("/api/mobile/session", {
      method: "DELETE",
      // The revocation names its account by the session that is
      // about to end; keepalive so a navigation hard on teardown's
      // heels cannot cancel a request that already dispatched.
      keepalive: true,
    }).then(
      () => undefined,
      // a failed revocation is bounded residue — see header
      () => undefined,
    );
    const timeout = new Promise<void>((resolve) => {
      bound = setTimeout(resolve, MOBILE_TOKEN_REVOKE_TIMEOUT_MS);
    });
    await Promise.race([settled, timeout]);
  } catch {
    // Teardown proceeds regardless — see header.
  } finally {
    if (bound !== undefined) clearTimeout(bound);
  }
}

/** The GoTrue error code an auth failure carried, if any. Codes only —
 *  AuthApiError (lib/auth.supabase.ts) sets .code; dev-store failures
 *  have none and report the caller's fixed class instead. */
function authErrorCode(e: unknown): string | null {
  const code = (e as { code?: unknown } | null)?.code;
  return typeof code === "string" && code ? code : null;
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

/** The proxy-stamped dev-auth marker (lib/cookies.ts DEV_AUTH_COOKIE):
 *  "1" only while the server runs with PD_DEV_ROUTES=1. Read from
 *  document.cookie — the marker is deliberately JS-readable, it is a
 *  mode hint the server never trusts. */
function devAuthMarkerPresent(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie
    .split(";")
    .some((part) => part.trim() === `${DEV_AUTH_COOKIE}=1`);
}

// The marker never changes during a page's life (the proxy stamps it
// on the document response), so the external-store subscription is a
// no-op; useSyncExternalStore is the hydration-safe read — server
// snapshot closed, client snapshot the marker's truth, no mismatch.
const subscribeDevAuthMarker = () => () => {};
const serverDevAuthMarker = () => false;

export function AuthProvider({ children }: { children: ReactNode }) {
  // Inc237: dev exists only behind the explicit flag, learned from
  // the proxy-stamped marker; unconfigured without it is closed.
  const devMarker = useSyncExternalStore(
    subscribeDevAuthMarker,
    devAuthMarkerPresent,
    serverDevAuthMarker,
  );
  const mode: AuthMode = resolveAuthMode(supabaseConfigured(), devMarker);

  const [state, setState] = useState<AuthState>({ user: null, profile: null, entitlements: [] });
  const [comp, setComp] = useState<CompHint | null>(null);
  const [ownerComp, setOwnerComp] = useState(false);
  const [accountKind, setAccountKind] = useState<"standard" | "teen" | "suspended">("standard");
  const [ready, setReady] = useState(false);
  const [sessionError, setSessionError] = useState(false);

  // Prevention Limb 4 bookkeeping: mirrors of the applied state, so
  // the focus re-read can compare a fresh load against what the faces
  // already show (an unchanged load is never applied — no re-render
  // churn), plus the throttle / single-flight state its scheduler
  // runs on. apply() below is the ONLY writer of the auth state, so
  // the mirrors are maintained there and in applyComp.
  const stateRef = useRef<AuthState>(state);
  const compRef = useRef<CompHint | null>(null);
  const lastFocusReadAtRef = useRef(0);
  const focusReadInFlightRef = useRef(false);

  const applyComp = useCallback((next: CompHint | null) => {
    compRef.current = next;
    setComp(next);
  }, []);

  // The owner-comp marker (Owner Defect #7 follow-on, Oct 30,
  // 2026) rides session applications on the creation signal's
  // exact pattern: the route derives the account from the
  // verified session and answers one boolean (the ops records
  // themselves are service-role only and never cross). A TRUE
  // answer is cached per account for the page session (the comp
  // is an ops act; a mid-session grant or revocation lands on
  // the next page load, like every other server-side grant's
  // arrival here); a FALSE answer is not cached, so an account
  // granted while signed in picks the marker up on a later
  // application. Fail-quiet throughout — an unresolved marker
  // leaves the label deriving from the entitlement rows alone.
  const ownerCompRef = useRef(false);
  const ownerCompResolvedRef = useRef<Set<string>>(new Set());
  const ownerCompInFlightRef = useRef<Set<string>>(new Set());
  const applyOwnerComp = useCallback((next: boolean) => {
    ownerCompRef.current = next;
    setOwnerComp(next);
  }, []);
  const syncOwnerComp = useCallback((user: SessionUser | null) => {
    if (!user) return;
    if (ownerCompResolvedRef.current.has(user.id) || ownerCompInFlightRef.current.has(user.id)) {
      return;
    }
    ownerCompInFlightRef.current.add(user.id);
    void (async () => {
      try {
        const res = await fetch("/api/access/owner-comp");
        if (res.ok) {
          const data = (await res.json()) as { ownerComp?: boolean };
          if (data.ownerComp) {
            ownerCompResolvedRef.current.add(user.id);
            applyOwnerComp(true);
          }
        }
      } catch {
        // fail-quiet — the member's session never waits on this.
      } finally {
        ownerCompInFlightRef.current.delete(user.id);
      }
    })();
  }, [applyOwnerComp]);

  // Welcome creation signal (Welcome Architecture conform, Oct
  // 28, 2026; lib/creation-signal.server.ts): insertion point C —
  // the member's first session load. apply() below is the ONLY
  // writer of the auth state, so a ping keyed on its applications
  // covers every door (mount load · sign-in · sign-up · focus
  // re-read) with one seam, exactly as syncCookies rides it in dev
  // mode. The ping is a bare POST: the route derives the account
  // from the verified session, and the exactly-once guarantee is
  // the SERVER's marker (migration 0054), never this client's
  // care. These refs are only politeness — at most one in-flight
  // ping per account in this page session, and an account whose
  // ping the server adjudicated (any 200: signaled, already,
  // excluded, no-profile) is not pinged again here. A ping that
  // fails (401 while a cookie sync lags, a network drop) leaves
  // the account unmarked, so a later application retries — and if
  // none comes, the next page load does, because the marker was
  // never claimed and nothing was lost.
  const creationSignaledRef = useRef<Set<string>>(new Set());
  const creationSignalInFlightRef = useRef<Set<string>>(new Set());
  const syncCreationSignal = useCallback((user: SessionUser | null) => {
    if (!user) return;
    if (
      creationSignaledRef.current.has(user.id) ||
      creationSignalInFlightRef.current.has(user.id)
    ) {
      return;
    }
    creationSignalInFlightRef.current.add(user.id);
    void (async () => {
      try {
        const res = await fetch("/api/welcome/creation-signal", { method: "POST" });
        if (res.ok) creationSignaledRef.current.add(user.id);
      } catch {
        // fail-quiet — the member's session never waits on this;
        // the retry posture is the ref discipline above.
      } finally {
        creationSignalInFlightRef.current.delete(user.id);
      }
    })();
  }, []);

  // The account-kind resolution (teen model): the same riding
  // pattern as the owner-comp marker — resolved per session
  // application through GET /api/teen-account, NOT cached across
  // applications (kind is a derivation with a clock in it: a
  // teen converts at 18; the next application must be free to
  // see it move). Fail-quiet: an
  // unresolved kind leaves the last known value, and the server
  // seam remains the fence either way.
  const accountKindInFlightRef = useRef<string | null>(null);
  const syncAccountKind = useCallback((user: SessionUser | null) => {
    if (!user) {
      setAccountKind("standard");
      return;
    }
    if (accountKindInFlightRef.current === user.id) return;
    accountKindInFlightRef.current = user.id;
    void (async () => {
      try {
        const res = await fetch("/api/teen-account");
        if (res.ok) {
          const data = (await res.json()) as { kind?: string };
          if (
            data.kind === "teen" ||
            data.kind === "suspended" ||
            data.kind === "standard"
          ) {
            setAccountKind(data.kind);
          }
        }
      } catch {
        // fail-quiet — the server's seam is the fence.
      } finally {
        if (accountKindInFlightRef.current === user.id) {
          accountKindInFlightRef.current = null;
        }
      }
    })();
  }, []);

  const apply = useCallback((next: AuthState) => {
    stateRef.current = next;
    // Every application IS the freshest known state — the focus
    // re-read's throttle clock runs from here as well as from its
    // own read attempts.
    lastFocusReadAtRef.current = Date.now();
    setState(next);
    if (!next.user) applyComp(null);
    if (!next.user) applyOwnerComp(false);
    if (!next.user) setAccountKind("standard");
    if (mode === "dev") syncCookies(next);
    // The creation-signal ping rides the same application, AFTER
    // the dev session cookie is written (syncCookies above) — the
    // route derives the account from that cookie (or, in Supabase
    // mode, from the token cookie the auth listener mirrors).
    if (next.user) syncCreationSignal(next.user);
    // The owner-comp marker resolves on the same application and
    // the same ordering (its route derives the account from the
    // session exactly as the creation signal's does).
    if (next.user) syncOwnerComp(next.user);
    // The account kind resolves on the same application too.
    if (next.user) syncAccountKind(next.user);
  }, [mode, applyComp, applyOwnerComp, syncCreationSignal, syncOwnerComp, syncAccountKind]);

  /**
   * The dev-mode session load, extracted from refresh() so the focus
   * re-read (Prevention Limb 4, below) runs the SAME load — local
   * store + the server→browser entitlement sync — instead of a
   * second, drifting copy of it. Returns null when this browser
   * holds no dev session; THROWS on a load failure and lets the
   * caller choose the posture (refresh() degrades to signed-out with
   * its notice; the focus re-read fails soft and keeps the state on
   * the faces). `comp` comes back undefined when the sync never
   * produced one (fetch failed / not ok) — the caller then leaves
   * the current hint standing, exactly as refresh() always has.
   */
  const loadDevState = useCallback(async (): Promise<{
    state: AuthState;
    comp: CompHint | null | undefined;
  } | null> => {
    const store = devStore();
    const raw = localStorage.getItem(SESSION_KEY);
    const user = raw ? (JSON.parse(raw) as SessionUser) : null;
    if (!user) return null;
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
    let comp: CompHint | null | undefined;
    try {
      const res = await fetch("/api/dev/entitlements");
      if (res.ok) {
        const data = (await res.json()) as { entitlements?: Entitlement[]; comp?: CompHint | null };
        comp = data.comp ?? null;
        if (Array.isArray(data.entitlements) && data.entitlements.length) {
          entitlements = await store.importEntitlements(user.id, data.entitlements);
        }
      }
    } catch {
      // sync is best-effort — local state stands
    }
    return { state: { user, profile, entitlements }, comp };
  }, []);

  const refresh = useCallback(async () => {
    if (mode === "closed") {
      // Fail closed (Inc237): no backend, no dev-store read, and any
      // stale dev session/entitlement cookies are cleared so nothing
      // downstream can mistake them for a session. The server seam
      // refuses them without the flag regardless.
      setCookie("pd_session", null);
      setCookie("pd_ent", null);
      apply({ user: null, profile: null, entitlements: [] });
      return;
    }
    if (mode === "supabase") {
      // F-W1 cure (Error Hunt, Oct 22, 2026): the load runs through
      // the attemptSessionLoad envelope (lib/session-load.ts) — the
      // dynamic import AND getSession() both inside it — and can no
      // longer reject out of here. On failure the provider degrades
      // to the signed-out posture and raises sessionError, which is
      // what renders the visible notice + retry; `ready` is set by
      // the mount effect regardless. On success the flag clears, so
      // the notice's Try Again is a real recovery path, not a reload
      // in disguise. Only the error's class name is logged — never a
      // message (it can carry a URL), never session material.
      const outcome = await attemptSessionLoad(async () => {
        const backend = await loadSupabaseBackend();
        return backend.getSession();
      });
      if (!outcome.ok) {
        console.error(
          `[auth] session load failed (${outcome.errorName}) — showing the signed-out view with a retry notice; the account itself is untouched.`,
        );
        apply({ user: null, profile: null, entitlements: [] });
        setSessionError(true);
        return;
      }
      const session = outcome.value;
      setSessionError(false);
      apply(
        session
          ? { user: session.user, profile: session.profile, entitlements: session.entitlements }
          : { user: null, profile: null, entitlements: [] },
      );
      return;
    }
    try {
      const loaded = await loadDevState();
      if (!loaded) {
        apply({ user: null, profile: null, entitlements: [] });
        return;
      }
      if (loaded.comp !== undefined) applyComp(loaded.comp);
      apply(loaded.state);
    } catch {
      apply({ user: null, profile: null, entitlements: [] });
    }
  }, [apply, applyComp, loadDevState, mode]);

  /**
   * Prevention Limb 4 (Tester Access Standard / Prevention Program
   * limb 4, ruled by Eric Oct 27, 2026 — "Both"): the client auth
   * state RE-READS entitlements when the tab regains focus or
   * visibility, so a grant that lands mid-session becomes visible
   * WITHOUT a manual reload. This is prevention against the Lucas
   * staleness class — a grant written server-side while the member's
   * tab sat open on the pre-grant read. It is expressly NOT a cure
   * claim for Lucas's live reroute: that cure was the service-key
   * conform + redeploy, of record in the Lucas Fix record.
   *
   * Postures, all deliberate:
   *  - Signed-out tabs are left alone: a focus re-read never CREATES
   *    a session (no resurrection). A fresh sign-in arrives by
   *    navigation or an explicit act, and the mount load covers it.
   *  - A load that FAILS (either backend) fails soft to the state
   *    already on the faces: no apply, no sessionError, no sign-out,
   *    nothing blanked. refresh() keeps its degraded-with-notice
   *    posture for explicit loads; a background read must never log
   *    a member out over a hiccup (the estate's fail-soft history —
   *    Census 1's anatomy — is exactly why this is a named posture
   *    here and not an assumption).
   *  - A load that answers NO session while one is on the faces is
   *    kept the same way (state stands, the event is logged by class
   *    only): focus re-reads never END a session. Sign-out stays the
   *    member's explicit act or a fresh page load's verdict.
   *  - A load whose state EQUALS what the faces already show is not
   *    applied at all — no setState, no re-render churn.
   *  - A load with NEW state (a grant landed, a term lapsed, a
   *    profile edit saved in another tab) is applied whole, and the
   *    PLUS-code seam re-resolves with it.
   */
  const focusRefresh = useCallback(async () => {
    const current = stateRef.current;
    if (!current.user) return;
    if (focusReadInFlightRef.current) return;
    focusReadInFlightRef.current = true;
    lastFocusReadAtRef.current = Date.now();
    try {
      if (mode === "supabase") {
        const outcome = await attemptSessionLoad(async () => {
          const backend = await loadSupabaseBackend();
          return backend.getSession();
        });
        if (!outcome.ok) {
          // Only the error's class name is logged — never a message
          // (it can carry a URL), never session material (F-W1 rule).
          console.error(
            `[auth] focus re-read failed (${outcome.errorName}) — keeping the session already on screen; the account itself is untouched.`,
          );
          return;
        }
        const session = outcome.value;
        if (!session) {
          console.warn(
            "[auth] focus re-read found no session while one is on screen — keeping the on-screen session; focus re-reads never end a session.",
          );
          return;
        }
        const next: AuthState = {
          user: session.user,
          profile: session.profile,
          entitlements: session.entitlements,
        };
        if (!authStatesEqual(next, current)) {
          apply(next);
        }
        return;
      }
      const loaded = await attemptSessionLoad(loadDevState);
      if (!loaded.ok) {
        console.error(
          `[auth] focus re-read failed (${loaded.errorName}) — keeping the session already on screen; the account itself is untouched.`,
        );
        return;
      }
      if (!loaded.value) {
        console.warn(
          "[auth] focus re-read found no session while one is on screen — keeping the on-screen session; focus re-reads never end a session.",
        );
        return;
      }
      const compChanged =
        loaded.value.comp !== undefined &&
        JSON.stringify(loaded.value.comp) !== JSON.stringify(compRef.current);
      if (!authStatesEqual(loaded.value.state, current) || compChanged) {
        if (loaded.value.comp !== undefined) applyComp(loaded.value.comp);
        apply(loaded.value.state);
      }
    } finally {
      focusReadInFlightRef.current = false;
    }
  }, [apply, applyComp, loadDevState, mode]);

  /**
   * The focus/visibility scheduler for the re-read above. Two event
   * sources, one funnel: `visibilitychange` (the tab was actually
   * backgrounded and returned — the mid-session grant case itself)
   * and window `focus` (the window regained focus while the tab
   * stayed visible). Anti-stampede, by construction:
   *  - Single-flight: a read already running absorbs later events.
   *  - A GENUINE return — hidden at least
   *    FOCUS_REREAD_GENUINE_HIDDEN_MS — reads immediately, whatever
   *    the throttle clock says.
   *  - Anything else (rapid alt-tab flapping, focus noise) is
   *    floored at FOCUS_REREAD_FLOOR_MS since the last application
   *    or read attempt.
   */
  useEffect(() => {
    if (!ready) return;
    let hiddenAt: number | null = null;
    const maybeReread = (genuineReturn: boolean) => {
      if (
        !genuineReturn &&
        Date.now() - lastFocusReadAtRef.current < FOCUS_REREAD_FLOOR_MS
      ) {
        return;
      }
      void focusRefresh();
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
        return;
      }
      const hiddenFor = hiddenAt === null ? 0 : Date.now() - hiddenAt;
      hiddenAt = null;
      maybeReread(hiddenFor >= FOCUS_REREAD_GENUINE_HIDDEN_MS);
    };
    const onFocus = () => maybeReread(false);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", onFocus);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", onFocus);
    };
  }, [ready, focusRefresh]);

  useEffect(() => {
    // Inc237: the hydration commit can run this effect with the
    // server snapshot (closed) a beat before the marker snapshot
    // lands and flips mode to dev (mode is a dependency, so the
    // effect re-runs). Never run the closed refresh — it clears the
    // dev cookies — when the marker is in fact present; the dev run
    // that follows is the session load, and `ready` is set only by
    // the run that actually loads.
    if (mode === "closed" && devAuthMarkerPresent()) return;
    let cancelled = false;
    void (async () => {
      // F-W1 backstop (Error Hunt, Oct 22, 2026): refresh() envelopes
      // its own session load and does not throw — but `ready` must
      // not depend on that holding forever. Any unexpected throw
      // lands here, raises the same session-error posture, and
      // setReady(true) below still runs: surfaces settle to the
      // degraded signed-out state instead of a permanent blank.
      try {
        await refresh();
      } catch {
        setSessionError(true);
      }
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
      if (mode === "closed") return { error: CLOSED_COPY };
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
            reportAuthEvent({ event: "sign-up", outcome: "refused", reason: "already_registered" });
            return { alreadyRegistered: true };
          }
          if (s.needsConfirmation || !s.session) {
            // Signed OUT until the email is confirmed — do not apply a
            // phantom session (the old bug: /profile until first reload,
            // then gone). The signup page shows the confirm state.
            apply({ user: null, profile: null, entitlements: [] });
            reportAuthEvent({
              event: "sign-up",
              outcome: "success",
              reason: "confirmation_required",
            });
            return { needsConfirmation: true };
          }
          apply({
            user: s.session.user,
            profile: s.session.profile,
            entitlements: s.session.entitlements,
          });
          reportAuthEvent({ event: "sign-up", outcome: "success" });
          return {};
        }
        const store = devStore();
        const user = await store.createUser(email, password, displayName, targetCerts, interest, examDate, editions);
        const sessionUser: SessionUser = { id: user.id, email: user.email };
        localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
        await mirrorRegister(user.email, displayName);
        const profile = await store.getProfile(user.id);
        apply({ user: sessionUser, profile, entitlements: [] });
        // Reported AFTER apply(): in dev mode apply() is what writes
        // the session cookie the report route derives the user id from.
        reportAuthEvent({ event: "sign-up", outcome: "success" });
        // The session cookie is set by apply() — mirror the carried
        // editions into the server dev store too (best-effort).
        if (Object.keys(editions).length) void mirrorEditions(editions);
        return {};
      } catch (e) {
        // S-6/S-7: a failed sign-up attempt is recorded with its
        // GoTrue code when it carries one (never the password).
        const code = authErrorCode(e);
        if (code) reportAuthEvent({ event: "sign-up", outcome: "failure", reason: code });
        return { error: e instanceof Error ? e.message : "Sign-up failed. Try again." };
      }
    },
    [apply, mode],
  );

  // Teen sign-in gate (Teen Account Model, spec §4; QA §10(iii)):
  // a teen account signs in freely from the moment it opens —
  // there is no pending state to refuse (Eric's recalibration,
  // Nov 1, 2026) — but a SUSPENDED (revoked/closed) account's
  // credentials are refused, with the closed statement. The
  // check reads the server's derivation (GET /api/teen-account)
  // AFTER apply() has written the session cookie it derives from;
  // on a gated answer the caller tears the just-made session
  // straight back down (signOutRef — signOut is defined below).
  // Fail-open on a failed read: the server seam fences every
  // content read independently, so a kind read that cannot run
  // never locks a standard member out of their own account.
  const signOutRef = useRef<() => Promise<void>>(async () => {});
  const teenGateRefusal = useCallback(async (): Promise<string | null> => {
    try {
      const res = await fetch("/api/teen-account");
      if (!res.ok) return null;
      const data = (await res.json()) as { kind?: string };
      if (data.kind === "suspended") {
        return "This account is closed. A closed teen account stays closed — a new account can be opened with a fresh signup. Write us at HereToHelp@thepreventiondesk.com and we'll help.";
      }
      return null;
    } catch {
      return null;
    }
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (mode === "closed") return { error: CLOSED_COPY };
      try {
        if (mode === "supabase") {
          const s = await (await loadSupabaseBackend()).signIn(email, password);
          apply({ user: s.user, profile: s.profile, entitlements: s.entitlements });
          const gated = await teenGateRefusal();
          if (gated) {
            await signOutRef.current();
            reportAuthEvent({ event: "failed-login", outcome: "failure", reason: "teen_gated" });
            return { error: gated };
          }
          reportAuthEvent({ event: "sign-in", outcome: "success" });
          return {};
        }
        const store = devStore();
        const user = await store.verifyUser(email, password);
        if (!user) {
          reportAuthEvent({ event: "failed-login", outcome: "failure", reason: "dev_no_match" });
          return { error: "Email or password didn't match. Check both and try again." };
        }
        const sessionUser: SessionUser = { id: user.id, email: user.email };
        localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
        await mirrorRegister(user.email, "");
        const [profile, entitlements] = await Promise.all([
          store.getProfile(user.id),
          store.listEntitlements(user.id),
        ]);
        apply({ user: sessionUser, profile, entitlements });
        // The teen gate reads after apply() for the same reason
        // the report does — the route derives the account from
        // the session cookie apply() just wrote.
        const gatedDev = await teenGateRefusal();
        if (gatedDev) {
          await signOutRef.current();
          reportAuthEvent({ event: "failed-login", outcome: "failure", reason: "teen_gated" });
          return { error: gatedDev };
        }
        // After apply() — the dev session cookie it writes is what the
        // report route derives the user id from.
        reportAuthEvent({ event: "sign-in", outcome: "success" });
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
          // S-6/S-7: the failed login is recorded with the GoTrue
          // CODE as its reason — never the password, never the email.
          reportAuthEvent({ event: "failed-login", outcome: "failure", reason: code });
          if (code === "email_not_confirmed") {
            return { error: e.message, unconfirmedEmail: email.trim().toLowerCase() };
          }
          return { error: e.message };
        }
        return { error: "Sign-in failed. Try again." };
      }
    },
    [apply, mode, teenGateRefusal],
  );

  const resendConfirmation = useCallback(
    async (email: string): Promise<{ error?: string }> => {
      if (mode === "closed") return { error: CLOSED_COPY };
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
    // S-6/S-7: report the sign-out FIRST, while the session still
    // exists, so the report route can derive the departing user's id
    // from it. Fire-and-forget with keepalive — teardown proceeds
    // regardless of the report's fate.
    reportAuthEvent({ event: "sign-out", outcome: "success" });
    // SF-1 + B-1 cure: revoke the account's mobile bearer tokens
    // while the session still exists to name the account — and
    // AWAIT the revocation (bounded) before any teardown touches
    // the session cookie, so the cookie provably still exists when
    // the revocation dispatches (helper above). Signing out ends
    // the account's sessions on every transport.
    await revokeMobileTokensOnSignOut();
    // Device-store sweep (Games Panel P2-1 cure, Oct 22, 2026): on a
    // shared firehouse computer the next person must inherit NOTHING
    // of this member's game/progress state, so sign-out clears every
    // device store (lib/device-stores.ts enumerates them, and names
    // what is deliberately kept and why). Runs for both backends,
    // before the session state flips, so a store written by the
    // teardown itself (there are none by design) could not survive.
    clearDeviceProgressStores();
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
  // The teen sign-in gate tears a gated session down through the
  // real signOut (above) via this ref — signIn is defined before
  // signOut in this provider, so the ref is how it reaches it;
  // an effect keeps the ref current (never a render-time write).
  useEffect(() => {
    signOutRef.current = signOut;
  }, [signOut]);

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
      if (mode === "closed") return { error: CLOSED_COPY };
      const normalized = email.trim().toLowerCase();
      try {
        if (mode === "supabase") {
          await (await loadSupabaseBackend()).requestPasswordReset(normalized);
          reportAuthEvent({ event: "password-reset-requested", outcome: "success" });
          return {};
        }
        // Dev stand-in for the reset email: a one-time token in local
        // storage, surfaced as an on-screen link by the forgot page and
        // labeled dev-only there. Unknown emails get the same quiet
        // success with no link — the flow never confirms an account
        // exists.
        const store = devStore();
        const user = await store.findUserByEmail(normalized);
        if (!user) {
          // Same quiet success, same recorded outcome — the trail
          // must not become an account-existence oracle either.
          reportAuthEvent({ event: "password-reset-requested", outcome: "success" });
          return {};
        }
        const token = newId("rst");
        localStorage.setItem(
          "pd_dev_reset",
          JSON.stringify({ email: normalized, token, exp: Date.now() + 30 * 60_000 }),
        );
        reportAuthEvent({ event: "password-reset-requested", outcome: "success" });
        return {
          devLink: `/reset-password?email=${encodeURIComponent(normalized)}&token=${encodeURIComponent(token)}`,
        };
      } catch (e) {
        const code = authErrorCode(e);
        if (code) {
          reportAuthEvent({
            event: "password-reset-requested",
            outcome: "failure",
            reason: code,
          });
        }
        return { error: e instanceof Error ? e.message : "Couldn't send the reset email. Try again." };
      }
    },
    [mode],
  );

  const updatePassword = useCallback(
    async (newPassword: string): Promise<{ error?: string }> => {
      if (mode === "closed") return { error: CLOSED_COPY };
      try {
        if (mode !== "supabase") {
          return { error: "Dev mode resets go through the emailed-link stand-in on this page." };
        }
        await (await loadSupabaseBackend()).updatePassword(newPassword);
        await refresh();
        // The recovery session is live here, so the report route can
        // corroborate this success against it (S-6/S-7).
        reportAuthEvent({ event: "password-reset-completed", outcome: "success" });
        return {};
      } catch (e) {
        const code = authErrorCode(e);
        if (code) {
          reportAuthEvent({
            event: "password-reset-completed",
            outcome: "failure",
            reason: code,
          });
        }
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
        // Anonymous row by design: the dev reset flow holds no
        // session to corroborate against, so the route records the
        // completion without a user id.
        reportAuthEvent({ event: "password-reset-completed", outcome: "success" });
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
    async (productSlug: string, byobPicks?: readonly string[] | null) => {
      if (mode !== "dev" || !state.user) return;
      // Lazy: the catalog data shouldn't ride in the shared layout bundle
      // just for this dev-only helper.
      const { productBySlug } = await import("./products");
      const product = productBySlug(productSlug);
      if (!product) return;
      const store = devStore();
      const user = state.user;
      // BYOB (lib/byob.ts — provisioning verify F-2 cure): a bundle-
      // pick product has no single-row fulfillment — a bare byob-N
      // entitlement covers NOTHING (no COVERS entry), so the pre-
      // cure shortcut silently simulated a purchase of nothing. The
      // simulation now runs the SAME verdict the webhook's grant
      // path applies (validateByobPicks — the one implementation,
      // consumed here, never forked): a valid pick grants one
      // component row per picked packet, bound to the simulated
      // order; an unsuppliable or invalid pick records the order
      // held_byob_pick with the claim on it (the F-1 byobHeld
      // fields) and grants nothing. Surfaces that cannot supply a
      // pick (the profile's grant buttons) land in the same hold —
      // fail-closed, exactly as a pick-less checkout does.
      const { isByobSlug, validateByobPicks, BYOB_HELD_STATUS } = await import("./byob");
      if (isByobSlug(productSlug)) {
        const verdict = validateByobPicks(byobPicks ?? [], productSlug);
        const orderId = `dev_${Date.now()}`;
        if (!verdict.ok) {
          await store.recordOrder({
            id: orderId,
            userId: user.id,
            productSlug,
            amountCents: product.price * 100,
            status: BYOB_HELD_STATUS,
            byobHeld: {
              reason: verdict.reason,
              detail: verdict.detail,
              picksRaw: byobPicks?.length ? byobPicks.join(",") : null,
            },
            createdAt: new Date().toISOString(),
          });
          await refresh();
          return;
        }
        for (const slug of verdict.picks) {
          await store.grantEntitlement(user.id, slug, "promo", orderId, null);
        }
        await store.recordOrder({
          id: orderId,
          userId: user.id,
          productSlug,
          amountCents: product.price * 100,
          status: "paid (simulated)",
          byob: { picks: verdict.picks },
          createdAt: new Date().toISOString(),
        });
        await refresh();
        return;
      }
      await store.grantEntitlement(user.id, productSlug, "promo", "dev-simulated", product.termDays ?? null);
      await store.recordOrder({
        id: `dev_${Date.now()}`,
        userId: user.id,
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
      comp,
      ownerComp,
      accountKind,
      sessionError,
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
      comp,
      ownerComp,
      accountKind,
      sessionError,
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

  return (
    <AuthContext.Provider value={value}>
      <SessionLoadNotice />
      {children}
    </AuthContext.Provider>
  );
}

/**
 * F-W1 visible degraded state (Error Hunt, Oct 22, 2026). Renders
 * ONLY while the provider's sessionError is set (and ready — before
 * ready there is nothing to degrade FROM yet): a signed-in payer
 * whose session load failed sees this notice over the signed-out
 * view, in the estate's plain honesty voice, with a working retry —
 * never an eternal spinner, never a silent blank. The retry calls
 * the provider's own refresh(): success clears sessionError and the
 * member's real session (with its entitlements) replaces the
 * degraded posture; failure re-raises it and the notice stays.
 */
function SessionLoadNotice() {
  const { ready, sessionError, refresh } = useAuth();
  const [retrying, setRetrying] = useState(false);
  if (!ready || !sessionError) return null;
  return (
    <div className="session-load-notice" role="alert">
      <div className="session-load-notice-inner">
        <p className="session-load-notice-title">
          We couldn&rsquo;t load your account just now.
        </p>
        <p className="session-load-notice-body">
          You&rsquo;re seeing the signed-out view until it loads. Your account,
          purchases, and progress are unchanged — this is usually a connection
          hiccup, or a stale page right after an update.
        </p>
        <button
          type="button"
          className="session-load-notice-btn"
          disabled={retrying}
          onClick={() => {
            setRetrying(true);
            void refresh().finally(() => setRetrying(false));
          }}
         aria-busy={retrying}>
          {retrying ? "Trying again…" : "Try again"}
        </button><span role="status" className="sr-only">{retrying ? "Trying again…" : ""}</span>
        <p className="session-load-notice-alt">
          Still stuck? Reload the page — or write us at
          HereToHelp@thepreventiondesk.com and we&rsquo;ll sort it out.
        </p>
      </div>
    </div>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
