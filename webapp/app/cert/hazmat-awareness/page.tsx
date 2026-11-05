import type { Metadata } from "next";
import Link from "next/link";
import ProfileDoorLink from "@/components/ProfileDoorLink";
import PracticalsCta from "@/components/PracticalsCta";
import { HazmatMappingNote } from "@/components/HazmatMappingNote";
import TrackCoin from "@/components/TrackCoin";
import CertCover, { coverFor } from "@/components/CertCover";
import TrackBand from "@/components/TrackBand";
import DoorRow from "@/components/DoorRow";
import PreTestSpot from "@/components/PreTestSpot";
import PathwayDevice from "@/components/PathwayDevice";
import { hazmatBankFor } from "@/lib/questions";

/**
 * HazMat Awareness desk (Eric's ruling, Oct 17, 2026).
 * No paid products exist for this desk yet: this page carries no prices, no buy
 * buttons, no sample or practice CTAs, and no bank counts. Its only
 * conversion is the Desk List join. Facts are chapter-level only, per
 * the verified record: Awareness = NFPA 470 Chapter 5 competencies
 * (§5.2), and the DOT Emergency Response Guidebook (ERG) is the
 * Awareness-level responder's reference tool.
 *
 * Q-4 UPDATE (Oct 29, 2026): the desk's cleared question bank has
 * landed in lib/questions (66 items — the cleared set of record), and
 * the desk now carries a practice section + the member practice face
 * it doors to. The Oct 17 posture otherwise stands exactly: still no
 * prices, no buy buttons, no products — practice is member-free
 * content, and the count the practice section prints is the loaded
 * bank's own length, read from the bank, never hardcoded.
 */
export const metadata: Metadata = {
  title: "HazMat Awareness — The Prevention Desk",
  alternates: { canonical: "/cert/hazmat-awareness" },
  openGraph: {
    title: "HazMat Awareness — The Prevention Desk",
    description: "HazMat Awareness under NFPA 470 Chapter 5 — what the credential is, who needs it, and how certification actually happens. The desk is open — Practicals, a Test Day page, and the ERG drill are live.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "HazMat Awareness — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "HazMat Awareness — The Prevention Desk",
    description: "HazMat Awareness under NFPA 470 Chapter 5 — what the credential is, who needs it, and how certification actually happens. The desk is open — Practicals, a Test Day page, and the ERG drill are live.",
    images: ["/og-image.png"],
  },
  description:
    "HazMat Awareness under NFPA 470 Chapter 5 — what the credential is, who needs it, and how certification actually happens. The desk is open — Practicals, a Test Day page, and the ERG drill are live.",
};

export default function HazmatAwarenessPage() {
  return (
    <>
      <div className="hero">
        <PathwayDevice pathway="hazmat" edge="hazaw" />
        <p className="qotd-domain" style={{ color: "#ffd9a0" }}>
          NFPA 470 · Certification dashboard
        </p>
        {/* Picture Plan Item 2 (Oct 30, 2026): the desk's header band (CD Treatment Supply Pack #1 §2) — HazMat's art of record carries it. */}
        <TrackBand desk="hazmat-awareness">
          <h1>HazMat Awareness</h1>
        </TrackBand>
        <p className="lede">
          The first HazMat rung: recognize the problem, protect yourself and the public,
          secure the scene, and get the right help coming. Awareness is where every
          responder&apos;s HazMat training starts.
        </p>
        {/* S-4 (Family Law 5): no adopted emblem cover exists for this
            desk, so the fire coin holds its display slot in the hero. */}
        {coverFor("hazmat-awareness") ? <CertCover slug="hazmat-awareness" /> : <TrackCoin slug="hazmat-awareness" />}
      </div>

      <div className="strip" aria-label="Desk facts">
        <span>Governing standard: NFPA 470</span>
        <span>Awareness competencies: Chapter 5</span>
        <span>Field reference: the DOT Emergency Response Guidebook</span>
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
      <section id="certification">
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
          alongside Firefighter I, Firefighter II, and EMT — academies and departments expect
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

      <HazmatMappingNote />

      <section id="practicals" style={{ paddingTop: 0 }}>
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

      <section id="practice" style={{ paddingTop: 0 }}>
        <h2>❓ Practice questions — the desk&apos;s bank, live</h2>
        <p className="lede" style={{ maxWidth: 680 }}>
          The Awareness question bank is built and loaded:{" "}
          <b>{hazmatBankFor("hazmat-awareness").length} questions</b> written to the NFPA 470
          Chapter 5 competencies and the ERG — every one with a worked explanation and the
          citation behind the answer. Practice runs draw a fresh set from the bank, grade on
          the server, and walk every answer afterward.
        </p>
        <p style={{ marginTop: 14 }}>
          <Link className="btn" href="/cert/hazmat-awareness/practice">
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
      <PreTestSpot certShort="HazMat Awareness" tight />

      <section id="lab" style={{ paddingTop: 0 }}>
        <h2>🧪 Training Lab — hands-on practice</h2>
        <div className="card" style={{ marginTop: 16 }}>
          <h3>Hands-on reps, on the Lab&apos;s engines</h3>
          <p>The Training Lab is the Desk&apos;s hands-on wing — labeling engines, gate circuits, and timed drills. This desk&apos;s own hands-on training runs today in the Practicals section above — the ERG Lookup Drill and the Skill Sheets — and the Lab&apos;s pathways (Firefighter, EMT, and Driver/Operator) train on the same engines: name the part, walk the system, put the call in the right shape.</p>
          <p>
            <b>New on this desk — the HazMat Photo ID Deck (Awareness):</b> placard ID,
            container and marking reads, and ERG guide-number races, drawn from the
            ERG&apos;s own placard table.{" "}
            <Link href="/cert/hazmat-awareness/photo-id">Open the Photo ID Deck →</Link>
          </p>
          <p>
            <b>New on this desk — ERG Chase:</b> Code Chase standing alone, in ERG
            terms — the stem shows a placard, an ID number, or a material name, and
            the chase is finding the guide page against the clock. It stands on this
            shelf beside the ERG Lookup Drill; its chases are in build.{" "}
            <Link href="/cert/hazmat-awareness/erg-chase">Open ERG Chase →</Link>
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
          census item 12's family): the "paid packets are in
          development" section stood here. Removed at gate-off under
          the Completeness Law — the desk presents its finished
          content (Practicals, Test Day, the ERG Lookup Drill, the
          HAZWOPER mapping note). The Awareness packet is staged for
          Eric's accuracy pass; its pass starts the packet build and
          the section returns when packets exist to sell. */}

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
          Awareness is the first HazMat rung. Next:{" "}
          <Link href="/cert/hazmat-operations">HazMat Operations</Link> — the hands-on
          level. On the firefighter ladder it stands beside{" "}
          <Link href="/cert/ff1">Firefighter I</Link> and <Link href="/cert/emt">NREMT EMT</Link>{" "}
          in the recruit stack. While these packets build, the recruit stack&apos;s live rungs
          are open today — the Firefighter I desk is the place to start.
        </p>
      </section>
    </>
  );
}
