import Link from "next/link";
import { notFound } from "next/navigation";
import { CERT_ORDER, CERTS, isCertSlug } from "@/lib/certs";
import { sampleFor, sampleHoldNote } from "@/lib/questions";
import { cleanCitation, stripFlagText } from "@/lib/citation";
import { APPLIED_CRITERION, isAppliedSample } from "@/lib/worked-sample";
import WorkedSample, { type WorkedItem } from "@/components/WorkedSample";

export function generateStaticParams() {
  return CERT_ORDER.map((cert) => ({ cert }));
}

export async function generateMetadata(props: PageProps<"/practice/[cert]/worked">) {
  const { cert } = await props.params;
  if (!isCertSlug(cert)) return {};
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  const servedCount = sampleFor(cert).length;
  return {
    title: `${pName} — Free Sample, Worked in Full — The Prevention Desk`,
    description: `SAMPLE: the ${info.name} free sample pack — all ${servedCount} questions on the face, and every answer, explanation, and citation opens the moment you answer its question. Read it before paying anything. No account needed.`,
    alternates: { canonical: `/practice/${cert}/worked` },
    openGraph: {
      type: "website",
      siteName: "The Prevention Desk",
      url: `/practice/${cert}/worked`,
      locale: "en_US",
      title: `${pName} — Free Sample, Worked in Full — The Prevention Desk`,
      description: `SAMPLE: all ${servedCount} ${info.name} sample questions worked in full — keyed answers, explanations, citations. Read before paying.`,
      images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: `${pName} — Free Sample, Worked in Full — The Prevention Desk` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${pName} — Free Sample, Worked in Full — The Prevention Desk`,
      description: `SAMPLE: all ${servedCount} ${info.name} sample questions worked in full. Read before paying.`,
      images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: `${pName} — Free Sample, Worked in Full — The Prevention Desk` }],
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
 *
 * ANSWER-FIRST RE-FORM (Eric's ruling, Nov 4, 2026): the pack no
 * longer prints open. Each question is answered by the reader
 * first; the tap is marked right or wrong on that question, and
 * only then do the keyed answer, the full explanation, and the
 * citation open under it (components/WorkedSample.tsx — verdict
 * words mirror the mobile Training lesson, PR #19). Every
 * question still prints on the face and every answer opens on
 * the reader's own tap — nothing sits behind an account or a
 * paywall; the marking is local, ungraded practice.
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
  // The client half renders the same cleaned pack, APPLIED
  // pre-classified here on the server; counts everywhere on this
  // face derive from pack.length (the served count), never a
  // hardcoded figure — the FF-I hold self-heals on readmission.
  const clientPack: WorkedItem[] = pack.map((q) => ({
    id: q.id,
    domain: q.domain,
    stem: q.stem,
    options: q.options,
    answerIndex: q.answerIndex,
    explanation: q.explanation,
    citation: q.citation,
    applied: isAppliedSample(cert, q.id),
  }));

  return (
    <>
      <section>
        <p className="qotd-domain">{pName} · SAMPLE — free worked sample</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>
          {pShort} — the free sample, worked in full
        </h1>
        <p className="lede">
          <strong>SAMPLE.</strong> This is the Desk&apos;s free sample pack for{" "}
          {info.name} — the same fixed {pack.length} questions every free viewer gets.
          Answer each question: you&apos;re told right or wrong on the spot, and then
          the keyed answer, the full explanation, and the citation it was written
          from open under the question. Work all of it before paying anything — no
          account needed. Want the run graded as a set instead? The{" "}
          <Link href={`/practice/${cert}`}>interactive sample</Link> serves this same
          pack self-graded.
        </p>
        {/* SS-019 steering extension (Nov 4, 2026): this face's
            disclosure conditional conforms to the same hold-truth
            source as the hub and the desks (sampleHoldNote,
            lib/questions) — FF-II's Q12 hold now prints the
            Firefighter II-form disclosure here too, and FF-I's
            rendered H04 sentence is byte-identical to before.
            The conditional is the only edit on this face. */}
        {sampleHoldNote(cert) && (
          <p style={{ marginTop: 10 }}>{sampleHoldNote(cert)}</p>
        )}
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>The advanced end of this pack</h2>
        <p style={{ maxWidth: 720 }}>
          Of these {pack.length}, <strong>{applied.length} are applied items</strong> —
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
        <h2>The {pack.length}, in pack order</h2>
        <WorkedSample pack={clientPack} />
        <p style={{ maxWidth: 720, marginTop: 16 }}>
          That is the whole sample — every question on the face, and every answer,
          explanation, and citation opens the moment you answer its question. Nothing
          here sits behind an account or a paywall. The
          full bank for {info.name} (timed modes,
          per-domain scoring) is the Exam System on{" "}
          <Link className="doorlink" href={`/cert/${cert}`}>
            the {pShort} desk →
          </Link>{" "}
          How the Desk answers for its errors:{" "}
          <Link className="doorlink" href="/corrections">
            Corrections →
          </Link>
        </p>
      </section>
    </>
  );
}
