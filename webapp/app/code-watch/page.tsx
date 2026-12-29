import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "The Code Watch — Prevention Updates — The Prevention Desk",
  alternates: { canonical: "/code-watch" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/code-watch",
    locale: "en_US",
    title: "The Code Watch — Prevention Updates — The Prevention Desk",
    description: "Dated fire prevention exam and code updates, verified against ICC and NFPA sources.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Code Watch — Prevention Updates — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Code Watch — Prevention Updates — The Prevention Desk",
    description: "Dated fire prevention exam and code updates, verified against ICC and NFPA sources.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Code Watch — Prevention Updates — The Prevention Desk" }],
  },
  description: "Dated fire prevention exam and code updates, verified against ICC and NFPA sources.",
};

/**
 * The Code Watch — folded from the baked site page files/site/updates.html
 * (Site-Tree Migration build pass, Oct 21, 2026; inventory §4, the
 * updates MIGRATE item; route choice named in the migration build
 * record: a single leaf under the surface's own long-standing title).
 *
 * DATED-COPY RE-VERIFICATION (the inventory's H-6 hazard rule — nothing
 * dated crosses unexamined): every entry below was re-verified at fold
 * time against the estate's records of record —
 *   · The NFPA 1030 entry: Currency Register EX-NFPA-01 (CFI-I/CFI-II
 *     closed to new applications June 30, 2026; 12-month pipeline
 *     windows), EX-NFPA-04 (successor CFI on NFPA 1030 (2024)),
 *     EX-NFPA-06 (CFRI, the entry-level sibling, NFPA 1030 Ch. 6) —
 *     all VERIFIED Oct 17, 2026, quarterly re-check due Jan 18, 2027;
 *     the Code Editions Grounding Audit (Oct 21, 2026) re-read the
 *     NFPA CFI Program Overview 2025 the same day.
 *   · The edition entry: the Grounding Audit's source pull (Oct 21,
 *     2026) read ICC's 2021 AND 2024 Exam 66 study-guide pages and the
 *     2021 Exam 67 page directly.
 *   · The CFPS entry: Currency Register EX-NFPA-08 (FPH 21st ed.;
 *     100 Q · 3 hrs) + EX-NFPA-09 (tiered eligibility; 3-year 50-point
 *     recertification with annual renewal) — VERIFIED; the register
 *     names this page as those facts' surface of record.
 * On that basis the page's "Last verified" line is cured from
 * October 19, 2026 to October 21, 2026. Entry copy is otherwise the
 * composed page's own, verbatim.
 */
export default function CodeWatchPage() {
  return (
    <section>
      <h1 style={{ fontSize: "2.4rem", marginBottom: 10 }}>The Code Watch — Prevention Updates</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        Exam rules, code bases, and eligibility requirements change — and studying to last
        cycle&apos;s rules is how good candidates fail. Everything on this page is checked
        against ICC&apos;s and NFPA&apos;s own published sources. Check here before you register
        for any exam. <b>Last verified against ICC/NFPA sources: October 21, 2026.</b>
      </p>
      <div className="cards">
        <div className="card">
          <span className="status">October 2026</span>
          <h2 className="card-heading">NFPA programs are moving to NFPA 1030</h2>
          <p>
            NFPA has consolidated its prevention-professional standards into <b>NFPA 1030
            (2024)</b> — the current Certified Fire Inspector (CFI) and plan examiner (CFPE)
            programs run on it. The CFI-I and CFI-II programs were built on <b>NFPA 1031
            (2014)</b> — and they <b>closed to new applications on June 30, 2026</b>. Candidates
            already accepted finish inside their 12-month windows; everyone new starts with the
            CFI or its entry-level sibling, the CFRI. Two NFPA bases, two different eras: confirm
            the standard edition <em>and</em> the program&apos;s status in the current program
            overview before you buy any study material — including ours.
          </p>
        </div>
        <div className="card">
          <span className="status">October 2026</span>
          <h2 className="card-heading">Match your study edition to your exam registration</h2>
          <p>
            This Desk&apos;s ICC products prepare you for the <b>2021-code</b> Fire Inspector I
            (Exam 66) and Fire Inspector II (Exam 67), based on the <b>2021 International Fire
            Code and International Building Code</b>. ICC&apos;s store also sells a study guide
            for a 2024-code version of Exam 66 — so the right edition is the one printed on your
            exam registration. Studying 2018 materials for either current version is studying
            the wrong edition: section numbers moved, especially in the administrative and
            door-hardware provisions. Check your registration, then match your books to it —
            including ours.
          </p>
        </div>
        <div className="card">
          <span className="status">October 2026</span>
          <h2 className="card-heading">CFPS is a Fire Protection Handbook exam</h2>
          <p>
            NFPA&apos;s Certified Fire Protection Specialist exam is keyed entirely to the{" "}
            <b>Fire Protection Handbook, 21st edition</b> — 100 questions in 3 hours. Eligibility
            is tiered (degree plus experience, up to high-school plus six years), and maintaining
            the credential runs on a 3-year, 50-point recertification cycle with annual renewal.
          </p>
        </div>
        <div className="card">
          <span className="status">Standing note</span>
          <h2 className="card-heading">How this page works</h2>
          <p>
            When ICC or NFPA changes an exam basis, a blueprint, a fee, or an eligibility rule,
            this page gets a dated entry and our affected products get updated. If you spot a
            change we have not caught, tell us — accuracy is the whole brand.
          </p>
        </div>
      </div>
      {/* Onward doors (QA-06, Oct 26, 2026): this page carried zero
          outbound links — a dead end under the estate's no-dead-end
          rule. The dated entries above are the fold's verbatim copy
          and stay untouched; the wiring rides beneath them in the
          sibling record surfaces' doorlink idiom: the tool form of
          these facts (the page's own lede sends the reader to check
          before registering), the record a spotted change joins
          (the "tell us" card above, made reachable), and the home
          desk of the lead change. */}
      <p style={{ maxWidth: 720, marginTop: 14 }}>
        Put these dates to work — check the edition your own exam keys to:{" "}
        <Link className="doorlink" href="/edition-checker">
          Is this edition current? →
        </Link>{" "}
        The record a change you spot joins:{" "}
        <Link className="doorlink" href="/corrections">
          The corrections log →
        </Link>{" "}
        The lead change above, at its home desk:{" "}
        <Link className="doorlink" href="/cert/cfi">
          The CFI desk →
        </Link>
      </p>
    </section>
  );
}
