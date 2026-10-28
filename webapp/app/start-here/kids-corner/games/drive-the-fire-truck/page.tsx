import type { Metadata } from "next";
import Link from "next/link";
import DriveTruckGame from "@/components/kids/DriveTruckGame";

/**
 * Drive the Fire Truck — the game's page (prompt Phase 5 Game 1;
 * Dev Tranche 3, 2026-10-23). A gentle maze drive: no racing, no
 * timers, no crashing — careful driving, sign stops, and the
 * pull-over rule. Local-only: the game makes no network calls.
 */
export const metadata: Metadata = {
  title: "Drive the Fire Truck — Kids Corner",
  alternates: { canonical: "/start-here/kids-corner/games/drive-the-fire-truck" },
  openGraph: {
    title: "Drive the Fire Truck — Kids Corner",
    description: "A gentle fire-truck driving game for young learners: guide the truck on the roads to the station, stop at the signs, and learn why emergency vehicles need space. No account; progress stays on your device.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Drive the Fire Truck — Kids Corner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Drive the Fire Truck — Kids Corner",
    description: "A gentle fire-truck driving game for young learners: guide the truck on the roads to the station, stop at the signs, and learn why emergency vehicles need space. No account; progress stays on your device.",
    images: ["/og-image.png"],
  },
  description:
    "A gentle fire-truck driving game for young learners: guide the truck on the roads to the station, stop at the signs, and learn why emergency vehicles need space. No account; progress stays on your device.",
};

export default function DriveTheFireTruckPage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb">
        <Link href="/start-here">Start Here</Link> ›{" "}
        <Link href="/start-here/kids-corner">Kids Corner</Link> ›{" "}
        <span aria-current="page">Drive the Fire Truck</span>
      </nav>

      <header className="kids-subhead">
        <h1>🚒 Drive the Fire Truck</h1>
        <p className="kids-welcome">
          Guide the truck through town to the station — slowly and safely,
          the way real firefighters drive.
        </p>
      </header>

      <DriveTruckGame />

      <section className="kids-grownups" aria-label="For grown-ups: about this game">
        <h2>For grown-ups</h2>
        <p>
          <b>Ages 4–8, with a grown-up nearby.</b> The game is deliberately
          not a race: there is no timer, no speed, and no crash state. Its
          teaching points are the prompt&apos;s road-safety goals — emergency
          vehicles need space; grown-ups pull over and stop when they hear a
          siren; and even fire trucks stop at STOP signs and wait at
          crosswalks. Finishing leaves only a completion note in this
          browser, which the Passport reads on this device.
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
