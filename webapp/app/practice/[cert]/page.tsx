import Link from "next/link";
import { notFound } from "next/navigation";
import { CERT_ORDER, CERTS, isCertSlug } from "@/lib/certs";
import { sampleFor } from "@/lib/questions";
import { cleanCitation, stripFlagText } from "@/lib/citation";
import { WHYROUND_DATA } from "@/lib/whyround-data";
import QuizEngine from "@/components/QuizEngine";

export function generateStaticParams() {
  return CERT_ORDER.map((cert) => ({ cert }));
}

/**
 * The free sample: 15 questions drawn proportionally from the cert's bank.
 * Free content grades client-side with immediate feedback — the answers for
 * these 15 are public by design (they're the lead magnet).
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
  // in this sample (four of the EMT fifteen in v1); every other cert's
  // payload is byte-identical to before.
  const whyData = Object.fromEntries(
    sample
      .filter((q) => WHYROUND_DATA.items[q.id])
      .map((q) => [q.id, WHYROUND_DATA.items[q.id]]),
  );

  return (
    <section>
      <p className="qotd-domain">{pName} · Free sample</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>
        {pShort} — free 15-question sample
      </h1>
      <p className="lede">
        {info.sampleNote} Answer, get the explanation and the citation on the spot, and see your
        per-domain score at the end. Want the full 50 with timed modes? That&apos;s the{" "}
        <Link href={`/practice/${cert}/system`}>Exam System</Link>.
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
              <b>Play the Why Rounds study set →</b>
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
      <p className="cite">
        Questions are original, written to the official blueprint — modeled on the exam, never
        copied from it.
      </p>
    </section>
  );
}
