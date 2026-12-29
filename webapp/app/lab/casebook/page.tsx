import type { Metadata } from "next";
import TgCasebook from "@/components/TgCasebook";

/**
 * The Casebook (NGR-15) — a personal field guide that starts empty and
 * fills only with cases the student solved and the rule they wrote in
 * their own words, checked deterministically against the case's cited
 * governing rule before it can file as a rule. This static segment wins
 * over the lab [activity] route. V1 is self-contained by the recorded
 * scoping line: solving happens inside the Casebook against the passed
 * bank items it carries, and the book lives in local state on the
 * device (tg_casebook_v1) — no new migration.
 */
export const metadata: Metadata = {
  title: "The Casebook — The Prevention Desk",
  alternates: { canonical: "/lab/casebook" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/lab/casebook",
    locale: "en_US",
    title: "The Casebook — The Prevention Desk",
    description: "A personal field guide that fills only with cases you solved and the rule you wrote in your own words — checked against the cited governing rule before it can file as a rule.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Casebook — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Casebook — The Prevention Desk",
    description: "A personal field guide that fills only with cases you solved and the rule you wrote in your own words — checked against the cited governing rule before it can file as a rule.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Casebook — The Prevention Desk" }],
  },
  description:
    "A personal field guide that fills only with cases you solved and the rule you wrote in your own words — checked against the cited governing rule before it can file as a rule.",
};

export default function CasebookPage() {
  return (
    <section>
      <p className="eyebrow">Training Lab · The Casebook</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>📖 The Casebook</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        A personal field guide that starts empty — and fills only with cases <b>you solved</b> and
        the rule <b>you wrote in your own words</b>. Solve a case and its blank page opens.</p><p> Write
        the one rule the case turns on; at save, a deterministic checker compares your writing
        against the case&apos;s cited governing rule. Writing that carries the rule files as a{" "}
        <b>rule</b>. Writing that flips it — or that the checker cannot confirm — files as a{" "}
        <b>question</b>: your wording kept exactly as written, the governing rule printed beside
        it, and a <i>checker uncertain</i> flag whenever the checker could not decide.</p><p> It is a
        library, not a currency: pages open only by solving, and writing them changes nothing
        outside the book.
      </p>
      <TgCasebook />
    </section>
  );
}
