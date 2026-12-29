import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CERTS, isCertSlug } from "@/lib/certs";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { timedBank, toPublicSet } from "@/lib/questions";
import { assembleSimDraw, SIM_COUNT } from "@/lib/ibc";
import { newRunSeed } from "@/lib/quizrun";
import { SIM_TIME_LIMIT_SEC } from "@/lib/runstate";
import QuizEngine from "@/components/QuizEngine";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class (SEO census, Oct 23, 2026;
   the estate standard the /source/[questionId] page already sets). */
export async function generateMetadata(
  props: PageProps<"/practice/[cert]/sim">,
): Promise<Metadata> {
  const { cert } = await props.params;
  const info = isCertSlug(cert) && cert === "fi2" ? CERTS[cert] : null;
  return {
    title: info
      ? `${info.productName ?? info.name} — Timed Run — The Prevention Desk`
      : "Timed Run — The Prevention Desk",
    robots: { index: false, follow: false },
  };
}


/**
 * The PLUS Timed Run (Inspector II): a 50-question draw from the timed
 * bank (102 items since the IBC pool landing, Oct 22, 2026) at real
 * Exam 67 pace — 2 hours — graded on the server with a scaled-75 readout.
 * PLUS-gated on the server (gate component in a Suspense boundary), same
 * pattern as the Exam System.
 */
export default function SimPracticePage(props: PageProps<"/practice/[cert]/sim">) {
  return (
    <section>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense fallback={<p role="status" className="lede">Hold on — you are being dispatched. Checking your access; your run opens next.</p>}>
        <SimGate params={props.params} />
      </Suspense>
    </section>
  );
}

async function SimGate({ params }: { params: Promise<{ cert: string }> }) {
  // Request-time render — see SystemGate: entitlement expiry checks call
  // `new Date()`, which the prerender pass rejects. (Oct 17 audit.)
  await connection();
  const { cert } = await params;
  if (!isCertSlug(cert) || cert !== "fi2") notFound();
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  const access = await getServerAccess();

  if (!access.canSim()) {
    return (
      <>
        <p className="qotd-domain">{pName} · Timed Run</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>Timed Run — PLUS</h1>
        <p className="lede">
          Fifty timed questions at true Exam 67 pace, graded to a scaled score with 75 as the pass
          line. Every question keys to the 2021 IFC and 2021 IBC — the bank is the 2021 cycle.
          The Sim is the centerpiece of Prevention Desk PLUS.
        </p>
        <div className="locknote">
          🔒 The Timed Run is PLUS content, checked on the server. PLUS runs in locked terms
          and includes the PLUS games
          (Lookup Racer in the Desk app, plus the Training Lab&apos;s word games — two fire-code crosswords and a daily word search — same PLUS account), the puzzle and Daily Size-Up archives.
          <br />
          <Link className="btn" href="/products">
            See PLUS + products
          </Link>{" "}
          <Link className="btn alt" href="/practice/fi2/sim/taste">
            Taste it first — 10 of the 50, free for members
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

  // Book-mix enforcement (IBC Module Phase 3, Oct 21, 2026; pool landing
  // Oct 22, 2026): the sim's question set is assembled through
  // lib/ibc.ts's assembleSimDraw — the selection path that enforces the
  // ruled IBC share (FI-II 25% of the run, tolerance ±2 items). Since
  // the pool landing, the timed bank holds 102 items (the original 50
  // plus the 52 Eric-approved IBC pool items, LANDED-MANIFEST slot
  // fi2-timed), so the sim draws its ruled 50-question set from that
  // bank and the mix lands exact by construction: 13 IBC of 50
  // (proven in scripts/ibc-mix-proof.mjs against the landed bank).
  // Before the landing the serve was the whole 50-item bank at 11/50
  // IBC (delta −2, inside tolerance).
  const timed = timedBank();
  const simDraw = assembleSimDraw({
    universe: timed,
    cert: "fi2",
    count: SIM_COUNT.fi2,
    seed: newRunSeed(),
  });
  const questions = toPublicSet(simDraw.items);
  // Fresh shuffle seed for this run (same promise as the Exam System).
  const runSeed = newRunSeed();
  return (
    <>
      <p className="qotd-domain">{pName} · Timed Run</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>Timed Run — Exam 67 pace</h1>
      <p className="lede">
        50 questions, 2 hours on the clock, graded on the server to a scaled score. 75 is the
        line. Every question in this run keys to the 2021 IFC and 2021 IBC — the bank is the
        2021 cycle. Breathe, work the code, trust your tabs. If life interrupts, your run saves as
        you work and waits for you here — but the clock is the real exam&apos;s clock: a hard
        deadline that keeps running while you&apos;re away. When it runs out, the run submits
        itself, with whatever you&apos;ve answered.
      </p>
      <QuizEngine
        cert={cert}
        mode="sim"
        title="Timed Run"
        grading="server"
        questions={questions}
        timeLimitSec={SIM_TIME_LIMIT_SEC}
        runSeed={runSeed}
      />
    </>
  );
}
