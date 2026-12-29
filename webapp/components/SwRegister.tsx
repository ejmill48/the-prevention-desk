"use client";

import { useEffect } from "react";

/**
 * Registers the root service worker (/sw.js) — install cure packet,
 * Oct 23, 2026. The worker itself is deliberately minimal (network-
 * first navigations, offline fallback, zero caching; see public/
 * sw.js). Registration is production-only: dev servers never install
 * it, so local work can't be haunted by a stale worker. Renders
 * nothing.
 */
export default function SwRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Registration failure is non-fatal by design: the site works
      // exactly as it did without a worker.
    });
  }, []);
  return null;
}
