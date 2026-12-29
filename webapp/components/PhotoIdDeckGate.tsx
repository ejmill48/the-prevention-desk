import Link from "next/link";
import { connection } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import {
  accessUnverified,
  EntitlementsDegradedNotice,
} from "@/components/EntitlementsDegradedNotice";
import { GateResolution } from "@/components/GateResolutionAnnouncer";
import PhotoIdDeck from "@/components/PhotoIdDeck";
import type { PhotoDeck } from "@/lib/photo-id-data";

/**
 * CX tranche 3h H1+H6 (Dec 29, 2026): the Photo ID pair's gate,
 * single-sourced. Both routes (Awareness, Operations) rendered the
 * same access.user-only gate verbatim, so a failed access check
 * wore the signed-out locknote and its create-account ask on both.
 * Now one gate decides once: an unverified check (degraded read or
 * failed session check) renders the degraded face INSTEAD of the
 * locknote — never both, never the ask, and no deck serialized —
 * a genuinely signed-out visitor keeps the words-first locknote
 * exactly as it stood, and every resolution announces once.
 * State faces only; no deck content is touched here.
 */
export default async function PhotoIdDeckGate({
  deck,
  retryHref,
}: {
  deck: PhotoDeck;
  retryHref: string;
}) {
  await connection();
  const access = await getServerAccess();
  if (accessUnverified(access)) {
    return (
      <>
        <GateResolution gateId={retryHref} message="Access check finished — we can't verify your account right now." />
        <EntitlementsDegradedNotice access={access} retryHref={retryHref} />
      </>
    );
  }
  if (!access.user) {
    return (
      <>
        <GateResolution gateId={retryHref} message="Access check finished — sign-in is needed for this deck." />
        <p className="locknote">
          🔒 The Photo ID Deck is a member practical. <Link href="/login">Sign in</Link> or{" "}
          <Link href="/signup">create a free account</Link> to run it — and bring your own ERG: every card here
          is checked against the book.
        </p>
      </>
    );
  }
  return (
    <>
      <GateResolution gateId={retryHref} message="Access check finished — the deck is open." />
      <PhotoIdDeck deck={deck} />
    </>
  );
}
