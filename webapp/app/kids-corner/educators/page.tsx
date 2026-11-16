import type { Metadata } from "next";
import Link from "next/link";
import {
  OPEN_HOUSE,
  PRESENTATION_OUTLINE,
  REPORT_INACCURACY,
  VISIT_OUTLINE,
} from "@/lib/kids-library";
import KidsDoor from "@/components/kids/KidsDoor";

/**
 * Fire Department Educator Toolkit (prompt Phase 13; Dev
 * Stage 4, 2026-10-23). A GROWN-UP surface for fire prevention
 * divisions and public educators: school-visit lesson plans,
 * station-tour activity sheets, open-house materials, Fire
 * Prevention Week resources, safety presentation templates,
 * certificates, family handouts, and classroom game doors —
 * free, with no membership, exactly as Phase 13 specifies.
 *
 * FENCES, UNCHANGED: this is the adult side of the fence. The
 * kids' surfaces' postures are untouched; the toolkit collects
 * nothing (its report-an-inaccuracy process runs through the
 * Desk's adult channels — this room has no forms, by fence),
 * and every door is internal (Fence 4).
 */
export const metadata: Metadata = {
  title: "Fire Department Educator Toolkit — Kids Corner",
  alternates: { canonical: "/kids-corner/educators" },
  openGraph: {
    title: "Fire Department Educator Toolkit — Kids Corner",
    description: "Free toolkit for fire prevention educators: school-visit plans, station-tour activity sheets, open-house materials, a Fire Prevention Week shelf, and a presentation template. No membership, nothing collected.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Fire Department Educator Toolkit — Kids Corner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Fire Department Educator Toolkit — Kids Corner",
    description: "Free toolkit for fire prevention educators: school-visit plans, station-tour activity sheets, open-house materials, a Fire Prevention Week shelf, and a presentation template. No membership, nothing collected.",
    images: ["/og-image.png"],
  },
  description:
    "Free toolkit for fire prevention educators: school-visit plans, station-tour activity sheets, open-house materials, a Fire Prevention Week shelf, and a presentation template. No membership, nothing collected.",
};

const R = "/kids-corner";

export default function EducatorsPage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb">
        <Link href={R}>Kids Corner</Link> ›{" "}
        <span aria-current="page">Educator Toolkit</span>
      </nav>

      <header className="kids-subhead">
        <h1>🏛️ Fire Department Educator Toolkit</h1>
        <p className="kids-welcome">
          For prevention divisions and public educators. Everything in
          this toolkit is free to use with your own community — no
          membership, no sign-up, no fee, and nothing collected from
          you or from any child. Print it, teach from it, hand it out.
        </p>
      </header>

      <p className="kids-draft-banner" role="note">
        🏛️ These outlines are written against the room&apos;s verified
        teaching canon; items that door to lessons, stories, or games
        open the room&apos;s own surfaces, with their own status labels.
        Check an item&apos;s version line before a big print run.
      </p>

      <KidsDoor id="school-visit" className="kids-grownups" ariaLabel="School visit lesson plan" title="🏫 School visit lesson plan — the 50-minute visit">
        {VISIT_OUTLINE.map((step) => (
          <article key={step.step} className="kids-feature-card">
            <h3>{step.step}</h3>
            <p>{step.detail}</p>
          </article>
        ))}
        <p>
          <Link className="kids-btn kids-btn-plain" href={`${R}/lessons`}>The Academy lessons →</Link>{" "}
          <Link className="kids-btn kids-btn-plain" href={`${R}/library/vocabulary`}>Vocabulary handout →</Link>{" "}
          <Link className="kids-btn kids-btn-plain" href={`${R}/library`}>Take-home worksheets →</Link>
        </p>
      </KidsDoor>

      <KidsDoor id="station-tours" className="kids-grownups" ariaLabel="Station tours and open houses" title="🚒 Station tours & open houses">
        <article className="kids-feature-card">
          <h3>Station tour activity sheet — printable</h3>
          <p>
            Seven areas, one find-it prompt each, matched to the room&apos;s
            station tour area for area. Print it for the clipboard, or run
            the on-screen tour in the classroom before you visit.
          </p>
          <p>
            <Link className="kids-btn kids-btn-plain" href={`${R}/educators/tour-activity-sheet`}>Print the tour sheet →</Link>{" "}
            <Link className="kids-btn kids-btn-plain" href={`${R}/station-tour`}>Open the on-screen tour →</Link>
          </p>
        </article>
        <h3>Open house materials</h3>
        {OPEN_HOUSE.map((row) => (
          <article key={row.item} className="kids-feature-card">
            <h3>{row.item}</h3>
            <p>{row.detail}</p>
          </article>
        ))}
      </KidsDoor>

      <KidsDoor id="presentation" className="kids-grownups" ariaLabel="Safety presentation template" title="🎤 Safety presentation template — seven slides">
        <p>
          A classroom talk in seven slides, each with its talk track and
          the room surface that carries it. Reorder freely; keep ONE
          safety idea per slide.
        </p>
        {PRESENTATION_OUTLINE.map((slide) => (
          <article key={slide.slide} className="kids-feature-card">
            <h3>{slide.slide}</h3>
            <p>{slide.talk}</p>
          </article>
        ))}
      </KidsDoor>

      <KidsDoor id="fire-prevention-week" className="kids-grownups" ariaLabel="Fire Prevention Week and classroom doors" title="📅 Fire Prevention Week shelf">
        <p>
          Fire Prevention Week runs each October (NFPA). The week&apos;s
          work in this room, in the order a department runs it: book the
          school visits with the 50-minute plan above · teach one lesson
          per classroom with the library&apos;s{" "}
          <Link href={`${R}/library`}>time bands</Link> · run a bingo
          round at the table · send every child home with the
          meeting-place worksheet and the week&apos;s take-home assignment ·
          finish with certificates at the open house.
        </p>
        <h3>Classroom doors</h3>
        <p>
          <Link className="kids-btn kids-btn-plain" href={`${R}/games/spot-the-fire-hazard`}>Spot the Fire Hazard</Link>{" "}
          <Link className="kids-btn kids-btn-plain" href={`${R}/games/firefighter-gear-match`}>Gear Match</Link>{" "}
          <Link className="kids-btn kids-btn-plain" href={`${R}/library/bingo`}>Safety bingo (print)</Link>{" "}
          <Link className="kids-btn kids-btn-plain" href={`${R}/coloring`}>Coloring packets</Link>{" "}
          <Link className="kids-btn kids-btn-plain" href={`${R}/certificate`}>Junior firefighter certificates</Link>
        </p>
        <h3>Family preparedness handouts</h3>
        <p>
          <Link className="kids-btn kids-btn-plain" href={`${R}/library/meeting-place-worksheet`}>Meeting-place worksheet</Link>{" "}
          <Link className="kids-btn kids-btn-plain" href={`${R}/library/home-safety-checklist`}>Home safety checklist</Link>{" "}
          <Link className="kids-btn kids-btn-plain" href={`${R}/escape-plan`}>Escape-plan builder</Link>
        </p>
      </KidsDoor>

      <KidsDoor id="report" className="kids-grownups" ariaLabel="Reporting inaccuracies and suggesting improvements" title="✉️ Report an inaccuracy — or suggest an improvement">
        <p>
          This toolkit stands or falls on being right. If a line, a
          picture, or a fact here is wrong — or a classroom taught you
          a better way to say it — the process is:
        </p>
        {REPORT_INACCURACY.map((step) => (
          <article key={step.step} className="kids-feature-card">
            <h3>{step.step}</h3>
            <p>{step.detail}</p>
          </article>
        ))}
      </KidsDoor>

      <footer className="kids-foot">
        <Link className="kids-btn kids-btn-back" href={R}>
          ⬅ Back to Kids Corner
        </Link>
      </footer>
    </div>
  );
}
