"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isCornerPath } from "@/lib/corner";

/**
 * The layout's tab bar + certification bar (Doctrine Fix Pass, FIX-16 /
 * FIX-20). Client component so the current door carries
 * aria-current="page" (NAV-2): the tab or certbar entry for the page
 * you are on. Anchor-tabs are banned (NAV-10) — and Get the App is a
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
/* THE ROW'S COMPOSITION (Eric, Nov 8, 2026, 12:25 PST,
 * SUPERSEDING his 12:20 one-row charge of the same hour and
 * the Nov 7 Size-Up-leads direction below): "Training labs
 * should be where daily size up is on top row. No daily size
 * up there. It is already on the page lower." Training Lab
 * LEADS the row from the seat The Daily Size-Up held; the
 * Size-Up is OFF the row entirely - its lower-page presence
 * (the daily doors and the Size-Up faces) stands untouched,
 * no duplicate. At phone widths the five chips stand on ONE
 * row (the .tabs phone form in globals.css); the one label
 * that cannot fit whole (Fire/EMS Cadets) takes its short
 * form there under his CERTS label ruling of the same
 * morning - never clipped, never overflowed - with the full
 * name standing in aria-label/title. */
/* Tab order (Eric's direction, Nov 7, 2026, on his own
 * screenshot of the served homepage: "Move daily size up to
 * the left of cadets"): The Daily Size-Up leads the row —
 * up into the main nav row, to the LEFT of the Fire/EMS Cadets
 * door — where at phone widths it wrapped alone onto a
 * second row. The Cadet tab's first position (E1, Oct 19,
 * 2026) is superseded in ORDER only; it stands second. */
const TABS: { href: string; label: string; short?: string; app?: boolean }[] = [
  /* Website Construction increment 01 (Dec 19, 2026): the canonical
   * Academies index (the 152-slot curriculum, data-driven from the
   * canonical navigation registry) joins the main nav row, first —
   * it is the curriculum's front door. */
  { href: "/academies", label: "Academies" },
  /* Website Construction increment 03 (Dec 19, 2026): the Career
   * Passport (the academies' lesson ledger) joins the row beside
   * its parent door. The student dashboard already stands in this
   * row as My Career (/profile). */
  { href: "/academies/passport", label: "Passport", short: "Passport" },
  { href: "/lab", label: "Training Lab" },
  { href: "/cadet", label: "Fire/EMS Cadets", short: "Cadets" },
  { href: "/get-hired", label: "Get Hired" },
  { href: "/products", label: "Products" },
  { href: "/departments", label: "Departments" },
  { href: "/profile", label: "My Career" },
];

/**
 * E2 (Cadet/Header digestion, Oct 19, 2026): each group label is now a
 * LINK — originally to the track's lead desk. The label keeps
 * its #a7b0ba label color (7.23:1 measured) and gains the group's lead
 * cert accent as an inset underline, so it reads as the group's door,
 * not a ninth cert link.
 *
 * THE CHOOSER FORM (Organization Pass Lane 1, Oct 30, 2026 —
 * OWNER-RULED, Eric via Main: "Same thing with the others. Click
 * firefighter and it should take you to the page that lists the
 * certifications you can go to." · the Inspector press "take me to
 * nfpa cfi. It should take you to a page showing which Certification
 * are you looking for?"): a multi-credential group's lead no longer
 * routes into one credential of several — it lands on the group's
 * CHOOSER (/cert/…), the page that lists the certifications you
 * can go to, and the credential is picked there. A clean path:
 * tab → chooser → credential. EMT holds one credential, so its
 * lead still lands on its one desk — the path's end, no chooser.
 * The certs sets below are unchanged: every destination survives,
 * now picked on the chooser instead of delivered by the tab.
 *
 * Exported for the top-left hamburger (Eric's direction, Nov 2,
 * 2026 — components/HamburgerMenu.tsx): its dropdown lists THIS
 * set, grouped as here, so the menu, the certbar, and the footer
 * directory can never drift apart.
 */
export const CERT_GROUPS: {
  group: string;
  lead: { href: string; cls: string };
  chooser?: string;
  certs: { href: string; cls: string; label: string }[];
}[] = [
  {
    group: "Firefighter",
    lead: { href: "/cert/firefighter", cls: "gl-ff" },
    chooser: "/cert/firefighter",
    certs: [
      { href: "/cert/ff1", cls: "acc-ff1", label: "Firefighter I" },
      { href: "/cert/ff2", cls: "acc-ff2", label: "Firefighter II" },
      { href: "/cert/fire-officer-1", cls: "acc-fo1", label: "Fire Officer I" },
      { href: "/cert/driver-operator", cls: "acc-do", label: "Driver/Operator" },
    ],
  },
  {
    group: "Fire Inspector",
    lead: { href: "/cert/fire-inspector", cls: "gl-insp" },
    chooser: "/cert/fire-inspector",
    certs: [
      { href: "/cert/cfi", cls: "acc-cfi", label: "NFPA Certified Fire Inspector" },
      { href: "/cert/fi1", cls: "acc-fi1", label: "ICC Fire Inspector I" },
      { href: "/cert/fi2", cls: "acc-fi2", label: "ICC Fire Inspector II" },
    ],
  },
  {
    group: "EMT",
    lead: { href: "/cert/emt", cls: "gl-emt" },
    certs: [{ href: "/cert/emt", cls: "acc-emt", label: "NREMT / EMT" }],
  },
  {
    group: "HazMat",
    lead: { href: "/cert/hazmat", cls: "gl-haz" },
    chooser: "/cert/hazmat",
    certs: [
      { href: "/cert/hazmat-awareness", cls: "acc-hazaw", label: "HazMat Awareness" },
      { href: "/cert/hazmat-operations", cls: "acc-hazop", label: "HazMat Operations" },
    ],
  },
];

export function isCurrent(pathname: string | null, href: string) {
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
 * THE CERTIFICATIONS BAR STOOD HERE — REMOVED (Nov 6, 2026 —
 * Eric's finding at the seat, on the served /gift page: "The
 * certifications under cadets came back after you click off
 * home page."). The CertBarNav strip rode every interior page
 * under the tab row; Eric's Nov 5 direction had already taken
 * the row off the homepage, and his Nov 6 word retires it from
 * interiors too — the strip now rides NO face. The
 * certifications live in the CERTIFICATIONS dropdown
 * (components/HamburgerMenu.tsx, reading CERT_GROUPS above,
 * which stands), the group choosers, /products, and the footer
 * directory. Every destination the bar doored to survives
 * behind those doors.
 */

/**
 * THE HOMEPAGE TRACK BAR STOOD HERE — REMOVED (Nov 5, 2026 —
 * Eric's direction via the seat: "Get rid of the row with the
 * certifications. Its in the hamburger menu."). HomeTrackBar —
 * the CERTIFICATIONS lead + Firefighter · EMT · HazMat · Fire
 * Inspector tile row the header carried on the homepage only —
 * is out whole: the certifications live in the CERTIFICATIONS
 * dropdown (components/HamburgerMenu.tsx), and the homepage
 * header now runs masthead → tab row with no certification row
 * under it. The destinations the row doored to are unchanged and
 * stand behind their doors (the group choosers, /products, the
 * footer directory, the dropdown itself). The interior
 * CertBarNav above stands untouched.
 */

/**
 * MY CAREER STANDS ONCE — ESTATE-WIDE FORM (Shared Chrome Cure,
 * Oct 29, 2026 — Main's Charge 1; QA's duplicated-chrome
 * adjudication, estate-wide extension): My Career stands ONCE,
 * top-right in the header — the AuthNav career door, its ruled
 * place (Oct 28 cascade). The tab row ALSO carried it, one
 * viewport holding the door twice; the Mobile Homepage Conform
 * (Oct 29, 2026) first dropped it from the row at phone widths
 * (render gate — the duplicate absent from the phone DOM, where
 * the chrome censuses count presences), and this cure makes the
 * row's form the same at EVERY width: the row reads the five —
 * Cadet · Get Hired · Products · Training Lab · The Daily
 * Size-Up — and /profile is reached by its header door (and the
 * footer's), as ruled. No destination moves; the duplicate goes.
 */
export function ChromeNavShell({ pathname }: { pathname: string | null }) {
  const tabs = TABS.filter((t) => t.href !== "/profile");
  return (
    <>
      <nav className="tabs" aria-label="Main">
        {tabs.map((t) => (
          <Link
            key={t.href}
            className="tab"
            href={t.href}
            aria-current={isCurrent(pathname, t.href) ? "page" : undefined}
            aria-label={t.short ? t.label : undefined}
            title={t.short ? t.label : undefined}
          >
            {t.short ? (
              <>
                <span className="tab-full">{t.label}</span>
                <span className="tab-short">{t.short}</span>
              </>
            ) : (
              t.label
            )}
          </Link>
        ))}
      </nav>
      {/* NO certification bar renders anywhere (Nov 6, 2026 —
          see the retirement note at CertBarNav's old stand). */}
    </>
  );
}

export default function ChromeNav() {
  const pathname = usePathname();
  if (isCornerPath(pathname)) return null;
  return <ChromeNavShell pathname={pathname} />;
}
