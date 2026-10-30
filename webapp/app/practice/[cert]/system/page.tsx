import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CERTS, isCertSlug } from "@/lib/certs";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { isSystemMembershipFenced } from "@/lib/entitlements";
import { bankFor, toPublicSet } from "@/lib/questions";
import { emtSystemRunQuestions, pilotRunCount } from "@/lib/pilots.server";
import { newRunSeed } from "@/lib/quizrun";
import QuizEngine from "@/components/QuizEngine";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class (SEO census, Oct 23, 2026;
   the estate standard the /source/[questionId] page already sets). */
/* LS-2 title cure (Oct 23, 2026): cert-specific title instead of the
   site-wide default, mirroring app/practice/[cert]/page.tsx. */
export async function generateMetadata(
  props: PageProps<"/practice/[cert]/system">,
): Promise<Metadata> {
  const { cert } = await props.params;
  if (!isCertSlug(cert)) return {};
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  return {
    title: `${pName} — Exam System — The Prevention Desk`,
    robots: { index: false, follow: false },
  };
}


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
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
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
    // QA-41 F-1.1 cure (Oct 27, 2026): while a cert's sale fence
    // stands, the locknote must state the fence — never name PLUS or
    // All-Access as openers the fence refuses. The branch reads the
    // SAME predicate the refusal enforces
    // (lib/entitlements.ts isSystemMembershipFenced), so when the
    // flip lifts the fence this face returns to the standard
    // locknote in the same stroke — no copy edit owed.
    const membershipFenced = isSystemMembershipFenced(cert);
    return (
      <>
        <p className="qotd-domain">{pName} · Exam System</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>{pShort} Exam System</h1>
        <p className="lede">
          {membershipFenced ? (
            <>
              The full question bank with timed practice and per-domain scoring
              lives here — and opens when the NFPA 1030 (2024) re-base lands. Until then, this
              bank stays closed.
            </>
          ) : (
            <>
              The full question bank with timed practice and per-domain scoring
              lives here — for Exam System owners and PLUS members.
            </>
          )}
        </p>
        <div className="locknote">
          {membershipFenced ? (
            <>
              🔒 This is paid content, and it&apos;s checked on the server. The CFI Exam System
              opens at the NFPA 1030 (2024) re-base flip — it isn&apos;t sold before then, and
              PLUS and All-Access don&apos;t open it. A CFI system grant in hand opens it now.
            </>
          ) : (
            <>
              🔒 This is paid content, and it&apos;s checked on the server — a free account can see
              this page, but the questions only open for owners and PLUS members.
            </>
          )}
          <br />
          <Link className="btn" href="/products">
            See {pShort} products{membershipFenced ? "" : " + PLUS"}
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

  // EMT Exam System (seat ruling, Oct 27, 2026): the run set is the
  // scored bank PLUS the pilot draw, composed server-side in
  // lib/pilots.server.ts — pilots cross in the same stripped shape
  // as scored items, unidentified. Every other cert serves its bank
  // exactly as before; EMT serves the plain bank whenever the pilot
  // pool draw is empty (the pool ships unseeded).
  const questions = toPublicSet(cert === "emt" ? emtSystemRunQuestions() : bankFor(cert));
  const pilots = cert === "emt" ? pilotRunCount() : 0;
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
        The whole bank. Answers are graded on the server when you submit — work
        through at your own pace, then get the full breakdown by domain. Leave whenever you
        need to: your run saves as you go and waits for you here — saved to your account, on
        any device — until you submit. Nothing is graded until then.
      </p>
      {pilots > 0 && (
        <p className="lede">
          Like the real NREMT exam, this run also includes {pilots} unscored field-test
          questions mixed in — the full bank plus the field-test pilot questions. Field-test
          questions don&apos;t count toward your score, and there&apos;s no way to tell
          which ones they are.
        </p>
      )}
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
