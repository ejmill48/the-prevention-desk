"use client";

import Link from "next/link";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import FooterJoinLink from "@/components/FooterJoinLink";
import SocialFollow from "@/components/SocialFollow";
import { isCornerPath } from "@/lib/corner";

/**
 * The footer's commerce block: the product/cert link row and the
 * refund-policy fine line. Isolated as a client component so the
 * Corner stand-down happens in RENDER CODE (Sweep #2 L6-01, the FC-08
 * standard): on Mental Health Briefing routes none of this is rendered
 * — not the links, not the join link, not the refund line — and the
 * layout's Suspense fallback is null, so prerendered Corner HTML
 * ships none of it either. The footer's non-commerce lines (brand,
 * contact, the Corner's own doors, the copyright line) stay in the
 * server layout and print everywhere, Corner included — the static
 * Corner footer's shape.
 */
function FooterCommerce() {
  const pathname = usePathname();
  if (isCornerPath(pathname)) return null;
  return (
    <>
      <div className="foot-links">
        <Link href="/products">Products</Link>
        <Link href="/profession">The Profession</Link>
        {/* DEPARTMENTS DOORS CONFORM (pair settlement, Oct 30, 2026):
            this door carried the departments label to /officers, which
            308s into the Training Division console's lock — a stranger
            met the console where the name promised the offer. Public
            departments doors door to the offer face (/departments,
            the ChromeNav tab's own target); the console is reached
            through the offer or sign-in, never as a public
            departments door. Label unchanged. */}
        <Link href="/departments">Officers &amp; Departments</Link>
        <Link href="/store/department#crew">Crew packs</Link>
        <Link href="/calculators">Code Calculators</Link>
        <Link href="/library">My Library</Link>
        <Link href="/profile">My Career</Link>
        <Link href="/about">About</Link>
        {/* PREVENTION & COMMUNITY EDUCATION — the footer
            directory line (CD's Door Placement composition,
            Nov 7, 2026): the directory is the estate's
            completeness guarantee, so the promoted door stands
            here estate-wide at zero width cost, beside the
            homepage purpose card and the hamburger door — one
            door, one destination, three registers. */}
        <Link href="/fire-education">Prevention &amp; Community Education</Link>
        {/* MENTAL HEALTH DEBRIEFING — the footer directory line
            (CD's Placement Ruling, Nov 8, 2026): the promoted
            door stands in the directory estate-wide beside its
            purpose card, its Professional Home door card, and
            its hamburger door — one door, one destination,
            four registers. */}
        <Link href="/profession/wellbeing">Mental Health Debriefing</Link>
        <span className="cb-group" role="group" aria-label="Firefighter">
          <span className="cb-tab" aria-hidden="true">Firefighter</span>{" "}
          <Link href="/cert/ff1">Firefighter I</Link>{" "}
          <Link href="/cert/ff2">Firefighter II</Link>{" "}
          <Link href="/cert/fire-officer-1">Fire Officer I</Link>{" "}
          <Link href="/cert/driver-operator">Driver/Operator</Link>
        </span>
        <span className="cb-group" role="group" aria-label="Fire Inspector">
          <span className="cb-tab" aria-hidden="true">Fire Inspector</span>{" "}
          <Link href="/cert/cfi">NFPA Certified Fire Inspector</Link>{" "}
          <Link href="/cert/fi1">ICC Fire Inspector I</Link>{" "}
          <Link href="/cert/fi2">ICC Fire Inspector II</Link>
        </span>
        <span className="cb-group" role="group" aria-label="EMT">
          <span className="cb-tab" aria-hidden="true">EMT</span>{" "}
          <Link href="/cert/emt">NREMT / EMT</Link>
        </span>
        <span className="cb-group" role="group" aria-label="HazMat">
          <span className="cb-tab" aria-hidden="true">HazMat</span>{" "}
          <Link href="/cert/hazmat-awareness">HazMat Awareness</Link>{" "}
          <Link href="/cert/hazmat-operations">HazMat Operations</Link>{" "}
          <Link href="/cert/hazmat-technician">HazMat Technician</Link>
        </span>
        <FooterJoinLink />
      </div>
      <p className="fine">
        Original practice questions written to ICC&apos;s published exam blueprints — never copied
        from live exams, and no result is guaranteed. Exam names and marks belong to ICC,
        NFPA, and NREMT.
      </p>
      {/* THE POLICY ROW - ONE HOME FOR THE POLICY DOORS (Eric's
          placement direction, Nov 7, 2026, 11:44 PST: "Put the
          policies at the bottom above the social media"; CD's
          footer form, same date): one line in the footer's
          register, directly above the social row, three doors
          named by their own policies - About The Prevention
          Desk (/legal#about), Correction & Challenge Policy
          (/legal#corrections), Privacy, Terms & Refunds (/legal,
          the standing combined door, label and target unchanged,
          moved here from the links row to join the row as its
          third door - one home, not two). The homepage's trust
          strip keeps its two claims as page content, linkless;
          their doors live here now. At phone widths the line
          wraps as one centered line breaking BETWEEN doors: each
          door rides nowrap with its separator, no door splits.
          OVERFLOW CURE (Nov 8, 2026 - QA's element-level pin on
          the header finding's second limb): in the plain inline
          form the wrap claim failed - no break opportunity stood
          between the second span and the bare third anchor, so
          the pair formed one unbreakable run and the centered
          line overflowed both edges (document scrollWidth
          453-457 at 360-432, the row's right edge the document
          width). Each door now rides as an inline-block unit:
          the breaks between doors are structural, no door
          splits, and the longest door (207px) fits the
          narrowest phone content width whole.
          The row stands inside the commerce block, so the
          Corner stand-down governs it as it governs the rest.
          PADDLE OPTION A (Nov 11, 2026 — Eric's ruling via the
          seat: fix the site fully, then resubmit): the row's
          third door, the standing combined "Privacy, Terms &
          Refunds" door to /legal, SPLITS into the three policies
          named one by one — Terms · Privacy · Refunds — each at
          its verification URL of record (/terms · /privacy ·
          /refund; the Oct 28 fence: the URLs do not move), so
          each policy stands clearly accessible by its own name.
          The doors land (by the standing 308s) on their sections
          of the same consolidated /legal page; no legal content
          moves, and the row's other two doors (/legal#about ·
          /legal#corrections) stand unchanged. The hamburger
          menu's Policies group carries the same three doors in
          the header register — one door, one destination, two
          registers. Each new door rides its own inline-block
          nowrap unit like the rest, so the wrap discipline (no
          door splits) is unchanged. */}
      <p className="fine" style={{ textAlign: "center" }}>
        <span style={{ display: "inline-block", whiteSpace: "nowrap" }}>
          <Link href="/legal#about">About The Prevention Desk</Link>{" · "}
        </span>
        <span style={{ display: "inline-block", whiteSpace: "nowrap" }}>
          <Link href="/legal#corrections">Correction &amp; Challenge Policy</Link>{" · "}
        </span>
        <span style={{ display: "inline-block", whiteSpace: "nowrap" }}>
          <Link href="/terms">Terms</Link>{" · "}
        </span>
        <span style={{ display: "inline-block", whiteSpace: "nowrap" }}>
          <Link href="/privacy">Privacy</Link>
        </span>
      </p>
      {/* THE SOCIAL ROW — FOOTER, MAIN PAGE ONLY (the settlement:
          Eric via the seat, Oct 29, 2026, 00:48 EDT — "The social
          media is on footer only main page"). The row renders here
          and only here: this mount fires solely when the pathname
          is exactly "/", inside the commerce block (so the Corner
          stand-down above still governs it), and nowhere else in
          the footer, the site, or the homepage's closing band.
          The row is a distinct element from any Dispatch door; the
          two never merge. Set, order, and hrefs are the settled six
          of record in lib/socials.ts (FOOTER_SOCIAL_LINKS), rendered
          by SocialFollow; labels name their destinations in words,
          no follower counts, no claims. */}
      {pathname === "/" ? <SocialFollow variant="footer" /> : null}
    </>
  );
}

export default function FooterChrome() {
  return (
    <Suspense fallback={null}>
      <FooterCommerce />
    </Suspense>
  );
}
