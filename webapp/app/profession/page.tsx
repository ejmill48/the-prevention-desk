import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "The Profession — Getting In, and Staying In",
  alternates: { canonical: "/profession" },
  openGraph: {
    title: "The Profession — Getting In, and Staying In",
    description: "The Profession: the Desk's home for the career around the certifications — hiring, interviews, resumes, watch-outs, inspector careers, and a mental health briefing for first responders.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "The Profession — Getting In, and Staying In" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Profession — Getting In, and Staying In",
    description: "The Profession: the Desk's home for the career around the certifications — hiring, interviews, resumes, watch-outs, inspector careers, and a mental health briefing for first responders.",
    images: ["/og-image.png"],
  },
  description:
    "The Profession: the Desk's home for the career around the certifications — hiring, interviews, resumes, watch-outs, inspector careers, and a mental health briefing for first responders.",
};

export default function ProfessionPage() {
  return (
    <>
      <section>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>🧭 The Profession</h1>
        <p className="lede">
          Getting in — and staying in. The exams are one part of this job; the career is the
          rest of it. The Profession is the Desk&apos;s home for everything around the
          certifications: how hiring actually works, how to present yourself when it counts, the
          traps that end candidacies early, and a quiet corner of support for the people who do
          this work.
        </p>
        <p>
          For candidates working toward a badge or a bureau, for firefighters and EMTs already
          on the job, and for the officers developing them. Guidance from professionals
          who&apos;ve hired, taught, and served — preparation and support, not placement and
          not counseling.
        </p>
      </section>
      <section style={{ paddingTop: 0 }}>
        <div className="cards">
          <article className="card">
            <span className="status">Door one</span>
            <h3>🎯 Set Yourself Up for Success</h3>
            <p>
              The road in, walked in order: how hiring lists and application waves work, the oral
              board and how panels actually score, the resume and application packet, the
              watch-outs that quietly end candidacies, and the inspector career ladder for the
              prevention track.
            </p>
            <p>
              <Link href="/profile/success">Enter the Success section →</Link>
            </p>
          </article>
          <article className="card">
            <span className="status">Door two</span>
            <h3>💚 Mental Health Debriefing</h3>
            <p>
              A quiet corner of support and resources for first responders and the people who
              love them — gathered, plain, and free of selling. If you need help right now,
              start with Help Now.
            </p>
            <p>
              <Link href="/profession/wellbeing/help-now">Help Now →</Link>
            </p>
          </article>
          <article className="card">
            <span className="status">For those already in the field</span>
            <h3>🚒 Driver/Operator</h3>
            <p>
              The apparatus-operator credential — the promotion-track rung of the
              firefighter ladder — has its own desk: what it is, who tests for it,
              and how certification actually happens. Its written bank is in build,
              and the desk says plainly what stands today.
            </p>
            <p>
              <Link href="/cert/driver-operator">Enter the Driver/Operator desk →</Link>
            </p>
          </article>
          <article className="card">
            <span className="status">The free public shelf</span>
            <h3>🧒 The Fire Prevention Division — Start Here</h3>
            <p>
              The Division is the Desk&apos;s free public shelf: Start Here pathways to FEMA
              Independent Study, CERT, CPR, and Stop The Bleed — pointers, not promises; the
              Desk issues no credential here. Kids Corner, the Division&apos;s family room,
              is open there. Nothing on a Division page is ever sold.
            </p>
            <p>
              <Link href="/start-here">Start Here →</Link>
            </p>
          </article>
        </div>
      </section>
      <section style={{ paddingTop: 0 }}>
        <p>
          Chasing a certification first? The <Link href="/#tracks">pathways</Link> map every
          desk — firefighter, inspector, EMT, HazMat — rung by rung.
        </p>
        <div className="card">
          <span className="status">Requests</span>
          <h3>Want to see something added?</h3>
          <p>
            A career topic we haven&apos;t covered, a page you wish existed, more material on a
            stage of the road? Tell us. Requests go into the team&apos;s evolution backlog and
            are reviewed weekly — the good ones become pages.{" "}
            <a href="mailto:HereToHelp@thepreventiondesk.com?subject=Request%3A%20new%20material">
              Request material
            </a>
          </p>
        </div>
        <div className="card" style={{ marginTop: 16 }}>
          <span className="status">We&apos;re here</span>
          <h3>Need an ear?</h3>
          <p>
            The road in is heavy even when it&apos;s going well — the exam, the wait, the
            money, the pressure of carrying this. If you need an ear about the process, write
            to us at{" "}
            <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a>.
            People from this work read it and answer — we&apos;re here as well.
          </p>
        </div>
      </section>
    </>
  );
}
