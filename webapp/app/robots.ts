import type { MetadataRoute } from "next";

/** Crawlers welcome on the public storefront; account/API surfaces excluded. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/profile", "/login", "/signup", "/qotd/archive"],
    },
  };
}
