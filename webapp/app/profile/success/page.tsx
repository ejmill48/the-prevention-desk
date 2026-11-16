import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Set Yourself Up for Success",
  alternates: { canonical: "/profile/success" },
  openGraph: {
    title: "Set Yourself Up for Success",
    description: "The whole road in, in order: hiring lists, the oral board, the resume and packet, watch-outs, and inspector careers — plain-language career guidance for fire-service candidates.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Set Yourself Up for Success" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Set Yourself Up for Success",
    description: "The whole road in, in order: hiring lists, the oral board, the resume and packet, watch-outs, and inspector careers — plain-language career guidance for fire-service candidates.",
    images: ["/og-image.png"],
  },
  description:
    "The whole road in, in order: hiring lists, the oral board, the resume and packet, watch-outs, and inspector careers — plain-language career guidance for fire-service candidates.",
};

export default function SuccessPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
        <Link href="/profession">The Profession</Link> ›{" "}
        <Link href="/profile/success">Set Yourself Up for Success</Link> › <span aria-current="page">Overview</span></p>
      </nav>
      <nav className="tabs" aria-label="Set Yourself Up for Success — pages">
        <Link className="tab" href="/profile/success">Set Up for Success</Link>
        <Link className="tab" href="/profile/success/hiring-road">The Road In</Link>
        <Link className="tab" href="/profile/success/interviews">Interviews</Link>
        <Link className="tab" href="/profile/success/resume">Resume</Link>
        <Link className="tab" href="/profile/success/watch-outs">Watch-Outs</Link>
        <Link className="tab" href="/profile/success/inspector-career">Inspector Careers</Link>
      </nav>
      <section>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>🎯 Set Yourself Up for Success</h1>
        <p className="lede">
          Passing the written exam is one stage of getting this job — not the whole road.
          This section walks the whole road in the order most candidates meet it, in plain
          language, with the parts nobody explains until you&apos;ve already tripped over them.
        </p>
        <div className="strip">
          <span>Certifications</span>
          <span>→ Application</span>
          <span>→ Written testing</span>
          <span>→ Physical (CPAT/PAT)</span>
          <span>→ Oral board</span>
          <span>→ Chief&apos;s interview</span>
          <span>→ Background</span>
          <span>→ Conditional offer (medical/psych where used)</span>
          <span>→ Academy</span>
          <span>→ Probation</span>
        </div>
        <p>
          That is the common pattern. The order and the contents vary by department — some
          run the background before the oral board, some fold stages together, some add steps of
          their own. Always read your department&apos;s own process page; this section teaches
          the pattern so their version makes sense.
        </p>
      </section>
      <section style={{ paddingTop: 0 }}>
        <h2>Where are you?</h2>
        <div className="cards">
          <article className="card">
            <span className="status">Exploring</span>
            <h3>Thinking about the job</h3>
            <p>
              Start with <Link href="/profile/success/hiring-road">The Road In</Link> — how
              hiring actually works, what each stage is for, and what to do with the long waits
              between them.
            </p>
          </article>
          <article className="card">
            <span className="status">In a process now</span>
            <h3>Application in, dates coming</h3>
            <p>
              Go straight to the stage in front of you:{" "}
              <Link href="/profile/success/interviews">Interviews</Link> for the oral board,{" "}
              <Link href="/profile/success/resume">Resume &amp; the Packet</Link> for the
              paperwork, and <Link href="/profile/success/watch-outs">Watch-Outs</Link> before
              the background starts.
            </p>
          </article>
          <article className="card">
            <span className="status">Between processes</span>
            <h3>Waiting on a list, or starting over</h3>
            <p>
              A list expiring or a process ending is normal in this field — careers here are
              built across application waves.{" "}
              <Link href="/profile/success/hiring-road">The Road In</Link> covers the long
              middle and what the time is for.
            </p>
          </article>
        </div>
      </section>
      <section style={{ paddingTop: 0 }}>
        <h2>The pages</h2>
        <div className="cards">
          <article className="card">
            <h3>🚪 Get Hired</h3>
            <p>The hiring run itself: a full practice application judged and corrected field by field, with the Resume Builder and the Background Packet Builder around it.</p>
            <p><Link href="/get-hired">Enter Get Hired →</Link></p>
          </article>
          <article className="card">
            <h3>🛣️ The Road In</h3>
            <p>Lists, civil-service exams, application waves, and what each stage of hiring is actually testing — plus the long middle nobody warns you about.</p>
            <p><Link href="/profile/success/hiring-road">Read The Road In →</Link></p>
          </article>
          <article className="card">
            <h3>🎤 Interviews — the Oral Board</h3>
            <p>What a panel is scoring, an answer structure that works, question families with worked examples, and an original practice set with a self-scoring rubric.</p>
            <p><Link href="/profile/success/interviews">Prepare for the board →</Link></p>
          </article>
          <article className="card">
            <h3>📄 Resume &amp; the Application Packet</h3>
            <p>The fire-service resume by stage, an annotated example, cover letters in the three-paragraph form, and the packet checklist.</p>
            <p><Link href="/profile/success/resume">Build the packet →</Link></p>
          </article>
          <article className="card">
            <h3>⚠️ Watch-Outs</h3>
            <p>The quiet candidacy-enders: social media, driving record, money, substances, appearance, and application-period traps.</p>
            <p><Link href="/profile/success/watch-outs">See the watch-outs →</Link></p>
          </article>
          <article className="card">
            <h3>🔍 Inspector Careers</h3>
            <p>The prevention track: two roads into the bureau, the ladder from inspector to fire marshal, and what bureaus actually hire for.</p>
            <p><Link href="/profile/success/inspector-career">Walk the prevention track →</Link></p>
          </article>
          {/* DRIVER/OPERATOR DOOR (Eric's ruling, Oct 29, 2026:
              "Driver/ operator at working tab.") — the working
              pathway doors to the ONE Driver/Operator desk of
              record at /cert/driver-operator (dual-home rule: this
              card links; the desk's content lives only there). The
              desk is in development by its own ruling — this door
              presents it as it stands: no prices, no products. */}
          <article className="card">
            <h3>🚒 Driver/Operator</h3>
            <p>Already in the field and aiming at the driver&apos;s seat — or holding it? Checking the rig, driving it, positioning it, flowing water: the promotion-track rung of the firefighter ladder has its own desk, built Pumper-first under NFPA 1010.</p>
            <p><Link href="/cert/driver-operator">Visit the Driver/Operator desk →</Link></p>
          </article>
        </div>
        <p>
          The certifications themselves live on the <Link href="/#tracks">pathways</Link> —
          this section is the career around them; the two cross-link, they don&apos;t merge.
        </p>
      </section>
    </>
  );
}
