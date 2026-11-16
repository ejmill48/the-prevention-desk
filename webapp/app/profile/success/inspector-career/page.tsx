import type { Metadata } from "next";
import Link from "next/link";
import DoorRow from "@/components/DoorRow";

export const metadata: Metadata = {
  title: "Inspector Careers — The Prevention Track",
  alternates: { canonical: "/profile/success/inspector-career" },
  openGraph: {
    title: "Inspector Careers — The Prevention Track",
    description: "The prevention track: two roads into the bureau, the ladder from inspector to fire marshal and the certifications that gate it, what bureaus hire for, and the day job.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Inspector Careers — The Prevention Track" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Inspector Careers — The Prevention Track",
    description: "The prevention track: two roads into the bureau, the ladder from inspector to fire marshal and the certifications that gate it, what bureaus hire for, and the day job.",
    images: ["/og-image.png"],
  },
  description:
    "The prevention track: two roads into the bureau, the ladder from inspector to fire marshal and the certifications that gate it, what bureaus hire for, and the day job.",
};

export default function InspectorCareerPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
        <Link href="/profession">The Profession</Link> ›{" "}
        <Link href="/profile/success">Set Yourself Up for Success</Link> › <span aria-current="page">Inspector Careers</span></p>
      </nav>
      <nav className="tabs" aria-label="Set Yourself Up for Success — pages">
        <Link className="tab" href="/profile/success">Set Up for Success</Link>
        <Link className="tab" href="/profile/success/hiring-road">The Road In</Link>
        <Link className="tab" href="/profile/success/interviews">Interviews</Link>
        <Link className="tab" href="/profile/success/resume">Resume</Link>
        <Link className="tab" href="/profile/success/watch-outs">Watch-Outs</Link>
        <Link className="tab" href="/profile/success/inspector-career">Inspector Careers</Link>
      </nav>
      <p>New to this section? <Link href="/profile/success">Start at the Success home</Link> — it maps the whole road in order.</p>
      <section>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>🔍 Inspector Careers — The Prevention Track</h1>
        <p className="lede">
          This page absorbs the Desk&apos;s old Inspector Advice page — the career material
          lives here now, where candidates looking at the prevention track will find it.
        </p>
        {/* Head visual (Inspector Bay Still seating, Nov 13, 2026; CD
            GATE PASS Nov 12, 2026 — files/brand/Inspector Bay Still -
            CD GATE READ AND SEATING SHAPE (CD) - 2026-11-12.md): the
            apparatus-bay still as this face's head visual, seated on
            the crop of record — full width, y 88–744 of the 1024
            square (≈1.56:1), trim off the bottom, subjects verified
            whole at the build. Class: illustrative brand face only —
            never evidence, a documentary record of a real inspection,
            a named real person, or an assessment/recognition face.
            The full square stands uncropped as stock in brand
            custody; the ruled homepage hero and the CFI cover face
            are not displaced. */}
        <figure style={{ margin: "6px 0 0" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/inspector-bay-head.jpg"
            alt="An inspector in a dark jacket reading a clipboard as he walks an apparatus bay, a crew rolling a hose load on the floor behind him and the front of an engine standing at the open bay door"
            width={1024}
            height={656}
            style={{ display: "block", width: "100%", height: "auto", borderRadius: 12, border: "1px solid var(--line, #d8d2c4)" }}
          />
        </figure>
      </section>
      {/* DoorRow (Organization Pass, Oct 21, 2026): the inspector-career page's rooms get named doors (P12 pattern). */}
      <DoorRow
        label="The inspector career rooms"
        doors={[
          { href: "#two-roads", label: "Two roads into prevention" },
          { href: "#ladder", label: "The ladder" },
          { href: "#hire-for", label: "What bureaus hire for" },
          { href: "#day-job", label: "The day job" },
          { href: "#advice", label: "Advice that survives" },
        ]}
      />
      <section id="two-roads" style={{ paddingTop: 0 }}>
        <h2>Two roads into prevention</h2>
        <p>
          <b>The operations road:</b> most inspectors start on the line — firefighter,
          then a move into the prevention bureau, sometimes as an assignment, sometimes a
          promotion. The field years are the credential underneath the credential: an inspector
          who has worked a fire reads a building differently. <b>The direct road:</b> many
          bureaus also hire inspectors directly — from code enforcement, construction,
          plans work, or straight into entry-level inspector postings — because the
          bureau&apos;s workload (inspections, plan review, public education) is its own trade.
          Either road, the gating currency is certification: postings name the certifications
          they require, and the ladder below is how the field organizes them.
        </p>
      </section>
      <section id="ladder" style={{ paddingTop: 0 }}>
        <h2>The ladder</h2>
        <p>Inspector → senior inspector → plans examiner → fire marshal is the common shape — titles and steps vary by bureau — and certifications gate the climb:</p>
        <div className="cards">
          <article className="card"><span className="status">Rung 1</span><h3>ICC Fire Inspector I</h3><p>The entry credential most bureaus name first. Its preparation desk — blueprint, sample, and packet — lives on the <Link href="/cert/fi1">certification page</Link>.</p></article>
          <article className="card"><span className="status">Rung 2</span><h3>ICC Fire Inspector II</h3><p>The senior ICC credential. Its exam (Exam 67) lists Fire Inspector I certification as a prerequisite — that is the ladder&apos;s one true prerequisite, and it&apos;s why candidates climb in this order. <Link href="/cert/fi2">The FI-II desk</Link>.</p></article>
          <article className="card"><span className="status">The NFPA credential</span><h3>NFPA Certified Fire Inspector (CFI)</h3><p>A separate credential, not a ladder rung: under NFPA 1030, eligibility is a high-school diploma — you do not need the ICC ladder to sit it. Note the transition: NFPA closed the legacy CFI-I program to new applications on June 30, 2026; the current CFI is the 1030 program, and the <Link href="/cert/cfi">Desk&apos;s CFI page</Link> routes pipeline candidates and retesters honestly.</p></article>
          <article className="card"><span className="status">Beyond</span><h3>CFPS &amp; plans work</h3><p>Plans examiner roles and the Certified Fire Protection Specialist (CFPS) sit beyond the inspector rungs — the direction senior inspectors grow. The Desk&apos;s CFPS desk is decided; it builds after launch, and the Desk List hears when it opens.</p></article>
        </div>
      </section>
      <section id="hire-for" style={{ paddingTop: 0 }}>
        <h2>What bureaus hire for</h2>
        <p>
          Read actual postings and a pattern repeats: the named certification (or eligibility
          to earn it on a clock), code-book fluency, writing that holds up — an inspection
          report is a legal document — and the temperament for enforcement with the
          public: firm, courteous, documented. Bureaus also hire for coverage: inspectors who
          can grow into plan review are worth more to a small bureau than inspectors who
          can&apos;t. The Exam 67 prerequisite above is the pattern in miniature — the
          field hires people whose next rung is already visible.
        </p>
      </section>
      <section id="day-job" style={{ paddingTop: 0 }}>
        <h2>The day job</h2>
        <p>
          An inspector&apos;s week is a rotation: scheduled inspections of existing
          occupancies; construction inspections as buildings go up; complaint follow-ups; plan
          review at the desk; public education — school visits, station open houses,
          business walkthroughs; and the documentation that ties it together. Fire
          investigators and marshals sit at the far end of the same bureau. It is detail work
          with a public face — the code, applied one building at a time.
        </p>
      </section>
      <section id="advice" style={{ paddingTop: 0 }}>
        <h2>Advice that survives from the old page</h2>
        <div className="cards">
          <article className="card"><h3>Climb in order</h3><p>Inspector I, then II, then plan review or CFPS — each rung&apos;s code knowledge compounds into the next, whether or not a rule requires the order.</p></article>
          <article className="card"><h3>Keep the credential</h3><p>NFPA certifications run on recertification points and renewal cycles; ICC certifications renew on continuing education. Put renewal dates on a calendar the day you pass — a lapsed credential costs far more to restore than to keep.</p></article>
          <article className="card"><h3>Study the code, not the questions</h3><p>The ICC exams are open book — a lookup race. The inspectors who pass know where things live in the IFC and IBC before test day; the desks exist to build exactly that. Study technique lives on the certification pages, not here — one topic, one home.</p></article>
        </div>
      </section>
    </>
  );
}
