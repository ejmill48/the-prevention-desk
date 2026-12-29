import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Corrections Policy — The Prevention Desk",
  alternates: { canonical: "/corrections-policy" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/corrections-policy",
    locale: "en_US",
    title: "Corrections Policy — The Prevention Desk",
    description:
      "If you think a question is wrong, tell us. Challenging it is free, and it always will be. The Desk's promises, in order: acknowledge in 2 business days, pull first on doubt, decide in 10, publish the fix.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Corrections Policy — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Corrections Policy — The Prevention Desk",
    description:
      "If you think a question is wrong, tell us. Challenging it is free, and it always will be.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Corrections Policy — The Prevention Desk" }],
  },
  description:
    "If you think a question is wrong, tell us. Challenging it is free, and it always will be. The Desk's promises, in order: acknowledge in 2 business days, pull first on doubt, decide in 10, publish the fix.",
};

/**
 * Proof-Artifact Wave 1, Artifact D (companion page) — the
 * CORRECTIONS POLICY page. Its copy is Annex A of files/Challenge
 * Desk and Corrections Log - Surface Spec - 2026-10-24.md, PASSED AS
 * DRAFTED by Eric (Oct 25, 2026) — the copy of record, reproduced
 * verbatim below. Per the pass's express term, the R-3 decision-
 * letter tier is NOT named on this page. GATE CLASS: staged estate
 * behind the gate with the rest of the family; publishes at
 * gate-off.
 */
export default function CorrectionsPolicyPage() {
  return (
    <>
      <section>
        <p className="qotd-domain">The policy · Corrections</p>
        <h1 style={{ fontSize: "2.4rem", margin: "8px 0 10px" }}>Corrections policy</h1>
        <p className="lede">
          If you think a question is wrong, tell us. Challenging it is free, and it
          always will be.
        </p>
        <div style={{ maxWidth: 680 }}>
          <p>
            Any buyer can challenge any question on this Desk — from inside the question
            itself, or by writing to HereToHelp@thepreventiondesk.com. There is no limit
            and no fee.
          </p>
          <p>Here is what we promise, in order:</p>
          <ul>
            <li>
              <strong>We acknowledge your challenge within 2 business days.</strong>{" "}
              (Business days are Monday–Friday, excluding US federal holidays, Pacific
              Time — the same definition behind every time promise on this page.)
            </li>
            <li>
              <strong>We pull first.</strong> If a first check shows the citation
              doesn&apos;t clearly support the answer we keyed, the question leaves
              scoring immediately, while the full review finishes. A pull is a pause,
              not a verdict — if the question is vindicated, it returns to scoring.
            </li>
            <li>
              <strong>We decide within 10 business days</strong> — and we send you the
              reasoning and the source either way. You can also check your
              challenge&apos;s status any time with the ID from your receipt.
            </li>
            <li>
              <strong>If we were wrong,</strong> the question is corrected or retired
              the same day we decide, the fix is published on our{" "}
              <Link href="/corrections">public corrections log</Link> (date, question ID,
              track, what changed — never your name), and everyone who owns that product
              is notified.
            </li>
            <li>
              <strong>If the question stands,</strong> you get the citation and the
              reasoning, and you can challenge again with new evidence whenever you have
              it.
            </li>
          </ul>
          <p>
            One thing we don&apos;t do: challenging a question doesn&apos;t change the
            price you paid or trigger a special refund. Refunds follow the same published
            formula for everyone.
          </p>
          <p>
            We can&apos;t promise no question will ever be wrong. We can promise — and be
            checked on — exactly what happens when you find one.
          </p>
        </div>
      </section>
    </>
  );
}
