import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "The Road In — How Hiring Actually Works",
  alternates: { canonical: "/profile/success/hiring-road" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/profile/success/hiring-road",
    locale: "en_US",
    title: "The Road In — How Hiring Actually Works",
    description: "Fire-service hiring in plain language: eligibility lists, application waves, written testing, CPAT, backgrounds, the oral board — and what to do with the long waits between stages.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Road In — How Hiring Actually Works" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Road In — How Hiring Actually Works",
    description: "Fire-service hiring in plain language: eligibility lists, application waves, written testing, CPAT, backgrounds, the oral board — and what to do with the long waits between stages.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Road In — How Hiring Actually Works" }],
  },
  description:
    "Fire-service hiring in plain language: eligibility lists, application waves, written testing, CPAT, backgrounds, the oral board — and what to do with the long waits between stages.",
};

export default function HiringRoadPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/profession">The Profession</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/profile/success">Set Yourself Up for Success</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">The Road In</span></li>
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
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>🛣️ The Road In — How Hiring Actually Works</h1>
        <p className="lede">
          Fire-service hiring is a process, not an event — a sequence of gates spread over
          months, sometimes more than a year. Nobody&apos;s cousin walks them in. Here is what
          each gate is for, so you can prepare for the thing actually being tested.
        </p>
      </section>
      <section style={{ paddingTop: 0 }}>
        <h2>Lists, exams, and application waves</h2>
        <p>
          Most career departments hire from an <b>eligibility list</b>: candidates who pass the
          written testing are ranked, and the department works down the list as openings occur.
          Lists are built in <b>application waves</b> — a window opens, applications are
          taken, testing runs, a list is certified — and then the window closes, sometimes
          for a year or more. Missing a wave is the most common way candidates lose a year;
          departments post waves on their own sites and jobs boards, and the posting is the
          deadline that matters.
        </p>
        <p>
          The written testing itself varies: some departments write their own or use a
          civil-service exam; many hire through testing services — the National Testing
          Network&apos;s FireTEAM exam is a common one — where you test once and your score
          goes to the departments you select. Either way, the written stage tests reading, basic
          math, mechanical and spatial reasoning, and judgment — aptitude for learning the
          job, not firefighting knowledge. Nobody expects a candidate off the street to know the
          fire code; they expect you to be teachable, careful, and honest.
        </p>
      </section>
      <section style={{ paddingTop: 0 }}>
        <h2>What each stage is actually for</h2>
        <div className="cards">
          <article className="card"><span className="status">Stage</span><h3>Application</h3><p>A completeness and honesty test before it is anything else. Every box answered, every date consistent. More candidacies end on sloppy or inconsistent applications than on any exam — see <Link href="/profile/success/watch-outs">Watch-Outs</Link>.</p><p className="sample-cta"><Link href="/profile/success/hiring-road/application">Go deeper — the Application room →</Link></p></article>
          <article className="card"><span className="status">Stage</span><h3>Written testing</h3><p>Aptitude and judgment, ranked. It builds the list; it does not pick the firefighter. Prepare like a test — because it is one — and remember a strong score buys you position, not the job.</p><p className="sample-cta"><Link href="/profile/success/hiring-road/written-testing">Go deeper — the Written testing room →</Link></p></article>
          <article className="card"><span className="status">Stage</span><h3>Physical (CPAT/PAT)</h3><p>The Candidate Physical Ability Test (or a department&apos;s own physical ability test) proves you can do the physical work under a standard course. It is pass/fail, trainable, and announced well ahead — train for the actual events, not generic fitness.</p><p className="sample-cta"><Link href="/profile/success/hiring-road/physical">Go deeper — the Physical room →</Link></p></article>
          <article className="card"><span className="status">Stage</span><h3>Background investigation</h3><p>An investigator verifies your life: employment, education, driving, finances, references, and your own disclosure packet — checked against what you wrote. The standard is not perfection; it is honesty and a pattern of responsibility. <Link href="/profile/success/resume">The packet page</Link> covers the paperwork.</p><p className="sample-cta"><Link href="/profile/success/hiring-road/background-investigation">Go deeper — the Background room →</Link></p></article>
          <article className="card"><span className="status">Stage</span><h3>Oral board</h3><p>The panel interview — the stage where the department meets the person. What panels score and how to prepare is the whole of the <Link href="/profile/success/interviews">Interviews page</Link>.</p><p className="sample-cta"><Link href="/profile/success/hiring-road/oral-board">Go deeper — the Oral board room →</Link></p></article>
          <article className="card"><span className="status">Stage</span><h3>Conditional offer, academy, probation</h3><p>Offers are usually conditional on medical and, where used, psychological screening. Then the academy — where your certifications and fitness get proven daily — and then probation, typically a year of being evaluated on every shift. The road does not end at the offer; it changes.</p><p className="sample-cta"><Link href="/profile/success/hiring-road/conditional-offer">Go deeper — the Offer, academy &amp; probation room →</Link></p></article>
        </div>
      </section>
      <section style={{ paddingTop: 0 }}>
        <h2>The long middle</h2>
        <p>
          Between the gates there is waiting — weeks of silence while lists sit and
          backgrounds crawl. Two truths about the wait: <b>lists expire</b> (a certified list
          has a life, often one to two years, and when it dies the process restarts), and{" "}
          <b>the waiting time is usable</b>. Candidates who treat the middle as training time
          arrive at the next stage stronger: earn the certifications your target departments
          list (EMT is the most common), keep CPAT fitness, visit stations respectfully, and
          keep your record clean — the background investigator will read this period too.
        </p>
        <p>
          One pattern worth knowing: <b>veterans&apos; preference</b> — many jurisdictions
          add points or preference to qualifying veterans at some stage of scoring. How it
          works, and whether it applies, varies by jurisdiction; your department&apos;s posting
          and civil-service rules are the authority.
        </p>
        <p>
          Next on the road: the{" "}
          <Link href="/profile/success/interviews">oral board</Link> — the stage
          candidates fear most and prepare for least.
        </p>
        <p className="sample-cta">
          <Link href="/profile/success/hiring-road/long-middle">Go deeper — The long middle room →</Link>
        </p>
      </section>
    </>
  );
}
