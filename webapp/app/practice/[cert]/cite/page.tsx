import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CERTS, isCertSlug } from "@/lib/certs";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import {
  assembleCiteDraw,
  bankForMode,
  CITE_COUNT,
  CITE_TIME_LIMIT_SEC,
  toPublicSet,
} from "@/lib/questions";
import { newRunSeed } from "@/lib/quizrun";
import { practiceExclusions, withoutExcluded } from "@/lib/measurement.server";
import QuizEngine from "@/components/QuizEngine";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class (SEO census, Oct 23, 2026;
   the estate standard the sim page sets). */
export async function generateMetadata(
  props: PageProps<"/practice/[cert]/cite">,
): Promise<Metadata> {
  const { cert } = await props.params;
  const info = isCertSlug(cert) && (cert === "fi1" || cert === "fi2") ? CERTS[cert] : null;
  return {
    title: info
      ? `${info.productName ?? info.name} — Code-Lookup Timed Run — The Prevention Desk`
      : "Code-Lookup Timed Run — The Prevention Desk",
    robots: { index: false, follow: false },
  };
}

/**
 * Run #33 (Oct 26, 2026) — the Code-Lookup Timed Run: a 10-question
 * speed drill for the two ICC inspector certs, scored on TIME-TO-CITE.
 * It rides the live Timed Runs machinery end to end — the same
 * QuizEngine, the same server grading route (mode "cite"), the same
 * PLUS gate as the Timed Run (canSim) — with no parallel runner. The
 * drill carries no saved run: ten questions, one sitting, a 60-second
 * budget per question. Each item's pin is judged against the bank's
 * citation of record, printed in the readout's per-item list.
 */
export default function CitePracticePage(props: PageProps<"/practice/[cert]/cite">) {
  return (
    <section>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense fallback={<p role="status" className="lede">Hold on — you are being dispatched. Checking your access; your run opens next.</p>}>
        <CiteGate params={props.params} />
      </Suspense>
    </section>
  );
}

async function CiteGate({ params }: { params: Promise<{ cert: string }> }) {
  // Request-time render — same entitlement-expiry reason as SimGate.
  await connection();
  const { cert } = await params;
  if (!isCertSlug(cert) || (cert !== "fi1" && cert !== "fi2")) notFound();
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  const access = await getServerAccess();

  if (!access.canSim()) {
    return (
      <>
        <p className="qotd-domain">{pName} · Code-Lookup Timed Run</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>Code-Lookup Timed Run — PLUS</h1>
        <p className="lede">
          Ten questions, ten minutes, scored on how fast you can find the citation — the lookup
          itself is the skill the exam clock tests. The drill is part of the Timed Runs family in
          Prevention Desk PLUS.
        </p>
        <div className="locknote">
          🔒 The Code-Lookup Timed Run is PLUS content, checked on the server. PLUS runs in
          locked terms and includes the full Timed
          Run (Fire Inspector II), the PLUS games (Lookup Racer in the Desk app, plus the
          Training Lab&apos;s word games — two fire-code crosswords and a daily word search —
          same PLUS account), the puzzle and Daily Size-Up archives.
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

  // Annex #11 (Nov 1, 2026): the draw pool passes the measurement-
  // integrity exclusions (the track's held-out reserve + a live
  // FI-I sprint's Form B holdout for this member) before the draw —
  // filtered at serving only; bankForMode itself is untouched
  // because grading reads through it.
  const excluded = await practiceExclusions(access.user ?? null, cert);
  const draw = assembleCiteDraw(
    withoutExcluded(bankForMode(cert, "cite"), excluded),
    CITE_COUNT,
    newRunSeed(),
  );
  const questions = toPublicSet(draw);
  // Fresh shuffle seed for this run (same promise as the Timed Run).
  const runSeed = newRunSeed();
  return (
    <>
      <p className="qotd-domain">{pName} · Code-Lookup Timed Run</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>Code-Lookup Timed Run</h1>
      <p className="lede">
        {CITE_COUNT} questions, {CITE_TIME_LIMIT_SEC / 60} minutes on the clock — 60 seconds a
        question. The score that matters here is your time-to-cite: find it in the book, pin the
        citation, move. Graded on the server; your readout lists every item&apos;s time against
        its citation of record.
      </p>
      <QuizEngine
        cert={cert}
        mode="cite"
        title="Code-Lookup Timed Run"
        grading="server"
        questions={questions}
        timeLimitSec={CITE_TIME_LIMIT_SEC}
        runSeed={runSeed}
      />
    </>
  );
}
