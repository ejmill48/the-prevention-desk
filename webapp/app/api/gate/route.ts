import { NextResponse } from "next/server";
import { GATE_COOKIE, gateToken, constantTimeEqual } from "@/lib/gate";

/**
 * POST /api/gate — the gate page's form target (gated soft launch,
 * Oct 19, 2026). Exempt from the proxy gate by path; this handler is the
 * only way in. Compares the submitted password against GATE_PASSWORD by
 * comparing derived HMAC tokens in constant time, then sets the gate
 * cookie (token only — never the password) and bounces back to the page
 * the visitor originally asked for. A wrong password bounces back to the
 * same page with a generic try-again flag; no detail about the failure
 * is ever returned.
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
