import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getServerAccess } from "@/lib/entitlements.server";
import { listAttempts } from "@/lib/attempts.server";
import { CERTS, CFI_PRE_REBASE_LABEL } from "@/lib/certs";
import { DESK_ROADS, RESET_PRICE_LINE, resetOfferFor } from "@/lib/second-attempt";
import { listEnteredResults } from "@/lib/second-attempt.server";
import SecondAttemptFlow from "@/components/SecondAttemptFlow";
import type { CertSlug } from "@/lib/types";

/**
 * SECOND ATTEMPT — one desk's road-back page (U10, Oct 27, 2026).
 *
 * The free half of the door, per desk: what the regulator's report
 * actually means, and that exam's retake facts — printed ONLY where
 * verified first-hand on the regulator's own sources (the facts'
 * source note stands on the page; the FF desks print no numbers at
 * all, and say why). Behind the sign-in, the member half: result
 * entry keyed to the report's real form, the readout, the diagnosis,
 * the dated plan, the drills, and the Retake Reset's terms computed
 * from the account's verified entitlements — the price is computed
 * on THIS server, from the entitlement list, and reaches the client
 * as a finished offer; no client input can ask for a different one.
 * The Reset's two ruled prices also print on this page's public half
 * (Pricing Simplification Move 5, Oct 28, 2026) — the buyer meets
 * them where they live; the member's own figure is still only ever
 * the computed offer.
 *
 * The entered results are read back through the one store that
 * holds them, keyed to the verified session's own account (R-4):
 * this page can no more render another member's result than any
 * other surface can — there is no read that would let it.
 */

/* Member/utility surface — noindex by class (SEO census standard). */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function SecondAttemptDeskPage({
  params,
}: {
  params: Promise<{ cert: string }>;
}) {
  // Sync shell (the estate's runtime-data page shape): every data
  // access — params included — happens inside the Suspense child.
  return (
    <Suspense fallback={<p>Opening the road back…</p>}>
      <DeskGate params={params} />
    </Suspense>
  );
}

async function DeskGate({ params }: { params: Promise<{ cert: string }> }) {
  const { cert: raw } = await params;
  if (!(raw in CERTS)) notFound();
  const cert = raw as CertSlug;
  const info = CERTS[cert];
  const road = DESK_ROADS[cert];
  return (
    <section>
      <h1>{info.name} — didn&rsquo;t pass? Here&rsquo;s the road back.</h1>
      <p>
        Start from the result you hold. This page reads your regulator&rsquo;s report the
        way it was actually printed, states the retake facts as verified, and walks the
        road in order: result → readout → diagnosis → dated plan → drills.
      </p>
      {cert === "cfi" ? (
        <div className="card">
          <p>{CFI_PRE_REBASE_LABEL}</p>
        </div>
      ) : null}
      <div className="card">
        <h2>What your report actually says</h2>
        <p>{road.reportForm}</p>
        {road.facts.length > 0 ? (
          <dl>
            {road.facts.map(([label, value]) => (
              <div key={label}>
                <dt>
                  <strong>{label}</strong>
                </dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        <p>
          <em>{road.sourceNote}</em>
        </p>
      </div>
      <div className="card">
        <h2>The road, staffed — the Retake Reset</h2>
        <p>{RESET_PRICE_LINE}</p>
      </div>
      <MemberGate cert={cert} />
    </section>
  );
}

async function MemberGate({ cert }: { cert: CertSlug }) {
  // Request-time render: the access seam reads the session cookie.
  await connection();
  const access = await getServerAccess();
  if (!access.user) {
    return (
      <div className="card">
        <h2>Enter your result — in your own record</h2>
        <p>
          Result entry needs your account: the result is your data, it lives only in your
          record, and an account is what keeps it that way. Nothing you enter is public,
          ranked, or shared — there is no surface anywhere that shows one member&rsquo;s
          result to anyone else. <Link href="/login">Sign in</Link> ·{" "}
          <Link href="/signup">Create an account</Link>
        </p>
      </div>
    );
  }
  const [rows, attempts] = await Promise.all([
    listEnteredResults(access.user),
    listAttempts(access.user),
  ]);
  const results = rows.map((r) => r.result);
  return (
    <SecondAttemptFlow
      cert={cert}
      initialResults={results}
      attempts={attempts.filter((a) => a.cert === cert)}
      offer={resetOfferFor(access.entitlements, cert)}
      isPlusMember={access.isPlus}
      canSystem={access.canSystem(cert)}
    />
  );
}
