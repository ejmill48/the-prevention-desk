import type { Metadata } from "next";
import Link from "next/link";
import DoorRow from "@/components/DoorRow";

export const metadata: Metadata = {
  title: "ERG Chase — The Prevention Desk",
  alternates: { canonical: "/cert/hazmat-awareness/erg-chase" },
  description:
    "ERG Chase: Code Chase standing alone, in ERG terms — the stem shows a placard or an ID number; find the guide page against the clock. In build on the HazMat Awareness desk.",
  openGraph: {
    title: "ERG Chase — The Prevention Desk",
    description:
      "The pure chase on the book every Awareness responder carries: placard or ID to the guide page, against the clock. In build.",
    url: "https://thepreventiondesk.com/cert/hazmat-awareness/erg-chase",
    siteName: "The Prevention Desk",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "The Prevention Desk — Fire Service Exam Prep",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ERG Chase — The Prevention Desk",
    description:
      "The pure chase on the book every Awareness responder carries: placard or ID to the guide page, against the clock. In build.",
    images: ["/og-image.png"],
  },
};

/**
 * ERG Chase — PRESENCE FACE (Three Placement Faces lane, Oct 29,
 * 2026). Filed in the New Training Formats lane as Code Chase's named
 * standalone form (§2 + the mechanics conform: "Code Chase stands
 * alone only where a track wants the pure chase — its named
 * standalone form is ERG Chase (HazMat: placard/ID → guide page)")
 * and ruled BUILD ALL; its home was the reconciliation's ambiguous
 * residue, settled at the seat (Oct 29, 2026, delegated, reversible
 * on Eric's word): the HazMat Awareness desk's lab shelf — this
 * face, doored from the desk's lab section and from the Lab hub's
 * formats section. The face is the format's honest spot only: what
 * it is, in the filing's own terms, and its still-completing state.
 * No guide content is invented behind it; the ERG's own pages govern
 * when the chase plays.
 */
export default function ErgChasePage() {
  return (
    <section>
      <nav aria-label="Breadcrumb">
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          <Link href="/cert/hazmat-awareness">HazMat Awareness</Link> ›{" "}
          <span aria-current="page">ERG Chase</span>
        </p>
      </nav>
      <p className="qotd-domain">HazMat Awareness · Training Lab</p>
      <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>📙 ERG Chase</h1>
      <p className="lede">
        Code Chase, standing alone in ERG terms. The stem shows a placard, an ID
        number, or a material name — before anything else, find the guide page in the
        ERG, against the clock. Found it: the item unlocks, and you answer it with the
        guide open beside the stem. Missed the window: the chase walks you to the
        page, so the route itself is the lesson.
      </p>
      <p style={{ maxWidth: 720, color: "var(--slate)" }}>
        ERG Chase stands on this desk&apos;s lab shelf beside the ERG Lookup Drill:
        the drill trains the lookup move the desk&apos;s stations score; the chase
        runs the same move as a race — the pure chase, on the book every Awareness
        responder carries.
      </p>
      <p style={{ maxWidth: 720, color: "var(--slate)" }}>
        <strong>Not yet playable.</strong> This page holds the format&apos;s place
        on the shelf — what the chase is stands above. The ERG Lookup Drill
        beside it trains the same lookup move today.
      </p>
      <DoorRow
        label="From here"
        doors={[
          { href: "/cert/hazmat-awareness", label: "Back to the HazMat Awareness desk" },
          { href: "/cert/hazmat-awareness/erg-drill", label: "The ERG Lookup Drill" },
          { href: "/lab", label: "The Training Lab" },
        ]}
      />
      <p style={{ marginTop: 20 }}>
        <Link className="btn alt" href="/cert/hazmat-awareness">
          Back to the HazMat Awareness desk →
        </Link>
      </p>
    </section>
  );
}
