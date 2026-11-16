import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { listAttempts } from "@/lib/attempts.server";
import {
  pickTeenInput,
  screenBand,
  validBirthMonthYear,
} from "@/lib/teen-account";
import {
  cancelTeenClosingByManage,
  closeTeenAccountByManage,
  confirmTeenSelfConversion,
  correctTeenDisplayName,
  exportTeenRecord,
  exportTeenSelfRecord,
  getTeenManageView,
  getTeenSelfView,
  getTeenState,
  issueTeenActionToken,
  logTeenPurchaseBlock,
  requestTeenSelfConfirm,
  requestTeenSelfDeletion,
  startTeenNotification,
  type TeenAttemptsReader,
} from "@/lib/teen-account.server";

/**
 * The teen account seam (Nov 1, 2026; recalibrated the same day)
 * — the ONE route every teen account act passes through. Spec of
 * record: files/Teen Account Model - Spec (Design Phase,
 * Assembly Draft) - 2026-11-01.md.
 *
 * Discipline held here:
 *  · The body is read through pickTeenInput's whitelist: per
 *    action, only the named fields survive. A birth DAY, a phone,
 *    a school, a document — dropped at this door, never stored,
 *    never echoed, never logged (§2's minimum, at the boundary).
 *  · start-notification authenticates through getServerAccess
 *    (the estate's seam) and binds the SESSION's account — a
 *    client cannot name another account to bind. The band is
 *    RE-DERIVED here from the declared month+year: only a teen
 *    derivation opens the notification record; an adult
 *    derivation is refused and the datum is discarded, exactly
 *    as the screen routes it client-side (§3.0). The route is
 *    the screen's server twin. The account it binds is LIVE
 *    already — this act tells the parent, it does not gate the
 *    teen (Eric's recalibration, Nov 1, 2026).
 *  · Parent actions authenticate by the single-purpose manage
 *    token — hash only, server-side. Responses carry the
 *    parent's own view; no response ever contains a token hash
 *    or another family's data.
 *  · ANNEX #12 (Nov 1, 2026): the manage credential alone no
 *    longer exports or closes — those acts carry a FRESH
 *    action token (request-action-token issues it to the
 *    parent's email of record; the act redeems it, once, for
 *    its one scope). The closing act schedules the deletion
 *    (the recovery window); the sweep executes it through the
 *    estate's ONE deletion path, and the teen's own deletion
 *    runs that same path from their profile — this route never
 *    deletes an account itself.
 *  · The teen's own acts (self-*) authenticate by the SESSION
 *    and bind the session's account, exactly as
 *    start-notification does; a client cannot name another
 *    account to act on.
 *  · The model's clocks (conversion · retention) run through
 *    sweepTeenAccounts — driven by the harness today; its
 *    production invocation (the sitting's cron wiring) calls
 *    the same function behind the estate's internal-route
 *    discipline when the sitting seats it. It is deliberately
 *    NOT an action on this public route.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The export's attempts read: the estate's attempts store,
 *  keyed to the account the export names — injected into the
 *  teen module's export acts so that module never grows a
 *  second read of another store's rows. */
const readAttempts: TeenAttemptsReader = async (accountId, email) => {
  try {
    return await listAttempts({ id: accountId, email });
  } catch {
    return [];
  }
};

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const raw = (body ?? {}) as Record<string, unknown>;
  const picked = pickTeenInput(typeof raw.action === "string" ? raw.action : "", raw);
  if (!picked) {
    return NextResponse.json({ error: "Unknown teen-account action." }, { status: 400 });
  }
  const { action, fields } = picked;
  const baseUrl = new URL(request.url).origin;

  switch (action) {
    case "start-notification": {
      const access = await getServerAccess();
      if (!access.user) {
        return NextResponse.json({ error: "Sign in required." }, { status: 401 });
      }
      const parentEmail = (fields.parentEmail ?? "").trim().toLowerCase();
      if (!EMAIL_RE.test(parentEmail) || parentEmail.length > 254) {
        return NextResponse.json({ error: "A valid parent email is required." }, { status: 400 });
      }
      const birthMonth = Number(fields.birthMonth);
      const birthYear = Number(fields.birthYear);
      const now = new Date();
      if (!validBirthMonthYear(birthMonth, birthYear, now)) {
        return NextResponse.json({ error: "A valid birth month and year are required." }, { status: 400 });
      }
      // The server re-derives the band: only a teen derivation
      // binds. Anything else is refused WITHOUT retaining the
      // datum (the adult route's discard, enforced server-side).
      if (screenBand(birthMonth, birthYear, now) !== "teen") {
        return NextResponse.json({ ok: false, state: "not-a-teen-band" }, { status: 400 });
      }
      const result = await startTeenNotification({
        accountId: access.user.id,
        teenEmail: access.user.email,
        parentEmail,
        birthMonth,
        birthYear,
        baseUrl,
      });
      return NextResponse.json({ ok: true, state: result.state });
    }

    case "manage-view": {
      const manageToken = fields.manageToken ?? "";
      if (!manageToken) {
        return NextResponse.json({ error: "A manage credential is required." }, { status: 400 });
      }
      const view = await getTeenManageView(manageToken);
      if (!view) {
        return NextResponse.json({ ok: false, state: "unknown" }, { status: 404 });
      }
      return NextResponse.json({ ok: true, view });
    }

    case "request-action-token": {
      const manageToken = fields.manageToken ?? "";
      if (!manageToken) {
        return NextResponse.json({ error: "A manage credential is required." }, { status: 400 });
      }
      const scope = fields.scope ?? "";
      if (scope !== "export" && scope !== "close-account") {
        return NextResponse.json({ error: "Unknown verification scope." }, { status: 400 });
      }
      const result = await issueTeenActionToken({ manageToken, scope, baseUrl });
      return NextResponse.json(
        { ok: result.state === "sent", state: result.state },
        { status: result.state === "unauthorized" ? 401 : 200 },
      );
    }

    case "manage-export": {
      const manageToken = fields.manageToken ?? "";
      if (!manageToken) {
        return NextResponse.json({ error: "A manage credential is required." }, { status: 400 });
      }
      const actionToken = fields.actionToken ?? "";
      if (!actionToken) {
        // ANNEX #12 limb (1): the manage link alone exports
        // nothing — the verification step comes first.
        return NextResponse.json(
          { ok: false, state: "verification-required" },
          { status: 403 },
        );
      }
      const result = await exportTeenRecord(manageToken, actionToken, readAttempts);
      if (result.state !== "exported") {
        return NextResponse.json(
          { ok: false, state: result.state },
          { status: result.state === "unauthorized" ? 404 : 403 },
        );
      }
      return NextResponse.json({ ok: true, record: result.record });
    }

    case "revoke": {
      const manageToken = fields.manageToken ?? "";
      if (!manageToken) {
        return NextResponse.json({ error: "A manage credential is required." }, { status: 400 });
      }
      const actionToken = fields.actionToken ?? "";
      if (!actionToken) {
        return NextResponse.json(
          { ok: false, state: "verification-required" },
          { status: 403 },
        );
      }
      const result = await closeTeenAccountByManage(manageToken, actionToken);
      return NextResponse.json(
        {
          ok: result.state === "closing-scheduled",
          state: result.state,
          ...(result.state === "closing-scheduled"
            ? { deletionDueAt: result.deletionDueAt }
            : {}),
        },
        { status: result.state === "unauthorized" ? 401 : 200 },
      );
    }

    case "cancel-close": {
      const manageToken = fields.manageToken ?? "";
      if (!manageToken) {
        return NextResponse.json({ error: "A manage credential is required." }, { status: 400 });
      }
      const result = await cancelTeenClosingByManage(manageToken);
      return NextResponse.json(
        { ok: result.state === "cancelled", state: result.state },
        { status: result.state === "unauthorized" ? 401 : 200 },
      );
    }

    case "self-view": {
      const access = await getServerAccess();
      if (!access.user) {
        return NextResponse.json({ error: "Sign in required." }, { status: 401 });
      }
      const view = await getTeenSelfView(access.user.id);
      if (!view) {
        return NextResponse.json({ ok: false, state: "not-teen" }, { status: 404 });
      }
      return NextResponse.json({ ok: true, view });
    }

    case "self-export": {
      const access = await getServerAccess();
      if (!access.user) {
        return NextResponse.json({ error: "Sign in required." }, { status: 401 });
      }
      const result = await exportTeenSelfRecord(access.user.id, readAttempts);
      if (result.state !== "exported") {
        return NextResponse.json({ ok: false, state: result.state }, { status: 403 });
      }
      return NextResponse.json({ ok: true, record: result.record });
    }

    case "self-correct": {
      const access = await getServerAccess();
      if (!access.user) {
        return NextResponse.json({ error: "Sign in required." }, { status: 401 });
      }
      const result = await correctTeenDisplayName(access.user.id, fields.displayName ?? "");
      return NextResponse.json(
        { ok: result.state === "corrected", state: result.state },
        { status: result.state === "invalid" ? 400 : 200 },
      );
    }

    case "self-request-deletion": {
      const access = await getServerAccess();
      if (!access.user) {
        return NextResponse.json({ error: "Sign in required." }, { status: 401 });
      }
      const result = await requestTeenSelfDeletion(access.user.id);
      return NextResponse.json({
        ok: result.state === "requested" || result.state === "already-open",
        state: result.state,
      });
    }

    case "self-confirm-request": {
      const access = await getServerAccess();
      if (!access.user) {
        return NextResponse.json({ error: "Sign in required." }, { status: 401 });
      }
      const result = await requestTeenSelfConfirm(access.user.id, baseUrl);
      return NextResponse.json({ ok: result.state === "sent", state: result.state });
    }

    case "self-confirm": {
      const access = await getServerAccess();
      if (!access.user) {
        return NextResponse.json({ error: "Sign in required." }, { status: 401 });
      }
      const result = await confirmTeenSelfConversion(
        access.user.id,
        fields.actionToken ?? "",
        fields.attestation ?? "",
      );
      return NextResponse.json({
        ok: result.state === "converted",
        state: result.state,
      });
    }

    case "purchase-blocked": {
      const access = await getServerAccess();
      if (!access.user) {
        return NextResponse.json({ error: "Sign in required." }, { status: 401 });
      }
      // The server re-derives: a block is logged only when the
      // session's account truly is teen-kind — a standard
      // account's client cannot mint log noise (§5's audit log
      // stays a fence record, not a suggestion box).
      if (access.kind === "standard") {
        return NextResponse.json({ ok: false, state: "not-teen" }, { status: 400 });
      }
      const surface = (fields.surface ?? "").slice(0, 120) || "unknown";
      await logTeenPurchaseBlock(access.user.id, surface);
      return NextResponse.json({ ok: true, state: "logged" });
    }
  }
}

/** The model's state for the signed-in account (the signup/login
 *  clients read kind from here). Identity comes from the session
 *  only. */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ ok: false, state: "signed-out" }, { status: 401 });
  }
  const state = await getTeenState(access.user.id);
  return NextResponse.json({
    ok: true,
    kind: state.kind,
    notificationStatus: state.notificationStatus,
  });
}
