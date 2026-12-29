import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CERTS, isCertSlug } from "@/lib/certs";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { toPublicSet } from "@/lib/questions";
import { assembleModuleTest, type IbcCert } from "@/lib/ibc";
import { ibcPool } from "@/lib/ibc-data";
import { practiceExclusions, withoutExcluded } from "@/lib/measurement.server";
import IbcQuiz from "@/components/IbcQuiz";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class (SEO census, Oct 23, 2026;
   the estate standard the /source/[questionId] page already sets). */
/* LS-2 title cure (Oct 23, 2026): cert-specific title instead of the
   site-wide default, mirroring app/practice/[cert]/page.tsx. */
export async function generateMetadata(
  props: PageProps<"/practice/[cert]/ibc/test">,
): Promise<Metadata> {
  const { cert } = await props.params;
  if (!isCertSlug(cert)) return {};
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  return {
    title: `${pName} — IBC Module Test — The Prevention Desk`,
    robots: { index: false, follow: false },
  };
}


/**
 * The end-of-module test (Phase 3, Oct 21, 2026): FI-I 20 Q / FI-II
 * 25 Q, 100% approved-pool IBC items, territory-weighted to the brief's
 * §1.4 map, timed at the real exams' 2-minutes-per-question pace.
 * Graded server-side by /api/ibc/grade with a by-chapter autopsy.
 */
export default function IbcModuleTestPage(props: PageProps<"/practice/[cert]/ibc/test">) {
  return (
    <section>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense fallback={<p role="status" className="lede">Hold on — you are being dispatched. Checking your access; your test opens next.</p>}>
        <TestGate params={props.params} />
      </Suspense>
    </section>
  );
}

async function TestGate({ params }: { params: Promise<{ cert: string }> }) {
  await connection();
  const { cert } = await params;
  if (!isCertSlug(cert) || (cert !== "fi1" && cert !== "fi2")) notFound();
  const info = CERTS[cert];
  const pShort = info.productShort ?? info.short;
  const access = await getServerAccess();

  if (!access.canSystem(cert)) {
    return (
      <>
        <p className="qotd-domain">{pShort} · IBC Module · Module test</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>{pShort} IBC module test</h1>
        <div className="locknote">
          🔒 The module test is part of the {pShort} Exam System — owners and PLUS members only,
          checked on the server.
          <br />
          <Link className="btn" href="/products">
            See {pShort} products + PLUS
          </Link>{" "}
          {!access.user && (
            <Link className="btn alt" href="/login">
              Log in
            </Link>
          )}
        </div>
      </>
    );
  }

  // Annex #11 (Nov 1, 2026): the module test assembles from the
  // pool minus the measurement-integrity exclusions (the track's
  // held-out reserve + a live FI-I sprint's Form B holdout for
  // this member) — filtered at serving only.
  const excluded = await practiceExclusions(access.user ?? null, cert);
  const test = assembleModuleTest(withoutExcluded(ibcPool(cert as IbcCert, access.editionYearFor(cert as IbcCert)), excluded), cert as IbcCert);
  const minutes = test.timeLimitSec / 60;

  return (
    <>
      <p className="qotd-domain">{pShort} · IBC Module · Module test</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>{pShort} IBC module test</h1>
      <p className="lede">
        {test.count} questions, all 2021 IBC, {minutes} minutes on the clock — the exam&apos;s own
        pace. When time runs out the test submits itself. Your score comes back with an autopsy by
        IBC chapter.
      </p>
      <IbcQuiz
        cert={cert as IbcCert}
        kind="test"
        title="Module test"
        questions={toPublicSet(test.items)}
        timeLimitSec={test.timeLimitSec}
      />
      <p style={{ marginTop: 16 }}>
        <Link href={`/practice/${cert}/ibc`}>← Back to the IBC module</Link>
      </p>
    </>
  );
}
