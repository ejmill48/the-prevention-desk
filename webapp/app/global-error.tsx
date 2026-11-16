"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";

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
  useEffect(() => {
    // Sentry wiring build, Nov 11, 2026: root-layout crashes also go
    // to Sentry (project "webapp") as an additional sink; the estate
    // report below is unchanged.
    Sentry.captureException(error);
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
    <html lang="en">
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
          <h1 style={{ fontSize: "2.4rem", margin: "0 0 10px" }}>That page hit a snag</h1>
          <p style={{ lineHeight: 1.6, margin: "0 0 22px" }}>
            The Desk couldn&rsquo;t load this page just now. Your account, your library, and
            your saved work are untouched — this is a loading failure, not a lost purchase or
            a lost run. Try again, or head back to the Station — the home page.
          </p>
          <p style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {recover ? (
              <button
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
