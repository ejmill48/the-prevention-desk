
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { money, productBySlug } from "@/lib/products";
import QotdSection, { QotdFallback } from "@/components/QotdSection";
import TutorDemo from "@/components/TutorDemo";
import ProfileDoorLink from "@/components/ProfileDoorLink";
import TutorQotd from "@/components/TutorQotd";
import BuyButton from "@/components/BuyButton";
import RefundShortForm from "@/components/RefundShortForm";
import JoinFreeBand from "@/components/JoinFreeBand";
import MissionSlot from "@/components/MissionSlot";
import HeroFilm from "@/components/HeroFilm";
import { ScenicBand } from "@/components/ScenicBand";
import { CertBarNav } from "@/components/ChromeNav";

/* The homepage inherits its title/description/share cards from the root
   layout; the one thing it must declare itself is its canonical — the
   root of the site (SEO census, Oct 23, 2026). */
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  const track = productBySlug("career-track")!;
  const allAccess = productBySlug("all-access")!;
  const plus = productBySlug("plus-3mo")!;
  /* Homepage v2 port (Oct 24, 2026): the full ruled price set in the
     pricing zone (W-H6) — bound from the catalog so figures can't drift. */
  const guide = productBySlug("fi1-guide")!;
  const system = productBySlug("fi1-system")!;
  const guidesBundle = productBySlug("guides-bundle")!;
  const systemsBundle = productBySlug("systems-bundle")!;
  const plus6 = productBySlug("plus-6mo")!;
  const plusYr = productBySlug("plus-1yr")!;

  return (
    <>
      {/* The swap (Eric, Oct 22, 2026): the credential tiles lead the page
          from the top — the slot the Certifications bar held — under his
          heading "Choose a credential to explore!". The Certifications
          bar renders below the hero, in the tiles' old slot (and the
          chrome suppresses its own certbar on "/" — see ChromeNav). */}
      <nav className="trackbar" id="tracks" aria-label="Pick your credential">
        <p className="eyebrow">Choose a credential to explore!</p>
        <div className="tracks">
          <Link className="trackbtn t-ff" href="/cert/ff1"><b>FIREFIGHTER</b><span>FF-I &amp; FF-II — IFSTA, keyed to NFPA 1010</span></Link>
          <Link className="trackbtn t-emt" href="/cert/emt"><b>EMT</b><span>NREMT EMT — Guide + Exam System</span></Link>
          <Link className="trackbtn t-haz" href="/cert/hazmat-awareness"><b>HAZMAT</b><span>Awareness &amp; Operations — Paid packets in development</span></Link>
          <Link className="trackbtn t-insp" href="/cert/cfi"><b>FIRE INSPECTOR</b><span>NFPA CFI · ICC FI-I &amp; FI-II</span></Link>
        </div>
      </nav>

      <div className="hero">
        {/* First visual (Placement Design §1, as amended by Eric Oct 22,
            2026): the FILM takes the hero slot where the master-emblem
            picture stood — his words: "right where this picture is
            instead" — under his line, verbatim. The standing tagline
            stays beneath the player; the four track doors stay in the
            same viewport (the trackbar above). */}
        <div className="hero-emblem">
          <p className="hero-ready">Ready to respond? Click here and you are enroute.</p>
          <HeroFilm />
          <p className="hero-tagline">Find it fast. Know why. Walk in ready.</p>
        </div>
        <div className="hero-grid">
          <div>
            <p className="eyebrow" style={{ color: "#f0765b" }}>
              ICC · NFPA · NREMT exam prep
            </p>
            {/* K-1 RULED (Eric, Oct 24, 2026, seat, his own words): the
                front-door headline block — headline, subhead, and the
                NOW GO TRAIN sign-off — installs as a set, verbatim.
                The inside tagline above the film stands unchanged; the
                braid is deliberate. The retired H1 ("Pass the exam.
                Work the code.") is superseded by this ruling. */}
            <h1>
              Don&apos;t Just Know the Answer. <span className="accent">Know Why.</span>
            </h1>
            <p style={{ fontSize: "1.12rem", lineHeight: 1.55, maxWidth: "36em", margin: "14px 0 4px" }}>
              Firefighter, EMT &amp; Fire Inspector exam prep that goes beyond memorization. Practice, play, learn the reasoning, and walk in ready.
            </p>
            <div className="cta-row">
              <Link className="btn light" href="#start">
                Start free — pick your certification
              </Link>
              <Link className="btn alt" href="/products">
                See products &amp; prices
              </Link>
            </div>
            <p style={{ fontWeight: 800, letterSpacing: "0.14em", color: "#f0765b", margin: "26px 0 0", paddingTop: "16px", borderTop: "1px solid rgba(240,118,91,0.35)", fontSize: "1.18rem" }}>
              NOW GO TRAIN
            </p>
            {/* Hero proof block (redesigned Oct 22, 2026, Eric: "Make this
                more visually appealing. Organized and eye catching."):
                the lede's claims, organized — short lede, credential
                stats, the career arc as steps, the keyed-to-source band,
                and the free offer as a card. Every claim below is the
                lede's own; nothing added. */}
            <p className="lede">
              Exam prep, hands-on training, and career support — <b>built by fire-service professionals.</b>
            </p>
            <div className="hero-creds">
              <div className="hcred">
                <b>18+</b>
                <span>years in the fire service</span>
              </div>
              <div className="hcred">
                <b>14</b>
                <span>years teaching it</span>
              </div>
              <div className="hcred">
                <b>NFPA · ICC</b>
                <span>certified fire inspectors &amp; instructors</span>
              </div>
            </div>
            <p className="hero-arc">
              <span className="harc-step">Firefighter/EMT</span>
              <span className="harc-arrow" aria-hidden="true">→</span>
              <span className="harc-step">Driver/Operator</span>
              <span className="harc-arrow" aria-hidden="true">→</span>
              <span className="harc-step">Acting Captain</span>
              <span className="harc-now">— and still working Operations as Firefighter/EMTs.</span>
            </p>
            <div className="hero-proof">
              <p className="hproof-h">Original questions, keyed to the source your exam actually tests</p>
              <div className="hproof-row">
                <span>The code section</span>
                <span>The standard</span>
                <span>The clinical guideline</span>
              </div>
            </div>
            <div className="hero-free">
              <p className="hfree-h">Free account — no card</p>
              <ul>
                <li>Your first 15-question pack</li>
                <li>A domain-by-domain report</li>
              </ul>
              <p className="hfree-p">Packets are one-time purchases from $59 — no subscription.</p>
            </div>
          </div>
          <div className="hero-card">
            <h3>The Tool Roll standard</h3>
            <p>
              The Desk tells you the truth before the exam fee does: your last three measured
              runs averaging 75% or better, with every domain at 60% or better. Pace, not a
              promise.
            </p>
            <div className="stat-row">
              <div className="stat">
                <b>644 + 102</b>
                <span>original questions — 644 in the banks, plus the separate 102-question FI-II timed sim set</span>
              </div>
              <div className="stat">
                <b>6</b>
                <span>certifications with full banks — 9 desks in all</span>
              </div>
              <div className="stat">
                <b>Cited</b>
                <span>answers carry their citation wherever a code section governs — the handful that test practice and terminology carry none, rather than one we couldn&apos;t stand behind</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* The Certifications bar, swapped into the tiles' old slot below
          the hero (Eric, Oct 22, 2026). On every other page it stays in
          the chrome; here the chrome suppresses it and the page renders
          it in flow. */}
      <CertBarNav pathname={null} />

      {/* FORK-8 scenario door layer (ruled at the seat under Eric's delegation,
          Oct 21, 2026): situation-first entry below the bar — since the
          Oct 22, 2026 swap the credential tiles lead the page from the
          top; these doors are the second way in. Every door lands on a
          real, live run (Lab activity, Walk the Path, ERG Drill, Oral Board);
          no door exists without substance behind it. Door map + inventory:
          hidden_files/fork8-scenario-doors-2026-10-21/INVENTORY AND DOOR MAP.md */}
      <section className="scenbar" aria-label="Start from a situation">
        <p className="eyebrow">Or start from the situation</p>
        <p className="scenintro">
          Real training from the Training Lab and the desks — pick the situation that looks
          like your next call. Every door carries its price on its face — free for members,
          PLUS, or free outright — and every door lands on the real thing, not a brochure.
        </p>
        <div className="scenarios">
          <Link className="scendoor s-ff" href="/lab/sizeup1"><b>First due at a ranch house — fire showing from the kitchen.</b><span>Size-Up Studio · Free for members · Walk all four sides, then read the model size-up.</span></Link>
          <Link className="scendoor s-ff" href="/lab/mayday1"><b>You&apos;re lost inside, and the low-air alarm starts.</b><span>MAYDAY Transmitter · PLUS · Build the call early, debrief, run it clean.</span></Link>
          <Link className="scendoor s-emt" href="/lab/oxygen"><b>Your patient&apos;s oxygen starts at the tank — and has to survive every gate between there and the lungs.</b><span>Gate Circuit: The Oxygen Path · Free for members · Name every gate to pass it — then prove it on a different layout.</span></Link>
          <Link className="scendoor s-emt" href="/lab/triage1"><b>Thirty patients, one crew — the first minutes do the sorting.</b><span>Triage Sort · Free for members · Work the field the START way, card by card.</span></Link>
          <Link className="scendoor s-insp" href="/lab/plan2"><b>A strip-mall unit&apos;s plans land on your desk, with violations planted in them.</b><span>Plan Review Lab · PLUS · Hunt them room by room — every tap resolves with its citation.</span></Link>
          <Link className="scendoor s-insp" href="/walk-the-path"><b>A customer starts at the store&apos;s far corner. Walk the way out they&apos;d actually take.</b><span>Walk the Path · Free for members · Trace the egress route and measure it against the code&apos;s limits.</span></Link>
          <Link className="scendoor s-haz" href="/cert/hazmat-awareness/erg-drill"><b>A drum is hissing behind a placard you don&apos;t recognize.</b><span>ERG Drill · Free for members · Read the placard, pull the guide page, set the isolation distance — every answer out of your own ERG.</span></Link>
          <Link className="scendoor s-career" href="/profession/success/interviews"><b>The panel calls your name, and the room goes quiet.</b><span>The Oral Board · Free, no account · What panels actually score — and an answer structure that holds up.</span></Link>
        </div>
      </section>

      <div className="strip" aria-label="Why The Prevention Desk">
        <span>
          <b>18+ years</b> in the fire service
        </span>
        <span>
          <b>Built by</b> fire-service professionals — NFPA and ICC certified fire inspectors and instructors
        </span>
        <span>
          <b>Citations</b> wherever a code section governs
        </span>
        <span>
          <b>No dumps.</b> No guaranteed-pass promises.
        </span>
      </div>

      <p className="lede lede-band" style={{ maxWidth: 820, margin: "18px auto 0", textAlign: "center" }}>
        Beyond the front doors: the HazMat desks are open —{" "}
        <Link href="/cert/hazmat-awareness">Awareness</Link>, with Practicals, its Test Day
        page, and the Emergency Response Guidebook (ERG) drill live, and{" "}
        <Link href="/cert/hazmat-operations">Operations</Link>, whose practicals and test-day
        support are still in development (both desks&apos; paid packets are in development, and
        pricing is not set yet); the{" "}
        <Link href="/cert/driver-operator">Driver/Operator</Link> desk is open while its
        written bank is in development. Honestly labeled on their pages and mapped in the
        pathways below.
      </p>

      <section style={{ paddingTop: 26, paddingBottom: 0 }}>
        <p className="lede" style={{ textAlign: "center", maxWidth: 820, margin: "0 auto" }}>
          Welcome to The Prevention Desk. We are here to train, advance, and learn.
        </p>
        <div className="missionband" style={{ maxWidth: 820, margin: "18px auto 0", textAlign: "left" }}>
          <p className="eyebrow" style={{ marginBottom: 6 }}>Our mission</p>
          <p className="m1" style={{ margin: 0 }}>
            The Prevention Desk helps the fire service train, advance, and learn — exam prep,
            hands-on training, and career support built by working professionals and grounded
            in the code — because looking out for each other is part of the job.
          </p>
        </div>
      </section>

      <section id="qotd">
        <p className="eyebrow">Daily reps</p>
        <h2>The Daily Size-Up</h2>
        <p className="lede" style={{ marginBottom: 16 }}>
          One question a day for the whole Desk — drawn from any of the six certification
          banks, the same question everywhere, labeled with its home bank. Answer daily and
          the question card keeps your streak. And this is the product, inspectable before you
          spend a cent: an original question, the full explanation, the code section — the same
          standard as every paid bank.
        </p>
        <Suspense fallback={<QotdFallback />}>
          <QotdSection />
        </Suspense>
        <Suspense fallback={null}>
          <TutorQotd />
        </Suspense>
        <JoinFreeBand
          heading="Keep the streak — join free."
          text="A free Desk List account keeps your Daily Size-Up streak, saves your sample results and Tool Roll reports, and opens the member games and your library. No card, ever."
        />
        <p style={{ marginTop: 14 }}>
          <Link href="/qotd/archive">PLUS members: browse the archive of past questions →</Link>
        </p>
        <MissionSlot />
      </section>
      <section>
        <p className="eyebrow">The whole Station</p>
        <h2>Everything at the Station</h2>
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          Everything the Desk runs, one tap away — the daily habit, the samples, the
          systems, the games, and the doors out to the rest of the Station.
        </p>
        <div className="doorgrid">
          <Link className="door" href="/qotd"><b>❓ Daily Size-Up</b><span>One original exam-style question a day, with the code citation.</span></Link>
          <Link className="door" href="/products#samples"><b>📦 First-Due Samples</b><span>Free samples on every desk — then the whole pack, free inside.</span></Link>
          <Link className="door" href="/products"><b>🎓 Guides &amp; Exam Systems</b><span>The packets themselves — every desk, priced plainly.</span></Link>
          <Link className="door" href="/app/"><b>🎮 Play &amp; Practice — in the Desk app</b><span>Scenario games and drills for every desk — the fun way in.</span></Link>
          <Link className="door" href="/lab"><b>🧪 Training Lab</b><span>Hands-on drills — SCBA (self-contained breathing apparatus), hose, ladders, and the size-up trainer.</span></Link>
          <Link className="door" href="/flashcards"><b>🃏 Flashcards</b><span>Six starter decks, one per track — flip them right here.</span></Link>
          <Link className="door" href="/calculators"><b>🧮 Run the Numbers</b><span>Code calculators for the math the exams actually test.</span></Link>
          <ProfileDoorLink className="door" href="/profile#ask-the-desk"><b>💬 Talk to Dispatch</b><span>The tutor — grounded in the Desk&apos;s own reviewed material.</span></ProfileDoorLink>
          <Link className="door" href="/practicals"><b>🧰 Practicals</b><span>Skill sheets for the hands-on stations, station by station.</span></Link>
          <Link className="door" href="/app/"><b>📱 Get the App</b><span>The Desk in your pocket — works offline.</span></Link>
        </div>
      </section>

      {/* QA Fork 3 surgical merge (Oct 26, 2026, seat ruling B): the
          "Learn by playing" funband and the "Play & Practice" feature
          section are ONE section under ONE H2 — "Play & Practice", the
          surface name of record. Every line of copy from both halves
          stands. The Premium Redesign inherits this merged section by
          name — see files/Homepage Tail Merges (QA Fork 3) - Build
          Record - 2026-10-26.md, "Redesign inheritance". */}
      <section>
        <div className="funband">
          <h2>Play &amp; Practice</h2>
          <p>Get bored with reading books? Try our fun way of learning.</p>
          <Link className="btn" href="/app/">🎮 Play a round</Link>{" "}
          <Link className="btn alt" href="/lab" style={{ background: "rgba(255,255,255,.14)", border: "1px solid rgba(255,255,255,.55)", color: "#fff" }}>🧪 Open the Training Lab</Link>
        </div>
        <p className="lede" style={{ marginBottom: 20 }}>
          Exams aren&apos;t won by reading — they&apos;re won by reps.
        </p>
        <div className="features">
          <div className="feature">
            <span className="iconchip">🧪</span>
            <h3>Interactive Training Lab</h3>
            <p>
              Interactive training, not just questions: labeling games, the Gate Circuit,
              radio reports, and the Anatomy Lab — keyed to the certification you are
              studying for. <Link href="/lab">Open the Training Lab →</Link>
            </p>
          </div>
          <div className="feature">
            <span className="iconchip">🎮</span>
            <h3>Games</h3>
            <p>
              Track games for every certification, Spot the Violation, the Mini-Exam — and
              the PLUS Lookup Racer. The PLUS games run on the
              same site and PLUS account — Lookup Racer in the Desk app.{" "}
              <a href="/app/">Play &amp; Practice — in the Desk app →</a>
            </p>
          </div>
          <div className="feature">
            <span className="iconchip">🃏</span>
            <h3>Flashcards</h3>
            <p>
              Flashcard decks for every track — the six starter decks flip right here on
              the site, the full FI-II Exam Bank flashcard deck comes with PLUS, and a 15-card deck rides inside every Study
              Guide. Your library shelf names each deck you own.{" "}
              <Link href="/flashcards">Open the flashcards →</Link>
            </p>
          </div>
<div className="feature">
            <span className="iconchip">🧮</span>
            <h3>Code calculators</h3>
            <p>
              Occupant load &amp; exits, extinguisher sizing, sprinkler coverage — the math the
              exams love, worked step by step. <Link href="/calculators">Open the calculators →</Link>
            </p>
          </div>
        </div>
      </section>

      <section id="start" style={{ paddingTop: 28 }}>
        <h2 style={{ textAlign: "center" }}>Start where you are</h2>
        <div className="cards" style={{ marginTop: 18 }}>
          <article className="card">
            <span className="status">🧭 Exploring the job</span>
            <h3 style={{ marginTop: 8 }}>No cert yet — just looking?</h3>
            <p style={{ marginTop: 6, color: "var(--slate)" }}>
              Start before the start — at Cadet, the Desk&apos;s door for the road before
              the certifications: how hiring actually works, what each stage of the road
              in is for, and the traps that end candidacies early — the pages for the
              person who hasn&apos;t picked a class yet.
            </p>
            <p className="sample-cta">
              <Link href="/cadet">Start at the Cadet hub →</Link>
            </p>
            <p className="sample-cta">
              <Link href="/get-hired">Get Hired — the hiring run, door by door →</Link>
            </p>
            <p className="sample-cta">
              <Link href="/profession/success/hiring-road">The Road In — how hiring actually works →</Link>
            </p>
          </article>
          <article className="card acc-ff1">
            <span className="status">🚒 Fire Cadet track</span>
            <h3 style={{ marginTop: 8 }}>Headed to the academy?</h3>
            <p style={{ marginTop: 6, color: "var(--slate)" }}>
              The academy is hands-on — the written exams are where cadets quietly fall behind.
              The Firefighter I desk drills the NFPA 1010 knowledge side until it&apos;s reflex,
              so class time goes to skills, not catch-up.
            </p>
            <p className="sample-cta">
              <Link href="/cert/ff1">Start at the Firefighter I desk →</Link>
            </p>
          </article>
          <article className="card acc-emt">
            <span className="status">🚑 EMT Student track</span>
            <h3 style={{ marginTop: 8 }}>EMT class coming up?</h3>
            <p style={{ marginTop: 6, color: "var(--slate)" }}>
              Nervous is normal — and fixable. Fifteen free scenario questions, written the way
              the adaptive exam thinks, show you your weak topics before class even starts, so
              you walk in knowing what to study.
            </p>
            <p className="sample-cta">
              <Link href="/cert/emt">Start at the EMT desk →</Link>
            </p>
          </article>
          <article className="card acc-fi1">
            <span className="status">🔍 Prevention track</span>
            <h3 style={{ marginTop: 8 }}>Switching to prevention?</h3>
            <p style={{ marginTop: 6, color: "var(--slate)" }}>
              Your field years count here. The new skill is the code book: Inspector I is the
              on-ramp, Inspector II is the destination — and both desks map the ladder, the exam
              facts, and the study system for working firefighters making the move.
            </p>
            <p className="sample-cta">
              <Link href="/cert/fi1">Start at the Inspector I desk →</Link>
            </p>
          </article>
        </div>
      </section>

<section style={{ paddingTop: 6 }}>
        <p className="eyebrow">How it works</p>
        <h2>Find it fast. Know why. Walk in ready.</h2>
        <div className="steps">
          <div className="step">
            <span className="num">1</span>
            <h3>Take the free diagnostic</h3>
            <p>
              Fifteen questions drawn from the Desk&apos;s own bank for your certification, weighted to the
              official blueprint. Play it right on the certification page.
            </p>
          </div>
          <div className="step">
            <span className="num">2</span>
            <h3>See exactly where you stand</h3>
            <p>
              Save it to your free library and the full report unlocks: score by domain, your
              weakest domain named, and what to study next. A snapshot, not a prediction.
            </p>
          </div>
          <div className="step">
            <span className="num">3</span>
            <h3>Train the system</h3>
            <p>
              Study guides that teach by domain, timed exam systems that score like the real
              thing, games that drill lookup speed — and the code calculators for the math.
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2>The math, and the proof — up front</h2>
        <div className="cards">
          <article className="card">
            <span className="status">The cost contrast</span>
            <h3>Failing costs more than prep</h3>
            <p>
              One failed attempt at ICC Fire Inspector II costs another <b>$320 exam fee</b>.
              Guides are <b>$59 once</b>. Pocket Prep premium runs $15.99 a month, every
              month — a guide pays for itself in about 3.7 months and stays yours. No monthly
              bill, ever. Studying for the EMT exam instead? A failed NREMT attempt costs the
              $104 application fee again — every attempt.
            </p>
          </article>
          <article className="card">
            <span
              style={{ display: "inline-block", background: "rgba(227,155,45,.12)", border: "1px solid rgba(227,155,45,.45)", color: "var(--ink-hi)", borderRadius: 999, padding: "2px 10px", fontSize: "0.8rem", fontWeight: 700 }}
            >
              SAMPLE REPORT
            </span>
            <h3>📊 Tool Roll — Firefighter I sample</h3>
            <p>
              <b>Sample complete: 10 of 15.</b> Verdict: <b>Close — one domain is dragging.</b>
            </p>
            <p>
              Strongest: Area 1 — Fire Department Organization &amp; Communication, <b>1 / 1</b>.
              <br />
              Weakest: <b>Area 6 — Hose, Water Supply &amp; Fire Streams, 0 / 2</b> — that is
              where the next study hour goes.
            </p>
            <p>
              <Link href="/cert/ff1">See the full sample report on the Firefighter I desk →</Link>
            </p>
          </article>
          <figure className="card pvfig" role="img" aria-label="Preview illustration of a Firefighter I practice question: 'A firefighter working inside a structure becomes disoriented and low on air. The correct radio transmission is to:' with the correct answer 'Transmit a mayday, then give location, unit, name, assignment/air status, and what is needed' marked, and a SOURCE CHECK citation to NFPA 1010 section 6.2.">
            <svg viewBox="0 0 360 346" aria-hidden="true" focusable="false">
            <rect width="360" height="346" fill="#ffffff"/>
            <rect width="360" height="6" fill="#B3271E"/>
            <text x="20" y="34" fontFamily="Inter, Arial, sans-serif" fontSize="10.5" fontWeight="700" letterSpacing="1.5" fill="#B3271E">FIREFIGHTER I · SAMPLE QUESTION</text>
            <text x="20" y="60" fontFamily="Inter, Arial, sans-serif" fontSize="13" fontWeight="600" fill="#22262A">A firefighter working inside a structure</text>
            <text x="20" y="80" fontFamily="Inter, Arial, sans-serif" fontSize="13" fontWeight="600" fill="#22262A">becomes disoriented and low on air. The</text>
            <text x="20" y="100" fontFamily="Inter, Arial, sans-serif" fontSize="13" fontWeight="600" fill="#22262A">correct radio transmission is to:</text>
            <rect x="20" y="126" width="320" height="29" rx="7" fill="#ffffff" stroke="#c9d2db" strokeWidth="1.5"/>
            <text x="33" y="145" fontFamily="Inter, Arial, sans-serif" fontSize="11" fontWeight="700" fill="#22262A">A</text>
            <text x="52" y="145" fontFamily="Inter, Arial, sans-serif" fontSize="10.5" fill="#22262A">Activate the PASS device and stop communicating</text>
            <rect x="20" y="162" width="320" height="43" rx="7" fill="#ffffff" stroke="#c9d2db" strokeWidth="1.5"/>
            <text x="33" y="181" fontFamily="Inter, Arial, sans-serif" fontSize="11" fontWeight="700" fill="#22262A">B</text>
            <text x="52" y="181" fontFamily="Inter, Arial, sans-serif" fontSize="10.5" fill="#22262A">Leave the building first and report in person at the</text>
            <text x="52" y="195" fontFamily="Inter, Arial, sans-serif" fontSize="10.5" fill="#22262A">command post</text>
            <rect x="20" y="212" width="320" height="43" rx="7" fill="#e8f5e9" stroke="#2f6b2f" strokeWidth="1.5"/>
            <text x="33" y="231" fontFamily="Inter, Arial, sans-serif" fontSize="11" fontWeight="700" fill="#22262A">C</text>
            <text x="52" y="231" fontFamily="Inter, Arial, sans-serif" fontSize="10.5" fill="#22262A">Transmit a &quot;mayday,&quot; then give location, unit, name,</text>
            <text x="52" y="245" fontFamily="Inter, Arial, sans-serif" fontSize="10.5" fill="#22262A">assignment/air status, and what is needed</text>
            <text x="315" y="231" fontFamily="Inter, Arial, sans-serif" fontSize="13" fontWeight="700" fill="#2f6b2f">✓</text>
            <rect x="20" y="262" width="320" height="43" rx="7" fill="#ffffff" stroke="#c9d2db" strokeWidth="1.5"/>
            <text x="33" y="281" fontFamily="Inter, Arial, sans-serif" fontSize="11" fontWeight="700" fill="#22262A">D</text>
            <text x="52" y="281" fontFamily="Inter, Arial, sans-serif" fontSize="10.5" fill="#22262A">Wait quietly to conserve air until the company officer</text>
            <text x="52" y="295" fontFamily="Inter, Arial, sans-serif" fontSize="10.5" fill="#22262A">calls</text>
            <rect x="20" y="314" width="200" height="22" rx="11" fill="#f7f4ee"/>
            <text x="30" y="329" fontFamily="Inter, Arial, sans-serif" fontSize="10" fontWeight="700" letterSpacing="0.5" fill="#7a5b16">SOURCE CHECK · NFPA 1010 §6.2</text>
            </svg>
            <figcaption>
              <b>Preview</b> — a real Firefighter I sample question, exactly as it plays: the
              correct answer marked, and the SOURCE CHECK source citation on every answer wherever a code section governs.
            </figcaption>
          </figure>
        </div>
      </section>

      <section id="samples">
        <h2>The two front doors</h2>
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          Most candidates meet this Desk through one of two doors: the fire academy, or the EMT
          classroom. These are the two doors we lead with — a free sample on each, and a
          Tool Roll report that names your weakest area before you spend a dollar.
        </p>
        <div className="cards">
          <article className="card acc-ff1">
            <span className="badge free">FREE</span>
            <h3>Firefighter I Sample Pack</h3>
            <div className="price">$0</div>
            <p>
              15 original academy-level questions across the NFPA 1010 Chapter 6 job performance requirements (JPR) areas —
              every answer carries the standard behind it.
            </p>
            <p style={{ marginTop: 12 }}>
              <Link className="btn" href="/practice/ff1">
                Play the free sample pack
              </Link>{" "}
              <Link href="/products">See products &amp; prices</Link>
            </p>
          </article>
          <article className="card acc-ff1">
            <span className="badge">GUIDE</span>
            <h3>Firefighter I Study Guide + Flashcards</h3>
            <div className="price">$59</div>
            <p>
              The academy core taught chapter by chapter — all 13 JPR areas of NFPA 1010 Chapter
              6 in instructor language, plus a 15-card flashcard deck.
            </p>
            <div style={{ marginTop: 12 }}>
              <BuyButton product={productBySlug("ff1-guide")!} />
            </div>
          </article>
          <article className="card acc-ff1">
            <span className="badge">EXAM SYSTEM</span>
            <h3>Firefighter I Exam System</h3>
            <div className="price">$99</div>
            <p>
              The full 150-question bank in timed practice exams, scored by JPR area with a
              weak-spot report — so you know exactly what to drill next.
            </p>
            <div style={{ marginTop: 12 }}>
              <BuyButton product={productBySlug("ff1-system")!} />
            </div>
          </article>
          <article className="card acc-emt">
            <span className="badge free">FREE</span>
            <h3>The First Read — How to Read an NREMT Question</h3>
            <div className="price">$0</div>
            <p>
              The Desk&apos;s question-reading method, free: find the ask, strip the
              scene, answer before the options. No questions on the page — the method
              you bring to every question, including the pack beside this card.
            </p>
            <p style={{ marginTop: 12 }}>
              <Link className="btn" href="/emt/first-read">
                Read the method
              </Link>
            </p>
          </article>
          <article className="card acc-emt">
            <span className="badge free">FREE</span>
            <h3>NREMT EMT Sample Pack</h3>
            <div className="price">$0</div>
            <p>
              15 original scenario questions from the bank re-mapped to the current NREMT test
              plan&apos;s domains — scene size-up, assessment, treatment, transport, operations
              — each with the reasoning worked out loud.
            </p>
            <p style={{ marginTop: 12 }}>
              <Link className="btn" href="/practice/emt">
                Play the free sample pack
              </Link>{" "}
              <Link href="/products">See products &amp; prices</Link>
            </p>
          </article>
          <article className="card acc-emt">
            <span className="badge">GUIDE</span>
            <h3>NREMT EMT Study Guide + Flashcards</h3>
            <div className="price">$59</div>
            <p>
              Scenario-led teaching in the current test plan&apos;s domains, reviewed by an
              instructor who taught EMT students for 14 years, plus a 15-card flashcard deck.
            </p>
            <div style={{ marginTop: 12 }}>
              <BuyButton product={productBySlug("emt-guide")!} />
            </div>
          </article>
          <article className="card acc-emt">
            <span className="badge">EXAM SYSTEM</span>
            <h3>NREMT EMT Exam System</h3>
            <div className="price">$99</div>
            <p>
              Timed practice exams drawn from the full 150-question bank, scored by domain with a
              weak-spot report — rehearsing the adaptive exam&apos;s rhythm: question, decision,
              move on.
            </p>
            <div style={{ marginTop: 12 }}>
              <BuyButton product={productBySlug("emt-system")!} />
            </div>
          </article>
        </div>
        <article className="card" style={{ marginTop: 16 }}>
          <h3>🏢 Buying for a crew?</h3>
          <p>
            Crew packs from $58.90 a seat — departments &amp; academies.{" "}
            <Link href="/products#crew">See crew packs →</Link>
          </p>
        </article>
        <p style={{ maxWidth: 680, color: "var(--slate)", marginTop: 16 }}>
          <b>🚑 EMT students:</b> The subscription math: Pocket Prep premium runs $15.99 a
          month, every month. The EMT Guide is $59 once — it breaks even in about 3.7 months,
          and it&apos;s yours permanently. No monthly bill, ever.
        </p>
        <p className="cite" style={{ marginTop: 14 }}>
          <b>Licensed to you alone.</b> Your purchase is for one person&apos;s study — it lands
          in your account library for online study only. No downloads, no sharing, no shared
          logins. (Crew packs: one seat per person, as labeled.)
        </p>
      </section>

      <TutorDemo />

      

      

      <section>
        <p className="eyebrow">Pathways</p>
        <h2>Two ladders, one Desk</h2>
        <p className="lede" style={{ marginBottom: 20 }}>
          Nobody takes one exam. Careers run on ladders — here is how the desks stack, rung
          by rung.
        </p>
        <div className="cards">
          <article className="card acc-ff2">
            <span className="status">Firefighter pathway</span>
            <h3><span aria-hidden="true">🚒</span> The recruit stack</h3>
            <p>
              <Link href="/cert/ff1">Firefighter 1</Link> →{" "}
              <Link href="/cert/ff2">Firefighter 2</Link> →{" "}
              <Link href="/cert/driver-operator">Driver/Operator</Link>{" "}
              <span className="badge">In development</span> ⚒ — with the rungs academies expect
              alongside them: <Link href="/cert/hazmat-awareness">HazMat Awareness</Link>{" "}
              <span className="badge">In development</span>,{" "}
              <Link href="/cert/hazmat-operations">HazMat Operations</Link>{" "}
              <span className="badge">In development</span>, and{" "}
              <Link href="/cert/emt">NREMT EMT</Link>.
            </p>
            <p>Free sample · Guide $59 · System $99 on every live rung. ⚒ marks a hands-on practical exam — Driver/Operator&apos;s is a driving course and pumping evolutions.</p>
          </article>
          <article className="card acc-cfi">
            <span className="status">Inspector pathway</span>
            <h3><span aria-hidden="true">🔍</span> The prevention ladder</h3>
            <p>
              <Link href="/cert/fi1">ICC Fire Inspector I</Link> →{" "}
              <Link href="/cert/fi2">ICC Fire Inspector 2</Link> →{" "}
              <Link href="/cert/cfi">NFPA Certified Fire Inspector</Link> — climbed in order by
              most candidates: Fire Inspector II requires Fire Inspector I certification, while
              the CFI (NFPA 1030) is a separate credential you can sit on a high-school diploma.
            </p>
            <p>Free sample · Guide $59 · System $99 on every live rung.</p>
          </article>
        </div>
      </section>

      <section>
        <p className="eyebrow">The Profession</p>
        <h2>More than the exam</h2>
        <div className="cards" style={{ marginTop: 18 }}>
          <article className="card">
            <h3><span aria-hidden="true">🎯</span> <Link href="/profession/success">Set Yourself Up for Success</Link></h3>
            <p>
              The road in, walked in order — hiring, interviews, the packet, and the traps
              that end candidacies early.
            </p>
          </article>
          <article className="card">
            <h3><span aria-hidden="true">💚</span> <Link href="/profession/wellbeing">Mental Health Briefing</Link></h3>
            <p>
              Support and resources for first responders and the people who love them.
              Nothing sold, ever, in the Briefing.
            </p>
          </article>
          <article className="card">
            <h3><span aria-hidden="true">🏢</span> <Link href="/officers">Officers &amp; Departments</Link></h3>
            <p>
              Crew seats, cohort reports, and the training-resources shelf — the officer
              door.
            </p>
          </article>
          <article className="card">
            <h3><span aria-hidden="true">🏛️</span> <Link href="/departments">For Departments</Link></h3>
            <p>
              Crew Exam System seats from $58.90/seat, department purchasing with a quote
              promise, and the training-resources directory.
            </p>
          </article>
        </div>
        {/* Homepage v2 port (W-H2): the crisis numbers stand ON the page,
            never behind a tap — the Help Now door stays for the full page. */}
        <div className="helpnow" style={{ marginTop: 14 }}>
          <b>Help right now:</b> if someone is in immediate danger, call <b>911</b> first.
          Suicide &amp; Crisis Lifeline — call or text <b>988</b>. Crisis Text Line — text
          HOME to <b>741741</b>.{" "}
          <Link href="/profession/wellbeing/help-now">All the crisis lines →</Link>
        </div>
      </section>
      <section>
        <h2>Your career, on the record</h2>
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          Promotion runs on paper as much as on the fireground. Keep yours straight — then
          walk in with it ready.
        </p>
        <div className="doorgrid">
          <Link className="door" href="/get-hired"><b>🚪 Get Hired</b><span>The hiring run, door by door: a full practice application judged and corrected, the Resume Builder, and the Background Packet Builder.</span></Link>
          <Link className="door" href="/profile"><b>👤 My Career</b><span>Track your certifications, your packets, and your Daily Size-Up streak in one place.</span></Link>
          <Link className="door" href="/profession/success/resume"><b>📄 Resume help</b><span>The fire-service resume by stage — certifications first, dates you can defend line by line.</span></Link>
          <Link className="door" href="/profession/success/interviews"><b>🎤 Application help &amp; interviews</b><span>The packet, the process, and the oral board — what each one is actually for.</span></Link>
        </div>
      </section>
      <section>
        <h2>For the whole family</h2>
        <div className="doorgrid">
          <Link className="door" href="/start-here/kids-corner"><b>🧒 Kids Corner</b><span>The Fire Prevention Division of The Prevention Desk — the free public shelf: Start Here pathways for adults, and the Kids Corner family room — lessons, stories, games and the library, free for families. Nothing there is ever sold.</span></Link>
        </div>
      </section>

      <section>
        <p className="eyebrow">Practicals</p>
        <h2>Practicals — the hands-on half</h2>
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
              Half of this work is hands-on, and every cert page carries a Practicals
              section: the skills stations and how they are scored, the CFI&apos;s
              17-activity practicum, and — stated plainly where it is true — the desks
              whose exam has no practical at all. The Desk&apos;s own Skill Sheets are in
              development, honestly labeled.{" "}
              <Link href="/cert/ff1">Start at the Firefighter I Practicals →</Link>
        </p>
      </section>

      <section className="alt">
        <p className="eyebrow">Why it works</p>
        <h2>Built different, on purpose</h2>
        <div className="features">
          <div className="feature">
            <span className="iconchip">📖</span>
            <h3>A source citation wherever a code section governs</h3>
            <p>
              Where a code section governs, the rationale names it exactly and explains why each
              wrong answer is wrong. The handful of practice and terminology items carry no
              citation, rather than one we couldn&apos;t stand behind. You don&apos;t just learn
              the answer — you learn where it lives: the code, the standard, or the guideline
              your own exam is written from.
            </p>
          </div>
          <div className="feature">
            <span className="iconchip">🏁</span>
            <h3>Tab &amp; Find</h3>
            <p>
              These are open-book exams. The Desk trains the lookup itself — tabs, index craft,
              and speed drills aimed at the right section in 90 seconds or less.
            </p>
          </div>
          
          
        </div>
      </section>


      <section>
        <p className="eyebrow">Access</p>
        <h2>What&apos;s in the House</h2>
        <div className="tiergrid">
          <div className="tier">
            <span className="status">Visitors</span>
            <h3>The basics</h3>
            <p className="tierprice">Free to look</p>
            <ul>
              <li>Every certification page + exam facts</li>
              <li>The Daily Size-Up, free tips</li>
              <li>A playable taste of each 15-question sample</li>
            </ul>
            <div className="spacer" />
            <Link className="btn alt" href="#tracks">
              Browse the desks
            </Link>
          </div>
          <div className="tier">
            <span className="status">Free members</span>
            <h3>The Desk List</h3>
            <p className="tierprice">Free — email only</p>
            <ul>
              <li>The 15-question pack for every certification, in your library</li>
              <li>The limited games: <a href="/app/">track games, Spot the Violation, Mini-Exam</a> (in the Desk app)</li>
              <li><Link href="/flashcards">Flashcard decks</Link>, code calculators, and the Member Sprint — the app demo&apos;s 25-question timed run (an app game — not the 66 Sprint diagnostic, and not the Sprint Challenge cohort)</li>
              <li>Your diagnostics + saved worksheets</li>
            </ul>
            <div className="spacer" />
            <Link className="btn" href="/signup">
              Become a member — free
            </Link>
          </div>
          <div className="tier featured">
            <span className="status">PLUS</span>
            <h3>The full practice layer</h3>
            <p className="tierprice">{money(plus.price)} / 3 months</p>
            <ul>
              <li>Everything members get, plus:</li>
              <li><a href="/app/">Lookup Racer</a> (in the Desk app — same PLUS account)</li>
              <li>The 50-question Timed Run — Fire Inspector II, at real Exam 67 pace</li>
              <li><a href="/app/">The full FI-II Exam Bank flashcard deck</a> + archives</li>
              <li>10% off Guides, Exam Systems &amp; the Career Track while a member</li>
              <li>One exam cycle — $39. Longer terms: 6 months $65 · 1 year $99</li>
              <li>Exam in the next few weeks? Skip PLUS — go straight to the System or Track for your desk</li>
            </ul>
            <div className="spacer" />
            <BuyButton product={plus} />
          </div>
        </div>
      </section>

      <section className="alt">
        <p className="eyebrow">Pricing</p>
        <h2>Pricing, plainly</h2>
        <p className="lede" style={{ marginBottom: 20 }}>Every packet is a one-time purchase — yours permanently. PLUS too: pay once for a 3-, 6-, or 12-month term — it never renews on its own.</p>
        <div className="cards">
          <article className="card acc-fi2">
            <span className="badge free">Lowest total for the full inspector ladder — $187 vs $236 staged</span>
            <h3>{track.name}</h3>
            <p>{track.blurb}</p>
            <p style={{ marginTop: 10 }}>
              {track.list && <span className="listprice">{money(track.list)}</span>}
              <span className="price">{money(track.price)}</span>{" "}
              {track.list && <span className="save">Save {money(track.list - track.price)}</span>}
            </p>
            <div style={{ marginTop: 14 }}>
              <BuyButton product={track} />
            </div>
          </article>
          <article className="card acc-ff1">
            <span className="status">Build your own</span>
            <h3>Build Your Own Bundle — any 2 packets</h3>
            <p>
              Mix any Study Guides and Exam Systems across certifications at one flat price
              per pick count — any 2 for $119, and the ladder runs to any 6 for $319: the
              more you pick, the more you save, and the picker on the Products page does
              the math live.
            </p>
            <p style={{ marginTop: 10 }}>
              <span className="price">$119</span>{" "}
              <span className="save">Save up to $275 across the ladder</span>
            </p>
            <div style={{ marginTop: 14 }}>
              <Link className="btn" href="/products#byob">
                Build your bundle
              </Link>
            </div>
          </article>
          <article className="card acc-cfi">
            <span className="status">Everything</span>
            <h3>{allAccess.name}</h3>
            <p>{allAccess.blurb}</p>
            <p style={{ marginTop: 10 }}>
              {allAccess.list && <span className="listprice">{money(allAccess.list)}</span>}
              <span className="price">{money(allAccess.price)}</span>{" "}
              {allAccess.list && (
                <span className="save">Save {money(allAccess.list - allAccess.price)}</span>
              )}
            </p>
            <div style={{ marginTop: 14 }}>
              <BuyButton product={allAccess} />
            </div>
          </article>
        </div>
        {/* Homepage v2 port (W-H6): the rest of the ruled price set, in the
            pricing zone — per-credential Guides and Systems, both bundles,
            and the PLUS terms. Figures bind from the catalog. */}
        <div className="cards" style={{ marginTop: 12 }}>
          <article className="card">
            <h3>Study Guides</h3>
            <p><span className="price">{money(guide.price)}</span></p>
            <p>Per credential. The guide + flashcards, yours to keep.</p>
          </article>
          <article className="card">
            <h3>Exam Systems</h3>
            <p><span className="price">{money(system.price)}</span></p>
            <p>Per credential. The full timed, scored practice system.</p>
          </article>
          <article className="card">
            <h3>{guidesBundle.name.split(" — ")[0]}</h3>
            <p><span className="price">{money(guidesBundle.price)}</span></p>
            <p>{guidesBundle.blurb}</p>
          </article>
          <article className="card">
            <h3>{systemsBundle.name.split(" — ")[0]}</h3>
            <p><span className="price">{money(systemsBundle.price)}</span></p>
            <p>{systemsBundle.blurb}</p>
          </article>
          <article className="card">
            <h3>PLUS</h3>
            <p><span className="price">{money(plus.price)} / {money(plus6.price)} / {money(plusYr.price)}</span></p>
            <p>3 / 6 / 12 months. One payment per term — it never renews on its own.</p>
          </article>
        </div>
        {/* Homepage v2 port (W-H4): a slim way forward right after pricing. */}
        <div className="ctaband-slim">
          <p>Start free — the first pack is on us.</p>
          <Link className="btn" href="#samples">Try the free sample</Link>
        </div>
      </section>

      <section>
        <div className="founder">
          <span className="avatar">PD</span>
          <div>
            <p className="eyebrow">Who builds this</p>
            <h3 style={{ fontSize: "1.35rem" }}>Written and reviewed by working professionals</h3>
            <p>
              Career firefighters, EMT instructors, and certified fire inspectors — the
              career arc behind this desk runs Firefighter/EMT → Driver/Operator → Acting
              Captain → Instructor → Inspector/Investigator, with 18+ years in the fire
              service and fourteen teaching it, still working Operations. Every product
              here is written or reviewed by a working professional, and every question
              can show its code section.
            </p>
            <p>
              <b>Our mission:</b> The Prevention Desk helps the fire service train,
              advance, and learn — exam prep, hands-on training, and career support
              built by working professionals and grounded in the code — because
              looking out for each other is part of the job.
            </p>
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <p className="eyebrow">First review</p>
        <h2>What the first reader said</h2>
        <article className="card" style={{ maxWidth: 760 }}>
          <p style={{ fontSize: "1.1rem" }}>
            <b>⭐️⭐️⭐️⭐️⭐️ An Exceptional Study Resource</b>
          </p>
          <p>
            Working in fire prevention, I understand the importance of having a strong
            foundation in code knowledge. Preparing for an ICC certification is no small
            undertaking, especially while balancing the responsibilities of an active fire
            inspector.
          </p>
          <p>
            What impressed me most about The Prevention Desk was its approach to learning.
            Rather than focusing solely on memorizing questions and answers, the platform
            emphasizes understanding the material, identifying areas for improvement, and
            building confidence in navigating complex code concepts.
          </p>
          <p>
            One of the biggest challenges with certification preparation is finding
            resources that feel relevant to the actual exam and the work we do in the
            field. The Prevention Desk bridges that gap by providing structured, practical
            study tools that make the preparation process much easier to digest.
          </p>
          <p>
            I successfully passed my ICC Fire Inspector I exam. And I genuinely appreciate
            the effort that went into developing a resource specifically for our
            profession. It’s encouraging to see people investing in the education and
            professional development of the fire service community.
          </p>
          <p>
            I would absolutely recommend The Prevention Desk to anyone preparing for an
            ICC certification. An excellent resource, a worthwhile investment, and a
            platform I’m happy to support.
          </p>
          <p style={{ color: "var(--slate)" }}>— Codie Harrington, preview tester</p>
          <p style={{ color: "var(--slate)", fontSize: "0.85rem" }}>
            Printed verbatim, with her permission. Codie prepped with a preview of the
            Desk, then passed her ICC Fire Inspector I exam.
          </p>
        </article>
      </section>

      <section style={{ paddingTop: 0 }}>
        <p className="eyebrow">Straight answers</p>
        <h2>Before you ask</h2>
        <div className="faq">
          <details>
            <summary>Are these real exam questions?</summary>
            <p>
              No — and be suspicious of anyone who says theirs are. Live exam questions are
              secure, copyrighted material. Ours are original questions written to the official
              exam blueprints at real exam difficulty, each one citing its source.
            </p>
          </details>
          <details>
            <summary>What do I get for free?</summary>
            <p>
              A free Desk List account (email only, no card) gets you the 15-question sample
              pack for every certification in your library, the limited games, flashcard decks,
              the code calculators, and your diagnostic reports.
            </p>
          </details>
          <details>
            <summary>What&apos;s the refund policy?</summary>
            <p>
              <RefundShortForm />
            </p>
          </details>
          <details>
            <summary>Do purchased packets expire?</summary>
            <p>
              No. Packets live in your library permanently for online study. PLUS is the only
              term-based product, and its rate is locked for the whole term you buy.
            </p>
          </details>
        </div>
      </section>

      {/* Doors branch 5 (Eric, Nov 2): Mental Health Debriefing named door at the
          bottom of the front page, to the resources page. Explanation reuses the
          existing Mental Health Briefing card copy verbatim; no new claim added.
          The mid-page Briefing card and the on-page crisis block are untouched. */}
      <section>
        <h2>Mental Health Debriefing</h2>
        <div className="doorgrid">
          <Link className="door" href="/profession/wellbeing"><b>💚 Mental Health Debriefing</b><span>Support and resources for first responders and the people who love them. Nothing sold, ever, in the Briefing.</span></Link>
        </div>
      </section>

      {/* QA Fork 3 surgical merge (Oct 26, 2026, seat ruling B): ONE
          closing band ends the page — the cta-band below. The GEN-12
          station bell (placement of record, Oct 25, 2026) still crowns
          the closing band from this finalband plate section; the plate
          carries no heading and no ask of its own. The former finalband
          H2 ("Walk in ready.") and the cta-band H2 were the same closing
          ask twice; the band's first paragraph is the finalband's own
          counsel, verbatim. The Premium Redesign inherits this single
          closing by name — see files/Homepage Tail Merges (QA Fork 3) -
          Build Record - 2026-10-26.md, "Redesign inheritance". */}
      <section className="finalband">
        {/* GEN-12 brand plate (placement of record, Oct 25, 2026): the
            station bell — the set's one lettered lockup — crowns the
            closing band. It carries its own lettering; no caption. */}
        <ScenicBand
          plate="g12-04-station-bell"
          alt="A polished brass station bell on a black iron wall bracket, lettered The Prevention Desk in an arc above and Go Train beneath."
          portrait
        />
      </section>

      <div className="cta-band" id="app">
        <h2>Start free. Upgrade when you&apos;re ready.</h2>
        <p>
          Start with the free sample and the Daily Size-Up. Upgrade when you&apos;re ready —
          never before.
        </p>
        <p>
          Join the Desk List, save your first 15-question pack, and see exactly where you stand
          — strongest domain, weakest domain, no card required. Then come back daily: a new
          The Daily Size-Up, your streak on the card, your library and readiness in one
          account. This site is also the app: add it to your home screen and it comes with you.
        </p>
        <Link className="btn light" href="/signup">
          Create your free account
        </Link>{" "}
        <Link className="btn alt" href="/products">
          Browse products
        </Link>
      </div>

      {/* Sticky phone CTA (P1 finding, Eric-approved): on small screens the
          two first-visit actions stay in thumb reach for the whole landing.
          Home page only — practice pages keep their own focused controls.
          The spacer keeps the bar from covering the footer on mobile.
          Sample-button target fix (Oct 21, 2026, Eric-reported defect): the
          button pointed at #tracks — the credential nav strip in the first
          screen — so a tap scrolled to a picker (or nowhere visible when it
          was already on screen) and never reached a sample. It now targets
          #samples, the front-doors section whose cards start the free
          15-question samples (/practice/ff1, /practice/emt) in one more tap —
          the same hub-then-play pattern as the baked site's sample-pack.html. */}
      <div className="stickycta" role="navigation" aria-label="Quick actions">
        <Link className="btn" href="#samples">
          Try the free sample
        </Link>
        <Link className="btn alt" href="/signup">
          Join free
        </Link>
      </div>
      <div className="stickycta-spacer" aria-hidden="true" />
    </>
  );
}
