import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import WordGames from "@/components/WordGames";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import {
  CROSSWORD_1,
  CROSSWORD_2,
  publicCrossword,
  publicWordSearch,
  todaysWordSearch,
} from "@/lib/word-games.server";

/**
 * Word Games — Crossword № 1 + № 2 and the daily Word Search, migrated
 * from the retired site tree's files/site/games.html (Crossword + Word
 * Search migration, Oct 22, 2026; the flashcards fold is the precedent:
 * verbatim-faithful port, server-side gating, zero gated bytes in a
 * locked response). On the site tree the three games sat behind
 * data-lock="plus"; here the gate is the server: this page reads the
 * access seam and, unless the account holds PLUS, renders only the
 * page copy and the locknote — no grid, no clue, no word list, no
 * letter of any board is serialized. PLUS responses carry only the
 * keyless public projections (lib/word-games.server.ts): checking runs
 * through /api/games/check, which re-gates and grades server-side, so
 * no answer key is readable in the DOM or the client payload (Panel
 * P3-7 cure) and the word-search denominator counts placed words only
 * (Panel P3-8 cure).
 *
 * Copy discipline (migration lane rule): this page's own copy only.
 * Nothing here — and nothing this lane touched — re-adds a crossword /
 * word-search promise to any product, PLUS, pricing, or sales face.
 * The metadata deliberately does NOT call these games "free" (Panel
 * P3-9: the source page's meta did, while the games were PLUS-locked).
 */
export const metadata: Metadata = {
  title: "Word Games — Crosswords & Word Search — The Prevention Desk",
  alternates: { canonical: "/lab/word-games" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/lab/word-games",
    locale: "en_US",
    title: "Word Games — Crosswords & Word Search — The Prevention Desk",
    description: "PLUS word games in the Training Lab: two fire-code crosswords — prevention terms and Chapter 9 systems — plus a daily word search drawn from the Desk glossary.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Word Games — Crosswords & Word Search — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Word Games — Crosswords & Word Search — The Prevention Desk",
    description: "PLUS word games in the Training Lab: two fire-code crosswords — prevention terms and Chapter 9 systems — plus a daily word search drawn from the Desk glossary.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Word Games — Crosswords & Word Search — The Prevention Desk" }],
  },
  description:
    "PLUS word games in the Training Lab: two fire-code crosswords — prevention terms and Chapter 9 systems — plus a daily word search drawn from the Desk glossary.",
};

export default function WordGamesPage() {
  return (
    <section>
      <p className="eyebrow">Training Lab · Word Games</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🧩 Word Games</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        Two fire-code crosswords and a daily word search, played the slow way: fill the grid from
        the clues, then check your work — the check runs at the Desk, so the answers stay at the
        Desk until your grid is on the table. These are <b>PLUS games</b>: they ride with a PLUS
        membership in the Training Lab.
      </p>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense fallback={<p role="status" className="lede">Hold on — checking your access…</p>}>
        <WordGamesGate />
      </Suspense>
    </section>
  );
}

async function WordGamesGate() {
  await connection();
  const access = await getServerAccess();

  if (!access.isPlus) {
    return (
      <div className="locknote" style={{ marginTop: 18 }}>
        {access.user ? (
          <>
            🔒 The word games are PLUS content — the two fire-code crosswords and the daily word
            search open with a PLUS membership. This account does not hold PLUS yet.
            <br />
            <Link className="btn" href="/products" style={{ marginTop: 12 }}>
              See PLUS
            </Link>{" "}
            <Link className="btn alt" href="/lab" style={{ marginTop: 12 }}>
              Back to the Lab
            </Link>
          </>
        ) : (
          <>
            🔒 The word games are PLUS content — sign in with a PLUS account to play the two
            fire-code crosswords and the daily word search.
            <br />
            <Link className="btn" href="/login" style={{ marginTop: 12 }}>
              Log in
            </Link>{" "}
            <Link className="btn alt" href="/products" style={{ marginTop: 12 }}>
              See PLUS
            </Link>
          </>
        )}
      </div>
    );
  }

  const crosswords = [
    publicCrossword("cw1", CROSSWORD_1, "Fire Code Crossword"),
    publicCrossword("cw2", CROSSWORD_2, "Fire Code Crossword № 2 — Chapter 9 systems"),
  ];
  const wordSearch = publicWordSearch(todaysWordSearch());

  return (
    <>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        <b>Crossword № 1</b> — sixteen prevention terms, defined the plain-language way.{" "}
        <b>Crossword № 2</b> — twelve systems-and-egress terms from the Chapter 9 shelf: detection,
        sprinklers, egress hardware. The <b>word search</b> is a fresh board every day, drawn from
        the Desk glossary.
      </p>
      <WordGames crosswords={crosswords} wordSearch={wordSearch} />
    </>
  );
}
