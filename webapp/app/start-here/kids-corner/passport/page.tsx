import type { Metadata } from "next";
import Link from "next/link";
import PassportBook from "@/components/kids/PassportBook";

/**
 * Junior Firefighter Passport — the page (prompt Phase 9; Dev
 * Tranche 3, 2026-10-23). The Passport is a device-local stamp
 * book: it reads the completion notes this room's activities leave
 * in this browser and shows the ten Phase 9 stamps. It collects
 * nothing, asks for nothing, and shows no one else's progress —
 * no leaderboards, nothing to buy.
 */
export const metadata: Metadata = {
  title: "Junior Firefighter Passport — Kids Corner",
  alternates: { canonical: "/start-here/kids-corner/passport" },
  openGraph: {
    title: "Junior Firefighter Passport — Kids Corner",
    description: "A stamp book for young learners: earn a stamp for every Junior Fire Academy activity you finish. No account and no personal information — your passport lives only on your device.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Junior Firefighter Passport — Kids Corner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Junior Firefighter Passport — Kids Corner",
    description: "A stamp book for young learners: earn a stamp for every Junior Fire Academy activity you finish. No account and no personal information — your passport lives only on your device.",
    images: ["/og-image.png"],
  },
  description:
    "A stamp book for young learners: earn a stamp for every Junior Fire Academy activity you finish. No account and no personal information — your passport lives only on your device.",
};

export default function PassportPage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb kids-noprint">
        <Link href="/start-here">Start Here</Link> ›{" "}
        <Link href="/start-here/kids-corner">Kids Corner</Link> ›{" "}
        <span aria-current="page">Passport</span>
      </nav>

      <header className="kids-subhead kids-noprint">
        <h1>📕 Junior Firefighter Passport</h1>
        <p className="kids-welcome">
          Ten stamps to earn across the whole Academy — games, lessons, the
          station tour, and your family&apos;s own escape plan.
        </p>
      </header>

      <PassportBook />

      <section className="kids-grownups kids-noprint" aria-label="For grown-ups: about the passport">
        <h2>For grown-ups</h2>
        <p>
          The Passport rewards learning and participation only. It requires
          no personal information and offers a guest, device-local progress
          record exactly as the Academy&apos;s design requires: stamps are
          computed on this device from this browser&apos;s own completion
          notes, and nothing is uploaded, shared, or compared with anyone
          else&apos;s.
        </p>
      </section>

      <footer className="kids-foot kids-noprint">
        <Link className="kids-btn kids-btn-back" href="/start-here/kids-corner">
          ⬅ Back to Kids Corner
        </Link>
      </footer>
    </div>
  );
}
