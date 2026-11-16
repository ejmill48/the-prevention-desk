import type { Metadata } from "next";
import Link from "next/link";
import { ColoringArt } from "@/components/kids/ColoringArt";
import { COLORING_CATEGORIES, COLORING_PAGES } from "@/lib/kids";
import KidsDoor from "@/components/kids/KidsDoor";

/**
 * The Coloring Station — the complete twenty sheets (Dev Tranche 2,
 * 2026-10-22; prompt Phase 4, items 1–20). Each sheet opens its own
 * print-optimized page (the posters pattern: print from the browser —
 * no PDF library, no download of child data, nothing uploaded), and
 * since Tranche 4 each sheet also opens an on-screen coloring page
 * (Stage 2's Online Coloring Station: tap-to-fill + crayon drawing,
 * artwork saved on the device only).
 */
export const metadata: Metadata = {
  title: "Coloring Station — Kids Corner",
  alternates: { canonical: "/kids-corner/coloring" },
  openGraph: {
    title: "Coloring Station — Kids Corner",
    description: "All twenty free printable Junior Fire Academy coloring sheets: trucks, firefighters, EMTs, Rescue, home safety, the Academy badge, and graduation. Print from your browser — no account, nothing to sign up for.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Coloring Station — Kids Corner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Coloring Station — Kids Corner",
    description: "All twenty free printable Junior Fire Academy coloring sheets: trucks, firefighters, EMTs, Rescue, home safety, the Academy badge, and graduation. Print from your browser — no account, nothing to sign up for.",
    images: ["/og-image.png"],
  },
  description:
    "All twenty free printable Junior Fire Academy coloring sheets: trucks, firefighters, EMTs, Rescue, home safety, the Academy badge, and graduation. Print from your browser — no account, nothing to sign up for.",
};

export default function ColoringStationPage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb">
        <Link href="/kids-corner">Kids Corner</Link> ›{" "}
        <span aria-current="page">Coloring Station</span>
      </nav>

      <header className="kids-subhead">
        <h1>🖍️ The Coloring Station</h1>
        <p className="kids-welcome">
          Pick a sheet and color it right here on the screen — or print it
          and color it with crayons, pencils, or markers. All twenty
          Academy sheets are on the shelf, both ways.
        </p>
      </header>

      {/* Doors conform (Nov 13, 2026): the category frame's chips
          retired INTO the category doors — each category's headline
          is its door, the chip's note is the door's promise line,
          and its ready count is the door's one state chip. The
          first category stands open (the shelf's front door). */}
      {COLORING_CATEGORIES.map((cat) => {
        const sheets = COLORING_PAGES.filter((s) => s.category === cat.name);
        if (!sheets.length) return null;
        const firstCat = COLORING_CATEGORIES.find((c) =>
          COLORING_PAGES.some((s) => s.category === c.name),
        );
        return (
          <KidsDoor
            key={cat.name}
            className="kids-category-group"
            ariaLabel={cat.name}
            title={cat.name}
            promise={cat.note}
            chip={`${sheets.length} of ${cat.planned} sheets ready`}
            defaultOpen={firstCat === cat}
          >
            <div className="kids-sheet-grid">
              {sheets.map((sheet) => (
                <article key={sheet.id} className="kids-sheet-card">
                  <ColoringArt pageId={sheet.id} />
                  <h2>{sheet.title}</h2>
                  <p>{sheet.blurb}</p>
                  <Link
                    className="kids-btn"
                    href={`/kids-corner/coloring/${sheet.id}/color`}
                  >
                    🎨 Color it on this page
                  </Link>{" "}
                  <Link
                    className="kids-btn kids-btn-plain"
                    href={`/kids-corner/coloring/${sheet.id}`}
                  >
                    🖨️ Open &amp; print this sheet
                  </Link>
                </article>
              ))}
            </div>
          </KidsDoor>
        );
      })}

      <p className="kids-fineprint">
        All twenty Academy sheets are ready in this room, each in its
        category and each with its own print page.
      </p>

      <footer className="kids-foot">
        <Link className="kids-btn kids-btn-back" href="/kids-corner">
          ⬅ Back to Kids Corner
        </Link>
      </footer>
    </div>
  );
}
