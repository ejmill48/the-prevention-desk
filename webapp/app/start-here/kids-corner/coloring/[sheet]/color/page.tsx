import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import OnlineColoring from "@/components/kids/OnlineColoring";
import {
  COLORING_BRAND_LINE,
  COLORING_PAGES,
  COLORING_VERSION_LINE,
} from "@/lib/kids";

/**
 * Color a sheet on screen (Dev Tranche 4, 2026-10-23) — Stage 2's
 * Online Coloring Station door for one sheet. The picture colors
 * in the browser and saves on this device only (the room's
 * device-local discipline); printing from here prints the colored
 * picture through the room's sheet print rules, and the plain
 * paper sheet stays one door back on its print page.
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
      ? `Color ${found.title} on Screen — Kids Corner`
      : "Color on Screen — Kids Corner",
    description: found
      ? `Color ${found.title} right here on the screen — tap a part to fill it, or draw with a crayon. A free Junior Fire Academy coloring sheet from Kids Corner; your picture saves on this device only.`
      : "Color a Junior Fire Academy sheet on screen. Your picture saves on this device only.",
    alternates: {
      canonical: `/start-here/kids-corner/coloring/${sheet}/color`,
    },
    openGraph: {
      title: found
        ? `Color ${found.title} on Screen — Kids Corner`
        : "Color on Screen — Kids Corner",
      description: found
        ? `Color ${found.title} right here on the screen. Free, no account, and your picture saves on this device only.`
        : "Color a Junior Fire Academy sheet on screen.",
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Kids Corner — Junior Fire Academy" }],
    },
    twitter: {
      card: "summary_large_image",
      title: found
        ? `Color ${found.title} on Screen — Kids Corner`
        : "Color on Screen — Kids Corner",
      description: found
        ? `Color ${found.title} right here on the screen. Free, no account, and your picture saves on this device only.`
        : "Color a Junior Fire Academy sheet on screen.",
      images: ["/og-image.png"],
    },
  };
}

export default async function ColorSheetOnlinePage({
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
        <span aria-current="page">Color {found.title} on screen</span>
      </nav>

      <header className="kids-subhead kids-noprint">
        <h1>🎨 Color “{found.title}” on screen</h1>
        <p className="kids-welcome">
          Pick a crayon, then tap a part of the picture to fill it — or use
          the crayon tool to draw. Your picture saves on this device only,
          so it will be right here when you come back.
        </p>
      </header>

      <div className="kids-print-sheet">
        <header className="kids-sheet-head">
          <p className="kids-program">{COLORING_BRAND_LINE}</p>
          <h1>{found.title}</h1>
        </header>
        <OnlineColoring sheetId={found.id} title={found.title} />
        <p className="kids-sheet-credit">{COLORING_VERSION_LINE}</p>
      </div>

      <div className="kids-noprint kids-sheet-actions">
        <p>
          <Link
            className="kids-btn kids-btn-plain"
            href={`/start-here/kids-corner/coloring/${found.id}`}
          >
            🖨️ Print the plain sheet instead
          </Link>{" "}
          <Link className="kids-btn kids-btn-plain" href="/start-here/kids-corner/coloring">
            More coloring sheets
          </Link>{" "}
          <Link className="kids-btn kids-btn-back" href="/start-here/kids-corner">
            ⬅ Back to Kids Corner
          </Link>
        </p>
        <p className="kids-fineprint">
          For grown-ups: coloring here collects nothing — no account, no
          names, nothing typed, nothing uploaded. The finished note and the
          artwork live in this browser&apos;s own storage on this device,
          like the rest of Kids Corner progress.
        </p>
      </div>
    </div>
  );
}
