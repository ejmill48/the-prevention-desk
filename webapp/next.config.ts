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
    value: "camera=(), microphone=(), geolocation=(), payment=(self)",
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
      "img-src 'self' data: https://*.goatcounter.com",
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
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Named-door aliases (Fresh-Eyes #2 F2-02 / V-09 / PD-4): the routes a
  // visitor guesses must land on the real door, not the 404. Temporary
  // (307) on purpose — a future full FAQ or PLUS page can take its own
  // name back without fighting a cached permanent redirect.
  async redirects() {
    return [
      { source: "/faq", destination: "/help", permanent: false },
      { source: "/support", destination: "/help", permanent: false },
      { source: "/contact", destination: "/help", permanent: false },
      { source: "/buy", destination: "/products", permanent: false },
      { source: "/plus", destination: "/products#plus", permanent: false },
    ];
  },
};

export default nextConfig;
