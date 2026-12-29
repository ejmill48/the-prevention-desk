import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { pickConsentInput } from "@/lib/kids-consent";
import {
  affirmAccountConsent,
  confirmEmailConsent,
  getAccountConsent,
  getManageConsent,
  issueReceiptFor,
  revokeConsent,
  startEmailConsent,
  validateReceipt,
} from "@/lib/kids-consent.server";

/**
 * The Junior Fire Academy consent seam (Stage 2, Oct 26, 2026) —
 * the ONE route every consent act passes through.
 *
 * Discipline held here:
 *  · The body is read through pickConsentInput's whitelist: per
 *    action, only the named fields survive. A client that sends a
 *    child's name, a band, a birth date, or anything else has it
 *    dropped at this door — never stored, never echoed, never
 *    logged (the exclusion list, enforced at the boundary).
 *  · The band is never a field on any action. The flow's band
 *    selection (design §3.2 step 2) is device-local and is never
 *    transmitted; this route could not accept one if it tried.
 *  · Account actions authenticate through getServerAccess (the
 *    estate's seam: verified Supabase token in production, the dev
 *    session in dev). Email actions authenticate by the single-use
 *    token or the manage credential — hashes only, server-side.
 *  · Responses carry the parent's own view + a receipt payload of
 *    exactly {id · scope · notice version · issue date}. No
 *    response ever contains a token hash or another parent's data.
 *  · start-email answers identically whether the address is new,
 *    pending, capped, or already consented — the response is never
 *    an oracle for who has or hasn't consented.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const raw = (body ?? {}) as Record<string, unknown>;
  const picked = pickConsentInput(typeof raw.action === "string" ? raw.action : "", raw);
  if (!picked) {
    return NextResponse.json({ error: "Unknown consent action." }, { status: 400 });
  }
  const { action, fields } = picked;
  const baseUrl = new URL(request.url).origin;

  switch (action) {
    case "start-email": {
      const email = (fields.email ?? "").trim().toLowerCase();
      if (!EMAIL_RE.test(email) || email.length > 254) {
        return NextResponse.json({ error: "A valid email address is required." }, { status: 400 });
      }
      await startEmailConsent(email, baseUrl);
      // One answer for every state (pending / resent / capped /
      // already-active): the parent checks their inbox; the route
      // never confirms or denies an address's consent state.
      return NextResponse.json({ ok: true, state: "check-inbox" });
    }

    case "confirm": {
      const token = fields.token ?? "";
      if (token.length < 20 || token.length > 200) {
        return NextResponse.json({ ok: false, state: "invalid" }, { status: 400 });
      }
      const result = await confirmEmailConsent(token);
      if (result.state !== "confirmed") {
        return NextResponse.json({ ok: false, state: result.state }, { status: 400 });
      }
      return NextResponse.json({ ok: true, state: "confirmed", view: result.view, receipt: result.receipt });
    }

    case "affirm": {
      const access = await getServerAccess();
      if (!access.user) {
        return NextResponse.json({ error: "Sign in required." }, { status: 401 });
      }
      const result = await affirmAccountConsent({ id: access.user.id, email: access.user.email });
      return NextResponse.json({ ok: true, state: result.state, view: result.view, receipt: result.receipt });
    }

    case "my-consent": {
      const access = await getServerAccess();
      if (!access.user) {
        return NextResponse.json({ error: "Sign in required." }, { status: 401 });
      }
      const view = await getAccountConsent(access.user.id);
      return NextResponse.json({ ok: true, view });
    }

    case "manage-view": {
      const manageToken = fields.manageToken ?? "";
      if (!manageToken) {
        return NextResponse.json({ error: "A manage credential is required." }, { status: 400 });
      }
      const view = await getManageConsent(manageToken);
      if (!view) {
        return NextResponse.json({ ok: false, state: "unknown" }, { status: 404 });
      }
      return NextResponse.json({ ok: true, view });
    }

    case "issue-receipt": {
      // A further device for a live consent: the parent re-proves
      // themselves by session or by manage credential.
      if (fields.manageToken) {
        const result = await issueReceiptFor({ kind: "manage", manageToken: fields.manageToken });
        return NextResponse.json({ ok: result.state === "issued", ...result }, { status: result.state === "issued" ? 200 : 400 });
      }
      const access = await getServerAccess();
      if (!access.user) {
        return NextResponse.json({ error: "Sign in required." }, { status: 401 });
      }
      const result = await issueReceiptFor({ kind: "account", userId: access.user.id });
      return NextResponse.json({ ok: result.state === "issued", ...result }, { status: result.state === "issued" ? 200 : 400 });
    }

    case "validate-receipt": {
      const token = fields.receiptToken ?? "";
      if (!token) {
        return NextResponse.json({ state: "unknown", canCreateProfiles: false });
      }
      const validation = await validateReceipt(token);
      return NextResponse.json(validation);
    }

    case "revoke": {
      if (fields.manageToken) {
        const result = await revokeConsent({ kind: "manage", manageToken: fields.manageToken });
        return NextResponse.json(
          { ok: result.state === "revoked", state: result.state },
          { status: result.state === "unauthorized" ? 401 : 200 },
        );
      }
      const access = await getServerAccess();
      if (!access.user) {
        return NextResponse.json({ error: "Sign in required." }, { status: 401 });
      }
      const result = await revokeConsent({ kind: "account", userId: access.user.id });
      return NextResponse.json(
        { ok: result.state === "revoked", state: result.state },
        { status: result.state === "unauthorized" ? 401 : 200 },
      );
    }
  }
}
