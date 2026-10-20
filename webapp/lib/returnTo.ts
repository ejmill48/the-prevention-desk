/**
 * Return-intent plumbing for account-first flows (Tier Funnel Check A1,
 * Oct 18, 2026): a buy surface sends a signed-out buyer to /signup or
 * /login carrying `next`, and the auth pages return them to that surface
 * once the account exists — where the Buy button renders the live
 * checkout. Only same-site absolute paths are honored; anything else
 * (protocol-relative, backslash tricks, over-long values) degrades to
 * null and the caller falls back to /profile, so a crafted link can
 * never bounce a fresh account off-site.
 */
export function safeNext(raw: string | null | undefined): string | null {
  if (!raw) return null;
  if (raw.length > 300) return null;
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  if (raw.includes("\\")) return null;
  return raw;
}

/** An auth-page href carrying the return intent, when one survives. */
export function authHref(base: "/signup" | "/login", next: string | null): string {
  return next ? `${base}?next=${encodeURIComponent(next)}` : base;
}
