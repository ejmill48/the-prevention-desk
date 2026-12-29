import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FamilyDoorsPage } from "@/components/FamilyDoors";
import { familyBySlug } from "@/lib/product-groups";

/**
 * THE HAZMAT FAMILY'S DOORS PAGE (Eric's store ruling,
 * Nov 7, 2026, 12:12 PST: the families move behind their
 * doors). The family's section stood on /store until this
 * build; it stands here now, whole, rendered by
 * components/FamilyDoors.tsx — its certs as doors, each
 * landing on that cert's own store page. Registered as a
 * static sibling of /store/[group] in lib/route-validity.ts
 * in this same build (the Voice Drills rule).
 */
export const metadata: Metadata = {
  title: "HAZMAT family — The Digital Store — The Prevention Desk",
  alternates: { canonical: "/store/hazmat" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/store/hazmat",
    locale: "en_US",
    title: "HAZMAT family — The Digital Store — The Prevention Desk",
    description: "Awareness → Operations → Technician, in ladder order, adjacent inside the family.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "HAZMAT family — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "HAZMAT family — The Digital Store — The Prevention Desk",
    description: "Awareness → Operations → Technician, in ladder order, adjacent inside the family.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "HAZMAT family — The Prevention Desk" }],
  },
  description: "Awareness → Operations → Technician, in ladder order, adjacent inside the family.",
};

export default function HazmatFamilyPage() {
  const family = familyBySlug("hazmat");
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
