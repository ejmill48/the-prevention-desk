import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getServerAccess } from "@/lib/entitlements.server";
import { assembleCiteDraw, driverOperatorBank, toPublicSet } from "@/lib/questions";
import { newRunSeed } from "@/lib/quizrun";
import DriverOperatorPractice from "@/components/DriverOperatorPractice";
import TrackBand from "@/components/TrackBand";

export const metadata: Metadata = {
  title: "Driver/Operator — Practice — The Prevention Desk",
  alternates: { canonical: "/cert/driver-operator/practice" },
  description:
    "Written practice questions for Driver/Operator, drawn from the Desk's bank and graded on the server with explanations and citations. Free to members.",
  robots: { index: false, follow: false },
};

/**
 * Driver/Operator written practice (D/O Served-Draw Cure, Nov 1,
 * 2026 — QA's Step 12 finding: the Wave 1 written bank's loader
 * bytes were proven, but no served written draw existed on the web:
 * the Lab serves the labeling library and the desk page's sprint
 * card exited to the legacy /app/, which has no D/O track). This
 * face is the cure, in the HazMat practice faces' shape: the gate
 * runs on the SERVER inside Suspense — without a member account the
 * response carries a locknote and ZERO question data. With an
 * account, the run set crosses in PublicQuestion shape (no keys)
 * and grading happens in /api/grade (mode "driver-operator").
 * Member tier, like HazMat: no D/O product exists, so there is no
 * purchase predicate for this desk — products are a separate ruled
 * act, and the gate upgrades with them if they are ever created.
 */
export default function DriverOperatorPracticePage() {
  return (
    <section>
      <Suspense fallback={<p className="lede">Hold on — checking your access…</p>}>
        <PracticeGate />
      </Suspense>
    </section>
  );
}

async function PracticeGate() {
  await connection();
  const access = await getServerAccess();
  const bank = driverOperatorBank();

  if (!access.user) {
    return (
      <>
        <nav aria-label="Breadcrumb">
          <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
            <Link href="/cert/driver-operator">Driver/Operator</Link> ›{" "}
            <span aria-current="page">Practice</span>
          </p>
        </nav>
        <p className="qotd-domain">Driver/Operator · Practice</p>
        {/* The track's header band at set-list level (Supply Pack
            #1 §5; the desk's §2 band) — this face's header only;
            the run below it and every stem stay image-free. */}
        <TrackBand desk="driver-operator" variant="setlist">
          <h1>Practice — Driver/Operator</h1>
        </TrackBand>
        <p className="lede">
          The desk&apos;s written question bank, worked as a practice run: a drawn set, graded
          on the server, with the explanation and the citation behind every answer.
        </p>
        <div className="locknote">
          🔒 Practice is free to members — it opens with a free Desk account (email only, no
          card). The check happens on the server; the questions never load for a locked
          account.
          <br />
          <Link className="btn" href="/login">Log in</Link>{" "}
          <Link className="btn alt" href="/cert/driver-operator">Back to the desk</Link>
        </div>
      </>
    );
  }

  const draw = assembleCiteDraw(bank, 20, newRunSeed());
  const questions = toPublicSet(draw);
  return (
    <>
      <nav aria-label="Breadcrumb">
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          <Link href="/cert/driver-operator">Driver/Operator</Link> ›{" "}
          <span aria-current="page">Practice</span>
        </p>
      </nav>
      <p className="qotd-domain">Driver/Operator · Practice</p>
      <TrackBand desk="driver-operator" variant="setlist">
        <h1>Practice — Driver/Operator</h1>
      </TrackBand>
      <DriverOperatorPractice questions={questions} bankTotal={bank.length} />
      <p className="pairline">
        The desk: <Link href="/cert/driver-operator">Driver/Operator</Link> · the hands-on
        half: <Link href="/cert/driver-operator#lab">apparatus labeling in the Training
        Lab</Link> · <Link href="/practicals">the Practicals hub</Link>.
      </p>
    </>
  );
}
