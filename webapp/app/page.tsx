import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { qotdToday } from "@/lib/questions";
import { READINESS_LIMITS_LINE } from "@/lib/readiness-limits";

/* The homepage inherits its title/description/share cards from the root
   layout; the one thing it must declare itself is its canonical — the
   root of the site (SEO census, Oct 23, 2026). */
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/* HOMEPAGE REDESIGN (Nov 15, 2026 — Eric passed CD's design at the
   seat, 13:40 PST). Built from CD's Figma Homepage page (Design
   System file Y21rrJeWVi28WHugDGYmsd, frame 2:3, as conformed
   Nov 15, 09:31) under the filing of record: files/Homepage
   Redesign - DESIGN, FINAL DRAFT (CD) - 2026-11-14.md.
   Governing law, whole:
   · HB-1 — NO prices on the front door: the cost-contrast band is
     a DOOR to /pricing; the four figures (payers named) live
     behind it on /pricing (the Cost Contrast section seated
     there by this same build).
   · HB-2 — the hero headline is the headline of record, "Dont
     Just Know the Answer. Know Why.", printed ONCE (the closing
     signoff instance is struck); "FIND IT FAST. WALK IN READY."
     is retired whole and appears nowhere.
   · PLI's fact-retention baseline as conformed by its HB-1/HB-2
     rider (Nov 15, 2026): every section, figure, and door of the
     Nov 14 census stands on this face or behind a door it names;
     the founding line stands verbatim, once, on the Pricing Door.
   · The Station Palette as bound in the Figma file (Paper ·
     Ink Slate · Fire Red · Brass · Steel; card ground #EFE7D6)
     lands as this page's tokens (.hp scope in globals.css).
   · The ten graded Desk frames seat in their named seats
     (canva-scenes-2026-11-14 custody + emt-box-1600), each
     labeled as a generated training scene; Mental Health
     Debriefing takes NO picture; the DVIDS hero photograph and
     its credit retire whole.
   · The header and footer are the estate's chrome (the ONE
     footer form of record) and stand untouched by this build.
   Named dispositions beyond the design's bands: the sticky
   phone CTA comes off (its two doors stand at the hero and the
   foot doors); the "Study on any device" line keeps its seat
   under the Test Your Knowledge door, as today; the worked-proof
   pointer inside Door 1 conforms to the sample's door (the
   homepage exhibit it once named is off this face since
   Nov 8, 2026). Build record: files/Homepage Redesign - BUILD
   RECORD (App) - 2026-11-15.md. */

/* The DAILY SIZE-UP band's question (design band 11): today's
   question, drawn LIVE from the QOTD pool (qotdToday — the same
   draw the Daily Size-Up surface serves), never hardcoded.
   Runtime data, so it rides the estate's pattern: an async child
   behind Suspense, awaited on connection(), streaming into the
   static shell. The answer is NOT shown — every answer doors to
   /qotd, the one answering face, where the answer registers. */
async function QotdBoxQuestion() {
  await connection();
  const q = qotdToday();
  return (
    <>
      <p className="dispatch-q" style={{ fontWeight: 600, margin: 0 }}>{q.stem}</p>
      <div className="dispatch-opts">
        {q.options.map((o, i) => (
          <Link key={i} className="dispatch-opt" href="/qotd">
            <span className="dispatch-opt-letter" aria-hidden="true">
              {String.fromCharCode(65 + i)}
            </span>{" "}
            {o}
          </Link>
        ))}
      </div>
    </>
  );
}

const ARROW = (
  <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true">
    <path d="M1 6 H20 M14 1 L20 6 L14 11" fill="none" stroke="currentColor" strokeWidth="2.4" />
  </svg>
);

type DoorPhoto = { base: string; alt: string; dir?: string; ladder?: number[] };

function DoorHead({ photo, sizes }: { photo: DoorPhoto; sizes: string }) {
  const dir = photo.dir ?? "homepage";
  const ladder = photo.ladder ?? [480, 768, 1024, 1600];
  return (
    <figure className="hp-door-photo">
      <img
        src={`/brand/${dir}/${photo.base}-1024.webp`}
        srcSet={ladder.map((w) => `/brand/${dir}/${photo.base}-${w}.webp ${w}w`).join(", ")}
        sizes={sizes}
        alt={photo.alt}
        loading="lazy"
        decoding="async"
      />
      <figcaption className="hp-scene-label">Generated training scene</figcaption>
    </figure>
  );
}

function TrainingDoor({
  href,
  photo,
  title,
  desc,
  ticks,
  foot,
  crosses,
}: {
  href: string;
  photo: DoorPhoto;
  title: string;
  desc: string;
  ticks: string[];
  foot: string;
  crosses?: { href: string; label: string }[];
}) {
  const body = (
    <>
      <DoorHead photo={photo} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 380px" />
      <span className="hp-door-body">
        <h3>{title}</h3>
        <p className="hp-door-desc">{desc}</p>
        <ul className="hp-door-ticks">
          {ticks.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <span className="hp-door-foot">
          {foot} {ARROW}
        </span>
      </span>
    </>
  );
  if (!crosses) {
    return (
      <Link className="hp-door" href={href}>
        {body}
      </Link>
    );
  }
  return (
    <div className="hp-door">
      <Link className="hp-door-main" href={href}>
        {body}
      </Link>
      {crosses.map((c) => (
        <Link key={c.href + c.label} className="hp-door-cross" href={c.href}>
          {c.label} {ARROW}
        </Link>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <div className="hpr">
      {/* BAND 2 — HERO. The headline of record (HB-2) · the study
          line verbatim from the standing bytes · the credential
          strip as live (the six-name authority line) · the two
          doors as live · the Apparatus Bay plate in the seat the
          DVIDS photograph held, its generated-scene label in the
          seat the DVIDS credit line held. The DVIDS photograph
          and its credit retire whole. */}
      <section className="hp-hero" aria-label="The Prevention Desk">
        <p className="hp-credential">IFSTA · NFPA · ICC · NREMT · FEMA · DOT</p>
        <h1 className="hp-headline">Don't Just Know the Answer. Know Why.</h1>
        <p className="hp-studyline">
          Study for the certifications the fire service runs on — built from the book,
          taught until it makes sense.
        </p>
        <div className="hp-hero-doors">
          <Link className="hp-btn" href="#certifications">
            Find Your Certification
          </Link>
          <Link className="hp-btn hp-btn-outline" href="/practice/ff1">
            Try the Free Sample
          </Link>
        </div>
        <figure className="hp-hero-plate">
          <img
            src="/brand/homepage/apparatus-bay-1600.webp"
            srcSet="/brand/homepage/apparatus-bay-480.webp 480w, /brand/homepage/apparatus-bay-768.webp 768w, /brand/homepage/apparatus-bay-1024.webp 1024w, /brand/homepage/apparatus-bay-1600.webp 1600w"
            sizes="(max-width: 1240px) 94vw, 1200px"
            alt="The apparatus bay: two engines at the racks, gear racks and hose shelves along the wall."
            decoding="async"
          />
          <figcaption className="hp-scene-label">Generated training scene</figcaption>
        </figure>
      </section>

      {/* BAND 3 — THE INTENT DOORS: the chooser band as live
          (title + the four intent doors, labels and destinations
          unchanged), in the design's card form. The hero's Find
          Your Certification door anchors here. */}
      <section id="certifications" className="hp-band" aria-label="Find your training">
        <h2 className="hp-band-title">What brings you to the Desk?</h2>
        <nav className="hp-intents" aria-label="Start from your goal">
          <Link className="hp-intent" href="/store">
            Prepare for an Exam {ARROW}
          </Link>
          <Link className="hp-intent" href="/cadet">
            Start a Fire-Service Career {ARROW}
          </Link>
          <Link className="hp-intent" href="/profile/success">
            Advance My Certification {ARROW}
          </Link>
          <Link className="hp-intent" href="/fire-education">
            Explore Fire Safety {ARROW}
          </Link>
        </nav>

        {/* BANDS 4–6 — TRAINING PATHS: the three training doors,
            each with its graded frame at its head and its rows
            inside the door (the standing card anatomy: picture →
            title → line → tick rows → destination foot; the
            whole card is the door). Cross-doors surface at the
            Firefighter and Fire Prevention doors, as live. */}
        <h2 className="hp-paths-title">TRAINING PATHS</h2>
        <div className="hp-doors">
          <TrainingDoor
            href="/cert/firefighter"
            photo={{
              base: "gear-layout",
              alt: "The fireground kit in a row: turnouts, helmet, SCBA, a hose roll, an axe, and a pike pole.",
            }}
            title="Firefighter Training"
            desc="Every fireground certification, one door."
            ticks={["Firefighter I", "Firefighter II", "Driver/Operator", "Fire Officer I"]}
            foot="Firefighter certifications"
            crosses={[{ href: "/cert/hazmat", label: "HazMat — its own track" }]}
          />
          <TrainingDoor
            href="/cert/emt"
            photo={{
              base: "emt-box",
              dir: "track-bands",
              ladder: [640, 1024, 1600],
              alt: "Two EMTs checking supplies at the patient compartment of an ambulance.",
            }}
            title="EMS & NREMT"
            desc="EMT and NREMT exam preparation."
            ticks={["EMT exam preparation", "NREMT study resources", "EMS learning tools"]}
            foot="EMS training"
          />
          <TrainingDoor
            href="/cert/fire-inspector"
            photo={{
              base: "inspector-at-work",
              alt: "An inspector's hand on a panic bar, eyes on the EXIT sign above the door.",
            }}
            title="Fire Prevention"
            desc="Inspector certifications and code study."
            ticks={[
              "Fire Inspector I",
              "Fire Inspector II",
              "NFPA Certified Fire Inspector",
              "Inspection scenarios",
              "Code-related educational resources",
            ]}
            foot="Fire Prevention training"
            crosses={[
              { href: "/inspection", label: "Walk the Inspection — Inspection Simulator" },
              { href: "/code-watch", label: "The Code Watch — exam and code changes, dated as they land" },
            ]}
          />
        </div>

        {/* BANDS 7–9 — THE SECOND DOOR ROW: Study & Practice ·
            My Career · Departments & Crews, same door form. */}
        <div className="hp-doors">
          <TrainingDoor
            href="/profile"
            photo={{
              base: "hands-at-the-coupling",
              alt: "Gloved hands making a hose coupling connection.",
            }}
            title="Study & Practice"
            desc="Practice, flashcards, games, and the daily question."
            ticks={[
              "Practice exams",
              "Flashcards",
              "Study games",
              "Question of the Day",
              "Progress and readiness tools",
            ]}
            foot="Study & Practice"
          />
          <TrainingDoor
            href="/profile"
            photo={{
              base: "scba-donning",
              alt: "A firefighter donning an SCBA pack, straps tightening, facepiece staged.",
            }}
            title="My Career"
            desc="Passport, applications, and interview prep."
            ticks={[
              "Career Passport",
              "Applications",
              "Resume assistance",
              "Interview preparation",
              "Career development",
            ]}
            foot="My Career"
          />
          <TrainingDoor
            href="/app/departments.html"
            photo={{
              base: "training-evolution",
              alt: "A training evolution in progress: a tower ladder up and a crew advancing a line.",
            }}
            title="Departments & Crews"
            desc="Seats, instructors, and crew training."
            ticks={[
              "Department training",
              "Crew seats",
              "Instructor resources",
              "Training management options",
            ]}
            foot="Departments"
          />
        </div>
      </section>

      {/* BAND 10 — PREVENTION & COMMUNITY EDUCATION: the big
          door as a full-width dark band, picture at its left,
          its line merged as the design prints it (the standing
          descriptor + its "all ages, free" foot). */}
      <section className="hp-band10" aria-label="Prevention and Community Education">
        <Link className="hp-band10-door" href="/fire-education">
          <span className="hp-band10-photo">
            <img
              src="/brand/homepage/school-visit-1024.webp"
              srcSet="/brand/homepage/school-visit-480.webp 480w, /brand/homepage/school-visit-768.webp 768w, /brand/homepage/school-visit-1024.webp 1024w, /brand/homepage/school-visit-1600.webp 1600w"
              sizes="(max-width: 900px) 100vw, 560px"
              alt="A firefighter holding a helmet down for a class of schoolchildren, seen from behind the class."
              loading="lazy"
              decoding="async"
            />
            <span className="hp-scene-label">Generated training scene</span>
          </span>
          <span className="hp-band10-body">
            <h2>Prevention &amp; Community Education</h2>
            <p>
              Kids Corner · Fire Prevention Week documents · hand-outs · articles · tips —
              all ages, free.
            </p>
          </span>
        </Link>
      </section>

      {/* BAND 11 — THE DAILY SIZE-UP: today's question drawn
          live (machinery untouched), its answers clickable to
          /qotd, its door, and the Help Me Choose · About ·
          Contact / Support line as live — with the Size-Up
          plate beside it. */}
      <section className="hp-band" aria-label="The Daily Size-Up">
        <div className="hp-sizeup">
          <div className="hp-sizeup-main">
            <p className="hp-eyebrow">Question of the Day</p>
            <h2 className="hp-band-title">The Daily Size-Up</h2>
            <Suspense fallback={<p>Today&apos;s question — drawn fresh every day.</p>}>
              <QotdBoxQuestion />
            </Suspense>
            <p className="hp-sizeup-line">
              A new question every day — answered, and cited to the book.
            </p>
            <p className="hp-sizeup-door">
              <Link href="/qotd">Answer Today&apos;s Question →</Link>
            </p>
            <nav className="hp-minidoors" aria-label="Help, account, and the Desk">
              <Link className="hp-minidoor" href="/help">
                Help Me Choose
              </Link>
              <span className="hp-minidoor hp-minidoor-staged" aria-label="About the Prevention Desk — still completing">
                About <span className="hp-minidoor-state">still completing</span>
              </span>
              <Link className="hp-minidoor" href="/help">
                Contact / Support
              </Link>
              <Link className="hp-minidoor" href="/login">
                Sign In
              </Link>
            </nav>
          </div>
          <figure className="hp-sizeup-plate">
            <img
              src="/brand/homepage/size-up-building-1-1024.webp"
              srcSet="/brand/homepage/size-up-building-1-480.webp 480w, /brand/homepage/size-up-building-1-768.webp 768w, /brand/homepage/size-up-building-1-1024.webp 1024w, /brand/homepage/size-up-building-1-1600.webp 1600w"
              sizes="(max-width: 900px) 100vw, 520px"
              alt="A corner commercial building: storefront front and service side."
              loading="lazy"
              decoding="async"
            />
            <figcaption className="hp-scene-label">Generated training scene</figcaption>
          </figure>
        </div>
      </section>

      {/* BAND 12 — HOW THE DESK WORKS: the prose becomes three
          doors (the estate's word-and-plus pattern: the full
          text one click deep inside each door, default shut),
          its short line standing under the heading, and the
          Corrections Register at the band's foot, as the design
          seats it. */}
      <section className="hp-band" aria-label="How the Desk works">
        <h2 className="hp-band-title">How the Desk Works</h2>
        <p className="hp-works-line">
          Original questions written from the source, timed runs with a readiness read
          that tells you plainly, and Career Passport walking the hallway with you.
        </p>
        <div className="hp-works">
          <details className="hp-workdoor">
            <summary>
              <h3>Original Questions Written From the Source</h3>
              <span className="wp-mark" aria-hidden="true">+</span>
            </summary>
            <div className="hp-workdoor-body">
              <p>
                Questions across every study bank, plus a timed Fire Inspector II set. Every one
                written for the Desk from the texts the exams are built on — IFSTA and NFPA 1010
                for firefighters, the ICC codes for inspectors, NFPA standards for the CFI, Brady and AAOS
                for EMTs, NFPA 470 and the DOT ERG for HazMat. Wherever a code section governs
                an answer, the citation rides with it, so you learn the why — not just the letter.
              </p>
              <p>
                Built by professionals, backed by the code, and built around one
                idea: nobody trains alone.
              </p>
              <p>
                Firefighter prep is built on the IFSTA Essentials teaching line, keyed to the
                NFPA job performance requirements. Inspector prep is keyed to ICC &amp; NFPA.
              </p>
              <p>
                Built on NFPA 1010 (2024) — Washington certifies to NFPA 1010 (2024). ICC on the
                2021 IFC / IBC · NFPA CFI on NFPA 1030 (2024), NFPA 1 (2024), NFPA 101 (2024).
                Built on NFPA 470 (2022) and the DOT ERG.
              </p>
              <p>
                The worked proof lives one door in, at the sample — a real question with its
                worked answer and citation stands open in the free sample.
              </p>
            </div>
          </details>
          <details className="hp-workdoor">
            <summary>
              <h3>Timed Runs and a Readiness Read</h3>
              <span className="wp-mark" aria-hidden="true">+</span>
            </summary>
            <div className="hp-workdoor-body">
              <p>
                Sims that run at real test pace, scores broken out by domain, and a Tool Roll
                read that tells you exactly where you stand — what&apos;s solid, what&apos;s thin,
                and what to drill next.
              </p>
              <p>{READINESS_LIMITS_LINE}</p>
            </div>
          </details>
          <details className="hp-workdoor">
            <summary>
              <h3>Career Passport Walks the Hallway</h3>
              <span className="wp-mark" aria-hidden="true">+</span>
            </summary>
            <div className="hp-workdoor-body">
              <p>
                Between ready and hired stands a hallway of doors: application, written, physical,
                background, oral board, offer. Career Passport walks every one with you — a resume
                builder, application support, and a Cadet stage built for each door, so passing
                the exam is the start of the plan, not the end of it.
              </p>
            </div>
          </details>
        </div>
        <p className="hp-register">
          Every correction on the Desk&apos;s record, published — the date, the item, what
          was wrong, what changed: the{" "}
          <Link href="/corrections">Corrections Register</Link> carries every decided
          content-error report, with its dated correction when an item was fixed.
        </p>
      </section>

      {/* BAND 13 — TEST YOUR KNOWLEDGE: the front-page tools
          door, its "still completing" stated as plainly as
          today. The "Study on any device" line keeps its seat
          directly under the door, as today. */}
      <section className="hp-band" aria-label="Test Your Knowledge">
        <Link className="hp-tools" href="/test-your-knowledge">
          <span className="hp-tools-body">
            <span className="hp-tools-title">Test Your Knowledge</span>
            <span className="hp-tools-desc">
              Free tools in one place — and the pre-test, still completing, that will
              show your strengths and weak sections before you study.
            </span>
          </span>
          <span className="hp-tools-foot">
            Open the tools {ARROW}
          </span>
        </Link>
        <p className="hp-device-line">
          Study in your browser, on any device — phone included. The app is on its way.
        </p>
      </section>

      {/* BAND 14 — THE PRICING DOOR (HB-1): the cost-contrast
          band re-formed as a door to /pricing. NO figure of any
          kind renders on this face; the full contrast stands
          behind the door, on /pricing, retained under PLI's
          baseline. The founding line keeps its seat on the door
          face, verbatim, once (PLI's determination: it carries
          no figure). */}
      <section className="hp-band hp-pricing" aria-label="Pricing">
        <p className="hp-pricing-eyebrow">PRICING</p>
        <h2 className="hp-band-title">The Cost Contrast</h2>
        <p className="hp-pricing-line">
          Pricing, plainly — one-time packets; PLUS one payment per term, never a renewal.
        </p>
        <p className="hp-pricing-door">
          <Link href="/pricing">See pricing ›</Link>
        </p>
        <p className="hp-founding">
          Founding prices — for the founders who join now and grow with us. When
          prices step up, founders keep theirs.
        </p>
      </section>

      {/* BAND 15 — THE FOOT DOORS: Station Store (the pumper
          profile) · Mental Health Debriefing (NO picture,
          deliberately) · the first readers · the free sample ·
          join free. */}
      <section className="hp-band" aria-label="More doors">
        <nav className="hp-footdoors">
          <Link className="hp-footdoor" href="/station-store">
            <figure className="hp-footdoor-photo">
              <img
                src="/brand/homepage/fire-engine-side-768.webp"
                srcSet="/brand/homepage/fire-engine-side-480.webp 480w, /brand/homepage/fire-engine-side-768.webp 768w, /brand/homepage/fire-engine-side-1024.webp 1024w"
                sizes="(max-width: 700px) 50vw, 224px"
                alt="A fire engine in straight side view: the pumper profile."
                loading="lazy"
                decoding="async"
              />
              <figcaption className="hp-scene-label">Generated training scene</figcaption>
            </figure>
            <span className="hp-footdoor-name">Station Store</span>
          </Link>
          <Link className="hp-footdoor hp-footdoor-plain" href="/profession/wellbeing">
            <span className="hp-footdoor-name">Mental Health Debriefing</span>
          </Link>
          <Link className="hp-footdoor hp-footdoor-plain" href="/reviews">
            <span className="hp-footdoor-name">Read what the first readers said</span>
          </Link>
          <Link className="hp-footdoor hp-footdoor-plain" href="/practice/ff1">
            <span className="hp-footdoor-name">Try the free sample</span>
          </Link>
          <Link className="hp-footdoor hp-footdoor-plain" href="/signup">
            <span className="hp-footdoor-name">Join free</span>
          </Link>
        </nav>
      </section>
    </div>
  );
}
