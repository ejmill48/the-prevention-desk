"use client";

import { useEffect } from "react";

/**
 * Corner Quiet Mode (F-DESIGN S1-1): while a Mental Health Briefing page is
 * mounted, <body> carries the `quiet` class so the global commerce chrome
 * (tab bar, certifications bar, footer link rows, heat bar) stands down
 * via the globals.css quiet block. Removed on unmount — the rest of the
 * site keeps its full chrome. Styling only; no Corner copy is touched.
 */
export default function QuietBody() {
  useEffect(() => {
    document.body.classList.add("quiet");
    return () => {
      document.body.classList.remove("quiet");
    };
  }, []);
  return null;
}
