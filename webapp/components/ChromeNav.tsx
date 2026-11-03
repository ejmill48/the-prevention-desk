"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { isCornerPath } from "@/lib/corner";

/**
 * The layout's tab bar + certification bar (Doctrine Fix Pass, FIX-16 /
 * FIX-20). Client component so the current door carries
 * aria-current="page" (NAV-2): the tab or certbar entry for the page
 * you are on. The Daily Size-Up (nav: QOTD) tab points at the real /qotd
 * page — anchor-tabs are banned (NAV-10) — and Get the App is a
 * utility door, never a primary tab (naming dictionary), so it no
 * longer sits in the tab bar.
 *
 * Corner stand-down (Sweep #2 L6-01, the FC-08 standard): on Mental
 * Health Corner routes this renders NOTHING — suppressed in render
 * code, not merely CSS-hidden — and the layout's Suspense fallback is
 * null, so prerendered Corner HTML ships zero commerce chrome. The
 * shell below survives only as the aria-current-free markup the client
 * component itself renders once the pathname is known.
 *
 * Cadet/Header pass (Oct 19, 2026): the tab bar opens with the Cadet
 * tab (E1 — the Start door promoted + renamed, FIRST among the tabs),
 * and the member-home tab carries its new door name, "My Career" (E3;
 * the href is unchanged — the rename is at the door, and the Career
 * Passport content path grows behind it).
 *
 * Hub Structure Amendments (Oct 19, 2026): The Profession nests under
 * the Cadet hub and My Library folds into My Career (owner
 * amendments). The routes are unchanged — they are rooms behind the
 * hubs now; estate footer doors + the homepage door preserve 1-tap
 * parity.
 */
/**
 * D-02 emoji-chrome cure (Front 2 Design Remediation, Oct 21, 2026;
 * lane O1-C): the tab labels carried emoji prefixes as their icon
 * system (a pictographic prefix per tab). Those prefixes are
 * removed — the tabs now carry the plain typeset pill treatment
 * the certbar directly below them and the footer link row already
 * use, and the header's icon language is the brand's own: the pair
 * lockup (Logo), the emblem-tools cut (StationChip), and the
 * inline SVG glyphs (AuthNav). No per-tab glyphs were invented:
 * the locked small-duty emblem cuts (tools / pulse, LOCKED.md
 * Amendment 3) are assigned to Desk Marks / station-chip duty,
 * and no locked per-tab icon assets exist — inventing a new icon
 * set was out of bounds for this cure. Label text itself is
 * unchanged apart from the removed prefixes.
 */
const TABS: { href: string; label: string; app?: boolean }[] = [
  { href: "/cadet", label: "Cadet" },
  { href: "/get-hired", label: "Get Hired" },
  { href: "/products", label: "Products" },
  { href: "/lab", label: "Training Lab" },
  { href: "/qotd", label: "QOTD" },
  { href: "/profile", label: "My Career" },
];

/**
 * E2 (Cadet/Header digestion, Oct 19, 2026): each group label is now a
 * LINK to the track's lead desk — the same targets as the homepage
 * track buttons (Firefighter → FF-I · Fire Inspector → CFI, Eric's
 * CFI-first order · EMT → EMT · HazMat → Awareness). The label keeps
 * its #a7b0ba label color (7.23:1 measured) and gains the group's lead
 * cert accent as an inset underline, so it reads as the group's door,
 * not a ninth cert link.
 */
const CERT_GROUPS: {
  group: string;
  lead: { href: string; cls: string };
  certs: { href: string; cls: string; label: string }[];
}[] = [
  {
    group: "Firefighter",
    lead: { href: "/cert/ff1", cls: "gl-ff" },
    certs: [
      { href: "/cert/ff1", cls: "acc-ff1", label: "Firefighter 1" },
      { href: "/cert/ff2", cls: "acc-ff2", label: "Firefighter 2" },
      { href: "/cert/driver-operator", cls: "acc-do", label: "Driver/Operator" },
    ],
  },
  {
    group: "Fire Inspector",
    lead: { href: "/cert/cfi", cls: "gl-insp" },
    certs: [
      { href: "/cert/cfi", cls: "acc-cfi", label: "NFPA Certified Fire Inspector" },
      { href: "/cert/fi1", cls: "acc-fi1", label: "ICC Fire Inspector I" },
      { href: "/cert/fi2", cls: "acc-fi2", label: "ICC Fire Inspector 2" },
    ],
  },
  {
    group: "EMT",
    lead: { href: "/cert/emt", cls: "gl-emt" },
    certs: [{ href: "/cert/emt", cls: "acc-emt", label: "NREMT / EMT" }],
  },
  {
    group: "HazMat",
    lead: { href: "/cert/hazmat-awareness", cls: "gl-haz" },
    certs: [
      { href: "/cert/hazmat-awareness", cls: "acc-hazaw", label: "Hazmat Awareness" },
      { href: "/cert/hazmat-operations", cls: "acc-hazop", label: "Hazmat Operations" },
    ],
  },
];

function isCurrent(pathname: string | null, href: string) {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(href + "/");
}

/**
 * The nav markup itself, hook-free, rendered by the client component
 * below once usePathname() resolves (Cache Components requires the
 * hook inside a Suspense boundary; the layout's fallback is null so
 * no route-blind chrome is ever baked into prerendered HTML).
 */
/**
 * The Certifications bar, hook-free. Lives in the chrome on every page
 * EXCEPT the homepage, where Eric's swap (Oct 22, 2026) trades places
 * with the credential tiles: the tiles lead the homepage from the top,
 * and this bar renders in the page flow below the hero (app/page.tsx
 * renders it there with pathname null — no cert is current at home).
 */
export function CertBarNav({ pathname }: { pathname: string | null }) {
  return (
    <nav className="certbar" aria-label="Certifications">
      <span className="certbar-label">Certifications:</span>
      {CERT_GROUPS.map((g) => (
        <span key={g.group} className="cb-group" role="group" aria-label={g.group}>
          <Link href={g.lead.href} className={`cb-tab cb-lead ${g.lead.cls}`}>
            {g.group}
          </Link>
          {g.certs.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className={c.cls}
              aria-current={isCurrent(pathname, c.href) ? "page" : undefined}
            >
              {c.label}
            </Link>
          ))}
        </span>
      ))}
    </nav>
  );
}


/**
 * Change 2 hamburger (seat ruling, Nov 3, 2026): a dropdown in the chrome
 * with Certs as the MAIN topic + Stores as its sections. It ADDS to the
 * existing tabs/certbar — nothing is removed. Certs list first, as the
 * main group, reusing the CERT_GROUPS links (group door + cert desks,
 * incl. the HazMat desks); Stores second (Station Store storefront +
 * Etsy shop). The Etsy link is the shop's canonical URL; its listings
 * were not verified from the page read (see build report).
 */
function HamburgerNav({ pathname }: { pathname: string | null }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <button
        type="button"
        className="tab"
        aria-expanded={open}
        aria-controls="hamburger-menu"
        aria-haspopup="true"
        onClick={() => setOpen((o) => !o)}
      >
        ☰ Menu
      </button>
      {open && (
        <div
          id="hamburger-menu"
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            zIndex: 80,
            minWidth: 280,
            background: "var(--paper)",
            border: "1px solid var(--line)",
            borderRadius: 12,
            padding: "14px 16px",
            boxShadow: "0 12px 34px rgba(16, 19, 22, 0.28)",
          }}
        >
          <p className="eyebrow" style={{ margin: 0 }}>
            Certs
          </p>
          {CERT_GROUPS.map((g) => (
            <div key={g.group} style={{ marginTop: 10 }}>
              <Link
                href={g.lead.href}
                className="doorlink"
                aria-current={isCurrent(pathname, g.lead.href) ? "page" : undefined}
              >
                {g.group}
              </Link>
              <ul style={{ margin: "6px 0 0 16px" }}>
                {g.certs.map((c) => (
                  <li key={c.href}>
                    <Link
                      href={c.href}
                      aria-current={isCurrent(pathname, c.href) ? "page" : undefined}
                    >
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="eyebrow" style={{ margin: "18px 0 0" }}>
            Stores
          </p>
          <ul style={{ margin: "6px 0 0 16px" }}>
            <li>
              <a href="https://shop.thepreventiondesk.com">Station Store</a>
            </li>
            <li>
              <a href="https://www.etsy.com/shop/ThePreventionDesk">Etsy shop</a>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}

export function ChromeNavShell({ pathname }: { pathname: string | null }) {
  return (
    <>
      <HamburgerNav pathname={pathname} />
      <nav className="tabs" aria-label="Main">
        {TABS.map((t) => (
          <Link
            key={t.href}
            className="tab"
            href={t.href}
            aria-current={isCurrent(pathname, t.href) ? "page" : undefined}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      {pathname !== "/" && <CertBarNav pathname={pathname} />}
    </>
  );
}

export default function ChromeNav() {
  const pathname = usePathname();
  if (isCornerPath(pathname)) return null;
  return <ChromeNavShell pathname={pathname} />;
}
