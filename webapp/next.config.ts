import type { NextConfig } from "next";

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
      "script-src 'self' 'unsafe-inline' https://gc.zgo.at",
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
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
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
      { source: "/faq", destination: "/help", permanent: false },
      { source: "/support", destination: "/help", permanent: false },
      { source: "/contact", destination: "/help", permanent: false },
      { source: "/buy", destination: "/products", permanent: false },
      { source: "/plus", destination: "/products#plus", permanent: false },
    ];
  },
};

export default nextConfig;
