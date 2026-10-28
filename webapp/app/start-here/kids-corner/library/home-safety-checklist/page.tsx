import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/PrintButton";
import { COLORING_BRAND_LINE } from "@/lib/kids";
import { HOME_CHECKLIST, LIBRARY_VERSION_LINE } from "@/lib/kids-library";

/**
 * Home Fire Safety Checklist — printable, ADULT copy (prompt
 * Phase 12, parent resources; packet §10; Dev Stage 4,
 * 2026-10-23). This is a grown-up's page: it carries the
 * packet's parent-facing lines — including the two-minute
 * framing (P-02) and burn care (P-11) — that are deliberately
 * kept OUT of child copy everywhere in the room.
 */
export const metadata: Metadata = {
  title: "Home Fire Safety Checklist — Parent & Teacher Library — Kids Corner",
  alternates: { canonical: "/start-here/kids-corner/library/home-safety-checklist" },
  openGraph: {
    title: "Home Fire Safety Checklist — Kids Corner",
    description: "Fifteen checks for grown-ups, each with its published source: alarms, escape plan, kitchen and heater distances, and the adult jobs. Print it and walk the house. Free, nothing collected.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Home Fire Safety Checklist — Kids Corner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Home Fire Safety Checklist — Kids Corner",
    description: "Fifteen checks for grown-ups, each with its published source: alarms, escape plan, kitchen and heater distances, and the adult jobs. Print it and walk the house. Free, nothing collected.",
    images: ["/og-image.png"],
  },
  description:
    "Fifteen checks for grown-ups, each with its published source: alarms, escape plan, kitchen and heater distances, and the adult jobs. Print it and walk the house. Free, nothing collected.",
};

const R = "/start-here/kids-corner";

export default function HomeSafetyChecklistPage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb kids-noprint">
        <Link href="/start-here">Start Here</Link> ›{" "}
        <Link href={R}>Kids Corner</Link> ›{" "}
        <Link href={`${R}/library`}>Parent &amp; Teacher Library</Link> ›{" "}
        <span aria-current="page">Home Fire Safety Checklist</span>
      </nav>

      <div className="kids-print-sheet">
        <header>
          <p className="kids-program">{COLORING_BRAND_LINE}</p>
          <h1>🏠 Home Fire Safety Checklist — for grown-ups</h1>
        </header>

        <p>
          A home fire can leave your family as little as two minutes to
          get out once the alarm sounds. A practiced plan turns those
          two minutes into a routine. Walk the house once a season with
          this page; check each box as you confirm it, not as you hope
          it.
        </p>

        <div className="kids-checklist">
          {HOME_CHECKLIST.map((item) => (
            <div key={item.text} className="kids-check-item">
              <p className="kids-check-line">
                <span aria-hidden="true">☐</span> {item.text}
              </p>
              <p className="kids-check-source">{item.source}</p>
            </div>
          ))}
        </div>

        <p className="kids-sheet-credit">{LIBRARY_VERSION_LINE}</p>
      </div>

      <div className="kids-noprint kids-sheet-actions">
        <PrintButton />
        <p className="kids-fineprint">
          For grown-ups: this checklist is adult copy from the
          Academy&apos;s verified teaching canon — its sources print with
          every item. The two-minute line and the burn-care line live
          here, with you, by design; they are never written into a
          child&apos;s page in this room.
        </p>
        <p>
          <Link className="kids-btn kids-btn-plain" href={`${R}/library`}>
            📚 Back to the library
          </Link>{" "}
          <Link className="kids-btn kids-btn-back" href={R}>
            ⬅ Back to Kids Corner
          </Link>
        </p>
      </div>
    </div>
  );
}
