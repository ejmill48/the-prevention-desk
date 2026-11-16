import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getServerAccess } from "@/lib/entitlements.server";
import { packageById } from "@/lib/training-packages";
import PackageLesson from "@/components/PackageLesson";
import TrackBand from "@/components/TrackBand";

export const metadata: Metadata = {
  title: "HazMat Awareness — Package 1 — The Prevention Desk",
  alternates: { canonical: "/cert/hazmat-awareness/package-1" },
  description:
    "Training Library Package 1 for HazMat Awareness — Recognize, Isolate, Notify: The Awareness Job. The nine-part lesson: overview, keyed vocabulary, flashcards, practice, the draw accounting, the yard-gate scenario, instructor feedback, common mistakes, and source verification. Free to members.",
  robots: { index: false, follow: false },
};

/**
 * HazMat Awareness — Training Library Package 1 (Package
 * Machinery — Form 1 build, Nov 11, 2026): the first package
 * ever seated, through the generic nine-part face
 * (components/PackageLesson.tsx). The package of record is
 * the authored file at pin 01597f71 (PLI's chain closed whole
 * on it), converted to the package type in
 * lib/package-hazaw-1.ts and seated through
 * lib/training-packages.ts's registry; the desk's Learn step
 * doors here.
 *
 * Member tier, on the desk practice face's gate pattern: the
 * gate runs on the SERVER inside Suspense — without a member
 * account the response carries a locknote and ZERO package
 * data (no part text, no card, no question crosses). With an
 * account, the static parts serve whole and Part 4 crosses in
 * PackagePublicQuestion shape only; its keys grade in
 * /api/grade (mode "package") and return only in the
 * post-attempt review.
 */
export default function HazmatAwarenessPackage1Page() {
  return (
    <section>
      <Suspense fallback={<p className="lede">Hold on — checking your access…</p>}>
        <PackageGate />
      </Suspense>
    </section>
  );
}

async function PackageGate() {
  await connection();
  const access = await getServerAccess();
  const pkg = packageById("wave-d-hazmat-awareness-1");

  if (!pkg) {
    return (
      <>
        <nav aria-label="Breadcrumb">
          <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
            <Link href="/cert/hazmat-awareness">HazMat Awareness</Link> ›{" "}
            <span aria-current="page">Package 1</span>
          </p>
        </nav>
        <p className="lede" style={{ marginTop: 16 }}>
          This package has not seated yet. The desk carries the rest of the Learn
          step today.
        </p>
        <p style={{ marginTop: 14 }}>
          <Link className="btn alt" href="/cert/hazmat-awareness#learn">
            Back to the desk&apos;s Learn step
          </Link>
        </p>
      </>
    );
  }

  if (!access.user) {
    return (
      <>
        <nav aria-label="Breadcrumb">
          <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
            <Link href="/cert/hazmat-awareness">HazMat Awareness</Link> ›{" "}
            <span aria-current="page">Package 1</span>
          </p>
        </nav>
        <p className="qotd-domain">HazMat Awareness · Training Library</p>
        <TrackBand desk="hazmat-awareness" variant="setlist">
          <h1>Package 1 — {pkg.title}</h1>
        </TrackBand>
        <p className="lede">
          The Training Library&apos;s nine-part lesson for this desk&apos;s first
          topic: the overview, the keyed vocabulary, the cards, the practice, the
          scenario, and the instructor&apos;s rooms behind them.
        </p>
        <div className="locknote">
          🔒 The package is free to members — it opens with a free Desk account
          (email only, no card). The check happens on the server; the lesson never
          loads for a locked account.
          <br />
          <Link className="btn" href="/login">Log in</Link>{" "}
          <Link className="btn alt" href="/cert/hazmat-awareness">Back to the desk</Link>
        </div>
      </>
    );
  }

  return (
    <>
      <nav aria-label="Breadcrumb">
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          <Link href="/cert/hazmat-awareness">HazMat Awareness</Link> ›{" "}
          <span aria-current="page">Package 1</span>
        </p>
      </nav>
      <p className="qotd-domain">HazMat Awareness · Training Library</p>
      <TrackBand desk="hazmat-awareness" variant="setlist">
        <h1>Package 1 — {pkg.title}</h1>
      </TrackBand>
      <p className="lede" style={{ maxWidth: 680 }}>
        {pkg.trackLine} — the Training Library&apos;s nine-part lesson, worked in
        the package&apos;s own order: overview · vocabulary · flashcards ·
        practice · the draw accounting · the scenario · instructor feedback ·
        common mistakes · source verification.
      </p>
      <PackageLesson pkg={pkg} plus={access.isPlus} deckColor="#6c4ab0" />
      <p className="pairline">
        The desk: <Link href="/cert/hazmat-awareness">HazMat Awareness</Link> · the
        Learn step: <Link href="/cert/hazmat-awareness#learn">back to Learn</Link> ·
        the practice bank: <Link href="/cert/hazmat-awareness/practice">Practice</Link>.
      </p>
    </>
  );
}
