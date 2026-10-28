"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { loadGoatCounter } from "@/lib/analytics";
import { isCornerPath } from "@/lib/corner";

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
 */
export default function AnalyticsLoader() {
  const pathname = usePathname();
  const onCorner = isCornerPath(pathname);
  useEffect(() => {
    if (onCorner) return;
    loadGoatCounter();
  }, [onCorner]);
  return null;
}
