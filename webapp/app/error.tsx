"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

/**
 * P-02 (Full-Team Site Review, Oct 18, 2026): a branded error surface —
 * plain about what happened, with the two doors that matter (retry,
 * home). No framework text reaches a candidate.
 *
 * S-3 (Remediation package, Oct 22, 2026): the boundary now REPORTS
 * what it caught — message + stack + digest + pathname — to
 * /api/client-errors on mount, so a crash a candidate hits is a
 * durable record, not a lost one. The rendered surface is unchanged.
 * Reporting is fire-and-forget and failure-silent: it can never
 * break the fallback the candidate is looking at. Next 16 narrows
 * the error prop to `unknown` (docs: error.md) — it is narrowed
 * below before anything is read off it.
 */
export default function Error({
  error,
  reset,
}: {
  error: unknown;
  reset: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Inc143: the boundary replaces the page the user was on, so focus
  // would otherwise drop to <body> and nothing announces the failure.
  // Focusing the heading moves keyboard/SR users to the explanation;
  // the recovery buttons are the next Tab stops.
  useEffect(() => {
    // CX3a A3: the boundary takes a document title (global-error's
    // conforming shape) so tab/screen-reader title names the
    // failure instead of the crashed page. Heading focus unchanged.
    document.title = "That page hit a snag — The Prevention Desk";
    headingRef.current?.focus();
  }, []);

  useEffect(() => {
    try {
      const err = error instanceof globalThis.Error ? error : null;
      const digest =
        error !== null && typeof error === "object" && "digest" in error
          ? (error as { digest?: unknown }).digest
          : undefined;
      void fetch("/api/client-errors", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          message: (err?.message ?? "Route error boundary caught an unknown error").slice(0, 2000),
          stack: err?.stack ? err.stack.slice(0, 8000) : null,
          route: window.location.pathname || "/",
          buildId: null,
          digest: typeof digest === "string" ? digest : null,
          source: "boundary",
        }),
        keepalive: true,
      }).catch(() => undefined);
    } catch {
      /* reporting never breaks the boundary */
    }
  }, [error]);

  return (
    <section>
      <p className="eyebrow">Something broke</p>
      <h1 ref={headingRef} tabIndex={-1} style={{ fontSize: "2.4rem", marginBottom: 10 }}>That page hit a snag</h1>
      <p className="lede" style={{ marginBottom: 22 }}>
        The Desk couldn&rsquo;t load this page just now. Your account, your library, and your
        saved work are untouched — this is a loading failure, not a lost purchase or a lost
        run. Try again, or head back to the Station — the home page.
      </p>
      <p>
        <button type="button" className="btn" onClick={() => reset()}>
          Try again
        </button>{" "}
        <Link className="btn alt" href="/">
          Back to the Station
        </Link>
      </p>
    </section>
  );
}
