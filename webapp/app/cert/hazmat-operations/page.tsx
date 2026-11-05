import type { Metadata } from "next";
import Link from "next/link";
import ProfileDoorLink from "@/components/ProfileDoorLink";
import { HazmatMappingNote } from "@/components/HazmatMappingNote";
import TrackCoin from "@/components/TrackCoin";
import CertCover, { coverFor } from "@/components/CertCover";
import TrackBand from "@/components/TrackBand";
import DoorRow from "@/components/DoorRow";
import PreTestSpot from "@/components/PreTestSpot";
import { ScenicBand } from "@/components/ScenicBand";
import PathwayDevice from "@/components/PathwayDevice";
import { hazmatBankFor } from "@/lib/questions";

/**
 * HazMat Operations desk — IN DEVELOPMENT (Eric's ruling, Oct 17, 2026).
 * No products exist for this desk: this page carries no prices, no buy
 * buttons, no sample or practice CTAs, and no bank counts. Its only
 * conversion is the Desk List join. Facts are chapter-level only, per
 * the verified record: Operations = operations core competencies plus
 * mission-specific competencies (NFPA 470) — Chapter 7 lineage, the
 * former NFPA 1072 operations content.
 *
 * Q-4 UPDATE (Oct 29, 2026): the desk's cleared question bank has
 * landed in lib/questions (50 items — the cleared set of record), and
 * the desk now carries a practice section + the member practice face
 * it doors to. The Oct 17 posture otherwise stands exactly: still no
 * prices, no buy buttons, no products — practice is member-free
 * content, and the count the practice section prints is the loaded
 * bank's own length, read from the bank, never hardcoded.
 */
export const metadata: Metadata = {
  title: "HazMat Operations — The Prevention Desk",
  alternates: { canonical: "/cert/hazmat-operations" },
  openGraph: {
    title: "HazMat Operations — The Prevention Desk",
    description: "HazMat Operations under NFPA 470 — operations core competencies plus mission-specific competencies (Chapter 7 lineage, the former NFPA 1072 operations content). What the credential is, who needs it, and how certification actually happens. The desk is open.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "HazMat Operations — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "HazMat Operations — The Prevention Desk",
    description: "HazMat Operations under NFPA 470 — operations core competencies plus mission-specific competencies (Chapter 7 lineage, the former NFPA 1072 operations content). What the credential is, who needs it, and how certification actually happens. The desk is open.",
    images: ["/og-image.png"],
  },
  description:
    "HazMat Operations under NFPA 470 — operations core competencies plus mission-specific competencies (Chapter 7 lineage, the former NFPA 1072 operations content). What the credential is, who needs it, and how certification actually happens. The desk is open.",
};

export default function HazmatOperationsPage() {
  return (
    <>
      <div className="hero">
        <PathwayDevice pathway="hazmat" edge="hazop" />
        <p className="qotd-domain" style={{ color: "#ffd9a0" }}>
          NFPA 470 · Certification dashboard
        </p>
        {/* Picture Plan Item 2 (Oct 30, 2026): the desk's header band (CD Treatment Supply Pack #1 §2) — HazMat's art of record carries it. */}
        <TrackBand desk="hazmat-operations">
          <h1>HazMat Operations</h1>
        </TrackBand>
        <p className="lede">
          The next HazMat rung after Awareness: the level that responds to releases and
          works to control them defensively — and the mission-specific, hands-on work built
          on top of that core.
        </p>
        {/* S-4 (Family Law 5): no adopted emblem cover exists for this
            desk, so the fire coin holds its display slot in the hero. */}
        {coverFor("hazmat-operations") ? <CertCover slug="hazmat-operations" /> : <TrackCoin slug="hazmat-operations" />}
      </div>

      <div className="strip" aria-label="Desk facts">
        <span>Governing standard: NFPA 470</span>
        <span>Lineage: Chapter 7 — the former NFPA 1072 operations content</span>
        <span>Core + mission-specific competencies</span>
        <span>Certification runs through your academy / state process</span>
      </div>

      {/* DoorRow (Organization Pass, Oct 21, 2026): the desk door-index
          strip (Oct 19 P2 pattern) for the standalone desks. */}
      <DoorRow
        label="On this dashboard"
        doors={[
          { href: "#certification", label: "The certification" },
          { href: "#practice", label: "Practice questions" },
          { href: "#pretest", label: "Pre-test" },
          { href: "#practicals", label: "Practicals" },
          { href: "#lab", label: "Training Lab" },
          { href: "#dispatch", label: "Ask the Desk" },
          { href: "#next", label: "Next on your pathway" },
        ]}
      />
      {/* Edition-checker door (Run #35, Oct 26, 2026): the checker's
          NAMED HOME is every cert desk — this standalone desk carries
          the same line as the [slug] desks, beneath its DoorRow. */}
      <p style={{ margin: "2px 0 0" }}>
        <Link className="doorlink" href="/edition-checker">
          📅 Is this edition current? Check the edition your exam keys to →
        </Link>
      </p>

      {/* Code Watch door (QA-06, Oct 26, 2026): the Watch's NAMED
          HOME rides the checker door's line on every cert desk —
          this standalone desk carries the same line as the [slug]
          desks, beneath its checker door. */}
      <p style={{ margin: "2px 0 0" }}>
        <Link className="doorlink" href="/code-watch">
          📰 The Code Watch — exam and code changes, dated as they land →
        </Link>
      </p>
      {/* GEN-12 scenic band (placement of record, Oct 25, 2026): the
          thermal view — reconnaissance reads heat before eyes can. */}
      <ScenicBand
        plate="g12-06-thermal"
        alt="A thermal imaging view: a doorway blooming white and amber with heat, and a firefighter in turnout gear and SCBA kneeling at the threshold, seen from behind."
        caption="Through the camera: heat reads before eyes can. Thermal imaging is part of the HazMat size-up."
      />
      <section id="certification">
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
          Operations is part of the recruit stack alongside Firefighter I, Firefighter II,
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

      <HazmatMappingNote />

      <section id="practicals" style={{ paddingTop: 0 }}>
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
        {/* LAUNCH STATE (Gate-Off Readiness Ledger, Oct 26, 2026;
            census item 12): the Skill Sheets "in development" card
            stood here. Removed at gate-off — the practicals section
            presents how the real evaluation runs, which is finished
            content; the Sheets return when they exist. */}
        <p style={{ marginTop: 14 }}>
          Every desk&apos;s hands-on half, gathered in one place:{" "}
          <Link href="/practicals">Open the Practicals hub →</Link>
        </p>
      </section>

      <section id="practice" style={{ paddingTop: 0 }}>
        <h2>❓ Practice questions — the desk&apos;s bank, live</h2>
        <p className="lede" style={{ maxWidth: 680 }}>
          The Operations question bank is built and loaded:{" "}
          <b>{hazmatBankFor("hazmat-operations").length} questions</b> written to the NFPA 470
          operations core and mission-specific competencies — every one with a worked
          explanation and the citation behind the answer. Practice runs draw a fresh set
          from the bank, grade on the server, and walk every answer afterward.
        </p>
        <p style={{ marginTop: 14 }}>
          <Link className="btn" href="/cert/hazmat-operations/practice">
            Start a practice run
          </Link>{" "}
          — free with a Desk account.
        </p>
      </section>

      {/* Pre-test spot (Eric's direction, Nov 2, 2026, 07:41 PST):
          a pre-test behind each certification door, alongside the
          material taught — placement only, still completing; the
          shared component carries the one form. It sits directly
          after this desk's bank section (#practice). */}
      <PreTestSpot certShort="HazMat Operations" tight />

      <section id="lab" style={{ paddingTop: 0 }}>
        <h2>🧪 Training Lab — hands-on practice</h2>
        <div className="card" style={{ marginTop: 16 }}>
          <h3>Hands-on reps, on the Lab&apos;s engines</h3>
          <p>The Training Lab is the Desk&apos;s hands-on wing — labeling engines, gate circuits, and timed drills. This desk&apos;s hands-on half is the Practicals program above; the Lab&apos;s pathways (Firefighter, EMT, and Driver/Operator) train on the same engines: name the part, walk the system, put the call in the right shape.</p>
          <p>
            <b>New on this desk — the HazMat Photo ID Deck (Operations):</b> the full
            placard table, container and marking reads with route conflicts, and the
            wider ERG guide races.{" "}
            <Link href="/cert/hazmat-operations/photo-id">Open the Photo ID Deck →</Link>
          </p>
          <p>
            <Link href="/lab">Open the Training Lab →</Link>
          </p>
        </div>
      </section>

      <section id="dispatch" style={{ paddingTop: 0 }}>
        <h2>🎓 Talk to Dispatch — the Desk&apos;s tutor</h2>
        <div className="card" style={{ marginTop: 16 }}>
          {/* R-3 EXTENSION CONFORM (Oct 29, 2026): Eric's removal
              order ("Get rid of the talking to dispatch", 20:39
              PDT) reads estate-wide (Main's R-3 scope extension,
              21:12 PDT). The printed tutor pitch that stood in
              this card — the "teaches only from…" prose + the
              tier sentence, hook line included — is OFF,
              entirely, the same cure as the homepage unit
              (components/TutorDemo.tsx, Charge 2's landing).
              What remains is the Dispatch DOOR and the honest
              state line in the stand-up face's own words; this
              desk's tutor-scope fact (joins at the corpus
              re-pin) rides in the state line. The paragraph's
              bank-state clause ("bank is live, practice above")
              is the desk's own state, printed by its practice
              sections — not carried here. The door below is
              untouched. */}
          <p>
            Talk to Dispatch is still completing — the tutor stays dark until
            the Launch Sitting, and opens on its proving record. This
            desk&apos;s tutor scope joins with the tutor corpus&apos;s next
            re-pin.
          </p>
          <p>
            <ProfileDoorLink className="btn" href="/profile#ask-the-desk">
              Talk to Dispatch →
            </ProfileDoorLink>
          </p>
        </div>
      </section>

      {/* LAUNCH STATE (Gate-Off Readiness Ledger, Oct 26, 2026;
          census item 12): the "paid packets are in development"
          section stood here. Removed at gate-off under the
          Completeness Law — the desk presents its finished content
          (credential facts, the HAZWOPER mapping note, practicals).
          The packets are a TAP→FINISH: Eric's accuracy pass on the
          staged Operations packet starts their build, and the
          section returns when packets exist to sell. Recorded
          judgment call: the census offered FINISH-or-hide-the-door;
          the desk-stays form was taken because the desk's remaining
          content is finished and real — the seat may reverse it to
          the literal door-hide with one route guard. */}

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

      <section id="next" style={{ paddingTop: 0 }}>
        <h2>Next on your pathway</h2>
        <p className="lede" style={{ maxWidth: 680 }}>
          Operations builds on HazMat Awareness, and HazMat Technician follows it — the ladder
          continues past Operations. It stands beside{" "}
          <Link href="/cert/ff1">Firefighter I</Link> and{" "}
          <Link href="/cert/ff2">Firefighter II</Link> on the Firefighter Pathway — and
          behind it, <Link href="/cert/hazmat-awareness">HazMat Awareness</Link> is the
          rung it builds on. While these packets build, the recruit stack&apos;s live rungs
          are open today — Firefighter I and Firefighter II are the places to start.
        </p>
      </section>
    </>
  );
}
