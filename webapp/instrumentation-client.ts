/**
 * Client error capture (S-3, Remediation package, Oct 22, 2026).
 *
 * Next 16 convention (node_modules/next/dist/docs/01-app/03-api-
 * reference/03-file-conventions/instrumentation-client.md): this file
 * runs after the document loads and BEFORE React hydration, so the
 * window handlers below are in place for the app's whole life. No
 * exports are required for the handlers; top-level code is the setup.
 *
 * PRIVACY: a report carries message + stack + pathname + build id
 * ONLY — no query string, no hash (both stripped: either could carry
 * member content), no answers, no free-text member content. Field
 * caps here mirror the server seam's (lib/observability.server.ts);
 * the server caps again regardless.
 *
 * LOOP SAFETY: reports are deduplicated (identical message + route +
 * source inside a 5-second window is sent once), capped per page
 * load, and the reporting fetch's own failures are swallowed — a
 * failed report never becomes a new reportable error.
 */

const ENDPOINT = "/api/client-errors";
const DEDUPE_WINDOW_MS = 5000;
const MAX_REPORTS_PER_LOAD = 20;
const MESSAGE_CAP = 2000;
const STACK_CAP = 8000;

let sentCount = 0;
const lastSentAt = new Map<string, number>();

function buildId(): string | null {
  try {
    const data = (window as unknown as { __NEXT_DATA__?: { buildId?: unknown } }).__NEXT_DATA__;
    return typeof data?.buildId === "string" && data.buildId ? data.buildId : null;
  } catch {
    return null;
  }
}

function pathnameOnly(): string {
  try {
    return window.location.pathname || "/";
  } catch {
    return "/";
  }
}

function report(source: "window" | "unhandledrejection", message: string, stack: string | null): void {
  try {
    if (sentCount >= MAX_REPORTS_PER_LOAD) return;
    const route = pathnameOnly();
    const key = `${source}::${route}::${message}`;
    const now = Date.now();
    const last = lastSentAt.get(key);
    if (last !== undefined && now - last < DEDUPE_WINDOW_MS) return;
    lastSentAt.set(key, now);
    if (lastSentAt.size > 50) lastSentAt.clear();
    sentCount += 1;
    const body = JSON.stringify({
      message: message.slice(0, MESSAGE_CAP),
      stack: stack ? stack.slice(0, STACK_CAP) : null,
      route,
      buildId: buildId(),
      digest: null,
      source,
    });
    // keepalive so a crash-during-navigation still lands; the catch
    // is the loop guard — a failed report is dropped, never retried
    // and never re-reported.
    void fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    /* instrumentation must never break the page it observes */
  }
}

try {
  window.addEventListener("error", (event: ErrorEvent) => {
    try {
      // Errors FROM the reporting endpoint itself are not reports.
      if (typeof event.filename === "string" && event.filename.includes(ENDPOINT)) return;
      const err = event.error;
      const message =
        err instanceof Error
          ? err.message
          : typeof event.message === "string" && event.message
            ? event.message
            : "Unknown window error";
      const stack = err instanceof Error && typeof err.stack === "string" ? err.stack : null;
      report("window", message, stack);
    } catch {
      /* see above */
    }
  });

  window.addEventListener("unhandledrejection", (event: PromiseRejectionEvent) => {
    try {
      const reason: unknown = event.reason;
      const message =
        reason instanceof Error
          ? reason.message
          : typeof reason === "string" && reason
            ? reason
            : "Unhandled promise rejection";
      const stack = reason instanceof Error && typeof reason.stack === "string" ? reason.stack : null;
      report("unhandledrejection", message, stack);
    } catch {
      /* see above */
    }
  });
} catch {
  /* no window (or a locked-down embed) — capture is best-effort */
}
