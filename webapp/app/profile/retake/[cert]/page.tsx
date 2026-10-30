import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getServerAccess } from "@/lib/entitlements.server";
import { listAttempts } from "@/lib/attempts.server";
import { CERTS, CFI_PRE_REBASE_LABEL } from "@/lib/certs";
import RetakePathwayFlow from "@/components/RetakePathwayFlow";
import type { CertSlug } from "@/lib/types";

/**
 * THE RETAKER PATHWAY — one desk's pathway (CURE-04, Oct 29, 2026;
 * spec of record: files/Review Panel - Retaker Pathway - Design -
 * 2026-10-28.md, adopted whole at the seat Oct 29, 2026, entry
 * ruled as the design's DECLARATION-FREE variant).
 *
 * The whole pathway is member-side: the debrief is the member's own
 * measured record and the plan writes to the member's own profile,
 * so a signed-out visitor meets a sign-in card, never a partial
 * pathway. The attempts are read through the attempts store keyed
 * to the verified session's own account — this page can no more
 * render another member's record than any other member surface
 * can. No result is asked for, entered, or stored anywhere in this
 * flow: the only write the pathway makes is the member's chosen
 * exam date on their own profile (the re-aim), through the
 * profile's own update seam.
 */

/* Member/utility surface — noindex by class (the /profile layout
 * carries the same posture for the whole subtree). */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function RetakePathwayDeskPage({
  params,
}: {
  params: Promise<{ cert: string }>;
}) {
  // Sync shell (the estate's runtime-data page shape): every data
  // access — params included — happens inside the Suspense child.
  return (
    <Suspense fallback={<p>Opening the pathway…</p>}>
      <PathwayGate params={params} />
    </Suspense>
  );
}

async function PathwayGate({ params }: { params: Promise<{ cert: string }> }) {
  const { cert: raw } = await params;
  if (!(raw in CERTS)) notFound();
  const cert = raw as CertSlug;
  const info = CERTS[cert];
  // Request-time render: the access seam reads the session cookie.
  await connection();
  const access = await getServerAccess();
  if (!access.user) {
    return (
      <section>
        <h1>{info.name} — re-aim my plan</h1>
        <p>
          This desk&rsquo;s pathway builds its debrief from your own measured work and
          re-aims your countdown at a new date. It asks for no result — a desk and a
          date are all it takes from you.
        </p>
        <div className="card">
          <h2>The pathway lives in your account</h2>
          <p>
            The debrief reads your practice record and the plan saves to your profile,
            so both sit behind your sign-in — free with any account, and visible to no
            one else. <Link href="/login">Sign in</Link> ·{" "}
            <Link href="/signup">Create an account</Link>
          </p>
        </div>
      </section>
    );
  }
  const attempts = await listAttempts(access.user);
  return (
    <section>
      <h1>{info.name} — re-aim my plan</h1>
      <p>
        The retaker pathway for this desk, in the order it walks: your debrief, read
        off your own measured work — a dated plan, re-aimed at the sitting ahead — the
        drills and the readiness reading that carry it — and the pathway&rsquo;s one
        staffed step, presented with its price. Nothing here asks how the last sitting
        went.
      </p>
      {cert === "cfi" ? (
        <div className="card">
          <p>{CFI_PRE_REBASE_LABEL}</p>
        </div>
      ) : null}
      <RetakePathwayFlow
        cert={cert}
        attempts={attempts.filter((a) => a.cert === cert)}
        canSystem={access.canSystem(cert)}
      />
    </section>
  );
}
