import type { Metadata } from "next";
import Link from "next/link";
import ProfileDoorLink from "@/components/ProfileDoorLink";
import PracticalsCta from "@/components/PracticalsCta";

/**
 * HazMat Operations desk — IN DEVELOPMENT (Eric's ruling, Oct 17, 2026).
 * No products exist for this desk: this page carries no prices, no buy
 * buttons, no sample or practice CTAs, and no bank counts. Its only
 * conversion is the Desk List join. Facts are chapter-level only, per
 * the verified record: Operations = operations core competencies plus
 * mission-specific competencies (NFPA 470) — Chapter 7 lineage, the
 * former NFPA 1072 operations content.
 */
export const metadata: Metadata = {
  title: "HazMat Operations — The Prevention Desk",
  description:
    "HazMat Operations under NFPA 470 — operations core competencies plus mission-specific competencies (Chapter 7 lineage, the former NFPA 1072 operations content). What the credential is, who needs it, and how certification actually happens. The desk is open; its paid packets are in development.",
};

export default function HazmatOperationsPage() {
  return (
    <>
      <div className="hero">
        <p className="qotd-domain" style={{ color: "#ffd9a0" }}>
          NFPA 470 · Certification desk — paid packets in development
        </p>
        <h1>HazMat Operations</h1>
        <p className="lede">
          The next HazMat rung after Awareness: the level that responds to releases and
          works to control them defensively — and the mission-specific, hands-on work built
          on top of that core.
        </p>
      </div>

      <div className="strip" aria-label="Desk facts">
        <span>Governing standard: NFPA 470</span>
        <span>Lineage: Chapter 7 — the former NFPA 1072 operations content</span>
        <span>Core + mission-specific competencies</span>
        <span>Certification runs through your academy / state process</span>
      </div>

      <section>
        <h2>What this certification is</h2>
        <p className="lede" style={{ maxWidth: 680 }}>
          HazMat Operations builds directly on Awareness. Operations-level responders go to
          the scene of a release or potential release and respond defensively — protecting
          people, property, and the environment, controlling the spread from a safe
          distance, and setting up the scene for technician-level work. On top of that core
          sit the mission-specific competencies: hands-on assignments a responder is trained
          and assigned to carry out.
        </p>
        <div className="cards" style={{ marginTop: 20 }}>
          <article className="card acc-hazop">
            <span className="status">The standard</span>
            <h3>NFPA 470 — core + mission-specific</h3>
            <p>
              The Operations level is governed by NFPA 470 — operations core competencies
              plus mission-specific competencies (NFPA 470) define the level and the
              specialized work layered on top of it. The content carries a Chapter 7
              lineage: it is the former NFPA 1072 operations material, consolidated into
              NFPA 470.
            </p>
          </article>
          <article className="card acc-hazop">
            <span className="status">The step up</span>
            <h3>From recognize to respond</h3>
            <p>
              Awareness recognizes and calls. Operations responds: size up the incident,
              choose protective actions, work in PPE, run decontamination support, and
              control the problem defensively until it is resolved or handed up.
            </p>
          </article>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>Who needs it</h2>
        <p className="lede" style={{ maxWidth: 680 }}>
          Responders moving past the Awareness rung — the firefighter pathway expects it.
          Operations is part of the recruit stack alongside Firefighter 1, Firefighter 2,
          and EMT, and it is the level most departments require of firefighters who will
          actually work a HazMat scene rather than hold its perimeter.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>How certification actually happens</h2>
        <p className="lede" style={{ maxWidth: 680 }}>
          Plainly: there is <b>no national HazMat ticket to book</b>. No testing company
          sells this seat, and there is no national exam to purchase. HazMat Operations
          certification happens through an academy, a state fire training system, or an
          IFSAC / Pro Board-accredited process — the same channel that runs your firefighter
          training. Your academy, department training officer, or state fire academy office
          has the schedule.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>
          <span aria-hidden="true">🧰</span> Practicals — the hands-on half
        </h2>
        <p className="lede" style={{ maxWidth: 680 }}>
          Operations is where HazMat gets a real practical evaluation: performed skills
          stations under an evaluator&apos;s checklist — donning and working in PPE,
          setting up and running decontamination, defensive product-control evolutions —
          scored against the NFPA 470 job performance requirements. How a real
          evaluation runs, in Washington&apos;s SFMO model: three stations, drawing five
          to seven scored sheets from a 12-sheet bank (HMO 1–12, across scenario,
          analysis, and operations categories), graded per-step Pass/Fail with Stop
          Safety fields. The written exam is only half of this credential; the stations
          are the half that ends evaluations early when a critical step is missed.
        </p>
        <article className="card acc-hazop" style={{ marginTop: 16 }}>
          <span className="badge">In development</span>
          <h3>Skill Sheets — in development</h3>
          <p>
            The Desk is building Skill Sheets for this credential: station-by-station
            objectives, the evaluator&apos;s step sequence, the critical-fail traps,
            and a self-scoring rubric to rehearse against before skills day. They ship
            only after the same accuracy review as our question banks.
          </p>
          <PracticalsCta
            join={
              <p>
                <Link href="/signup?interest=hazmat-operations">Join the Desk List</Link>{" "}
                for the launch notice.
              </p>
            }
            member={
              <p>
                Members: Skill Sheets open in your library first — you are already on
                the list. Watch <Link href="/profile">your library</Link> for launch
                day.
              </p>
            }
          />
        </article>
        <p style={{ marginTop: 14 }}>
          Every desk&apos;s hands-on half, gathered in one place:{" "}
          <Link href="/practicals">Open the Practicals hub →</Link>
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>🧪 Training Lab — hands-on practice</h2>
        <div className="card" style={{ marginTop: 16 }}>
          <h3>Hands-on reps, on the Lab&apos;s engines</h3>
          <p>The Training Lab is the Desk&apos;s hands-on wing — labeling engines, gate circuits, and timed drills. This desk&apos;s hands-on half is the Practicals program above; the Lab&apos;s pathways (Firefighter, EMT, and Driver/Operator) train on the same engines: name the part, walk the system, put the call in the right shape.</p>
          <p>
            <Link href="/lab">Open the Training Lab →</Link>
          </p>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>🎓 Ask the Desk — the Desk&apos;s tutor</h2>
        <div className="card" style={{ marginTop: 16 }}>
          <h3>Stuck on why an answer is right?</h3>
          <p>
            <b>Ask the Desk</b> teaches only from the Desk&apos;s own questions, guides, and
            glossary, shows the code section behind every answer, and re-reads your Desk
            Check after each run. Free members get a taste; packet owners get a tutor for
            their exam; PLUS gets the full coach.
          </p>
          <p>
            <ProfileDoorLink className="btn" href="/profile#ask-the-desk">
              Ask the Desk →
            </ProfileDoorLink>
          </p>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>The paid packets are in development</h2>
        <article className="card acc-hazop">
          <span className="status">Paid packets in development</span>
          <h3>HazMat Operations paid packets — in development</h3>
          <p>
            The paid packets for this desk are being built; there is nothing to buy here
            yet. Joining the Desk List gets you the launch notice the day these packets
            open and first access when the banks ship — plus the free Daily Size-Up
            from the live desks in the meantime. The Desk&apos;s HazMat build order:
            the Awareness packets open first; these follow.
          </p>
          <p style={{ marginTop: 12 }}>
            <Link className="btn" href="/signup?interest=hazmat-operations">
              Join the Desk List
            </Link>
          </p>
        </article>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>⏱ Ten minutes or less — a complete session</h2>
        <div className="cards" style={{ marginTop: 16 }}>
          <article className="card">
            <h3>❓ The Daily Size-Up — about 2 minutes</h3>
            <p>
              One question, the why, and the citation.{" "}
              <Link href="/qotd">Answer today&apos;s Daily Size-Up →</Link>
            </p>
          </article>
          <article className="card">
            <h3>🎮 The 10-question sprint — about 5 minutes</h3>
            <p>
              Ten questions from the Desk&apos;s banks in the Mini-Exam — a complete session
              between calls. The games live in the Desk app.{" "}
              <a href="/app/">Start the 10-question sprint — in the Desk app →</a>
            </p>
          </article>
          <article className="card">
            <h3>🃏 Due cards — your Second Look — a few minutes</h3>
            <p>
              The questions you missed, brought back until you own them.{" "}
              <Link href="/profile">Review your due cards →</Link>
            </p>
          </article>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>Next on your pathway</h2>
        <p className="lede" style={{ maxWidth: 680 }}>
          Operations completes the HazMat rungs of the recruit stack. It stands beside{" "}
          <Link href="/cert/ff1">Firefighter 1</Link> and{" "}
          <Link href="/cert/ff2">Firefighter 2</Link> on the Firefighter Pathway — and
          behind it, <Link href="/cert/hazmat-awareness">HazMat Awareness</Link> is the
          rung it builds on. While these packets build, the recruit stack&apos;s live rungs
          are open today — Firefighter 1 and Firefighter 2 are the places to start.
        </p>
      </section>
    </>
  );
}
