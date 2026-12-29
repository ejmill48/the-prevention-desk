import type { Metadata } from "next";
import Link from "next/link";
import { claimById, type SourceClaim } from "@/lib/source-facts";

export const metadata: Metadata = {
  title: "Exam Dumps vs. the Desk — The Checkable Facts — The Prevention Desk",
  alternates: { canonical: "/dump-vs-desk" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/dump-vs-desk",
    locale: "en_US",
    title: "Exam Dumps vs. the Desk — The Checkable Facts — The Prevention Desk",
    description:
      "Three checks you can run on any study material — citation presence, code-edition currency, and a public corrections process — with the exam bodies' own rules and this Desk's answers, every fact sourced.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Exam Dumps vs. the Desk — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Exam Dumps vs. the Desk — The Checkable Facts — The Prevention Desk",
    description:
      "Three checks you can run on any study material — citation presence, code-edition currency, and a public corrections process — with the exam bodies' own rules and this Desk's answers, every fact sourced.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Exam Dumps vs. the Desk — The Prevention Desk" }],
  },
  description:
    "Three checks you can run on any study material — citation presence, code-edition currency, and a public corrections process — with the exam bodies' own rules and this Desk's answers, every fact sourced.",
};

/**
 * Run #41 — "Exam dumps vs. the Desk" (Oct 26, 2026). Its NAMED
 * HOME: beside the corrections/trust surfaces — it doors from the
 * Legal page's Corrections section and doors back to it.
 *
 * THE PAGE'S LAW (the ruling's terms, binding on every edit):
 * checkable facts only — citation presence · code-cycle currency ·
 * review process. NO disparagement: nothing here characterizes a
 * seller or a buyer, and nothing names or shames anyone for having
 * used a dump — that candidate is exactly the reader this page
 * serves. Every factual sentence is a feed claim from
 * lib/source-facts.ts and prints with its source; the rest of the
 * copy is the three checks themselves — questions the reader runs
 * on any material, this Desk's included. The Desk side carries only
 * claims the estate can evidence. No pass claims, no outcome
 * language, no superlatives. This page passes the accuracy program
 * like a bank item in its own later lane.
 */
function ClaimBlock({ claim }: { claim: SourceClaim }) {
  return (
    <div style={{ marginTop: 12 }}>
      <p style={{ maxWidth: 680, margin: 0 }}>{claim.claim}</p>
      <p className="fine" style={{ marginTop: 4 }}>
        Source:{" "}
        {claim.sourceUrl.startsWith("http") ? (
          <a href={claim.sourceUrl} target="_blank" rel="noopener noreferrer">
            {claim.sourceName}
            <span className="sr-only">(opens in new tab)</span>
          </a>
        ) : (
          <Link href={claim.sourceUrl}>{claim.sourceName}</Link>
        )}{" "}
        · source dated {claim.sourceDate} · verified {claim.verifiedDate}
      </p>
    </div>
  );
}

export default function DumpVsDeskPage() {
  return (
    <>
      <section>
        <p className="qotd-domain">Proof, not pitch · Dumps vs. the Desk</p>
        <h1 style={{ fontSize: "2.4rem", margin: "8px 0 10px" }}>
          Exam dumps vs. the Desk — the checkable facts
        </h1>
        <p className="lede">
          Two kinds of study material circulate among exam candidates: files of
          reproduced exam questions — dumps — and prep written from the code up.
          This page does not ask you to take anyone&apos;s word about either one.
          It prints the exam bodies&apos; own rules, three checks you can run on
          any material, and this Desk&apos;s answers — every fact sourced, every
          source named.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>Where a dump comes from</h2>
        <p style={{ maxWidth: 680 }}>
          A dump exists because exam content left a testing room — carried out
          from memory and written down afterward. You do not have to rely on
          anyone&apos;s description of that, because the exam bodies publish
          their own rules about their content:
        </p>
        <ClaimBlock claim={claimById("rule-nremt")} />
        <ClaimBlock claim={claimById("rule-icc")} />
        <p style={{ maxWidth: 680, marginTop: 12 }}>
          Those rules are the bodies&apos; own words, and they are the context
          for the three checks below.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>Check 1 — Can you verify the answer?</h2>
        <p style={{ maxWidth: 680 }}>
          Open any ten questions in the material you are holding. For each
          answer, is the source named — a code section, a standard, a
          guideline — so you can open it and check the answer yourself? If no
          source is named, there is nothing to check the answer against except
          the file itself.
        </p>
        <p style={{ maxWidth: 680, marginTop: 10 }}>
          <b>This Desk&apos;s answer:</b>
        </p>
        <ClaimBlock claim={claimById("desk-cited")} />
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>Check 2 — Which edition does it key to?</h2>
        <p style={{ maxWidth: 680 }}>
          Codes and standards move in editions, and exams move with them. Ask
          the material to name the edition it keys to — then ask whether that
          is the edition your exam tests on. This site&apos;s edition checker
          reads each exam&apos;s governing edition from the exam body&apos;s
          own surface, and names products whose own pages key them a cycle
          behind:{" "}
          <Link className="doorlink" href="/edition-checker">
            Is this edition current? →
          </Link>
        </p>
        <p style={{ maxWidth: 680, marginTop: 10 }}>
          <b>This Desk&apos;s keying, desk by desk:</b>
        </p>
        <ClaimBlock claim={claimById("desk-keying-icc")} />
        <ClaimBlock claim={claimById("desk-keying-cfi")} />
        <ClaimBlock claim={claimById("desk-keying-ff")} />
        <ClaimBlock claim={claimById("desk-keying-emt")} />
        <ClaimBlock claim={claimById("desk-keying-hazmat")} />
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>Check 3 — What happens when it is wrong?</h2>
        <p style={{ maxWidth: 680 }}>
          Any large bank of questions will contain an error somewhere. The
          check is what happens next: is there a named place to send the
          error, a stated time in which you get an answer, and a public record
          of what changed? Run that check on the material in front of you —
          then read this Desk&apos;s answers.
        </p>
        <ClaimBlock claim={claimById("desk-original")} />
        <ClaimBlock claim={claimById("desk-corrections")} />
        <p style={{ maxWidth: 680, marginTop: 12 }}>
          The corrections section of the Legal page is the standing door:{" "}
          <Link className="doorlink" href="/legal#corrections">
            Corrections, on the Legal page →
          </Link>
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>If a dump is how you started</h2>
        <p style={{ maxWidth: 680 }}>
          Plenty of working firefighters and inspectors first studied from
          whatever file was going around the station. This page is not about
          that, and nothing about it is held against you here. It is about the
          next exam. Before you rely on any material — this Desk&apos;s
          included — run the three checks. Material that names its sources,
          keys to your exam&apos;s edition, and answers for its errors in
          public is material you can verify. That is the whole argument.
        </p>
        <p style={{ maxWidth: 680, marginTop: 10 }}>
          <Link className="doorlink" href="/products">
            See what the Desk sells, and what it costs →
          </Link>{" "}
          ·{" "}
          <Link className="doorlink" href="/edition-checker">
            Check your exam&apos;s edition →
          </Link>
        </p>
      </section>
    </>
  );
}
