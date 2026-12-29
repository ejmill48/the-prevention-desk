import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { qotdArchive, QOTD_EPOCH } from "@/lib/questions";
import { displayPermutation, remapOptionLetters } from "@/lib/option-permutation";
import { cleanCitation, stripFlagText } from "@/lib/citation";
import { CERTS, CERT_ORDER, bankLabel, isCertSlug } from "@/lib/certs";
import type { CertSlug } from "@/lib/types";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class (SEO census, Oct 23, 2026;
   the estate standard the /source/[questionId] page already sets). */
export const metadata: Metadata = {
  title: "The Daily Size-Up Archive — The Prevention Desk",
  robots: { index: false, follow: false },
};


/**
 * The QOTD archive — a PLUS perk. Past daily questions from the system's
 * first day (EPOCH, 2026-10-16 UTC) through yesterday, newest first, each
 * with its answer, explanation, and cleaned citation. The list is computed
 * from the same deterministic algorithm as the daily pick (no storage), and
 * the gate runs on the SERVER: without PLUS the response carries the
 * locknote and ZERO question data.
 */
export default function QotdArchivePage({
  searchParams,
}: {
  searchParams: Promise<{ cert?: string }>;
}) {
  return (
    <section>
      <p className="eyebrow">PLUS archive</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>The Daily Size-Up Archive</h1>
      <p className="lede" style={{ marginBottom: 20 }}>
        Every daily question since the Desk opened its Daily Size-Up on October 16, 2026 — one question a
        day for the whole Desk, drawn from any of the six certification banks.
      </p>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense fallback={<p role="status" className="lede">Hold on — checking your access…</p>}>
        <ArchiveGate searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

function dateLabel(day: number): string {
  return new Date(day * 86_400_000).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

async function ArchiveGate({
  searchParams,
}: {
  searchParams: Promise<{ cert?: string }>;
}) {
  await connection();
  const { cert } = await searchParams;
  const filter: CertSlug | null = cert && isCertSlug(cert) ? cert : null;
  const access = await getServerAccess();

  // Archive gate: PLUS or All-Access (U-2 ruling, Oct 21, 2026 —
  // canAccessArchives is the predicate of record). Copy untouched.
  if (!access.canArchives()) {
    return (
      <div className="locknote">
        🔒 The QOTD archive is PLUS content — every daily question since the archive opened
        on October 16, 2026, with its answer, explanation, and its source citation. PLUS is the paid practice membership, on top of a free
        member account, on locked terms — the rate is locked for the whole term.
        <br />
        <Link className="btn" href="/products" style={{ marginTop: 12 }}>
          See PLUS + products
        </Link>{" "}
        {!access.user && (
          <Link className="btn alt" href="/login" style={{ marginTop: 12 }}>
            Log in
          </Link>
        )}
      </div>
    );
  }

  const all = qotdArchive();
  const entries = filter ? all.filter((e) => e.question.cert === filter) : all;

  const chips = (
    <nav className="pickrow" style={{ marginBottom: 18 }} aria-label="Filter archive by certification">
      <Link className="chip" href="/qotd/archive" aria-current={!filter ? "page" : undefined}>
        All desks
      </Link>
      {CERT_ORDER.map((slug) => (
        <Link
          key={slug}
          className="chip"
          href={`/qotd/archive?cert=${slug}`}
          aria-current={filter === slug ? "page" : undefined}
        >
          {CERTS[slug].short}
        </Link>
      ))}
    </nav>
  );

  if (all.length === 0) {
    return (
      <p className="lede">
        Nothing to archive yet — the first question is today&apos;s. Past questions file
        themselves here automatically, one a day, starting tomorrow.
      </p>
    );
  }

  return (
    <>
      {chips}
      {entries.length === 0 && filter && (
        <p className="lede" style={{ marginBottom: 18 }}>
          No questions from the {bankLabel(filter)} bank have come up yet — the daily draw
          cycles the whole pool, so every desk takes its turn.
        </p>
      )}
      <div className="cards" style={{ gridTemplateColumns: "1fr" }}>
      {entries.map(({ day, question }) => {
        const citation = cleanCitation(question.citation);
        return (
          <article key={day} className={`card acc-${question.cert}`}>
            <span className="status">
              {dateLabel(day)} · From the {bankLabel(question.cert)} bank
            </span>
            <p className="qotd-domain" style={{ marginTop: 8 }}>
              {question.domain}
            </p>
            <p className="qotd-stem">{stripFlagText(question.stem)}</p>
            <div className="opts" style={{ marginTop: 10 }}>
              {displayPermutation(`qotd:${question.id}`, question.options.length).map((i, di) => (
                <p key={di} className={i === question.answerIndex ? "optbtn right" : "optbtn"}>
                  <b>{String.fromCharCode(65 + di)}.</b> {question.options[i]}
                  {i === question.answerIndex ? " ✓" : ""}
                </p>
              ))}
            </div>
            <p style={{ marginTop: 8 }}>{remapOptionLetters(question.explanation, displayPermutation(`qotd:${question.id}`, question.options.length))}</p>
            {citation && <p className="cite">Reference: {citation}</p>}
          </article>
        );
      })}
      <p className="cite">
        Archive begins October 16, 2026 (day {QOTD_EPOCH}) — the first day of the one-question
        system. There are no earlier entries; the Desk does not backdate.
      </p>
      </div>
    </>
  );
}
