import type { MetadataRoute } from "next";

/** Crawlers welcome on the public storefront; account/API surfaces excluded.
 *  The auth/utility class joined the disallow set in the Oct 23, 2026 SEO
 *  census — the same surfaces also carry page-level noindex, so the posture
 *  holds even where a crawler ignores robots.txt. Member systems behind
 *  public doors (/practice landings, the /lab hub) are NOT disallowed:
 *  their interiors noindex themselves page by page instead. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/profile",
        "/login",
        "/signup",
        "/forgot-password",
        "/reset-password",
        "/auth/",
        "/account-deleted",
        "/qotd/archive",
      ],
    },
  };
}
