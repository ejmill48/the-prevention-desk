import type { Metadata } from "next";
import Link from "next/link";
import GearMatchGame from "@/components/kids/GearMatchGame";

/**
 * Firefighter Gear Match — the game's page (Dev Tranche 2, 2026-10-22;
 * prompt Phase 5 Game 4 · adopted slate G-3). The equipment
 * identification activity is folded into this game's word mode; no
 * separate equipment game is built. One item in the prompt's list is
 * picture-only under the Conflict A ruling and is excluded from word
 * mode in the game component — the ruling's exact scope is carried in
 * the component and asserted by the Kids fences.
 */
export const metadata: Metadata = {
  title: "Firefighter Gear Match — Kids Corner",
  alternates: { canonical: "/start-here/kids-corner/games/firefighter-gear-match" },
  openGraph: {
    title: "Firefighter Gear Match — Kids Corner",
    description: "A free equipment matching game for young learners: match silhouettes and equipment names to pictures. No account, no timers, no points.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Firefighter Gear Match — Kids Corner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Firefighter Gear Match — Kids Corner",
    description: "A free equipment matching game for young learners: match silhouettes and equipment names to pictures. No account, no timers, no points.",
    images: ["/og-image.png"],
  },
  description:
    "A free equipment matching game for young learners: match silhouettes and equipment names to pictures. No account, no timers, no points.",
};

export default function FirefighterGearMatchPage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb">
        <Link href="/start-here">Start Here</Link> ›{" "}
        <Link href="/start-here/kids-corner">Kids Corner</Link> ›{" "}
        <span aria-current="page">Firefighter Gear Match</span>
      </nav>

      <header className="kids-subhead">
        <h1>🧤 Firefighter Gear Match</h1>
        <p className="kids-welcome">
          Match equipment pictures by shape, or match written equipment names
          to the right picture.
        </p>
      </header>

      <GearMatchGame />

      <section className="kids-grownups" aria-label="For grown-ups: about this game">
        <h2>For grown-ups</h2>
        <p>
          <b>Ages 4–8, with a grown-up nearby.</b> Picture Match uses ten
          equipment pictures. Word Match carries the equipment-identification
          activity inside the same game and uses the nine items that belong in
          word mode; the remaining item is picture-only under the room&apos;s
          standing content ruling. There are no timers, points, penalties, or
          fail states, and play remains in the browser session.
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
