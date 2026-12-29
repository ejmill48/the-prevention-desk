import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CERT_ORDER, CERTS } from "@/lib/certs";
import QotdSection, { QotdFallback } from "@/components/QotdSection";
import LookoutWord from "@/components/LookoutWord";

/**
 * The Daily Size-Up — the tab's real page (Doctrine Fix Pass FIX-20 /
 * NAV-10). The tab previously pointed at a homepage anchor (/#qotd);
 * anchor-tabs are banned, so the daily question gets its own route,
 * assembled from the same pieces the homepage and cert pages already
 * use: QotdSection for the question itself, the cert doors, and the
 * PLUS archive door. The LOOK-OUT door + section below landed with
 * the Three Placement Faces lane (Oct 29, 2026): the seat settled
 * the daily word's home as this surface, beside the daily question.
 */
export const metadata: Metadata = {
  title: "The Daily Size-Up — The Prevention Desk",
  alternates: { canonical: "/qotd" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/qotd",
    locale: "en_US",
    title: "The Daily Size-Up — The Prevention Desk",
    description: "One practice question a day for the whole Desk, drawn from any certification bank: Firefighter I & II, NREMT EMT, ICC Fire Inspector I & II, NFPA CFI.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Daily Size-Up — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Daily Size-Up — The Prevention Desk",
    description: "One practice question a day for the whole Desk, drawn from any certification bank: Firefighter I & II, NREMT EMT, ICC Fire Inspector I & II, NFPA CFI.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Daily Size-Up — The Prevention Desk" }],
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
        {/* THE THREE DOORS (Eric's word at his sight, Nov 8,
            2026: "Daily archive. Look out. Line up should just
            be doors or boxes under the daily size up. Line
            across the button. That they click on to go see it.
            Not so much words."): the three prose paragraphs
            that stood here -- the Archive paragraph, the
            Line-Up paragraph, the LOOK-OUT paragraph -- come
            out as prose and stand as a line across of three
            clickable boxes under the Size-Up, each a door to
            its shelf (the paragraphs' own doors of record).
            Their small facts ride as the boxes' one-line
            subtitles; the LOOK-OUT section below stands
            untouched and carries the ritual text itself. */}
        <div className="cards" style={{ marginTop: 20 }} role="group" aria-label="More of the daily Desk">
          <Link className="card linkcard" href="/qotd/archive" style={{ display: "block" }}>
            <h2 className="card-heading" style={{ marginTop: 0 }}>DAILY ARCHIVE</h2>
            <p>Every past Size-Up — answered, explained, cited. A PLUS shelf.</p>
            <p style={{ color: "var(--ember-lit)", fontWeight: 700, marginTop: 10 }}>Open →</p>
          </Link>
          <Link className="card linkcard" href="/daily-board" style={{ display: "block" }}>
            <h2 className="card-heading" style={{ marginTop: 0 }}>THE DAILY LINE-UP</h2>
            <p>The daily grouping puzzle: 16 items, four groups of four.</p>
            <p style={{ color: "var(--ember-lit)", fontWeight: 700, marginTop: 10 }}>Open →</p>
          </Link>
          <Link className="card linkcard" href="#look-out" style={{ display: "block" }}>
            <h2 className="card-heading" style={{ marginTop: 0 }}>LOOK-OUT</h2>
            <p>One word a day — the word to keep a look-out for.</p>
            <p style={{ color: "var(--ember-lit)", fontWeight: 700, marginTop: 10 }}>Open →</p>
          </Link>
        </div>
      </section>

      <section id="look-out" tabIndex={-1} style={{ paddingTop: 0 }}>
        <h2>👀 LOOK-OUT — the daily word</h2>
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          LOOK-OUT is the Desk&apos;s daily word: one word a day from the
          trade&apos;s own language, standing beside the Daily Size-Up&apos;s
          question. The question is the day&apos;s first ritual; the word is
          its second.
        </p>
        <Suspense fallback={<p role="status" className="fine">Stand by — pulling today&apos;s word…</p>}>
          <LookoutWord />
        </Suspense>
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
          {/* THE HAZMAT DESKS (Eric's screenshot finding via the
              seat, Nov 7, 2026: the grid carried the six
              CERT_ORDER desks and no HazMat desk). Awareness and
              Operations stand as cards in the grid's own form;
              their desks are the standing static routes. HazMat
              Technician's card joins on CD's form call (its desk
              stands staged at the HazMat chooser). */}
          <article className="card acc-hazaw">
            <span className="status">NFPA 470</span>
            <h3>HazMat Awareness</h3>
            <p style={{ marginTop: 10 }}>
              <Link href="/cert/hazmat-awareness">Open the HazMat Awareness desk →</Link>
            </p>
          </article>
          <article className="card acc-hazop">
            <span className="status">NFPA 470</span>
            <h3>HazMat Operations</h3>
            <p style={{ marginTop: 10 }}>
              <Link href="/cert/hazmat-operations">Open the HazMat Operations desk →</Link>
            </p>
          </article>
          <article className="card acc-haztech">
            <span className="status">NFPA 470</span>
            <h3>HazMat Technician</h3>
            <p style={{ marginTop: 10 }}>
              The third HazMat level on the NFPA 470 track — still completing; it
              lands farther along, after Awareness and Operations.
            </p>
          </article>
        </div>
      </section>
    </>
  );
}
