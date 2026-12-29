import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CERTS, isCertSlug } from "@/lib/certs";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import {
  IBC_SECTIONS,
  IBC_SHARE,
  SECONDS_PER_QUESTION,
  TEST_COUNT,
  itemsForSection,
  type IbcCert,
} from "@/lib/ibc";
import { ibcPool } from "@/lib/ibc-data";
import { practiceExclusions, withoutExcluded } from "@/lib/measurement.server";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class (SEO census, Oct 23, 2026;
   the estate standard the /source/[questionId] page already sets). */
/* LS-2 title cure (Oct 23, 2026): cert-specific title instead of the
   site-wide default, mirroring app/practice/[cert]/page.tsx. */
export async function generateMetadata(
  props: PageProps<"/practice/[cert]/ibc">,
): Promise<Metadata> {
  const { cert } = await props.params;
  if (!isCertSlug(cert)) return {};
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  return {
    title: `${pName} — 2021 IBC Module — The Prevention Desk`,
    robots: { index: false, follow: false },
  };
}


/**
 * The IBC Module hub (Phase 3, Oct 21, 2026): inside the FI-I / FI-II
 * tracks — not a standalone product (brief §3.7). The module's companion
 * sections serve as quizzes drawn from the approved pools, and each
 * track closes with a timed module test. Access mirrors the Exam
 * System gate on the server: without canSystem the response carries an
 * upsell and zero question data.
 */
export default function IbcModulePage(props: PageProps<"/practice/[cert]/ibc">) {
  return (
    <section>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense fallback={<p role="status" className="lede">Hold on — you are being dispatched. Checking your access; the module opens next.</p>}>
        <IbcGate params={props.params} />
      </Suspense>
    </section>
  );
}

async function IbcGate({ params }: { params: Promise<{ cert: string }> }) {
  await connection();
  const { cert } = await params;
  if (!isCertSlug(cert) || (cert !== "fi1" && cert !== "fi2")) notFound();
  const info = CERTS[cert];
  const pShort = info.productShort ?? info.short;
  const access = await getServerAccess();
  const sharePct = Math.round(IBC_SHARE[cert as IbcCert] * 100);

  if (!access.canSystem(cert)) {
    return (
      <>
        <p className="qotd-domain">{info.productName ?? info.name} · IBC Module</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>The 2021 IBC Module</h1>
        <p className="lede">
          The building code half of the {pShort} exam: occupancy classification, height and area,
          construction types, rated assemblies, and the egress design tables — eleven companion
          sections, a quiz on each, and a timed module test. On the real exam, about {sharePct}% of
          your questions come out of the IBC; this module trains exactly that slice.
        </p>
        <div className="locknote">
          🔒 The module is part of the {pShort} Exam System — it opens for owners and PLUS members,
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

  const pool = ibcPool(cert as IbcCert, access.editionYearFor(cert as IbcCert));
  const testCount = TEST_COUNT[cert as IbcCert];
  // Annex #11 (Nov 1, 2026): section availability counts the pool
  // the quiz routes actually serve — the full pool minus the
  // measurement-integrity exclusions (reserve + this member's live
  // Form B holdout) — so a section the exclusions empty reads
  // reading-first here, exactly as its quiz face serves it. The
  // flashcard deck below is a pre-generated static artifact and
  // still counts the full pool (named residual, Annex #11 record).
  const excluded = await practiceExclusions(access.user ?? null, cert);
  const quizPool = withoutExcluded(pool, excluded);

  return (
    <>
      <p className="qotd-domain">{info.productName ?? info.name} · IBC Module</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>The 2021 IBC Module</h1>
      {/* Site-Tree Migration (Oct 21, 2026): the "Read the companion
          section" links on the cards below are the composition this
          page always promised — the baked reader pages the Phase 3
          record's §8(h) assumed never existed; the reader is built in
          this route family at /ibc/read/[section]. */}
      <p className="lede">
        Eleven sections, one per stop in the front of the building code. Read the companion section,
        then run its quiz — every item is labeled 2021 IBC, and every miss points you back to the
        section that teaches it. Your exam sims draw IBC items at {sharePct}% of the run, the share
        the real exam carries.
      </p>
      <p className="cite" style={{ maxWidth: 760 }}>
        The companion text was drafted from facts verified against the 2021 IBC (ICC viewer text;
        ICC governs on any disagreement) — every pinpoint carries its citation in the text, and
        where verification was incomplete the companion makes no claim.
      </p>

      <h2 style={{ marginTop: 28 }}>Section quizzes</h2>
      {IBC_SECTIONS.map((s) => {
        const available = itemsForSection(quizPool, s.id).length;
        return (
          <div key={s.id} className="card" style={{ margin: "12px 0" }}>
            <span className="status">
              §S{s.n} · {s.chapter ? `IBC Chapter ${s.chapter}` : "Framing"}
            </span>
            <h3 style={{ margin: "8px 0 4px" }}>{s.titles[cert as IbcCert]}</h3>
            {available > 0 ? (
              <p style={{ margin: 0 }}>
                {Math.min(5, available)}-question quiz from the module pool ({available} item
                {available === 1 ? "" : "s"} in this section).{" "}
                <Link href={`/practice/${cert}/ibc/quiz/${s.id}`}>
                  <b>Run the §S{s.n} quiz →</b>
                </Link>
              </p>
            ) : (
              <p style={{ margin: 0 }}>
                Reading-first section: its ground is covered inside the sections and items around it,
                so this one carries no quiz of its own.
              </p>
            )}
            <p style={{ margin: "6px 0 0" }}>
              <Link href={`/practice/${cert}/ibc/read/${s.id}`}>
                <b>Read the companion section →</b>
              </Link>
            </p>
          </div>
        );
      })}

      <h2 style={{ marginTop: 28 }}>Module test</h2>
      <div className="card" style={{ margin: "12px 0" }}>
        <span className="status">End of module · Timed</span>
        <h3 style={{ margin: "8px 0 4px" }}>
          {pShort} IBC module test — {testCount} questions
        </h3>
        <p style={{ margin: 0 }}>
          100% IBC, weighted to the territory the exam weights — classification and egress heaviest —
          at the exam&apos;s own pace: {testCount * (SECONDS_PER_QUESTION / 60)} minutes. Scored with a
          by-chapter autopsy so you can see exactly which stop in the book needs another pass.{" "}
          <Link href={`/practice/${cert}/ibc/test`}>
            <b>Take the module test →</b>
          </Link>
        </p>
      </div>

      <h2 style={{ marginTop: 28 }}>Flashcards</h2>
      <div className="card" style={{ margin: "12px 0" }}>
        <span className="status">Full pool · Spaced reps</span>
        <h3 style={{ margin: "8px 0 4px" }}>
          {pShort} IBC flashcard deck — {pool.length} cards
        </h3>
        <p style={{ margin: 0 }}>
          Every module item as a card: flip it, sort Know it or Still learning, and the due
          schedule brings the learning pile back — the answer, the why, and the citation on every
          back.{" "}
          <Link href={`/practice/${cert}/ibc/flashcards`}>
            <b>Open the deck →</b>
          </Link>
        </p>
      </div>
    </>
  );
}
