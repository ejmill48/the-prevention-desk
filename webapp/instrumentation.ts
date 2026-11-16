/**
 * Server instrumentation entry (Next 16 file convention).
 *
 * Sentry wiring build, Nov 11, 2026 (seat charge; F4 limb):
 * register() loads the Sentry init for the active runtime, and
 * onRequestError hands every server error Next captures — renders,
 * route handlers, server actions, the proxy — to Sentry as an
 * ADDITIONAL sink. The estate's own observability
 * (lib/observability.server.ts and its record functions) is
 * untouched and keeps its own records; nothing is rerouted.
 */
import * as Sentry from "@sentry/nextjs";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./sentry.server.config");
  }

  if (process.env.NEXT_RUNTIME === "edge") {
    await import("./sentry.edge.config");
  }
}

export const onRequestError = Sentry.captureRequestError;
