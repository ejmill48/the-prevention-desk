"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isCornerPath } from "@/lib/corner";

/**
 * The layout's tab bar + certification bar (Doctrine Fix Pass, FIX-16 /
 * FIX-20). Client component so the current door carries
 * aria-current="page" (NAV-2): the tab or certbar entry for the page
 * you are on. The Daily Size-Up tab points at the real /qotd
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
  { href: "/qotd", label: "The Daily Size-Up" },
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
      { href: "/cert/ff1", cls: "acc-ff1", label: "Firefighter I" },
      { href: "/cert/ff2", cls: "acc-ff2", label: "Firefighter II" },
      { href: "/cert/fire-officer-1", cls: "acc-fo1", label: "Fire Officer I" },
      { href: "/cert/driver-operator", cls: "acc-do", label: "Driver/Operator" },
    ],
  },
  {
    group: "Fire Inspector",
    lead: { href: "/cert/cfi", cls: "gl-insp" },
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
    lead: { href: "/cert/hazmat-awareness", cls: "gl-haz" },
    certs: [
      { href: "/cert/hazmat-awareness", cls: "acc-hazaw", label: "HazMat Awareness" },
      { href: "/cert/hazmat-operations", cls: "acc-hazop", label: "HazMat Operations" },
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
 *
 * CONDENSED TO DOORS (Shared Chrome Cure, Oct 29, 2026 — Main's
 * Charge 1 under the Simple + Organized law; QA's duplicated-chrome
 * adjudication, estate-wide extension): the bar printed the whole
 * directory — a group lead plus every cert link, fourteen anchors
 * stacked ahead of every interior face's own content. It now
 * renders the four track DOORS only (each group's lead, which was
 * always a link to the track's lead desk). Every cert destination
 * survives behind its door: the lead desks door onward inside
 * their families, /products carries the desks as doors, and the
 * footer link row on the same page prints the full cert directory
 * untouched — reachability is unchanged, the shouting is over.
 * The lead carries aria-current whenever the current page is any
 * cert in its group, so the "you are here" read survives the
 * condensation.
 */
export function CertBarNav({ pathname }: { pathname: string | null }) {
  return (
    <nav className="certbar" aria-label="Certifications">
      <span className="certbar-label">Certifications:</span>
      {CERT_GROUPS.map((g) => (
        <span key={g.group} className="cb-group" role="group" aria-label={g.group}>
          <Link
            href={g.lead.href}
            className={`cb-tab cb-lead ${g.lead.cls}`}
            aria-current={g.certs.some((c) => isCurrent(pathname, c.href)) ? "page" : undefined}
          >
            {g.group}
          </Link>
        </span>
      ))}
    </nav>
  );
}

/**
 * The homepage's slim top track bar (RESTORED by Eric's word,
 * Oct 28, 2026, 22:38 EDT: "Put Firefighter, EMT, HAZMAT, FIRE
 * INSPECTOR back at the top like it was."). It stands in the header
 * on the homepage only, in the confirmed strike's bar form
 * (Homepage Concept Mockup - E-1 CONFIRMED Strike - My Career
 * Header - 2026-10-28.png): the CERTIFICATIONS lead + the four
 * tracks in ERIC'S order and spellings — Firefighter · EMT ·
 * HazMat · Fire Inspector. EMT prints as written on this bar by
 * his own word: the NREMT label rule governs the pathway doors
 * and the mid-page row, never this bar (the Per-Tab Pass's CS-7
 * group-lead conform RETIRED as superseded by the same word).
 * The certbar conforms ride this bar: HazMat presents Awareness +
 * Operations (CS-5) and Fire Inspector presents FI-I · FI-II ·
 * CFI (CS-6) — the grouped desks from the bar itself. This bar
 * supersedes the Oct 28, 2026, 22:21 EDT "no row at the top"
 * carry FOR THE TRACK BAR ONLY: the five journey DOORS stay
 * mid-page with the journey section, as ruled.
 *
 * ALL FOUR ITEMS ARE DOORS (Eric, Oct 28, 2026, 22:45 EDT): the
 * bar renders the chrome's own CERT_GROUPS structure — group
 * leads as doors to each track's lead desk with their cert sets
 * attached — in Eric's bar order (Firefighter · EMT · HazMat ·
 * Fire Inspector), not a second mechanism. Firefighter's set
 * carries Driver/Operator inside the Firefighter family (Eric's
 * Oct 17, 2026 ruling: the D/O desk rides the Firefighter tab,
 * never its own top-level door). EMT's door is the NREMT desk;
 * HazMat's group presents both desks (lead = Awareness, the
 * track's lead desk, with Operations attached); Fire Inspector's
 * group presents all three credentials (lead = CFI, Eric's
 * CFI-first order, with FI-I and FI-II attached).
 *
 * SETS RETIRED, DOORS STAND (Shared Chrome Cure, Oct 29, 2026 —
 * adjudication recorded in the cure's build record): the Oct 29
 * estate-wide condensation (Main's Charge 1; QA's extension) is
 * the later owner word and it governs the bar's FORM: the four
 * doors stand at the top in Eric's order and spellings exactly as
 * the Oct 28 ruling placed them, and the attached cert sets — the
 * printed directory — retire here as on every other face. The
 * destinations live behind the doors (lead desks' family doors ·
 * /products · the footer's full directory on the same page).
 */
const HOME_BAR_ORDER = ["Firefighter", "EMT", "HazMat", "Fire Inspector"];

export function HomeTrackBar() {
  return (
    <nav className="certbar" aria-label="Certifications">
      <span style={{ color: "#f0765b", fontWeight: 800, letterSpacing: "0.14em" }}>
        CERTIFICATIONS
      </span>
      {HOME_BAR_ORDER.map((name) => {
        const g = CERT_GROUPS.find((x) => x.group === name)!;
        return (
          <span key={g.group} className="cb-group" role="group" aria-label={g.group}>
            <Link href={g.lead.href} className={`cb-tab cb-lead ${g.lead.cls}`}>
              {g.group}
            </Link>
          </span>
        );
      })}
    </nav>
  );
}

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
          >
            {t.label}
          </Link>
        ))}
      </nav>
      {pathname === "/" ? <HomeTrackBar /> : <CertBarNav pathname={pathname} />}
    </>
  );
}

export default function ChromeNav() {
  const pathname = usePathname();
  if (isCornerPath(pathname)) return null;
  return <ChromeNavShell pathname={pathname} />;
}
