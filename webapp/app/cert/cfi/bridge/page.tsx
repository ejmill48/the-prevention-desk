import type { Metadata } from "next";
import Link from "next/link";


export const metadata: Metadata = {
  title: "From CFI-I to the CFI (NFPA 1030) — The Bridge — The Prevention Desk",
  description:
    "NFPA closed CFI-I to new applications on June 30, 2026. What The Prevention Desk sells for the NFPA Certified Fire Inspector (CFI) — the prep re-based to NFPA 1030 (2024), what it covers, and what pipeline candidates finishing CFI-I need to know.",
  alternates: { canonical: "/cert/cfi/bridge" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/cert/cfi/bridge",
    locale: "en_US",
    title: "From CFI-I to the CFI (NFPA 1030) — The Bridge — The Prevention Desk",
    description:
      "NFPA closed CFI-I to new applications on June 30, 2026. What The Prevention Desk sells for the NFPA Certified Fire Inspector (CFI) — the prep re-based to NFPA 1030 (2024), what it covers, and what pipeline candidates finishing CFI-I need to know.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "From CFI-I to the CFI (NFPA 1030) — The Bridge — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "From CFI-I to the CFI (NFPA 1030) — The Bridge — The Prevention Desk",
    description:
      "NFPA closed CFI-I to new applications on June 30, 2026. What The Prevention Desk sells for the NFPA Certified Fire Inspector (CFI) — the prep re-based to NFPA 1030 (2024), what it covers, and what pipeline candidates finishing CFI-I need to know.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "From CFI-I to the CFI (NFPA 1030) — The Bridge — The Prevention Desk" }],
  },
};

/**
 * GF-5 — the CFI (1030) Bridge page (SME-06; Growth Map §4 item 4):
 * the trust artifact between the closed CFI-I program and the
 * current CFI (NFPA 1030) credential. It began (Nov 3, 2026) as
 * the interim page between the legacy CFI-I bank and the
 * re-base; the flip landed Nov 9, 2026 — the bank is re-based
 * to NFPA 1030 (2024) and the CFI pair sells on the desk — so
 * the page now states what the re-based prep covers, and carries
 * the closed program's finish-line facts for the pipeline
 * candidates still completing it. Every fact on this page is
 * already printed on a live Desk surface (the CFI desk's
 * program-update note, verified Oct 17, 2026 against NFPA's
 * program pages) or in the sweep's SME record — this page
 * assembles them in one place. It sells nothing.
 */
export default function CfiBridgePage() {
  return (
    <section>
      <p className="qotd-domain">NFPA Certified Fire Inspector · The bridge</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>
        From CFI-I to the CFI (NFPA 1030) — the bridge, honestly
      </h1>
      <p className="lede">
        NFPA closed CFI-I to new applications on June 30, 2026. The current credential is the
        NFPA Certified Fire Inspector (CFI) under NFPA 1030, and the Desk&apos;s CFI prep is
        now keyed to it — the re-base landed Nov 9, 2026. This page says plainly what the
        Desk sells, what the re-based bank covers, and what pipeline candidates finishing
        the closed CFI-I program still need to know.
      </p>

      <div className="card" style={{ marginTop: 16 }}>
        <span className="status">WHAT THE DESK SELLS</span>
        <h2 className="card-heading" style={{ marginTop: 8 }}>CFI prep keyed to NFPA 1030 (2024) — the current credential</h2>
        <p>
          The CFI desk&apos;s prep is a 50-item bank re-based to the NFPA 1030 (2024) blueprint
          for the current NFPA Certified Fire Inspector (CFI) credential — Legal and Plans
          Review included. It also serves candidates already accepted into the CFI-I program
          (inside their 12-month completion window) and retesters finishing the closed
          program; the desk&apos;s program-update note says exactly who it serves, before any
          price.
        </p>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <span className="status">WHAT CHANGED IN THE RE-BASE</span>
        <h2 className="card-heading" style={{ marginTop: 8 }}>Legal and Plans Review are in the bank now</h2>
        <p>
          The 1030 blueprint weights Legal and Plans Review at 21% of the exam between them.
          The legacy CFI-I bank carried no items in either domain — it was built for the
          credential it named. The re-based bank (Nov 9, 2026) carries items across all four
          1030 domains, weighted to the blueprint — so the prep a new CFI candidate buys is
          built for the exam they will actually sit.
        </p>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <span className="status">THE RE-BASE LANDED</span>
        <h2 className="card-heading" style={{ marginTop: 8 }}>The CFI (1030) prep is open on the desk</h2>
        <p>
          The re-base this page used to count down to has landed: the CFI pair — Study Guide
          + Flashcards and the Exam System — sells on the CFI desk, and the pair is inside
          All-Access and the Training Division membership like every other track. Pipeline
          candidates finishing CFI-I keep their finish-line facts on the card below.
        </p>
        <p style={{ marginTop: 12 }}>
          <Link className="btn" href="/cert/cfi">
            The CFI desk — the re-based prep
          </Link>{" "}
          <Link className="btn alt" href="/pricing">
            See the pair on the pricing restatement
          </Link>
        </p>
      </div>


      <div className="card" style={{ marginTop: 16 }}>
        <span className="status">FOR PIPELINE CANDIDATES — THE FINISH LINE</span>
        <h2 className="card-heading" style={{ marginTop: 8 }}>Finish-line math</h2>
        <p>
          NFPA closed CFI-I to new applications on <b>June 30, 2026</b>. Candidates already
          accepted finish inside their <b>12-month completion window</b> — so the program&apos;s
          tail runs to about <b>June 30, 2027</b>, and your own finish line is your window&apos;s
          end, not a day later. The legacy exam you are finishing: <b>100 questions · 4 hours ·
          open book</b>, plus the <b>17-activity practicum</b>. A retest is <b>$249</b>;
          recertification is <b>$225</b> at 60 points every 3 years. Every figure on this card
          was verified <b>Oct 17, 2026</b> against NFPA&apos;s program pages.
        </p>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <span className="status">FOR NEW CANDIDATES — THE CURRENT CREDENTIAL</span>
        <h2 className="card-heading" style={{ marginTop: 8 }}>The CFI under NFPA 1030 (2024), in facts</h2>
        <p>
          <b>72 questions · 3 hours · open book</b>, proctored at <b>Prometric</b>. Blueprint:
          Administration 24% · Legal 5% · Field Inspection 55% · Plans Review 16%. A{" "}
          <b>17-activity practicum</b> (4 administration · 2 legal · 8 field inspection · 3
          plans review). The program fee is <b>$499, paid to NFPA</b> — the Desk charges
          nothing for this page or the list. Recertification: 60 points every 3 years.
          References: NFPA 1 (2024) · 13 (2022) · 25 (2023) · 72 (2022) · 101 (2024) + IFSTA
          Fire Inspection and Code Enforcement, 9th ed. — the printed codes and the printed
          FICE manual are the allowed exam-room references under the governing Overview; FICE
          is a preparation source and an allowed in-room reference; items key to the five
          codes. Every fact on this card was
          verified{" "}
          <b>Oct 17, 2026</b> against NFPA&apos;s program pages, and each rides the Desk&apos;s
          NFPA source watch.
        </p>
      </div>

      <p className="cite" style={{ marginTop: 16 }}>
        Program facts verified Oct 17, 2026 against NFPA&apos;s program pages, as printed on the
        CFI desk. The 21% figure is the 1030 blueprint weight for the Legal and Plans Review
        domains in the Estate Sweep&apos;s SME record (Oct 20, 2026).
      </p>
    </section>
  );
}
