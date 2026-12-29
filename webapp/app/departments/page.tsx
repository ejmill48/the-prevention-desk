/**
 * G-11 STANDING DUTY (Eric, Oct 24, 2026): no Bureau console/reporting
 * feature may be claimed in copy without Eric's pass first — the
 * console is on HOLD. Bureau copy here frames reporting as team-run
 * until the Bureau Plan ships; keep it that way. Record:
 * files/G-11 Bureau Copy Duty - Registered - 2026-10-24.md.
 */
/**
 * THE GOVERNING FACE (QA's pin adjudication, Run 335,
 * Nov 9, 2026 — supersedes the Nov 8 two-face composition
 * on the directory and comparison-line limbs): THIS face governs —
 * the live composition face (current pricing forms,
 * Running a crew, the directory of 7 as built on the
 * canonical legs). The static shell
 * (public/app/departments.html) is retired to a redirect
 * here; its unique true cargo is preserved into this
 * face — the refund form verbatim (at Department
 * purchasing, $244 worked figure + the 7-day line), the
 * FAQ line, and its five directory entries beyond the
 * web's 7 (appended to the directory below). The
 * eight-people comparison line is struck (its figure
 * was never price-verified).
 * Join the Desk List and Running a crew stand as built.
 * Personas are the door row; terms, purchasing, and
 * crew-running stand behind word-plus doors; the
 * seat-price block stands open as the face's one
 * number-bearing element.
 */
import type { Metadata } from "next";
import Link from "next/link";
import RefundShortForm from "@/components/RefundShortForm";
import { ScenicBand } from "@/components/ScenicBand";
import { TD_MEMBER_SEAT_LINE } from "@/lib/td-member-seat";

export const metadata: Metadata = {
  title: "For Departments & Training Officers",
  alternates: { canonical: "/departments" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/departments",
    locale: "en_US",
    title: "For Departments & Training Officers",
    description: "For departments & training officers: crew Exam System seats, team-run cohort setup, a published progress-report field list, department purchasing with a quote promise, and a verified training-resources directory.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "For Departments & Training Officers" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "For Departments & Training Officers",
    description: "For departments & training officers: crew Exam System seats, team-run cohort setup, a published progress-report field list, department purchasing with a quote promise, and a verified training-resources directory.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "For Departments & Training Officers" }],
  },
  description:
    "For departments & training officers: crew Exam System seats, team-run cohort setup, a published progress-report field list, department purchasing with a quote promise, and a verified training-resources directory.",
};

export default function DepartmentsPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/">The Prevention Desk</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Departments</span></li>
        </ol>
      </nav>
      <section>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>For Departments &amp; Training Officers</h1>
        <p className="lede">
          For whoever carries the roster: training officers, academy coordinators, and
          anyone who has to stand in front of a chief and say the crew is ready.
        </p>
        <div className="cards">
          <div className="card">
            <h2 className="card-heading">🎓 The training officer</h2>
            <p>
              Crew seats, a published picture of what progress reports show, a print
              one-pager for the chief, and a cohort check-in built around your test date.
            </p>
            <p style={{ marginTop: 10 }}>
              <Link href="#crew-readiness">Open Crew Readiness →</Link>
            </p>
          </div>
          <div className="card">
            <h2 className="card-heading">🚒 The working officer</h2>
            <p>
              Your own development library — command, instruction, and inspection — free to
              use, and your own ladder from company officer to fire marshal.
            </p>
            <p style={{ marginTop: 10 }}>
              The sample Tailboard Talk — “The extinguisher by the fryer” — reads in
              full on the Training Division tab, linked from the library card below.
            </p>
            <p style={{ marginTop: 10 }}>
              <Link href="#bureau-plan">Open the officer library →</Link>
            </p>
          </div>
          <div className="card">
            <h2 className="card-heading">🗂️ The coordinator</h2>
            <p>
              Purchasing, quotes, and a verified directory of the free institutional
              training channels your candidates can use tonight.
            </p>
            <p style={{ marginTop: 10 }}>
              <Link href="#purchasing">Open Department Purchasing →</Link>
            </p>
          </div>
        </div>
        <div className="card" style={{ borderLeft: "6px solid var(--ember)", marginTop: 16 }}>
          <span className="status">Terms, plainly</span>
          <details className="word-plus">
            <summary>
              <h3 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>📜 Department terms, up front</h3>{" "}
              <span className="wp-mark" aria-hidden="true">+</span>
            </summary>
          <p>
            <b>Seats:</b> one seat per named person — seats are assigned to individual
            accounts, never shared, and an unactivated seat can be reassigned.
          </p>
          <RefundShortForm />
          <p style={{ marginTop: 8 }}>
            <b>Quotes:</b> price held 30 days. Anything else,{" "}
            <Link href="/help">Help &amp; Contact</Link> ·{" "}
            <a href="/app/library.html">Members, Glossary &amp; FAQ</a>.
          </p>
          </details>
        </div>
      </section>

      {/* GEN-12 scenic band (placement of record, Oct 25, 2026): the
          accountability board faces the department before anything is
          sold — the register is documentary by design. */}
      <ScenicBand
        plate="g12-02-accountability-board"
        alt="A fire apparatus accountability board: rows of blank brushed-metal tags on rings and hooks, one deep-red tag among them, under a single amber dome light."
        caption="The accountability board. Every tag accounted for — the system that brings everyone home."
      />

      <section id="why-departments-buy">
        <h2>Why departments buy</h2>
        <div className="cards">
          <div className="card">
            <h3>Know where your people stand</h3>
            <p>
              A crew pack gives your candidates the Exam System, and gives you a true
              picture before test day — each member&apos;s measured runs completed in the
              period, their Desk Check standing in words, and the weakest domain the
              runs support. No more finding out at the results board.
            </p>
          </div>
          <div className="card">
            <h3>It fits around your training calendar</h3>
            <p>
              The Desk is self-paced and built to the same published blueprints the exams
              use. Your crew studies on their own hours; your drill hours stay drills.
            </p>
          </div>
          <div className="card">
            <h3>Supplement, never a replacement</h3>
            <p>
              The Desk doesn&apos;t replace your academy, your instructors, or your
              department&apos;s JPR sign-offs. It sharpens the written-exam side so
              candidates walk in ready — and it never trains on actual exam items.
            </p>
          </div>
          <div className="card">
            <h3>A bill a small department can carry</h3>
            <p>
              Crew pricing starts at five seats, per-seat math printed in the open, and no
              per-seat renewal clock — a seat is the member&apos;s own Exam System access from the day it activates.
            </p>
          </div>
        </div>
      </section>

      <section id="crew-readiness" tabIndex={-1}>
        <h2>Crew Readiness — Exam System seats</h2>
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          Crew packs are <b>Exam System</b> seats — the full exam room — for a named
          roster. Per-seat pricing, in the open:
        </p>
        <div className="cards">
          <div className="card">
            <span className="status">$69.00 / seat</span>
            <h3>5 System Seats — $345</h3>
            <p>
              <b>$69.00 a seat</b> against the solo System price — $99 a track, $109 on Firefighter I and EMT. One Exam System seat per person —
              any title — each in that person&apos;s own account and library.
            </p>
          </div>
          <div className="card">
            <span className="status">$58.90 / seat</span>
            <h3>10 System Seats — $589</h3>
            <p>
              <b>$58.90 a seat</b> — the price quoted seats never beat. For eight people, the two spare seats cover
your next hires.
            </p>
          </div>
          <div className="card">
            <span className="status">By quote</span>
            <h3>More than 10 — or Guide seats</h3>
            <p>
              Larger rosters and Guide-level crew seats are priced by quote, so the number
              you get is the number that fits your roster — never a teaser rate.
            </p>
          </div>
        </div>
        {/* Pricing Simplification Move 7 (Oct 28, 2026): the TD 15%
            prints one line on the crew/bureau faces — the verbatim
            ruled sentence (lib/td-member-seat), once on this face,
            under the per-seat pricing where seat purchases print.
            A membership fact only: no claim on this page changes
            (the C8 fence stands untouched). */}
        <p style={{ maxWidth: 680, marginTop: 14 }}>
          {TD_MEMBER_SEAT_LINE}
        </p>
        {/* Pathway Simplification (Nov 4, 2026 — PLI's conform): the
            Professional Door's contents line, whole with its absence
            line attached, on the door's own face — the department
            shelf in its own units, never compared against the
            ladder. No figure rides this line; the membership's one
            price restates on /pricing. */}
        <p style={{ maxWidth: 680, marginTop: 14 }}>
          Training Division — the professional membership: PLUS, the training
          modules, and department seats. It contains no exam packets; packets
          live on the ladder.
        </p>
        <details className="word-plus" style={{ marginTop: 22 }}>
          <summary>
            <h3 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit", fontFamily: "var(--font-display)" }}>Running a crew on the Desk</h3>{" "}
            <span className="wp-mark" aria-hidden="true">+</span>
          </summary>
        <div className="cards">
          <div className="card">
            <h3>Checkout sells the packs; setup is team-run</h3>
            <p>
              Crew 5 ($345) and Crew 10 ($589) sell through checkout on the Products
              page — buying is a button. Setup is team-run: you send the roster, we
              bind each seat to a named person.
              That&apos;s deliberate — it keeps seats honest and your roster in your
              hands. Larger rosters, Department All-Titles, Guide-only seats, and PO
              or tax-exempt orders go through the quote below instead of checkout.
            </p>
          </div>
          <div className="card">
            <h3>Seats are named and non-transferable</h3>
            <p>
              One seat, one person, for the life of the pack. Retirements, promotions,
              and hard luck happen: a member who leaves the roster is swapped once, free,
              on your say-so.
            </p>
          </div>
          <div className="card">
            <h3>Every cohort gets a check-in</h3>
            <p>
              Four weeks out from your test date, the Desk checks in with the cohort
              summary — measured runs completed in the period and Desk Check standing,
              in words — and on test day, we don&apos;t go quiet: the roster lead gets the
              follow-up too.
            </p>
          </div>
          <div className="card">
            <h3>From activation — no clock ticking</h3>
            <p>
              A seat starts when the member first signs in, not when the invoice
              clears — so a pack bought ahead of an academy start doesn&apos;t burn
              time in a drawer.
            </p>
          </div>
        </div>
        </details>
        <h3 style={{ fontFamily: "var(--font-display)", marginTop: 22 }}>What your progress report shows — and never shows</h3>
        <div className="facts">
          <div className="fact">
            <b>Shows</b>
            The member&apos;s name and the title their seat covers · whether the seat
            has activated, and the date · measured runs completed in the period
            (scored practice exams and completed diagnostics) · the date they were
            last active · Desk Check standing — a verdict in words, never a
            percentage · their weakest domain, once a measured run supports one.
          </div>
          <div className="fact">
            <b>Never shows</b>
            Individual answers · which questions were missed · tutor conversations ·
            anything from a member&apos;s free account beyond the pack · anything the
            member hasn&apos;t earned yet.
          </div>
        </div>
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          Delivered as a cohort summary to the roster lead — the same field list either
          way, published here so you can hold us to it. Want the packet as a file?{" "}
          <Link href="/one-pager">The one-pager →</Link> is the chief-ready summary.{" "}
          <Link href="/store/department#crew">See crew packs and place an order →</Link>
        </p>
      </section>

      <section id="purchasing" tabIndex={-1}>
        <details className="word-plus">
          <summary>
            <h2 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>Department purchasing</h2>{" "}
            <span className="wp-mark" aria-hidden="true">+</span>
          </summary>
        <div className="cards">
          <div className="card">
            <span className="status">The quote promise</span>
            <h3>Acknowledged, with a written quote</h3>
            <p>
              Every crew quote request is acknowledged, with a
              written quote — and the quoted price is held for
              30 days, so it survives your approval cycle.
            </p>
          </div>
          <div className="card">
            <h3>Two doors, by order</h3>
            <p>
              Crew 5 and Crew 10 sell through the Products checkout — card checkout is
              the fast path. Everything bigger or department-shaped — larger rosters,
              Department All-Titles, Guide-only seats, purchase orders, tax-exempt
              orders — goes through the quote instead: a written itemized quote,
              the quoted price held 30 days, and quoted Exam System seats
              never worse than the 10-pack&apos;s $58.90 a seat. A department&apos;s
              money never has to ride on one person&apos;s card unless you choose the
              fast path.
            </p>
          </div>
          <div className="card">
            <h3>Request a quote</h3>
            <p>
              Tell us the roster size and the certification you&apos;re aiming at:{" "}
              <a href="mailto:HereToHelp@thepreventiondesk.com?subject=Request%3A%20training%20material">
                HereToHelp@thepreventiondesk.com
              </a>
              . That&apos;s the whole intake — no form maze, no sales call unless you ask
              for one.
            </p>
          </div>
        </div>
        <p style={{ maxWidth: 680, marginTop: 16 }}>
          Refund terms stand once on this page, in <b>Department terms, up front</b> at its head — and in full, worked example and all, on the <Link href="/legal#refunds">Legal page</Link>.
        </p>
        </details>
      </section>

      <section id="class-pass">
        <h2>Class Pass — for academy cohorts</h2>
        <div className="card" style={{ marginBottom: 16 }}>
          <span className="status">In build</span>
          <p style={{ marginTop: 8 }}>
            Per-head EMT Guide access for academy cohorts — one roster, one invoice.{" "}
            <b>$29 per head, minimum 10.</b> Not orderable yet; departments on the Desk
            List hear when it opens.
          </p>
        </div>
      </section>

      <p style={{ maxWidth: 680, marginBottom: 4 }}>
        <b>First-Due Pricing</b>
      </p>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        Founding prices — for the founders who join now and grow with us. When prices step up, founders keep theirs.
      </p>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        <Link href="/legal#terms">Founding prices stand — the terms live in Legal →</Link>
      </p>

      <section id="bureau-plan" tabIndex={-1}>
        <h2>The Bureau Plan &amp; the officer library</h2>
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          The officer side of the Desk lives here too — the Bureau Plan, the
          Officer Development library, and the training-material request desk.
        </p>
        <div className="card" style={{ marginBottom: 16 }}>
          <span className="status">In build</span>
          <h3 style={{ marginTop: 8 }}>The Bureau Plan</h3>
          <p style={{ marginBottom: 10 }}>
            <b>$119 per seat per year.</b>
          </p>
          <p>
            <b>After you buy, in order:</b> you send the roster — one name and one Exam
            System title per seat; you receive an
            activation confirmation, then a cohort report weekly; unused seats refund
            under the standard 7-day rule. The full story:{" "}
            <Link href="/seat-assignment">how crew seats are assigned</Link>.
          </p>
          <p style={{ marginTop: 10 }}>
            Buying by purchase order? A purchase order reserves a seat — it never
            activates one. The member accepts the seat in their own name when they
            sign in.
          </p>
          <p style={{ marginTop: 10 }}>
            Founding departments start on crew packs today — cohort setup and progress
            reports are done by the team until the Bureau Plan (department roster,
            movable seats, training-officer reporting) ships, and founding departments
            get first access. The price is the one printed above; no dashboard
            dates are promised before it exists — when it builds, it builds on
            the fields we already publish.
          </p>
          <p style={{ marginTop: 10 }}>
            The seat mechanics in full:{" "}
            <Link href="/seat-assignment">how crew seats are assigned</Link> — the roster,
            exactly what you see, and what your members
            see. For your approval file: <Link href="/one-pager">the one-pager</Link> —
            what the Desk is, every price, and the refund policy on a single printable
            page.
          </p>
        </div>
        <div className="cards">
          <article className="card">
            <span className="status">Officer Development</span>
            <h3>
              <span aria-hidden="true">📚</span> The library — building
            </h3>
            <p style={{ marginTop: 10 }}>
              <Link href="/bureau/training-officer">
                Read the sample Tailboard Talk — “The extinguisher by the fryer” →
              </Link>
            </p>
            <p style={{ marginTop: 10 }}>
              <Link href="/bureau/training-officer">The Training Division tab →</Link>{" "}
              <span style={{ color: "var(--slate)" }}>
                (the library&apos;s working face for department officers — in build;
                department access opens with the department release)
              </span>
            </p>
          </article>
          <article className="card">
            <h3>Request training material</h3>
            <p>
              A drill topic, a resource, a desk you wish existed? Officers&apos;
              requests go into the team&apos;s evolution backlog, reviewed weekly — the
              Officer Development library is built from exactly these asks.
            </p>
            <p style={{ marginTop: 12 }}>
              <a
                className="btn"
                href="mailto:HereToHelp@thepreventiondesk.com?subject=Request%3A%20training%20material"
              >
                Request training material
              </a>{" "}
              <Link className="gbtn" href="/profile">
                Join the Desk List — departments welcome
              </Link>
            </p>
          </article>
        </div>
        <p style={{ maxWidth: 680, color: "var(--slate)", marginTop: 16 }}>
          An officer growing their own career: the first rung is the seat under you —{" "}
          <Link href="/cert/driver-operator">Driver/Operator</Link>, the apparatus
          credential your engineers test for (its written bank is in build,
          Pumper-first). Beyond it, the{" "}
          <Link href="/profile/success/inspector-career">Inspector Careers</Link>{" "}
          page maps the prevention ladder, and the pathways map every desk. And for
          the person behind the rank — the{" "}
          <Link href="/profession/wellbeing">Mental Health Debriefing</Link> is yours too.
        </p>
      </section>

      <section id="training-resources">
        <h2>Training-resources directory</h2>
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          Curated official sources, each verified from its own page when listed. Free
          unless noted; the Desk has no affiliation with any of them.
        </p>
        <div className="cards">
          <div className="card">
            <span className="status">Free — official</span>
            <h3>U.S. Fire Administration / National Fire Academy</h3>
            <p>
              The federal training arm: NFA resident and online courses, the national
              curriculum, and fire-service data and research — the institutional backbone
              of U.S. fire training.
            </p>
            <p>
              <a href="https://www.usfa.fema.gov/nfa/" rel="noopener noreferrer">usfa.fema.gov/nfa →</a>
            </p>
          </div>
          <div className="card">
            <span className="status">Free — official</span>
            <h3>IFSTA / ResourceOne</h3>
            <p>
              The International Fire Service Training Association&apos;s free online
              companion: courses and materials built on the same IFSTA manuals the Desk
              keys firefighter material to.
            </p>
            <p>
              <a href="https://moodle.ifsta.org" rel="noopener noreferrer">moodle.ifsta.org →</a>
            </p>
          </div>
          <div className="card">
            <span className="status">Free — official</span>
            <h3>FEMA Emergency Management Institute</h3>
            <p>
              EMI runs the resident programs and the Independent Study catalog — the free
              IS courses with FEMA certificates, and the National Preparedness online
              course catalog around them.
            </p>
            <p>
              <a href="https://apps.usfa.fema.gov" rel="noopener noreferrer">apps.usfa.fema.gov →</a>
            </p>
          </div>
          <div className="card">
            <span className="status">Free</span>
            <h3>Fire Prevention Week</h3>
            <p>
              NFPA&apos;s annual prevention campaign — ready-made public-education
              material for prevention week and school visits, free from the source.
            </p>
            <p>
              <a href="https://firepreventionweek.org" rel="noopener noreferrer">firepreventionweek.org →</a>
            </p>
          </div>
          <div className="card">
            <span className="status">Free — the safety record</span>
            <h3>NIOSH Fire Fighter Fatality Investigation</h3>
            <p>
              The federal line-of-duty-death reports — the case files every officer reads.
              Sobering, specific, and the strongest training reading there is.
            </p>
            <p>
              <a href="https://www.cdc.gov/niosh/fire/" rel="noopener noreferrer">cdc.gov/niosh/fire →</a>
            </p>
          </div>
          <div className="card">
            <span className="status">Free</span>
            <h3>Everyone Goes Home</h3>
            <p>
              The National Fallen Firefighters Foundation&apos;s life-safety program — the
              16 Firefighter Life Safety Initiatives your safety culture already quotes.
            </p>
            <p>
              <a href="https://everyonegoeshome.com" rel="noopener noreferrer">everyonegoeshome.com →</a>
            </p>
          </div>
          <div className="card">
            <span className="status">Washington</span>
            <h3>WA State Fire Training Academy</h3>
            <p>
              The state academy at North Bend — recruit academies, live-fire, and
              officer-level programs.
            </p>
            <p>
              <a href="https://www.wsp.wa.gov/fire-training-academy" rel="noopener noreferrer">wsp.wa.gov →</a>
            </p>
          </div>
          <div className="card">
            <span className="status">Free — official</span>
            <h3>NFA, for training officers</h3>
            <p>
              Two courses built for the person who owns the program: <b>R0445</b>, Fire
              and Emergency Services Training Program Management, and <b>R815</b>,
              Challenges for Local Training Officers. Find both in the{" "}
              <a href="https://apps.usfa.fema.gov" rel="noopener noreferrer">NFA catalog</a>.
            </p>
          </div>
          <div className="card">
            <span className="status">Free — official</span>
            <h3>NFA Managing Officer Program</h3>
            <p>
              A multiyear curriculum for first- and mid-level officers — change
              management, risk reduction, adaptive leadership — for your
              officer-development pipeline. The application window is posted on the{" "}
              <a href="https://www.usfa.fema.gov/nfa/programs/managing-officer/" rel="noopener noreferrer">program page</a>.
            </p>
          </div>
          <div className="card">
            <span className="status">Free — official</span>
            <h3>USFA Coffee Break Training</h3>
            <p>
              One-page training bulletins, published by USFA since 2005 — the original
              tailboard format: one page, one topic, ready to read aloud. The bulletin
              archive is a drill-topic quarry.
            </p>
          </div>
          <div className="card">
            <span className="status">Free</span>
            <h3>IAFC Officer Development</h3>
            <p>
              The IAFC&apos;s Officer Development Handbook maps leadership competencies
              across four officer levels — use it to write your own development
              expectations. (IAFC notes the handbook is under revision; its Company
              Officer Leadership program runs in three phases.){" "}
              <a href="https://www.iafc.org/topics-and-tools/resources/resource/officer-development-handbook" rel="noopener noreferrer">iafc.org</a>
            </p>
          </div>
          <div className="card">
            <span className="status">Free</span>
            <h3>NFPA Public-Education Toolkits</h3>
            <p>
              For prevention staff and public educators: Fire Prevention Week toolkits
              and lesson plans — templates, tip sheets, and campaign material, built
              for October and usable all year.{" "}
              <a href="https://firepreventionweek.org" rel="noopener noreferrer">firepreventionweek.org</a>
            </p>
          </div>
        </div>
      </section>

      <section id="inspectors-ladder">
        <h2>The Inspector&apos;s Ladder</h2>
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          Officer development as a training line: command, instruction, and inspection
          reading that works tonight, no gate — training-material requests ride the same
          email as the quote desk.
        </p>
        <p>
          <Link href="/departments#bureau-plan">The Bureau Plan &amp; the officer library →</Link>
        </p>
      </section>
    </>
  );
}
