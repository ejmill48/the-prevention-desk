import { NextResponse } from "next/server";
import { GATE_COOKIE, gateToken, constantTimeEqual } from "@/lib/gate";
import { recordAuthEvent } from "@/lib/observability.server";
import { safeNext } from "@/lib/returnTo";
import { clientIp, createRateLimiter } from "@/lib/rate-limit.server";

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
 *
 * Inc238 (rate-limit posture census — this route was the estate's
 * highest-value residual: a password check with no attempt limiter):
 * attempts ride the shared in-memory limiter
 * (lib/rate-limit.server.ts, extracted from launch-list) at two
 * grains — per-IP and global. Limits, reasoned against the
 * launch-list precedent (5 / 10 min for a one-shot signup): per-IP
 * 10 / 10 min is twice that, because mistyping a password is
 * legitimate and the gate cookie then lasts 30 days, so no honest
 * tester needs more; global 100 / 10 min bounds distributed
 * guessing across IPs to 600 attempts/hour/instance while staying
 * far above the closure-era tester pool's honest volume. Every
 * attempt counts, success included (the hit is recorded before the
 * compare, synchronously, so a parallel flood cannot slip between
 * check and record). Over either limit the answer is the SAME
 * pretend-generic failure as a wrong password — same 303, same
 * e=1 flag, same copy, no oracle, no Retry-After — and the
 * constant-time compare still runs and is discarded, so timing
 * does not distinguish limited from wrong either; even the correct
 * password is refused until the window drains. The durable attempt
 * log is unchanged: every attempt, limited included, records the
 * same event/outcome/reason derivation as before. Residual, named:
 * counters are in-memory per instance (a multi-instance deploy
 * multiplies both limits, a restart resets them); a
 * durable/shared-store counter is the relaunch shape decision.
 */
const gateIpLimiter = createRateLimiter({ limit: 10, windowMs: 10 * 60 * 1000 });
const gateGlobalLimiter = createRateLimiter({ limit: 100, windowMs: 10 * 60 * 1000 });
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const password = String(form?.get("password") ?? "");
  const nextRaw = String(form?.get("next") ?? "/");
  // Inc236: safeNext also rejects backslash tricks ("/\evil.com"
  // resolves off-site via new URL); fallback "/" preserved exactly.
  const next = safeNext(nextRaw) ?? "/";

  const configured = process.env.GATE_PASSWORD ?? "";
  const back = new URL(next, request.url);
  back.searchParams.delete("e");

  // Inc238: record the attempt at both grains before the compare.
  // Both hits always record (the global cap counts every attempt,
  // including ones the per-IP cap already refuses).
  const ipLimited = gateIpLimiter.hit(clientIp(request.headers));
  const globalLimited = gateGlobalLimiter.hit("global");
  const limited = ipLimited || globalLimited;

  let ok = false;
  if (configured && password) {
    const [presented, expected] = await Promise.all([
      gateToken(password),
      gateToken(configured),
    ]);
    // The compare runs even when limited (timing parity); its result
    // is discarded — limited is refused exactly like wrong.
    ok = constantTimeEqual(presented, expected) && !limited;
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
