import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { recordAuthEvent } from "@/lib/observability.server";

/**
 * POST /api/auth-events — the client→server auth-event report seam
 * (S-6/S-7, Remediation, Oct 22, 2026).
 *
 * WHY THIS ROUTE EXISTS. Sign-in, sign-up, sign-out, and the password
 * reset flow are CLIENT-side Supabase calls (lib/auth.supabase.ts,
 * driven by lib/auth.tsx) — there is no server hop in those flows to
 * record from, and a client-side write to the audit table would be
 * forgeable and RLS-denied anyway. So the auth layer reports each
 * completed operation here, fire-and-forget, and THIS route — running
 * server-side — writes the durable row through
 * lib/observability.server.ts. Purely server-side auth events do NOT
 * come through here: gate attempts and app-unlock grants/refusals are
 * recorded directly in their own routes.
 *
 * TRUST SHAPE. The body is an untrusted report, so:
 *  - event / outcome / reason / tier are ALLOWLISTED (below); anything
 *    off-list is a 400 and writes nothing. Reasons are GoTrue error
 *    CODES or this route's own fixed classes — a password, an email,
 *    or any free text has no field to ride in and no allowlist entry
 *    to pass as.
 *  - A user id is NEVER taken from the body. When a verified session
 *    exists, the id is derived server-side from it (the
 *    getServerAccess seam: verified Supabase token in production, the
 *    dev session cookie locally); with no session, the row's userId
 *    is null. A client therefore cannot forge another user's id onto
 *    a row — the worst a forged report can do is mislabel the
 *    reporter's OWN session (or an anonymous row), which is why these
 *    rows are an ops trail, not an identity proof.
 *  - Outcome discipline: a claimed "success" for sign-in / sign-up
 *    is accepted ONLY when a verified session exists to corroborate
 *    it (in those flows the operation itself establishes the session
 *    before the report is sent). password-reset-completed carries
 *    the derived id when a (recovery) session exists and is accepted
 *    anonymously otherwise — the dev reset flow has no session.
 *    Reports that fail corroboration are downgraded to an anonymous
 *    row — never honored as another user's success. Sole exemption:
 *    a sign-up success carrying "confirmation_required" — that state
 *    has no session by design (the account awaits email confirmation)
 *    and the claim is self-limiting.
 *
 * Answers: 204 when a row was recorded, 400 for a malformed or
 * off-allowlist report (nothing written), 503 when the record could
 * not be persisted (the observability seam reports false rather than
 * throwing; the client ignores every answer — fire-and-forget).
 */

const EVENTS = [
  "sign-in",
  "sign-up",
  "sign-out",
  "failed-login",
  "password-reset-requested",
  "password-reset-completed",
] as const;
type AuthReportEvent = (typeof EVENTS)[number];

const OUTCOMES = ["success", "failure", "refused"] as const;

/** Reason codes accepted per event. Failure reasons are GoTrue error
 *  codes ONLY (AuthApiError.code in lib/auth.supabase.ts) — never a
 *  message, never credential material. Success/refusal reasons are
 *  the fixed classes named here. */
const REASONS_BY_EVENT: Record<AuthReportEvent, readonly string[]> = {
  "sign-in": [],
  "sign-up": [
    "already_registered",
    "confirmation_required",
    "weak_password",
    "email_exists",
    "user_already_exists",
    "over_email_send_rate_limit",
    "over_request_rate_limit",
    "auth_error",
  ],
  "sign-out": [],
  "failed-login": [
    "invalid_credentials",
    "email_not_confirmed",
    "over_request_rate_limit",
    "over_email_send_rate_limit",
    "user_banned",
    "auth_error",
    "dev_no_match",
  ],
  "password-reset-requested": [
    "over_email_send_rate_limit",
    "over_request_rate_limit",
    "auth_error",
  ],
  "password-reset-completed": ["weak_password", "same_password", "auth_error"],
};

/** Events whose success claim needs a corroborating session (above).
 *  password-reset-completed is deliberately NOT in this set: in
 *  Supabase mode the recovery session corroborates it and the row
 *  carries the derived id, but the dev-mode reset flow completes with
 *  no session at all — its success is accepted anonymously rather
 *  than misrecorded as refused. A forged anonymous completion row is
 *  the accepted cost; it asserts nothing about any account. */
const SESSION_CORROBORATED: ReadonlySet<string> = new Set(["sign-in", "sign-up"]);

const TIERS = ["member", "plus", "all-access"] as const;

interface AuthEventReport {
  event: AuthReportEvent;
  outcome: (typeof OUTCOMES)[number];
  reason: string | null;
  tier: string | null;
}

function parseReport(body: unknown): AuthEventReport | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return null;
  const b = body as Record<string, unknown>;
  if (typeof b.event !== "string" || !(EVENTS as readonly string[]).includes(b.event)) {
    return null;
  }
  const event = b.event as AuthReportEvent;
  if (typeof b.outcome !== "string" || !(OUTCOMES as readonly string[]).includes(b.outcome)) {
    return null;
  }
  let reason: string | null = null;
  if (b.reason !== undefined && b.reason !== null) {
    if (typeof b.reason !== "string" || !REASONS_BY_EVENT[event].includes(b.reason)) {
      return null;
    }
    reason = b.reason;
  }
  let tier: string | null = null;
  if (b.tier !== undefined && b.tier !== null) {
    if (typeof b.tier !== "string" || !(TIERS as readonly string[]).includes(b.tier)) {
      return null;
    }
    tier = b.tier;
  }
  return { event, outcome: b.outcome as AuthEventReport["outcome"], reason, tier };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const report = parseReport(body);
  if (!report) {
    return NextResponse.json({ error: "Unknown auth event report." }, { status: 400 });
  }

  // Identity is derived, never claimed (see header). getServerAccess
  // is fail-soft and returns a null user for any unverifiable session.
  const access = await getServerAccess();
  const sessionUserId = access.user?.id ?? null;

  const userId: string | null = sessionUserId;
  // One legitimate session-less success exists: a sign-up that lands
  // in the email-confirmation state has NO session by design (B4) —
  // its "confirmation_required" reason is self-limiting (it claims an
  // account is pending confirmation, nothing more), so it is exempt
  // from the downgrade below.
  const corroborationExempt =
    report.event === "sign-up" && report.reason === "confirmation_required";
  if (
    !sessionUserId &&
    !corroborationExempt &&
    report.outcome === "success" &&
    SESSION_CORROBORATED.has(report.event)
  ) {
    // An uncorroborated success claim is downgraded, not honored:
    // the row survives as an anonymous attempt marker with its
    // outcome flipped to "refused", so the trail shows the claim was
    // made and not credited.
    const recorded = await recordAuthEvent({
      event: report.event,
      userId: null,
      outcome: "refused",
      reason: "uncorroborated_success",
      tier: report.tier,
    });
    return recorded
      ? new NextResponse(null, { status: 204 })
      : NextResponse.json({ error: "Event could not be recorded." }, { status: 503 });
  }
  // Sign-out note: the auth layer reports BEFORE tearing the local
  // session down, so the row normally carries the departing user's
  // id; a report that arrives after teardown simply lands anonymous —
  // either way the event itself is real, so no special case is needed.
  const recorded = await recordAuthEvent({
    event: report.event,
    userId,
    outcome: report.outcome,
    reason: report.reason,
    tier: report.tier,
  });
  return recorded
    ? new NextResponse(null, { status: 204 })
    : NextResponse.json({ error: "Event could not be recorded." }, { status: 503 });
}
