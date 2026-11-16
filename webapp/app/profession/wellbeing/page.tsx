import type { Metadata } from "next";
import Link from "next/link";
import WellbeingTabs from "@/components/WellbeingTabs";
import WellbeingDoorSync from "@/components/WellbeingDoorSync";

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
 *
 * Nov 9, 2026 (Debriefing conform — CD door map Nov 8, Main's
 * retention grade with CD's rider dispositions): the head
 * paragraph compressed (three facts whole; 'kept current'
 * carried; 'nothing sold / nothing asked' struck under the
 * meta-copy class); the resource shelf retired to the Resource
 * Directory (completed to the ten graded entries the same day);
 * the door grid regrouped (Start here · For families · Your
 * tools · For leaders · Find help · Write to the Desk); Sleep &
 * Shift Work folded into The Job and Your Mind door as a printed
 * subtopic; the directory doors deduped to one. The crisis card,
 * 'Who this is for', the bridge paragraph, and the closing line
 * stand verbatim.
 */
export const metadata: Metadata = {
  title: "Mental Health Debriefing",
  alternates: { canonical: "/profession/wellbeing" },
  openGraph: {
    title: "Mental Health Debriefing",
    description: "Support and resources for first responders and the people who love them — crisis lines in full, a verified resource directory, and a quiet corner with nothing sold.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Mental Health Debriefing" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mental Health Debriefing",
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
        <Link href="/profession/wellbeing">Mental Health Debriefing</Link> › <span aria-current="page">Overview</span></p>
      </nav>
      <WellbeingTabs />
      <WellbeingDoorSync />
      <section>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>💚 Mental Health Debriefing</h1>
        <p style={{ fontSize: "1.2rem", color: "var(--slate)", marginTop: 0 }}>
          <i>Strong Enough to Serve. Supported Enough to Thrive.</i>
        </p>
        <p className="lede" dangerouslySetInnerHTML={{ __html: "<b>This corner is support and resources, gathered for first responders and the people who love them. It isn’t therapy, diagnosis, or medical advice, and it doesn’t replace any of them. In crisis, call or text <b>988</b> (Suicide &amp; Crisis Lifeline, US) — free, confidential, 24/7. You can also text <b>HOME to 741741</b> (Crisis Text Line).</b>" }} />
        <p>
          What this corner is: a quiet, gathered shelf — the real resources, the real
          phone numbers, in one place, kept current. What it isn&apos;t: counseling. The Desk doesn&apos;t counsel anyone through
          this page, and there is deliberately no contact form, chat, or comments anywhere in
          this corner — the help here works by connecting you to the people and
          organizations whose work it is.
        </p>
      </section>
      <section style={{ paddingTop: 0 }}>
        <article className="card">
          <span className="status">Help now</span>
          <h2>If you need help right now</h2>
          {/* Nov 2, 2026 (Debriefing Door build): the homepage
              strip's immediate-danger line stands here as this
              card's first line, so the strip's full crisis set —
              911 · 988 · Crisis Text Line — lives on this face,
              one tap behind the homepage's Debriefing door. */}
          <p className="crisis-num" style={{ fontSize: "1.15rem" }}><b>If someone is in immediate danger, call <a href="tel:911">911</a> first.</b></p>
          <p className="crisis-num" style={{ fontSize: "1.15rem" }}>In crisis, call or text <a href="tel:988"><b>988</b></a> (Suicide &amp; Crisis Lifeline, US) — free, confidential, 24/7.</p>
          <p className="crisis-num" style={{ fontSize: "1.15rem" }}><b>Crisis Text Line</b> — text <b><a href="sms:741741">HOME to 741741</a></b> to reach a live, trained counselor. Free, confidential, 24/7.</p>
          <p className="crisis-num" style={{ fontSize: "1.15rem" }}><b>Veterans Crisis Line</b> — dial <b><a href="tel:988">988</a> then press 1</b>, text <b><a href="sms:838255">838255</a></b>, or chat at veteranscrisisline.net. You don&apos;t need to be enrolled in VA care.</p>
        </article>
      </section>
      {/* Nov 9, 2026 (Debriefing conform, CD door map Nov 8): the
          resource shelf retired off this face WHOLE. Its ten graded
          entries live in the Resource Directory
          (/profession/wellbeing/resources), completed to the ten
          the same day (FBHA, VFA helpline, NAMI HelpLine, 211
          transplanted from this shelf in their graded forms).
          Crisis Text Line's third printing retired with the shelf;
          the lede fence and the crisis card stand. */}
      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-hub">
          <summary>
            <h2 style={{ margin: 0 }}>Who this is for</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
            <p>
              Firefighters. EMTs and paramedics. Inspectors and everyone in prevention. Candidates
              carrying the pressure of the process. Dispatchers, who hear it all and are rarely
              asked. And the families — spouses, partners, parents, kids — who carry this
              job home with the people they love. If you found this page, it is for you; nobody
              checks a credential at this door.
            </p>
          </div>
        </details>
      </section>
      <section style={{ paddingTop: 0 }}>
        <h2>In this corner</h2>
                <h3>Start here</h3>
        <div className="cards">
          <article className="card"><h3>🗞️ Today&apos;s Briefing</h3><p>A short reviewed read for the job — one featured each day, the whole library always open.</p><p><Link href="/profession/wellbeing/todays-briefing">Open Today&apos;s Briefing →</Link></p></article>
          <article className="card"><h3>🧠 The Job and Your Mind</h3><p>Why this work weighs what it weighs — cumulative exposure and the changes people notice, in plain language.</p><p>Subtopics: Stress &amp; Burnout · <Link href="/profession/wellbeing/job-and-mind#sleep">Sleep &amp; Shift Work</Link> — sleep on a rotation: the schedule is the problem to manage, at the level the fire service&apos;s own organizations publish for members.</p><p><Link href="/profession/wellbeing/job-and-mind">Open The Job and Your Mind →</Link></p></article>
          <article className="card"><h3>🤝 Helping a Brother</h3><p>For when you&apos;re worried about someone on your crew — noticing, the conversation, and the direct question.</p><p><Link href="/profession/wellbeing/helping-a-brother">Open Helping a Brother →</Link></p></article>
          <article className="card"><h3>🧭 Peer Support</h3><p>The map: peer support, CISM, EAPs, and chaplains — what each system is and how a person actually uses it.</p><p><Link href="/profession/wellbeing/support-systems">Open Support Systems →</Link></p></article>
        </div>
        <h3>For families</h3>
        <div className="cards">
          <article className="card"><h3>🏠 Family &amp; Relationships</h3><p>For the spouses, partners, and parents who carry this job home too — including the lines that exist for families.</p><p><Link href="/profession/wellbeing/families">Open For Families →</Link></p></article>
          <article className="card"><h3>🗓️ Family Rhythms</h3><p>The families companion: schedule changes and bids, protecting sleep as a household, the seasons of a career, and a family&apos;s own support.</p><p><Link href="/profession/wellbeing/family-rhythms">Open Family Rhythms →</Link></p></article>
        </div>
        <h3>Your tools — private, on your device</h3>
        <div className="cards">
          <article className="card"><h3>🧰 Your Support Plan</h3><p>Your people, your doors, what has helped before — a private worksheet that lives only on your device, and prints.</p><p><Link href="/profession/wellbeing/support-plan">Open Your Support Plan →</Link></p></article>
          <article className="card"><h3>🪞 Stress Reflection</h3><p>Name what&apos;s loud, remember what&apos;s helped, pick one small next step — a private reflection with no score, on your device only.</p><p><Link href="/profession/wellbeing/stress-reflection">Open Stress Reflection →</Link></p></article>
          <article className="card"><h3>🔋 Shift Recovery Planner</h3><p>The drive home, walking in, food, people, screens, sleep — the hours after a shift, planned on purpose, on your device only.</p><p><Link href="/profession/wellbeing/shift-recovery">Open the Shift Recovery Planner →</Link></p></article>
          <article className="card"><h3>🛏️ Sleep Routine Builder</h3><p>Your sleep window, your cutoff times, and the wind-down steps you choose — a practical checklist for sleep around shift work.</p><p><Link href="/profession/wellbeing/sleep-routine">Open the Sleep Routine Builder →</Link></p></article>
          <article className="card"><h3>🌬️ Guided Breathing</h3><p>A few minutes of paced breathing with a visual guide — two patterns, and nothing recorded, ever.</p><p><Link href="/profession/wellbeing/guided-breathing">Open Guided Breathing →</Link></p></article>
          <article className="card"><h3>⚓ Grounding</h3><p>5-4-3-2-1 through the senses — a short exercise in paying attention to where you already are. Nothing typed, nothing kept.</p><p><Link href="/profession/wellbeing/grounding">Open Grounding →</Link></p></article>
        </div>
        <h3>For leaders</h3>
        <div className="cards">
          <article className="card"><h3>🎖️ Leadership &amp; Crew Wellness</h3><p>For officers and chiefs: building peer support, the organizational moves after a hard incident, and the confidentiality boundaries of rank.</p><p><Link href="/profession/wellbeing/leadership">Open Leadership &amp; Crew Wellness →</Link></p></article>
        </div>
        <h3>Find help</h3>
        <div className="cards">
          <article className="card"><h3>🆘 Crisis &amp; Immediate Support</h3><p>The crisis lines and first-responder lines, full-size, with nothing in front of the numbers.</p><p><Link href="/profession/wellbeing/help-now">Open Help Now →</Link></p></article>
          <article className="card"><h3>🗂️ Resource Directory</h3><p>The verified directory: what each organization is, who it&apos;s for, and how to reach it — kept current, every entry checked against the organization&apos;s own page.</p><p><Link href="/profession/wellbeing/resources">Open the Resource Directory →</Link></p></article>
        </div>
        <h3>Write to the Desk</h3>
        <div className="cards">
          <article className="card"><h3>✉️ Write to the Desk</h3><p>And one more door, for the weight that isn&apos;t a crisis: if it&apos;s the process — the exam, the wait, the money, the pressure of carrying this — you can write to us at HereToHelp@thepreventiondesk.com. People from this work read it and answer. It is not a crisis line and it isn&apos;t monitored around the clock. If you are in crisis, use the crisis line on this page — this desk is email, and email waits.</p></article>
        </div>
      
        <details className="roomdoor wbdoor" name="wb-hub">
          <summary>
            <h2 style={{ margin: 0 }}>Not in crisis, but not okay?</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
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
          </div>
        </details>
        <p dangerouslySetInnerHTML={{ __html: "This corner is support and resources — not therapy, diagnosis, or medical advice. In crisis, call or text <b>988</b> (Suicide &amp; Crisis Lifeline, US) — free, confidential, 24/7. You can also text <b>HOME to 741741</b> (Crisis Text Line)." }} />
      </section>
    </>
  );
}
