/**
 * Sentry — server (Node.js runtime) initialization.
 *
 * Sentry wiring build, Nov 11, 2026 (seat charge; F4 limb). Project
 * "webapp" in the Sentry org "The Prevention Desk"
 * (slug the-prevention-desk). The DSN below is the project's PUBLIC
 * client key — Sentry's own pattern embeds it in shipped code; it is
 * not an auth credential and grants no read access to the org.
 *
 * Loaded by instrumentation.ts's register() when
 * NEXT_RUNTIME === "nodejs". Errors only: no replay, no profiling,
 * no tunnel route.
 *
 * PRIVACY: SDK v11 removed `sendDefaultPii`; its prescribed successor
 * is `dataCollection`. The set below is the v11 form of
 * sendDefaultPii:false — the estate sends error messages and stack
 * traces, and NO user info, cookies, headers, bodies, query params,
 * or stack-frame locals to the third party.
 */
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://498191eb97f955f6a5c94c0bda8a0621@o4512416013549568.ingest.us.sentry.io/4512416071024640",

  // Conservative launch sampling for performance traces; errors are
  // never sampled away.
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
