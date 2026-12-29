import Link from "next/link";
import { Suspense } from "react";
import PhotoIdDeckGate from "@/components/PhotoIdDeckGate";
import GateResolutionAnnouncer from "@/components/GateResolutionAnnouncer";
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
      <GateResolutionAnnouncer gateId="/cert/hazmat-operations/photo-id" />
      <Suspense fallback={<p role="status" className="muted">Checking your access…</p>}>
        <PhotoIdDeckGate deck={PHOTO_ID_OPERATIONS} retryHref="/cert/hazmat-operations/photo-id" />
      </Suspense>
      <p className="muted small">
        Pairs with the <Link href="/cert/hazmat-awareness/photo-id">Awareness Photo ID Deck</Link> and the{" "}
        <Link href="/cert/hazmat-awareness/erg-drill">ERG Lookup Drill</Link>.
      </p>
    </section>
  );
}

