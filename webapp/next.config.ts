import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

/**
 * Security headers (Desk Manager hardening, Oct 16, 2026).
 * Applied to every route. Notes:
 * - script-src keeps 'unsafe-inline' because Next injects inline hydration
 *   scripts; tightening to nonces is a launch-hardening option, tracked in
 *   the Launch Sitting Checklist. No 'unsafe-eval' in production.
 * - connect-src allows Supabase (auth/data) once the launch env vars exist.
 * - HSTS only takes effect over HTTPS (the production host); browsers
 *   ignore it over plain HTTP, so local dev is unaffected.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    // microphone=(self) since Oct 27, 2026 (D-OB-1 Interview
    // Practice): the recorded oral-board practice in the Interviews
    // room is a first-party microphone feature — with microphone=()
    // the browser refused getUserMedia on every page of the estate
    // and the recorder could never open. Camera stays () (nothing
    // in the estate uses a camera); microphone is self-only, never
    // delegated to any cross-origin frame.
    value: "camera=(), microphone=(self), geolocation=(), payment=(self)",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      // gc.zgo.at / *.goatcounter.com: GoatCounter analytics, matching the
      // static site _headers CSP exactly (Security audit F7, webapp half).
      "script-src 'self' 'unsafe-inline' https://gc.zgo.at https://www.clarity.ms",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      // blob: in img-src (Oct 27, 2026, CP-1 sibling): ProfilePhoto
      // displays the member's own photo — fetched through the
      // session-checked route, then adopted as a blob: URL — and
      // stages pick previews the same way; without blob: the image
      // is refused and the member cannot see their own picture.
      "img-src 'self' data: blob: https://*.goatcounter.com",
      // media-src (Oct 27, 2026, CP-1): the recorder's hear-first
      // review player plays the just-recorded take from a blob: URL
      // minted on the device; with no media-src the default-src
      // 'self' fallback refused it and the take could not be heard
      // before saving. 'self' restates the standing same-origin
      // allowance (the shelf player, the films); blob: is the only
      // new allowance.
      "media-src 'self' blob:",
      // *.ingest.us.sentry.io (Sentry wiring build, Nov 11, 2026):
      // the browser SDK posts error envelopes to the project
      // "webapp" ingest host; without it the estate's own CSP
      // refused the envelope and browser errors never left the page.
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://*.clarity.ms https://c.bing.com https://*.ingest.us.sentry.io",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // AVIF first (Setup Wave, Nov 15, 2026): the image optimizer offers AVIF
  // where the browser takes it, WebP behind it — smaller door plates and
  // hero bands estate-wide with no source change.
  images: { formats: ["image/avif", "image/webp"] },
  experimental: {
    // 32 MB since Oct 27, 2026 (D-OB-1 Interview Practice): the
    // proxy buffers/clones every request body, and Next's default
    // proxyClientMaxBodySize is 10 MB — a recorded answer over
    // ~10 MB was silently truncated before the upload route and
    // died as a parse failure, making the recordings design's
    // ruled 25 MB per-answer cap (D-OB-3) unreachable. 32 MB
    // carries a 25 MB file plus its multipart framing; the route
    // still refuses anything over the cap on the bytes themselves.
    proxyClientMaxBodySize: 32 * 1024 * 1024,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Named-door aliases (Fresh-Eyes #2 F2-02 / V-09 / PD-4): the routes a
  // visitor guesses must land on the real door, not the 404. Temporary
  // (307) on purpose — a future full FAQ or PLUS page can take its own
  // name back without fighting a cached permanent redirect.
  async redirects() {
    return [
      // App root door (/app mount fix, Oct 21, 2026): the baked app is
      // served from public/app at exact paths only — Next does not
      // resolve a directory index for public folders, and there is no
      // app-router route at /app — so the bare door 404'd while
      // /app/index.html answered (the standing census mount blocker).
      // Send the door to the real file, same 307 idiom as the aliases
      // below. The app is authored for the /app/ base (relative assets,
      // manifest scope "./" + start_url "index.html", page-relative
      // sw.js), so the door must LAND on the file URL, not mask it with
      // a rewrite — served at the bare /app, its relative references
      // would resolve against / and break. Like every alias here, this
      // redirect is checked ahead of the gate proxy and its destination
      // stays gated; no content moves outside the gate.
      { source: "/app", destination: "/app/index.html", permanent: false },
      // Beat the Board's Lab door (Stage 2 cure, Nov 1, 2026 — QA
      // finding: the game had no served door from the Lab and the
      // guessed Lab path 404'd). The game has ONE canonical home —
      // the oral-board room inside My Career's interview path — so
      // the Lab path resolves by PERMANENT redirect (308) to that
      // face, on the FM/OQ-3 posture: the Lab never carries a second
      // copy of the instrument. Like every redirect here, it is
      // checked ahead of the gate proxy and the destination stays
      // gated.
      {
        source: "/lab/beat-the-board",
        destination: "/profile/success/interviews/beat-the-board",
        permanent: true,
      },
      // Field Mode's move (Placement Batch FM, Oct 28, 2026 — seat
      // ruling Q-A2): Field Mode's faces now live in its own section
      // of the Training Division tab. PERMANENT (308), unlike the
      // temporary aliases below — the old home is emptied for good,
      // on the Batch 1 posture. The redirects live HERE, not in
      // page files, because the jurisdiction route is dynamic: a
      // page-level permanentRedirect streams inside a 200 shell
      // under Cache Components, while a config redirect answers
      // the 308 at the routing layer, before rendering — for the
      // hub and for every jurisdiction, registered or not (an
      // unregistered state lands on the new home's 308 → its 404
      // there). Like every redirect here, these are checked ahead
      // of the gate proxy and their destinations stay gated.
      {
        source: "/field-mode",
        destination: "/bureau/training-officer/field-mode",
        permanent: true,
      },
      {
        source: "/field-mode/:state",
        destination: "/bureau/training-officer/field-mode/:state",
        permanent: true,
      },
      // Officer Development's home (Structure Alignment S-3, Oct 28,
      // 2026 — seat ruling OQ-3): Officer Development lives under
      // Training Division, and /officers is not its own hub. The old
      // route carried a "room moved" door face (its content had
      // already been carried onto /departments in the Oct 19 P5
      // cure); that face is deleted and the route resolves by
      // PERMANENT redirect (308) into the Officer Development
      // section of the Training Division tab — the section's own
      // anchor, the same destination-with-fragment idiom as /plus
      // below. Config-level for the FM reason: a page-level redirect
      // on the gated tab's family would stream inside a 200 shell.
      // Like every redirect here, it is checked ahead of the gate
      // proxy and the destination stays gated — each class reads
      // the tab exactly as it reads on direct arrival.
      {
        source: "/officers",
        destination: "/bureau/training-officer#officer-development",
        permanent: true,
      },
      /* PHASE 3 RE-POINTS (Oct 30, 2026 — Master Directive Phase 3,
         the §11 residue): the Department Layer console family's four
         faces moved behind the Training Division tab, to
         /bureau/training-officer/department-layer[/…] — the Q-OD-7
         re-home executed as a route move. The old paths resolve by
         permanent redirect, never a dead 404 (Phase 2 §7 item 9:
         every re-point preserves its destination by redirect at
         execution). Exact sources only — /bureau/training-officer
         and its other children are untouched. The destinations stay
         gated like every console face. */
      {
        source: "/bureau",
        destination: "/bureau/training-officer/department-layer",
        permanent: true,
      },
      {
        source: "/bureau/sessions",
        destination: "/bureau/training-officer/department-layer/sessions",
        permanent: true,
      },
      {
        source: "/bureau/content",
        destination: "/bureau/training-officer/department-layer/content",
        permanent: true,
      },
      {
        source: "/bureau/mirror",
        destination: "/bureau/training-officer/department-layer/mirror",
        permanent: true,
      },
      // The legal family's home of record (Structure Alignment
      // Batch S-7, Oct 29, 2026 — seat ruling OQ-4): /legal is the
      // page of record for the whole legal family. The three named
      // routes stood as render-wrappers serving the consolidated
      // page itself (the Oct 25 Paddle-verification carve-out form);
      // under OQ-4 they resolve by PERMANENT redirect (308) to their
      // sections of the canonical page — the destination-with-
      // fragment idiom of /officers and /plus above. The Paddle
      // fence holds end-to-end: the redirects are checked ahead of
      // the gate proxy, and /legal stands public in
      // GATE_PUBLIC_PATHS (lib/film.ts), so a payment processor
      // following /terms · /privacy · /refund lands on the public
      // canonical page and the instrument it came to verify. The
      // wrapper pages are deleted; no legal content moves or
      // changes — the consolidated page already carried every
      // instrument, including the full refund formula (Fork 1: the
      // full formula lives only on /legal).
      { source: "/terms", destination: "/legal#terms", permanent: true },
      { source: "/privacy", destination: "/legal#privacy", permanent: true },
      { source: "/refund", destination: "/legal#refunds", permanent: true },
      // Kids Corner's root (Structure Alignment Batch S-7, Oct 29,
      // 2026 — seat ruling OQ-5, EXECUTED): the corner's whole tree
      // (26 files) moved from /start-here/kids-corner to its own
      // root at /kids-corner — the root is the face now, and the
      // TEMPORARY 307 bridge that stood here since the Homepage
      // Restructure Conform (Oct 28, 2026) is retired, the pair
      // reversed exactly as that entry's comment specified. The old
      // nested paths answer PERMANENT redirects (308) to the root,
      // root and every subpath, on the /field-mode pair pattern:
      // nothing that named the old home strands, and the corner's
      // fences (lib/corner.ts · lib/kids.ts KIDS_ROOM_PATH) re-key
      // on the new root.
      {
        source: "/start-here/kids-corner",
        destination: "/kids-corner",
        permanent: true,
      },
      {
        source: "/start-here/kids-corner/:path*",
        destination: "/kids-corner/:path*",
        permanent: true,
      },
      // Get Hired's home of record (Structure Alignment Batch
      // S-7, Oct 29, 2026 — seat ruling OQ-6): the candidate
      // route's home is My Career (/profile), and the Success
      // stage family — the concept's third home, a DIFFERENT
      // content set from the tab hub and the member run — moved
      // under it (app/profession/success → app/profile/success).
      // The old routes answer PERMANENT redirects (308), root and
      // every subpath, on the /field-mode pair pattern: /get-hired
      // stands as the experience's public front door (a door by
      // form, dooring into My Career), the member run already
      // lives at /profile/get-hired, and the Career Passport —
      // the run's own framing — nests inside My Career with it;
      // no stage content is copied or lost, it is preserved whole
      // at the home of record.
      {
        source: "/profession/success",
        destination: "/profile/success",
        permanent: true,
      },
      {
        source: "/profession/success/:path*",
        destination: "/profile/success/:path*",
        permanent: true,
      },
      // Practice-Door Form C (Eric's ruling, Nov 14, 2026): the
      // three practice doors whose certs stand as static pages
      // (driver-operator · hazmat-awareness · hazmat-operations —
      // none of them a [slug] cert) were guessed at the /practice
      // prefix, where the slug guard (lib/route-validity.ts) reads
      // the segment as a cert slug, finds no such cert, and answers
      // the branded 404 — a real door behind a wrong address. The
      // legacy addresses resolve by PERMANENT redirect (308) to the
      // real practice pages under their certs' own homes, on the
      // /field-mode precedent: the redirects live HERE because a
      // config redirect answers the 308 at the routing layer,
      // before rendering and ahead of the gate proxy, while a
      // page-level redirect would stream inside a 200 shell under
      // Cache Components. Exact sources only — no wildcard, so a
      // genuinely bogus /practice/<x> still falls to the guard and
      // meets the branded 404, and no other path's behavior moves.
      // Like every redirect here, the destinations stay gated.
      {
        source: "/practice/driver-operator",
        destination: "/cert/driver-operator/practice",
        permanent: true,
      },
      {
        source: "/practice/hazmat-awareness",
        destination: "/cert/hazmat-awareness/practice",
        permanent: true,
      },
      {
        source: "/practice/hazmat-operations",
        destination: "/cert/hazmat-operations/practice",
        permanent: true,
      },
      { source: "/faq", destination: "/help", permanent: false },
      { source: "/support", destination: "/help", permanent: false },
      { source: "/contact", destination: "/help", permanent: false },
      /* Checkout Wiring Fix (Nov 9, 2026): /buy resolves to the
         deliberate checkout door in its gated state, not a bounce
         to the price-less product index — a visitor following a
         price lands on the face that explains the store's state
         and routes onward. */
      { source: "/buy", destination: "/checkout", permanent: false },
      { source: "/plus", destination: "/products#plus", permanent: false },
    ];
  },
};

// Sentry wiring build, Nov 11, 2026 (seat charge; F4 limb): the
// wrapper adds the SDK's build-time instrumentation around the
// config above without changing any of its behavior. Source-map
// UPLOAD is disabled ("disable-upload": debug IDs are still
// injected) — the estate holds no Sentry auth token and upload is
// not part of this charge, so builds never attempt it. org/project
// name the receiving project ("webapp", org the-prevention-desk)
// for the day a token exists.
export default withSentryConfig(nextConfig, {
  org: "the-prevention-desk",
  project: "webapp",
  silent: true,
  sourcemaps: { disable: "disable-upload" },
});
