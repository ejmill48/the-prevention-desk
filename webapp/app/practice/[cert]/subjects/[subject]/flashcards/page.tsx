import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import FlashcardsPlayer, { type FlashDecks } from "@/components/FlashcardsPlayer";
import { CERTS, isCertSlug } from "@/lib/certs";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import {
  subjectDeckFor,
  subjectDeckPileSlug,
} from "@/lib/subject-decks-data";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class (SEO census, Oct 23, 2026;
   the estate standard the IBC Module flashcards face already sets). */
/* LS-2 title pattern: cert-specific title instead of the site-wide
   default, mirroring app/practice/[cert]/ibc/flashcards/page.tsx. */
export async function generateMetadata(
  props: PageProps<"/practice/[cert]/subjects/[subject]/flashcards">,
): Promise<Metadata> {
  const { cert, subject } = await props.params;
  if (!isCertSlug(cert)) return {};
  const seated = subjectDeckFor(cert, subject);
  if (!seated) return {};
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  return {
    title: `${pName} — ${seated.deck.name} Subject Deck Flashcards — The Prevention Desk`,
    robots: { index: false, follow: false },
  };
}

/**
 * A subject deck's face (A2-01 seating, Nov 10, 2026 — the FI-II
 * Administration deck, seeded one-per-item from the bank's
 * Administration population fi2-041…050, sustained whole at PLI:
 * seed proof byte-equal on q · a · w · c · reviewStatus, the G-15
 * subject assignment sustained with it). Built on the IBC Module
 * flashcards face's form, which is the estate's pattern for a
 * bank-seeded deck family: one deck per seat, the full seated stock
 * in the Desk's review-card shape, generated verbatim from the deck
 * of record (data/subject-decks.json; lib/subject-decks-data.ts).
 *
 * Entitlement precedent — the IBC face's named rule, followed: the
 * /flashcards starter decks are free for any signed-in member, but
 * this deck is bank-seeded Exam System content, so it takes the
 * cert's own gate — canSystem, checked on the server exactly like
 * the module decks. An unentitled response carries the upsell and
 * zero card data. The player is the shared FlashcardsPlayer (RD-2
 * due schedule and on-device piles included); the deck's pile store
 * keys on its own slug (subject-fi2-administration), apart from the
 * starter decks' and the module decks' piles.
 *
 * Claims fence (the deck of record's own, Division §3 / PLI §4):
 * the deck is a study form over the present stock — it prints no
 * coverage claim for the domain, no readiness claim, and no
 * difficulty claim, on the face as in the record.
 */
export default function SubjectDeckFlashcardsPage(
  props: PageProps<"/practice/[cert]/subjects/[subject]/flashcards">,
) {
  return (
    <section>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense
        fallback={
          <p role="status" className="lede">
            Hold on — you are being dispatched. Checking your access; the deck opens next.
          </p>
        }
      >
        <DeckGate params={props.params} />
      </Suspense>
    </section>
  );
}

async function DeckGate({
  params,
}: {
  params: Promise<{ cert: string; subject: string }>;
}) {
  await connection();
  const { cert, subject } = await params;
  if (!isCertSlug(cert)) notFound();
  const seated = subjectDeckFor(cert, subject);
  if (!seated) notFound();
  const { slug, deck } = seated;
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  const pShort = info.productShort ?? info.short;
  const access = await getServerAccess();

  if (!access.canSystem(cert)) {
    return (
      <>
        <p className="qotd-domain">{pName} · Subject deck</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>{deck.name} flashcards</h1>
        <p className="lede">
          The subject as cards: every item in this subject, flipped and sorted — the
          answer, the why, and the citation on every back, because a flashcard that can&apos;t
          show its source is just a rumor.
        </p>
        <div className="locknote">
          🔒 The deck is part of the {pShort} Exam System&apos;s subject study — it opens for owners
          and PLUS members, checked on the server.
          <br />
          <Link className="btn" href="/products">
            See {pShort} products + PLUS
          </Link>{" "}
          {!access.user && (
            <Link className="btn alt" href="/login">
              Log in
            </Link>
          )}
        </div>
        <p style={{ marginTop: 18 }}>
          <Link href={`/practice/${cert}/study-plan`}>← Back to the {pShort} Study Plan</Link>
        </p>
      </>
    );
  }

  const decks: FlashDecks = { [subjectDeckPileSlug(slug)]: deck };

  return (
    <>
      <p className="qotd-domain">{pName} · Subject deck</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>{deck.name} flashcards</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        Quick reps on the subject. Flip the card, sort honestly — <b>Know it</b> or{" "}
        <b>Still learning</b> — and let the due schedule bring the learning pile back. Every card
        is a bank item from this subject: its stem on the face; the answer, the item&apos;s own
        why, and its citation on the back.
      </p>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        {deck.cards.length} cards — one for every item in the subject&apos;s present stock.
        Every card carries its subject tag from the assignment PLI sustained: Codes,
        standards, and legal foundations ×8 · The inspector&apos;s role, preparation, and
        conduct ×2. A study form over the stock as it stands — not a coverage claim, and
        not a readiness claim.
      </p>
      <FlashcardsPlayer decks={decks} plus={access.isPlus} deckTag="subject deck" />
      <p style={{ marginTop: 18 }}>
        <Link href={`/practice/${cert}/study-plan`}>← Back to the {pShort} Study Plan</Link>
      </p>
    </>
  );
}
