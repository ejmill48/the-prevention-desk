import type { MetadataRoute } from "next";
import { CERT_ORDER } from "@/lib/certs";

/**
 * Public pages only — gated routes (profile, archive, system/sim practice)
 * stay out of the index. URLs are ABSOLUTE (Fresh-Eyes #2 FE8-01: the
 * served sitemap printed relative <loc> values, which is invalid for
 * submission — the production origin is the metadataBase origin).
 */
const ORIGIN = "https://thepreventiondesk.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ["", "/cadet", "/cadet/academy", "/cadet/emt-class", "/products", "/help", "/officers", "/calculators", "/legal", "/one-pager", "/seat-assignment", "/kit/ff1", "/kit/fi2",
    "/profession", "/profession/success", "/profession/success/hiring-road",
    "/profession/success/interviews", "/profession/success/resume",
    "/profession/success/watch-outs", "/profession/success/inspector-career",
    "/profession/wellbeing", "/profession/wellbeing/help-now", "/profession/wellbeing/resources"].map((path) => ({
    url: `${ORIGIN}${path || "/"}`,
    changeFrequency: "weekly" as const,
  }));
  const certRoutes = CERT_ORDER.flatMap((slug) => [
    { url: `${ORIGIN}/cert/${slug}`, changeFrequency: "weekly" as const },
    { url: `${ORIGIN}/practice/${slug}`, changeFrequency: "weekly" as const },
  ]);
  // The in-development desks (HazMat pair + Driver/Operator) are public
  // cert pages (no practice routes exist for them — nothing to index there).
  const hazmatRoutes = ["/cert/hazmat-awareness", "/cert/hazmat-awareness/practicals", "/cert/hazmat-awareness/test-day", "/cert/hazmat-awareness/erg-drill", "/cert/hazmat-operations", "/cert/driver-operator", "/practicals"].map((path) => ({
    url: `${ORIGIN}${path}`,
    changeFrequency: "weekly" as const,
  }));
  return [...staticRoutes, ...certRoutes, ...hazmatRoutes];
}
