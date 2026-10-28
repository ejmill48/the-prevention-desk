import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LAUNCH_HIDDEN_LAB } from "@/lib/launch-state";
import KnotGame from "@/components/KnotGame";

/**
 * Name That Knot (Coverage G-1) — standalone Lab route (Advancement
 * build, Oct 23, 2026). The static segment wins over /lab/[activity],
 * so the Lab hub, the activity registry and the generated
 * lib/lab-data.ts need no edits — deliberately: the game's content
 * (lib/knot-game-draft.ts) is DRAFT-flagged end to end and Eric's
 * accuracy pass on keys / steps / use-lines / art is still owed, so
 * the game is NOT linked from the hub, any pathway, or any product
 * face until that pass lands. The route exists behind the site gate
 * so the complete loop can be exercised on a served instance; the
 * page and the game both wear the DRAFT banner, and the art is the
 * pack's abstract placeholder shape briefs — not tying diagrams.
 */
export const metadata: Metadata = {
  title: "Name That Knot — The Prevention Desk",
  alternates: { canonical: "/lab/name-that-knot" },
  openGraph: {
    title: "Name That Knot — The Prevention Desk",
    description: "The ropes-and-knots identification game: name the knot from its shape, then put the bowline's steps in order. Draft content in accuracy review.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Name That Knot — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Name That Knot — The Prevention Desk",
    description: "The ropes-and-knots identification game: name the knot from its shape, then put the bowline's steps in order. Draft content in accuracy review.",
    images: ["/og-image.png"],
  },
  description:
    "The ropes-and-knots identification game: name the knot from its shape, then put the bowline's steps in order. Draft content in accuracy review.",
};

export default function NameThatKnotPage() {
  // LAUNCH STATE (Gate-Off Readiness Ledger, Oct 26, 2026; census item 15):
  // this game's content awaits Eric's accuracy pass — absent at gate-off,
  // never a holding state. Removing "name-that-knot" from LAUNCH_HIDDEN_LAB
  // (lib/launch-state.ts) restores it the day the pass lands.
  if (LAUNCH_HIDDEN_LAB.has("name-that-knot")) notFound();
  return (
    <section>
      <p className="qotd-domain">Training Lab · Name That Knot</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🪢 Name That Knot</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        Ropes and knots are the Firefighter I skill nobody drills on a screen — until now:
        name the knot from its shape, hear why it earns its place on the rig, then put the
        bowline together in order. <b>Draft content, in accuracy review</b> — the Desk prints
        nothing it hasn&apos;t passed, and this pack is still awaiting its pass.
      </p>
      <KnotGame />
    </section>
  );
}
