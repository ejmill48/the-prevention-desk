/**
 * Return-intent plumbing for account-first flows (Tier Funnel Check A1,
 * Oct 18, 2026): a buy surface sends a signed-out buyer to /signup or
 * /login carrying `next`, and the auth pages return them to that surface
 * once the account exists — where the Buy button renders the live
 * checkout. Only same-site absolute paths are honored; anything else
 * (protocol-relative, backslash tricks, over-long values) degrades to
 * null and the caller falls back to /profile, so a crafted link can
 * never bounce a fresh account off-site.
 *
 * INC236-QA-01 (Dec 27, 2026): control characters are rejected
 * BEFORE any normalization — the URL parser strips tab/LF/CR, so
 * "/\t/evil.com" would otherwise normalize into the
 * protocol-relative "//evil.com" and resolve off-site. The
 * surviving value is then parsed against a sentinel origin and
 * honored only if it stays same-origin after normalization.
 */
export function safeNext(raw: string | null | undefined): string | null {
  if (!raw) return null;
  if (raw.length > 300) return null;
  // INC236-QA-01: reject C0 controls + DEL before normalization.
  if (/[\u0000-\u001f\u007f]/.test(raw)) return null;
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  if (raw.includes("\\")) return null;
  let url;
  try {
    url = new URL(raw, "https://same-origin.invalid");
  } catch {
    return null;
  }
  if (url.origin !== "https://same-origin.invalid") return null;
  if (!url.pathname.startsWith("/") || url.pathname.startsWith("//")) return null;
  return url.pathname + url.search + url.hash;
}

/** An auth-page href carrying the return intent, when one survives. */
export function authHref(base: "/signup" | "/login", next: string | null): string {
  return next ? `${base}?next=${encodeURIComponent(next)}` : base;
}
