"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { loadGoatCounter } from "@/lib/analytics";
import { isCornerPath } from "@/lib/corner";
import { isJuniorRoute } from "@/lib/junior-routes";

/**
 * Mounts the Learning Loop analytics loader once at the root layout.
 * Renders nothing; the loader itself is dormant until
 * NEXT_PUBLIC_GOATCOUNTER_CODE is set at the launch sitting
 * (lib/analytics.ts).
 *
 * Fresh-Eyes #2 FE6-04: the Corner stand-down is deliberate in code —
 * on Mental Health Briefing routes the loader never runs, so the
 * sitting's analytics decision can never switch measurement on inside
 * the Corner by configuration alone.
 *
 * The junior-route stand-down rides the same construction (the K01
 * limb, Nov 1, 2026): on Kids Corner and Junior Fire Academy routes
 * the loader never runs either — checked against the ONE list of
 * record (lib/junior-routes.ts), the same list the Clarity loader
 * and the Vercel gate check.
 */
export default function AnalyticsLoader() {
  const pathname = usePathname();
  const stoodDown = isCornerPath(pathname) || isJuniorRoute(pathname);
  useEffect(() => {
    if (stoodDown) return;
    loadGoatCounter();
  }, [stoodDown]);
  return null;
}
