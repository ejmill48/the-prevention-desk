import type { Metadata } from "next";
import Link from "next/link";
import EditionChecker from "@/components/EditionChecker";

export const metadata: Metadata = {
  title: "Is This Edition Current? — The Prevention Desk",
  alternates: { canonical: "/edition-checker" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/edition-checker",
    locale: "en_US",
    title: "Is This Edition Current? — The Prevention Desk",
    description:
      "Pick your exam and see the edition it actually tests on — both editions, where the exam body runs two code years — verified from the exam body's own surface, and which named products are keyed a cycle behind, with the source printed for every fact.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Is This Edition Current? — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Is This Edition Current? — The Prevention Desk",
    description:
      "Pick your exam and see the edition it actually tests on — both editions, where the exam body runs two code years — verified from the exam body's own surface, and which named products are keyed a cycle behind, with the source printed for every fact.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Is This Edition Current? — The Prevention Desk" }],
  },
  description:
    "Pick your exam and see the edition it actually tests on — both editions, where the exam body runs two code years — verified from the exam body's own surface, and which named products are keyed a cycle behind, with the source printed for every fact.",
};

/**
 * Run #35 — "Is this edition current?" (Oct 26, 2026): a free tool
 * keyed to the Edition Currency Audit's data, maintained through the
 * Audit's Update Register. Its NAMED HOME: a door from every cert
 * desk and from /products. Every fact on it is a feed claim from
 * lib/source-facts.ts — primary-source verified, dated, and printed
 * with its source. It joins the staged estate behind the gate; its
 * public moment is a separate seat item, not this build.
 */
export default function EditionCheckerPage() {
  return (
    <>
      <section>
        <p className="qotd-domain">Free tool · The Edition Checker</p>
        <h1 style={{ fontSize: "2.4rem", margin: "8px 0 10px" }}>Is this edition current?</h1>
        <p className="lede">
          Exams test on a named edition of a named code or standard. Study material
          keyed to an older edition teaches you provisions the exam has already
          replaced. Pick your exam: the first block is the edition the exam body
          itself names — both code years, where the body runs two — read from the
          body&apos;s own surface. Below it, any named
          product whose own page keys it a cycle behind — the seller&apos;s words,
          dated, with the source printed. Judge for yourself.
        </p>
        <EditionChecker />
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>How this checker stays current</h2>
        <p style={{ maxWidth: 680 }}>
          Every fact here carries its source and the date it was verified against
          that source. When an exam body moves an edition, the Desk&apos;s Edition
          Currency Audit records the move in its Update Register and this checker is
          re-verified against the body&apos;s own surface before the new fact
          replaces the old one. A fact that cannot be verified from a primary
          source does not appear here.
        </p>
        <p style={{ maxWidth: 680, marginTop: 10 }}>
          Studying from a file of reproduced exam questions instead? Read{" "}
          <Link className="doorlink" href="/dump-vs-desk">
            Exam dumps vs. the Desk — the checkable facts →
          </Link>
        </p>
        {/* Published Maps door (Proof-Artifact Wave 1, Artifact B,
            Oct 26, 2026): the maps' NAMED HOME is this sourced-facts
            family — the per-bank edition list and the banks in print
            sit one hop from every cert desk through this page. */}
        <p style={{ maxWidth: 680, marginTop: 10 }}>
          The same facts as a map — every bank&apos;s editions and size in print:{" "}
          <Link className="doorlink" href="/maps">
            The published maps →
          </Link>
        </p>
        {/* Code Watch door (QA-06, Oct 26, 2026): this checker states
            the current edition; the Watch is the dated log those
            checks produce — the sourced-facts family's record
            surface, cross-doored in the same idiom as /maps and
            /dump-vs-desk above. */}
        <p style={{ maxWidth: 680, marginTop: 10 }}>
          The dated record those checks produce — every exam and code change,
          logged as it lands:{" "}
          <Link className="doorlink" href="/code-watch">
            The Code Watch — prevention updates →
          </Link>
        </p>
      </section>
    </>
  );
}
