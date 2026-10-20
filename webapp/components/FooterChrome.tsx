"use client";

import Link from "next/link";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import FooterJoinLink from "@/components/FooterJoinLink";
import { isCornerPath } from "@/lib/corner";

/**
 * The footer's commerce block: the product/cert link row and the
 * refund-policy fine line. Isolated as a client component so the
 * Corner stand-down happens in RENDER CODE (Sweep #2 L6-01, the FC-08
 * standard): on Mental Health Corner routes none of this is rendered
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
          <Link href="/cert/ff1">Firefighter 1</Link>{" "}
          <Link href="/cert/ff2">Firefighter 2</Link>{" "}
          <Link href="/cert/driver-operator">Driver/Operator</Link>
        </span>
        <span className="cb-group" role="group" aria-label="Fire Inspector">
          <span className="cb-tab" aria-hidden="true">Fire Inspector</span>{" "}
          <Link href="/cert/cfi">NFPA Certified Fire Inspector</Link>{" "}
          <Link href="/cert/fi1">ICC Fire Inspector 1</Link>{" "}
          <Link href="/cert/fi2">ICC Fire Inspector 2</Link>
        </span>
        <span className="cb-group" role="group" aria-label="EMT">
          <span className="cb-tab" aria-hidden="true">EMT</span>{" "}
          <Link href="/cert/emt">NREMT / EMT</Link>
        </span>
        <span className="cb-group" role="group" aria-label="HazMat">
          <span className="cb-tab" aria-hidden="true">HazMat</span>{" "}
          <Link href="/cert/hazmat-awareness">Hazmat Awareness</Link>{" "}
          <Link href="/cert/hazmat-operations">Hazmat Operations</Link>
        </span>
        <FooterJoinLink />
      </div>
      <p className="fine">
        Original practice questions written to the official exam blueprints — never copied
        from live exams, and no result is guaranteed. Exam names and marks belong to ICC,
        NFPA, and NREMT. Refund policy: full refund within 14 days if never
        accessed; once accessed, sales are final — except a broken file or an
        accidental double charge, which we always fix or refund.
      </p>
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
