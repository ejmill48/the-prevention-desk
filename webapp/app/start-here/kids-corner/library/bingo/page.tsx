import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/PrintButton";

import { BINGO_CARDS, BINGO_CALLER, BINGO_ITEMS, BINGO_META, LIBRARY_VERSION_LINE } from "@/lib/kids-library";

/**
 * Safety Bingo — a TEACHER-LIBRARY PRINTABLE (prompt Phase 12
 * teacher resources; Dev Stage 4, 2026-10-23), staged under the
 * Gate Block G packet's D-4 lean: "approve as a printable
 * classroom resource, not an in-room game." It is therefore a
 * print surface ONLY — no on-screen play, no clicks, no device
 * state — and it is labeled DRAFT/staged everywhere it appears,
 * because the D-4 ruling itself is Eric's to give at the sitting.
 *
 * Cards are literal data (lib/kids-library.ts): four 5×5 cards
 * from a 28-picture canon pool, center cell the free Safety
 * Star, plus one fixed caller's list. Play has no prizes and no
 * losers, per the room's no-manipulative-mechanics posture.
 */
export const metadata: Metadata = {
  title: "Safety Bingo (Printable) — Parent & Teacher Library — Kids Corner",
  alternates: { canonical: "/start-here/kids-corner/library/bingo" },
  openGraph: {
    title: "Safety Bingo — Printable Classroom Resource — Kids Corner",
    description: "Four printable picture bingo cards and a caller's list for the classroom, staged as a draft teacher-library resource. Print, cut out markers, and play at a table. Free, nothing collected.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Safety Bingo — Kids Corner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Safety Bingo — Printable Classroom Resource — Kids Corner",
    description: "Four printable picture bingo cards and a caller's list for the classroom, staged as a draft teacher-library resource. Print, cut out markers, and play at a table. Free, nothing collected.",
    images: ["/og-image.png"],
  },
  description:
    "Four printable picture bingo cards and a caller's list for the classroom, staged as a draft teacher-library resource. Print, cut out markers, and play at a table. Free, nothing collected.",
};

const R = "/start-here/kids-corner";
const byId = new Map(BINGO_ITEMS.map((item) => [item.id, item]));

/** A card's 24 items with the free Safety Star set at the center. */
function cells(card: string[]): (string | "FREE")[] {
  return [...card.slice(0, 12), "FREE", ...card.slice(12)];
}

export default function BingoPage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb kids-noprint">
        <Link href="/start-here">Start Here</Link> ›{" "}
        <Link href={R}>Kids Corner</Link> ›{" "}
        <Link href={`${R}/library`}>Parent &amp; Teacher Library</Link> ›{" "}
        <span aria-current="page">Safety Bingo (Printable)</span>
      </nav>

      <header className="kids-subhead kids-noprint">
        <h1>🅱️ Safety Bingo — printable classroom cards</h1>
        <p className="kids-welcome">
          Print the four cards, cut out markers, and play at a table.
          This is a teacher-library printable — it is never played on
          this screen.
        </p>
      </header>

      <p className="kids-draft-banner" role="note">
        📝 {BINGO_META.note} Ages 4–8, with the caller a teacher or
        grown-up. {BINGO_META.howToPlay}
      </p>

      {BINGO_CARDS.map((card, ci) => (
        <section key={ci} className="kids-print-sheet kids-bingo-sheet" aria-label={`Safety Bingo card ${ci + 1}`}>
          <header>
            <h2>⭐ Safety Bingo — Card {ci + 1}</h2>
          </header>
          <div className="kids-bingo-grid" role="grid" aria-label={`Bingo card ${ci + 1}, five by five`}>
            {cells(card).map((cell, i) =>
              cell === "FREE" ? (
                <div key={i} className="kids-bingo-cell kids-bingo-free" role="gridcell">
                  <span className="kids-bingo-emoji" aria-hidden="true">⭐</span>
                  <span className="kids-bingo-label">FREE — Safety Star</span>
                </div>
              ) : (
                <div key={i} className="kids-bingo-cell" role="gridcell">
                  <span className="kids-bingo-emoji" aria-hidden="true">{byId.get(cell)?.emoji}</span>
                  <span className="kids-bingo-label">{byId.get(cell)?.label}</span>
                </div>
              ),
            )}
          </div>
          <p className="kids-sheet-credit">{LIBRARY_VERSION_LINE}</p>
        </section>
      ))}

      <section className="kids-print-sheet kids-bingo-sheet" aria-label="Safety Bingo caller list">
        <header>
          <h2>📣 Caller&apos;s list — read in this order</h2>
        </header>
        <p>
          The caller reads one item at a time and holds up something
          with the matching picture — this list, the vocabulary sheet,
          or a coloring sheet. Cross each item off as you call it.
        </p>
        <ol className="kids-bingo-caller">
          {BINGO_CALLER.map((id) => (
            <li key={id}>
              <span aria-hidden="true">{byId.get(id)?.emoji}</span> {byId.get(id)?.label}
            </li>
          ))}
        </ol>
        <p className="kids-sheet-credit">
          Every picture is named from the room&apos;s verified canon
          (gear and apparatus, Junior Firefighter packet §6; the toy
          phone, §8). {BINGO_META.note}
        </p>
        <p className="kids-sheet-credit">{LIBRARY_VERSION_LINE}</p>
      </section>

      <div className="kids-noprint kids-sheet-actions">
        <PrintButton />
        <p className="kids-fineprint">
          For teachers: print the four cards and the caller&apos;s list,
          one set per table. Markers can be beans, buttons, or paper
          squares. There are no prizes and no losers — when a row fills,
          the class names what each picture in the row is for.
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
