import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Start Here — Free Credentials & Readiness",
  alternates: { canonical: "/start-here" },
  openGraph: {
    title: "Start Here — Free Credentials & Readiness",
    description: "Start Here: the Fire Prevention Division of The Prevention Desk — free pathways to FEMA Independent Study, CERT, CPR, Stop The Bleed, and extinguisher education. Pointers, not promises: the Desk issues no credential here.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Start Here — Free Credentials & Readiness" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Start Here — Free Credentials & Readiness",
    description: "Start Here: the Fire Prevention Division of The Prevention Desk — free pathways to FEMA Independent Study, CERT, CPR, Stop The Bleed, and extinguisher education. Pointers, not promises: the Desk issues no credential here.",
    images: ["/og-image.png"],
  },
  description:
    "Start Here: the Fire Prevention Division of The Prevention Desk — free pathways to FEMA Independent Study, CERT, CPR, Stop The Bleed, and extinguisher education. Pointers, not promises: the Desk issues no credential here.",
};

export default function StartHerePage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          <Link href="/profession">The Profession</Link> ›{" "}
          <span aria-current="page">Start Here</span>
        </p>
      </nav>
      <section>
        <p className="cite">The Fire Prevention Division of The Prevention Desk</p>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>Start Here — free credentials &amp; readiness</h1>
        <p className="lede">
          The Division is the Desk&apos;s free public shelf: fire prevention and readiness for
          the whole community, not just the people testing for a credential. Nothing on a
          Division page is sold — and the Desk issues no credential here. We teach toward
          credentials and point you to the people who do.
        </p>
        <p style={{ maxWidth: 680 }}>
          Accounts are for adults (18+). Kids Corner is free, needs no account, and collects
          no information from children.
        </p>
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          Most of what is on this page is already free from its rightful owner. What the Desk
          adds is the map: the first step, in order, with the honest limits of each one.
        </p>
      </section>
      <section>
        <h2>The free pathways</h2>
        <div className="cards">
          <div className="card">
            <span className="status">Free — from FEMA</span>
            <h3>FEMA Independent Study</h3>
            <p>
              FEMA&apos;s Independent Study (IS) courses are free online courses with
              certificates from FEMA itself — the standard first shelf for
              emergency-management basics, taken by volunteers and professionals alike. The
              Desk doesn&apos;t issue them and can&apos;t award them; FEMA does, at no cost.
            </p>
            <p>
              <a href="https://training.fema.gov/is/">training.fema.gov/is →</a>
            </p>
          </div>
          <div className="card">
            <span className="status">Free — local</span>
            <h3>CERT Basic Training</h3>
            <p>
              Community Emergency Response Team (CERT) Basic teaches neighbors to help
              neighbors in the first hours of a disaster. It runs through local agencies, in
              person. <b>We don&apos;t run a CERT team and can&apos;t enroll you</b> — your
              city or county emergency management office does, usually free.
            </p>
          </div>
          <div className="card">
            <span className="status">Pointer</span>
            <h3>CPR &amp; AED</h3>
            <p>
              A CPR card comes from an in-person skills course — the American Heart
              Association, the Red Cross, and HSI all run them, and a local instructor signs
              the card. <b>A webpage can&apos;t certify you, and this one won&apos;t pretend
              to.</b> What study can do is teach the knowledge half cold, so the skills
              session is practice, not first exposure.
            </p>
          </div>
          <div className="card">
            <span className="status">Pointer</span>
            <h3>Stop The Bleed</h3>
            <p>
              Bleeding control — direct pressure, wound packing, a tourniquet — is a hands-on
              skill taught in short courses through the American College of Surgeons&apos;
              Stop The Bleed program, frequently free through hospitals and trauma centers,
              with a certificate from the program. Know it exists; learn it in person.
            </p>
            <p>
              <a href="https://www.stopthebleed.org/">stopthebleed.org →</a>
            </p>
          </div>
          <div className="card">
            <span className="status">Know the split</span>
            <h3>Fire extinguisher education</h3>
            <p>
              Learning how extinguishers work — the classes of fire, when to fight and when
              to leave — is education anyone can get. Hands-on extinguisher{" "}
              <i>training</i> for designated employees is the employer&apos;s job, under OSHA
              1910.157, and no website substitutes for it. Many fire departments demo
              extinguishers for workplaces and neighborhood groups at no charge — ask yours.
            </p>
          </div>
          <div className="card">
            <span className="status">Pointer</span>
            <h3>Naloxone awareness</h3>
            <p>
              Naloxone (Narcan) reverses an opioid overdose, and public-health programs in
              most states provide it and short awareness training free. This is a pointer,
              not a course: your county health department is the door.
            </p>
          </div>
        </div>
      </section>
      <section>
        <h2>Going for the job itself?</h2>
        <div className="card">
          <span className="status">The career rooms</span>
          <h3>Set Yourself Up for Success</h3>
          <p>
            When the goal is the job — not a community credential — the Desk&apos;s career
            section walks the whole road in order: the hiring list, the resume and the
            packet, the oral board, and the watch-outs. Your work. Your record. We bring
            the map.
          </p>
          <p>
            <Link href="/profession/success">Set Yourself Up for Success →</Link>
          </p>
        </div>
      </section>
      <section>
        <h2>For families</h2>
        <div className="card" id="kids-corner">
          {/* LAUNCH STATE (Gate-Off Readiness Ledger, Oct 26, 2026;
              census item 8): this card carried an "In preparation"
              state long after the room opened. The Corner is open;
              the card now says so. */}
          <span className="status">Open now</span>
          <h3>Kids Corner — and Junior Firefighter</h3>
          <p>
            Kids Corner is the Division&apos;s family room, and <b>Junior Firefighter</b> is
            the track inside it for young people drawn to the fire service. It was built
            the slow way on purpose: every line written for a child passed review before it
            printed, and nothing on a kids&apos; page will ever be sold. One honesty line
            travels with it from the first day: <b>we don&apos;t run a junior firefighter
            program and can&apos;t enroll you — your local fire department does.</b> The
            Corner is open — the door is below.
          </p>
          <p style={{ marginTop: 10 }}>
            <Link href="/start-here/kids-corner">Enter Kids Corner — the family room →</Link>
          </p>
        </div>
        <p style={{ marginTop: 14 }}>
          <Link href="/profession">Back to The Profession →</Link> ·{" "}
          <Link href="/">Back to the Station →</Link>
        </p>
      </section>
    </>
  );
}
