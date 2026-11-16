import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import QotdSection, { QotdFallback } from "@/components/QotdSection";
import ProfileDoorLink from "@/components/ProfileDoorLink";
import { HazmatMappingNote } from "@/components/HazmatMappingNote";
import StepFaces from "@/components/StepFaces";
import TrackBand from "@/components/TrackBand";
import CertHeadMark from "@/components/CertHeadMark";
import DoorRow from "@/components/DoorRow";
import PreTestSpot from "@/components/PreTestSpot";
import PathwayDevice from "@/components/PathwayDevice";
import HazopsSubjectDecks from "@/components/HazopsSubjectDecks";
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
 *
 * DESK CONFORM — STATICS LIMB (FF-I build sheet, Nov 9, 2026):
 * the desk censused against the sheet's skeleton + its static
 * disposition (6 JPR subjects enter The Exam — §7.2 · §7.3 ·
 * §7.4 · §7.5 · §7.6 · mission-specific §9.2/§9.6, standing
 * inside the bank collapse). One gap cured: Today at the Desk
 * now closes Help, in the [slug] conform's unit form. No
 * Dispatch door seats — Eric's Nov 7, 2026 strike succession
 * governs Help estate-wide (the tutor's home is the floating
 * button + panel). Products stands absent by this desk's own
 * posture (no products exist for it; the Oct 17, 2026
 * ruling). Everything else stood as built; nothing removed.
 *
 * F-1 CONSUMPTION (seat ruling under the delegation, Nov 11,
 * 2026): the A2-02 HazMat Operations subject decks
 * (lib/a2-02-hazops-decks — seven decks, 50 verbatim bank seeds)
 * are consumed on THIS face, beside the practice draw, as the
 * track's drill-by-subject surface (components/HazopsSubjectDecks,
 * #subject-decks in the Practice zone). Access takes the practice
 * draw's shape on this same face: member-free content, checked on
 * the server — a signed-out response carries the deck names and
 * counts and zero card data. QA's Step 12 Finding F-1 closes on
 * QA's served read of the seating.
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
    /* Estate Conform Wave 1 · Face 2 (Nov 15, 2026): the standalone
       dashboard in the homepage language — the .crt scope in
       globals.css carries the Station Palette tokens for this face
       (bands · disclosure doors · cross-door strips), per CD's
       Estate Conform spec. Dress only: content, doors, figures
       and hrefs stand exactly as built. */
    <div className="crt">
      <div className="hero">
        <PathwayDevice pathway="hazmat" edge="hazop" />
        <p className="qotd-domain" style={{ color: "#ffd9a0" }}>
          NFPA 470 · Certification dashboard
        </p>
        {/* Picture Plan Item 2 (Oct 30, 2026): the desk's header band (CD Treatment Supply Pack #1 §2).
            CERT-FACE CONFORM (CD's ONE DOOR ruling + survivor schedule, Nov 14, 2026): the band
            now carries the desk's one hero — the gen-12 thermal plate — and the emblem seats
            small and unframed inside the band beside the name (CertHeadMark, its
            interior-header home). */}
        <TrackBand desk="hazmat-operations">
          <div className="tb-headrow">
            <CertHeadMark slug="hazmat-operations" />
            <h1>HazMat Operations</h1>
          </div>
        </TrackBand>
        <p className="lede">
          The next HazMat rung after Awareness: the level that responds to releases and
          works to control them defensively — and the mission-specific, hands-on work built
          on top of that core.
        </p>
        {/* CERT-FACE CONFORM (Nov 14, 2026): the framed emblem slot
            that stood here is RETIRED — the HazMat Operations
            emblem's homes are the header mark in the band above
            and the product face at full ceremonial size. (The
            slot's prior S-4 note predated the emblem's adoption
            and is discharged.) */}
      </div>

      

      
      

      
      {/* CERT-FACE CONFORM (Nov 14, 2026): the GEN-12 scenic band
          that stood here (the thermal view, placement of record
          Oct 25, 2026) is retired as a stacked element — the plate
          itself survives as the desk's one hero, seated in the
          header band above (TrackBand). Its alt + caption of
          record ride the band entry and the conform's record. */}
      {/* DoorRow (Organization Pass, Oct 21, 2026): the desk door-index
          strip (Oct 19 P2 pattern) for the standalone desks. */}
      <DoorRow
        label="On this dashboard"
        doors={[
          { href: "#exam", label: "The Exam" },
          { href: "#learn", label: "Learn" },
          { href: "#practice-zone", label: "Practice" },
          { href: "#help", label: "Help" },
          { href: "#next", label: "Next on your pathway" },
        ]}
      />
      <section id="exam" className="crt-band" style={{ paddingTop: 26 }}>
        <h2>The Exam</h2>
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>The facts</h3>
        <div className="strip" aria-label="Desk facts">
        <span>Governing standard: NFPA 470</span>
        <span>Lineage: Chapter 7 — the former NFPA 1072 operations content</span>
        <span>Core + mission-specific competencies</span>
        <span>Certification runs through your academy / state process</span>
      </div>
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
      <section id="certification" style={{ paddingTop: 0 }}>
        <p className="lede" style={{ maxWidth: 680 }}>
          HazMat Operations builds directly on Awareness. Operations-level responders go to
          the scene of a release or potential release and respond defensively — protecting
          people, property, and the environment, controlling the spread from a safe
          distance, and setting up the scene for technician-level work. On top of that core
          sit the mission-specific competencies: hands-on assignments a responder is trained
          and assigned to carry out.
        </p>
        <details className="word-plus crt-disclosure">
          <summary style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.15 }}>
            <h3 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>What the Operations bank covers</h3>{" "}
            <span className="wp-mark" aria-hidden="true">+</span>
          </summary>
          <p className="lede" style={{ maxWidth: 680 }}>
                    The Operations question bank is built and loaded:{" "}
                    <b>{hazmatBankFor("hazmat-operations").length} questions</b> written to the NFPA 470
                    operations core and mission-specific competencies — every one with a worked
                    explanation and the citation behind the answer. Practice runs draw a fresh set
                    from the bank, grade on the server, and walk every answer afterward.
                  </p>
          <div className="cards" style={{ marginTop: 16 }}>
                    <article className="card acc-hazop">
                      <h3 style={{ fontSize: "1.05rem" }}>Identify Potential Hazards — NFPA 470 §7.2</h3>
                      <p>
                        Identifying the hazards present — the read the whole response is built on.
                      </p>
                    </article>
                    <article className="card acc-hazop">
                      <h3 style={{ fontSize: "1.05rem" }}>Identify Tactics — NFPA 470 §7.3</h3>
                      <p>
                        Selecting the tactics the identified hazards admit.
                      </p>
                    </article>
                    <article className="card acc-hazop">
                      <h3 style={{ fontSize: "1.05rem" }}>Action Plan Implementation — NFPA 470 §7.4</h3>
                      <p>
                        Implementing the action plan — the operations core.
                      </p>
                    </article>
                    <article className="card acc-hazop">
                      <h3 style={{ fontSize: "1.05rem" }}>Emergency Decontamination — NFPA 470 §7.5</h3>
                      <p>
                        Emergency decon — performed fast, in the right order, inside the plan.
                      </p>
                    </article>
                    <article className="card acc-hazop">
                      <h3 style={{ fontSize: "1.05rem" }}>Progress Evaluation and Reporting — NFPA 470 §7.6</h3>
                      <p>
                        Evaluating progress and reporting — the loop that keeps the plan honest.
                      </p>
                    </article>
                    <article className="card acc-hazop">
                      <h3 style={{ fontSize: "1.05rem" }}>Mission-Specific Competencies — PPE (§9.2) &amp; Product Control (§9.6)</h3>
                      <p>
                        The two mission-specific competencies the bank carries: working in PPE, and
                        product control.
                      </p>
                    </article>
                  </div>
        </details>
      </section>
        <details className="word-plus crt-disclosure">
          <summary style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.15 }}>
            <h3 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>Who needs it</h3>{" "}
            <span className="wp-mark" aria-hidden="true">+</span>
          </summary>
          <p className="lede" style={{ maxWidth: 680 }}>
          Responders moving past the Awareness rung — the firefighter pathway expects it.
          Operations is part of the recruit stack alongside Firefighter I, Firefighter II,
          and EMT, and it is the level most departments require of firefighters who will
          actually work a HazMat scene rather than hold its perimeter.
        </p>
        </details>
        <details className="word-plus crt-disclosure">
          <summary style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.15 }}>
            <h3 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>How certification actually happens</h3>{" "}
            <span className="wp-mark" aria-hidden="true">+</span>
          </summary>
          <p className="lede" style={{ maxWidth: 680 }}>
          Plainly: there is <b>no national HazMat ticket to book</b>. No testing company
          sells this seat, and there is no national exam to purchase. HazMat Operations
          certification happens through an academy, a state fire training system, or an
          IFSAC / Pro Board-accredited process — the same channel that runs your firefighter
          training. Your academy, department training officer, or state fire academy office
          has the schedule.
        </p>
        </details>
        <HazmatMappingNote />
      </section>
      <section id="learn" className="crt-band" style={{ paddingTop: 26 }}>
        <h2>Learn</h2>
      {/* The Step Faces menu (Doors, Not Scrolls — limb 2, Nov 12,
          2026): see app/cert/[slug]/page.tsx for the seating note. */}
        <StepFaces track="hazmat-operations" />
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>The pathway</h3>
      <section style={{ paddingTop: 0 }}>
        <div className="card" style={{ marginTop: 16 }}>
          <h3>Class C-13 — HazMat Operations Understanding</h3>
          <p>
            The rung&apos;s teaching seat — one class teaches all six subjects above.
          </p>
          <p className="cite">Named on this pathway — its class face lands in the Lesson Flow rollout.</p>
        </div>
      </section>
      </section>
      <section id="practice-zone" className="crt-band" style={{ paddingTop: 26 }}>
        <h2>Practice</h2>
<section id="practicals" style={{ paddingTop: 0 }}>
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>
          <span aria-hidden="true">🧰</span> Practicals — the hands-on half
        </h3>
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
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>❓ Practice questions — the desk&apos;s bank, live</h3>
        <p style={{ marginTop: 14 }}>
          <Link className="btn" href="/cert/hazmat-operations/practice">
            Start a practice run
          </Link>{" "}
          — free with a Desk account.
        </p>
      </section>
      {/* F-1 consumption (seat ruling under the delegation, Nov 11,
          2026): the A2-02 subject decks seat beside the practice
          draw as the track's drill-by-subject surface. The gate
          runs on the server inside Suspense, on the practice
          face's own pattern — the rest of this dashboard stays
          static, and a signed-out response carries names + counts
          and zero card data. */}
      <section id="subject-decks" style={{ paddingTop: 0 }}>
        <Suspense
          fallback={
            <p className="lede">Hold on — checking your access; the decks open next.</p>
          }
        >
          <HazopsSubjectDecks />
        </Suspense>
      </section>
      {/* Pre-test spot (Eric's direction, Nov 2, 2026, 07:41 PST):
          a pre-test behind each certification door, alongside the
          material taught — placement only, still completing; the
          shared component carries the one form. It sits directly
          after this desk's bank section (#practice). Pre-Test Step
          build (Nov 11, 2026): the seat now passes the desk's
          track, and the spot renders the working step
          (lib/pretest.ts); the result doors to this desk's
          practice run. */}
      <PreTestSpot
        certShort="HazMat Operations"
        tight
        track="hazmat-operations"
        nextHref="/cert/hazmat-operations/practice"
        nextLabel="Start a practice run"
      />
      <section id="lab" style={{ paddingTop: 0 }}>
        <details className="word-plus crt-disclosure">
          <summary style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.15 }}>
            <h3 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>🧪 Training Lab — hands-on practice</h3>{" "}
            <span className="wp-mark" aria-hidden="true">+</span>
          </summary>
          <p style={{ margin: "10px 0 0", maxWidth: 720 }}>Hands-on reps, on the Lab&apos;s engines</p>
        <div className="card" style={{ marginTop: 16 }}>
          
          <p>The Training Lab is the Desk&apos;s hands-on wing — labeling engines, gate circuits, and timed drills. This desk&apos;s hands-on half is the Practicals program above; the Lab&apos;s pathways (Firefighter, EMT, and Driver/Operator) train on the same engines: name the part, walk the system, put the call in the right shape.</p>
          <p>
            <b>New on this desk — the HazMat Photo ID Deck (Operations):</b> the full
            placard table, container and marking reads with route conflicts, and the
            wider ERG guide races.{" "}
          </p>
          <p>
<Link className="doorlink" href="/lab">The HazMat room in the Lab — reached from your pathway at its moment →</Link>
          </p>
        </div>
        </details>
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
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>⏱ Ten minutes or less — a complete session</h3>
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
      </section>
      <section id="help" className="crt-band" style={{ paddingTop: 26 }}>
        <h2>Help</h2>
      {/* Edition-checker door (Run #35, Oct 26, 2026): the checker's
          NAMED HOME is every cert desk — this standalone desk carries
          the same line as the [slug] desks, beneath its DoorRow. */}
      <Link className="crt-strip" href="/edition-checker">
        📅 Is this edition current? Check the edition your exam keys to →
      </Link>
      {/* Code Watch door (QA-06, Oct 26, 2026): the Watch's NAMED
          HOME rides the checker door's line on every cert desk —
          this standalone desk carries the same line as the [slug]
          desks, beneath its checker door. */}
      <Link className="crt-strip" href="/code-watch">
        📰 The Code Watch — exam and code changes, dated as they land →
      </Link>
      {/* Desk Conform — statics limb (FF-I build sheet, Nov 9,
          2026): Today at the Desk closes Help, as on the [slug]
          desks — the live highlight stands open, last in the
          subject. No Dispatch door seats here: Eric's Nov 7,
          2026 strike succession governs (the tutor's home is
          the floating button + panel). */}
      <section style={{ paddingTop: 0 }}>
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>Today at the Desk</h3>
        <Suspense fallback={<QotdFallback />}>
          <QotdSection />
        </Suspense>
      </section>
      </section>
<section id="next" className="crt-band" style={{ paddingTop: 0 }}>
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
    </div>
  );
}
