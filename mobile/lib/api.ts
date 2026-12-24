/**
 * The app's API client (Mobile One-Journey Build, Oct 27, 2026).
 *
 * Every member call rides the bridge contract
 * (lib/mobile-session.ts): the bearer token from SecureStore is
 * presented as an `Authorization: Bearer …` header and nothing
 * else — never a URL, never a cookie, never a log line. The client
 * holds NO grading, pricing, or entitlement logic: the server's
 * answers are the answers, displayed verbatim.
 *
 * Failure taxonomy — the three honest states a screen may show:
 *   - "session-expired": the server answered 401. The token is
 *     dead (expired, revoked, or the account is gone). Callers
 *     clear the local spine and ask for sign-in; stale data is
 *     never presented as live access.
 *   - "offline": the request never reached the server. Callers
 *     say so; nothing is fabricated from cache and called fresh.
 *   - "server": any other non-OK answer, carrying the server's
 *     own error text when it sent one (e.g. the diagnostic's
 *     403 enrolment refusal is a fact about the account, shown
 *     as the server stated it).
 */

import { API_BASE_URL, deskApiHeaders } from "./config";
import { mobileAuthHeaders, readMobileToken } from "./mobile-session";

export type ApiErrorKind = "session-expired" | "offline" | "server";

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | null;
  readonly serverError: string | null;

  constructor(kind: ApiErrorKind, status: number | null, serverError: string | null) {
    super(serverError ?? (kind === "offline" ? "The Desk is unreachable." : "Request failed."));
    this.kind = kind;
    this.status = status;
    this.serverError = serverError;
  }
}

interface CallOptions {
  method?: string;
  body?: unknown;
  /** Member calls authenticate by default; public calls pass false. */
  auth?: boolean;
}

async function call<T>(path: string, options: CallOptions = {}): Promise<T> {
  const headers: Record<string, string> = { ...deskApiHeaders() };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.auth !== false) {
    Object.assign(headers, await mobileAuthHeaders());
  }
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError("offline", null, null);
  }
  let parsed: unknown = null;
  try {
    parsed = await res.json();
  } catch {
    parsed = null;
  }
  if (res.status === 401) {
    throw new ApiError("session-expired", 401, errorText(parsed));
  }
  if (!res.ok) {
    throw new ApiError("server", res.status, errorText(parsed));
  }
  return parsed as T;
}

function errorText(body: unknown): string | null {
  if (body && typeof body === "object" && "error" in body) {
    const e = (body as { error?: unknown }).error;
    if (typeof e === "string" && e.length > 0) return e;
  }
  return null;
}

/** True while the device holds a token (says nothing about its
 *  server-side life — only a call can learn that). */
export async function hasLocalToken(): Promise<boolean> {
  return (await readMobileToken()) !== null;
}

// ---------------------------------------------------------------------------
// The journey's reads — the member's progress spine (52-reuse surface)
// ---------------------------------------------------------------------------

export interface UnlockInfo {
  email: string;
  name: string | null;
  tier: string;
}

/** Identity + tier from /api/app/unlock. The route also returns
 *  the account's vault keys for the legacy static app; this client
 *  deliberately does not read, keep, or display them — the native
 *  journey has no vault to open. */
export async function fetchUnlock(): Promise<UnlockInfo> {
  const body = await call<{ email: string; name: string | null; tier: string }>(
    "/api/app/unlock",
  );
  return { email: body.email, name: body.name ?? null, tier: body.tier };
}

export interface MemberStory {
  started: string;
  now: string;
  headed: string;
  why: string;
  serviceType: string | null;
  serviceYearsBand: string | null;
}

export interface MemberGoal {
  type: string | null;
  cert: string | null;
  statement: string;
  date: string | null;
  state: string | null;
}

export interface MemberRecord {
  story: MemberStory;
  goal: MemberGoal;
}

export function fetchRecord(): Promise<MemberRecord> {
  return call<MemberRecord>("/api/member/record");
}

export async function fetchFavorites(): Promise<string[]> {
  const body = await call<{ favorites: string[] }>("/api/member/favorites");
  return body.favorites;
}

export async function putFavorite(key: string): Promise<string[]> {
  const body = await call<{ ok: true; favorites: string[] }>("/api/member/favorites", {
    method: "PUT",
    body: { key },
  });
  return body.favorites;
}

export interface DiagnosticSession {
  id: string;
  routeEdition: number;
  sprint: { status: string } & Record<string, unknown>;
  forms: { A: unknown; B: unknown };
  delta: unknown;
}

/** The diagnostic state. A 403 here is not a failure of the app —
 *  it is the server's enrolment answer for this account, and the
 *  caller shows it as such (ApiError kind "server", status 403). */
export async function fetchDiagnosticSessions(): Promise<DiagnosticSession[]> {
  const body = await call<{ sessions: DiagnosticSession[] }>("/api/diagnostic/state");
  return body.sessions;
}

export interface AttemptRow {
  id: string;
  cert: string;
  mode: string;
  total: number;
  correct: number;
  pct: number;
  createdAt: string;
  durationSeconds: number | null;
  domainScores?: { domain: string; total: number; correct: number }[];
}

export async function fetchAttempts(): Promise<AttemptRow[]> {
  const body = await call<{ attempts: AttemptRow[] }>("/api/attempts");
  return body.attempts;
}

// ---------------------------------------------------------------------------
// The Daily Size-Up (public) — the Daily Board embryo's first card
// ---------------------------------------------------------------------------

export interface QotdToday {
  day: number;
  item: {
    c: string;
    cn: string;
    q: string;
    o: string[];
    a: number;
    n: string;
    cite: string;
  };
}

export function fetchQotdToday(): Promise<QotdToday> {
  return call<QotdToday>("/api/qotd/today", { auth: false });
}

// ---------------------------------------------------------------------------
// Grading — the server's grade is the grade (POST /api/grade)
// ---------------------------------------------------------------------------

export interface GradeReviewItem {
  questionId: string;
  chosen: number | null;
  correctIndex: number;
  correct: boolean;
  explanation: string;
}

export interface GradeResult {
  cert: string;
  mode: string;
  total: number;
  correct: number;
  pct: number;
  domains: { domain: string; total: number; correct: number }[];
  review: GradeReviewItem[];
}

export function gradeSample(
  cert: string,
  answers: { questionId: string; chosen: number }[],
): Promise<GradeResult> {
  return call<GradeResult>("/api/grade", {
    method: "POST",
    body: { cert, mode: "sample", answers },
  });
}

// ---------------------------------------------------------------------------
// Talk to Dispatch — the tutor door, within its existing rules.
// The app wires the door and renders the server's answers verbatim;
// caps, tier gates, budget, and the launch bar are the server's.
// ---------------------------------------------------------------------------

export interface TutorWelcome {
  status: string;
  welcome: string;
  defaultScope: string;
}

export function fetchTutorWelcome(): Promise<TutorWelcome> {
  return call<TutorWelcome>("/api/tutor/welcome");
}

export interface TutorExplanation {
  explanation: string;
  citation: string | null;
  cached?: boolean;
  scopeLine?: string;
}

export function tutorExplain(questionId: string): Promise<TutorExplanation> {
  return call<TutorExplanation>("/api/tutor/explain", {
    method: "POST",
    body: { questionId },
  });
}

export interface TutorReply {
  reply: string;
  conversationId?: string;
}

export function tutorChat(body: {
  cert?: string;
  message: string;
  questionId?: string;
  conversationId?: string;
  scope?: string;
}): Promise<TutorReply> {
  return call<TutorReply>("/api/tutor/chat", {
    method: "POST",
    body,
  });
}

// ---------------------------------------------------------------------------
// Account deletion — POST /api/account/delete, identity from the
// seam (the bearer), the typed email as the only confirmation.
// ---------------------------------------------------------------------------

export interface DeleteOutcome {
  ok: true;
  mobileTokensRevoked?: number;
  [key: string]: unknown;
}

export function deleteAccount(confirmEmail: string): Promise<DeleteOutcome> {
  return call<DeleteOutcome>("/api/account/delete", {
    method: "POST",
    body: { confirmEmail },
  });
}
