import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CERTS, isCertSlug } from "@/lib/certs";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { isSystemMembershipFenced } from "@/lib/entitlements";
import { practiceExclusions } from "@/lib/measurement.server";
import { pilotRunCount } from "@/lib/pilots.server";
import { EXAM_IDS, EXAM_LABELS, examRoster } from "@/lib/exam-sets";
import { sampleFor } from "@/lib/questions";
import ExamScoreLines from "@/components/ExamScoreLines";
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
 * The paid Exam System - since the four-way split (Eric's ruling,
 * Nov 7, 2026) this face is the CHOOSER: four exam doors, each a
 * blueprint-mixed set over the track's served bank, taken on its
 * own face (/practice/[cert]/system/[exam]). The entitlement check
 * runs on the SERVER (the gate component below reads cookies inside
 * a Suspense boundary): without access the response contains an
 * upsell and ZERO question data. No question data crosses here at
 * all - the exam faces serve their sets stripped of answers
 * (PublicQuestion) and grading happens in /api/grade.
 */
export default function SystemPracticePage(props: PageProps<"/practice/[cert]/system">) {
  return (
    <section>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense fallback={<p role="status" className="lede">Hold on — you are being dispatched. Checking your access; your run opens next.</p>}>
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
          <Link href={`/practice/${cert}`}>free {sampleFor(cert).length}-question sample</Link> is the honest preview.
        </p>
      </>
    );
  }

  // The four-way split (Nov 7, 2026): the single full-bank run
  // retired — this face is the chooser. Each exam's count is its
  // roster less this member's request-time exclusions (the
  // rosters already stand on the served set — bank minus the
  // held-out reserve — so the only subtraction left is the
  // dynamic limb, e.g. a live FI-I Form B window, exactly as the
  // exam faces apply it). EMT's pilot draw composes per exam on
  // the exam faces (lib/pilots.server.ts), unidentified as always.
  const excluded = await practiceExclusions(access.user ?? null, cert);
  const pilots = cert === "emt" ? pilotRunCount() : 0;
  const counts = EXAM_IDS.map((exam) => ({
    exam,
    n: examRoster(cert, exam, access.editionYearFor(cert)).filter((id) => !excluded.has(id)).length,
  }));
  return (
    <>
      <p className="qotd-domain">{pName} · Exam System</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>
        {pShort} Exam System — four exams
      </h1>
      <p className="lede">
        The whole bank, split into four exams — Alpha, Bravo, Charlie, Delta —
        each mixed to the real exam’s blueprint, so every one is a full practice
        sitting on its own. Take one at your own pace: your run saves as you go,
        answers grade on the server when you submit, and afterwards you see every
        question with its correct answer and explanation. Your score saves to
        your Career record for that exam — reset any exam and redo it whenever
        you like; the record keeps your attempts.
      </p>
      {pilots > 0 && (
        <p className="lede">
          Like the real NREMT exam, each exam also includes {pilots} unscored
          field-test questions mixed in. Field-test questions don’t count
          toward your score, and there’s no way to tell which ones they are.
        </p>
      )}
      <div className="doorgrid">
        {counts.map(({ exam, n }) => (
          <Link key={exam} className="door" href={`/practice/${cert}/system/${exam}`}>
            <b>{EXAM_LABELS[exam]}</b>
            <span>
              {n} questions · mixed to the blueprint · score saves to your
              Career record
            </span>
          </Link>
        ))}
      </div>
      <h2 style={{ marginTop: 28 }}>Your scores</h2>
      <ExamScoreLines cert={cert} />
    </>
  );
}
