"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CERT_GROUPS, isCurrent } from "@/components/ChromeNav";
import { isCornerPath } from "@/lib/corner";

/**
 * The top-left hamburger (Eric's direction, Nov 2, 2026): a
 * hamburger control at the top left of the header whose dropdown
 * lists the certifications, better organized — the Simple +
 * Organized law's shape: one obvious door, the whole directory
 * behind it, grouped by track exactly as the shelf is organized.
 *
 * CHANGE 2 (iii) CONFORM (Nov 3, 2026): the dropdown's sections
 * are Certs as the MAIN topic + Stores — the certifications stand
 * first, as built, and a Stores section follows (the Station
 * Store storefront + the Etsy shop, the Desk's merchandise
 * storefronts; the same two destinations the Station Store hub
 * carries). The menu adds the section; nothing above changes.
 *
 * A WAYFINDING LAYER, NOT A REPLACEMENT (Presence Law): the tab
 * bar, the certbar, the Station chip, and every other standing
 * door render exactly as before; this menu only ADDS a path to
 * the same destinations. Its list is the chrome's own CERT_GROUPS
 * (components/ChromeNav.tsx) — the same set the certbar doors and
 * the footer directory carry — so the three can never drift.
 * Group headings are the groups' doors (the chooser form of
 * record: a multi-credential door lands on its chooser; EMT's
 * door is its one desk, so its section carries no duplicate row).
 * Listing a door changes no gate posture: every destination keeps
 * exactly the access it has today.
 *
 * Corner stand-down follows the ChromeNav standard: on Mental
 * Health Corner and Kids Corner routes this renders NOTHING —
 * suppressed in render code, not merely CSS-hidden — and the
 * layout mounts it under the same Suspense discipline (fallback
 * null), so prerendered Corner HTML ships zero commerce chrome.
 *
 * Behavior: the button toggles the panel; the panel closes on
 * selection, on an outside pointer press, on Escape (focus
 * returns to the button), and on any navigation. The current
 * door carries aria-current="page" (the group's door whenever
 * any cert in its group is current — the CertBarNav read).
 *
 * CERTIFICATIONS LABEL CONFORM (Nov 5, 2026 — Eric's direction
 * via the seat: "label the menu CERTIFICATIONS AND MAKE IT
 * BIGGER AND STILL BE A DROP DOWN MENU"): the button now carries
 * the visible CERTIFICATIONS label beside its glyph, at a larger
 * presentation (globals.css .hamburger-btn), and its accessible
 * name is "Certifications". The panel, its list, and its
 * behavior are unchanged — the same drop-down opens the same
 * certifications list. With the homepage's certification row
 * removed the same day ("Its in the hamburger menu"), this menu
 * is the certifications' home in the chrome.
 */
export default function HamburgerMenu() {
  const pathname = usePathname();
  /* The panel is open FOR a pathname: it remembers the route it
     was opened on, so a navigation (selection included) closes it
     by derivation — no route survives with the panel up. */
  const [openFor, setOpenFor] = useState<string | null | undefined>(undefined);
  const open = openFor !== undefined && openFor === pathname;
  const close = () => setOpenFor(undefined);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        close();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open ]);

  if (isCornerPath(pathname)) return null;

  return (
    <div className="hamburger" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="hamburger-btn"
        aria-label="Certifications"
        title="Certifications"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="cert-menu"
        onClick={() => (open ? close() : setOpenFor(pathname))}
      >
        <svg
          viewBox="0 0 24 24"
          className="hamburger-glyph"
          aria-hidden="true"
          role="presentation"
        >
          <path
            d="M4 7h16M4 12h16M4 17h16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <span className="hamburger-btn-label"><span className="hb-full">CERTIFICATIONS</span><span className="hb-short" aria-hidden="true">CERTS</span></span>
      </button>
      {open ? (
        <nav className="cert-menu" id="cert-menu" aria-label="Certifications and stores">
          <p className="cert-menu-label">Certifications</p>
          {CERT_GROUPS.map((g) => {
            const groupCurrent =
              (g.chooser !== undefined && pathname === g.chooser) ||
              g.certs.some((c) => isCurrent(pathname, c.href));
            /* EMT holds one credential and its door IS that
               credential — the section carries the door once. */
            const doorIsTheCert =
              g.certs.length === 1 && g.certs[0].href === g.lead.href;
            return (
              <div
                key={g.group}
                className="cert-menu-group"
                role="group"
                aria-label={g.group}
              >
                <Link
                  href={g.lead.href}
                  className={`cert-menu-lead ${g.lead.cls}`}
                  aria-current={groupCurrent ? "page" : undefined}
                  onClick={close}
                >
                  {g.group}
                </Link>
                {doorIsTheCert
                  ? null
                  : g.certs.map((c) => (
                      <Link
                        key={c.href}
                        href={c.href}
                        className={`cert-menu-item ${c.cls}`}
                        aria-current={
                          isCurrent(pathname, c.href) ? "page" : undefined
                        }
                        onClick={close}
                      >
                        {c.label}
                      </Link>
                    ))}
              </div>
            );
          })}
          {/* Stores — Change 2 (iii): the section after the main
              topic. The Desk's own Digital Store first (an internal Link,
              Nov 8, 2026 -- Eric's re-home: "Under certifications
              menu. The digital store needs to be added."), then
              the external storefronts, plain anchors in the
              menu's item grammar; a selection closes the panel
              like every other row. */}
          <p className="cert-menu-label" style={{ marginTop: 16 }}>
            Stores
          </p>
          <div className="cert-menu-group" role="group" aria-label="Stores">
            <Link
              className="cert-menu-item"
              href="/store"
              aria-current={isCurrent(pathname, "/store") ? "page" : undefined}
              onClick={close}
            >
              Digital Store
            </Link>
            <a
              className="cert-menu-item"
              href="https://shop.thepreventiondesk.com"
              onClick={close}
            >
              Station Store
            </a>
            <a
              className="cert-menu-item"
              href="https://www.etsy.com/shop/ThePreventionDesk"
              onClick={close}
            >
              Etsy shop
            </a>
          </div>
          {/* Community — Prevention & Community Education as a
              named door in the grouped set (CD's Door Placement
              composition, Nov 7, 2026): necessary, not optional —
              when its homepage secdoor vacated for the purpose
              grid, this door keeps P&CE inside mobile navigation.
              One door, one destination, three registers (the
              homepage card · this door · the footer line). */}
          <p className="cert-menu-label" style={{ marginTop: 16 }}>
            Community
          </p>
          <div className="cert-menu-group" role="group" aria-label="Community">
            <Link
              className="cert-menu-item"
              href="/fire-education"
              aria-current={isCurrent(pathname, "/fire-education") ? "page" : undefined}
              onClick={close}
            >
              Prevention &amp; Community Education
            </Link>
          </div>
          {/* Wellbeing — Mental Health Debriefing as a named
              door in the grouped set (CD's Placement Ruling,
              Nov 8, 2026): its mobile home — when the homepage
              secdoor vacated for the purpose grid, this door
              keeps the Debriefing inside mobile navigation, in
              its own family group under its corner's name. */}
          <p className="cert-menu-label" style={{ marginTop: 16 }}>
            Wellbeing
          </p>
          <div className="cert-menu-group" role="group" aria-label="Wellbeing">
            <Link
              className="cert-menu-item"
              href="/profession/wellbeing"
              aria-current={isCurrent(pathname, "/profession/wellbeing") ? "page" : undefined}
              onClick={close}
            >
              Mental Health Debriefing
            </Link>
          </div>
          {/* Policies — PADDLE OPTION A (Nov 11, 2026; Eric's
              ruling via the seat: fix the site fully, then
              resubmit): the three policy doors, each named by its
              own policy, at their verification URLs of record
              (/terms · /privacy · /refund — the Oct 28 fence: the
              URLs do not move or rename). Seated here, in the
              menu's grouped idiom, the policies stand reachable
              from the main navigation on every face, desktop and
              phone alike; the doors land (by the standing 308s in
              next.config.ts) on their sections of the consolidated
              /legal page, whose content stays whole. The footer
              policy row carries the same three doors in its own
              register — one door, one destination, two registers. */}
          <p className="cert-menu-label" style={{ marginTop: 16 }}>
            Policies
          </p>
          <div className="cert-menu-group" role="group" aria-label="Policies">
            <Link
              className="cert-menu-item"
              href="/terms"
              aria-current={isCurrent(pathname, "/terms") ? "page" : undefined}
              onClick={close}
            >
              Terms
            </Link>
            <Link
              className="cert-menu-item"
              href="/privacy"
              aria-current={isCurrent(pathname, "/privacy") ? "page" : undefined}
              onClick={close}
            >
              Privacy
            </Link>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
