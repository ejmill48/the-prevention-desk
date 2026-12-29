import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/PrintButton";
import RefundShortForm from "@/components/RefundShortForm";
import AccuracyProof from "@/components/AccuracyProof";

/**
 * The one-pager — everything about the Desk on a single printable page,
 * written for the person approving the expense: an employer, a training
 * officer, or a partner. Mirrors the static site's one-pager from the same
 * product data and the same refund policy, word for word where it counts.
 */
export const metadata: Metadata = {
  title: "The Prevention Desk, on One Page — What It Is, What It Costs",
  description:
    "Everything about The Prevention Desk on a single printable page — what it is, what it costs, and the refund policy — written for the person approving the expense: an employer, a training officer, or a partner.",
  alternates: { canonical: "/one-pager" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/one-pager",
    locale: "en_US",
    title: "The Prevention Desk, on One Page — What It Is, What It Costs",
    description:
      "Everything about The Prevention Desk on a single printable page — what it is, what it costs, and the refund policy — written for the person approving the expense: an employer, a training officer, or a partner.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Prevention Desk, on One Page — What It Is, What It Costs" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Prevention Desk, on One Page — What It Is, What It Costs",
    description:
      "Everything about The Prevention Desk on a single printable page — what it is, what it costs, and the refund policy — written for the person approving the expense: an employer, a training officer, or a partner.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Prevention Desk, on One Page — What It Is, What It Costs" }],
  },
};

export default function OnePagerPage() {
  return (
    <section>
      <p className="eyebrow">📄 The Prevention Desk — One Page</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>The Prevention Desk, on one page</h1>
      <p className="lede" style={{ marginBottom: 20 }}>
        Everything about the Desk on a single printable page — written for the person approving
        the expense: an employer, a training officer, or a partner. Print it, attach it to the
        reimbursement request, file it.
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
          guaranteed-pass claims. Firefighter prep is built on the IFSTA Essentials teaching line, keyed to the NFPA job performance requirements. Inspector prep is keyed to ICC & NFPA. Not affiliated with ICC, NFPA, NREMT, or IFSTA.
        </p>
      </div>

      <AccuracyProof evidence={null} />

      <div className="card costs-carbon" style={{ marginBottom: 16 }}>
        <h2>What it costs</h2>
        <div className="cost-group">
          <h3 className="cost-group-heading">
            <span className="num">01</span>Packets
          </h3>
          <ul role="list" className="cost-list">
            <li>
              <span className="fx" aria-hidden="true">
                🧯
              </span>
              <span>
                Study Guide + Flashcards — <b>$59</b> per certification
              </span>
            </li>
            <li>
              <span className="fx" aria-hidden="true">
                🧯
              </span>
              <span>
                Exam System (full-bank timed practice, domain scoring, weak-spot report) —{" "}
                <b>$99</b> ($109 on Firefighter I and EMT)
              </span>
            </li>
          </ul>
        </div>
        <div className="cost-group">
          <h3 className="cost-group-heading">
            <span className="num">02</span>Bundles
          </h3>
          <ul role="list" className="cost-list">
            <li>
              <span className="fx" aria-hidden="true">
                🧯
              </span>
              <span>
                Guides Bundle <b>$95</b>
              </span>
            </li>
            <li>
              <span className="fx" aria-hidden="true">
                🧯
              </span>
              <span>
                Systems Bundle <b>$119</b>
              </span>
            </li>
            <li>
              <span className="fx" aria-hidden="true">
                🧯
              </span>
              <span>
                Full Career Track <b>$187</b> ($197 on Firefighter I and EMT)
              </span>
            </li>
            <li>
              <span className="fx" aria-hidden="true">
                🧯
              </span>
              <span>
                All-Access (all 12 packets) <b>$499</b>
              </span>
            </li>
          </ul>
        </div>
        {/* Cost group 03 ("Build your own") retired whole Oct 28, 2026
            (Pricing Simplification Move 3 — BYOB retires). Groups are
            not renumbered (the Move 2 group-05 precedent). */}
        <div className="cost-group">
          <h3 className="cost-group-heading">
            <span className="num">04</span>Also on the shelf
          </h3>
          <ul role="list" className="cost-list">
            <li>
              <span className="fx" aria-hidden="true">
                🧯
              </span>
              <span>
                The Jump Bag (Fire Inspector II + Firefighter I) <b>$179 each</b>
              </span>
            </li>
            <li>
              <span className="fx" aria-hidden="true">
                🧯
              </span>
              <span>
                The EMT Voucher Bundle <b>$229</b>{" "}
                (Guide + Exam System + the NREMT exam voucher — the $104 exam fee, prepaid)
              </span>
            </li>
            <li>
              <span className="fx" aria-hidden="true">
                🧯
              </span>
              <span>
                The Sprint Challenge cohort <b>$149</b>, waitlist-only
              </span>
            </li>
          </ul>
        </div>
        {/* Pricing Simplification Move 2 (Oct 28, 2026): the former
            "05 Owner prices" cost group is retired from this public
            sheet — owner-ladder prices print on owner surfaces only.
            Cost groups 01–04 stand as numbered. */}
        <p>
          <b>Membership.</b> Free member account (The Desk List) — free 15-question sample pack
          per certification, limited games, code calculators. Prevention Desk PLUS — the PLUS games
          (Lookup Racer in the Desk app, plus the Training Lab&apos;s word games — two fire-code crosswords and a daily word search — same PLUS account), 50-question Timed Run (Fire Inspector II), archives, the full FI-II Exam Bank flashcard deck: 3 months
          $39 · 6 months $65 · 1 year $99, rate locked for the term.
        </p>
        <p>
          <b>Crews &amp; departments.</b> Exam System crew packs: 5 seats $345 ($69.00 a seat) · 10
          seats $589 ($58.90/seat). The Bureau Plan is $119 per seat per year; Class Pass
          (per-head EMT Guide access for academy cohorts) is $29 per head, minimum 10.{" "}
          </p><p><b>First-Due Pricing</b>
          <br />
          Founding prices — for the founders who join now and grow with us. When prices step up, founders keep theirs. A
          founder is a customer whose first completed purchase lands in the founding
          window. The window opens at launch and closes at the earlier of 30 calendar
          days after launch or the 150th completed order in the window. Founder status
          is permanent once earned. One
          itemized receipt per purchase.</p><p> Seats are assigned
          from your roster — one name, one title each — re-assignable until activation,
          then locked to that person. The full sequence is written out on the{" "}
          <Link href="/seat-assignment">seat-assignment page</Link>: the roster, activation,
          what you see, and what your members see.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h2>How it works</h2>
        <p>
          Packets are bought once and owned permanently — no subscription required. Purchased
          materials open inside the buyer&apos;s account library for online study (no downloads,
          licensed to the buyer). PLUS works the same way: a one-time term purchase — pay once
          for 3, 6, or 12 months; it never renews on its own, and it is optional.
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
