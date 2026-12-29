import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CERTS, isCertSlug } from "@/lib/certs";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { toPublicSet } from "@/lib/questions";
import { assembleSectionQuiz, sectionById, type IbcCert } from "@/lib/ibc";
import { ibcPool } from "@/lib/ibc-data";
import { practiceExclusions, withoutExcluded } from "@/lib/measurement.server";
import IbcQuiz from "@/components/IbcQuiz";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class (SEO census, Oct 23, 2026;
   the estate standard the /source/[questionId] page already sets). */
/* LS-2 title cure (Oct 23, 2026): section-specific title (the page's
   own H1 is the section title) instead of the site-wide default,
   mirroring app/practice/[cert]/page.tsx. */
export async function generateMetadata(
  props: PageProps<"/practice/[cert]/ibc/quiz/[section]">,
): Promise<Metadata> {
  const { cert, section } = await props.params;
  if (!isCertSlug(cert) || (cert !== "fi1" && cert !== "fi2")) return {};
  const sec = sectionById(section);
  if (!sec) return {};
  return {
    title: `${sec.titles[cert as IbcCert]} — IBC Module Quiz — The Prevention Desk`,
    robots: { index: false, follow: false },
  };
}


/**
 * A companion section's quiz (Phase 3, Oct 21, 2026): up to 5 items drawn
 * from the approved pool for that section, graded server-side by
 * /api/ibc/grade. Sections whose ground the pool covers through their
 * neighbors serve an honest reading-first notice instead of a quiz —
 * never an empty player.
 */
export default function IbcSectionQuizPage(props: PageProps<"/practice/[cert]/ibc/quiz/[section]">) {
  return (
    <section>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense fallback={<p role="status" className="lede">Hold on — you are being dispatched. Checking your access; your quiz opens next.</p>}>
        <QuizGate params={props.params} />
      </Suspense>
    </section>
  );
}

async function QuizGate({ params }: { params: Promise<{ cert: string; section: string }> }) {
  await connection();
  const { cert, section } = await params;
  if (!isCertSlug(cert) || (cert !== "fi1" && cert !== "fi2")) notFound();
  const sec = sectionById(section);
  if (!sec) notFound();
  const info = CERTS[cert];
  const pShort = info.productShort ?? info.short;
  const access = await getServerAccess();

  if (!access.canSystem(cert)) {
    return (
      <>
        <p className="qotd-domain">{pShort} · IBC Module · §S{sec.n}</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>{sec.titles[cert as IbcCert]}</h1>
        <div className="locknote">
          🔒 Module quizzes are part of the {pShort} Exam System — owners and PLUS members only,
          checked on the server.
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
      </>
    );
  }

  // Annex #11 (Nov 1, 2026): the quiz assembles from the pool minus
  // the measurement-integrity exclusions (the track's held-out
  // reserve + a live FI-I sprint's Form B holdout for this member).
  // A section the exclusions empty lands on this page's own
  // reading-first face below — stated, never a broken quiz.
  const excluded = await practiceExclusions(access.user ?? null, cert);
  const quiz = assembleSectionQuiz(withoutExcluded(ibcPool(cert as IbcCert, access.editionYearFor(cert as IbcCert)), excluded), section);

  if (quiz.items.length === 0) {
    return (
      <>
        <p className="qotd-domain">{pShort} · IBC Module · §S{sec.n}</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>{sec.titles[cert as IbcCert]}</h1>
        <p className="lede">
          This section is reading-first: its ground is exercised inside the neighboring sections&apos;
          quizzes and the module test, so it carries no quiz of its own. Head back to the module and
          pick the next section.
        </p>
        <Link className="btn" href={`/practice/${cert}/ibc`}>
          Back to the IBC module
        </Link>
      </>
    );
  }

  return (
    <>
      <p className="qotd-domain">{pShort} · IBC Module · §S{sec.n} quiz</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>{sec.titles[cert as IbcCert]}</h1>
      <p className="lede">
        {quiz.items.length} questions from the module pool
        {quiz.short ? ` — this section's full set` : ""}. Answer, and every miss comes back with the
        rationale, the citation, and the companion section to re-read.
      </p>
      <IbcQuiz
        cert={cert as IbcCert}
        kind="quiz"
        sectionId={section}
        title={`§S${sec.n}`}
        questions={toPublicSet(quiz.items)}
      />
      <p style={{ marginTop: 16 }}>
        <Link href={`/practice/${cert}/ibc`}>← Back to the IBC module</Link>
      </p>
    </>
  );
}
