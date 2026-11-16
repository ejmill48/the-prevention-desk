import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import QotdSection, { QotdFallback } from "@/components/QotdSection";
import ProfileDoorLink from "@/components/ProfileDoorLink";
import PracticalsCta from "@/components/PracticalsCta";
import { HazmatMappingNote } from "@/components/HazmatMappingNote";
import TrackCoin from "@/components/TrackCoin";
import StepFaces from "@/components/StepFaces";
import CertCover, { coverFor } from "@/components/CertCover";
import TrackBand from "@/components/TrackBand";
import DoorRow from "@/components/DoorRow";
import PreTestSpot from "@/components/PreTestSpot";
import PathwayDevice from "@/components/PathwayDevice";
import { hazmatBankFor } from "@/lib/questions";
import { packageHref, packagesForDesk } from "@/lib/training-packages";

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
 *
 * DESK CONFORM — STATICS LIMB (FF-I build sheet, Nov 9, 2026):
 * the desk censused against the sheet's skeleton + its static
 * disposition (3 JPR subjects enter The Exam — §5.2 · §5.3 ·
 * §5.4, standing inside the bank collapse). One gap cured:
 * Today at the Desk now closes Help, in the [slug] conform's
 * unit form. No Dispatch door seats — Eric's Nov 7, 2026
 * strike succession governs Help estate-wide (the tutor's
 * home is the floating button + panel). Products stands
 * absent by this desk's own posture (no products exist for
 * it; the Oct 17, 2026 ruling). Everything else stood as
 * built; nothing was removed.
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
    /* Estate Conform Wave 1 · Face 2 (Nov 15, 2026): the standalone
       dashboard in the homepage language — the .crt scope in
       globals.css carries the Station Palette tokens for this face
       (bands · disclosure doors · cross-door strips), per CD's
       Estate Conform spec. Dress only: content, doors, figures
       and hrefs stand exactly as built. */
    <div className="crt">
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
        <span>Awareness competencies: Chapter 5</span>
        <span>Field reference: the DOT Emergency Response Guidebook</span>
        <span>Certification runs through your academy / state process</span>
      </div>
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
      <section id="certification" style={{ paddingTop: 0 }}>
        <p className="lede" style={{ maxWidth: 680 }}>
          HazMat Awareness is the entry level of hazardous-materials response. Awareness-level
          personnel are the ones who may witness or discover a release — and whose job is to
          recognize that a HazMat problem exists, protect themselves, isolate the area, deny
          entry, and notify the right responders. Awareness is defensive by design: no
          plugging, no patching, no going in after the product.
        </p>
        <details className="word-plus crt-disclosure">
          <summary style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.15 }}>
            <h3 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>What the Awareness bank covers</h3>{" "}
            <span className="wp-mark" aria-hidden="true">+</span>
          </summary>
          <p className="lede" style={{ maxWidth: 680 }}>
                    The Awareness question bank is built and loaded:{" "}
                    <b>{hazmatBankFor("hazmat-awareness").length} questions</b> written to the NFPA 470
                    Chapter 5 competencies and the ERG — every one with a worked explanation and the
                    citation behind the answer. Practice runs draw a fresh set from the bank, grade on
                    the server, and walk every answer afterward.
                  </p>
          <div className="cards" style={{ marginTop: 16 }}>
                    <article className="card acc-hazaw">
                      <h3 style={{ fontSize: "1.05rem" }}>Recognition and Identification — NFPA 470 §5.2</h3>
                      <p>
                        Recognizing hazmat presence — hazard classes, placards and markings, the 704
                        system, shipping papers and SDS, container shapes — and collecting hazard
                        information with the ERG.
                      </p>
                    </article>
                    <article className="card acc-hazaw">
                      <h3 style={{ fontSize: "1.05rem" }}>Initiate Protective Actions — NFPA 470 §5.3</h3>
                      <p>
                        Isolating the hazard area and starting protective actions inside the
                        Awareness fence.
                      </p>
                    </article>
                    <article className="card acc-hazaw">
                      <h3 style={{ fontSize: "1.05rem" }}>Notification — NFPA 470 §5.4</h3>
                      <p>
                        Initiating the notification process — the right call, with the right
                        information, in the right order.
                      </p>
                    </article>
                  </div>
                  <p className="cite" style={{ marginTop: 12, maxWidth: 680 }}>
                    Awareness scope and limitations (§5.1) — what Awareness personnel do, and where
                    their authority stops — is carried inside the first two subjects, as the
                    standard seats it.
                  </p>
        </details>
      </section>
        <details className="word-plus crt-disclosure">
          <summary style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.15 }}>
            <h3 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>Who needs it</h3>{" "}
            <span className="wp-mark" aria-hidden="true">+</span>
          </summary>
          <p className="lede" style={{ maxWidth: 680 }}>
          Everyone on the firefighter pathway. Awareness is a rung of the recruit stack
          alongside Firefighter I, Firefighter II, and EMT — academies and departments expect
          it from the start, because any first-arriving crew can be the one that finds the
          placard. It also reaches into prevention: the awareness-level competencies at
          NFPA 470 §5.2 are an eligibility input for NFPA CFRI.
        </p>
        </details>
        <details className="word-plus crt-disclosure">
          <summary style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.15 }}>
            <h3 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>How certification actually happens</h3>{" "}
            <span className="wp-mark" aria-hidden="true">+</span>
          </summary>
          <p className="lede" style={{ maxWidth: 680 }}>
          Plainly: there is <b>no national HazMat ticket to book</b>. No testing company
          sells this seat, and there is no national exam to purchase. HazMat Awareness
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
        <StepFaces track="hazmat-awareness" />
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>Start here</h3>
{/* Step 0 door (Intro 9, Nov 5, 2026): the AWR-160 bridge
          seats as Step 0 on its path face (Source-Pin Pack —
          Intro 9 §2, the seating of record): the Desk's own
          orientation teaching for TEEX's course, ending at the
          crossing to TEEX's door. The bridge face itself is a
          member face in the intro family's form (it gates at
          its own shell, like its siblings); this door is the
          public desk's pointer to it, in the desk's own door
          idiom. Every clause below is the unit's own laid-out
          content (its honest center + TEEX's fence, verbatim). */}
      <section id="bridge" style={{ paddingTop: 0 }}>
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>
          <span aria-hidden="true">🌉</span> Step 0 — the bridge to AWR-160
        </h3>
        <p className="lede" style={{ maxWidth: 680 }}>
          Some credentials the Desk prepares you for; this one it walks you to.{" "}
          <b>AWR-160 — WMD/Terrorism Awareness for Emergency Responders</b> — is
          TEEX&apos;s course, federally funded, free to take, and it certifies
          awareness-level competence against NFPA 470 (2022) Chapter 5 — the same
          chapter this desk&apos;s own HazMat Awareness line teaches toward.
        </p>
        <article className="card acc-hazaw" style={{ marginTop: 16 }}>
          <h3>The bridge — a session of about 15 minutes</h3>
          <p>
            The bridge is short and honest: what the course is, what
            &quot;awareness&quot; does and does not make you, how the eight hours
            actually run, and how to arrive ready. And TEEX&apos;s own fence,
            carried whole: awareness-level training does not certify a responder
            to perform ongoing operations at an incident.
          </p>
          <p>
            <Link className="btn" href="/cert/hazmat-awareness/intro-9">
              Open the bridge →
            </Link>
          </p>
        </article>
      </section>
{/* Training Library package door (Package Machinery — Form 1
          build, Nov 11, 2026): the desk's packages seat at the
          Learn step as their conversions land, read from the
          package registry (lib/training-packages.ts) — the door
          exists because a package is seated, and its counts are
          the package's own, read from its data, never
          hardcoded. Package 1 is the first seat estate-wide. */}
      {packagesForDesk("hazmat-awareness").map((pkg) => (
        <section key={pkg.id} id={`package-${pkg.number}`} style={{ paddingTop: 0 }}>
          <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>
            <span aria-hidden="true">📚</span> Step {pkg.number} — the Training Library package
          </h3>
          <p className="lede" style={{ maxWidth: 680 }}>
            The Desk&apos;s own teaching for the Awareness job, in the Training
            Library&apos;s nine-part lesson form — overview, keyed vocabulary,
            flashcards, practice, the draw accounting, a job scenario, instructor
            feedback, the common mistakes, and the source verification, worked in
            the package&apos;s own order.
          </p>
          <article className="card acc-hazaw" style={{ marginTop: 16 }}>
            <h3>
              Package {pkg.number} — {pkg.title}
            </h3>
            <p>
              Nine parts: the overview · {pkg.parts.vocabulary.length} keyed
              vocabulary entries · {pkg.parts.flashcards.length} flashcards ·{" "}
              {pkg.parts.questions.length} practice questions, graded on the
              server · the draw accounting · the scenario, “
              {pkg.parts.scenario.title}” · the instructor&apos;s points · the
              mistake families · the source verification. Free to members.
            </p>
            <p>
              <Link className="btn" href={packageHref(pkg)}>
                Open Package {pkg.number} →
              </Link>
            </p>
          </article>
        </section>
      ))}
      </section>
      <section id="practice-zone" className="crt-band" style={{ paddingTop: 26 }}>
        <h2>Practice</h2>
<section id="practicals" style={{ paddingTop: 0 }}>
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>
          <span aria-hidden="true">🧰</span> Practicals — the hands-on half
        </h3>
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
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>❓ Practice questions — the desk&apos;s bank, live</h3>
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
          after this desk's bank section (#practice). Pre-Test Step
          build (Nov 11, 2026): the seat now passes the desk's
          track, and the spot renders the working step
          (lib/pretest.ts); the result doors to this desk's
          practice run. */}
      <PreTestSpot
        certShort="HazMat Awareness"
        tight
        track="hazmat-awareness"
        nextHref="/cert/hazmat-awareness/practice"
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
          
          <p>The Training Lab is the Desk&apos;s hands-on wing — labeling engines, gate circuits, and timed drills. This desk&apos;s own hands-on training runs today in the Practicals section above — the ERG Lookup Drill and the Skill Sheets — and the Lab&apos;s pathways (Firefighter, EMT, and Driver/Operator) train on the same engines: name the part, walk the system, put the call in the right shape.</p>
          <p>
            <b>New on this desk — the HazMat Photo ID Deck (Awareness):</b> placard ID,
            container and marking reads, and ERG guide-number races, drawn from the
            ERG&apos;s own placard table.{" "}
          </p>
          <p>
            <b>New on this desk — ERG Chase:</b> Code Chase standing alone, in ERG
            terms — the stem shows a placard, an ID number, or a material name, and
            the chase is finding the guide page against the clock. It stands on this
            shelf beside the ERG Lookup Drill.{" "}
          </p>
          <p>
<Link className="doorlink" href="/lab">The HazMat room in the Lab — reached from your pathway at its moment →</Link>
          </p>
        </div>
        </details>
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
          Awareness is the first HazMat rung. Next:{" "}
          <Link href="/cert/hazmat-operations">HazMat Operations</Link> — the hands-on
          level. On the firefighter ladder it stands beside{" "}
          <Link href="/cert/ff1">Firefighter I</Link> and <Link href="/cert/emt">NREMT EMT</Link>{" "}
          in the recruit stack. While these packets build, the recruit stack&apos;s live rungs
          are open today — the Firefighter I desk is the place to start.
        </p>
      </section>
    </div>
  );
}
