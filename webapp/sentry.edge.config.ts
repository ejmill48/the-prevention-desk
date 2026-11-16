/**
 * Sentry — edge runtime initialization.
 *
 * Sentry wiring build, Nov 11, 2026 (seat charge; F4 limb). Project
 * "webapp" in the Sentry org "The Prevention Desk"
 * (slug the-prevention-desk). The DSN below is the project's PUBLIC
 * client key — Sentry's own pattern embeds it in shipped code; it is
 * not an auth credential and grants no read access to the org.
 *
 * Loaded by instrumentation.ts's register() when
 * NEXT_RUNTIME === "edge". Same posture as the server config:
 * errors only, conservative trace sampling, and the v11
 * `dataCollection` form of sendDefaultPii:false — no user info,
 * cookies, headers, bodies, query params, or stack-frame locals
 * leave the estate.
 */
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://498191eb97f955f6a5c94c0bda8a0621@o4512416013549568.ingest.us.sentry.io/4512416071024640",

  tracesSampleRate: 0.1,

  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: false,
    httpBodies: [],
    urlQueryParams: false,
    genAI: { inputs: false, outputs: false },
    stackFrameVariables: false,
  },
});
