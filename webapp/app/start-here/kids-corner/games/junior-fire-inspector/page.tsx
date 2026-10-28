import type { Metadata } from "next";
import Link from "next/link";
import JuniorInspectorGame from "@/components/kids/JuniorInspectorGame";
import BandInspectorGate from "@/components/kids/BandInspectorGate";

/**
 * Junior Fire Inspector — the game's page (prompt Phase 5 Game 5;
 * Dev Tranche 3, 2026-10-23). A checklist inspection with Inspector
 * Ember across a home kitchen and a classroom. Hazard teaching uses
 * the room's single canon (lib/kids.ts), shared with Spot the Fire
 * Hazard. Local-only: no network calls, no account.
 */
export const metadata: Metadata = {
  title: "Junior Fire Inspector — Kids Corner",
  alternates: { canonical: "/start-here/kids-corner/games/junior-fire-inspector" },
  openGraph: {
    title: "Junior Fire Inspector — Kids Corner",
    description: "A checklist inspection game for young learners: help Inspector Ember examine a cartoon kitchen and classroom, find hazards, and practice telling a trusted adult. No account; progress stays on your device.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Junior Fire Inspector — Kids Corner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Junior Fire Inspector — Kids Corner",
    description: "A checklist inspection game for young learners: help Inspector Ember examine a cartoon kitchen and classroom, find hazards, and practice telling a trusted adult. No account; progress stays on your device.",
    images: ["/og-image.png"],
  },
  description:
    "A checklist inspection game for young learners: help Inspector Ember examine a cartoon kitchen and classroom, find hazards, and practice telling a trusted adult. No account; progress stays on your device.",
};

export default function JuniorFireInspectorPage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb">
        <Link href="/start-here">Start Here</Link> ›{" "}
        <Link href="/start-here/kids-corner">Kids Corner</Link> ›{" "}
        <span aria-current="page">Junior Fire Inspector</span>
      </nav>

      <header className="kids-subhead">
        <h1>🔍 Junior Fire Inspector</h1>
        <p className="kids-welcome">
          Inspector Ember is making her rounds. Work her checklist, find what
          she finds, and learn the inspector&apos;s habit: look carefully,
          and tell the grown-up in charge.
        </p>
      </header>

      <BandInspectorGate>
        <JuniorInspectorGame />
      </BandInspectorGate>

      <section className="kids-grownups" aria-label="For grown-ups: about this game">
        <h2>For grown-ups</h2>
        <p>
          <b>Ages 4–8, with a grown-up nearby.</b> The game frames inspection
          the way the master prompt requires: recognizing hazards and
          notifying adults — not performing real inspections. Every hazard
          uses the same canon-tied explanation as Spot the Fire Hazard (one
          canon across the room) and ends at the same action — tell the
          grown-up in charge. No timers, no scores, no fail states.
          Completion is a device-local note the Passport reads.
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
