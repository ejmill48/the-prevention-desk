import type { MetadataRoute } from "next";

/** Crawlers welcome on the public storefront; account/API surfaces excluded.
 *  The auth/utility class joined the disallow set in the Oct 23, 2026 SEO
 *  census — the same surfaces also carry page-level noindex, so the posture
 *  holds even where a crawler ignores robots.txt. Member systems behind
 *  public doors (/practice landings, the /lab hub) are NOT disallowed:
 *  their interiors noindex themselves page by page instead.
 *  One carve-out inside the /profile disallow (seat disposition,
 *  Oct 29, 2026): the Get Hired stage guides at /profile/success are
 *  PUBLIC discovery content — the Allow below is the longer path match,
 *  so the guides are crawlable while /profile itself and every other
 *  member surface under it stay disallowed. The guides' nested layout
 *  carries the matching indexable robots posture. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/profile/success"],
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
