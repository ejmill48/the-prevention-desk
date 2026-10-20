import type { Metadata } from "next";
import Link from "next/link";
import ProfileDoorLink from "@/components/ProfileDoorLink";
import PracticalsCta from "@/components/PracticalsCta";

/**
 * HazMat Awareness desk (Eric's ruling, Oct 17, 2026).
 * No paid products exist for this desk yet: this page carries no prices, no buy
 * buttons, no sample or practice CTAs, and no bank counts. Its only
 * conversion is the Desk List join. Facts are chapter-level only, per
 * the verified record: Awareness = NFPA 470 Chapter 5 competencies
 * (§5.2), and the DOT Emergency Response Guidebook (ERG) is the
 * Awareness-level responder's reference tool.
 */
export const metadata: Metadata = {
  title: "HazMat Awareness — The Prevention Desk",
  description:
    "HazMat Awareness under NFPA 470 Chapter 5 — what the credential is, who needs it, and how certification actually happens. The desk is open — Practicals, a Test Day page, and the ERG drill are live; its paid packets are in development.",
};

export default function HazmatAwarenessPage() {
  return (
    <>
      <div className="hero">
        <p className="qotd-domain" style={{ color: "#ffd9a0" }}>
          NFPA 470 · Certification desk — paid packets in development
        </p>
        <h1>HazMat Awareness</h1>
        <p className="lede">
          The first HazMat rung: recognize the problem, protect yourself and the public,
          secure the scene, and get the right help coming. Awareness is where every
          responder&apos;s HazMat training starts.
        </p>
      </div>

      <div className="strip" aria-label="Desk facts">
        <span>Governing standard: NFPA 470</span>
        <span>Awareness competencies: Chapter 5</span>
        <span>Field reference: the DOT Emergency Response Guidebook</span>
        <span>Certification runs through your academy / state process</span>
      </div>

      <section>
        <h2>What this certification is</h2>
        <p className="lede" style={{ maxWidth: 680 }}>
          HazMat Awareness is the entry level of hazardous-materials response. Awareness-level
          personnel are the ones who may witness or discover a release — and whose job is to
          recognize that a HazMat problem exists, protect themselves, isolate the area, deny
          entry, and notify the right responders. Awareness is defensive by design: no
          plugging, no patching, no going in after the product.
        </p>
        <div className="cards" style={{ marginTop: 20 }}>
          <article className="card acc-hazaw">
            <span className="status">The standard</span>
            <h3>NFPA 470, Chapter 5</h3>
            <p>
              The Awareness level is governed by NFPA 470 — its Chapter 5 competencies define
              what an Awareness-level responder must know and be able to do.
            </p>
          </article>
          <article className="card acc-hazaw">
            <span className="status">The reference tool</span>
            <h3>The ERG rides with you</h3>
            <p>
              The DOT Emergency Response Guidebook — the ERG — is the Awareness-level
              responder&apos;s reference tool: identify the material by placard, ID number,
              or name, then read the initial isolation and protective-action distances off
              the guide. It lives in the rig for a reason.
            </p>
          </article>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>Who needs it</h2>
        <p className="lede" style={{ maxWidth: 680 }}>
          Everyone on the firefighter pathway. Awareness is a rung of the recruit stack
          alongside Firefighter 1, Firefighter 2, and EMT — academies and departments expect
          it from the start, because any first-arriving crew can be the one that finds the
          placard. It also reaches into prevention: the awareness-level competencies at
          NFPA 470 §5.2 are an eligibility input for NFPA CFRI.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>How certification actually happens</h2>
        <p className="lede" style={{ maxWidth: 680 }}>
          Plainly: there is <b>no national HazMat ticket to book</b>. No testing company
          sells this seat, and there is no national exam to purchase. HazMat Awareness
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
          Awareness is the knowledge level of HazMat response — but it is not paper-only.
          Awareness has a small, complete practical of its own: in Washington&apos;s SFMO
          model, two stations covering both published skill sheets — HMA 1, recognition,
          identification, and notification, and HMA 2, initiating protective actions —
          performed and evaluator-checked. Your state&apos;s set may differ; the shape —
          demonstrate it, don&apos;t just describe it — does not. Knowing where the line
          sits is itself an Awareness competency: awareness personnel recognize, protect,
          and call — they do not advance on the problem.
        </p>
        <article className="card acc-hazaw" style={{ marginTop: 16 }}>
          <h3>Practicals are live for this desk</h3>
          <p>
            The Desk&apos;s Skill Sheets for HazMat Awareness are built and
            accuracy-passed: both stations, written to their NFPA 470 Chapter 5 JPRs,
            with the official Washington packet named on every sheet — plus the ERG
            Lookup Drill, this desk&apos;s first playable game, and a Test Day page
            that shows exactly how the two stations run.
          </p>
          <p>
            <Link className="btn" href="/cert/hazmat-awareness/test-day">
              See Test Day — how the stations run
            </Link>
          </p>
          <PracticalsCta
            join={
              <p>
                <Link href="/signup?interest=hazmat-awareness">Join free</Link> to open
                the member Skill Sheet and the ERG Lookup Drill.
              </p>
            }
            member={
              <p>
                Members: <Link href="/cert/hazmat-awareness/practicals">open the Skill
                Sheets</Link> — HMA 1 and the ERG Lookup Drill are in your library now;
                PLUS members also get HMA 2.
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
          <p>The Training Lab is the Desk&apos;s hands-on wing — labeling engines, gate circuits, and timed drills. This desk&apos;s own hands-on training runs today in the Practicals section above — the ERG Lookup Drill and the Skill Sheets — and the Lab&apos;s pathways (Firefighter, EMT, and Driver/Operator) train on the same engines: name the part, walk the system, put the call in the right shape.</p>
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
        <article className="card acc-hazaw">
          <span className="status">Paid packets in development</span>
          <h3>HazMat Awareness paid packets — in development</h3>
          <p>
            The paid packets for this desk are being built; there is nothing to buy here
            yet — the Practicals, Test Day page, and ERG Lookup Drill above are live
            today. Joining the Desk List gets you the launch notice the day these packets
            open and first access when
            the banks ship — plus the free Daily Size-Up from the live desks in the
            meantime. The Desk&apos;s HazMat build order: Awareness first, then Operations.
          </p>
          <p style={{ marginTop: 12 }}>
            <Link className="btn" href="/signup?interest=hazmat-awareness">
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
          Awareness is the first HazMat rung. Next:{" "}
          <Link href="/cert/hazmat-operations">HazMat Operations</Link> — the hands-on
          level. On the firefighter ladder it stands beside{" "}
          <Link href="/cert/ff1">Firefighter 1</Link> and <Link href="/cert/emt">NREMT EMT</Link>{" "}
          in the recruit stack. While these packets build, the recruit stack&apos;s live rungs
          are open today — the Firefighter 1 desk is the place to start.
        </p>
      </section>
    </>
  );
}
