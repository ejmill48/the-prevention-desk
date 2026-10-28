import type { Metadata } from "next";
import Link from "next/link";
import StationTour from "@/components/kids/StationTour";

/**
 * Explore the Fire Station — the 2D virtual station tour
 * (prompt Phase 7; Dev Tranche 3, 2026-10-23). Seven areas with
 * clickable objects, on-device narration behind Listen buttons,
 * the same text always on screen, and a complete text alternative
 * of the whole tour on the page. The Dispatch Room is an
 * educational exhibit only. Local-only: visited areas are noted
 * in this browser only, for the Passport.
 */
export const metadata: Metadata = {
  title: "Explore the Fire Station — Kids Corner",
  alternates: { canonical: "/start-here/kids-corner/station-tour" },
  openGraph: {
    title: "Explore the Fire Station — Kids Corner",
    description: "A 2D virtual fire station tour for young learners: visit the apparatus bay, gear room, EMS room, and more with the crew. No account; visits are noted only on your device.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Explore the Fire Station — Kids Corner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Explore the Fire Station — Kids Corner",
    description: "A 2D virtual fire station tour for young learners: visit the apparatus bay, gear room, EMS room, and more with the crew. No account; visits are noted only on your device.",
    images: ["/og-image.png"],
  },
  description:
    "A 2D virtual fire station tour for young learners: visit the apparatus bay, gear room, EMS room, and more with the crew. No account; visits are noted only on your device.",
};

export default function StationTourPage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb">
        <Link href="/start-here">Start Here</Link> ›{" "}
        <Link href="/start-here/kids-corner">Kids Corner</Link> ›{" "}
        <span aria-current="page">Explore the Fire Station</span>
      </nav>

      <header className="kids-subhead">
        <h1>🚒 Explore the Fire Station</h1>
        <p className="kids-welcome">
          The crew is expecting you! Tour the station room by room and tap
          the things inside to learn what they do.
        </p>
      </header>

      <StationTour />

      <section className="kids-grownups" aria-label="For grown-ups: about this tour">
        <h2>For grown-ups</h2>
        <p>
          The tour is a lightweight 2D exhibit (the prompt&apos;s own order:
          2D first; 3D only on performance and accessibility evidence).
          Every fact is written on screen — narration is the device&apos;s
          own speech, and the complete text tour below the scenes is the
          accessible alternative, so no learning is picture-only. The
          Dispatch Room teaches how emergency calls reach responders; it is
          not connected to any real dispatch or calling system, and the
          Academy&apos;s member tutor is never a door from this room.
        </p>
      </section>

      <footer className="kids-foot">
        <Link className="kids-btn kids-btn-back" href="/start-here/kids-corner">
          ⬅ Back to Kids Corner
        </Link>
      </footer>
    </div>
  );
}
