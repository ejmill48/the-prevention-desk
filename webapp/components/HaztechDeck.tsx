import Link from "next/link";
import { connection } from "next/server";
import FlashcardsPlayer, {
  type FlashCard,
  type FlashDecks,
} from "@/components/FlashcardsPlayer";
import { getServerAccess } from "@/lib/entitlements.server";
import {
  HAZTECH_TRANCHE1_CARDS,
  HAZTECH_TRANCHE1_DECK,
} from "@/lib/a2-04-haztech-deck";

/**
 * The HazMat Technician Tranche 1 deck's consumption face (the
 * completion build, Nov 11, 2026 — the seat's ruling on the Door
 * Completeness Audit): the A2-04 deck (lib/a2-04-haztech-deck —
 * 40 cards seeded one-for-one from the PLI-verified Tranche 1
 * bank) seated on the HazMat Technician track face, beside the
 * practice draw, as the track's study surface. The deck module's
 * own header carries its chain: staged by Division, verified 40
 * of 40 at PLI (Gate T-1, G-28), banked, and PLI's re-verification
 * of the banking released its seatings; the seed proof (every
 * card byte-equal to its banked item on the five carried fields)
 * re-runs in this build's seat-check harness against the landed
 * bytes.
 *
 * The player is the shared FlashcardsPlayer, unmodified — the
 * estate's pattern for a bank-seeded deck (the F-1 HazOps subject
 * decks are the model, followed exactly). The boundary mapping
 * projects each card onto the player's five fields (d · q · a ·
 * w · c) and nothing else crosses. The pile key takes the
 * subject-deck family's namespace with the tranche's own slug
 * (subject-haztech-tranche-1), so this pile never shares a
 * schedule with the starter decks', the module decks', or the
 * HazOps subject decks'. Deck color is the desk's own
 * (--c-haztech), as the A2-02 decks take their desk's color.
 *
 * Access — the practice draw's shape on the same face, followed
 * exactly: practice on this desk is member-free content, checked
 * on the server, and a signed-out response carries the deck's
 * name and card count plus a locknote — no card field crosses.
 * The gate runs inside Suspense on the server, as the desk's
 * practice face runs its own gate.
 *
 * Serving posture: this component mounts only inside the desk
 * face's serving form. While the desk stands withheld
 * (lib/launch-state.ts — LAUNCH_WITHHELD_CERT_DESKS), the desk
 * renders its withheld face and this component never mounts —
 * the deck's data crosses to NO account class ahead of the
 * door's own verification gate.
 *
 * Claims fence, on the F-1 face's form: a study form over the
 * present stock — no coverage claim, no readiness claim.
 */

/** The desk's color of record (--c-haztech in app/globals.css). */
const DESK_COLOR = "#4E3580";

/** The deck's pile-store key — the subject-deck family namespace. */
const PILE_SLUG = "subject-haztech-tranche-1";

/** The boundary mapping: the module deck -> the player's deck shape. */
function toFlashDecks(): FlashDecks {
  return {
    [PILE_SLUG]: {
      name: HAZTECH_TRANCHE1_DECK.title,
      color: DESK_COLOR,
      cards: HAZTECH_TRANCHE1_CARDS.map(
        (card): FlashCard => ({
          d: card.d,
          q: card.q,
          a: card.a,
          w: card.w,
          c: card.c,
        }),
      ),
    },
  };
}

export default async function HaztechDeck() {
  await connection();
  const access = await getServerAccess();

  return (
    <>
      <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>
        <span aria-hidden="true">🃏</span> The Tranche 1 deck — the bank as study cards
      </h3>
      <p className="lede" style={{ maxWidth: 680 }}>
        The bank&apos;s forty items, seeded one-for-one from the bank into{" "}
        {HAZTECH_TRANCHE1_CARDS.length} study cards: the stem on the face; the keyed
        answer, the item&apos;s own explanation, and its citation on the back. A study
        form over the stock as it stands — not a coverage claim, and not a readiness
        claim.
      </p>
      {!access.user ? (
        <>
          <div className="cards" style={{ marginTop: 16 }}>
            <article className="card acc-haztech">
              <h3 style={{ fontSize: "1.05rem" }}>{HAZTECH_TRANCHE1_DECK.title}</h3>
              <p>{HAZTECH_TRANCHE1_CARDS.length} cards</p>
            </article>
          </div>
          <div className="locknote" style={{ marginTop: 16 }}>
            🔒 The deck is free to members — it opens with a free Desk account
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
          deckTag="tranche deck"
        />
      )}
    </>
  );
}
