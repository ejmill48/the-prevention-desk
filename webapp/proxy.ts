import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { GATE_COOKIE, gateCookieValid } from "@/lib/gate";

/**
 * Site-wide password gate — gated soft launch (Eric's ruling, Oct 19, 2026).
 *
 * Until a visitor presents the gate cookie (set by POST /api/gate after a
 * correct password), EVERY route serves only the holding page below: no site
 * content, no commerce, no links. The password lives in GATE_PASSWORD;
 * the cookie carries an HMAC token derived from it (see lib/gate.ts).
 *
 * Kill switch: set GATE_ENABLED=0 (any of 0/false/off) and the gate drops
 * with no redeploy — that is how the launch sitting takes it down.
 * Fail closed: gate enabled but GATE_PASSWORD unset => everyone stays out.
 *
 * Exempt by design: /.well-known/* (Android asset links must stay publicly
 * reachable for Google Play) and /api/gate itself (the way in).
 * Everything else is gated — pages, /app, content APIs, sitemap, robots.
 *
 * While the gate is up, every response it touches carries
 * X-Robots-Tag: noindex, nofollow, gate page and behind-gate pages alike.
 */

const NOINDEX = "noindex, nofollow";

function gateEnabled(): boolean {
  const v = (process.env.GATE_ENABLED ?? "1").trim().toLowerCase();
  return v !== "0" && v !== "false" && v !== "off";
}

function isExempt(pathname: string): boolean {
  return pathname.startsWith("/.well-known/") || pathname === "/api/gate";
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function gatePage(nextPath: string, showError: boolean): string {
  const next = escapeAttr(nextPath);
  const error = showError
    ? `<p class="err" role="alert">That password didn&rsquo;t work. Check it and try again.</p>`
    : "";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>The Prevention Desk</title>
<style>
  :root { color-scheme: light; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: "Inter", Arial, sans-serif; background: #e8ecf0; color: #3e4854; line-height: 1.6; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px 16px; }
  .card { background: #ffffff; border: 1px solid #c9d2db; border-top: 6px solid #b3271e; border-radius: 10px; max-width: 430px; width: 100%; padding: 36px 30px 30px; text-align: center; box-shadow: 0 10px 34px rgba(16,19,22,.14); }
  .lockup { margin-bottom: 4px; }
  .gate-mark { display: block; margin: 0 auto 12px; }
  .wordmark { font-family: "Archivo", Arial, sans-serif; font-weight: 800; letter-spacing: 3px; font-size: 1.02rem; color: #20262d; text-transform: uppercase; }
  .lockup-rule { width: 56px; height: 4px; border-radius: 2px; background: #b3271e; margin: 12px auto 0; }
  h1 { font-family: "Archivo", Arial, sans-serif; color: #20262d; font-size: 1.55rem; line-height: 1.25; margin: 20px 0 10px; }
  .plain { font-size: 1rem; margin-bottom: 22px; }
  .err { color: #8c1d15; font-weight: 600; font-size: .95rem; margin-bottom: 14px; }
  form { text-align: left; }
  label { display: block; font-weight: 600; color: #20262d; font-size: .95rem; margin-bottom: 6px; }
  input[type="password"] { width: 100%; min-height: 48px; border: 1.5px solid #c9d2db; border-radius: 6px; padding: 10px 12px; font-size: 1rem; color: #20262d; background: #ffffff; }
  input[type="password"]:focus { outline: 3px solid #b3271e; outline-offset: 1px; border-color: #b3271e; }
  button { width: 100%; min-height: 48px; margin-top: 14px; border: 0; border-radius: 6px; background: #8c1d15; color: #ffffff; font-family: "Archivo", Arial, sans-serif; font-weight: 700; font-size: 1rem; letter-spacing: .4px; cursor: pointer; }
  button:hover { background: #b3271e; }
</style>
</head>
<body>
  <main class="card">
    <div class="lockup">
      <svg class="gate-mark" viewBox="0 0 240 240" width="64" height="64" aria-hidden="true"><path d="M120 10 C157 10 191 24 204 42 L204 115 C204 171 168 207 120 226 C72 207 36 171 36 115 L36 42 C49 24 83 10 120 10 Z" fill="#B3271E"/><rect x="106" y="48" width="28" height="22" rx="4" fill="#F7F4EE"/><path d="M84 196 V134 C84 108 100 94 120 94 C140 94 156 108 156 134 V196 Z" fill="#F7F4EE"/><rect x="90" y="140" width="60" height="5" fill="#B3271E"/><rect x="90" y="158" width="60" height="5" fill="#B3271E"/><rect x="90" y="176" width="60" height="5" fill="#B3271E"/></svg>
      <p class="wordmark">The Prevention Desk</p>
      <div class="lockup-rule" aria-hidden="true"></div>
    </div>
    <h1>Still in training &mdash; the Station opens soon.</h1>
    <p class="plain">If you were invited to test the site, enter the password you were given.</p>
    ${error}
    <form method="post" action="/api/gate">
      <input type="hidden" name="next" value="${next}">
      <label for="gate-password">Password</label>
      <input id="gate-password" type="password" name="password" autocomplete="current-password" required>
      <button type="submit">Enter</button>
    </form>
  </main>
</body>
</html>`;
}

export async function proxy(request: NextRequest) {
  if (!gateEnabled()) {
    return NextResponse.next();
  }

  const { pathname, searchParams } = request.nextUrl;

  if (isExempt(pathname)) {
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", NOINDEX);
    return response;
  }

  const cookie = request.cookies.get(GATE_COOKIE)?.value;
  if (await gateCookieValid(cookie, process.env.GATE_PASSWORD)) {
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", NOINDEX);
    return response;
  }

  const safeNext =
    pathname.startsWith("/") && !pathname.startsWith("//") ? pathname : "/";
  return new NextResponse(gatePage(safeNext, searchParams.get("e") === "1"), {
    status: 401,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": NOINDEX,
      "Cache-Control": "no-store",
    },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
