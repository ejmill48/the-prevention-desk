"use client";

import { usePathname } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { isJuniorRoute } from "@/lib/junior-routes";

/**
 * The Vercel pair — Web Analytics + Speed Insights — behind the
 * estate's junior-route stand-down (the K01 limb, seat decision
 * Nov 1, 2026): on Kids Corner and Junior Fire Academy routes this
 * gate renders NOTHING, by construction, so no project setting at
 * any sitting can switch either measurement on inside the under-18
 * route trees. The same exclusion the Clarity loader and the
 * GoatCounter loader carry, checked against the ONE list of record
 * (lib/junior-routes.ts).
 *
 * Both Vercel features are additionally OFF at the project level
 * today; this gate is the code half of the fence, and it is the
 * half that travels with the build.
 */
export default function VercelAnalytics() {
  const pathname = usePathname();
  if (isJuniorRoute(pathname)) return null;
  return (
    <>
      <Analytics />
      <SpeedInsights />
    </>
  );
}
