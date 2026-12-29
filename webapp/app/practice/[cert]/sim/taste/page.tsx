import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";

import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { CERTS, isCertSlug } from "@/lib/certs";
import { simTasteBank, toPublicSet } from "@/lib/questions";
import MiniSim from "@/components/MiniSim";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class (SEO census, Oct 23, 2026;
   the estate standard the /source/[questionId] page already sets). */
/* LS-2 title cure (Oct 23, 2026): cert-specific title instead of the
   site-wide default, mirroring app/practice/[cert]/page.tsx. */
export async function generateMetadata(
  props: PageProps<"/practice/[cert]/sim/taste">,
): Promise<Metadata> {
  const { cert } = await props.params;
  if (!isCertSlug(cert)) return {};
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  return {
    title: `${pName} — Timed Run Taste — The Prevention Desk`,
    robots: { index: false, follow: false },
  };
}


/**
 * The Timed Run taste (TASTE F-1 / SALES-01): one bounded timed mini-Sim,
 * free to members — 10 of the Sim's 50 FI-II questions under Sim timing,
 * scaled-score readout, labeled "10 of the Sim's 50". The full 50 stays
 * PLUS-only. Signed-out visitors get the join door and the free sample;
 * the taste payload (keyless public shape) is rendered only for members.
 */
export default function SimTastePage(props: PageProps<"/practice/[cert]/sim/taste">) {
  return (
    <section>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense
        fallback={
          <p role="status" className="lede">Hold on — you are being dispatched. Checking your access.</p>
        }
      >
        <TasteGate params={props.params} />
      </Suspense>
    </section>
  );
}

async function TasteGate({ params }: { params: Promise<{ cert: string }> }) {
  await connection();
  const { cert } = await params;
  if (cert !== "fi2") notFound();
  const access = await getServerAccess();

  if (!access.user) {
    return (
      <>
        <p className="qotd-domain">Fire Inspector II · Timed Run taste</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>Timed Run — the taste</h1>
        <p className="lede">
          Ten of the Timed Run&apos;s fifty questions, at the Sim&apos;s own pace, graded to a
          scaled score. The taste is free to members — the full Sim is PLUS.
        </p>
        <div className="locknote">
          🔒 The taste is a member surface. Join free — just your email — and the taste opens,
          along with the member library.
          <br />
          <Link className="btn" href="/signup">
            Join free
          </Link>{" "}
          <Link className="btn alt" href="/login">
            Log in
          </Link>{" "}
          <Link className="btn alt" href="/practice/fi2">
            The free 15-question sample instead
          </Link>
        </div>
      </>
    );
  }

  if (access.canSim()) {
    return (
      <>
        <p className="qotd-domain">Fire Inspector II · Timed Run taste</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>Timed Run — the taste</h1>
        <p className="lede">
          Your PLUS term already carries the full instrument — 50 questions, saved runs, the
          hard deadline. The taste is the same bank, cut to 10.
        </p>
        <p>
          <Link className="btn" href="/practice/fi2/sim">
            Run the full Timed Run →
          </Link>
        </p>
        <MiniSim questions={toPublicSet(simTasteBank())} />
      </>
    );
  }

  return (
    <>
      <p className="qotd-domain">Fire Inspector II · Timed Run taste</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>Timed Run — the taste</h1>
      <p className="lede">
        10 of the Sim&apos;s 50, under Sim timing, graded on the server to a scaled score. 75 is
        the line. The full 50 stays PLUS-only — this is the taste, labeled as one.
      </p>
      <MiniSim questions={toPublicSet(simTasteBank())} />
    </>
  );
}
