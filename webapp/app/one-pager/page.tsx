import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/PrintButton";
import RefundShortForm from "@/components/RefundShortForm";
import AccuracyProof from "@/components/AccuracyProof";

/**
 * The one-pager — the Desk's crew sheet on a single printable page,
 * written for the person approving a crew or department expense: an
 * employer, a training officer, or a partner.
 *
 * FORM CURE (seat ruling, Nov 11, 2026, on QA's Two Faces
 * Adjudication): this source previously carried a near-full
 * restatement of the shelf. /pricing is the one full restatement
 * (standing rule), so the source now conforms to the crew-sheet
 * form the gate serves publicly (Face A of the adjudication): the
 * crew figures only — Bureau Plan and Class Pass — with the
 * founding paragraph and the refund policy. Every figure carried
 * conformed figure-by-figure before the cure; this is a form
 * cure, no price moved. QA's Step 3 on the carrying composition
 * verifies the cure by source-form census.
 */
export const metadata: Metadata = {
  title: "The Prevention Desk, on One Page — The Crew Sheet",
  description:
    "The Prevention Desk on a single printable page for crews and departments — the Bureau Plan and Class Pass, the founding terms, and the refund policy — written for the person approving the expense: an employer, a training officer, or a partner.",
  alternates: { canonical: "/one-pager" },
  openGraph: {
    title: "The Prevention Desk, on One Page — The Crew Sheet",
    description:
      "The Prevention Desk on a single printable page for crews and departments — the Bureau Plan and Class Pass, the founding terms, and the refund policy — written for the person approving the expense: an employer, a training officer, or a partner.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "The Prevention Desk, on One Page — The Crew Sheet" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Prevention Desk, on One Page — The Crew Sheet",
    description:
      "The Prevention Desk on a single printable page for crews and departments — the Bureau Plan and Class Pass, the founding terms, and the refund policy — written for the person approving the expense: an employer, a training officer, or a partner.",
    images: ["/og-image.png"],
  },
};

export default function OnePagerPage() {
  return (
    <section className="cnt">
      <p className="eyebrow">📄 The Prevention Desk — One Page</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>The Prevention Desk, on one page</h1>
      <p className="lede" style={{ marginBottom: 20 }}>
        The Desk&apos;s crew sheet on a single printable page — written for the person approving
        a crew or department expense: an employer, a training officer, or a partner. Print it,
        attach it to the reimbursement request, file it. The full shelf, priced item by item,
        stands on the <Link href="/pricing">pricing page</Link>.
      </p>

      <div className="card" style={{ marginBottom: 16 }}>
        <h2>What it is</h2>
        <p>
          Original exam-preparation materials for fire-service certifications — ICC Fire
          Inspector I &amp; II, NFPA Certified Fire Inspector, Firefighter I &amp; II, and the
          NREMT EMT cognitive exam — built by a fire-service professional (an NFPA and ICC certified
          fire inspector and instructor, more than 18 years in the fire service, 14 years teaching it).
          Every practice question is original, carries the source citation it is keyed to, and
          explains why the wrong answers are wrong. No exam dumps, no recycled questions, no
          guaranteed-pass claims. Firefighter prep is built on the IFSTA Essentials teaching line, keyed to the NFPA job performance requirements. Inspector prep is keyed to ICC &amp; NFPA. Not affiliated with ICC, NFPA, NREMT, or IFSTA.
        </p>
      </div>

      <AccuracyProof evidence={null} />

      <div className="card costs-carbon" style={{ marginBottom: 16 }}>
        <h2>For crews &amp; departments</h2>
        <div className="cost-group">
          <ul className="cost-list">
            <li>
              <span className="fx" aria-hidden="true">
                🧯
              </span>
              <span>
                The Bureau Plan — <b>$119</b> per seat per year
              </span>
            </li>
            <li>
              <span className="fx" aria-hidden="true">
                🧯
              </span>
              <span>
                Class Pass (per-head EMT Guide access for academy cohorts) — <b>$29</b> per head,
                minimum 10
              </span>
            </li>
          </ul>
        </div>
        <p>
          Seats are assigned from your roster — one name, one title each — re-assignable until
          activation, then locked to that person. The full sequence is written out on the{" "}
          <Link href="/seat-assignment">seat-assignment page</Link>: the roster, activation,
          what you see, and what your members see.
        </p>
        <p>
          <b>First-Due Pricing</b>
          <br />
          Founding prices — for the founders who join now and grow with us. When prices step up,
          founders keep theirs. A founder is a customer whose first completed purchase lands in
          the founding window. The window opens at launch and closes at the earlier of 30
          calendar days after launch or the 150th completed order in the window. Founder status
          is permanent once earned. One itemized receipt per purchase.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h2>How it works</h2>
        <p>
          Packets are bought once and owned permanently — no subscription required. Purchased
          materials open inside the buyer&apos;s account library for online study (no downloads,
          licensed to the buyer). PLUS works the same way: a one-time term purchase — pay once
          for a term; it never renews on its own, and it is optional.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <h2>Refund policy</h2>
        <RefundShortForm expanded />
      </div>

      <p style={{ marginBottom: 14 }}>
        Questions:{" "}
        <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a>
      </p>
      <p style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <PrintButton />
        <Link className="btn alt" href="/products">
          Full catalog →
        </Link>
      </p>
      <p style={{ marginTop: 16 }}>
        <b>Built by professionals. Backed by the code.</b>
      </p>
    </section>
  );
}
