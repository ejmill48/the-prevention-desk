import type { Metadata } from "next";
import { Suspense } from "react";
import TenMinutesDoor from "@/components/TenMinutesDoor";
import Link from "next/link";
import QotdSection, { QotdFallback } from "@/components/QotdSection";
import TrackCoin from "@/components/TrackCoin";
import CertCover, { coverFor } from "@/components/CertCover";
import TrackBand from "@/components/TrackBand";
import DoorRow from "@/components/DoorRow";
import PreTestSpot from "@/components/PreTestSpot";
import { ScenicBand } from "@/components/ScenicBand";
import PathwayDevice from "@/components/PathwayDevice";

/**
 * Driver/Operator desk — IN DEVELOPMENT (Eric's ruling, Oct 17, 2026).
 * No products exist for this desk: this page carries no prices, no buy
 * buttons, no sample or product-practice CTAs, and no bank counts.
 * (The written practice door below is member-free content in the
 * HazMat desks' shape — D/O Served-Draw Cure, Nov 1, 2026 — not a
 * product CTA: nothing is sold for this desk.) Its
 * doors are the Desk List join and the Training Lab card (M-3 fix,
 * Oct 18, 2026 — the LAB-K activities are this desk's only coverage, and
 * the static page already carried the door; the webapp page now matches).
 * Facts are verified-record only, per
 * the build-up design: the credential family is NFPA 1010 (2024)
 * Chapters 11–17 (the former NFPA 1002 content); Washington's SFMO
 * certifies six levels, each also requiring a defensive-driving course;
 * the published WA Pumper packet (form 3000-420-113) draws 8 sheets —
 * 4 random General + 4 mandatory Fire Ground Operations — across at
 * least 3 stations, written pass 70.00%. Edition layering is printed,
 * never blurred: WA's pages still cite NFPA 1002 and the IFSTA
 * handbook's 3rd edition while the standard and manual have moved on.
 *
 * DESK CONFORM — STATICS LIMB (FF-I build sheet, Nov 9, 2026):
 * the desk censused against the sheet's skeleton + its static
 * disposition (5 subjects enter The Exam, standing inside the
 * bank collapse; the Intro door stands above the Practicals
 * per the order of record Q4 — the Intro lives under Learn,
 * first; the Practicals seat under Practice). Two cures:
 * (1) Help gains the edition-checker + Code Watch door lines
 * (their named home is every cert desk) and Today at the Desk
 * closing the subject, in the [slug] conform's unit forms —
 * this desk's Help stood empty; (2) the PreTestSpot moves to
 * its own comment's placement of record (directly after the
 * certification explainer stack, before Practicals). No
 * Dispatch door seats — Eric's Nov 7, 2026 strike succession
 * governs Help estate-wide. Products stands absent by this
 * desk's own posture (the Oct 17, 2026 ruling; the D/O Guide
 * $59 / System $99 SKUs ruled Nov 9, 2026 seat at the next
 * pricing touch, not on this desk). Nothing removed.
 */
export const metadata: Metadata = {
  title: "Driver/Operator — The Prevention Desk",
  alternates: { canonical: "/cert/driver-operator" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/cert/driver-operator",
    locale: "en_US",
    title: "Driver/Operator — The Prevention Desk",
    description: "Driver/Operator under NFPA 1010 — the apparatus-operator credential: what it is, who tests for it, and how certification actually happens. The desk is open and its Lab packs are live.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Driver/Operator — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Driver/Operator — The Prevention Desk",
    description: "Driver/Operator under NFPA 1010 — the apparatus-operator credential: what it is, who tests for it, and how certification actually happens. The desk is open and its Lab packs are live.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Driver/Operator — The Prevention Desk" }],
  },
  description:
    "Driver/Operator under NFPA 1010 — the apparatus-operator credential: what it is, who tests for it, and how certification actually happens. The desk is open and its Lab packs are live.",
};

export default function DriverOperatorPage() {
  return (
    <>
      <div className="hero">
        <PathwayDevice pathway="firefighter" />
        <p className="qotd-domain" style={{ color: "#ffd9a0" }}>
          NFPA 1010 · Certification dashboard
        </p>
        {/* Picture Plan Item 2 (Oct 30, 2026): the desk's header band (CD Treatment Supply Pack #1 §2) — the desk's adopted emblem art carries it. */}
        <TrackBand desk="driver-operator">
          <h1>Driver/Operator</h1>
        </TrackBand>
        <p className="lede">
          The apparatus-operator desk: checking the rig, driving it, positioning it, and
          flowing water from it. Driver/Operator is the promotion-track rung of the
          firefighter ladder — and the Desk is building it Pumper-first.
        </p>
        {/* S-4 (Family Law 5): roadmap cert — no adopted emblem cover
            exists yet, so the fire coin is its track mark in the hero
            until its roadmap emblem exists. */}
        {coverFor("driver-operator") ? <CertCover slug="driver-operator" /> : <TrackCoin slug="driver-operator" />}
      </div>

      

      
      {/* GEN-12 scenic band (placement of record, Oct 25, 2026): the
          pump panel is this desk's instrument wall. */}
      <ScenicBand
        plate="g12-01-pump-panel"
        alt="Close-up of a fire engine pump panel: three round pressure gauges with chrome bezels and cream faces, brass valve bodies, and a deep-red valve wheel, wet with droplets in warm work light."
        caption="The pump panel — pressures, valves, and intakes. The driver/operator's whole job, at a glance."
      />
      

      

      

      

      

      {/* Driver/Operator Intro door (Step 0 family, Nov 6, 2026):
          this desk's door into the track's Step 0 unit — The
          Machine, the Road, the Water — standing at
          /cert/driver-operator/step-0, a static three-segment
          route beside this desk; the segment is the Step 0
          family's pattern, and its build home stands ruled in
          the draft's own header. The door is this desk's own,
          in the EMT Intro door's idiom. */}
      

      

      

      {/* LAUNCH STATE (Gate-Off Readiness Ledger, Oct 26, 2026;
          census item 13): the "written bank is in development"
          section stood here — a promise of a bank that doesn't exist
          yet. It is REMOVED at gate-off under the Completeness Law;
          the desk presents its Lab packs and practicals, which are
          real. The bank build is a post-launch program; the section
          returns when a bank exists to sell. */}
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
      <section id="exam" style={{ paddingTop: 26 }}>
        <h2>The Exam</h2>
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>The facts</h3>
        <div className="strip" role="group" aria-label="Desk facts">
        <span>WA examined basis: NFPA 1002 (2017)</span>
        <span>Desk design basis: NFPA 1010 (2024)</span>
        <span>Apparatus chapters: 11–17</span>
        <span>Pumper leads the build</span>
        <span>Certification runs through your state / AHJ process</span>
      </div>
        <div className="cards" style={{ marginTop: 20 }}>
          <article className="card acc-do">
            <span className="status">The standard</span>
            <h3>NFPA 1010, Chapters 11–17</h3>
            <p>
              Washington&apos;s examined basis is NFPA 1002 (2017); the Desk&apos;s design
              basis is NFPA 1010, Chapters 11–17. Chapter 11, General — apparatus checks,
              preventive maintenance, and the
              driving maneuver set — is the base every level builds on. Chapter 12 is
              Pumper; then Chapter 13 Aerial, Chapter 14 Tiller, Chapter 15 Wildland,
              Chapter 16 ARFF, and Chapter 17 Mobile Water Supply. The chain is real:
              Pumper requires General; Aerial requires Firefighter I + General; Tiller
              requires Firefighter I + General + Aerial.
            </p>
          </article>
          <article className="card acc-do">
            <span className="status">The textbook</span>
            <h3>IFSTA Pumping &amp; Aerial, 4th edition</h3>
            <p>
              The current text is IFSTA&apos;s Pumping and Aerial Apparatus Driver/Operator
              Handbook, 4th edition, written to NFPA 1010 (2024) — the Desk teaches to
              the current text. (Which editions Washington examines to is the facts
              strip&apos;s fact, stated once at the head of this desk.)
            </p>
          </article>
        </div>
      <section id="certification" style={{ paddingTop: 0 }}>
        <p className="lede" style={{ maxWidth: 680 }}>
          Driver/Operator is the apparatus-operator credential family. It certifies
          that a firefighter can be trusted with the heaviest, most expensive tool
          the department owns. The written half is pump theory and hydraulics; the
          practical half is a driving course and pumping evolutions, performed on
          real apparatus. (The desk&apos;s two edition layers — Washington&apos;s
          examined basis and the Desk&apos;s design basis — are the facts strip&apos;s
          fact at the head of this desk, stated once.)
        </p>
        <details className="word-plus">
          <summary style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.15 }}>
            <h3 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>What the Driver/Operator bank covers</h3>{" "}
            <span className="wp-mark" aria-hidden="true">+</span>
          </summary>
          
          <div className="cards" style={{ marginTop: 16 }}>
                    <article className="card acc-do">
                      <h3 style={{ fontSize: "1.05rem" }}>Apparatus Checks, Maintenance, Safety &amp; Driving</h3>
                      <p>
                        Preventive maintenance and apparatus checks, apparatus systems, and safe
                        emergency driving.
                      </p>
                    </article>
                    <article className="card acc-do">
                      <h3 style={{ fontSize: "1.05rem" }}>Water &amp; Pump Theory</h3>
                      <p>
                        Pump theory, water supply theory, and pump ratings — how the pump makes
                        pressure.
                      </p>
                    </article>
                    <article className="card acc-do">
                      <h3 style={{ fontSize: "1.05rem" }}>Hydraulics — Worked Math</h3>
                      <p>
                        Friction loss, pump discharge pressure, elevation pressure, nozzle flow,
                        net pump pressure — the math, worked.
                      </p>
                    </article>
                    <article className="card acc-do">
                      <h3 style={{ fontSize: "1.05rem" }}>Pump Operations</h3>
                      <p>
                        Pressurized sources, drafting, relay pumping, foam operations, and
                        fireground operations.
                      </p>
                    </article>
                    <article className="card acc-do">
                      <h3 style={{ fontSize: "1.05rem" }}>Positioning, Testing &amp; Communications</h3>
                      <p>
                        Apparatus positioning, apparatus testing, and communications.
                      </p>
                    </article>
                  </div>
                  <p className="cite" style={{ marginTop: 12, maxWidth: 680 }}>
                    Class C-14&apos;s own topic — roadway safety and traffic incident management,
                    under NFPA 1091 — is not a bank subject: it lives in Positioning&apos;s limb
                    and in the class, and no TIM bank stands behind it.
                  </p>
        </details>
      </section>
        <details className="word-plus">
          <summary style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.15 }}>
            <h3 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>Who tests for it</h3>{" "}
            <span className="wp-mark" aria-hidden="true">+</span>
          </summary>
          <p className="lede" style={{ maxWidth: 680 }}>
          Working firefighters, inside their departments — the candidate is a firefighter
          being trusted with the apparatus, not a recruit at the door. Washington&apos;s
          SFMO certifies Driver/Operator at six levels, and every Washington level also
          asks for evidence of a defensive-driving course (EVIP/EVAP, IAPD, or VFIS) and
          age 18. Departments send their engineers to multi-day state courses for this
          credential; the study week is real, and prep that arrives before it is the point.
        </p>
        </details>
        <details className="word-plus">
          <summary style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.15 }}>
            <h3 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>How certification actually happens</h3>{" "}
            <span className="wp-mark" aria-hidden="true">+</span>
          </summary>
          <p className="lede" style={{ maxWidth: 680 }}>
          Plainly: there is <b>no national Driver/Operator exam to book</b>. Certification
          is issued by your state or AHJ accredited entity (IFSAC / Pro Board seals) and
          tested where you train — usually through your department or a state fire academy
          course. Washington&apos;s Fire Training Academy runs an open-enrollment
          Driver/Operator – Pumper course with IFSAC / Pro Board testing at the end of it —
          the worked example for how most candidates meet this credential. In
          Washington&apos;s system the written exam passes at 70.00%, and the practical half
          is graded pass/fail on published skill sheets, station by station.
        </p>
        </details>
      {/* Pre-test spot (Eric's direction, Nov 2, 2026, 07:41 PST):
          a pre-test behind each certification door, alongside the
          material taught — placement only, still completing; the
          shared component carries the one form. This desk carries
          no on-face bank section, so the spot sits directly after
          the certification explainer stack, before Practicals. */}
      <PreTestSpot certShort="Driver/Operator" tight />
      </section>
      <section id="learn" style={{ paddingTop: 26 }}>
        <h2>Learn</h2>
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>Start here</h3>
<section style={{ paddingTop: 0 }}>
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>🎓 Driver/Operator Intro — The Machine, the Road, the Water</h3>
        <div className="card" style={{ marginTop: 16 }}>
          <h3>Step 0 of the Driver/Operator track</h3>
          <p>
            The last Step 0 the family owed — how a driver/operator <em>thinks</em>: the
            operator&apos;s order (the machine · the road · position · the water · the pump ·
            proof throughout — and the order itself is the discipline), the seat&apos;s two
            crafts kept distinct, the bank&apos;s five domains and the standard&apos;s two
            chapters at the grain the Desk can honestly claim, hydraulics as worked math
            with a line worked in the open, the practice interlock, a five-question
            knowledge check answered in your own Notebook, and your next step by where you
            stand.
          </p>
          <p>
            <Link className="btn" href="/cert/driver-operator/step-0">
              Open the Driver/Operator Intro →
            </Link>
          </p>
        </div>
      </section>
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>The pathway</h3>
      <section style={{ paddingTop: 0 }}>
        <div className="card" style={{ marginTop: 16 }}>
          <h3>Class C-14 — Roadway Safety and Traffic Incident Management</h3>
          <p>
            The line&apos;s spine class — its topic (roadway safety, under NFPA 1091)
            lives in Positioning&apos;s limb above and in the class; no TIM bank
            stands behind it.
          </p>
          <p className="cite">Named on this pathway — its class face lands in the Lesson Flow rollout.</p>
        </div>
      </section>
      </section>
      <section id="practice-zone" style={{ paddingTop: 26 }}>
        <h2>Practice</h2>
<section id="practicals" style={{ paddingTop: 0 }}>
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>Practicals</h3>
        <p className="lede" style={{ maxWidth: 680 }}>
          The most physical practical the Desk covers — its full account stands
          behind the Practicals hub door, with every desk&apos;s hands-on half.
        </p>
        <p style={{ marginTop: 14 }}>
          Every desk&apos;s hands-on half, gathered in one place:{" "}
          <Link href="/practicals">Open the Practicals hub →</Link>
        </p>
      </section>
      <section id="lab" style={{ paddingTop: 0 }}>
        <details className="word-plus">
          <summary style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.15 }}>
            <h3 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>🧪 Training Lab — hands-on practice</h3>{" "}
            <span className="wp-mark" aria-hidden="true">+</span>
          </summary>
          <p style={{ margin: "10px 0 0", maxWidth: 720 }}>Label the apparatus you&apos;ll be examined on</p>
        <article className="card acc-do">
          
          <p>
            The Lab&apos;s D/O trainers are built directly off this desk&apos;s practical
            packets (LAB-K pairings): <b>pump-panel labeling</b> (Pumper packet, form
            3000-420-113), <b>aerial-device labeling</b> (form 3000-420-231, sheets 9–12),{" "}
            <b>mobile water supply labeling</b> (form 3000-420-227, sheets 7–11), and the{" "}
            <b>water-shuttle sequencer</b> (sheets 9–11). They live in the PLUS library;
            structured practice for
            the named sheets, never an evaluation, sign-off, or readiness verdict.
          </p>
          <p style={{ marginTop: 12 }}>
<Link className="doorlink" href="/lab">The Driver/Operator room in the Lab — reached from your pathway at its moment →</Link>
          </p>
        </article>
        </details>
      </section>
<section style={{ paddingTop: 0 }}>
        {/* Audit-wave cure, finding #16 (CD draft §4): the shared
            ten-minutes door, as on every desk. This desk's own
            written practice keeps its door in the Practice
            subject below — it was never part of the shared set's
            promise, and its D/O SERVED-DRAW cure stands. */}
        <TenMinutesDoor />
      </section>
      </section>
      <section id="help" style={{ paddingTop: 26 }}>
        <h2>Help</h2>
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
<section id="next" style={{ paddingTop: 0 }}>
        <h2>Next on your pathway</h2>
        <p className="lede" style={{ maxWidth: 680 }}>
          Driver/Operator stands after <Link href="/cert/ff2">Firefighter II</Link> on
          the operations ladder — the ladder itself, rung by rung, stands on the
          pathway faces.
        </p>
      </section>
    </>
  );
}
