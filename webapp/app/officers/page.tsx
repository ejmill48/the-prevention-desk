import type { Metadata } from "next";
import Link from "next/link";

/**
 * For Officers & Departments — now a DOOR page (P5 cure for
 * L6B-F-6B-17, Oct 19, 2026). This page and /departments were
 * section-for-section duplicates printing contradictory crew-buying
 * routes. The ruled canonical surface is /departments ("For
 * Departments & Training Officers" — it carries the department terms,
 * the published progress-report field list, purchasing with the quote
 * promise, and the resources directory). Everything that lived only
 * here — the Bureau Plan block, the Officer Development library card,
 * the training-material request card, the officer career doors — was
 * carried onto /departments (#bureau-plan) before this page slimmed
 * down, so no ruled copy was deleted. The one statement that did NOT
 * carry: this page's old seat line ("seats can be re-assigned or
 * re-titled until activation, then locked") contradicted the
 * canonical department terms on /departments (an unactivated seat can
 * be reassigned; a member who leaves the roster is swapped once,
 * free) — the canonical terms win and are the ones printed there.
 */
export const metadata: Metadata = {
  title: "For Officers & Departments — The Prevention Desk",
  alternates: { canonical: "/officers" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/officers",
    locale: "en_US",
    title: "For Officers & Departments — The Prevention Desk",
    description: "The officer side of the Desk lives on the Departments page: crew readiness and cohort reports, department purchasing, the Officer Development library, and the Bureau Plan.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "For Officers & Departments — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "For Officers & Departments — The Prevention Desk",
    description: "The officer side of the Desk lives on the Departments page: crew readiness and cohort reports, department purchasing, the Officer Development library, and the Bureau Plan.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "For Officers & Departments — The Prevention Desk" }],
  },
  description:
    "The officer side of the Desk lives on the Departments page: crew readiness and cohort reports, department purchasing, the Officer Development library, and the Bureau Plan.",
};

export default function OfficersPage() {
  return (
    <>
      <section>
        <h1>
          <span aria-hidden="true">🏢</span> For Officers &amp; Departments
        </h1>
        <p className="lede" style={{ maxWidth: 680 }}>
          This room moved — the officer side of the Desk now lives on one page, so
          the crew prices, the seat terms, and the buying routes can never drift
          apart again:{" "}
          <Link href="/departments">For Departments &amp; Training Officers</Link>.
          Everything that was here is there.
        </p>
        <p style={{ marginTop: 12 }}>
          Questions before you commit a roster? <Link href="/help">Help &amp; Contact</Link>{" "}
          — or write to{" "}
          <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a>.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>The doors</h2>
        <div className="cards">
          <article className="card">
            <span className="status">The full brief</span>
            <h3>
              <span aria-hidden="true">🏢</span>{" "}
              <Link href="/departments">For Departments &amp; Training Officers</Link>
            </h3>
            <p>
              Crew Readiness seats ($345 for 5, $589 for 10), the department terms
              up front, what your progress report shows — and never shows — and
              department purchasing with the quote promise.
            </p>
          </article>
          <article className="card">
            <span className="status">Crew packs</span>
            <h3>
              <span aria-hidden="true">🎯</span>{" "}
              <Link href="/products">Crew packs &amp; checkout</Link>
            </h3>
            <p>
              Crew 5 and Crew 10 sell through checkout; larger rosters, Department
              All-Titles, Guide-only seats, and PO or tax-exempt orders go through
              a quote. After any purchase the team sets the pack up with you —
              roster in, seats bound to named people, access on cleared payment.
            </p>
          </article>
          <article className="card">
            <span className="status">Officer Development</span>
            <h3>
              <span aria-hidden="true">📚</span>{" "}
              <Link href="/departments#bureau-plan">The Bureau Plan &amp; the officer library</Link>
            </h3>
            <p>
              The Bureau Plan as it builds, the Officer Development library
              (Tailboard Talks, Company Drills, LODD Lessons, skill-sheet
              checklists), and the training-material request desk.
            </p>
          </article>
        </div>
        <p style={{ maxWidth: 680, marginTop: 20 }}>
          The Prevention Desk exists to be one honest desk for the whole ladder —
          where a first-time candidate and a training officer both find training
          that respects the code, respects the candidate&apos;s wallet, and never
          takes a shortcut.
        </p>
        <p style={{ maxWidth: 680, marginTop: 12 }}>
          <b>Built by professionals. Backed by the code.</b>
        </p>
      </section>
    </>
  );
}
