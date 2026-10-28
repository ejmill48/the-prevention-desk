import type { Metadata } from "next";
import Link from "next/link";
import EscapePlanBuilder from "@/components/kids/EscapePlanBuilder";

/**
 * Family Escape Plan Builder — the tool's page (prompt Phase 6;
 * Dev Tranche 3, 2026-10-23). Privacy by architecture: no address,
 * no names, no text fields at all; the plan exists only in this
 * browser's local storage and the family's own printout. Nothing
 * is collected or sent (Gate Block G packet, COPPA item 6).
 */
export const metadata: Metadata = {
  title: "Family Escape Plan Builder — Kids Corner",
  alternates: { canonical: "/start-here/kids-corner/escape-plan" },
  openGraph: {
    title: "Family Escape Plan Builder — Kids Corner",
    description: "Build your family's home fire escape plan together: draw rooms, doors, and windows, mark two ways out and your meeting place, then print it. No address or names asked; the plan stays on your device.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Family Escape Plan Builder — Kids Corner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Family Escape Plan Builder — Kids Corner",
    description: "Build your family's home fire escape plan together: draw rooms, doors, and windows, mark two ways out and your meeting place, then print it. No address or names asked; the plan stays on your device.",
    images: ["/og-image.png"],
  },
  description:
    "Build your family's home fire escape plan together: draw rooms, doors, and windows, mark two ways out and your meeting place, then print it. No address or names asked; the plan stays on your device.",
};

export default function EscapePlanPage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb kids-noprint">
        <Link href="/start-here">Start Here</Link> ›{" "}
        <Link href="/start-here/kids-corner">Kids Corner</Link> ›{" "}
        <span aria-current="page">Family Escape Plan</span>
      </nav>

      <header className="kids-subhead kids-noprint">
        <h1>🗺️ Family Escape Plan</h1>
        <p className="kids-welcome">
          Every family needs a plan for getting out fast. Build yours
          together — then practice it two times every year.
        </p>
      </header>

      <EscapePlanBuilder />

      <section className="kids-grownups kids-noprint" aria-label="For grown-ups: about this tool">
        <h2>For grown-ups</h2>
        <p>
          The builder teaches the escape-plan canon as it builds: draw a map
          of your home; show every door and window; find two ways out of
          every room; mark the smoke alarms; and star an outside meeting
          place in front of your home — a big tree, a mailbox, or a
          neighbor&apos;s house (NFPA escape planning tips; USFA Pictographs:
          Fire Escape Plans). Feel doors before opening them during practice
          discussions, close doors behind you as you leave, and never go
          back inside for any reason.
        </p>
        <p>
          <b>Privacy, stated plainly:</b> this tool asks for no address and
          no names and has no text fields. The plan is stored only in this
          browser, on this device, and leaves only through your own printer.
          If the browser&apos;s site data is cleared, the plan is gone —
          keep the printed copy where the whole family can see it.
        </p>
      </section>

      <footer className="kids-foot kids-noprint">
        <Link className="kids-btn kids-btn-back" href="/start-here/kids-corner">
          ⬅ Back to Kids Corner
        </Link>
      </footer>
    </div>
  );
}
