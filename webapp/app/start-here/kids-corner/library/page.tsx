import type { Metadata } from "next";
import Link from "next/link";
import { LESSONS } from "@/lib/kids-lessons";
import { TIME_BANDS } from "@/lib/kids-library";
import BandSelector from "@/components/kids/BandSelector";

/**
 * Parent & Teacher Resource Library (prompt Phase 12; Dev
 * Stage 4, 2026-10-23). A GROWN-UP surface: the adult side of
 * the Kids Corner fence. Everything here is free, printable,
 * and collects nothing — printables print, worksheets are
 * finished by hand, and every door is internal (Fence 4:
 * outbound program links live on the adult Start Here side).
 *
 * Every resource names its age recommendation, its objective,
 * and its sources (Phase 12's closing requirement). Items that
 * door to lessons or stories carry those items' published status.
 * Safety bingo is a teacher-library printable staged under the
 * Gate Block G D-4 lean and labeled DRAFT wherever it appears;
 * word searches stand beside it on the D-5 path (teacher-library
 * printable, built after the word-games fork was ruled SHIP
 * F-1(b)) and carry the same DRAFT marking.
 */
export const metadata: Metadata = {
  title: "Parent & Teacher Resource Library — Kids Corner",
  alternates: { canonical: "/start-here/kids-corner/library" },
  openGraph: {
    title: "Parent & Teacher Resource Library — Kids Corner",
    description: "Free grown-up resources that support Kids Corner: family worksheets, a home fire-safety checklist, conversation guides, lesson plans by time band, and printable classroom resources. No account, nothing collected.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Parent & Teacher Resource Library — Kids Corner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Parent & Teacher Resource Library — Kids Corner",
    description: "Free grown-up resources that support Kids Corner: family worksheets, a home fire-safety checklist, conversation guides, lesson plans by time band, and printable classroom resources. No account, nothing collected.",
    images: ["/og-image.png"],
  },
  description:
    "Free grown-up resources that support Kids Corner: family worksheets, a home fire-safety checklist, conversation guides, lesson plans by time band, and printable classroom resources. No account, nothing collected.",
};

const R = "/start-here/kids-corner";

export default function LibraryPage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb">
        <Link href="/start-here">Start Here</Link> ›{" "}
        <Link href={R}>Kids Corner</Link> ›{" "}
        <span aria-current="page">Parent &amp; Teacher Library</span>
      </nav>

      <header className="kids-subhead">
        <h1>📚 Parent &amp; Teacher Resource Library</h1>
        <p className="kids-welcome">
          For grown-ups. Everything in Kids Corner is built for a child
          and a grown-up together — this library is your shelf: the
          worksheets, checklists, conversation guides, and classroom
          printables that go with the room. Free, always. Print anything.
          Nothing here asks you — or any child — for information.
        </p>
      </header>

      <p className="kids-draft-banner" role="note">
        📚 Every resource on this shelf names its ages, its objective,
        and its sources — and items that open a lesson or story open a
        published lesson or story. Print what you need, and check the
        version line printed on each sheet before a big print run.
      </p>

      {/* The grown-up band selector (Junior Fire Academy Stage 1 —
          the age framework). This Parents & Teachers area is one
          of the two grown-up surfaces that carry it; the choice is
          device-local, collects nothing, and gates nothing. */}
      <BandSelector />

      {/* The parent-consent door (Junior Fire Academy Stage 2).
          A LINK only — the consent flow lives on its own grown-up
          route (/junior-fire-academy), outside the room, because
          the room's fences ban forms and network calls on Kids
          surfaces and consent is a grown-up act. The flow records
          a PARENT's consent; nothing about any child is collected
          here or there. */}
      <p>
        <b>Junior Fire Academy profiles:</b> when profile creation opens,
        a child&apos;s progress can belong to them on your device — and only
        a parent&apos;s consent can enable it. Read what a profile holds,
        what we receive (nothing about your child), and consent or manage
        your consent here:{" "}
        <Link className="kids-btn kids-btn-plain" href="/junior-fire-academy">
          👨‍👩‍👧 Parent consent for profiles
        </Link>
      </p>

      <h2>👨‍👩‍👧 For parents &amp; families</h2>
      <div className="kids-badge-grid">
        <article className="kids-badge-card">
          <p className="kids-badge-emoji" aria-hidden="true">🗺️</p>
          <h3>Build your family escape plan</h3>
          <p>The room&apos;s escape-plan builder: draw your home, mark two ways out of every room, star your meeting place. The plan lives in your browser and your printer — never on our servers.</p>
          <p className="kids-fineprint">Ages: families with children 4–11 · Sources: packet §1 (USFA / NFPA escape planning)</p>
          <Link className="kids-btn kids-btn-plain" href={`${R}/escape-plan`}>Open the builder →</Link>
        </article>

        <article className="kids-badge-card">
          <p className="kids-badge-emoji" aria-hidden="true">⭐</p>
          <h3>Family meeting-place worksheet</h3>
          <p>One printed page, finished together by hand: your meeting place, the address to say to 9-1-1, who helps whom, and your two drill days this year.</p>
          <p className="kids-fineprint">Ages: family-completed at every age (ages 5–7 dictate, a grown-up writes) · Sources: packet §2 WS-01…WS-11</p>
          <Link className="kids-btn kids-btn-plain" href={`${R}/library/meeting-place-worksheet`}>Print the worksheet →</Link>
        </article>

        <article className="kids-badge-card">
          <p className="kids-badge-emoji" aria-hidden="true">🏠</p>
          <h3>Home fire safety checklist</h3>
          <p>Fifteen checks, each with its source: alarms and where they belong, the monthly test, the 10-year rule, the kitchen and heater distances, and the adult jobs — assigning help, visible house numbers, burn care.</p>
          <p className="kids-fineprint">Ages: grown-ups · Sources: packet §10 (parent copy) + NFPA cooking / candle / heating tips</p>
          <Link className="kids-btn kids-btn-plain" href={`${R}/library/home-safety-checklist`}>Print the checklist →</Link>
        </article>

        <article className="kids-badge-card">
          <p className="kids-badge-emoji" aria-hidden="true">🚨</p>
          <h3>Smoke alarm education</h3>
          <p>Do Lesson 2 together first — what the beep means, what a chirp means — then walk your own home&apos;s alarms with the checklist in hand.</p>
          <p className="kids-fineprint">Ages: 4–8 with a grown-up · Sources: packet §3 SA-01…SA-09 · Lesson 2 is published</p>
          <Link className="kids-btn kids-btn-plain" href={`${R}/lessons/lesson-2`}>Lesson 2: Smoke Alarms →</Link>
        </article>

        <article className="kids-badge-card">
          <p className="kids-badge-emoji" aria-hidden="true">💬</p>
          <h3>Fire safety conversation guides</h3>
          <p>Three conversations, each already scripted as a lesson you do together: who firefighters are (Lesson 1), how your family talks about calling 9-1-1 (Lesson 5), and the grown-up-tools talk (Lesson 7).</p>
          <p className="kids-fineprint">Ages: 4–8 (the 9-1-1 speaking script is ages 6+) · Sources: the lessons name theirs · All are published</p>
          <Link className="kids-btn kids-btn-plain" href={`${R}/lessons`}>Open the lessons →</Link>
        </article>

        <article className="kids-badge-card">
          <p className="kids-badge-emoji" aria-hidden="true">🌦️</p>
          <h3>Emergency preparedness activities</h3>
          <p>Lesson 9 and Story 5 are the same activity from two sides: check the family kit together, know your meeting place, and let the kids do the checking.</p>
          <p className="kids-fineprint">Ages: 4–8 with a grown-up · Sources: Ready Kids / Ready.gov · Both are published</p>
          <Link className="kids-btn kids-btn-plain" href={`${R}/lessons/lesson-9`}>Lesson 9: Preparedness →</Link>{" "}
          <Link className="kids-btn kids-btn-plain" href={`${R}/stories/story-5`}>Story 5: The Kit →</Link>
        </article>

        <article className="kids-badge-card">
          <p className="kids-badge-emoji" aria-hidden="true">🎨</p>
          <h3>Coloring packs</h3>
          <p>All twenty coloring sheets print free, each carrying the room&apos;s credit and version line, and each also colors on screen in the Online Coloring Station.</p>
          <p className="kids-fineprint">Ages: 3–11 · Sources: packet §6 caption canon on the gear sheets</p>
          <Link className="kids-btn kids-btn-plain" href={`${R}/coloring`}>Open the Coloring Station →</Link>
        </article>

        <article className="kids-badge-card">
          <p className="kids-badge-emoji" aria-hidden="true">🎲</p>
          <h3>Games to play together</h3>
          <p>The room&apos;s five games play on screen, free, with a grown-up beside the player. The one printable game lives in the teacher shelf below: safety bingo, for a table or a classroom.</p>
          <p className="kids-fineprint">Ages: 4–11 by game · Sources: each game names its canon on its page</p>
          <Link className="kids-btn kids-btn-plain" href={R}>See the games →</Link>
        </article>

        {/* LAUNCH STATE (Gate-Off Readiness Ledger, Oct 26, 2026;
            census item 7): the Seasonal safety resources card stood
            here in an "In preparation" state. HIDDEN at gate-off —
            the card returns when the first seasonal shelf is
            written, not before. */}
      </div>

      <h2>🍎 For teachers &amp; classrooms</h2>
      <div className="kids-badge-grid">
        <article className="kids-badge-card">
          <p className="kids-badge-emoji" aria-hidden="true">📋</p>
          <h3>Lesson plans: 15 · 30 · 45 minutes</h3>
          <p>Three time bands over the Academy lessons, below on this page — what to run, in what order, and what each band is best for. Preschool and early-elementary framing throughout.</p>
          <p className="kids-fineprint">Ages: preschool–grade 3 · Sources: the Academy lessons (published)</p>
          <a className="kids-btn kids-btn-plain" href="#lesson-plans">See the time bands ↓</a>
        </article>

        <article className="kids-badge-card">
          <p className="kids-badge-emoji" aria-hidden="true">🅱️</p>
          <h3>Safety bingo — printable</h3>
          <p className="kids-status">📝 Draft — staged for ruling</p>
          <p>Four picture cards and a caller&apos;s list, printed and played at a table — a classroom resource, not an on-screen game. Every picture is named from the room&apos;s canon.</p>
          <p className="kids-fineprint">Ages: 4–8 · Sources: packet §6 + §8 (C9-05) · Status: Gate Block G item D-4 posture</p>
          <Link className="kids-btn kids-btn-plain" href={`${R}/library/bingo`}>Print safety bingo →</Link>
        </article>

        <article className="kids-badge-card">
          <p className="kids-badge-emoji" aria-hidden="true">🔤</p>
          <h3>Firefighter vocabulary sheet</h3>
          <p>Sixteen words a young class meets in the room — helmet to meeting place — each with one plain meaning. Print it, read it together, pin it by the door.</p>
          <p className="kids-fineprint">Ages: 4–8, read aloud · Sources: packet §6 caption canon (factual captions only)</p>
          <Link className="kids-btn kids-btn-plain" href={`${R}/library/vocabulary`}>Print the vocabulary →</Link>
        </article>

        <article className="kids-badge-card">
          <p className="kids-badge-emoji" aria-hidden="true">🧤</p>
          <h3>Matching exercises</h3>
          <p>Firefighter Gear Match is the room&apos;s matching exercise: ten gear items, by picture or by word. Bring the class to the room, or run it on the classroom screen.</p>
          <p className="kids-fineprint">Ages: 4–8 · Sources: packet §6 ensemble canon, on the game&apos;s page</p>
          <Link className="kids-btn kids-btn-plain" href={`${R}/games/firefighter-gear-match`}>Open Gear Match →</Link>
        </article>

        <article className="kids-badge-card">
          <p className="kids-badge-emoji" aria-hidden="true">🖼️</p>
          <h3>Classroom posters &amp; art</h3>
          <p>The coloring sheets print full-page on letter paper and pin up as classroom art — the station sign, the badge banner, and the crew are the room&apos;s posters today, drawn as Desk originals.</p>
          <p className="kids-fineprint">Ages: all · Sources: the Coloring Station (20 sheets, honestly counted there)</p>
          <Link className="kids-btn kids-btn-plain" href={`${R}/coloring`}>Pick a sheet to print →</Link>
        </article>

        <article className="kids-badge-card">
          <p className="kids-badge-emoji" aria-hidden="true">🎒</p>
          <h3>Take-home family assignments</h3>
          <p>Every Academy lesson ends with a do-it-together family activity. The full list is below on this page — pick the week&apos;s lesson and send its activity home.</p>
          <p className="kids-fineprint">Ages: families of ages 4–8 · Sources: the lessons (published)</p>
          <a className="kids-btn kids-btn-plain" href="#take-home">See all ten ↓</a>
        </article>

        <article className="kids-badge-card">
          <p className="kids-badge-emoji" aria-hidden="true">🔍</p>
          <h3>Word searches — printable</h3>
          <p className="kids-status">📝 Draft — staged for ruling</p>
          <p>Four graded letter puzzles and their answer keys, printed and solved in pencil — a classroom resource, not an on-screen game. Every hidden word is a word from the vocabulary sheet above.</p>
          <p className="kids-fineprint">Ages: 4–11 by puzzle · Sources: packet §6 vocabulary canon · Status: Gate Block G item D-5 path</p>
          <Link className="kids-btn kids-btn-plain" href={`${R}/library/word-search`}>Print the word searches →</Link>
        </article>
      </div>

      <section id="lesson-plans" className="kids-grownups" aria-label="Lesson plans by time band">
        <h2>📋 Lesson plans by time band</h2>
        {TIME_BANDS.map((band) => (
          <article key={band.band} className="kids-feature-card">
            <h3>{band.band}</h3>
            <p>{band.shape}</p>
            <p><b>Best for:</b> {band.bestFor}</p>
          </article>
        ))}
        <p>
          The Academy&apos;s lessons are published — every script has
          passed the Academy&apos;s expert accuracy review; recordings
          are not yet made, and the Listen button reads each script
          with the device&apos;s voice. Objectives and sources are
          printed on every lesson page.
        </p>
        <p>
          <Link className="kids-btn kids-btn-plain" href={`${R}/lessons`}>Open the Fire Safety Academy →</Link>
        </p>
      </section>

      <section id="take-home" className="kids-grownups" aria-label="Take-home family assignments">
        <h2>🎒 Take-home family assignments — all ten lessons</h2>
        <p>
          Send one home per lesson, or the whole set across a Fire
          Prevention Week unit. Each is the lesson&apos;s own completion
          activity, word for word.
        </p>
        {LESSONS.map((lesson) => (
          <p key={lesson.id}>
            <b>Lesson {lesson.number}: {lesson.title}</b> — {lesson.activity}{" "}
            <Link href={`${R}/lessons/${lesson.id}`}>Open the lesson →</Link>
          </p>
        ))}
      </section>

      <section className="kids-grownups" aria-label="How this library works">
        <h2>How this library works</h2>
        <p>
          <b>Free, and no child data — here either.</b> The library never
          asks a child for anything: printables print, worksheets are
          finished by hand in pencil, and the only typing anywhere in
          Kids Corner remains the grown-up-typed name on the completion
          certificate, which never leaves the device. Doors on this page
          are internal; the grown-up doors OUT to national programs live
          on the adult <Link href="/start-here">Start Here</Link> page.
        </p>
        <p>
          <b>Spotted an error?</b> The reporting process lives in the{" "}
          <Link href={`${R}/educators`}>Fire Department Educator Toolkit</Link>{" "}
          — every safety line here traces to a named published source, and
          corrections are made against those sources, in the open.
        </p>
      </section>

      <footer className="kids-foot">
        <Link className="kids-btn kids-btn-back" href={R}>
          ⬅ Back to Kids Corner
        </Link>
      </footer>
    </div>
  );
}
