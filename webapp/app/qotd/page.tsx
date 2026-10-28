import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CERT_ORDER, CERTS } from "@/lib/certs";
import QotdSection, { QotdFallback } from "@/components/QotdSection";

/**
 * The Daily Size-Up — the tab's real page (Doctrine Fix Pass FIX-20 /
 * NAV-10). The tab previously pointed at a homepage anchor (/#qotd);
 * anchor-tabs are banned, so the daily question gets its own route,
 * assembled from the same pieces the homepage and cert pages already
 * use: QotdSection for the question itself, the cert doors, and the
 * PLUS archive door.
 */
export const metadata: Metadata = {
  title: "The Daily Size-Up — The Prevention Desk",
  alternates: { canonical: "/qotd" },
  openGraph: {
    title: "The Daily Size-Up — The Prevention Desk",
    description: "One practice question a day for the whole Desk, drawn from any certification bank: Firefighter I & II, NREMT EMT, ICC Fire Inspector I & II, NFPA CFI.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "The Daily Size-Up — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Daily Size-Up — The Prevention Desk",
    description: "One practice question a day for the whole Desk, drawn from any certification bank: Firefighter I & II, NREMT EMT, ICC Fire Inspector I & II, NFPA CFI.",
    images: ["/og-image.png"],
  },
  description:
    "One practice question a day for the whole Desk, drawn from any certification bank: Firefighter I & II, NREMT EMT, ICC Fire Inspector I & II, NFPA CFI.",
};

export default function QotdPage() {
  return (
    <>
      <section>
        <h1>❓ The Daily Size-Up</h1>
        <p className="lede" style={{ maxWidth: 680 }}>
          One question a day for the whole Desk — drawn from any certification&apos;s bank,
          and the same question everywhere you open the Desk today. Inspectors get
          firefighter days, firefighters get inspector days: that mix is the job. Every
          question is an original from the Desk&apos;s banks, with the why and the citation
          when you answer.
        </p>
        <div style={{ marginTop: 20 }}>
          <Suspense fallback={<QotdFallback />}>
            <QotdSection />
          </Suspense>
        </div>
        <p className="lede" style={{ maxWidth: 680, marginTop: 20 }}>
          Missed a day? Every past Daily Size-Up — question, answer, explanation,
          and citation — is filed in the{" "}
          <Link href="/qotd/archive">The Daily Size-Up Archive</Link>, a PLUS member shelf.
        </p>
        <p className="lede" style={{ maxWidth: 680, marginTop: 20 }}>
          Prefer sorting to answering?{" "}
          <Link href="/daily-board">The Daily Line-Up</Link> is the Desk&apos;s daily
          grouping puzzle — one board per certification per day: 16 confusable
          items, four groups of four, one right partition. No timer, no streak.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>Pick your desk</h2>
        <div className="cards" style={{ marginTop: 20 }}>
          {CERT_ORDER.map((slug) => (
            <article key={slug} className={`card acc-${slug}`}>
              <span className="status">{CERTS[slug].qotdLabel ?? CERTS[slug].org}</span>
              <h3>{CERTS[slug].name}</h3>
              <p style={{ marginTop: 10 }}>
                <Link href={`/cert/${slug}`}>Open the {CERTS[slug].name} desk →</Link>
              </p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
