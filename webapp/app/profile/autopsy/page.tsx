import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import AutopsyLibrary from "@/components/AutopsyLibrary";
import { getServerAccess } from "@/lib/entitlements.server";

export const metadata: Metadata = {
  title: "Autopsy — The Prevention Desk",
  robots: { index: false, follow: false },
};

/**
 * THE AUTOPSY PAGE — /profile/autopsy (Eric's ruling, Nov 7,
 * 2026, 12:24 PST: Autopsy gets its own page behind the badge
 * door — the member's runs' autopsies listed there; the in-quiz
 * autopsy stands as it is). A Professional Home room: the badge
 * door's grid seats its door, and this face lists the member's
 * saved Run Autopsy snapshots — one per cert, the latest graded
 * run's — each opening the full autopsy in place.
 *
 * The record is the existing one (Eric: the page builds on the
 * existing RunAutopsy record): snapshots save device-side under
 * pd_autopsy_<cert> from the run end screens and render through
 * components/RunAutopsy.tsx; the list island
 * (components/AutopsyLibrary.tsx) reads them through the
 * missdeck seam, the MissDeck shelf's own read path and row
 * form. The Oct 20 boundary stands: in-portal only, no
 * print/save affordance. The signed-out face follows the member
 * faces' standing form (the Entries face's sign-in card).
 */
async function Autopsy() {
  await connection();
  const access = await getServerAccess();
  const user = access.user;

  if (!user) {
    return (
      <section className="card">
        <p className="kicker">🗂️ My Career</p>
        <h1>Autopsy</h1>
        <p>
          Every graded run leaves its autopsy — the weak spots, read question by question, every
          miss with its class and its fix.
        </p>
        <p>Sign in to open yours. There is no other reader.</p>
        <div className="actions">
          <Link className="btn" href="/login">
            Sign in
          </Link>
          <Link className="btn ghost" href="/register">
            Create free account
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section>
      <p className="kicker">🗂️ My Career</p>
      <h1 style={{ fontSize: "2.1rem" }}>Autopsy</h1>
      <p style={{ maxWidth: 680 }}>
        Your runs&apos; autopsies — the weak spots, read question by question, every miss with its
        class and its fix. Saved on this device from your graded runs.
      </p>
      <p className="cite">
        <Link href="/profile/entries">← Back to your Professional Home</Link>
      </p>

      <AutopsyLibrary />
    </section>
  );
}

export default function AutopsyPage() {
  return (
    <div className="mbr">
      <Suspense
        fallback={
          <section>
            <p>Opening your autopsies…</p>
          </section>
        }
      >
        <Autopsy />
      </Suspense>
    </div>
  );
}
