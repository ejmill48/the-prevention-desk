import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import FlashcardsPlayer, { type FlashDecks } from "@/components/FlashcardsPlayer";
import { CERTS, isCertSlug } from "@/lib/certs";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import type { IbcCert } from "@/lib/ibc";
import { ibcDeckSlug, ibcFlashDeck } from "@/lib/ibc-flashcards-data";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class (SEO census, Oct 23, 2026;
   the estate standard the /source/[questionId] page already sets). */
/* LS-2 title pattern: cert-specific title instead of the site-wide
   default, mirroring app/practice/[cert]/ibc/page.tsx. */
export async function generateMetadata(
  props: PageProps<"/practice/[cert]/ibc/flashcards">,
): Promise<Metadata> {
  const { cert } = await props.params;
  if (!isCertSlug(cert)) return {};
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  return {
    title: `${pName} — 2021 IBC Module Flashcards — The Prevention Desk`,
    robots: { index: false, follow: false },
  };
}

/**
 * The IBC Module flashcard deck (Remains build, Oct 25, 2026; brief
 * §3.1 row 1: an IBC flashcard deck per track). One deck per track —
 * the full approved pool in the Desk's review-card shape (stem /
 * correct option / the item's own explanation / its citation),
 * generated verbatim from the pools by
 * scripts/build-ibc-flashcards-data.mjs.
 *
 * Entitlement precedent — NAMED CONFLICT, stricter followed: the
 * /flashcards starter decks are free for any signed-in member, but
 * this deck is module content, so it takes the module's own gate —
 * canSystem, checked on the server exactly like the hub, the quizzes,
 * and the module test. An unentitled response carries the upsell and
 * zero card data. The player is the shared FlashcardsPlayer (RD-2
 * due schedule and on-device piles included); the deck's pile store
 * keys on its own slug (ibc-fi1 / ibc-fi2), apart from the starter
 * decks' piles.
 */
export default function IbcFlashcardsPage(
  props: PageProps<"/practice/[cert]/ibc/flashcards">,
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

async function DeckGate({ params }: { params: Promise<{ cert: string }> }) {
  await connection();
  const { cert } = await params;
  if (!isCertSlug(cert) || (cert !== "fi1" && cert !== "fi2")) notFound();
  const info = CERTS[cert];
  const pShort = info.productShort ?? info.short;
  const access = await getServerAccess();

  if (!access.canSystem(cert)) {
    return (
      <>
        <p className="qotd-domain">{info.productName ?? info.name} · IBC Module</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>IBC Module flashcards</h1>
        <p className="lede">
          The module as cards: every approved IBC item in this track, flipped and sorted — the
          answer, the why, and the citation on every back, because a flashcard that can&apos;t
          show its source is just a rumor.
        </p>
        <div className="locknote">
          🔒 The deck is part of the {pShort} Exam System&apos;s IBC Module — it opens for owners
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
          <Link href={`/practice/${cert}/ibc`}>← Back to the IBC Module</Link>
        </p>
      </>
    );
  }

  const deck = ibcFlashDeck(cert as IbcCert);
  const decks: FlashDecks = { [ibcDeckSlug(cert as IbcCert)]: deck };

  return (
    <>
      <p className="qotd-domain">{info.productName ?? info.name} · IBC Module</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>IBC Module flashcards</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        Quick reps in the module. Flip the card, sort honestly — <b>Know it</b> or{" "}
        <b>Still learning</b> — and let the due schedule bring the learning pile back. Every card
        is a module pool item: its stem on the face; the answer, the item&apos;s own why, and its
        2021 IBC citation on the back.
      </p>
      <FlashcardsPlayer decks={decks} plus={access.isPlus} deckTag="module deck" />
      <p style={{ marginTop: 18 }}>
        <Link href={`/practice/${cert}/ibc`}>← Back to the IBC Module</Link>
      </p>
    </>
  );
}
