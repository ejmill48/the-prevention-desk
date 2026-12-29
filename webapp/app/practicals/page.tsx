import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Practicals — The Prevention Desk",
  alternates: { canonical: "/practicals" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/practicals",
    locale: "en_US",
    title: "Practicals — The Prevention Desk",
    description: "The hands-on half of certification: which desks test skills, how the stations run, and the Desk's own Skill Sheets — self-scored, written to the JPRs.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Practicals — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Practicals — The Prevention Desk",
    description: "The hands-on half of certification: which desks test skills, how the stations run, and the Desk's own Skill Sheets — self-scored, written to the JPRs.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Practicals — The Prevention Desk" }],
  },
  description:
    "The hands-on half of certification: which desks test skills, how the stations run, and the Desk's own Skill Sheets — self-scored, written to the JPRs.",
};

/**
 * Practicals — the cross-desk hub (PR-1, Oct 18, 2026). Public. The
 * verdict table is the Practicals design dossier's Part 1 (process study,
 * Oct 17, 2026): FF-I/FF-II state skills banks, EMT state verification,
 * ICC desks honestly NO practical, CFI (1030) 17-activity practicum,
 * HazMat Awareness 2 stations (live at the Desk), HazMat Operations
 * 3 stations from a 12-sheet bank. The state-variation disclaimer is the
 * central Practicals disclaimer (design Section 2b).
 */
const ROWS: { desk: string; href: string; verdict: string; shape: React.ReactNode }[] = [
  { desk: "Firefighter I", href: "/cert/ff1", verdict: "Yes", shape: "A state skills bank — Washington's runs to 59 sheets (form 3000-420-076); stations are drawn on test day and scored step by step." },
  { desk: "Firefighter II", href: "/cert/ff2", verdict: "Yes", shape: "A 19-sheet state bank (Washington form 3000-420-077), same draw-and-perform shape." },
  { desk: "NREMT EMT", href: "/cert/emt", verdict: "Yes", shape: "State-run skills verification. NREMT sunset its national psychomotor exam (2024–2025); your state verifies the skills now — check your state's current station set." },
  { desk: "ICC Fire Inspector I", href: "/cert/fi1", verdict: "No practical", shape: "Written exam only (Exam 66). There is no ICC skills station to rehearse — anyone selling you one is selling fiction." },
  { desk: "ICC Fire Inspector II", href: "/cert/fi2", verdict: "No practical", shape: "Written exam only (Exam 67) — the Desk's Exam 67 Sprint is the rehearsal that fits." },
  { desk: "NFPA Certified Fire Inspector", href: "/cert/cfi", verdict: "Yes", shape: "A 17-activity practicum portfolio (4 Administration / 2 Legal / 8 Field Inspection / 3 Plans Review) completed inside a 12-month window." },
  {
    desk: "HazMat Awareness", href: "/cert/hazmat-awareness", verdict: "Yes",
    shape: <>Two stations, and both are tested (Washington&apos;s model). <strong>Live at the Desk now</strong> — <Link href="/cert/hazmat-awareness/test-day">Test Day</Link> · <Link href="/cert/hazmat-awareness/practicals">Skill Sheets</Link> · <Link href="/cert/hazmat-awareness/erg-drill">ERG Lookup Drill</Link>.</>,
  },
  { desk: "HazMat Operations", href: "/cert/hazmat-operations", verdict: "Yes", shape: "Three stations drawn from a 12-sheet bank (Washington's model). The Desk's Operations sheets build after Awareness, in the published order." },
];

export default function PracticalsHubPage() {
  return (
    <section>
      <p className="qotd-domain">Practicals</p>
      <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>Practicals — the hands-on half</h1>
      <p className="lede">
        Some certifications are proven on paper. Some are proven standing in front of an evaluator,
        doing the thing. This hub is the Desk&apos;s map of the hands-on half: which desks test
        skills, how those stations actually run, and the Desk&apos;s own Skill Sheets — original
        teaching sheets written to the same JPRs your state tests, self-scored, with a pointer to
        your state&apos;s official packet on every one.
      </p>
      <div className="locknote">
        <strong>Read this first — the state-variation rule.</strong> Skills testing is run by your
        state or your accredited entity, and the details vary — station counts, sheets, scoring,
        and retake rules are theirs, not ours. This page describes the pattern the states share;
        your state&apos;s packet is the authority for your test day.
      </div>

      <h2 style={{ fontSize: "1.4rem", margin: "26px 0 10px" }}>Which desks test hands-on</h2>
      <div style={{ overflowX: "auto" }} role="region" aria-label="Which desks test hands-on" tabIndex={0}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <caption className="sr-only">Which desks test hands-on</caption>
          <thead>
            <tr>
              <th scope="col" style={{ textAlign: "left", padding: 8 }}>Desk</th>
              <th scope="col" style={{ textAlign: "left", padding: 8 }}>Practical?</th>
              <th scope="col" style={{ textAlign: "left", padding: 8 }}>The shape</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.desk} style={{ borderTop: "1px solid #E7E0D2" }}>
                <td style={{ padding: 8 }}><Link href={r.href}>{r.desk}</Link></td>
                <td style={{ padding: 8 }}><strong>{r.verdict}</strong></td>
                <td style={{ padding: 8 }}>{r.shape}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 style={{ fontSize: "1.4rem", margin: "26px 0 10px" }}>Driver/Operator — the full account</h2>
      <div className="cardlink">
        <p>
          Driver/Operator carries the most physical practical the Desk covers — three skill
          families, all performed on real apparatus: the driving course (pre-trip
          inspection, the road course, alley dock, serpentine, confined space, diminishing
          clearance, simulated response), the pumping evolutions (connect to a pressurized
          source, handline from tank and from draft, relay pumping, foam stream, standpipe
          supply), and — at the Aerial level — positioning, stabilization, and operating
          the device.
        </p>
        <p>
          In Washington&apos;s published Pumper packet (SFMO form 3000-420-113),
          the practical draws 8 skill sheets — 4 random from General plus 4 mandatory from
          Fire Ground Operations — across at least 3 stations, a different certified
          evaluator at each station, with Candidate/Equipment Stop Safety fields on every
          sheet.
        </p>
        <p>
          In Washington, skills are evaluated inside the course and host-entity
          model the packet serves; your state&apos;s construction may differ — the shape,
          demonstrate it on the apparatus, does not.
        </p>
      </div>

      <h2 style={{ fontSize: "1.4rem", margin: "26px 0 10px" }}>How the Desk&apos;s Skill Sheets work</h2>
      <div className="cardlink">
        <h3 style={{ marginTop: 0 }}>Written to the JPR</h3>
        <p>Every sheet is an original teaching sheet built on the station&apos;s job performance requirements — the steps, the cue for what good looks like, and the traps where the station is lost. Your state&apos;s official packet is named on every sheet; the Desk&apos;s sheet teaches toward it, never replaces it.</p>
      </div>
      <div className="cardlink">
        <h3 style={{ marginTop: 0 }}>Self-scored, honestly</h3>
        <p>A Skills Check is a structured self-critique against the station&apos;s own steps — never a verdict. Nothing is posted, ranked, or shared. A station clears, as a practice standard, only on two consecutive clean self-scored reps.</p>
      </div>
      <div className="cardlink">
        <h3 style={{ marginTop: 0 }}>Break it, drill it</h3>
        <p>Every sheet names the learning game or drill that fixes its most common break, so a failed rep turns into a prescription instead of a shrug.</p>
      </div>
      <p>
        Sections build desk by desk, in the Desk&apos;s published authoring order — HazMat Awareness
        first (live now), then EMT core stations, the Firefighter I mandatory set, HazMat
        Operations, Firefighter II, and the Driver/Operator pumper sheets. Each batch passes the
        Desk&apos;s accuracy review before it opens.
      </p>
    </section>
  );
}
