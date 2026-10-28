import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ColoringArt } from "@/components/kids/ColoringArt";
import PrintButton from "@/components/PrintButton";
import {
  COLORING_BRAND_LINE,
  COLORING_PAGES,
  COLORING_VERSION_LINE,
} from "@/lib/kids";

/**
 * One printable coloring sheet (Dev Tranche 1, 2026-10-22).
 * Print behaviour: the sheet page prints as the art + the Desk's © /
 * version / "check for the current sheet" line only — every printed
 * sheet from this room carries that line (standing room rule, Oct 20).
 * Screen chrome is hidden in print via the .kids print rules.
 */
export function generateStaticParams() {
  return COLORING_PAGES.map((s) => ({ sheet: s.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sheet: string }>;
}): Promise<Metadata> {
  const { sheet } = await params;
  const found = COLORING_PAGES.find((s) => s.id === sheet);
  return {
    title: found
      ? `${found.title} — Coloring Sheet — Kids Corner`
      : "Coloring Sheet — Kids Corner",
    description: found
      ? `Print and color: ${found.title}. A free Junior Fire Academy coloring sheet from Kids Corner.`
      : "A free Junior Fire Academy coloring sheet from Kids Corner.",
    alternates: { canonical: `/start-here/kids-corner/coloring/${sheet}` },
    openGraph: {
      title: found
        ? `${found.title} — Coloring Sheet — Kids Corner`
        : "Coloring Sheet — Kids Corner",
      description: found
        ? `Print and color: ${found.title}. A free Junior Fire Academy coloring sheet from Kids Corner.`
        : "A free Junior Fire Academy coloring sheet from Kids Corner.",
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Kids Corner — Junior Fire Academy" }],
    },
    twitter: {
      card: "summary_large_image",
      title: found
        ? `${found.title} — Coloring Sheet — Kids Corner`
        : "Coloring Sheet — Kids Corner",
      description: found
        ? `Print and color: ${found.title}. A free Junior Fire Academy coloring sheet from Kids Corner.`
        : "A free Junior Fire Academy coloring sheet from Kids Corner.",
      images: ["/og-image.png"],
    },
  };
}

export default async function ColoringSheetPage({
  params,
}: {
  params: Promise<{ sheet: string }>;
}) {
  const { sheet } = await params;
  const found = COLORING_PAGES.find((s) => s.id === sheet);
  if (!found) notFound();

  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb kids-noprint">
        <Link href="/start-here">Start Here</Link> ›{" "}
        <Link href="/start-here/kids-corner">Kids Corner</Link> ›{" "}
        <Link href="/start-here/kids-corner/coloring">Coloring Station</Link> ›{" "}
        <span aria-current="page">{found.title}</span>
      </nav>

      <div className="kids-print-sheet">
        <header className="kids-sheet-head">
          <p className="kids-program">{COLORING_BRAND_LINE}</p>
          <h1>{found.title}</h1>
        </header>
        <ColoringArt pageId={found.id} />
        <p className="kids-sheet-credit">{COLORING_VERSION_LINE}</p>
      </div>

      <div className="kids-noprint kids-sheet-actions">
        <PrintButton />{" "}
        <Link
          className="kids-btn"
          href={`/start-here/kids-corner/coloring/${found.id}/color`}
        >
          🎨 Color this sheet on screen
        </Link>
        <p className="kids-fineprint">
          Printing tip for grown-ups: choose US Letter and “fit to page” — the
          sheet is drawn to fill the page. Your printer does the work; nothing
          is uploaded or saved here.
        </p>
        <p>
          <Link className="kids-btn kids-btn-plain" href="/start-here/kids-corner/coloring">
            More coloring sheets
          </Link>{" "}
          <Link className="kids-btn kids-btn-back" href="/start-here/kids-corner">
            ⬅ Back to Kids Corner
          </Link>
        </p>
      </div>
    </div>
  );
}
