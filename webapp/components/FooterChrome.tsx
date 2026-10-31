"use client";

import Link from "next/link";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import FooterJoinLink from "@/components/FooterJoinLink";
import RefundShortForm from "@/components/RefundShortForm";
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
        <Link href="/officers">Officers &amp; Departments</Link>
        <Link href="/products#crew">Crew packs</Link>
        <Link href="/calculators">Code Calculators</Link>
        <Link href="/library">My Library</Link>
        <Link href="/profile">My Career</Link>
        <Link href="/legal">Privacy, Terms &amp; Refunds</Link>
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
          <Link href="/cert/hazmat-operations">HazMat Operations</Link>
        </span>
        <FooterJoinLink />
      </div>
      <p className="fine">
        Original practice questions written to the official exam blueprints — never copied
        from live exams, and no result is guaranteed. Exam names and marks belong to ICC,
        NFPA, and NREMT. <RefundShortForm />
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
