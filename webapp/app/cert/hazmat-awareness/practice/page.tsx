import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getServerAccess } from "@/lib/entitlements.server";
import { assembleCiteDraw, hazmatBankFor, toPublicSet } from "@/lib/questions";
import { newRunSeed } from "@/lib/quizrun";
import HazmatPractice from "@/components/HazmatPractice";
import TrackBand from "@/components/TrackBand";

export const metadata: Metadata = {
  title: "HazMat Awareness — Practice — The Prevention Desk",
  alternates: { canonical: "/cert/hazmat-awareness/practice" },
  description:
    "Practice questions for HazMat Awareness, drawn from the Desk's loaded bank and graded on the server with explanations and citations. Free to members.",
  robots: { index: false, follow: false },
};

/**
 * HazMat Awareness practice (Q-4 corpus load, Oct 29, 2026) — the
 * desk's bank, live as a practice run. Member tier, on the ERG
 * drill's gate pattern: the gate runs on the SERVER inside Suspense —
 * without a member account the response carries a locknote and ZERO
 * question data. With an account, the run set crosses in
 * PublicQuestion shape (no keys) and grading happens in /api/grade.
 */
export default function HazmatAwarenessPracticePage() {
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
  const bank = hazmatBankFor("hazmat-awareness");

  if (!access.user) {
    return (
      <>
        <nav aria-label="Breadcrumb">
          <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
            <Link href="/cert/hazmat-awareness">HazMat Awareness</Link> ›{" "}
            <span aria-current="page">Practice</span>
          </p>
        </nav>
        <p className="qotd-domain">HazMat Awareness · Practice</p>
        {/* Picture Plan Item 5 (Oct 31, 2026): the track's header
            band at set-list level (Supply Pack #1 §5; the desk's
            §2 band, Item 2) — this face's header only; the run
            below it and every stem stay image-free. */}
        <TrackBand desk="hazmat-awareness" variant="setlist">
          <h1>Practice — HazMat Awareness</h1>
        </TrackBand>
        <p className="lede">
          The desk&apos;s question bank, worked as a practice run: a drawn set, graded on the
          server, with the explanation and the citation behind every answer.
        </p>
        <div className="locknote">
          🔒 Practice is free to members — it opens with a free Desk account (email only, no
          card). The check happens on the server; the questions never load for a locked
          account.
          <br />
          <Link className="btn" href="/login">Log in</Link>{" "}
          <Link className="btn alt" href="/cert/hazmat-awareness">Back to the desk</Link>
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
          <Link href="/cert/hazmat-awareness">HazMat Awareness</Link> ›{" "}
          <span aria-current="page">Practice</span>
        </p>
      </nav>
      <p className="qotd-domain">HazMat Awareness · Practice</p>
      <TrackBand desk="hazmat-awareness" variant="setlist">
        <h1>Practice — HazMat Awareness</h1>
      </TrackBand>
      <HazmatPractice
        desk="hazmat-awareness"
        deskShort="HazMat Awareness"
        questions={questions}
        bankTotal={bank.length}
      />
      <p className="pairline">
        The desk: <Link href="/cert/hazmat-awareness">HazMat Awareness</Link> · the hands-on
        half: <Link href="/cert/hazmat-awareness/practicals">Skill Sheets</Link> ·{" "}
        <Link href="/cert/hazmat-awareness/erg-drill">ERG Lookup Drill</Link> ·{" "}
        <Link href="/cert/hazmat-awareness/photo-id">Photo ID Deck</Link>.
      </p>
    </>
  );
}
