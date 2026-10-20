import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Mental Health Corner",
  description:
    "Support and resources for first responders and the people who love them — crisis lines in full, a verified resource directory, and a quiet corner with nothing sold.",
};

export default function WellbeingPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
        <Link href="/profession">The Profession</Link> ›{" "}
        <Link href="/profession/wellbeing">Mental Health Corner</Link> › <span aria-current="page">Overview</span></p>
      </nav>
      <nav className="tabs" aria-label="Mental Health Corner — pages">
        <Link className="tab" href="/profession/wellbeing">Mental Health Corner</Link>
        <Link className="tab" href="/profession/wellbeing/help-now">Help Now</Link>
        <Link className="tab" href="/profession/wellbeing/resources">Resources</Link>
      </nav>
      <section>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>💚 Mental Health Corner</h1>
        <p className="lede" dangerouslySetInnerHTML={{ __html: "<b>This corner is support and resources, gathered for first responders and the people who love them. It isn’t therapy, diagnosis, or medical advice, and it doesn’t replace any of them. If you are in crisis, call or text <b>988</b> (Suicide &amp; Crisis Lifeline, US) or text <b>HOME to 741741</b> (Crisis Text Line) — free, confidential, 24/7.</b>" }} />
        <p>
          What this corner is: a quiet, gathered shelf — the real resources, the real
          phone numbers, in one place, kept current, with nothing sold here and nothing asked of
          you. What it isn&apos;t: counseling. The Desk doesn&apos;t counsel anyone through
          this page, and there is deliberately no contact form, chat, or comments anywhere in
          this corner — the help here works by connecting you to the people and
          organizations whose work it is.
        </p>
      </section>
      <section style={{ paddingTop: 0 }}>
        <article className="card">
          <span className="status">Help now</span>
          <h2>If you need help right now</h2>
          <p className="crisis-num" style={{ fontSize: "1.15rem" }}><b>988 Suicide &amp; Crisis Lifeline</b> — call or text <b><a href="tel:988">988</a></b>, or chat at 988lifeline.org. Free, confidential, 24/7.</p>
          <p className="crisis-num" style={{ fontSize: "1.15rem" }}><b>Crisis Text Line</b> — text <b><a href="sms:741741">HOME to 741741</a></b> to reach a live, trained counselor. Free, confidential, 24/7.</p>
          <p className="crisis-num" style={{ fontSize: "1.15rem" }}><b>Veterans Crisis Line</b> — dial <b><a href="tel:988">988</a> then press 1</b>, text <b><a href="sms:838255">838255</a></b>, or chat at veteranscrisisline.net. You don&apos;t need to be enrolled in VA care.</p>
          <p><Link href="/profession/wellbeing/help-now">The full Help Now page →</Link> — every line, full-size, including the first-responder lines.</p>
        </article>
      </section>
      <section style={{ paddingTop: 0 }}>
        <h2>Who this is for</h2>
        <p>
          Firefighters. EMTs and paramedics. Inspectors and everyone in prevention. Candidates
          carrying the pressure of the process. Dispatchers, who hear it all and are rarely
          asked. And the families — spouses, partners, parents, kids — who carry this
          job home with the people they love. If you found this page, it is for you; nobody
          checks a credential at this door.
        </p>
      </section>
      <section style={{ paddingTop: 0 }}>
        <h2>In this corner</h2>
        <div className="cards">
          <article className="card"><h3>🆘 Help Now</h3><p>The crisis lines and first-responder lines, full-size, with nothing in front of the numbers.</p><p><Link href="/profession/wellbeing/help-now">Open Help Now →</Link></p></article>
          <article className="card"><h3>📚 Resource Directory</h3><p>The verified directory: what each organization is, who it&apos;s for, and how to reach it.</p><p><Link href="/profession/wellbeing/resources">Open the directory →</Link></p></article>
        </div>
        <p>
          Not in crisis, but not okay? Most support for people in this work runs through{" "}
          <b>peer support</b> (trained people from the job, in your corner informally) and your
          department&apos;s or employer&apos;s <b>EAP</b> (Employee Assistance Program —
          free, confidential counseling sessions for you and your household). Both are
          explained, with the national organizations behind them, in the{" "}
          <Link href="/profession/wellbeing/resources">Resource Directory</Link>.
        </p>
        <p>
          {"And one more door, for the weight that isn't a crisis: if it's the process — the exam, the wait, the money, the pressure of carrying this — you can write to us at HereToHelp@thepreventiondesk.com. People from this work read it and answer. It is not a crisis line and it isn't monitored around the clock — if you are in crisis, call or text 988 first, always."}
        </p>
        <p dangerouslySetInnerHTML={{ __html: "This corner is support and resources — not therapy, diagnosis, or medical advice. In crisis: call or text <b>988</b>, or text <b>HOME to 741741</b>." }} />
      </section>
    </>
  );
}
