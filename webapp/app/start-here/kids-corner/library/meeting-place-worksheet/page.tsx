import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/PrintButton";
import { COLORING_BRAND_LINE } from "@/lib/kids";
import { LIBRARY_VERSION_LINE, MEETING_WORKSHEET } from "@/lib/kids-library";

/**
 * Family Meeting-Place Worksheet — printable (prompt Phase 12,
 * parent resources; packet §2, exploration B-5; Dev Stage 4,
 * 2026-10-23). Print the page, then finish it BY HAND, together:
 * the fields are printed blank lines, never typed fields — this
 * room asks no one to type into it (the certificate's local name
 * remains the room's only input, by design).
 */
export const metadata: Metadata = {
  title: "Family Meeting-Place Worksheet — Parent & Teacher Library — Kids Corner",
  alternates: { canonical: "/start-here/kids-corner/library/meeting-place-worksheet" },
  openGraph: {
    title: "Family Meeting-Place Worksheet — Kids Corner",
    description: "Print and finish together by hand: your family's meeting place, the address to say to 9-1-1, who helps whom, and your two drill days. Free, no account, nothing collected.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Family Meeting-Place Worksheet — Kids Corner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Family Meeting-Place Worksheet — Kids Corner",
    description: "Print and finish together by hand: your family's meeting place, the address to say to 9-1-1, who helps whom, and your two drill days. Free, no account, nothing collected.",
    images: ["/og-image.png"],
  },
  description:
    "Print and finish together by hand: your family's meeting place, the address to say to 9-1-1, who helps whom, and your two drill days. Free, no account, nothing collected.",
};

const R = "/start-here/kids-corner";

export default function MeetingPlaceWorksheetPage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb kids-noprint">
        <Link href="/start-here">Start Here</Link> ›{" "}
        <Link href={R}>Kids Corner</Link> ›{" "}
        <Link href={`${R}/library`}>Parent &amp; Teacher Library</Link> ›{" "}
        <span aria-current="page">Meeting-Place Worksheet</span>
      </nav>

      <div className="kids-print-sheet">
        <header>
          <p className="kids-program">{COLORING_BRAND_LINE}</p>
          <h1>⭐ Our Family Meeting Place</h1>
        </header>

        {MEETING_WORKSHEET.statements.map((line) => (
          <p key={line} className="kids-worksheet-statement">{line}</p>
        ))}

        <div className="kids-worksheet-fields">
          {MEETING_WORKSHEET.fields.map((label) => (
            <p key={label} className="kids-worksheet-field">
              <b>{label}</b>{" "}
              {!label.includes("_______") && <span className="kids-write-line" aria-hidden="true" />}
            </p>
          ))}
        </div>

        <h2>Before the drill, check together</h2>
        {MEETING_WORKSHEET.checks.map((check) => (
          <p key={check} className="kids-check-line">
            <span aria-hidden="true">☐</span> {check}
          </p>
        ))}

        <p className="kids-sheet-credit">
          For grown-ups: {MEETING_WORKSHEET.sources}
        </p>
        <p className="kids-sheet-credit">{LIBRARY_VERSION_LINE}</p>
      </div>

      <div className="kids-noprint kids-sheet-actions">
        <PrintButton />
        <p className="kids-fineprint">
          Printing tip for grown-ups: print this page, then finish it
          together with a pencil — ages 5–7 dictate, a grown-up writes;
          ages 8–11 can fill the fields themselves. Put the finished
          sheet where the whole family can see it, and practice the plan
          two times every year. The sheet lives on your fridge, not on
          our servers.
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
