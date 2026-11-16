import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Watch-Outs — The Quiet Candidacy-Enders",
  alternates: { canonical: "/profile/success/watch-outs" },
  openGraph: {
    title: "Watch-Outs — The Quiet Candidacy-Enders",
    description: "Social media, driving record, money, substances, appearance, application-period traps, and references — the patterns that quietly end fire-service candidacies.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Watch-Outs — The Quiet Candidacy-Enders" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Watch-Outs — The Quiet Candidacy-Enders",
    description: "Social media, driving record, money, substances, appearance, application-period traps, and references — the patterns that quietly end fire-service candidacies.",
    images: ["/og-image.png"],
  },
  description:
    "Social media, driving record, money, substances, appearance, application-period traps, and references — the patterns that quietly end fire-service candidacies.",
};

export default function WatchOutsPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
        <Link href="/profession">The Profession</Link> ›{" "}
        <Link href="/profile/success">Set Yourself Up for Success</Link> › <span aria-current="page">Watch-Outs</span></p>
      </nav>
      <nav className="tabs" aria-label="Set Yourself Up for Success — pages">
        <Link className="tab" href="/profile/success">Set Up for Success</Link>
        <Link className="tab" href="/profile/success/hiring-road">The Road In</Link>
        <Link className="tab" href="/profile/success/interviews">Interviews</Link>
        <Link className="tab" href="/profile/success/resume">Resume</Link>
        <Link className="tab" href="/profile/success/watch-outs">Watch-Outs</Link>
        <Link className="tab" href="/profile/success/inspector-career">Inspector Careers</Link>
      </nav>
      <p>New to this section? <Link href="/profile/success">Start at the Success home</Link> — it maps the whole road in order.</p>
      <section>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>⚠️ Watch-Outs — The Quiet Candidacy-Enders</h1>
        <p className="lede">
          Most candidacies don&apos;t end in a dramatic failure. They end quietly — on
          something posted, owed, driven, or left inconsistent. Every block below is a real
          pattern, and every one closes with the same anchor: standards vary by department,
          and your department&apos;s published standards govern.
        </p>
      </section>
      <section style={{ paddingTop: 0 }}>
        <div className="cards">
          <article className="card"><span className="status">Watch-out</span><h3>📱 Social media</h3><p dangerouslySetInnerHTML={{ __html: "Investigators and panels read public posts. The test: <b>would you read it aloud to the panel?</b> If not, it shouldn’t be public." }} /><p dangerouslySetInnerHTML={{ __html: "Cleaning up is legitimate — privacy settings, removing what no longer represents you — but cleanup stops at honesty: never scrub a record you’re asked to disclose, and never post your way through a process (no commentary on your testing, your investigators, or other candidates)." }} /></article>
          <article className="card"><span className="status">Watch-out</span><h3>🚗 Driving record</h3><p dangerouslySetInnerHTML={{ __html: "Firefighters drive the apparatus; your record is a job qualification, not a private matter. DUIs, reckless driving, suspensions, and stacks of moving violations are the common findings — recent and repeated is what hurts most." }} /><p dangerouslySetInnerHTML={{ __html: "Know what’s on your record before the investigator does, and be able to speak to what’s changed." }} /></article>
          <article className="card"><span className="status">Watch-out</span><h3>💳 Money</h3><p dangerouslySetInnerHTML={{ __html: "Backgrounds commonly review financial responsibility — debts in collections, judgments, bankruptcies — not to demand wealth, but because financial pressure is a known integrity risk and departments ask about it. A modest income with a visible plan beats surprises." }} /><p dangerouslySetInnerHTML={{ __html: "If there’s a hard chapter in your finances, the pattern that reads well is documentation and a payment history since." }} /></article>
          <article className="card"><span className="status">Watch-out</span><h3>🧪 Drugs &amp; alcohol</h3><p dangerouslySetInnerHTML={{ __html: "Factual ground rules: fire departments drug-test, and federal law still classifies marijuana as a controlled substance even where a state has legalized it — departments that receive federal funding or hold federal contracts may follow the federal standard." }} /><p dangerouslySetInnerHTML={{ __html: "Published department standards govern what’s disqualifying and for how long; honesty in disclosure is weighed as heavily as the history itself. Orientation, not legal advice — read your department’s published standard and ask its recruiter, not a forum." }} /></article>
          <article className="card"><span className="status">Watch-out</span><h3>🎨 Tattoos &amp; appearance</h3><p dangerouslySetInnerHTML={{ __html: "Many departments publish appearance standards covering visible tattoos, piercings, hair, and facial hair (which also has a respirator-seal dimension). None of this is universal: some departments are permissive, some are strict, all of them publish it." }} /><p dangerouslySetInnerHTML={{ __html: "Read the standard before the academy, not after the offer." }} /></article>
          <article className="card"><span className="status">Watch-out</span><h3>🕳️ Application-period traps</h3><p>Missed deadlines and incomplete packets (see <Link href="/profile/success/resume">the packet checklist</Link>); answers that drift between the application, the disclosure packet, and the interview — investigators compare all three; leaving a job off the history because it ended badly; and treating the polygraph or background interview, where used, as a negotiation instead of a disclosure. </p><p>The trap is rarely the fact — it&apos;s the mismatch.</p></article>
          <article className="card"><span className="status">Watch-out</span><h3>📞 References who don&apos;t know</h3><p>Listing someone as a reference without telling them is a small discourtesy that becomes a bad look when an investigator&apos;s call surprises them — surprised people answer guardedly, and guarded reads as doubt.</p><p> Tell every reference you&apos;ve listed them, what process you&apos;re in, and that a call may come. </p><p>Choose people who have actually seen you work.</p></article>
        </div>
        <p style={{ marginTop: 16 }}>Standards vary by department, and your department&apos;s published standards govern.</p>
      </section>
    </>
  );
}
