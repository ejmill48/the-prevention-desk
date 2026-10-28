import type { Metadata } from "next";
import Link from "next/link";
import EscapePlanGame from "@/components/kids/EscapePlanGame";

/**
 * Escape Plan Challenge — the game's page (Dev Tranche 2, 2026-10-22;
 * prompt Phase 5 Game 3 · adopted slate G-2, carrying the adopted
 * Escape Route Maze as a route-choice rehearsal through one cartoon
 * home). The game teaches recognition and adult notification, never
 * searching, re-entry, or performing a real rescue.
 */
export const metadata: Metadata = {
  title: "Escape Plan Challenge — Kids Corner",
  alternates: { canonical: "/start-here/kids-corner/games/escape-plan-challenge" },
  openGraph: {
    title: "Escape Plan Challenge — Kids Corner",
    description: "A free escape-route practice game for young learners: alarm, stay low, clear exit, meeting place, stay outside. No account, no timers, no points.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Escape Plan Challenge — Kids Corner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Escape Plan Challenge — Kids Corner",
    description: "A free escape-route practice game for young learners: alarm, stay low, clear exit, meeting place, stay outside. No account, no timers, no points.",
    images: ["/og-image.png"],
  },
  description:
    "A free escape-route practice game for young learners: alarm, stay low, clear exit, meeting place, stay outside. No account, no timers, no points.",
};

export default function EscapePlanChallengePage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb">
        <Link href="/start-here">Start Here</Link> ›{" "}
        <Link href="/start-here/kids-corner">Kids Corner</Link> ›{" "}
        <span aria-current="page">Escape Plan Challenge</span>
      </nav>

      <header className="kids-subhead">
        <h1>🗺️ Escape Plan Challenge</h1>
        <p className="kids-welcome">
          Practice the safe way out: hear the alarm, stay low when there is
          smoke, choose the clear exit, go to the meeting place, and stay
          outside.
        </p>
      </header>

      <EscapePlanGame />

      <section className="kids-grownups" aria-label="For grown-ups: about this game">
        <h2>For grown-ups</h2>
        <p>
          <b>Ages 4–8, with a grown-up nearby.</b> The route follows the
          prompt&apos;s escape sequence and NFPA-style family escape-planning
          posture: two ways out where possible, a clear exit, an outside
          meeting place, and staying outside. The game deliberately never
          rewards searching for people or pets, entering smoky rooms, or
          going back inside. Completion is a device-local note only.
        </p>
        <p className="kids-fineprint">
          Dev build. Eric&apos;s accuracy pass (Gate Block G) still gates
          publication.
        </p>
      </section>

      <footer className="kids-foot">
        <Link className="kids-btn kids-btn-back" href="/start-here/kids-corner">
          ⬅ Back to Kids Corner
        </Link>
      </footer>
    </div>
  );
}
