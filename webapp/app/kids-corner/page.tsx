import type { Metadata } from "next";
import Link from "next/link";
import { StationScene } from "@/components/kids/KidsArt";
import BandSelector from "@/components/kids/BandSelector";
import BandShelf from "@/components/kids/BandShelf";
import { CHARACTERS, KIDS_NAV_CARDS, KIDS_TAGLINE } from "@/lib/kids";

/**
 * Kids Corner — Junior Fire Academy — the room's homepage
 * (master prompt Phase 2 spec; Dev Tranche 1 build, Oct 22, 2026,
 * under Eric's tempo order: everything builds now, Gate Block G
 * gates PUBLICATION only, never construction).
 *
 * WHAT THIS BUILD IS: the Phase 2 homepage — a cartoon fire-station
 * landing with the prompt's ten large illustrated navigation cards,
 * a prominent Back to The Prevention Desk control, a reduced-motion
 * design (the header truck drives only when the visitor's system
 * allows motion; see the .kids CSS), and big rounded child-friendly
 * controls on a bright palette scoped to this room (.kids).
 *
 * HONEST SLOTS (standing discipline): destinations that exist —
 * five playable games, the Coloring Station (all twenty sheets),
 * Meet the Crew, the completion certificate, the station tour, the
 * draft lessons, the draft Safety Stories, the Passport, and the
 * escape-plan builder — are live doors (Stage 4 closed the last
 * "In preparation" card). Parents & Teachers and Fire Department
 * Resources remain grown-up framed areas on this landing, and
 * since Stage 4 they door to their own grown-up surfaces — the
 * Parent & Teacher Resource Library and the Fire Department
 * Educator Toolkit (Fence 4: outbound links live on the adult
 * Start Here side; these surfaces' doors are internal only).
 *
 * FENCES, STILL CODED (MVC-6): no accounts, forms, UGC, or chat
 * here; zero commerce/recommendation/funnel on the surface;
 * analytics + commerce-chrome stand-down for this route family in
 * render code via lib/corner.ts (isKidsCornerPath covers every
 * child route beneath this page); no outbound links from the child
 * surface; no Dispatch/AI door of any kind; no mascot or program
 * marks beyond the room's own original crew (Phase 3, Fence 5 —
 * original art only, gated by cold anatomy reads + resemblance
 * check; see the Dev Tranche 1 record).
 *
 * Naming (plan §3-E): the space is Kids Corner; the program brand
 * inside it is Junior Fire Academy — "Little Learners. Big Safety
 * Skills." Child-directed teaching copy across the room draws on
 * the packet's canon-verified lines; Eric's accuracy pass
 * (Gate Block G) remains the publication gate for all of it.
 */
export const metadata: Metadata = {
  title: "Kids Corner — Junior Fire Academy",
  alternates: { canonical: "/kids-corner" },
  openGraph: {
    title: "Kids Corner — Junior Fire Academy",
    description: "Kids Corner is The Prevention Desk's family room, home of the Junior Fire Academy: free fire-safety games, coloring sheets, and lessons for young learners. No account, and no information is collected from children.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Kids Corner — Junior Fire Academy" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kids Corner — Junior Fire Academy",
    description: "Kids Corner is The Prevention Desk's family room, home of the Junior Fire Academy: free fire-safety games, coloring sheets, and lessons for young learners. No account, and no information is collected from children.",
    images: ["/og-image.png"],
  },
  description:
    "Kids Corner is The Prevention Desk's family room, home of the Junior Fire Academy: free fire-safety games, coloring sheets, and lessons for young learners. No account, and no information is collected from children.",
};

export default function KidsCornerPage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb">
        <Link href="/start-here">Start Here</Link> › <span aria-current="page">Kids Corner</span>
      </nav>

      <header className="kids-hero">
        <StationScene />
        <div className="kids-hero-text">
          <p className="kids-program">Junior Fire Academy</p>
          <h1>🧒 Kids Corner</h1>
          <p className="kids-tagline">{KIDS_TAGLINE}</p>
          <p className="kids-welcome">
            Welcome to the station! Play games, color sheets, and learn
            fire safety with Captain Blaze and the crew.
          </p>
          <div className="kids-hero-controls">
            <Link className="kids-btn kids-btn-back" href="/">
              ⬅ Back to The Prevention Desk
            </Link>
            <Link className="kids-btn kids-btn-plain" href="/start-here">
              Back to Start Here
            </Link>
          </div>
        </div>
      </header>

      {/* Age framework (Academy Stage 1): renders only when a
          grown-up has selected a band on this device; with no band
          selected it renders nothing and the room below is exactly
          the room as built. */}
      <BandShelf />

      <section aria-label="Things to do in Kids Corner">
        <div className="kids-nav-grid">
          {KIDS_NAV_CARDS.map((card) => {
            const inner = (
              <>
                <span className="kids-nav-emoji" aria-hidden="true">{card.emoji}</span>
                <span className="kids-nav-title">{card.title}</span>
                <span className="kids-nav-blurb">{card.blurb}</span>
                {card.pending && <span className="kids-status">{card.pending}</span>}
              </>
            );
            if (card.href) {
              return (
                <Link key={card.id} className="kids-nav-card" href={card.href}>
                  {inner}
                </Link>
              );
            }
            if (card.anchor) {
              return (
                <a key={card.id} className="kids-nav-card" href={`#${card.anchor}`}>
                  {inner}
                </a>
              );
            }
            // Pending card is non-interactive: the status line inside
            // (card.pending) carries the state in text. No aria-disabled
            // -- unsupported on the article role, assistive tech ignores
            // it there (Increment 29 lint cure, behavior-identical).
            return (
              <article key={card.id} className="kids-nav-card kids-nav-card-pending">
                {inner}
              </article>
            );
          })}
        </div>
      </section>

      <section aria-label="Meet the crew preview" className="kids-crew-strip">
        <h2>Meet the crew</h2>
        <div className="kids-crew-row">
          {CHARACTERS.map((c) => (
            <Link key={c.id} href="/kids-corner/meet-the-crew" className="kids-crew-chip">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.icon} alt="" width={72} height={72} className="kids-crew-icon" />
              <span>{c.name}</span>
            </Link>
          ))}
        </div>
        <p>
          <Link className="kids-btn" href="/kids-corner/meet-the-crew">
            👋 Say hello to the crew
          </Link>
        </p>
      </section>

      <section aria-label="Games in this room" className="kids-play-shelf">
        <h2>🎮 The play shelf</h2>
        <article className="kids-feature-card">
          <h3>🔎 Spot the Fire Hazard — ready to play</h3>
          <p>
            Explore the kitchen, the living room, the bedroom, the garage,
            and the classroom. Spot what could hurt someone, and learn the
            one safe thing to do: tell a trusted adult. No timers, no
            points — just spotting practice.
          </p>
          <Link className="kids-btn" href="/kids-corner/games/spot-the-fire-hazard">
            Play Spot the Fire Hazard
          </Link>
        </article>
        <div className="kids-ready-grid">
          <article className="kids-feature-card">
            <h3>🧤 Firefighter Gear Match — ready to play</h3>
            <p>
              Match equipment silhouettes to their pictures, or match written
              equipment names to the right picture.
            </p>
            <Link className="kids-btn" href="/kids-corner/games/firefighter-gear-match">
              Play Gear Match
            </Link>
          </article>
          <article className="kids-feature-card">
            <h3>🗺️ Escape Plan Challenge — ready to play</h3>
            <p>
              Practice the safe route: alarm, stay low, clear exit, meeting
              place, and stay outside.
            </p>
            <Link className="kids-btn" href="/kids-corner/games/escape-plan-challenge">
              Play Escape Plan Challenge
            </Link>
          </article>
          <article className="kids-feature-card">
            <h3>🚒 Drive the Fire Truck — ready to play</h3>
            <p>
              Guide the truck on the roads to the station. Stop at the signs,
              wait at the crosswalk — careful driving, never a race.
            </p>
            <Link className="kids-btn" href="/kids-corner/games/drive-the-fire-truck">
              Play Drive the Fire Truck
            </Link>
          </article>
          <article className="kids-feature-card">
            <h3>🔍 Junior Fire Inspector — ready to play</h3>
            <p>
              Work Inspector Ember&apos;s checklist in a kitchen and a
              classroom, and check off every hazard you find.
            </p>
            <Link className="kids-btn" href="/kids-corner/games/junior-fire-inspector">
              Play Junior Fire Inspector
            </Link>
          </article>
        </div>
      </section>

      <section aria-label="Completion certificate" className="kids-play-shelf">
        <h2>🎓 Finish and print your certificate</h2>
        <article className="kids-feature-card">
          <h3>Junior Firefighter Certificate — ready to print</h3>
          <p>
            Celebrate completed Academy activities with an educational
            participation certificate. A grown-up can add a name on the device
            for the printout — it is never uploaded or saved.
          </p>
          <Link className="kids-btn" href="/kids-corner/certificate">
            Make a certificate
          </Link>
        </article>
      </section>

      <section id="grown-ups" aria-label="For grown-ups" className="kids-grownups">
        <h2>For grown-ups — Parents, Teachers &amp; Fire Department Resources</h2>
        <p>
          Kids Corner is the Fire Prevention Division&apos;s family room, and{" "}
          <b>Junior Fire Academy</b> is the program inside it for young people
          drawn to the fire service. It is being built the slow way on purpose:
          every line written for a child passes review before it is presented
          as final, and nothing on a kids&apos; page will ever be sold.
        </p>
        <p>
          One honesty line travels with it from the first day:{" "}
          <b>
            we don&apos;t run a junior firefighter program and can&apos;t enroll
            you — your local fire department does.
          </b>
        </p>
        <p>
          Kids Corner is free, needs no account, and collects no information
          from children. There are no forms, no sign-ups, no chat, and nothing
          for sale in this room. Game progress is kept on your own device only.
        </p>
        <p>
          Two grown-up shelves support everything in this room, free and
          print-ready: the{" "}
          <b>Parent &amp; Teacher Resource Library</b> — family worksheets, a
          home fire-safety checklist, conversation guides, lesson plans by
          time band, and printable classroom resources — and the{" "}
          <b>Fire Department Educator Toolkit</b> — school-visit plans,
          station-tour activity sheets, open-house materials, and a
          Fire Prevention Week shelf for prevention divisions and public
          educators.
        </p>
        <p>
          <Link className="kids-btn kids-btn-plain" href="/kids-corner/library">
            📚 Parent &amp; Teacher Library
          </Link>{" "}
          <Link className="kids-btn kids-btn-plain" href="/kids-corner/educators">
            🏛️ Educator Toolkit
          </Link>
        </p>
        {/* The grown-up band selector (Academy Stage 1) lives in
            grown-up areas only — here and in the Parent & Teacher
            Library. It is a device-local presentation choice, not
            a consent flow and not a profile (Stages 2–3). */}
        <BandSelector />
        {/* The parent-consent door (Academy Stage 2). A LINK only:
            the consent flow itself lives on its own grown-up route
            (/junior-fire-academy), outside this room — the room's
            fences ban forms and network calls on Kids surfaces,
            and consent is a grown-up act with grown-up machinery.
            Nothing about a child is collected here or there; the
            flow records a PARENT's consent and nothing else. */}
        <p>
          <b>Junior Fire Academy profiles — for parents:</b> a profile keeps
          your child&apos;s name, band, and Passport stamps on your own device,
          and only a parent can consent to one. The guest room above needs no
          profile and never will.{" "}
          <Link className="kids-btn kids-btn-plain" href="/junior-fire-academy">
            👨‍👩‍👧 Parent consent for profiles
          </Link>
        </p>
        <p>
          The adult shelf of the Division — free pathways to FEMA Independent
          Study, CERT, CPR pointers, Stop The Bleed, and published fire-safety
          programs for families and educators — lives on the{" "}
          <Link href="/start-here">Start Here</Link> page, alongside the
          grown-up doors out to those programs.
        </p>
      </section>

      <footer className="kids-foot">
        <Link className="kids-btn kids-btn-back" href="/">
          ⬅ Back to The Prevention Desk
        </Link>
      </footer>
    </div>
  );
}
