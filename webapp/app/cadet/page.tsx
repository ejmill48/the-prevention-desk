import type { Metadata } from "next";
import Link from "next/link";

/**
 * E1 (Cadet/Header digestion, Oct 19, 2026): the Cadet hub — the Start
 * door promoted, renamed, and filled. A HUB, not a seventh content
 * silo: every door lands on beginner material that already exists
 * (Start Here pathways, the Profession rooms, the hiring road) plus
 * the hub's two new rooms. No buy doors on this page (Certification
 * Managers' condition): the funnel for a pre-cert reader is trust,
 * directed to free value — free pathways, free samples, Join Free.
 * Kids Corner is a different audience behind a different gate: the
 * teen bridge below points at the Division Start Here ADULT page
 * only, the safeguarding line travels with it, and no door or link is
 * shared in either direction.
 */
export const metadata: Metadata = {
  title: "Fire/EMS Cadets — Start Before the Start",
  alternates: { canonical: "/cadet" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/cadet",
    locale: "en_US",
    title: "Fire/EMS Cadets — Start Before the Start",
    description: "The Fire/EMS Cadets hub: the Desk's door for people starting out — going to the academy, an EMT class coming up, how hiring actually works, and the free first steps. No cert yet? Start here.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Fire/EMS Cadets — Start Before the Start" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Fire/EMS Cadets — Start Before the Start",
    description: "The Fire/EMS Cadets hub: the Desk's door for people starting out — going to the academy, an EMT class coming up, how hiring actually works, and the free first steps. No cert yet? Start here.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Fire/EMS Cadets — Start Before the Start" }],
  },
  description:
    "The Fire/EMS Cadets hub: the Desk's door for people starting out — going to the academy, an EMT class coming up, how hiring actually works, and the free first steps. No cert yet? Start here.",
};

export default function CadetPage() {
  return (
    <>
      <section>
        <p className="cite">New to the fire service — start here</p>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>🎓 Fire/EMS Cadets</h1>
        {/* Emblem placement P05 (Placement Design §4): the Cadet emblem as
            header art on a dark ground — dark grounds only, per the
            adopted strike's clearance. */}
        <div className="cadet-art">
          <picture>
            <source
              type="image/webp"
              srcSet="/brand/cadet-emblem-480.webp 480w, /brand/cadet-emblem-768.webp 768w, /brand/cadet-emblem.webp 992w"
              sizes="(max-width: 900px) 92vw, 720px"
            />
            {/* adopted Cadet emblem with generated WebP derivatives */}
            <img src="/brand/cadet-emblem.png" alt="Fire/EMS Cadets emblem — The Prevention Desk" width={992} height={783} loading="eager" fetchPriority="high" decoding="async" />
          </picture>
        </div>
        <p className="lede">
          The door for starting out — no cert yet, maybe no class yet. What the academy
          asks, what an EMT class demands, how hiring really works, and the free first
          steps you can take this week.
        </p>
        <p style={{ marginTop: 12 }}>
          A <b>cadet</b> is pre-hire — in the academy or headed there. Hired, you&apos;re
          the <b>probie</b>, serving your probationary year. This page is the road to
          that day.
        </p>
        <p style={{ marginTop: 10, color: "var(--slate)" }}>
          Written for adults and older teens starting a career. Desk accounts are for
          adults (18+); teenagers 13–17 hold their own teen account — it opens at signup,
          and a parent is told. Exploring costs nothing and needs no account.
        </p>
      </section>

      <section>
        <h2>Which door am I?</h2>
        <div className="cards" style={{ marginTop: 14 }}>
          <article className="card acc-ff1">
            <span className="status">🚒 Academy ahead</span>
            <h3 style={{ marginTop: 8 }}>I have an academy date — or I&apos;m applying</h3>
            <p style={{ marginTop: 6, color: "var(--slate)" }}>
              The academy is hands-on — the written exams are where cadets quietly
              fall behind. Start with the room built for academy season.
            </p>
            <p className="sample-cta">
              <Link href="/cadet/academy">Pre-Academy →</Link>
            </p>
          </article>
          <article className="card acc-emt">
            <span className="status">🚑 Class ahead</span>
            <h3 style={{ marginTop: 8 }}>An EMT class is on my calendar</h3>
            <p style={{ marginTop: 6, color: "var(--slate)" }}>
              Nervous is normal — and fixable. How to study alongside the class, and
              what the NREMT asks after it.
            </p>
            <p className="sample-cta">
              <Link href="/cadet/emt-class">Pre-EMT School →</Link>
            </p>
          </article>
          <article className="card">
            <span className="status">🚪 The hiring game</span>
            <h3 style={{ marginTop: 8 }}>I want to practice the hiring process itself</h3>
            <p style={{ marginTop: 6, color: "var(--slate)" }}>
              Get Hired is the run: a full practice application, judged and corrected
              field by field, with the resume and the background packet built around it.
              Practice for the real process — <b>no hiring outcome is promised.</b>
            </p>
            <p className="sample-cta">
              <Link href="/get-hired">Get Hired — play the hiring game →</Link>
            </p>
          </article>
          <article className="card">
            <span className="status">🧭 Still deciding</span>
            <h3 style={{ marginTop: 8 }}>I don&apos;t know yet</h3>
            <p style={{ marginTop: 6, color: "var(--slate)" }}>
              That&apos;s the honest place to start. The Road In walks how hiring
              actually works — the lists, the stages, the long waits between them.
            </p>
            <p className="sample-cta">
              <Link href="/profile/success/hiring-road">The Road In →</Link>
            </p>
          </article>
        </div>
      </section>

      <section>
        <h2>The rooms behind this door</h2>
        <div className="doorgrid" style={{ marginTop: 14 }}>
          <Link className="door" href="/cadet/academy">
            <b>🎓 Pre-Academy</b>
            <span>What academy days demand, where cadets fall behind, and how the Firefighter I desk fits academy season.</span>
          </Link>
          <Link className="door" href="/cadet/emt-class">
            <b>🚑 Pre-EMT School</b>
            <span>What the class asks, how to study alongside it, and what the exam asks after.</span>
          </Link>
          <Link className="door" href="/#certifications">
            <b>🗺️ Pick Your Track</b>
            <span>Four tracks, one Station — each button lands on its track&apos;s lead desk.</span>
          </Link>
          <Link className="door" href="/start-here">
            <b>🆓 Free Credentials &amp; Readiness</b>
            <span>The free shelf: FEMA Independent Study, CERT, CPR pointers, Stop The Bleed — first steps that cost nothing.</span>
          </Link>
          <Link className="door" href="/qotd">
            <b>❓ The Daily Size-Up</b>
            <span>One original exam-style question a day, the same on every desk — free.</span>
          </Link>
        </div>
      </section>

      <section>
        <h2>The Profession — the career around the certs</h2>
        <p style={{ marginTop: 10 }}>
          Certs make you eligible. The Profession is everything around them — getting
          hired, the packet, the board, the watch-outs that quietly end candidacies.
          It starts here because the career does.
        </p>
        <div className="doorgrid" style={{ marginTop: 14 }}>
          <Link className="door" href="/get-hired">
            <b>🚪 Get Hired</b>
            <span>The practice application, the resume, the packet — practice the process before it counts.</span>
          </Link>
          <Link className="door" href="/profession">
            <b>🧭 The Profession</b>
            <span>The hub for the career itself: hiring, packets, boards — and staying in once you&apos;re in.</span>
          </Link>
          <Link className="door" href="/profile/success/hiring-road">
            <b>🛣️ The Road In</b>
            <span>How hiring actually works — the lists, the stages, what each one is for.</span>
          </Link>
          <Link className="door" href="/profile/success">
            <b>🎯 Set Yourself Up for Success</b>
            <span>Your work. Your record. We bring the map.</span>
          </Link>
          <Link className="door" href="/profile/success/resume">
            <b>📄 Resume &amp; the Application Packet</b>
            <span>The resume that gets read, and the packet that gets you to the board.</span>
          </Link>
          <Link className="door" href="/profile/success/interviews">
            <b>🎤 Interviews — the Oral Board</b>
            <span>What the board is scoring, and how to answer like it.</span>
          </Link>
          <Link className="door" href="/profile/success/inspector-career">
            <b>🔍 Inspector Careers</b>
            <span>How inspectors are hired, and where the work goes.</span>
          </Link>
          <Link className="door" href="/profile/success/watch-outs">
            <b>⚠️ The Watch-Outs</b>
            <span>The quiet candidacy-enders — and how to never hand one over.</span>
          </Link>
        </div>
      </section>

      <section>
        <p style={{ marginTop: 16 }}>
          Exploring early — under 18, or looking for a young person in your life?{" "}
          <Link href="/start-here#kids-corner">Start Here</Link> carries the family shelf,
          the honest pointers, and Kids Corner, free and public. Accounts are for adults (18+); teenagers
          13–17 hold their own teen account, and a parent is told it is open. Kids
          Corner is free, needs no account, and collects no information from children.
        </p>
      </section>

      <section>
        {/* Eric's ruling via the seat (Nov 7, 2026): the
            sold-on-this-page block comes OFF — replaced with
            a simple clickable "Join now" door, no paragraph.
            The membership door is the standard button form;
            it points at signup, as the struck block's own
            free-account link did. */}
        <p style={{ marginTop: 16 }}>
          <Link href="/signup" className="btn">Join now</Link>
        </p>
      </section>

      <section>
        {/* X-9 (Cycle 1 exception, cure-sequence item 2): the at-18
            conversion statement, printed whole from the teen-account
            notice of record (lib/teen-account-notice.ts, section
            "turning-18") — the notice's words, unedited. */}
        <h2>When they turn 18</h2>
        <p style={{ marginTop: 10 }}>
          On the first day of the month after the month they turn 18, the account
          becomes a standard account on its own — no form, no approval, nothing for
          anyone to do. Their learning record and anything attached to the account
          carry over, purchases open to them from that day, and your rights under
          this notification end. We email you both about a month ahead, and again on
          the day. Because the account holds their birth month and year but never a
          day, that date is set conservatively; if they have already turned 18, they
          can confirm it themselves from their own account — a short verification to
          their own email, and their statement that they are 18 or older — and the
          account converts at that moment instead. You are told when it converts, on
          either path.
        </p>
      </section>

      <section>
        <div className="card">
          <p className="crisis-num" style={{ fontSize: "1.15rem" }}><b>988 Suicide &amp; Crisis Lifeline</b> — call or text <b><a href="tel:988">988</a></b>, or chat at 988lifeline.org. Free, confidential, 24/7.</p>
        </div>
      </section>
    </>
  );
}
