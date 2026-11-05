import type { Metadata } from "next";
import ProfileDoorLink from "@/components/ProfileDoorLink";
import Link from "next/link";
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
 */
export const metadata: Metadata = {
  title: "Driver/Operator — The Prevention Desk",
  alternates: { canonical: "/cert/driver-operator" },
  openGraph: {
    title: "Driver/Operator — The Prevention Desk",
    description: "Driver/Operator under NFPA 1010 — the apparatus-operator credential: what it is, who tests for it, and how certification actually happens. The desk is open and its Lab packs are live.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Driver/Operator — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Driver/Operator — The Prevention Desk",
    description: "Driver/Operator under NFPA 1010 — the apparatus-operator credential: what it is, who tests for it, and how certification actually happens. The desk is open and its Lab packs are live.",
    images: ["/og-image.png"],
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

      <div className="strip" aria-label="Desk facts">
        <span>WA examined basis: NFPA 1002 (2017)</span>
        <span>Desk design basis: NFPA 1010 (2024)</span>
        <span>Apparatus chapters: 11–17</span>
        <span>Pumper leads the build</span>
        <span>Certification runs through your state / AHJ process</span>
      </div>

      {/* DoorRow (Organization Pass, Oct 21, 2026): the desk door-index
          strip (Oct 19 P2 pattern) for the standalone desks. */}
      <DoorRow
        label="On this dashboard"
        doors={[
          { href: "#certification", label: "The certification" },
          { href: "#pretest", label: "Pre-test" },
          { href: "#practicals", label: "Practicals" },
          { href: "#lab", label: "Training Lab" },
          { href: "#dispatch", label: "Ask the Desk" },
          { href: "#next", label: "Next on your pathway" },
        ]}
      />
      {/* GEN-12 scenic band (placement of record, Oct 25, 2026): the
          pump panel is this desk's instrument wall. */}
      <ScenicBand
        plate="g12-01-pump-panel"
        alt="Close-up of a fire engine pump panel: three round pressure gauges with chrome bezels and cream faces, brass valve bodies, and a deep-red valve wheel, wet with droplets in warm work light."
        caption="The pump panel — pressures, valves, and intakes. The driver/operator's whole job, at a glance."
      />
      <section id="certification">
        <h2>What this certification is</h2>
        <p className="lede" style={{ maxWidth: 680 }}>
          Driver/Operator is the apparatus-operator credential family — and it has two
          layers, named at the head: Washington examines Driver/Operator to NFPA 1002
          (2017), the former apparatus standard, with IFSTA&apos;s Driver/Operator
          Handbook, 3rd edition as its published text; the Desk designs this desk to the
          current consolidated standard, NFPA 1010 (2024) — the standard that absorbed
          the former NFPA 1002 — and to the Handbook&apos;s 4th edition. It certifies
          that a firefighter can be
          trusted with the heaviest, most expensive tool the department owns. The written
          half is pump theory and hydraulics; the practical half is a driving course and
          pumping evolutions, performed on real apparatus.
        </p>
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
              Handbook, 4th edition, written to NFPA 1010 (2024). One honest wrinkle:
              Washington&apos;s certification pages still cite the former standard (NFPA
              1002) and the handbook&apos;s 3rd edition. Both facts are true at once — the
              Desk teaches to the current standard and names Washington&apos;s published
              basis as Washington&apos;s, never blurred.
            </p>
          </article>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>Who tests for it</h2>
        <p className="lede" style={{ maxWidth: 680 }}>
          Working firefighters, inside their departments — the candidate is a firefighter
          being trusted with the apparatus, not a recruit at the door. Washington&apos;s
          SFMO certifies Driver/Operator at six levels, and every Washington level also
          asks for evidence of a defensive-driving course (EVIP/EVAP, IAPD, or VFIS) and
          age 18. Departments send their engineers to multi-day state courses for this
          credential; the study week is real, and prep that arrives before it is the point.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>How certification actually happens</h2>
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
      </section>

      {/* Pre-test spot (Eric's direction, Nov 2, 2026, 07:41 PST):
          a pre-test behind each certification door, alongside the
          material taught — placement only, still completing; the
          shared component carries the one form. This desk carries
          no on-face bank section, so the spot sits directly after
          the certification explainer stack, before Practicals. */}
      <PreTestSpot certShort="Driver/Operator" tight />

      <section id="practicals" style={{ paddingTop: 0 }}>
        <h2>Practicals</h2>
        <p className="lede" style={{ maxWidth: 680 }}>
          Driver/Operator carries the most physical practical the Desk covers — three skill
          families, all performed on real apparatus: the driving course (pre-trip
          inspection, the road course, alley dock, serpentine, confined space, diminishing
          clearance, simulated response), the pumping evolutions (connect to a pressurized
          source, handline from tank and from draft, relay pumping, foam stream, standpipe
          supply), and — at the Aerial level — positioning, stabilization, and operating
          the device.</p><p> In Washington&apos;s published Pumper packet (SFMO form 3000-420-113),
          the practical draws 8 skill sheets — 4 random from General plus 4 mandatory from
          Fire Ground Operations — across at least 3 stations, a different certified
          evaluator at each station, with Candidate/Equipment Stop Safety fields on every
          sheet.</p><p> In Washington, skills are evaluated inside the course and host-entity
          model the packet serves; your state&apos;s construction may differ — the shape,
          demonstrate it on the apparatus, does not.
        </p>
        <p style={{ marginTop: 14 }}>
          Every desk&apos;s hands-on half, gathered in one place:{" "}
          <Link href="/practicals">Open the Practicals hub →</Link>
        </p>
      </section>

      <section id="lab" style={{ paddingTop: 0 }}>
        <h2>🧪 Training Lab — apparatus labeling, live now</h2>
        <article className="card acc-do">
          <h3>Label the apparatus you&apos;ll be examined on</h3>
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
            <Link href="/lab#lab-do">Open the Driver/Operator Lab →</Link>
          </p>
        </article>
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
              state line in the stand-up face's own words. The
              paragraph's closing clause — "this desk's practice
              lives in the Lab packs above" — is desk wayfinding,
              not tutor print, and stands as its own line below.
              The door is untouched. */}
          <p>
            Talk to Dispatch is still completing — the tutor stays dark until
            the Launch Sitting, and opens on its proving record.
          </p>
          <p>This desk&rsquo;s practice lives in the Lab packs above.</p>
          <p>
            <ProfileDoorLink className="btn" href="/profile#ask-the-desk">
              Talk to Dispatch →
            </ProfileDoorLink>
          </p>
        </div>
      </section>

      {/* LAUNCH STATE (Gate-Off Readiness Ledger, Oct 26, 2026;
          census item 13): the "written bank is in development"
          section stood here — a promise of a bank that doesn't exist
          yet. It is REMOVED at gate-off under the Completeness Law;
          the desk presents its Lab packs and practicals, which are
          real. The bank build is a post-launch program; the section
          returns when a bank exists to sell. */}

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
            <h3>🎮 The written practice — about 10 minutes</h3>
            <p>
              {/* D/O SERVED-DRAW CURE (Nov 1, 2026): this card exited
                  to the legacy /app/ Mini-Exam, which has no D/O
                  track (QA's Step 12 finding). It now doors to this
                  desk's own served practice face — a drawn set from
                  the written bank, graded on the server, free to
                  members, in the HazMat practice faces' shape. */}
              A drawn set from this desk&apos;s written bank — pump theory, hydraulics, and
              apparatus checks — graded on the server with the why and the citation. Free to
              members.{" "}
              <Link href="/cert/driver-operator/practice">Start the written practice →</Link>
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
          Driver/Operator stands after <Link href="/cert/ff2">Firefighter II</Link> on the
          operations ladder — and it looks both ways. Back down the ladder, the recruit
          stack — <Link href="/cert/hazmat-awareness">HazMat Awareness</Link>,{" "}
          <Link href="/cert/hazmat-operations">HazMat Operations</Link>, and{" "}
          <Link href="/cert/emt">NREMT EMT</Link> — is what the engineer is still
          responsible for knowing. Forward, the engineer who can pump the fire is the
          firefighter who acts up: the <Link href="/officers">officer area</Link> is
          this desk&apos;s next room. While the written bank builds, the ladder&apos;s live
          rungs are open today.
        </p>
      </section>
    </>
  );
}
