import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/PrintButton";
import { COLORING_BRAND_LINE } from "@/lib/kids";
import { LIBRARY_VERSION_LINE, VOCABULARY } from "@/lib/kids-library";

/**
 * Firefighter Vocabulary Sheet — printable (prompt Phase 12,
 * teacher resources; Dev Stage 4, 2026-10-23). Factual captions
 * only — name + what the thing is for (packet §6 discipline);
 * no safety instructions hide in a vocabulary list.
 */
export const metadata: Metadata = {
  title: "Firefighter Vocabulary Sheet — Parent & Teacher Library — Kids Corner",
  alternates: { canonical: "/start-here/kids-corner/library/vocabulary" },
  openGraph: {
    title: "Firefighter Vocabulary Sheet — Kids Corner",
    description: "Sixteen firefighter words with one plain meaning each, to print and read together. Free classroom resource from Kids Corner; nothing collected.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Firefighter Vocabulary Sheet — Kids Corner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Firefighter Vocabulary Sheet — Kids Corner",
    description: "Sixteen firefighter words with one plain meaning each, to print and read together. Free classroom resource from Kids Corner; nothing collected.",
    images: ["/og-image.png"],
  },
  description:
    "Sixteen firefighter words with one plain meaning each, to print and read together. Free classroom resource from Kids Corner; nothing collected.",
};

const R = "/start-here/kids-corner";

export default function VocabularyPage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb kids-noprint">
        <Link href="/start-here">Start Here</Link> ›{" "}
        <Link href={R}>Kids Corner</Link> ›{" "}
        <Link href={`${R}/library`}>Parent &amp; Teacher Library</Link> ›{" "}
        <span aria-current="page">Vocabulary Sheet</span>
      </nav>

      <div className="kids-print-sheet">
        <header>
          <p className="kids-program">{COLORING_BRAND_LINE}</p>
          <h1>🔤 Firefighter Words</h1>
        </header>

        <div className="kids-vocab-list">
          {VOCABULARY.map((item) => (
            <p key={item.term} className="kids-vocab-item">
              <b>{item.term}</b> — {item.meaning}
            </p>
          ))}
        </div>

        <p className="kids-sheet-credit">
          Words and meanings follow the Academy&apos;s verified teaching
          canon (Junior Firefighter packet §6 — gear names are the NFPA
          1971 / 1981 ensemble components, in child words).
        </p>
        <p className="kids-sheet-credit">{LIBRARY_VERSION_LINE}</p>
      </div>

      <div className="kids-noprint kids-sheet-actions">
        <PrintButton />
        <p className="kids-fineprint">
          For teachers: print and pin by the door, or read the list aloud
          before a Gear Match round — the game uses these same words.
          Ages 4–8, read aloud together.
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
