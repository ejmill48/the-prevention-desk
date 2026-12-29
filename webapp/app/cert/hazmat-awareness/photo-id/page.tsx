import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import PhotoIdDeck from "@/components/PhotoIdDeck";
import { PHOTO_ID_AWARENESS } from "@/lib/photo-id-data";

export const metadata = { title: "HazMat Photo ID Deck — Awareness · The Prevention Desk" };

/**
 * HazMat Photo ID Deck — Awareness (Idea Run #34). Placard ID,
 * container/marking ID, and ERG guide-number races for the NFPA 470
 * Awareness tier. Member tier, exactly like the sibling ERG Lookup
 * Drill on this desk: the gate resolves server-side and a signed-out
 * visitor receives the lock note with none of the deck serialized.
 */
export default function HazmatAwarenessPhotoIdPage() {
  return (
    <section>
      <p className="muted small">
        <Link href="/practicals">Practicals</Link> <span aria-hidden="true">›</span>{" "}
        <Link href="/cert/hazmat-awareness">HazMat Awareness</Link> <span aria-hidden="true">›</span> Photo ID Deck
      </p>
      <h1>{PHOTO_ID_AWARENESS.title}</h1>
      <Suspense fallback={<p role="status" className="muted">Checking your access…</p>}>
        <DeckGate />
      </Suspense>
      <p className="muted small">
        Pairs with the <Link href="/cert/hazmat-awareness/erg-drill">ERG Lookup Drill</Link> on this desk and the{" "}
        <Link href="/cert/hazmat-operations/photo-id">Operations Photo ID Deck</Link>.
      </p>
    </section>
  );
}

async function DeckGate() {
  await connection();
  const access = await getServerAccess();
  if (!access.user) {
    return (
      <p className="locknote">
        🔒 The Photo ID Deck is a member practical. <Link href="/login">Sign in</Link> or{" "}
        <Link href="/signup">create a free account</Link> to run it — and bring your own ERG: every card here
        is checked against the book.
      </p>
    );
  }
  return <PhotoIdDeck deck={PHOTO_ID_AWARENESS} />;
}
