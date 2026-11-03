import type { Metadata } from "next";
import Link from "next/link";
import WellbeingTabs from "@/components/WellbeingTabs";

/**
 * W1 — Briefing home, re-composed to the Phase 2 architecture
 * (Stage 1 test build, D-1, Oct 22, 2026): adopted tagline in the
 * subhead position; crisis first, in full, at the top (standing
 * behavior); the card grid appears card-by-card as pages exist —
 * the grid below is the Stage 1 end-state (Today's Briefing · W3 ×2
 * · W4 · W5 · W6 ×2 · W2). Stage 2 (Oct 23, 2026) adds three cards
 * as their pages land: Family Rhythms · Your Support Plan (W8) ·
 * Leadership & Crew Wellness. Cards point only at pages that exist
 * (IA §B3). Copy Eric passed Oct 17 (framing line, what-this-is,
 * the crisis card, who-this-is-for, the HereToHelp door, the
 * closing line) is carried verbatim; the peer/EAP bridge paragraph
 * is re-pointed at W4, now the explanation's one home — that single
 * edit is enumerated in the Stage 1 build record.
 *
 * TEST ENVIRONMENT ONLY; the re-composition rides Eric's Gate 1
 * pass before publication, like all Briefing copy changes.
 */
export const metadata: Metadata = {
  title: "Mental Health Briefing",
  alternates: { canonical: "/profession/wellbeing" },
  openGraph: {
    title: "Mental Health Briefing",
    description: "Support and resources for first responders and the people who love them — crisis lines in full, a verified resource directory, and a quiet corner with nothing sold.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Mental Health Briefing" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mental Health Briefing",
    description: "Support and resources for first responders and the people who love them — crisis lines in full, a verified resource directory, and a quiet corner with nothing sold.",
    images: ["/og-image.png"],
  },
  description:
    "Support and resources for first responders and the people who love them — crisis lines in full, a verified resource directory, and a quiet corner with nothing sold.",
};

export default function WellbeingPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
        <Link href="/profession">The Profession</Link> ›{" "}
        <Link href="/profession/wellbeing">Mental Health Briefing</Link> › <span aria-current="page">Overview</span></p>
      </nav>
      <WellbeingTabs />
      <section>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>💚 Mental Health Briefing</h1>
        <p style={{ fontSize: "1.2rem", color: "var(--slate)", marginTop: 0 }}>
          <i>Strong Enough to Serve. Supported Enough to Thrive.</i>
        </p>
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
          <article className="card"><h3>🗞️ Today&apos;s Briefing</h3><p>A short reviewed read for the job — one featured each day, the whole library always open.</p><p><Link href="/profession/wellbeing/todays-briefing">Open Today&apos;s Briefing →</Link></p></article>
          <article className="card"><h3>🧠 Stress &amp; Burnout</h3><p>Why this work weighs what it weighs — cumulative exposure and the changes people notice, in plain language.</p><p><Link href="/profession/wellbeing/job-and-mind">Open The Job and Your Mind →</Link></p></article>
          <article className="card"><h3>🌙 Sleep &amp; Shift Work</h3><p>Sleep on a rotation: the schedule is the problem to manage, at the level the fire service&apos;s own organizations publish for members.</p><p><Link href="/profession/wellbeing/job-and-mind#sleep">Open Sleep &amp; Shift Work →</Link></p></article>
          <article className="card"><h3>🧭 Peer Support</h3><p>The map: peer support, CISM, EAPs, and chaplains — what each system is and how a person actually uses it.</p><p><Link href="/profession/wellbeing/support-systems">Open Support Systems →</Link></p></article>
          <article className="card"><h3>🏠 Family &amp; Relationships</h3><p>For the spouses, partners, and parents who carry this job home too — including the lines that exist for families.</p><p><Link href="/profession/wellbeing/families">Open For Families →</Link></p></article>
          <article className="card"><h3>🗓️ Family Rhythms</h3><p>The families companion: schedule changes and bids, protecting sleep as a household, the seasons of a career, and a family&apos;s own support.</p><p><Link href="/profession/wellbeing/family-rhythms">Open Family Rhythms →</Link></p></article>
          <article className="card"><h3>🧰 Your Support Plan</h3><p>Your people, your doors, what has helped before — a private worksheet that lives only on your device, and prints.</p><p><Link href="/profession/wellbeing/support-plan">Open Your Support Plan →</Link></p></article>
          <article className="card"><h3>🪞 Stress Reflection</h3><p>Name what&apos;s loud, remember what&apos;s helped, pick one small next step — a private reflection with no score, on your device only.</p><p><Link href="/profession/wellbeing/stress-reflection">Open Stress Reflection →</Link></p></article>
          <article className="card"><h3>🔋 Shift Recovery Planner</h3><p>The drive home, walking in, food, people, screens, sleep — the hours after a shift, planned on purpose, on your device only.</p><p><Link href="/profession/wellbeing/shift-recovery">Open the Shift Recovery Planner →</Link></p></article>
          <article className="card"><h3>🛏️ Sleep Routine Builder</h3><p>Your sleep window, your cutoff times, and the wind-down steps you choose — a practical checklist for sleep around shift work.</p><p><Link href="/profession/wellbeing/sleep-routine">Open the Sleep Routine Builder →</Link></p></article>
          <article className="card"><h3>🌬️ Guided Breathing</h3><p>A few minutes of paced breathing with a visual guide — two patterns, and nothing recorded, ever.</p><p><Link href="/profession/wellbeing/guided-breathing">Open Guided Breathing →</Link></p></article>
          <article className="card"><h3>⚓ Grounding</h3><p>5-4-3-2-1 through the senses — a short exercise in paying attention to where you already are. Nothing typed, nothing kept.</p><p><Link href="/profession/wellbeing/grounding">Open Grounding →</Link></p></article>
          <article className="card"><h3>🎖️ Leadership &amp; Crew Wellness</h3><p>For officers and chiefs: building peer support, the organizational moves after a hard incident, and the confidentiality boundaries of rank.</p><p><Link href="/profession/wellbeing/leadership">Open Leadership &amp; Crew Wellness →</Link></p></article>
          <article className="card"><h3>📚 Find Professional Help</h3><p>The verified directory: what each organization is, who it&apos;s for, and how to reach it.</p><p><Link href="/profession/wellbeing/resources">Open the directory →</Link></p></article>
          <article className="card"><h3>🆘 Crisis &amp; Immediate Support</h3><p>The crisis lines and first-responder lines, full-size, with nothing in front of the numbers.</p><p><Link href="/profession/wellbeing/help-now">Open Help Now →</Link></p></article>
          <article className="card"><h3>🗂️ Resource Directory</h3><p>The same verified shelf, kept current — every entry checked against the organization&apos;s own page.</p><p><Link href="/profession/wellbeing/resources">Open the Resource Directory →</Link></p></article>
        </div>
        <p>
          Not in crisis, but not okay? Most support for people in this work runs through{" "}
          <b>peer support</b> (trained people from the job, in your corner informally) and your
          department&apos;s or employer&apos;s <b>EAP</b> (Employee Assistance Program —
          free, confidential counseling sessions for you and your household). Both are
          explained on the{" "}
          <Link href="/profession/wellbeing/support-systems">Support Systems</Link> page,
          with the national organizations behind them listed in the{" "}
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
