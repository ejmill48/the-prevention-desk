"use client";

import { useEffect, useRef } from "react";

/**
 * Global error boundary (S-3, Remediation package, Oct 22, 2026).
 *
 * Prescribed by the Next 16 docs (error.md / 10-error-handling.md)
 * for failures in the ROOT layout itself — app/error.tsx wraps route
 * segments but NOT the layout above them, so without this file a
 * root-layout crash falls to the framework's unbranded 500 page.
 *
 * It REPLACES the root layout when active: it must define its own
 * <html>/<body>, cannot rely on app providers, global CSS, or fonts,
 * and therefore carries only inline styles. It also reports the
 * crash (message + stack + digest + pathname, source "global") to
 * /api/client-errors on mount — fire-and-forget, failure-silent,
 * exactly like the segment boundary.
 */
export default function GlobalError({
  error,
  retry,
  reset,
}: {
  error: unknown;
  retry?: () => void;
  reset?: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Inc143: the boundary replaces the page the user was on, so focus
  // would otherwise drop to <body> and nothing announces the failure.
  // Focusing the heading moves keyboard/SR users to the explanation;
  // the recovery buttons are the next Tab stops.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  useEffect(() => {
    try {
      const err = error instanceof Error ? error : null;
      const digest =
        error !== null && typeof error === "object" && "digest" in error
          ? (error as { digest?: unknown }).digest
          : undefined;
      void fetch("/api/client-errors", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          message: (err?.message ?? "Root layout error (global boundary)").slice(0, 2000),
          stack: err?.stack ? err.stack.slice(0, 8000) : null,
          route: window.location.pathname || "/",
          buildId: null,
          digest: typeof digest === "string" ? digest : null,
          source: "global",
        }),
        keepalive: true,
      }).catch(() => undefined);
    } catch {
      /* reporting never breaks the boundary */
    }
  }, [error]);

  const recover = retry ?? reset;

  return (
    <html lang="en" style={{ WebkitTextSizeAdjust: "100%" }}>
      {/* Inc159: this shell replaces the root layout, so it inherits
          no head at all — without these, the crash page had no
          document title (tab/SR announced the URL), no viewport
          (mobile rendered at desktop width, pinch-zoomed out), and
          no color-scheme/theme-color (light chrome around a dark
          page). Values match the root layout exactly: themeColor
          #B3271E, viewport-fit cover, colorScheme dark; title
          reuses the page heading + brand. Body copy/layout/logic
          unchanged. */}
      <head>
        <title>That page hit a snag — The Prevention Desk</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="color-scheme" content="dark" />
        <meta name="theme-color" content="#B3271E" />
      </head>
      <body
        style={{
          margin: 0,
          fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
          background: "#111111",
          color: "#f5f1e8",
        }}
      >
        <main style={{ maxWidth: 640, margin: "0 auto", padding: "64px 24px" }}>
          <p
            style={{
              textTransform: "uppercase",
              letterSpacing: "0.12em",
              fontSize: 12,
              opacity: 0.7,
              margin: "0 0 12px",
            }}
          >
            Something broke
          </p>
          <h1 ref={headingRef} tabIndex={-1} style={{ fontSize: "2.4rem", margin: "0 0 10px" }}>That page hit a snag</h1>
          <p style={{ lineHeight: 1.6, margin: "0 0 22px" }}>
            The Desk couldn&rsquo;t load this page just now. Your account, your library, and
            your saved work are untouched — this is a loading failure, not a lost purchase or
            a lost run. Try again, or head back to the Station — the home page.
          </p>
          <p style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {recover ? (
              <button type="button"
                onClick={() => recover()}
                style={{
                  padding: "10px 18px",
                  fontSize: 15,
                  cursor: "pointer",
                  background: "#f5f1e8",
                  color: "#111111",
                  border: "1px solid #f5f1e8",
                  borderRadius: 6,
                }}
              >
                Try again
              </button>
            ) : null}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- this boundary replaces the root layout; a plain-anchor full reload is the recovery path when router/layout state may be the thing that broke (Inc30) */}
            <a
              href="/"
              style={{
                padding: "10px 18px",
                fontSize: 15,
                color: "#f5f1e8",
                border: "1px solid #f5f1e8",
                borderRadius: 6,
                textDecoration: "none",
              }}
            >
              Back to the Station
            </a>
          </p>
        </main>
      </body>
    </html>
  );
}
