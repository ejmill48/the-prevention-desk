import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import FlashcardsPlayer, { type FlashDecks } from "@/components/FlashcardsPlayer";
import MissDeck from "@/components/MissDeck";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import decksJson from "@/data/flashcards-decks.json";

export const metadata: Metadata = {
  title: "Flashcards — The Prevention Desk",
  alternates: { canonical: "/flashcards" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/flashcards",
    locale: "en_US",
    title: "Flashcards — The Prevention Desk",
    description: "Quick reps at the Desk: 15-card starter decks for all six desks — flip the card, sort Know it or Still learning, and let the due schedule bring the learning pile back. Free for members.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Flashcards — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Flashcards — The Prevention Desk",
    description: "Quick reps at the Desk: 15-card starter decks for all six desks — flip the card, sort Know it or Still learning, and let the due schedule bring the learning pile back. Free for members.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Flashcards — The Prevention Desk" }],
  },
  description:
    "Quick reps at the Desk: 15-card starter decks for all six desks — flip the card, sort Know it or Still learning, and let the due schedule bring the learning pile back. Free for members.",
};

/**
 * Flashcards — folded from the baked site page files/site/flashcards.html
 * (Site-Tree Migration build pass, Oct 21, 2026; inventory §4/§5: the
 * flashcards MIGRATE item — FC_DECKS + the flip CSS + the RD-2 schedule).
 * The composed page's access shape is preserved: the decks are member
 * content ("Members play the decks free — the Desk List is a free
 * account"), enforced on the server — a signed-out response carries the
 * page copy and the locknote, and zero deck data. The decks themselves
 * are generated verbatim from the site page (data/flashcards-decks.json;
 * scripts/build-flashcards-data.mjs). The Miss Deck mount is the
 * webapp's own MissDeck (device-local store shared with the baked
 * faces on this origin), exactly where the composed page mounted its
 * review. NOT carried: the composed page's PLUS "Full-bank decks"
 * teaser section — its promise resolves to the Desk app's decks and
 * the Exam System decks, as the tutor site map's flashcards entry
 * already states; no full-bank surface is built here (named in the
 * migration build record).
 */
export default function FlashcardsPage() {
  return (
    <section>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense
        fallback={<p role="status" className="lede">Hold on — you are being dispatched. Checking your account; the decks open next.</p>}
      >
        <FlashcardsGate />
      </Suspense>
    </section>
  );
}

async function FlashcardsGate() {
  await connection();
  const access = await getServerAccess();
  const member = access.user !== null;

  return (
    <>
      <h1 style={{ fontSize: "2.4rem", marginBottom: 10 }}>
        <span aria-hidden="true">🃏</span> Flashcards
      </h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        Quick reps at the Desk. Pick your track, flip the card, and sort honestly —{" "}
        <b>Know it</b> or <b>Still learning</b>. Every card&apos;s back carries the answer, the
        why, and the citation, because a flashcard that can&apos;t show its source is just a
        rumor. Free decks are the 15-card sample draw from each bank. <b>Members play the decks
        free</b> — the Desk List is a free account.
      </p>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        Still-learning cards resurface in 1 day, then 3 days, then 7 — and a card you know cold
        at its review graduates off the schedule. Due cards lead the deck when their day comes.
      </p>

      {member ? (
        <FlashcardsPlayer decks={decksJson as unknown as FlashDecks} plus={access.isPlus} />
      ) : (
        <div className="locknote" style={{ marginTop: 18 }}>
          <span aria-hidden="true">🔒</span> Members play the decks free — join the Desk List (a free account, just your email)
          or log in, and all six 15-card starter decks open right here.
          <br />
          <Link className="btn" href="/signup">
            Join free
          </Link>{" "}
          <Link className="btn alt" href="/login">
            Log in
          </Link>
        </div>
      )}

      <section id="missdesk" style={{ marginTop: 34 }}>
        <h2>
          <span aria-hidden="true">↻</span> Due at the Desk — your missed questions
        </h2>
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          Every miss from every graded run — samples, Sprints, sims, the mini-exam — lands here
          automatically, with its SOURCE CHECK rationale, on the same ladder as the
          decks: due tomorrow, then +3 days, then +7, and a question graduates only on a correct
          re-answer at its due day. No manual step — the run files its own misses.
        </p>
        {member ? (
          <div className="card">
            <MissDeck />
          </div>
        ) : (
          <p className="locknote">
            <span aria-hidden="true">🔒</span> Members only — become a member (free, just your email) to work the miss pile. Your
            runs file their misses either way; the review run is a member shelf.
          </p>
        )}
      </section>

      {!member && (
        <section style={{ marginTop: 34 }}>
          <div className="card">
            <h2 style={{ marginTop: 0 }}>Your piles, kept</h2>
            <p>
              Piles save on this device — anyone who uses this browser can see and change them, and signing out clears them. Join free for the member library, where your decks,
              saved sample packs, and Tool Roll reports live in your account.
            </p>
            <p>
              <Link className="btn" href="/signup">
                Join free
              </Link>
            </p>
          </div>
        </section>
      )}

      <section style={{ marginTop: 34 }}>
        <h2>How to use these well</h2>
        <div className="cards">
          <div className="card">
            <h3>Sort honestly</h3>
            <p>
              &quot;Know it&quot; means you could say the answer out loud before flipping — not
              that it looks familiar after. Familiarity is how people fail open-book exams
              slowly.
            </p>
          </div>
          <div className="card">
            <h3>Little and often</h3>
            <p>
              One deck is five minutes. Two decks a day beats a Sunday cram — spaced reps are the
              whole point of cards.
            </p>
          </div>
          <div className="card">
            <h3>Chase the citation</h3>
            <p>
              On the real exam the book is open — the skill is finding it fast. When a card
              stumps you, open the cited section before you move on.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
