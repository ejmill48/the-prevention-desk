import type { Metadata } from "next";
import Link from "next/link";
import SpotHazardGame from "@/components/kids/SpotHazardGame";
import { SPOT_HAZARD_META } from "@/lib/kids";

/**
 * Spot the Fire Hazard — the game's page (Dev Tranche 1, 2026-10-22).
 * Server shell (framing + grown-up sources note) around the client
 * game. The game itself is local-only: no fetch, no account, no
 * server state (see components/kids/SpotHazardGame.tsx).
 */
export const metadata: Metadata = {
  title: "Spot the Fire Hazard — Kids Corner",
  alternates: { canonical: "/start-here/kids-corner/games/spot-the-fire-hazard" },
  openGraph: {
    title: "Spot the Fire Hazard — Kids Corner",
    description: "A free fire-safety spotting game for young learners: explore cartoon rooms, spot the hazards, and practice telling a trusted adult. No account; progress stays on your device.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Spot the Fire Hazard — Kids Corner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Spot the Fire Hazard — Kids Corner",
    description: "A free fire-safety spotting game for young learners: explore cartoon rooms, spot the hazards, and practice telling a trusted adult. No account; progress stays on your device.",
    images: ["/og-image.png"],
  },
  description:
    "A free fire-safety spotting game for young learners: explore cartoon rooms, spot the hazards, and practice telling a trusted adult. No account; progress stays on your device.",
};

export default function SpotTheFireHazardPage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb">
        <Link href="/start-here">Start Here</Link> ›{" "}
        <Link href="/start-here/kids-corner">Kids Corner</Link> ›{" "}
        <span aria-current="page">Spot the Fire Hazard</span>
      </nav>

      <header className="kids-subhead">
        <h1>🔎 Spot the Fire Hazard</h1>
        <p className="kids-welcome">
          Explore each room and tap what could hurt someone. Every hazard you
          spot has the same safe ending: <b>tell a trusted adult</b>.
        </p>
      </header>

      <SpotHazardGame />

      <section className="kids-grownups" aria-label="For grown-ups: about this game">
        <h2>For grown-ups</h2>
        <p>
          <b>{SPOT_HAZARD_META.ageGroup}.</b> {SPOT_HAZARD_META.objectives} The
          game has no timers, no scores, and no fail states by design. Each
          hazard&apos;s explanation is drawn from published fire-safety
          guidance (NFPA cooking, heating, candle, electrical, and escape
          planning safety tips; USFA matches-and-lighters guidance) and always
          ends at the same action — tell a trusted adult — because grown-ups
          fix hazards; kids spot them. Progress is stored only in this
          browser, on this device.
        </p>
        <p className="kids-fineprint">{SPOT_HAZARD_META.reviewStatus}</p>
      </section>

      <footer className="kids-foot">
        <Link className="kids-btn kids-btn-back" href="/start-here/kids-corner">
          ⬅ Back to Kids Corner
        </Link>
      </footer>
    </div>
  );
}
