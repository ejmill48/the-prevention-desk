import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import LabFamilyRoom from "@/components/LabFamilyRoom";
import { LAB_FAMILY_DOORS } from "@/lib/lab-door-dressing";

/**
 * The MAYDAY Transmitter's room (the hub door cure, CD Addendum 3,
 * Nov 14, 2026): the family presents as ONE DOOR on the Lab hub's
 * first screen — its whole count on the face — and the five
 * scenario doors stand here behind it, each with its own tile +
 * hook (lib/lab-door-dressing.ts). The scenario faces themselves
 * are untouched; this face is the family's index, nothing more.
 */
const FAMILY = LAB_FAMILY_DOORS.mayday;

export const metadata: Metadata = {
  title: "MAYDAY Transmitter — The Training Lab — The Prevention Desk",
  alternates: { canonical: "/lab/mayday-transmitter" },
  openGraph: {
    title: "MAYDAY Transmitter — The Training Lab — The Prevention Desk",
    description: "Five MAYDAY scenarios in the Training Lab: declare the call — LUNAR/UCAN transmissions built under pressure, one scenario at a time.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "MAYDAY Transmitter — The Training Lab" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "MAYDAY Transmitter — The Training Lab — The Prevention Desk",
    description: "Five MAYDAY scenarios in the Training Lab: declare the call — LUNAR/UCAN transmissions built under pressure, one scenario at a time.",
    images: ["/og-image.png"],
  },
  description:
    "Five MAYDAY scenarios in the Training Lab: declare the call — LUNAR/UCAN transmissions built under pressure, one scenario at a time.",
};

export default function MaydayTransmitterPage() {
  return (
    <section>
      <p className="qotd-domain">Training Lab · Size-Up Studio + MAYDAY Transmitter</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>{FAMILY.title}</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        {FAMILY.line} {FAMILY.count} — each one walks you to the moment the call belongs, and
        grades the transmission you build there.
      </p>
      <Suspense fallback={<p className="lede">Hold on — checking your access…</p>}>
        <LabFamilyRoom doors={FAMILY.doors} />
      </Suspense>
      <p style={{ marginTop: 18 }}>
        <Link href="/lab">← The Training Lab</Link>
      </p>
    </section>
  );
}
