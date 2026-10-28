import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/PrintButton";

import { LIBRARY_VERSION_LINE, WORD_SEARCHES, WORD_SEARCH_META, type WordSearchPuzzle } from "@/lib/kids-library";

/**
 * Firefighter Word Searches — a TEACHER-LIBRARY PRINTABLE (prompt
 * Phase 12 teacher resources; Dev Stage 4 follow-on, 2026-10-23),
 * built on the Gate Block G packet's D-5 path: "word searches
 * return as a teacher-library printable, not an in-room feature,"
 * and only once the seat's word-games fork was ruled — it was
 * (SHIP F-1(b), Oct 23, 2026). Like safety bingo (D-4) beside it,
 * this is a print surface ONLY: no on-screen play, no clicks, no
 * device state — the puzzle is solved in pencil on the printed
 * sheet — and it is labeled DRAFT/staged everywhere it appears,
 * because Gate Block G's accuracy pass is Eric's to give at the
 * sitting.
 *
 * The puzzles are literal data (lib/kids-library.ts): four
 * graded grids whose words are the vocabulary sheet's canon
 * terms and nothing else, each with its placement recorded, so
 * the fence can check every word against its grid mechanically.
 * Answer keys print after the puzzles, one per page — the
 * teacher-side material, mirroring bingo's caller's list: a
 * separate print sheet, never part of the child's page.
 */
export const metadata: Metadata = {
  title: "Firefighter Word Searches (Printable) — Parent & Teacher Library — Kids Corner",
  alternates: { canonical: "/start-here/kids-corner/library/word-search" },
  openGraph: {
    title: "Firefighter Word Searches — Printable Classroom Resource — Kids Corner",
    description: "Four graded printable word-search puzzles built from the Kids Corner firefighter vocabulary, with answer keys for teachers, staged as a draft teacher-library resource. Print and solve in pencil. Free, nothing collected.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Firefighter Word Searches — Kids Corner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Firefighter Word Searches — Printable Classroom Resource — Kids Corner",
    description: "Four graded printable word-search puzzles built from the Kids Corner firefighter vocabulary, with answer keys for teachers, staged as a draft teacher-library resource. Print and solve in pencil. Free, nothing collected.",
    images: ["/og-image.png"],
  },
  description:
    "Four graded printable word-search puzzles built from the Kids Corner firefighter vocabulary, with answer keys for teachers, staged as a draft teacher-library resource. Print and solve in pencil. Free, nothing collected.",
};

const R = "/start-here/kids-corner";

/** The grid as rows of single letters. */
function letters(puzzle: WordSearchPuzzle): string[][] {
  return puzzle.grid.map((row) => row.split(""));
}

/** Every cell a placed word passes through, as "row,col" keys. */
function foundCells(puzzle: WordSearchPuzzle): Set<string> {
  const cells = new Set<string>();
  for (const w of puzzle.words) {
    for (let i = 0; i < w.letters.length; i++) {
      cells.add(`${w.row + w.dr * i},${w.col + w.dc * i}`);
    }
  }
  return cells;
}

/** The find-list: canon terms in alphabetical order. */
function findList(puzzle: WordSearchPuzzle): string[] {
  return [...puzzle.words]
    .map((w) => w.term)
    .sort((a, b) => a.localeCompare(b));
}

function PuzzleGrid({ puzzle, highlight }: { puzzle: WordSearchPuzzle; highlight?: Set<string> }) {
  return (
    <div
      className="kids-ws-grid"
      role="grid"
      aria-label={`${puzzle.title} letter grid, ${puzzle.size} by ${puzzle.size}`}
      style={{
        gridTemplateColumns: `repeat(${puzzle.size}, 1fr)`,
        maxWidth: `${puzzle.size * 38}px`,
      }}
    >
      {letters(puzzle).map((row, r) =>
        row.map((letter, c) => (
          <div
            key={`${r}-${c}`}
            role="gridcell"
            className={
              highlight?.has(`${r},${c}`)
                ? "kids-ws-cell kids-ws-cell-found"
                : "kids-ws-cell"
            }
          >
            {letter}
          </div>
        )),
      )}
    </div>
  );
}

export default function WordSearchPage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb kids-noprint">
        <Link href="/start-here">Start Here</Link> ›{" "}
        <Link href={R}>Kids Corner</Link> ›{" "}
        <Link href={`${R}/library`}>Parent &amp; Teacher Library</Link> ›{" "}
        <span aria-current="page">Word Searches (Printable)</span>
      </nav>

      <header className="kids-subhead kids-noprint">
        <h1>🔍 Firefighter Word Searches — printable puzzles</h1>
        <p className="kids-welcome">
          Print a puzzle, hand over a pencil, and hunt the firefighter
          words together. This is a teacher-library printable — it is
          never played on this screen.
        </p>
      </header>

      <p className="kids-draft-banner" role="note">
        📝 {WORD_SEARCH_META.note} Every word hidden in these grids is a
        word from the library&apos;s{" "}
        <Link href={`${R}/library/vocabulary`}>firefighter vocabulary sheet</Link>{" "}
        — read the sheet together first, then hunt. If a word has a
        space in it — Air pack, Smoke alarm — its letters run together
        in the grid. Answer keys print after the puzzles, one per page.
      </p>

      {WORD_SEARCHES.map((puzzle) => (
        <section key={puzzle.id} className="kids-print-sheet kids-ws-sheet" aria-label={puzzle.title}>
          <header>
            <h2>🔍 {puzzle.title}</h2>
            <p className="kids-ws-ages">
              {puzzle.ages} · {puzzle.directions}
            </p>
          </header>
          <PuzzleGrid puzzle={puzzle} />
          <h3 className="kids-ws-findhead">Words to find</h3>
          <ul className="kids-ws-words">
            {findList(puzzle).map((term) => (
              <li key={term}>{term}</li>
            ))}
          </ul>
          <p className="kids-sheet-credit">
            Words and meanings follow the Academy&apos;s verified teaching
            canon (Junior Firefighter packet §6 — the vocabulary
            sheet&apos;s terms, and no others).
          </p>
          <p className="kids-sheet-credit">{LIBRARY_VERSION_LINE}</p>
        </section>
      ))}

      <div className="kids-noprint kids-ws-keys-intro">
        <h2>🔑 Answer keys — for teachers</h2>
        <p>
          The four keys print after the puzzles, one per printed page,
          with every hidden word highlighted where it lies. On this
          screen they sit below, in the open, for the grown-up running
          the table — they are a separate print sheet, never part of
          the child&apos;s page.
        </p>
      </div>

      {WORD_SEARCHES.map((puzzle) => (
        <section
          key={`key-${puzzle.id}`}
          className="kids-print-sheet kids-ws-sheet kids-ws-key-sheet"
          aria-label={`Answer key — ${puzzle.title}`}
        >
          <header>
            <h2>🔑 Answer Key — {puzzle.title}</h2>
            <p className="kids-ws-ages">For the teacher — every hidden word, highlighted.</p>
          </header>
          <PuzzleGrid puzzle={puzzle} highlight={foundCells(puzzle)} />
          <p className="kids-sheet-credit">
            {findList(puzzle).join(" · ")}
          </p>
          <p className="kids-sheet-credit">{LIBRARY_VERSION_LINE}</p>
        </section>
      ))}

      <div className="kids-noprint kids-sheet-actions">
        <PrintButton />
        <p className="kids-fineprint">
          For teachers: print the puzzle your class is ready for — the
          four are graded, from across-and-down first words to a
          whole-shelf hunt in every direction. The printout is 9
          pages in all: the cover page first, Puzzles 1–4 on pages
          2–5, and the answer keys on pages 6–9, one per page — so
          to print just one puzzle, choose its page in the print
          dialog. There are no timers, no scores, and no losers —
          when a word is found, say what it is for.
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
