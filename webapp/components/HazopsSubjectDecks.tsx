import Link from "next/link";
import { connection } from "next/server";
import FlashcardsPlayer, {
  type FlashCard,
  type FlashDecks,
} from "@/components/FlashcardsPlayer";
import { getServerAccess } from "@/lib/entitlements.server";
import {
  HAZOPS_SUBJECT_CARDS,
  HAZOPS_SUBJECT_DECKS,
  type HazopsSubjectDeck,
} from "@/lib/a2-02-hazops-decks";

/**
 * The HazMat Operations subject decks' consumption face (F-1
 * consumption build, seat ruling under the delegation, Nov 11,
 * 2026): the A2-02 subject decks (lib/a2-02-hazops-decks — seven
 * decks partitioning the Operations bank's original 50 items by
 * NFPA 470 subject) seated on the HazMat Operations track face,
 * beside the practice draw, as the track's drill-by-subject
 * surface. QA's Step 12 Finding F-1 closes on QA's served read of
 * this seating.
 *
 * The player is the shared FlashcardsPlayer, unmodified — the
 * estate's pattern for a bank-seeded deck family (IBC Module decks
 * · A2-01 subject decks). The subject card's shape carries the
 * player's card fields (d · q · a · w · c) plus its seed-proof
 * fields (sourceItem · subject · reviewStatus); the boundary
 * mapping below projects each card onto the player's five fields
 * and nothing else crosses. Pile keys take the subject-deck
 * family's namespace (subject-<slug>, as subjectDeckPileSlug keys
 * the A2-01 deck), so these piles never share a schedule with the
 * starter decks' or the module decks'. Deck color is the desk's
 * own (--c-hazop), as the A2-01 deck takes its cert's color.
 *
 * Access — the practice draw's shape on the same face, followed
 * exactly: practice on this desk is member-free content, checked
 * on the server, and a signed-out response carries a locknote and
 * ZERO question data. The decks take the same shape: signed-out
 * renders the seven deck names and their card counts (the desk
 * face already names these subjects in its bank-coverage cards)
 * plus the locknote — no card field crosses. The gate runs inside
 * Suspense on the server, as the desk's practice face runs its
 * own gate.
 *
 * No normalization: deck names and card subjects print exactly as
 * the module carries them (the bank's subsection strings, PLI's
 * next-touch ruling stands). Claims fence, on the A2-01 face's
 * form: a study form over the present stock — no coverage claim,
 * no readiness claim.
 */

/** The desk's color of record (--c-hazop in app/globals.css). */
const DESK_COLOR = "#4c7a34";

/** The deck's pile-store key — the subject-deck family namespace. */
function pileSlug(deck: HazopsSubjectDeck): string {
  return `subject-${deck.slug}`;
}

/** The boundary mapping: module decks -> the player's deck shape. */
function toFlashDecks(): FlashDecks {
  const decks: FlashDecks = {};
  for (const deck of HAZOPS_SUBJECT_DECKS) {
    decks[pileSlug(deck)] = {
      name: deck.name,
      color: DESK_COLOR,
      cards: deck.cards.map(
        (card): FlashCard => ({
          d: card.d,
          q: card.q,
          a: card.a,
          w: card.w,
          c: card.c,
        }),
      ),
    };
  }
  return decks;
}

export default async function HazopsSubjectDecks() {
  await connection();
  const access = await getServerAccess();

  return (
    <>
      <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>
        <span aria-hidden="true">🃏</span> Subject decks — drill the bank by subject
      </h3>
      <p className="lede" style={{ maxWidth: 680 }}>
        The bank&apos;s original fifty items, seeded one-for-one from the bank into the{" "}
        {HAZOPS_SUBJECT_DECKS.length} NFPA 470 subjects they test —{" "}
        {HAZOPS_SUBJECT_CARDS.length} cards in all. Pick a subject and drill just that
        ground: the stem on the face; the keyed answer, the item&apos;s own explanation,
        and its citation on the back. A study form over the stock as it stands — not a
        coverage claim, and not a readiness claim.
      </p>
      {!access.user ? (
        <>
          <div className="cards" style={{ marginTop: 16 }}>
            {HAZOPS_SUBJECT_DECKS.map((deck) => (
              <article className="card acc-hazop" key={deck.slug}>
                <h3 style={{ fontSize: "1.05rem" }}>{deck.name}</h3>
                <p>{deck.cards.length} cards</p>
              </article>
            ))}
          </div>
          <div className="locknote" style={{ marginTop: 16 }}>
            🔒 The subject decks are free to members — they open with a free Desk account
            (email only, no card). The check happens on the server; the cards never load
            for a locked account.
            <br />
            <Link className="btn" href="/login">
              Log in
            </Link>
          </div>
        </>
      ) : (
        <FlashcardsPlayer
          decks={toFlashDecks()}
          plus={access.isPlus}
          deckTag="subject deck"
        />
      )}
    </>
  );
}
