import type { Metadata } from "next";
import Link from "next/link";
import RefundShortForm from "@/components/RefundShortForm";

/**
 * How crew seats are assigned (CP-6) — the post-purchase seat mechanics
 * in writing: the roster, activation at first sign-in (purchase-order
 * seats activate when the payment clears), what the officer sees, what
 * members see, and the unused-seat refund pointer.
 * Describes the Bureau Bridge reality only (team-run setup, activation
 * confirmation, whitelist-bounded rollup reports) — no Bureau Plan
 * price, no console/dashboard promises. Mirrors the static site's
 * seat-assignment page from the same records (Bureau Bridge package +
 * Officer Pricing Design).
 */
export const metadata: Metadata = {
  title: "How Crew Seats Are Assigned — The Prevention Desk",
  alternates: { canonical: "/seat-assignment" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/seat-assignment",
    locale: "en_US",
    title: "How Crew Seats Are Assigned — The Prevention Desk",
    description: "How Prevention Desk crew seats are assigned after purchase: the roster, activation at first sign-in (purchase-order seats activate when the payment clears), what the officer sees, what members see, and the unused-seat refund terms.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "How Crew Seats Are Assigned — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "How Crew Seats Are Assigned — The Prevention Desk",
    description: "How Prevention Desk crew seats are assigned after purchase: the roster, activation at first sign-in (purchase-order seats activate when the payment clears), what the officer sees, what members see, and the unused-seat refund terms.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "How Crew Seats Are Assigned — The Prevention Desk" }],
  },
  description:
    "How Prevention Desk crew seats are assigned after purchase: the roster, activation at first sign-in (purchase-order seats activate when the payment clears), what the officer sees, what members see, and the unused-seat refund terms.",
};

export default function SeatAssignmentPage() {
  return (
    <section>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li>{/* DEPARTMENTS DOORS CONFORM (pair settlement, Oct 30,
              2026): the breadcrumb's departments door pointed at
              /officers, which 308s into the Training Division
              console's lock. Public departments doors door to the
              offer face (/departments) — the face this page's own
              path starts from. Label unchanged. */}
          <Link href="/departments">Officers &amp; Departments</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">How crew seats are assigned</span></li>
        </ol>
      </nav>
      <p className="eyebrow">👥 Officers &amp; Departments</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>The Riding List</h1>
      <p className="lede" style={{ marginBottom: 20 }}>
        You bought seats for your crew. This page is the whole sequence in writing — how a
        seat gets from your purchase into a named person&apos;s account, what you see, what
        your members see, and what happens with a seat nobody uses. The last unknown in the
        approval paragraph, answered before the money moves.
      </p>

      <div className="card" style={{ marginBottom: 16 }}>
        <h2 className="card-heading">The rule, in one line</h2>
        <p>
          One seat = <b>one named person × one Exam System title</b>, delivered into that
          person&apos;s own account, under their own email address. Seats are never shared,
          never pooled, and nothing purchased can be copied and sent to someone else — that
          is the license every Desk purchase carries.
        </p>
      </div>

      <h2 style={{ margin: "26px 0 14px" }}>Step by step</h2>
      <div className="cards" style={{ marginBottom: 8 }}>
        <article className="card">
          <span className="status">Step 1</span>
          <h3>You buy the pack</h3>
          <p>
            5 seats <b>$345</b> ($69.00 a seat) or 10 seats <b>$589</b> ($58.90 a seat) at
            checkout — or a size these packs don&apos;t fit, quoted through
            HereToHelp@thepreventiondesk.com. One itemized receipt per purchase.
          </p>
        </article>
        <article className="card">
          <span className="status">Step 2</span>
          <h3>You send the roster</h3>
          <p>
            One name, one Exam System title, and one email address per seat. Mixed crews are
            normal — each seat carries the title that person is studying for.
          </p>
        </article>
        <article className="card">
          <span className="status">Step 3</span>
          <h3>First sign-in</h3>
          <p>
            On the card path, that is the purchase itself. On the invoice path, a purchase
            order reserves your roster: the member accepts their seat when they sign in,
            and the seat activates when the payment clears and the Desk records it —
            never before.
          </p>
        </article>
        <article className="card">
          <span className="status">Step 4</span>
          <h3>We set up every seat</h3>
          <p>
            The Desk team assigns each seat in the member&apos;s own account and records it
            in the seat ledger. When the roster goes live, you receive an{" "}
            <b>activation confirmation</b> listing every seat, member, and title.
          </p>
        </article>
        <article className="card">
          <span className="status">Step 5</span>
          <h3>Changes are free until activation</h3>
          <p>
            Re-assign a seat to a different person, or change its title, any time before it
            activates — on your written request, at no charge. At activation the title
            locks, and from then on the seat is that person&apos;s.
          </p>
        </article>
      </div>

      <h2 style={{ margin: "26px 0 14px" }}>What you see</h2>
      <p style={{ maxWidth: 680, marginBottom: 14 }}>
        The activation confirmation when your roster goes live, and a{" "}
        <b>cohort progress report</b> — weekly, and on request. The report is a dated
        snapshot, never a live feed, and it carries a short, fixed field list — the same
        list your members are given at setup:
      </p>
      <div className="card" style={{ maxWidth: 760, marginBottom: 16 }}>
        <p style={{ margin: "0 0 6px" }}>Next to a member&apos;s name, a report can show <b>only</b>:</p>
        <p style={{ margin: "0 0 4px" }}>· the member&apos;s name and their seat&apos;s title</p>
        <p style={{ margin: "0 0 4px" }}>· whether the seat has activated, and the date</p>
        <p style={{ margin: "0 0 4px" }}>
          · how many measured study runs (scored practice exams and diagnostics) they
          completed in the period
        </p>
        <p style={{ margin: "0 0 4px" }}>· the date they were last active</p>
        <p style={{ margin: "0 0 4px" }}>
          · their standing against Tool Roll, our published readiness standard
        </p>
        <p style={{ margin: 0 }}>· their weakest study domain, once a measured run supports one</p>
        <p style={{ marginTop: 10, color: "var(--slate)" }}>
          Tool Roll describes pace against the real exam&apos;s structure — it is not a
          prediction or a promise of any exam outcome.
        </p>
      </div>
      <p style={{ maxWidth: 680, marginBottom: 20 }}>
        <b>Never in a report, at any tier:</b> anything from Talk to Dispatch,
        question-by-question answers, study time or login counts, streaks, rankings or
        comparisons between members — and anything a member buys or studies on their own,
        outside this seat.
      </p>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3>What your members see</h3>
        <p>
          Everything in their own account: their Exam System, their library, their progress.
          At setup — before any report ever runs — each member receives the field list above{" "}
          <b>in writing</b>, so they know exactly what can appear next to their name. A
          member is only ever reported on the title their seat carries; if we can&apos;t
          cleanly separate seat activity from a member&apos;s own study, they&apos;re counted
          in the cohort totals only, with no row under their name. Any member can write to
          HereToHelp@thepreventiondesk.com and see the report itself.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3>Departures and roster changes</h3>
        <p>
          If someone separates or the roster changes, tell us in writing at
          HereToHelp@thepreventiondesk.com and the seat is revoked. Revoking a department
          seat never touches the member&apos;s personal account — anything they bought
          themselves stays theirs.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <h3>Unused seats and refunds</h3>
        <RefundShortForm />
      </div>

      <p style={{ color: "var(--slate)" }}>
        For your approval file: <Link href="/one-pager">the one-pager</Link> — what the Desk
        is, every price, and the refund policy on a single printable page. Crew packs and
        checkout: <Link href="/store/department#crew">Products — For departments &amp; academies</Link>.
        Questions: HereToHelp@thepreventiondesk.com.
      </p>
    </section>
  );
}
