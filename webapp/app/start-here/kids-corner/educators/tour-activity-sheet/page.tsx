import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/PrintButton";
import { COLORING_BRAND_LINE } from "@/lib/kids";
import { LIBRARY_VERSION_LINE, TOUR_SHEET_AREAS } from "@/lib/kids-library";

/**
 * Station Tour Activity Sheet — printable (prompt Phase 13,
 * fire station tour activity sheets; Dev Stage 4, 2026-10-23).
 * The seven areas match the room's built station tour, area for
 * area, each with a find-it prompt drawn from the tour's own
 * exhibits — so the sheet works at a real station, in a
 * classroom after the on-screen tour, or on the tour itself.
 */
export const metadata: Metadata = {
  title: "Station Tour Activity Sheet — Educator Toolkit — Kids Corner",
  alternates: { canonical: "/start-here/kids-corner/educators/tour-activity-sheet" },
  openGraph: {
    title: "Station Tour Activity Sheet — Kids Corner",
    description: "Print the seven-area find-it sheet for a station tour or classroom visit. Free educator resource from Kids Corner; nothing collected.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Station Tour Activity Sheet — Kids Corner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Station Tour Activity Sheet — Kids Corner",
    description: "Print the seven-area find-it sheet for a station tour or classroom visit. Free educator resource from Kids Corner; nothing collected.",
    images: ["/og-image.png"],
  },
  description:
    "Print the seven-area find-it sheet for a station tour or classroom visit. Free educator resource from Kids Corner; nothing collected.",
};

const R = "/start-here/kids-corner";

export default function TourActivitySheetPage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb kids-noprint">
        <Link href="/start-here">Start Here</Link> ›{" "}
        <Link href={R}>Kids Corner</Link> ›{" "}
        <Link href={`${R}/educators`}>Educator Toolkit</Link> ›{" "}
        <span aria-current="page">Tour Activity Sheet</span>
      </nav>

      <div className="kids-print-sheet">
        <header>
          <p className="kids-program">{COLORING_BRAND_LINE}</p>
          <h1>🚒 Station Tour — Find It Sheet</h1>
        </header>

        <p>
          Seven places in the fire station. In each place, find the thing
          and check its box. A grown-up or a firefighter can help you
          read the words.
        </p>

        <div className="kids-checklist">
          {TOUR_SHEET_AREAS.map((row) => (
            <div key={row.area} className="kids-check-item">
              <p className="kids-check-line">
                <span aria-hidden="true">☐</span> <b>{row.area}</b>
              </p>
              <p className="kids-check-source">{row.find}</p>
            </div>
          ))}
        </div>

        <p className="kids-sheet-credit">
          The Dispatch Room on this sheet is an exhibit to look at —
          nobody here connects you to a real dispatcher, ever.
        </p>
        <p className="kids-sheet-credit">{LIBRARY_VERSION_LINE}</p>
      </div>

      <div className="kids-noprint kids-sheet-actions">
        <PrintButton />
        <p className="kids-fineprint">
          For educators: one sheet per child on the clipboard, or run
          the room&apos;s on-screen station tour in the classroom first —
          the areas match, in the same order, so the sheet feels like a
          second visit.
        </p>
        <p>
          <Link className="kids-btn kids-btn-plain" href={`${R}/educators`}>
            🏛️ Back to the toolkit
          </Link>{" "}
          <Link className="kids-btn kids-btn-back" href={R}>
            ⬅ Back to Kids Corner
          </Link>
        </p>
      </div>
    </div>
  );
}
