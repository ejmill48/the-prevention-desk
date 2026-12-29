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
import { editionYearFor } from "./editions";
import type { DiagnosticEdition } from "./entitlements";
import type { CertSlug } from "./types";
import { ENTITLEMENTS_COOKIE, SB_TOKEN_COOKIE, SESSION_COOKIE } from "./cookies";
import { supabaseConfigured } from "./auth.supabase";
import { devRoutesEnabled } from "./devroutes";
import { claimUnmatchedOrders, DevFileStore, giftRefundedOrderIds } from "./store.server";
import {
  listEntitlementsAdmin,
  verifySupabaseAccessToken,
  type EntitlementRead,
} from "./supabase.server";
import { parseBearerToken, resolveMobileToken } from "./mobile-tokens.server";
import { getTeenState } from "./teen-account.server";
import type { AccountKind } from "./teen-account";

/**
 * THE server-side access seam. Paid pages call getServerAccess() and refuse
 * (upsell, no question data) when the check fails — enforcement happens here,
 * on the server, never by hiding UI.
 *
 * Dev mode (Supabase unconfigured AND PD_DEV_ROUTES=1 — Inc237
 * fail-closed cure): identity + entitlements arrive in the pd_session /
 * pd_ent cookies the dev auth actions set after login / simulated
 * purchase. Unconfigured WITHOUT the flag is the "closed" posture:
 * signed out, the dev cookies and the dev bearer store are never
 * consulted, so a deployment that loses its Supabase env fails closed
 * instead of trusting client-written identity/entitlement cookies
 * (lib/devroutes.ts resolveAuthMode decides the posture for client
 * and server alike).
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
  /** Teen account model (Nov 1, 2026; spec §1, as recalibrated
   *  the same day): the account's DERIVED kind — "standard" for
   *  every pre-model and standard-route account; "teen" while a
   *  teen notification record stands live (the account is live
   *  at signup; the parent's notification gates nothing) and the
   *  conversion month has not arrived; "suspended" after
   *  revocation/closure. For suspended the entitlement set below
   *  is EMPTIED at this seam — the fence every predicate
   *  inherits — and checkout, the Clarity gate, and the
   *  claim-heal all read this kind. A teen kind receives the
   *  free layer + whatever an adult's purchase or grant has
   *  attached (§5's invariant, enforced by the purchase fence,
   *  not by emptying this set). The read is fail-soft: a
   *  teen-store failure logs and derives standard rather than
   *  breaking the estate's access seam (the model's tables land
   *  with migration 0062 at the sitting; before they exist there
   *  are no teen accounts to fence). */
  kind: AccountKind;
  /** Which transport established the identity: the cookie session,
   *  the mobile bearer token, or null when signed out. The access
   *  predicates never read it — it exists so the one surface that
   *  must distinguish transports (the token exchange, which a
   *  bearer may not use to mint) can. */
  transport: "cookie" | "bearer" | null;
  entitlements: Entitlement[];
  /** The member's purchased code year for an inspector track
   *  (lib/editions.ts editionYearFor over the entitlement set):
   *  the year-edition resolution the draw faces thread into the
   *  bank layer (lib/questions.ts bankFor / bankForMode /
   *  examRoster). Undefined = no edition held; every draw then
   *  resolves to the standing (2021) bank, exactly as before the
   *  wiring build. */
  editionYearFor: (cert: CertSlug) => 2021 | 2024 | undefined;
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
  /** CX tranche 3h H1 (Dec 29, 2026): the session check's own
   *  health, distinct from the entitlement read above. "ok" — the
   *  check ran and its answer stands (a verified user, or genuinely
   *  no session presented). "failed" — a session WAS presented
   *  (mirrored token / mobile bearer / dev session cookie) and could
   *  not be verified: user is null and every predicate fails closed
   *  exactly as signed-out, but faces must NOT present it as
   *  signed-out — a failed check wearing the join/upsell/refusal
   *  ask is the harm H1 cures. Grant/deny semantics do not move:
   *  failed grants nothing, it only names itself. */
  accessCheck:
    | { status: "ok" }
    | { status: "failed"; errorClass: string };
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
  kind: AccountKind = "standard",
  accessCheck: ServerAccess["accessCheck"] = { status: "ok" },
): ServerAccess {
  // The year-edition resolution (lib/editions.ts) is computed
  // over the EFFECTIVE set below, so a suspended account
  // (emptied at the seam) resolves no edition — the fence covers
  // the editions exactly as it covers the predicates.
  // The teen fence at the seam: a SUSPENDED account's predicates
  // all read an EMPTY set — its rows are falling with its
  // closure (§4). A teen account reads its true set: the free
  // layer is computed from it by the predicates, and paid rows
  // exist on it only where an adult attached them (§5).
  const effective = kind === "suspended" ? [] : entitlements;
  return {
    user,
    kind,
    transport,
    entitlements: effective,
    editionYearFor: (cert) => editionYearFor(effective, cert),
    entitlementRead,
    accessCheck,
    isPlus: isPlus(effective),
    canSystem: (cert) => canAccessSystem(effective, cert),
    canSim: () => canAccessSim(effective),
    canArchives: () => canAccessArchives(effective),
    canDiagnostic: (edition) => canAccessDiagnostic(effective, edition),
    canGauge: (cert) => canAccessGauge(effective, cert),
    canFieldMode: () => canFieldMode(effective),
    canInspection: (tier) => canAccessInspectionScenario(effective, tier),
  };
}

/** The derived kind for a signed-in user (teen model, §1).
 *  Fail-soft by design — see the ServerAccess.kind note. */
async function kindFor(user: SessionUser | null): Promise<AccountKind> {
  if (!user) return "standard";
  try {
    const state = await getTeenState(user.id);
    return state.kind;
  } catch (e) {
    console.error("[teen] kind derivation failed (fail-soft to standard):", e);
    return "standard";
  }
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

async function maybeClaimUnmatched(user: SessionUser, kind: AccountKind): Promise<void> {
  // Teen fence (spec §5): an order placed under a teen account's
  // email NEVER attaches to it. A non-standard kind skips the
  // heal entirely — the order stays unmatched, which is the
  // refund/review queue's input (QA §10(ii): no entitlement
  // lands, the order queues, the parent is notified).
  if (kind !== "standard") return;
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

/**
 * GIFT REFUND LOCKOUT — the read-side application (lib/gifts.ts
 * carries the law; built Nov 5, 2026 on the Panel Skeptic Q3
 * charge): drop entitlements bound to a GIFT order that stands
 * refunded or disputed, decided from the order row's own standing
 * state (giftRefundedOrderIds). This is the second line behind
 * revokeForOrder's expiry at refund time: if that expiry ever
 * missed its rows, the refunded gift still confers no access at
 * any later read. Gift-scoped — non-gift entitlements pass through
 * untouched, in order, the same array when nothing locks. Fail-
 * soft: a lockout read failure logs and proceeds unfiltered (the
 * expiry already ran; a degraded filter must never lock a payer
 * out of what they own).
 */
async function applyGiftRefundLockout(entitlements: Entitlement[]): Promise<Entitlement[]> {
  const orderIds = entitlements
    .map((e) => e.orderId)
    .filter((id): id is string => typeof id === "string" && id.length > 0);
  if (orderIds.length === 0) return entitlements;
  try {
    const locked = await giftRefundedOrderIds(orderIds);
    if (locked.size === 0) return entitlements;
    const kept = entitlements.filter((e) => !(e.orderId && locked.has(e.orderId)));
    console.log(
      `[gift-lockout] read-side lockout dropped ${entitlements.length - kept.length} entitlement(s) bound to refunded/disputed gift order(s)`,
    );
    return kept;
  } catch (e) {
    console.error(
      `[gift-lockout] read-side lockout failed: ${e instanceof Error ? e.message : String(e)} — proceeding unfiltered (the revoke's expiry stands as the defense)`,
    );
    return entitlements;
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
        const kind = await kindFor(user);
        await maybeClaimUnmatched(user, kind);
        const read = await listEntitlementsAdmin(user.id);
        return buildAccess(user, await applyGiftRefundLockout(read.entitlements), "cookie", entitlementReadState(read), kind);
      }
    }
    // Mobile bearer transport: only when the cookie path produced
    // nobody. Same identity source, same entitlement read — the
    // access shape is the cookie session's, by construction.
    const bearerUser = await userFromMobileBearer();
    if (!bearerUser) {
      // H1: a presented-but-unverified session is a FAILED check,
      // never a signed-out visitor. No token and no bearer presented
      // is genuinely signed out and keeps the ok state.
      const bearerPresented = parseBearerToken((await headers()).get("authorization")) !== null;
      return token || bearerPresented
        ? buildAccess(null, [], null, { status: "ok" }, "standard", {
            status: "failed",
            errorClass: "session_unverified",
          })
        : buildAccess(null, []);
    }
    const bearerKind = await kindFor(bearerUser);
    await maybeClaimUnmatched(bearerUser, bearerKind);
    const read = await listEntitlementsAdmin(bearerUser.id);
    return buildAccess(bearerUser, await applyGiftRefundLockout(read.entitlements), "bearer", entitlementReadState(read), bearerKind);
  }

  // Inc237 fail-closed: Supabase unconfigured and the explicit dev
  // flag absent — the closed posture. The pd_session / pd_ent cookies
  // are NOT decoded and the dev bearer store is NOT consulted; every
  // request is a signed-out visitor with no entitlements, whatever
  // cookies it carries. Dev trust exists only behind PD_DEV_ROUTES=1
  // (local dev + the audit batteries' server envs).
  if (!devRoutesEnabled()) return buildAccess(null, []);

  const user = decodeUser(jar.get(SESSION_COOKIE)?.value);
  // Dev mode: entitlements ride the cookie, but the claim-heal still runs
  // against the server file store (the mirror the webhook resolves
  // against), so an unmatched dev order attaches on the buyer's first
  // signed-in access check — the rehearsal of the production behavior.
  if (user) {
    const kind = await kindFor(user);
    await maybeClaimUnmatched(user, kind);
    const entitlements = decodeEntitlements(jar.get(ENTITLEMENTS_COOKIE)?.value);
    return buildAccess(user, entitlements, "cookie", { status: "ok" }, kind);
  }
  // Mobile bearer transport (dev face): only when the cookie path
  // produced nobody. Entitlements come from the server file store —
  // the same rows the webhook grants into — never from a
  // client-written cookie, so the shape matches the cookie
  // transport's wherever the pd_ent mirror is faithful (in
  // production both transports read the one Postgres source).
  const bearerUser = await userFromMobileBearer();
  if (bearerUser) {
    const kind = await kindFor(bearerUser);
    await maybeClaimUnmatched(bearerUser, kind);
    const entitlements = await new DevFileStore().listEntitlements(bearerUser.id);
    return buildAccess(bearerUser, await applyGiftRefundLockout(entitlements), "bearer", { status: "ok" }, kind);
  }
  const entitlements = decodeEntitlements(jar.get(ENTITLEMENTS_COOKIE)?.value);
  // H1 (dev face): a session cookie was presented but did not decode
  // to a session — a failed check, not a signed-out visitor.
  if (jar.get(SESSION_COOKIE)?.value) {
    return buildAccess(null, entitlements, null, { status: "ok" }, "standard", {
      status: "failed",
      errorClass: "session_unverified",
    });
  }
  return buildAccess(null, entitlements);
}
