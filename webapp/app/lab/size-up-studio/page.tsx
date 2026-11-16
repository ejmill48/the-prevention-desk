import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import LabFamilyRoom from "@/components/LabFamilyRoom";
import { LAB_FAMILY_DOORS } from "@/lib/lab-door-dressing";

/**
 * The Command & Size-Up room (the hub door cure, CD Addendum 3,
 * Nov 14, 2026): the family presents as ONE DOOR on the Lab hub's
 * first screen — its whole count on the face — and the two
 * scenario doors stand here behind it, each with its own tile
 * (cut from its own passed Side A plate) + hook
 * (lib/lab-door-dressing.ts). The scenario faces themselves are
 * untouched; this face is the family's index, nothing more.
 */
const FAMILY = LAB_FAMILY_DOORS.sizeup;

export const metadata: Metadata = {
  title: "Command & Size-Up — The Training Lab — The Prevention Desk",
  alternates: { canonical: "/lab/size-up-studio" },
  openGraph: {
    title: "Command & Size-Up — The Training Lab — The Prevention Desk",
    description: "Two Size-Up Studio scenarios in the Training Lab: walk all four sides of the ranch, then compose the size-up report.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Command & Size-Up — The Training Lab" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Command & Size-Up — The Training Lab — The Prevention Desk",
    description: "Two Size-Up Studio scenarios in the Training Lab: walk all four sides of the ranch, then compose the size-up report.",
    images: ["/og-image.png"],
  },
  description:
    "Two Size-Up Studio scenarios in the Training Lab: walk all four sides of the ranch, then compose the size-up report.",
};

export default function SizeUpStudioPage() {
  return (
    <section>
      <p className="qotd-domain">Training Lab · Size-Up Studio + MAYDAY Transmitter</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>{FAMILY.title}</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        {FAMILY.line} {FAMILY.count} — the same ranch, two fires; the report unlocks when all
        four sides have been read.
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
