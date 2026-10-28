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
    title: "The Prevention Desk, on One Page — What It Is, What It Costs",
    description:
      "Everything about The Prevention Desk on a single printable page — what it is, what it costs, and the refund policy — written for the person approving the expense: an employer, a training officer, or a partner.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "The Prevention Desk, on One Page — What It Is, What It Costs" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Prevention Desk, on One Page — What It Is, What It Costs",
    description:
      "Everything about The Prevention Desk on a single printable page — what it is, what it costs, and the refund policy — written for the person approving the expense: an employer, a training officer, or a partner.",
    images: ["/og-image.png"],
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
        <h3>What it is</h3>
        <p>
          Original exam-preparation materials for fire-service certifications — ICC Fire
          Inspector I &amp; II, NFPA Certified Fire Inspector, Firefighter I &amp; II, and the
          NREMT EMT cognitive exam — built by fire-service professionals (NFPA and ICC certified
          fire inspectors and instructors, 18+ years in the fire service, 14 years teaching it).
          Every practice question is original, carries the source citation it is keyed to, and
          explains why the wrong answers are wrong. No exam dumps, no recycled questions, no
          guaranteed-pass claims. Firefighter prep is built on the IFSTA Essentials teaching line, keyed to the NFPA job performance requirements. Inspector prep is keyed to ICC & NFPA. Not affiliated with ICC, NFPA, NREMT, or IFSTA.
        </p>
      </div>

      <AccuracyProof evidence={null} />

      <div className="card costs-carbon" style={{ marginBottom: 16 }}>
        <h3>What it costs</h3>
        <div className="cost-group">
          <h4>
            <span className="num">01</span>Packets
          </h4>
          <ul className="cost-list">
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
                <b>$99</b>
              </span>
            </li>
          </ul>
        </div>
        <div className="cost-group">
          <h4>
            <span className="num">02</span>Bundles
          </h4>
          <ul className="cost-list">
            <li>
              <span className="fx" aria-hidden="true">
                🧯
              </span>
              <span>
                Guides Bundle <b>$98</b>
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
                Full Career Track <b>$187</b>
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
        <div className="cost-group">
          <h4>
            <span className="num">03</span>Build your own
          </h4>
          <p className="cost-note">the more you pick, the more you save</p>
          <ul className="cost-list">
            <li>
              <span className="fx" aria-hidden="true">
                🧯
              </span>
              <span>
                Any 2 packets <b>$119</b>
              </span>
            </li>
            <li>
              <span className="fx" aria-hidden="true">
                🧯</span>
              <span>
                3 for <b>$169</b>
              </span>
            </li>
            <li>
              <span className="fx" aria-hidden="true">
                🧯
              </span>
              <span>
                4 for <b>$219</b>
              </span>
            </li>
            <li>
              <span className="fx" aria-hidden="true">
                🧯
              </span>
              <span>
                5 for <b>$269</b>
              </span>
            </li>
            <li>
              <span className="fx" aria-hidden="true">
                🧯
              </span>
              <span>
                6 for <b>$319</b>
              </span>
            </li>
          </ul>
        </div>
        <div className="cost-group">
          <h4>
            <span className="num">04</span>Also on the shelf
          </h4>
          <ul className="cost-list">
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
                (Guide + Exam System + the $104 NREMT exam voucher)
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
        <div className="cost-group">
          <h4>
            <span className="num">05</span>Owner prices
          </h4>
          <ul className="cost-list">
            <li>
              <span className="fx" aria-hidden="true">
                🧯
              </span>
              <span>
                Guide owners upgrade to their Exam System for <b>$69</b>
              </span>
            </li>
            <li>
              <span className="fx" aria-hidden="true">
                🧯
              </span>
              <span>
                Fire Inspector I Guide owners step up to the Fire Inspector II Guide for{" "}
                <b>$39</b>
              </span>
            </li>
          </ul>
        </div>
        <p>
          <b>Membership.</b> Free member account (The Desk List) — free 15-question sample pack
          per certification, limited games, code calculators. Prevention Desk PLUS — the PLUS games
          (Lookup Racer in the Desk app, plus the Training Lab&apos;s word games — two fire-code crosswords and a daily word search — same PLUS account), 50-question Timed Run (Fire Inspector II), archives, the full FI-II Exam Bank flashcard deck, 10% off Guides, Exam Systems, and the Career Track: 3 months
          $39 · 6 months $65 · 1 year $99, rate locked for the term.
        </p>
        <p>
          <b>Crews &amp; departments.</b> Exam System crew packs: 5 seats $345 ($69.00 a seat) · 10
          seats $589 ($58.90/seat). The Bureau Plan is $119 per seat per year; Class Pass
          (per-head EMT Guide access for academy cohorts) is $29 per head, minimum 10.{" "}
          <b>First-Due Pricing</b>
          <br />
          Founding prices — for the founders who join now and grow with us. When prices step up, founders keep theirs. A
          founder is a customer whose first completed purchase lands in the founding
          window. The window opens at launch and closes at the earlier of 30 calendar
          days after launch or the 150th completed order in the window. Founder status
          is permanent once earned. One
          itemized receipt per purchase. Seats are assigned
          from your roster — one name, one title each — re-assignable until activation,
          then locked to that person. The full sequence is written out on the{" "}
          <Link href="/seat-assignment">seat-assignment page</Link>: the roster, activation,
          what you see, and what your members see.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3>How it works</h3>
        <p>
          Packets are bought once and owned permanently — no subscription required. Purchased
          materials open inside the buyer&apos;s account library for online study (no downloads,
          licensed to the buyer). PLUS works the same way: a one-time term purchase — pay once
          for 3, 6, or 12 months; it never renews on its own, and it is optional.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <h3>Refund policy</h3>
        <p>
          <RefundShortForm />
        </p>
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
