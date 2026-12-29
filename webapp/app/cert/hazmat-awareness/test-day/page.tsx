import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "HazMat Awareness Test Day — The Prevention Desk",
  alternates: { canonical: "/cert/hazmat-awareness/test-day" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/cert/hazmat-awareness/test-day",
    locale: "en_US",
    title: "HazMat Awareness Test Day — The Prevention Desk",
    description: "How HazMat Awareness test day runs: two stations, both tested, per-step scoring, safety stops, and the ERG as a working tool.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "HazMat Awareness Test Day — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "HazMat Awareness Test Day — The Prevention Desk",
    description: "How HazMat Awareness test day runs: two stations, both tested, per-step scoring, safety stops, and the ERG as a working tool.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "HazMat Awareness Test Day — The Prevention Desk" }],
  },
  description:
    "How HazMat Awareness test day runs: two stations, both tested, per-step scoring, safety stops, and the ERG as a working tool.",
};

/**
 * HazMat Awareness — Test Day (PR-1, Oct 18, 2026). Public trust artifact:
 * the same page in all three surfaces (sync rule). Facts: the Practicals
 * design dossier (design Section 2b + the HazMat Awareness dossier) and
 * the PR-3 tie-break settlements — the WA packet is NFPA 1072 (2017)
 * Ch. 4, form 3000-420-066 (2/20); the Desk's layer is NFPA 470 (2022)
 * Ch. 5, and the two are never blurred.
 */
export default function HazmatTestDayPage() {
  return (
    <section>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/practicals">Practicals</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/cert/hazmat-awareness">HazMat Awareness</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Test Day</span></li>
        </ol>
      </nav>
      <p className="qotd-domain">HazMat Awareness · Practicals</p>
      <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>Test Day</h1>
      <p className="lede">
        What the hands-on half of HazMat Awareness actually looks like when you walk in — written
        from Washington&apos;s SFMO model, the packet this desk&apos;s Skill Sheets point to. Your
        state&apos;s set may differ in detail; the shape does not.
      </p>

      <div className="cardlink">
        <h2 className="card-heading" style={{ marginTop: 0 }}>The shape of the day</h2>
        <p>
          HazMat Awareness tests <strong>two stations, and both are tested</strong> — there is no
          draw and no lucky station. Each station is scored <strong>step by step</strong> against
          the published skill sheet: every step is a pass or a fail, printed on the sheet in FIRST
          TEST and RETEST columns, and the evaluator works the sheet in front of you. Safety is
          not a scoring category — it is a stop. An unsafe act ends the attempt on the spot, the
          way it would end a real response.
        </p>
      </div>

      <h2 style={{ fontSize: "1.4rem", margin: "26px 0 10px" }}>The two stations</h2>
      <div className="cardlink">
        <h3 style={{ marginTop: 0 }}>HMA 1 — Recognition, Identification, and Notification</h3>
        <p>
          NFPA 470 §5.2.1 · §5.4.1 (Washington packet: NFPA 1072 Ch. 4, JPRs 4.2.1/4.4.1). From a
          safe position — upwind, uphill, at distance — you recognize the problem, identify the
          material with the ERG by the path the information gives you, and make the notification
          that brings the right help.
        </p>
        <Link className="btn alt" href="/cert/hazmat-awareness/practicals">Rehearse it with the Desk&apos;s Skill Sheet</Link>
      </div>
      <div className="cardlink">
        <h3 style={{ marginTop: 0 }}>HMA 2 — Initiate Protective Actions</h3>
        <p>
          NFPA 470 §5.3.1 (Washington packet: NFPA 1072 Ch. 4, JPR 4.3.1). With the material
          identified, you read the real distances out of the ERG — Table 1 for a highlighted
          material — set the isolation, deny entry, and start the public protective action:
          evacuate where a route exists that does not cross the plume, shelter where it would.
        </p>
        <Link className="btn alt" href="/cert/hazmat-awareness/practicals">Rehearse it with the Desk&apos;s Skill Sheet</Link>
      </div>
      <p>
        The ERG is not a prop at these stations — it is a working tool. You will open it, read real
        figures out of it, and act on them. That is why this desk&apos;s first game is an ERG game:{" "}
        <Link href="/cert/hazmat-awareness/erg-drill">the ERG Lookup Drill</Link> trains the exact
        lookup test day charges you for.
      </p>

      <h2 style={{ fontSize: "1.4rem", margin: "26px 0 10px" }}>Retests, stated plainly</h2>
      <div className="cardlink">
        <p>
          The published sheet carries a RETEST column beside the FIRST TEST column — the system
          expects that a station can need a second run, and it prints the mechanism instead of
          hiding it. Whether a same-day retest is offered is the{" "}
          <strong>Test Control Officer&apos;s call</strong> on the day — it is stated here because
          it is real, and it is not promised, because it is not ours to promise. Go in ready to
          pass it once; know the column exists if you don&apos;t.
        </p>
      </div>

      <h2 style={{ fontSize: "1.4rem", margin: "26px 0 10px" }}>Two editions, printed unblurred</h2>
      <div className="cardlink">
        <p>
          Washington&apos;s posted SFMO HazMat Awareness packet (form 3000-420-066 (2/20)) is keyed
          to <strong>NFPA 1072 (2017), Chapter 4</strong> — HMA 1 carries JPRs 4.2.1/4.4.1 there,
          HMA 2 carries 4.3.1. The Desk&apos;s Skill Sheets are written to the current standard,{" "}
          <strong>NFPA 470 (2022), Chapter 5</strong>, whose three Awareness JPRs parallel the packet&apos;s — the same
          duties, in the same order. Both layers print on every sheet: the packet is the instrument your state
          tests from; the 470 cites are the current-standard layer.{" "}
          <a href="https://wsp.wa.gov/wp-content/uploads/2021/07/Skill_Sheets_Hazardous_Materials_Awareness_NFPA_1072_Ch_4_2017_Ed.pdf" target="_blank" rel="noopener noreferrer">
            Read the official Washington packet (PDF) →
            <span className="sr-only">(opens in new tab)</span>
          </a>
        </p>
      </div>

      <h2 style={{ fontSize: "1.4rem", margin: "26px 0 10px" }}>Before the day — the Skills Check</h2>
      <div className="cardlink">
        <p>
          The Desk&apos;s way to rehearse is the Skills Check: run the station against its own
          published steps, score every step honestly — clean or break — and let the breaks assign
          the homework. A station clears, as a practice standard and never as an evaluation, only
          on two consecutive clean self-scored reps. Nothing about your reps is public: no score
          is posted, ranked, or shared.
        </p>
        <Link className="btn" href="/cert/hazmat-awareness/practicals">Open the HazMat Awareness Skill Sheets</Link>
      </div>
      <p className="pairline">
        Skills testing is run by your state or your accredited entity, and the details vary —
        station counts, sheets, scoring, and retake rules are theirs, not ours. This page
        describes the pattern states share; your state&apos;s packet is the authority for your
        test day. Back to the desk: <Link href="/cert/hazmat-awareness">HazMat Awareness</Link> ·
        the hub: <Link href="/practicals">Practicals</Link>.
      </p>
    </section>
  );
}
