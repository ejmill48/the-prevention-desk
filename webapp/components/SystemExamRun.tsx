import Link from "next/link";
import { connection } from "next/server";
import { CERTS } from "@/lib/certs";
import { getServerAccess } from "@/lib/entitlements.server";
import { isSystemMembershipFenced } from "@/lib/entitlements";
import { bankFor, sampleFor, toPublicSet } from "@/lib/questions";
import { practiceExclusions, withoutExcluded } from "@/lib/measurement.server";
import { emtSystemRunQuestions, pilotRunCount } from "@/lib/pilots.server";
import { EXAM_LABELS, examRoster } from "@/lib/exam-sets";
import { newRunSeed } from "@/lib/quizrun";
import QuizEngine from "@/components/QuizEngine";
import ThresholdBand from "@/components/ThresholdBand";
import type { CertSlug } from "@/lib/types";
import type { ExamId } from "@/lib/exam-sets";

/**
 * SystemExamRun — one exam of the four-way split, as a shared
 * server assembly (extracted whole from the exam face, Nov 16,
 * 2026, for the Lab Player Roll's system floor: the face and
 * the player room render the same gate + run; backHref is the
 * host's chooser — the face's chooser page, or the room itself).
 * The entitlement check runs on the SERVER: without access the
 * response contains an upsell and ZERO question data.
 *
 * Inc225 recovery: this component and ThresholdBand were absent
 * from the isolated tree while the chooser linked every exam
 * door here, so all four doors 404ed. Restored from the Nov 16,
 * 2026 build source maps in Catalog custody (SystemExamRun map
 * 1SkIROySWJLhQiUOu8JAhyVhcju0601_k; ThresholdBand map
 * 1isc5t7Zt9WRihWsPV7EjDj2twU1jQUTL) — original copy/logic,
 * duplicate connection() call in the map source removed.
 */
export default async function SystemExamRun({
  cert,
  exam,
  backHref,
}: {
  cert: CertSlug;
  exam: ExamId;
  backHref: string;
}) {
  await connection();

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
          <Link href={`/practice/${cert}`}>free {sampleFor(cert).length}-question sample</Link> is the honest preview.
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
        Answers are graded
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
        <Link href={backHref}>← All four exams</Link>
      </p>
      {/* Labs Hybrid (Nov 15, 2026): the threshold band — the
          room's name (the engine's own title) and the lede's
          first sentence, relocated here from the lede. */}
      <ThresholdBand
        name={`${pShort} Exam System — ${label}`}
        line={<>{label} — one of the system&apos;s four blueprint-mixed exams.</>}
      />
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
