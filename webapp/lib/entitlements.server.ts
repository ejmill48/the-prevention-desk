import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import type { Entitlement, SessionUser } from "./types";
import {
  canAccessArchives,
  canAccessDiagnostic,
  canAccessGauge,
  canAccessInspectionScenario,
  canAccessSim,
  canAccessSystem,
  canFieldMode,
  isPlus,
} from "./entitlements";
import type { DiagnosticEdition } from "./entitlements";
import type { CertSlug } from "./types";
import { ENTITLEMENTS_COOKIE, SB_TOKEN_COOKIE, SESSION_COOKIE } from "./cookies";
import { supabaseConfigured } from "./auth.supabase";
import { claimUnmatchedOrders, DevFileStore } from "./store.server";
import {
  listEntitlementsAdmin,
  verifySupabaseAccessToken,
  type EntitlementRead,
} from "./supabase.server";
import { parseBearerToken, resolveMobileToken } from "./mobile-tokens.server";

/**
 * THE server-side access seam. Paid pages call getServerAccess() and refuse
 * (upsell, no question data) when the check fails — enforcement happens here,
 * on the server, never by hiding UI.
 *
 * Dev mode: identity + entitlements arrive in the pd_session / pd_ent cookies
 * the dev auth actions set after login / simulated purchase.
 * Production (Supabase configured): the browser mirrors the Supabase access
 * token into the pd_sb_token cookie; the server verifies that token with
 * Supabase Auth and loads entitlements from Postgres with the service role.
 * The dev cookies are NOT read in this mode — a hand-forged pd_ent grants
 * nothing (GO-LIVE HARD GATE item 3). The return shape is identical either
 * way, so no caller changes.
 *
 * Mobile bearer transport (Mobile Bearer-Token Session Bridge,
 * Oct 27, 2026): when — and only when — the cookie path yields no
 * user, the seam also accepts an opaque mobile bearer token
 * (`Authorization: Bearer pdmt_…`, minted at /api/mobile/session
 * against an existing session; lib/mobile-tokens.server.ts). The
 * token resolves to the same identity and the SAME entitlement
 * source the cookie path reads (Postgres in production; the dev
 * file store in dev mode — never the pd_ent cookie, which is a
 * client-written mirror no bearer request carries), so both
 * transports derive the identical access shape. Because the bearer
 * branch runs only after the cookie path has produced nobody, a
 * request with a valid cookie session is answered by the cookie
 * path exactly as before. The token is accepted HERE only: it is
 * not a cookie (the decoders above and the Supabase verifier reject
 * its shape), and no other seam reads it.
 */

export { ENTITLEMENTS_COOKIE, SESSION_COOKIE };

/**
 * The distinct refusal for entitlement-gated API work while the
 * entitlement read is degraded (QA-42 cure, Oct 27, 2026): a 503
 * with the stable machine-readable error "entitlements_degraded",
 * never the route's not-entitled shape — the member HAS standing;
 * the Desk cannot verify it right now. Returns null when the read
 * is healthy, so a route's guard is one line:
 *   const degraded = entitlementsDegradedResponse(access);
 *   if (degraded) return degraded;
 * placed where the route's entitlement gate is decided (free and
 * identity-only work never passes through it).
 */
export function entitlementsDegradedResponse(access: ServerAccess): NextResponse | null {
  if (access.entitlementRead.status !== "degraded") return null;
  return NextResponse.json(
    {
      error: "entitlements_degraded",
      message:
        "We can't verify what your account holds right now — our side hit a snag reading it. Nothing about your account changed; give it a minute and try again.",
    },
    { status: 503 },
  );
}

export interface ServerAccess {
  user: SessionUser | null;
  /** Which transport established the identity: the cookie session,
   *  the mobile bearer token, or null when signed out. The access
   *  predicates never read it — it exists so the one surface that
   *  must distinguish transports (the token exchange, which a
   *  bearer may not use to mint) can. */
  transport: "cookie" | "bearer" | null;
  entitlements: Entitlement[];
  /** QA-42 cure (Oct 27, 2026): the entitlement read's health, from
   *  the discriminated EntitlementRead (lib/supabase.server.ts).
   *  "ok" — entitlements above are the member's true set (possibly a
   *  true empty). "degraded" — the read FAILED and the set above is
   *  an unverified empty: predicates fail closed on it (nobody gains
   *  access), but member faces must print the degraded posture
   *  (components/EntitlementsDegradedNotice) instead of presenting
   *  the empty as the member's holdings, and entitlement-gated API
   *  refusals answer 503 entitlements_degraded rather than their
   *  not-entitled shape. Dev-mode reads (cookie / file store) are
   *  local and always "ok". */
  entitlementRead:
    | { status: "ok" }
    | { status: "degraded"; errorClass: string };
  isPlus: boolean;
  canSystem: (cert: CertSlug) => boolean;
  canSim: () => boolean;
  /** PLUS archives (QOTD + Daily Board) — PLUS or All-Access (U-2). */
  canArchives: () => boolean;
  /** The Diagnostic (Fire Inspector I Readiness Check — 66 Sprint) —
   *  pilot-path enrolment ONLY, route-level (Diagnostic Code
   *  Enforcement, Oct 26, 2026): no argument = any route's grant;
   *  an edition = that route's grant specifically. No bundle, PLUS
   *  term, or packet implies it. */
  canDiagnostic: (edition?: DiagnosticEdition) => boolean;
  /** The Gauge (adopted Oct 29, 2026) — the $29 self-serve
   *  diagnostic door for one exam track: the track's Gauge or its
   *  completion rung in hand, nothing else (lib/entitlements.ts
   *  canAccessGauge). */
  canGauge: (cert: CertSlug) => boolean;
  /** Field Mode (Run #5, Oct 27, 2026) — an issued field-mode grant
   *  ONLY: no bundle, PLUS term, packet, or diagnostic grant implies
   *  it (lib/entitlements.ts canFieldMode). */
  canFieldMode: () => boolean;
  /** Walk the Inspection (Oct 27, 2026): the scenario tier check —
   *  "member" scenarios are free to any signed-in account; further
   *  scenarios require PLUS or an inspector packet (lib/entitlements.ts
   *  canAccessInspectionScenario). */
  canInspection: (tier: "member" | "plus-or-owner") => boolean;
}

function decodeCookie<T>(raw: string | undefined): T | null {
  if (!raw) return null;
  try {
    const json = Buffer.from(raw, "base64url").toString("utf8");
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

/**
 * Cookie payloads are client-written in dev mode, so their SHAPE is never
 * trusted: valid base64url JSON that isn't the expected shape must degrade
 * to "no session / no entitlements", never throw inside the entitlement
 * predicates (a non-array pd_ent used to 500 /api/grade — Oct 17 audit).
 */
function decodeUser(raw: string | undefined): SessionUser | null {
  const value = decodeCookie<unknown>(raw);
  if (typeof value !== "object" || value === null) return null;
  const { id, email } = value as { id?: unknown; email?: unknown };
  if (typeof id !== "string" || typeof email !== "string") return null;
  return { id, email };
}

function decodeEntitlements(raw: string | undefined): Entitlement[] {
  const value = decodeCookie<unknown>(raw);
  if (!Array.isArray(value)) return [];
  return value.filter(
    (e): e is Entitlement =>
      typeof e === "object" &&
      e !== null &&
      typeof (e as { productSlug?: unknown }).productSlug === "string",
  );
}

/** The read's health, projected onto ServerAccess: the full
 *  EntitlementRead stays the read's contract; faces and routes need
 *  only the state + the failure class. */
function entitlementReadState(read: EntitlementRead): ServerAccess["entitlementRead"] {
  return read.status === "degraded"
    ? { status: "degraded", errorClass: read.errorClass }
    : { status: "ok" };
}

function buildAccess(
  user: SessionUser | null,
  entitlements: Entitlement[],
  transport: "cookie" | "bearer" | null = user ? "cookie" : null,
  entitlementRead: ServerAccess["entitlementRead"] = { status: "ok" },
): ServerAccess {
  return {
    user,
    transport,
    entitlements,
    entitlementRead,
    isPlus: isPlus(entitlements),
    canSystem: (cert) => canAccessSystem(entitlements, cert),
    canSim: () => canAccessSim(entitlements),
    canArchives: () => canAccessArchives(entitlements),
    canDiagnostic: (edition) => canAccessDiagnostic(entitlements, edition),
    canGauge: (cert) => canAccessGauge(entitlements, cert),
    canFieldMode: () => canFieldMode(entitlements),
    canInspection: (tier) => canAccessInspectionScenario(entitlements, tier),
  };
}

/**
 * A3 claim-heal trigger (Tier Funnel Check fix loop): the first
 * authenticated access checks after an account appears attach any
 * unmatched orders recorded under its email, so the entitlement read
 * below already includes them. Throttled per user per process (the
 * heal is idempotent; the throttle only bounds the scan), and fail-soft
 * — a heal error logs and the access check proceeds unhealed rather
 * than locking a payer out of what they already own.
 */
const claimAttempts = new Map<string, number>();
const CLAIM_THROTTLE_MS = 5 * 60 * 1000;

async function maybeClaimUnmatched(user: SessionUser): Promise<void> {
  const now = Date.now();
  if (now - (claimAttempts.get(user.id) ?? 0) < CLAIM_THROTTLE_MS) return;
  claimAttempts.set(user.id, now);
  try {
    await claimUnmatchedOrders(user);
  } catch (e) {
    console.error("[claim] unmatched-order heal failed:", e);
  }
}

/**
 * The mobile bearer branch's identity step: the Authorization
 * header's mobile token (exact minted shape only — a Supabase JWT
 * or any other bearer string parses to nothing here) resolved
 * against the token store. Any failure is a signed-out visitor.
 */
async function userFromMobileBearer(): Promise<SessionUser | null> {
  try {
    const token = parseBearerToken((await headers()).get("authorization"));
    if (!token) return null;
    return await resolveMobileToken(token);
  } catch {
    return null;
  }
}

export async function getServerAccess(): Promise<ServerAccess> {
  const jar = await cookies();

  if (supabaseConfigured()) {
    // Production: verify the mirrored Supabase access token with the Auth
    // server, then read entitlements from Postgres. Any failure — no
    // cookie, expired or forged token — is a signed-out visitor, and the
    // dev cookies below are never consulted in this mode.
    const token = jar.get(SB_TOKEN_COOKIE)?.value;
    if (token) {
      const user = await verifySupabaseAccessToken(token);
      if (user) {
        await maybeClaimUnmatched(user);
        const read = await listEntitlementsAdmin(user.id);
        return buildAccess(user, read.entitlements, "cookie", entitlementReadState(read));
      }
    }
    // Mobile bearer transport: only when the cookie path produced
    // nobody. Same identity source, same entitlement read — the
    // access shape is the cookie session's, by construction.
    const bearerUser = await userFromMobileBearer();
    if (!bearerUser) return buildAccess(null, []);
    await maybeClaimUnmatched(bearerUser);
    const read = await listEntitlementsAdmin(bearerUser.id);
    return buildAccess(bearerUser, read.entitlements, "bearer", entitlementReadState(read));
  }

  const user = decodeUser(jar.get(SESSION_COOKIE)?.value);
  // Dev mode: entitlements ride the cookie, but the claim-heal still runs
  // against the server file store (the mirror the webhook resolves
  // against), so an unmatched dev order attaches on the buyer's first
  // signed-in access check — the rehearsal of the production behavior.
  if (user) {
    await maybeClaimUnmatched(user);
    const entitlements = decodeEntitlements(jar.get(ENTITLEMENTS_COOKIE)?.value);
    return buildAccess(user, entitlements);
  }
  // Mobile bearer transport (dev face): only when the cookie path
  // produced nobody. Entitlements come from the server file store —
  // the same rows the webhook grants into — never from a
  // client-written cookie, so the shape matches the cookie
  // transport's wherever the pd_ent mirror is faithful (in
  // production both transports read the one Postgres source).
  const bearerUser = await userFromMobileBearer();
  if (bearerUser) {
    await maybeClaimUnmatched(bearerUser);
    const entitlements = await new DevFileStore().listEntitlements(bearerUser.id);
    return buildAccess(bearerUser, entitlements, "bearer");
  }
  const entitlements = decodeEntitlements(jar.get(ENTITLEMENTS_COOKIE)?.value);
  return buildAccess(null, entitlements);
}
