import type { Metadata } from "next";
import Link from "next/link";
import DoorRow from "@/components/DoorRow";

export const metadata: Metadata = {
  title: "Resume & the Application Packet",
  alternates: { canonical: "/profile/success/resume" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/profile/success/resume",
    locale: "en_US",
    title: "Resume & the Application Packet",
    description: "The fire-service resume by stage: certifications first, an annotated fictional example, cover letters in the three-paragraph form, and the packet checklist.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Resume & the Application Packet" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Resume & the Application Packet",
    description: "The fire-service resume by stage: certifications first, an annotated fictional example, cover letters in the three-paragraph form, and the packet checklist.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Resume & the Application Packet" }],
  },
  description:
    "The fire-service resume by stage: certifications first, an annotated fictional example, cover letters in the three-paragraph form, and the packet checklist.",
};

export default function ResumePage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/profession">The Profession</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/profile/success">Set Yourself Up for Success</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Resume & the Packet</span></li>
        </ol>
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
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>📄 Resume &amp; the Application Packet</h1>
        <p className="lede">
          Standing line, before anything else: <b>the background investigation will read this
          too.</b> Every date, title, and claim on your resume gets checked against your
          disclosure packet and your actual history. Write the resume you&apos;d be comfortable
          defending line by line — because you may.
        </p>
      </section>
      {/* DoorRow (Organization Pass, Oct 21, 2026): the resume page's rooms get named doors (P12 pattern). */}
      <DoorRow
        label="On this page"
        doors={[
          { href: "#by-stage", label: "What a resume is for, by stage" },
          { href: "#structure", label: "Structure — certifications first" },
          { href: "#example", label: "An annotated example" },
          { href: "#cover-letters", label: "Cover letters" },
          { href: "#checklist", label: "The application packet checklist" },
        ]}
      />
      <section id="by-stage" style={{ paddingTop: 0 }}>
        <h2>What a fire-service resume is for, by stage</h2>
        <p>
          At application, the resume is a screening document: it shows minimum qualifications
          met and a work history with no unexplained gaps. At the oral board, it&apos;s the
          panel&apos;s map of you — raters ask from it. In the background, it&apos;s a
          cross-check. One document, three readers: keep it factual, dated, and consistent with
          everything else you submit, and never let it claim a certification, a role, or a
          responsibility you can&apos;t document. Embellishment is a disqualifier wearing a
          good suit.
        </p>
      </section>
      <section id="structure" style={{ paddingTop: 0 }}>
        <h2>Structure — certifications first</h2>
        <div className="cards">
          <article className="card"><span className="status">Block 1</span><h3>Contact &amp; summary</h3><p>Name, phone, email — professional address, no nicknames. One or two lines of summary: who you are and what you&apos;re applying for. Nothing more; the summary is a label, not an essay.</p></article>
          <article className="card"><span className="status">Block 2</span><h3>Certifications &amp; licenses</h3><p>First, because the fire service reads credentials first: EMT, Firefighter I/II, HazMat, CPR, driver&apos;s license class — each with issuing body and date. Only what you hold, only as it&apos;s titled.</p></article>
          <article className="card"><span className="status">Block 3</span><h3>Experience</h3><p>Newest first. Fire/EMS experience leads; other work follows, translated honestly: supervision, physical work, public contact, safety responsibility, training others. Bullets state what you did and its scale — never titles you didn&apos;t hold.</p></article>
          <article className="card"><span className="status">Block 4</span><h3>Education &amp; training</h3><p>Degrees, academy training, relevant coursework, with institutions and dates that match your transcripts.</p></article>
          <article className="card"><span className="status">Block 5</span><h3>Service &amp; skills</h3><p>Volunteer and community service, languages, and practical skills — the block that shows the department who shows up.</p></article>
        </div>
      </section>
      <section id="example" style={{ paddingTop: 0 }}>
        <h2>An annotated example</h2>
        <article className="card">
          <span className="status">Fictional example</span>
          <h3>J. Alvarez — candidate resume (invented for this page)</h3>
          <p><b>J. ALVAREZ</b> — Everett, WA · (555) 014-2200 · j.alvarez@example.com<br /><i>Annotation: real candidates use their real details; everything about J. is invented to show the shape.</i></p>
          <p><b>CERTIFICATIONS</b><br />EMT-Basic, Washington State — 2025 · Firefighter I (IFSAC) — 2025 · HazMat Operations — 2025 · CPR/AED (AHA) — current<br /><i>Annotation: certifications first, with issuer and year — the screening reader finds qualifications in five seconds.</i></p>
          <p><b>EXPERIENCE</b><br />Resident Firefighter, County Fire District — 2025–present. Respond on a three-person engine company; completed 40+ hours of department training per quarter.<br />Warehouse Associate, distribution center — 2022–2025. Trained 6 new hires; forklift certified; no lost-time injuries.<br /><i>Annotation: the warehouse years aren&apos;t hidden — they&apos;re translated: training others, safety record, responsibility. Dates are exact and match the application.</i></p>
          <p><b>EDUCATION</b><br />Fire Academy, community college program — 2025 · High school diploma — 2021</p>
        </article>
      </section>
      <section id="cover-letters" style={{ paddingTop: 0 }}>
        <h2>Cover letters — the three-paragraph form</h2>
        <p>
          <b>Paragraph one:</b> the position, the posting, and your headline qualification
          — one or two sentences. <b>Paragraph two:</b> your two or three strongest,
          checkable facts and what they prove about you as a candidate — certifications,
          relevant work, service. <b>Paragraph three:</b> why this department specifically, and
          a plain close. Three paragraphs, one page, no adjective that a document can&apos;t
          back up.
        </p>
      </section>
      <section id="checklist" style={{ paddingTop: 0 }}>
        <h2>The application packet checklist</h2>
        <div className="cards">
          <article className="card"><h3>Before you submit</h3><p><span aria-hidden="true">☐</span> Every form complete — no blank fields (write N/A where the form allows) · <span aria-hidden="true">☐</span> Dates consistent across resume, application, and disclosure packet · <span aria-hidden="true">☐</span> Certifications copied exactly as titled · <span aria-hidden="true">☐</span> References notified (see <Link href="/profile/success/watch-outs">Watch-Outs</Link>) · <span aria-hidden="true">☐</span> Copies of everything, kept.</p></article>
          <article className="card"><h3>Paperwork disqualifiers</h3><p>The packet itself ends candidacies: missed deadlines, missing signatures, inconsistent employment dates, undisclosed jobs or incidents that the investigation finds first, and documents that contradict each other. None of these are about ability — all of them are about care. The department is hiring someone to be careful with other people&apos;s worst days; the packet is the first evidence.</p></article>
        </div>
      </section>
    </>
  );
}
