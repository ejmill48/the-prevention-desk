import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getServerAccess } from "@/lib/entitlements.server";
import { listAttempts } from "@/lib/attempts.server";
import { CERT_ORDER, CERTS } from "@/lib/certs";
import type { CertSlug } from "@/lib/types";

/**
 * THE RETAKER PATHWAY — the hub (CURE-04, Oct 29, 2026; spec of
 * record: files/Review Panel - Retaker Pathway - Design -
 * 2026-10-28.md, adopted whole at the seat Oct 29, 2026, entry
 * ruled as the design's DECLARATION-FREE variant).
 *
 * A quiet door off the profile: the member picks the desk they are
 * aiming at again — self-selected, at any time — and the pathway
 * builds from their own measured work. Nothing on this path asks
 * for a result: there is no outcome field, no score field, and no
 * report form anywhere in the flow, by construction of the variant
 * the seat adopted. Guidance on the pathway is free to any
 * signed-in account; signed-out, the hub says what the pathway is
 * and where its door is, and the member half stays behind the
 * account it belongs to.
 */

/* Member/utility surface — noindex by class (the /profile layout
 * carries the same posture for the whole subtree). */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function RetakePathwayHubPage() {
  // Sync shell (the estate's runtime-data page shape): every data
  // access happens inside the Suspense child.
  return (
    <div className="mbr">
      <Suspense fallback={<p>Opening the pathway…</p>}>
        <HubGate />
      </Suspense>
    </div>
  );
}

async function HubGate() {
  // Request-time render: the access seam reads the session cookie.
  await connection();
  const access = await getServerAccess();
  if (!access.user) {
    return (
      <section>
        <h1>Re-aim my plan — the retaker pathway</h1>
        <p>
          A second sitting gets a plan of its own: a debrief built from your own
          measured work on the Desk, and the countdown re-aimed at the date you pick.
          The pathway asks for no result — you pick the desk, you pick the date.
        </p>
        <div className="card">
          <h2>The pathway lives in your account</h2>
          <p>
            The debrief reads your practice record, so it sits behind your sign-in —
            free with any account, and visible to no one else.{" "}
            <Link href="/login">Sign in</Link> · <Link href="/signup">Create an account</Link>
          </p>
        </div>
      </section>
    );
  }
  const attempts = await listAttempts(access.user);
  const measuredRuns = (cert: CertSlug) =>
    attempts.filter((a) => a.cert === cert && a.mode !== "inspection").length;
  return (
    <section>
      <h1>Re-aim my plan — the retaker pathway</h1>
      <p>
        Pick the desk you&rsquo;re aiming at. The pathway builds its debrief from your
        own measured work on that desk and re-aims your countdown at the date you
        choose — the weak domains in rotation first, measured runs reserved for the
        final stretch. It asks for no result and keeps no account of the day: a desk
        and a date are all it takes from you.
      </p>
      <div className="card">
        <h2>Pick your desk</h2>
        <ul>
          {CERT_ORDER.map((slug) => {
            const n = measuredRuns(slug);
            return (
              <li key={slug}>
                <Link href={`/profile/retake/${slug}`}>{CERTS[slug].name}</Link>
                {n > 0
                  ? ` — ${n} measured ${n === 1 ? "run" : "runs"} on file`
                  : " — no measured runs yet; the debrief starts with your first"}
              </li>
            );
          })}
        </ul>
        <p>
          The pathway&rsquo;s guidance is free with your account. Its one staffed step —
          the Retake Reset — presents on each desk&rsquo;s pathway with its price
          stated; nothing is charged from the pathway itself.
        </p>
      </div>
    </section>
  );
}
