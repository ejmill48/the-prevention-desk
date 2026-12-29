import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import PhotoIdDeck from "@/components/PhotoIdDeck";
import { PHOTO_ID_OPERATIONS } from "@/lib/photo-id-data";

export const metadata = { title: "HazMat Photo ID Deck — Operations · The Prevention Desk" };

/**
 * HazMat Photo ID Deck — Operations (Idea Run #34). The full placard
 * table, container/mark reads and route conflicts, and the wider ERG
 * guide races for the NFPA 470 Operations tier. Member tier, exactly
 * like the sibling HazMat practicals: the gate resolves server-side
 * and a signed-out visitor receives the lock note with none of the
 * deck serialized.
 */
export default function HazmatOperationsPhotoIdPage() {
  return (
    <section>
      <p className="muted small">
        <Link href="/practicals">Practicals</Link> <span aria-hidden="true">›</span>{" "}
        <Link href="/cert/hazmat-operations">HazMat Operations</Link> <span aria-hidden="true">›</span> Photo ID Deck
      </p>
      <h1>{PHOTO_ID_OPERATIONS.title}</h1>
      <Suspense fallback={<p role="status" className="muted">Checking your access…</p>}>
        <DeckGate />
      </Suspense>
      <p className="muted small">
        Pairs with the <Link href="/cert/hazmat-awareness/photo-id">Awareness Photo ID Deck</Link> and the{" "}
        <Link href="/cert/hazmat-awareness/erg-drill">ERG Lookup Drill</Link>.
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
  return <PhotoIdDeck deck={PHOTO_ID_OPERATIONS} />;
}
