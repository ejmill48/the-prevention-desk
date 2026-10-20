import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CERTS, isCertSlug } from "@/lib/certs";
import { getServerAccess } from "@/lib/entitlements.server";
import { bankFor, toPublicSet } from "@/lib/questions";
import { newRunSeed } from "@/lib/quizrun";
import QuizEngine from "@/components/QuizEngine";

/**
 * The paid Exam System. The entitlement check runs on the SERVER (the gate
 * component below reads cookies inside a Suspense boundary): without access
 * the response contains an upsell and ZERO question data. With access,
 * questions cross to the browser stripped of answers (PublicQuestion) and
 * grading happens in /api/grade.
 */
export default function SystemPracticePage(props: PageProps<"/practice/[cert]/system">) {
  return (
    <section>
      <Suspense fallback={<p className="lede">Hold on — you are being dispatched. Checking your access; your run opens next.</p>}>
        <SystemGate params={props.params} />
      </Suspense>
    </section>
  );
}

async function SystemGate({ params }: { params: Promise<{ cert: string }> }) {
  // Render at request time: the entitlement predicates compare expiry
  // against `new Date()`, which Cache Components rejects during the
  // prerender pass (the "unstable value" log noise). Same pattern as
  // QotdSection and the QOTD archive gate.
  await connection();
  const { cert } = await params;
  if (!isCertSlug(cert)) notFound();
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  const pShort = info.productShort ?? info.short;
  const access = await getServerAccess();

  if (!access.canSystem(cert)) {
    return (
      <>
        <p className="qotd-domain">{pName} · Exam System</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>{pShort} Exam System</h1>
        <p className="lede">
          The full {info.bankSize}-question bank with timed practice and per-domain scoring
          lives here — for Exam System owners and PLUS members.
        </p>
        <div className="locknote">
          🔒 This is paid content, and it&apos;s checked on the server — a free account can see
          this page, but the questions only open for owners and PLUS members.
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
        <p style={{ marginTop: 16 }}>
          Not ready to buy? The{" "}
          <Link href={`/practice/${cert}`}>free 15-question sample</Link> is the honest preview.
        </p>
      </>
    );
  }

  const questions = toPublicSet(bankFor(cert));
  // Fresh shuffle seed for this run — question + option order differ on
  // every load, as the product copy promises ("reshuffled every run").
  const runSeed = newRunSeed();
  return (
    <>
      <p className="qotd-domain">{pName} · Exam System</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>
        {pShort} Exam System — full bank
      </h1>
      <p className="lede">
        All {info.bankSize} questions. Answers are graded on the server when you submit — work
        through at your own pace, then get the full breakdown by domain. Leave whenever you
        need to: your run saves as you go and waits for you here — saved to your account, on
        any device — until you submit. Nothing is graded until then.
      </p>
      <QuizEngine
        cert={cert}
        mode="system"
        title={`${pShort} Exam System`}
        grading="server"
        questions={questions}
        runSeed={runSeed}
      />
    </>
  );
}
