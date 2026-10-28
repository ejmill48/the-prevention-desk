import type { Metadata } from "next";
import Link from "next/link";

import { CFI_PRE_REBASE_LABEL } from "@/lib/certs";

export const metadata: Metadata = {
  title: "From CFI-I to the CFI (NFPA 1030) — The Bridge — The Prevention Desk",
  description:
    "NFPA closed CFI-I to new applications on June 30, 2026. What The Prevention Desk sells today for CFI-I pipeline candidates, what the legacy bank does not cover under NFPA 1030, and what happens next.",
  alternates: { canonical: "/cert/cfi/bridge" },
  openGraph: {
    title: "From CFI-I to the CFI (NFPA 1030) — The Bridge — The Prevention Desk",
    description:
      "NFPA closed CFI-I to new applications on June 30, 2026. What The Prevention Desk sells today for CFI-I pipeline candidates, what the legacy bank does not cover under NFPA 1030, and what happens next.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "From CFI-I to the CFI (NFPA 1030) — The Bridge — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "From CFI-I to the CFI (NFPA 1030) — The Bridge — The Prevention Desk",
    description:
      "NFPA closed CFI-I to new applications on June 30, 2026. What The Prevention Desk sells today for CFI-I pipeline candidates, what the legacy bank does not cover under NFPA 1030, and what happens next.",
    images: ["/og-image.png"],
  },
};

/**
 * GF-5 — the CFI (1030) Bridge page (SME-06; Growth Map §4 item 4):
 * the interim trust artifact between the legacy CFI-I bank the Desk
 * sells today and the CFI (NFPA 1030) re-base that is gated on first
 * revenue by Eric's ruling. Every fact on this page is already printed
 * on a live Desk surface (the CFI desk's program-update note, verified
 * Oct 17, 2026 against NFPA's program pages) or in the sweep's SME
 * record — this page assembles them in one place and captures demand
 * for the re-base through the Desk List. It sells nothing.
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
        NFPA Certified Fire Inspector (CFI) under NFPA 1030. This page says plainly what the
        Desk sells today, what it does not cover, and what happens next — so no buyer mistakes
        legacy pipeline prep for the current credential.
      </p>

      <div className="card" style={{ marginTop: 16 }}>
        <span className="status">WHAT THE DESK SELLS TODAY</span>
        <h3 style={{ marginTop: 8 }}>CFI-I pipeline prep — for the candidates it still serves</h3>
        <p>
          The CFI desk&apos;s prep is a 50-item legacy bank for candidates already accepted into
          the CFI-I program (inside their 12-month completion window) and for retesters. It is
          labeled that way on the desk itself, in the program-update note every visitor sees
          before any price.
        </p>
        {/* The interim basis label, verbatim from its one source
            (Review 002 Decision 1 — LABEL NOW, Oct 26, 2026). */}
        <p>{CFI_PRE_REBASE_LABEL}</p>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <span className="status">WHAT IT DOES NOT COVER</span>
        <h3 style={{ marginTop: 8 }}>Two 1030 domains are at zero in the legacy bank</h3>
        <p>
          The 1030 blueprint weights Legal and Plans Review at 21% of the exam between them.
          The legacy bank carries no items in either domain — it was built for the credential
          it names. If you are a new candidate, the legacy bank is not your prep, and this page
          exists so nobody sells it to you as if it were.
        </p>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <span className="status">WHAT HAPPENS NEXT</span>
        <h3 style={{ marginTop: 8 }}>The CFI (1030) re-base, and how its trigger gets measured</h3>
        <p>
          The Desk&apos;s CFI (1030) prep — a bank built to the 1030 blueprint, Legal and Plans
          Review included — is ruled to follow first revenue. Demand for it is not a guess:
          it is counted, from the Desk List. Join the list and say you are waiting on the 1030
          prep, and your name is part of the count that fires the build.
        </p>
        <p style={{ marginTop: 12 }}>
          <Link className="btn" href="/signup?interest=cfi-1030">
            Join the Desk List — tell me when 1030 prep opens
          </Link>{" "}
          <Link className="btn alt" href="/cert/cfi">
            The CFI desk — who today&apos;s prep serves
          </Link>
        </p>
      </div>


      <div className="card" style={{ marginTop: 16 }}>
        <span className="status">FOR PIPELINE CANDIDATES — THE FINISH LINE</span>
        <h3 style={{ marginTop: 8 }}>Finish-line math</h3>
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
        <h3 style={{ marginTop: 8 }}>The CFI under NFPA 1030 (2024), in facts</h3>
        <p>
          <b>72 questions · 3 hours · open book</b>, proctored at <b>Prometric</b>. Blueprint:
          Administration 24% · Legal 5% · Field Inspection 55% · Plans Review 16%. A{" "}
          <b>17-activity practicum</b> (4 administration · 2 legal · 8 field inspection · 3
          plans review). The program fee is <b>$499, paid to NFPA</b> — the Desk charges
          nothing for this page or the list. Recertification: 60 points every 3 years.
          References: NFPA 1 (2024) · 13 (2022) · 25 (2023) · 72 (2022) · 101 (2024) + IFSTA
          Fire Inspection and Code Enforcement, 9th ed. Every fact on this card was verified{" "}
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
