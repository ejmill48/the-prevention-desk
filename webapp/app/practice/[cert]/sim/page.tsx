import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CERTS, isCertSlug } from "@/lib/certs";
import { getServerAccess } from "@/lib/entitlements.server";
import { timedBank, toPublicSet } from "@/lib/questions";
import { newRunSeed } from "@/lib/quizrun";
import { SIM_TIME_LIMIT_SEC } from "@/lib/runstate";
import QuizEngine from "@/components/QuizEngine";

/**
 * The PLUS Exam Sim (Inspector II): the 50-question timed bank at real
 * Exam 67 pace — 2 hours — graded on the server with a scaled-75 readout.
 * PLUS-gated on the server (gate component in a Suspense boundary), same
 * pattern as the Exam System.
 */
export default function SimPracticePage(props: PageProps<"/practice/[cert]/sim">) {
  return (
    <section>
      <Suspense fallback={<p className="lede">Hold on — you are being dispatched. Checking your access; your run opens next.</p>}>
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
        <p className="qotd-domain">{pName} · Exam Sim</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>Exam Sim — PLUS</h1>
        <p className="lede">
          Fifty timed questions at true Exam 67 pace, graded to a scaled score with 75 as the pass
          line. The Sim is the centerpiece of Prevention Desk PLUS.
        </p>
        <div className="locknote">
          🔒 The Exam Sim is PLUS content, checked on the server. PLUS runs in locked terms —
          3 months $39 · 6 months $65 · 1 year $89 — and includes the full game suite, the
          archives, and 10% off Guides, Exam Systems, and the Career Track.
          <br />
          <Link className="btn" href="/products">
            See PLUS + products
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

  const questions = toPublicSet(timedBank());
  // Fresh shuffle seed for this run (same promise as the Exam System).
  const runSeed = newRunSeed();
  return (
    <>
      <p className="qotd-domain">{pName} · Exam Sim</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>Exam Sim — Exam 67 pace</h1>
      <p className="lede">
        50 questions, 2 hours on the clock, graded on the server to a scaled score. 75 is the
        line. Breathe, work the code, trust your tabs. If life interrupts, your run saves as
        you work and waits for you here — but the clock is the real exam&apos;s clock: a hard
        deadline that keeps running while you&apos;re away. When it runs out, the run submits
        itself, with whatever you&apos;ve answered.
      </p>
      <QuizEngine
        cert={cert}
        mode="sim"
        title="Exam Sim"
        grading="server"
        questions={questions}
        timeLimitSec={SIM_TIME_LIMIT_SEC}
        runSeed={runSeed}
      />
    </>
  );
}
