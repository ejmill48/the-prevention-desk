import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CERT_ORDER, CERTS, isCertSlug } from "@/lib/certs";
import { sampleFor } from "@/lib/questions";
import { cleanCitation, stripFlagText } from "@/lib/citation";
import { APPLIED_CRITERION, APPLIED_SAMPLE_IDS, isAppliedSample } from "@/lib/worked-sample";

export function generateStaticParams() {
  return CERT_ORDER.map((cert) => ({ cert }));
}

export async function generateMetadata(props: PageProps<"/practice/[cert]/worked">) {
  const { cert } = await props.params;
  if (!isCertSlug(cert)) return {};
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  return {
    title: `${pName} — Free Sample, Worked in Full — The Prevention Desk`,
    description: `SAMPLE: the ${info.name} free sample pack printed whole — all 15 questions with the keyed answer, the full explanation, and the live citation for each. Read it before paying anything. No account needed.`,
    alternates: { canonical: `/practice/${cert}/worked` },
    openGraph: {
      title: `${pName} — Free Sample, Worked in Full — The Prevention Desk`,
      description: `SAMPLE: all 15 ${info.name} sample questions worked in full — keyed answers, explanations, citations. Read before paying.`,
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: `${pName} — Free Sample, Worked in Full — The Prevention Desk` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${pName} — Free Sample, Worked in Full — The Prevention Desk`,
      description: `SAMPLE: all 15 ${info.name} sample questions worked in full. Read before paying.`,
      images: ["/og-image.png"],
    },
  };
}

/**
 * Proof-Artifact Wave 1, Artifact C — THE FREE WORKED SAMPLE
 * (Oct 26, 2026). The Free Sample Pack of record (SAMPLE_PACK_IDS —
 * the SAME fixed 15 per track the interactive sample serves, never
 * rotated, never cut) printed whole: complete questions, keyed
 * answers, full explanations, live citations — readable BEFORE
 * paying, labeled SAMPLE on its face. Closes buyer-panel Q7; its
 * advanced end carries Q12 via the APPLIED classification in
 * lib/worked-sample.ts (form, not a difficulty claim — the
 * criterion prints on the page and every stem prints beside its
 * tag for the reader to check).
 *
 * NAMED HOME: the practice family — the child of the cert's free
 * sample door (/practice/[cert]), which doors here; the cert desk
 * and /products reach it through that door.
 *
 * GATE CLASS: the free sample door's own class — PUBLIC, the
 * proof-first door (email-wall doctrine: proof first, then
 * capture; the pack's answers are public by design, as the
 * interactive door's own header records). It inherits the sample
 * family's posture; publication rides gate-off like the estate.
 */
export default async function WorkedSamplePage(props: PageProps<"/practice/[cert]/worked">) {
  const { cert } = await props.params;
  if (!isCertSlug(cert)) notFound();
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  const pShort = info.productShort ?? info.short;
  const pack = sampleFor(cert).map((q) => ({
    ...q,
    stem: stripFlagText(q.stem),
    citation: cleanCitation(q.citation),
  }));
  const applied = pack.filter((q) => isAppliedSample(cert, q.id));
  const appliedPositions = applied.map((q) => pack.indexOf(q) + 1);

  return (
    <>
      <section>
        <p className="qotd-domain">{pName} · SAMPLE — free worked sample</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>
          {pShort} — the free sample, worked in full
        </h1>
        <p className="lede">
          <strong>SAMPLE.</strong> This is the Desk&apos;s free sample pack for{" "}
          {info.name} — the same fixed fifteen questions every free viewer gets,
          printed whole: each question, the keyed answer, the full explanation, and
          the citation it was written from. Read all of it before paying anything;
          no account, no answering first. Prefer to answer before you peek? The{" "}
          <Link href={`/practice/${cert}`}>interactive sample</Link> serves this same
          pack self-graded.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>The advanced end of this pack</h2>
        <p style={{ maxWidth: 720 }}>
          Of these fifteen, <strong>{applied.length} are applied items</strong> —
          questions {appliedPositions.join(", ")} in the order below, each tagged{" "}
          <strong>APPLIED</strong> on its face. {APPLIED_CRITERION} The rest are the
          floor every candidate has to stand on: the numbers and definitions the
          applied questions spend. We tag form, not difficulty — no item here is
          called hard to impress you, and the stems print beside the tags so you can
          check the call yourself.
        </p>
        {cert === "ff1" && (
          <p style={{ maxWidth: 720 }}>
            Read this pack&apos;s split honestly: Firefighter I is the entry
            credential, and its sample is fundamentals-weighted by design. Its two
            applied items are the experienced hand&apos;s tells — reading backdraft
            signs off a closed-up room, and the friction-loss rule that governs every
            hose lay. The Firefighter II pack above carries the heavier applied end.
          </p>
        )}
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>The fifteen, in pack order</h2>
        {pack.map((q, i) => (
          <article key={q.id} style={{ borderTop: "1px solid var(--line, #ddd)", padding: "16px 0" }}>
            <p className="qotd-domain" style={{ margin: 0 }}>
              SAMPLE · Question {i + 1} of 15 · {q.domain}
              {isAppliedSample(cert, q.id) ? " · APPLIED" : ""}
            </p>
            <p style={{ maxWidth: 760, margin: "8px 0", fontWeight: 600 }}>{q.stem}</p>
            <ol style={{ maxWidth: 760, margin: "0 0 8px", paddingLeft: 22 }}>
              {q.options.map((opt, oi) => (
                <li key={oi} style={{ margin: "3px 0" }}>
                  {opt}
                  {oi === q.answerIndex ? (
                    <strong> — the keyed answer</strong>
                  ) : null}
                </li>
              ))}
            </ol>
            <p style={{ maxWidth: 760, margin: "0 0 6px" }}>
              <strong>Why:</strong> {q.explanation}
            </p>
            {q.citation ? (
              <p className="fine" style={{ margin: 0 }}>
                Source: {q.citation}
              </p>
            ) : null}
          </article>
        ))}
        <p style={{ maxWidth: 720, marginTop: 16 }}>
          That is the whole sample — nothing held back behind the answer button. The
          full bank for {info.name} ({info.bankSize} questions, timed modes,
          per-domain scoring) is the Exam System on{" "}
          <Link className="doorlink" href={`/cert/${cert}`}>
            the {pShort} desk →
          </Link>{" "}
          How the Desk answers for its errors:{" "}
          <Link className="doorlink" href="/corrections">
            Corrections log →
          </Link>
        </p>
      </section>
    </>
  );
}
