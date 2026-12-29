"use client";

import { useEffect } from "react";

/**
 * Fresh-Eyes #2 V-02: shrink-on-scroll for the phone header. Once the
 * reader scrolls past the first screenful's edge, the sticky header
 * carries data-compact and the brand row steps down (globals.css,
 * max-width 640px block) — every door (brand, tabs, certbar) stays
 * visible per the D9 mobile form; only the tagline line folds and the
 * paddings tighten. Renders nothing.
 */
export default function HeaderCompact() {
  useEffect(() => {
    const header = document.querySelector(".site-header");
    if (!header) return;
    let ticking = false;
    const apply = () => {
      ticking = false;
      if (window.scrollY > 48) header.setAttribute("data-compact", "true");
      else header.removeAttribute("data-compact");
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(apply);
      }
    };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return null;
}
