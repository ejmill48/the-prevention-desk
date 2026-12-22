"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * THE FOUNDING-CLOSE BANNER (Revenue Plan Tap 3 — Eric ruled the
 * push fires Dec 4–12, 2026 (the window moved to Dec 4 by Eric's
 * ruling, Dec 1, 2026); the banner is App's limb, copy
 * finalized with Money + Social and LOCKED Nov 26, 2026, verbatim
 * below). Window-gated on the Pacific calendar: it renders only
 * Dec 4–12, 2026 (America/Los_Angeles) — live at the window's
 * open, down at the close, by its own clock. The frame it carries:
 * what founders get rides the door itself (the full system at the
 * locked half price) · the locked half price in the line · the
 * Dec 12 close in the headline. Money's figures govern the terms
 * (refundable deposit · balance due at launch); the Terms' 7-day
 * rule lives behind the legal door, never on the banner.
 */

export const WINDOW_YEAR = 2026;
export const WINDOW_MONTH = 12; // December
export const WINDOW_FIRST_DAY = 4;
export const WINDOW_LAST_DAY = 12;

/** The Pacific calendar date (y/m/d) for an instant. */
export function pacificDateParts(at: Date): { y: number; m: number; d: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(at);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? "0");
  return { y: get("year"), m: get("month"), d: get("day") };
}

/** True only inside the push window: Dec 4–12, 2026, Pacific. */
export function foundingWindowOpen(at: Date): boolean {
  const { y, m, d } = pacificDateParts(at);
  return y === WINDOW_YEAR && m === WINDOW_MONTH && d >= WINDOW_FIRST_DAY && d <= WINDOW_LAST_DAY;
}

export default function FoundingBanner() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(foundingWindowOpen(new Date()));
  }, []);
  if (!open) return null;
  return (
    <section
      aria-label="Founding close"
      style={{
        marginTop: 22,
        border: "1px solid var(--line, #efe7d6)",
        borderLeft: "4px solid var(--ember, var(--bad))",
        background: "var(--surface, #efe7d6)",
        padding: "18px 20px",
        maxWidth: 760,
      }}
    >
      <h2 style={{ fontSize: "1.35rem", margin: "0 0 8px" }}>Founding prices close December 12</h2>
      <p style={{ margin: "0 0 6px", maxWidth: 640 }}>
        Reserve at half the founding price, locked — refundable deposit, balance due at launch.
      </p>
      {/* Money's figure-bearing line (confirmed from the books
          Nov 26, 2026) rides under the locked line — the banner
          has room for the numbers: All-Access $499 straight, the
          founder's deposit exactly half at $249.50. */}
      <p style={{ margin: "0 0 14px", maxWidth: 640 }}>
        Locked at half the founding price — reserve All-Access for $249.50 against the $499 founding price.
      </p>
      <Link className="btn" href="/checkout">
        Reserve your founding seat
      </Link>
    </section>
  );
}
