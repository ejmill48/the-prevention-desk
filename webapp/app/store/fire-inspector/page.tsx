import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FamilyDoorsPage } from "@/components/FamilyDoors";
import { familyBySlug } from "@/lib/product-groups";

/**
 * THE FIRE INSPECTOR FAMILY'S DOORS PAGE (Eric's store ruling,
 * Nov 7, 2026, 12:12 PST: the families move behind their
 * doors). The family's section stood on /store until this
 * build; it stands here now, whole, rendered by
 * components/FamilyDoors.tsx — its certs as doors, each
 * landing on that cert's own store page. Registered as a
 * static sibling of /store/[group] in lib/route-validity.ts
 * in this same build (the Voice Drills rule).
 */
export const metadata: Metadata = {
  title: "FIRE INSPECTOR family — The Digital Store — The Prevention Desk",
  alternates: { canonical: "/store/fire-inspector" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/store/fire-inspector",
    locale: "en_US",
    title: "FIRE INSPECTOR family — The Digital Store — The Prevention Desk",
    description: "ICC Fire Inspector I · ICC Fire Inspector II · NFPA Certified Fire Inspector, adjacent inside the family.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "FIRE INSPECTOR family — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "FIRE INSPECTOR family — The Digital Store — The Prevention Desk",
    description: "ICC Fire Inspector I · ICC Fire Inspector II · NFPA Certified Fire Inspector, adjacent inside the family.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "FIRE INSPECTOR family — The Prevention Desk" }],
  },
  description: "ICC Fire Inspector I · ICC Fire Inspector II · NFPA Certified Fire Inspector, adjacent inside the family.",
};

export default function FireInspectorFamilyPage() {
  const family = familyBySlug("fire-inspector");
  if (!family) notFound();
  /* Estate Conform Wave 2 (Nov 15, 2026): the commerce scope
     (.cmr in globals.css) wraps the standing family doors —
     dress only; the component and its doors are untouched. */
  return (
    <div className="cmr">
      <FamilyDoorsPage family={family} />
    </div>
  );
}
