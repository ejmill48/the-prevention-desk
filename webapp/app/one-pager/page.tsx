import Link from "next/link";
import PrintButton from "@/components/PrintButton";
import AccuracyProof from "@/components/AccuracyProof";

/**
 * The one-pager — everything about the Desk on a single printable page,
 * written for the person approving the expense: an employer, a training
 * officer, or a partner. Mirrors the static site's one-pager from the same
 * product data and the same refund policy, word for word where it counts.
 */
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
          guaranteed-pass claims. Not affiliated with ICC, NFPA, or NREMT.
        </p>
      </div>

      <AccuracyProof evidence={null} />

      <div className="card" style={{ marginBottom: 16 }}>
        <h3>What it costs</h3>
        <p>
          <b>Training packets.</b> Study Guide + Flashcards — <span className="price">$59</span>{" "}
          per certification. Exam System (full-bank timed practice, domain scoring, weak-spot
          report) — <span className="price">$99</span>. Guides Bundle $82 · Systems Bundle $119 ·
          Full Career Track $187 · All-Access (all 12 packets) $499. Build your own: any 2 packets
          $119, 3 for $169, 4 for $219, 5 for $269, 6 for $319 — the more you pick, the more
          you save. Also on the shelf: the Exam Room Kit (Fire Inspector II + Firefighter I)
          $169 · the EMT Voucher Bundle (Guide + Exam System + the $104 NREMT exam voucher)
          $229 · the Sprint cohort $149, waitlist-only. Owner prices: Guide owners upgrade to
          their Exam System for $69; Fire Inspector I Guide owners step up to the Fire
          Inspector II Guide for $39.
        </p>
        <p>
          <b>Membership.</b> Free member account (The Desk List) — free 15-question sample pack
          per certification, limited games, code calculators. Prevention Desk PLUS — full game
          suite, 50-question Exam Sim (Fire Inspector II), archives, full flashcard decks, 10% off Guides, Exam Systems, and the Career Track: 3 months
          $39 · 6 months $65 · 1 year $89, rate locked for the term.
        </p>
        <p>
          <b>Crews &amp; departments.</b> Exam System crew packs: 5 seats $345 ($69.00 a seat) · 10
          seats $589 ($58.90/seat). One itemized receipt per purchase. Seats are assigned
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
        <h3>Refund policy, in full</h3>
        <p>
          Full refund within 14 days of purchase if never accessed. Once
          accessed, the sale is final — the material cannot be un-seen. Two exceptions regardless
          of access: a broken or unusable product, or an accidental double charge — we fix it or
          refund it. Crew packs: unused seats are refundable on the same terms. Bundles are
          refunded as a whole, not item by item. PLUS memberships are refundable within 14 days
          only if no member content has been accessed.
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
