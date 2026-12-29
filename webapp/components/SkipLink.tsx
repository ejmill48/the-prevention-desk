"use client";

import { useState } from "react";
import type { CSSProperties } from "react";

/**
 * Skip-to-content link — the standard bypass block (WCAG 2.4.1), matching
 * the static surfaces: class "skip-link", target #main-content, visually
 * hidden until focused.
 *
 * The styles are inline because globals.css is the Designer's lane and
 * carries no .skip-link rule yet. DESIGNER HANDOFF: port these to
 * globals.css as —
 *   .skip-link{position:absolute;left:12px;top:-64px;z-index:300;
 *     background:var(--ink,#0d0e11);color:#fff;padding:10px 18px;
 *     border-radius:0 0 10px 10px;font-weight:700;text-decoration:none;
 *     transition:top .18s ease}
 *   .skip-link:focus{top:0;color:#fff}
 * — then this component can drop its style props and keep the class only.
 */
const HIDDEN: CSSProperties = {
  position: "absolute",
  left: 12,
  top: -64,
  zIndex: 300,
  background: "var(--ink, #0d0e11)",
  color: "#fff",
  padding: "10px 18px",
  borderRadius: "0 0 10px 10px",
  fontWeight: 700,
  textDecoration: "none",
  transition: "top .18s ease",
};

const VISIBLE: CSSProperties = { ...HIDDEN, top: 0 };

export default function SkipLink() {
  const [focused, setFocused] = useState(false);
  return (
    <a
      href="#main-content"
      className="skip-link"
      style={focused ? VISIBLE : HIDDEN}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      Skip to main content
    </a>
  );
}
