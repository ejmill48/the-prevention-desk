import { NextResponse } from "next/server";
import { GATE_COOKIE, gateToken, constantTimeEqual } from "@/lib/gate";
import { recordAuthEvent } from "@/lib/observability.server";

/**
 * POST /api/gate — the gate page's form target (gated soft launch,
 * Oct 19, 2026). Exempt from the proxy gate by path; this handler is the
 * only way in. Compares the submitted password against GATE_PASSWORD by
 * comparing derived HMAC tokens in constant time, then sets the gate
 * cookie (token only — never the password) and bounces back to the page
 * the visitor originally asked for. A wrong password bounces back to the
 * same page with a generic try-again flag; no detail about the failure
 * is ever returned.
 *
 * S-6/S-7 (Remediation, Oct 22, 2026): every attempt — success and
 * failure alike — leaves a durable auth_events row through the
 * observability seam. The row carries the outcome ONLY: never the
 * submitted password, never the configured one, never a token.
 * Recording never throws, so a failed write can never change the
 * gate's answer.
 */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const password = String(form?.get("password") ?? "");
  const nextRaw = String(form?.get("next") ?? "/");
  const next =
    nextRaw.startsWith("/") && !nextRaw.startsWith("//") ? nextRaw : "/";

  const configured = process.env.GATE_PASSWORD ?? "";
  const back = new URL(next, request.url);
  back.searchParams.delete("e");

  let ok = false;
  if (configured && password) {
    const [presented, expected] = await Promise.all([
      gateToken(password),
      gateToken(configured),
    ]);
    ok = constantTimeEqual(presented, expected);
  }

  await recordAuthEvent({
    event: "gate-attempt",
    outcome: ok ? "success" : "failure",
    // Distinguishes a mistyped password from a gate that was never
    // configured (the sitting's own misconfiguration signal) — the
    // password itself is never a reason.
    reason: ok ? null : configured ? "bad_password" : "gate_not_configured",
  });

  if (!ok) {
    back.searchParams.set("e", "1");
    return NextResponse.redirect(back, 303);
  }

  const response = NextResponse.redirect(back, 303);
  response.cookies.set(GATE_COOKIE, await gateToken(configured), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days — testers don't retype daily
  });
  return response;
}
