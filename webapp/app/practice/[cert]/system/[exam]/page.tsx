import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CERTS, isCertSlug } from "@/lib/certs";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { isSystemMembershipFenced } from "@/lib/entitlements";
import { bankFor, toPublicSet } from "@/lib/questions";
import { practiceExclusions, withoutExcluded } from "@/lib/measurement.server";
import { emtSystemRunQuestions, pilotRunCount } from "@/lib/pilots.server";
import { EXAM_LABELS, examRoster, isExamId } from "@/lib/exam-sets";
import { newRunSeed } from "@/lib/quizrun";
import QuizEngine from "@/components/QuizEngine";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class (the estate standard the
   chooser and the system face already set). */
export async function generateMetadata(
  props: PageProps<"/practice/[cert]/system/[exam]">,
): Promise<Metadata> {
  const { cert, exam } = await props.params;
  if (!isCertSlug(cert) || !isExamId(exam)) return {};
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  return {
    title: `${pName} — ${EXAM_LABELS[exam]} — The Prevention Desk`,
    robots: { index: false, follow: false },
  };
}

/**
 * One exam of the four-way split (Eric's ruling, Nov 7, 2026): a
 * blueprint-mixed set over the track's served bank, on the standing
 * Exam System engine. The entitlement check runs on the SERVER:
 * without access the response contains an upsell and ZERO question
 * data. With access, this exam's roster — intersected with the
 * request-time exclusions — crosses stripped of answers
 * (PublicQuestion) and grading happens in /api/grade. The run
 * carries the exam identity end to end (saved state, device
 * mirror, score record).
 */
export default function ExamPracticePage(
  props: PageProps<"/practice/[cert]/system/[exam]">,
) {
  return (
    <section>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense fallback={<p className="lede">Hold on — you are being dispatched. Checking your access; your exam opens next.</p>}>
        <ExamGate params={props.params} />
      </Suspense>
    </section>
  );
}

async function ExamGate({
  params,
}: {
  params: Promise<{ cert: string; exam: string }>;
}) {
  await connection();
  const { cert, exam } = await params;
  if (!isCertSlug(cert) || !isExamId(exam)) notFound();
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  const pShort = info.productShort ?? info.short;
  const access = await getServerAccess();

  if (!access.canSystem(cert)) {
    // The chooser's locknote, one door in — the same fence words,
    // read from the same predicate (lib/entitlements.ts
    // isSystemMembershipFenced).
    const membershipFenced = isSystemMembershipFenced(cert);
    return (
      <>
        <p className="qotd-domain">{pName} · Exam System</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>{pShort} Exam System</h1>
        <p className="lede">
          {membershipFenced ? (
            <>
              The full question bank with own-pace practice and per-domain scoring
              lives here — and opens when the NFPA 1030 (2024) re-base lands. Until then, this
              bank stays closed.
            </>
          ) : (
            <>
              The full question bank with own-pace practice and per-domain scoring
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

  // The exam's set: the track's served composition (EMT composes its
  // pilot draw in, per the Oct 27, 2026 ruling — the draw rides
  // every exam in the same unidentified form), passed through the
  // request-time exclusions, then intersected with this exam's
  // roster. Pilot presentation ids stand in no roster and in no
  // bank, so the roster filter keeps them by construction: a kept
  // item is a roster item or a pilot, never anything else.
  const excluded = await practiceExclusions(access.user ?? null, cert);
  const roster = new Set(examRoster(cert, exam, access.editionYearFor(cert)));
  const bankIds = new Set(bankFor(cert).map((q) => q.id));
  const questions = toPublicSet(
    withoutExcluded(
      cert === "emt" ? emtSystemRunQuestions() : bankFor(cert, access.editionYearFor(cert)),
      excluded,
    ).filter((q) => roster.has(q.id) || !bankIds.has(q.id)),
  );
  const pilots = cert === "emt" ? pilotRunCount() : 0;
  // Fresh shuffle seed for this run — question + option order differ on
  // every load, as the product copy promises ("reshuffled every run").
  const runSeed = newRunSeed();
  const label = EXAM_LABELS[exam];
  return (
    <>
      <p className="qotd-domain">{pName} · Exam System</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>
        {pShort} Exam System — {label}
      </h1>
      <p className="lede">
        {label} — one of the system&apos;s four blueprint-mixed exams. Answers are graded
        on the server when you submit — work through at your own pace, then get the
        full breakdown by domain and every question back with its correct answer and
        explanation. Leave whenever you need to: your run saves as you go and waits
        for you here — saved to your account, on any device — until you submit.
        Nothing is graded until then. Your score saves to your Career record for
        this exam, and you can reset this exam and redo it whenever you like.
      </p>
      {pilots > 0 && (
        <p className="lede">
          Like the real NREMT exam, this run also includes {pilots} unscored field-test
          questions mixed in — the scored set plus the field-test pilot questions. Field-test
          questions don&apos;t count toward your score, and there&apos;s no way to tell
          which ones they are.
        </p>
      )}
      <p style={{ marginBottom: 16 }}>
        <Link href={`/practice/${cert}/system`}>← All four exams</Link>
      </p>
      <QuizEngine
        cert={cert}
        mode="system"
        title={`${pShort} Exam System — ${label}`}
        grading="server"
        questions={questions}
        runSeed={runSeed}
        exam={exam}
      />
    </>
  );
}
