import Link from "next/link";
import { notFound } from "next/navigation";
import { CERT_ORDER, CERTS, isCertSlug } from "@/lib/certs";
import { sampleFor, sampleHoldNote } from "@/lib/questions";
import { cleanCitation, stripFlagText } from "@/lib/citation";
import { WHYROUND_DATA } from "@/lib/whyround-data";
import QuizEngine from "@/components/QuizEngine";
import TrackBand from "@/components/TrackBand";

export function generateStaticParams() {
  return CERT_ORDER.map((cert) => ({ cert }));
}

/* The free sample door is a public, sitemap-listed surface — it carries
   its own title/description/canonical per cert (SEO census, Oct 23,
   2026); the member system behind it (sim, ibc, system…) noindexes
   itself page by page. */
export async function generateMetadata(props: PageProps<"/practice/[cert]">) {
  const { cert } = await props.params;
  if (!isCertSlug(cert)) return {};
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  // Row 9 count-copy cure (Dec 28, 2026): the stated count is the
  // SERVED count derived once from sampleFor — the same derivation
  // the H1, the hold disclosure, and the cert door read — so the
  // metadata can never assert the nominal pack size as current
  // while a hold shortens the pack (FF-I serves 14 under ff1-143).
  const servedCount = sampleFor(cert).length;
  return {
    title: `${pName} — Free Sample Practice — The Prevention Desk`,
    description: `The free sample for ${info.name}: ${servedCount} original practice questions drawn from the Desk's bank, graded on the spot with the source citation and why each wrong answer is wrong. No account needed.`,
    alternates: { canonical: `/practice/${cert}` },
    openGraph: {
      type: "website",
      siteName: "The Prevention Desk",
      url: `/practice/${cert}`,
      locale: "en_US",
      title: `${pName} — Free Sample Practice — The Prevention Desk`,
      description: `The free sample for ${info.name}: ${servedCount} original practice questions drawn from the Desk's bank, graded on the spot with the source citation and why each wrong answer is wrong. No account needed.`,
      images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: `${pName} — Free Sample Practice — The Prevention Desk` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${pName} — Free Sample Practice — The Prevention Desk`,
      description: `The free sample for ${info.name}: ${servedCount} original practice questions drawn from the Desk's bank, graded on the spot with the source citation and why each wrong answer is wrong. No account needed.`,
      images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: `${pName} — Free Sample Practice — The Prevention Desk` }],
    },
  };
}

/**
 * The free sample: the cert's pinned 15-question pack (SAMPLE_PACK_IDS
 * in lib/questions.ts — the delivered set of record, identical on every
 * surface; Eric's fixed-pack ruling, Oct 23, 2026). Free content grades
 * client-side with immediate feedback — the answers for these 15 are
 * public by design (they're the lead magnet).
 */
export default async function SamplePracticePage(props: PageProps<"/practice/[cert]">) {
  const { cert } = await props.params;
  if (!isCertSlug(cert)) notFound();
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  const pShort = info.productShort ?? info.short;
  // Citations cross to the client cleaned — review annotations (⚠️ VERIFY)
  // live in the masters only, never in a public payload.
  const sample = sampleFor(cert).map((q) => ({
    ...q,
    stem: stripFlagText(q.stem),
    citation: cleanCitation(q.citation),
  }));
  // The Why Round (NGR-04): why-data rides along ONLY for covered items
  // in this sample (two of the pinned EMT fifteen — emt-002, emt-003);
  // every other cert's payload is byte-identical to before.
  const whyData = Object.fromEntries(
    sample
      .filter((q) => WHYROUND_DATA.items[q.id])
      .map((q) => [q.id, WHYROUND_DATA.items[q.id]]),
  );

  return (
    <section>
      <p className="qotd-domain">{pName} · Free sample</p>
      {/* Picture Plan Item 5 (Oct 31, 2026): the track's header
          band at set-list level — CD Treatment Supply Pack #1 §5:
          the same band as the desk landing (§2, Item 2), one per
          track's set list, the face's own H1 carried as its title.
          The band is this face's header only — the sample run
          below it and every stem stay image-free. */}
      <TrackBand desk={cert} variant="setlist">
        <h1>{pShort} — free {sample.length}-question sample</h1>
      </TrackBand>
      <p className="lede">
        {info.sampleNote} Answer, get the explanation and the citation on the spot, and see your
        per-domain score at the end. Want the full bank with timed modes? That&apos;s the{" "}
        <Link href={`/practice/${cert}/system`}>Exam System</Link>.
      </p>
      {/* Worked-sample door (Proof-Artifact Wave 1, Artifact C,
          Oct 26, 2026): this door is the worked surface's NAMED
          HOME — the same fixed pack, printed whole with keyed
          answers, explanations, and citations, for the reader who
          wants to read the proof before answering anything. */}
      {/* SS-018 (Nov 4, 2026): the hold disclosure reads the one
          hold-truth source (sampleHoldNote, lib/questions) instead
          of a cert literal — it prints exactly where a hold stands
          (FF-I under ff1-143 · FF-II under the SS-019 Q12 hold),
          nowhere else, and self-heals when a hold lifts. FF-I's
          rendered sentence is byte-identical to the H04 form it
          replaces. */}
      {sampleHoldNote(cert) && (
        <p style={{ marginTop: 10 }}>{sampleHoldNote(cert)}</p>
      )}
      <p style={{ marginTop: 10 }}>
        Rather read the whole pack first — every question worked, answers and
        citations shown?{" "}
        <Link className="doorlink" href={`/practice/${cert}/worked`}>
          The free sample, worked in full →
        </Link>
      </p>
      <QuizEngine
        cert={cert}
        mode="sample"
        title={`${pShort} Sample`}
        grading="client"
        questions={sample}
        whyData={Object.keys(whyData).length ? whyData : undefined}
      />
      {cert === "emt" && (
        <div className="card" style={{ marginTop: 20 }}>
          <span className="status">EMT · Play &amp; Practice</span>
          <h3 style={{ marginTop: 8 }}>🧩 The Why Round — build the why, not just the answer</h3>
          <p>
            Twelve EMT questions carry a second step: after you commit an answer and call your shot, you build the
            causal chain from tiles and name why the runner-up answer fails — before the reveal. Solo study, built
            from each question&apos;s own rationale.{" "}
            <Link href="/why-rounds">
              <b>Play the Why Round study set →</b>
            </Link>
          </p>
        </div>
      )}
      {cert === "emt" && (
        <div className="card" style={{ marginTop: 20 }}>
          <span className="status">EMT · Watch Me First</span>
          <h3 style={{ marginTop: 8 }}>👀 Oxygen, Start to Finish — watch it worked first</h3>
          <p>
            Before the Oxygen Path circuit, watch an expert work an inadequate-breathing call thinking out loud —
            with one wrong-device reach caught on the face of the script. Then the help fades until the run is
            yours.{" "}
            <Link href="/watch-me-first">
              <b>Watch it first →</b>
            </Link>
          </p>
        </div>
      )}
      {cert === "ff1" && (
        <div className="card" style={{ marginTop: 20 }}>
          <span className="status">Firefighter I · Watch Me First</span>
          <h3 style={{ marginTop: 8 }}>👀 The Ranch House, Watched First — watch it built first</h3>
          <p>
            Before Radio Reports, watch an expert build the ranch-house size-up transmission thinking out loud,
            element by element — with one early transmit caught on the face of the script. Then the help fades
            until the run is yours.{" "}
            <Link href="/watch-me-first">
              <b>Watch it first →</b>
            </Link>
          </p>
        </div>
      )}
      {(cert === "fi1" || cert === "fi2") && (
        <div className="card" style={{ marginTop: 20 }}>
          <span className="status">{pShort} · Inside the Exam System</span>
          <h3 style={{ marginTop: 8 }}>🏛️ The 2021 IBC Module — the building-code half of your exam</h3>
          <p>
            Eleven companion sections — classification, height and area, construction types, rated assemblies,
            egress design — each with its own quiz drawn from the module pool, plus a timed end-of-module test
            weighted the way the real exam weights the territory.{" "}
            <Link href={`/practice/${cert}/ibc`}>
              <b>Open the IBC module →</b>
            </Link>
          </p>
        </div>
      )}
      {cert === "fi2" && (
        <div className="card" style={{ marginTop: 20 }}>
          <span className="status">{pShort} · Timed Run (PLUS)</span>
          <h3 style={{ marginTop: 8 }}>⏱️ The Timed Run — fifty questions at Exam 67 pace</h3>
          <p>
            The PLUS Timed Run: a 50-question draw from the timed bank at the real
            exam&apos;s pace — two hours on the clock, graded on the server to a scaled
            score with 75 as the pass line. A free 10-of-50 taste waits on the same
            face for members.{" "}
            <Link href="/practice/fi2/sim">
              <b>Open the Timed Run →</b>
            </Link>
          </p>
        </div>
      )}
      {cert === "fi2" && (
        <div className="card" style={{ marginTop: 20 }}>
          <span className="status">{pShort} · Study plan</span>
          <h3 style={{ marginTop: 8 }}>🗓️ The 8-Week Tour — the FI-II study plan</h3>
          <p>
            Exam 67 in the order that passes: eight weeks of chapters, drills, flashcards, and timed
            exams, checked off as you finish — progress saves on this device, where anyone who uses
            this browser can see and change it; signing out clears it. Week 1 is open to
            everyone; the full plan is member content.{" "}
            <Link href={`/practice/${cert}/study-plan`}>
              <b>Open the study plan →</b>
            </Link>
          </p>
        </div>
      )}
      <p className="cite">
        Questions are original, written to ICC&apos;s published exam blueprints — modeled on the exam, never
        copied from it.
      </p>
    </section>
  );
}
