import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getServerAccess } from "@/lib/entitlements.server";
import { assembleCiteDraw, hazmatBankFor, toPublicSet } from "@/lib/questions";
import { newRunSeed } from "@/lib/quizrun";
import HazmatPractice from "@/components/HazmatPractice";
import TrackBand from "@/components/TrackBand";
import { LAUNCH_WITHHELD_CERT_DESKS } from "@/lib/launch-state";

export const metadata: Metadata = {
  title: "HazMat Technician — Practice — The Prevention Desk",
  alternates: { canonical: "/cert/hazmat-technician/practice" },
  description:
    "Practice questions for HazMat Technician, drawn from the Desk's loaded bank and graded on the server with explanations and citations. Free to members.",
  robots: { index: false, follow: false },
};

/**
 * HazMat Technician practice (the completion build, Nov 11,
 * 2026) — the desk's bank as a practice run, on the sibling
 * desks' form exactly: member tier, the gate on the SERVER
 * inside Suspense — without a member account the response
 * carries a locknote and ZERO question data; with an account,
 * the run set crosses in PublicQuestion shape (no keys) and
 * grading happens in /api/grade.
 *
 * WITHHELD AT THE DOOR (the seat's ruling, Nov 11, 2026):
 * while the desk stands in LAUNCH_WITHHELD_CERT_DESKS
 * (lib/launch-state.ts), this face renders its honest withheld
 * face FIRST — before the access read, before the bank is
 * touched — so no draw assembles and no question data crosses
 * for ANY account class, member or not. The withholding lifts
 * only when the door's two-part finish stands (PLI verifies
 * the stock as served · haztech-050 resolves); deleting the
 * launch-state entry restores the gate below untouched.
 */
export default function HazmatTechnicianPracticePage() {
  if (LAUNCH_WITHHELD_CERT_DESKS.has("hazmat-technician")) {
    return (
      <section>
        <nav aria-label="Breadcrumb">
          <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
            <Link href="/cert/hazmat-technician">HazMat Technician</Link> ›{" "}
            <span aria-current="page">Practice</span>
          </p>
        </nav>
        <p className="qotd-domain">HazMat Technician · Practice</p>
        <TrackBand desk="hazmat-technician" variant="setlist">
          <h1>Practice — HazMat Technician</h1>
        </TrackBand>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          <strong>Still completing — opens when its verification lands and the held item resolves.</strong>
        </p>
        <p style={{ marginTop: 20 }}>
          <Link className="btn alt" href="/cert/hazmat-technician">
            Back to the desk
          </Link>{" "}
          <Link className="btn alt" href="/cert/hazmat-operations/practice">
            HazMat Operations practice — the rung below, open now →
          </Link>
        </p>
      </section>
    );
  }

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
  const bank = hazmatBankFor("hazmat-technician");

  if (!access.user) {
    return (
      <>
        <nav aria-label="Breadcrumb">
          <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
            <Link href="/cert/hazmat-technician">HazMat Technician</Link> ›{" "}
            <span aria-current="page">Practice</span>
          </p>
        </nav>
        <p className="qotd-domain">HazMat Technician · Practice</p>
        <TrackBand desk="hazmat-technician" variant="setlist">
          <h1>Practice — HazMat Technician</h1>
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
          <Link className="btn alt" href="/cert/hazmat-technician">Back to the desk</Link>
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
          <Link href="/cert/hazmat-technician">HazMat Technician</Link> ›{" "}
          <span aria-current="page">Practice</span>
        </p>
      </nav>
      <p className="qotd-domain">HazMat Technician · Practice</p>
      <TrackBand desk="hazmat-technician" variant="setlist">
        <h1>Practice — HazMat Technician</h1>
      </TrackBand>
      <HazmatPractice
        desk="hazmat-technician"
        deskShort="HazMat Technician"
        questions={questions}
        bankTotal={bank.length}
      />
      <p className="pairline">
        The desk: <Link href="/cert/hazmat-technician">HazMat Technician</Link> · the hands-on
        half: <Link href="/practicals">Practicals hub</Link> · the rung below:{" "}
        <Link href="/cert/hazmat-operations/practice">HazMat Operations practice</Link>.
      </p>
    </>
  );
}
