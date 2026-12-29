import type { Metadata } from "next";
import Link from "next/link";
import DoorRow from "@/components/DoorRow";
import { LAUNCH_HIDDEN_LAB } from "@/lib/launch-state";
import KnotGame from "@/components/KnotGame";

/**
 * Name That Knot (Coverage G-1) — standalone Lab route. The static
 * segment wins over /lab/[activity], so the Lab hub, the activity
 * registry and the generated lib/lab-data.ts need no edits — the
 * game's content of record is lib/knot-game-data.ts, advanced from
 * the draft pack (lib/knot-game-draft.ts).
 *
 * STATE (Nov 10, 2026): BUILT WHOLE. The keys, step order and
 * use-lines were passed by Eric at the seat Nov 7, 2026; the art
 * sitting reserved then has landed — Eric's own rope photographs
 * (supplied Nov 10, 2026) seat every face, and each face carries
 * the three-check form (name it · what it's for · tell it apart)
 * with full feedback objects. The route stands in
 * LAUNCH_HIDDEN_LAB until the unhide pair lands: this build is the
 * named finish, and the QA graphics cold read at display size is
 * the second condition (seat's standing rule: both or neither).
 * While listed, the route renders the honest face below — the game
 * named, its state stated, doors out (QA batch-2 Presence cure
 * form, Oct 29, 2026).
 */
const DESC =
  "The ropes-and-knots identification game: name the knot from Eric's own rope photographs, say what it's for, tell it apart from its look-alike — then put the bowline together in order.";

export const metadata: Metadata = {
  title: "Name That Knot — The Prevention Desk",
  alternates: { canonical: "/lab/name-that-knot" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/lab/name-that-knot",
    locale: "en_US",
    title: "Name That Knot — The Prevention Desk",
    description: DESC,
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Name That Knot — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Name That Knot — The Prevention Desk",
    description: DESC,
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Name That Knot — The Prevention Desk" }],
  },
  description: DESC,
};

export default function NameThatKnotPage() {
  if (LAUNCH_HIDDEN_LAB.has("name-that-knot")) {
    return (
      <section>
        <p className="qotd-domain">Training Lab · Name That Knot</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🪢 Name That Knot</h1>
        <p className="lede" style={{ maxWidth: 720 }}>
          Ropes and knots are the Firefighter I skill nobody drills on a
          screen — until now: name the knot from its photograph, say what
          it earns its place doing, tell it apart from its look-alike,
          then put the bowline together in order.
        </p>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          Name That Knot stands on the Firefighter I pathway&apos;s work — a
          rig skill, drilled here.
        </p>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          <strong>Built — in its final verification.</strong> The game is
          built whole: its keys, steps and use-lines passed the Desk&apos;s
          accuracy review, and its faces carry Eric&apos;s own rope
          photographs, shot for this game. One independent read remains —
          the graphics pass at display size — and this route opens as the
          playable game the day it lands. Until then this face, not a play
          button, is its honest state.
        </p>
        <DoorRow
          label="From here"
          doors={[
            { href: "/lab", label: "Back to the Training Lab" },
            { href: "/cert/ff1", label: "Firefighter I desk" },
          ]}
        />
        <p style={{ marginTop: 20 }}>
          <Link className="btn alt" href="/lab">
            Back to the Training Lab →
          </Link>
        </p>
      </section>
    );
  }
  return (
    <section>
      <p className="qotd-domain">Training Lab · Name That Knot</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🪢 Name That Knot</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        Ropes and knots are the Firefighter I skill nobody drills on a screen — until now:
        name the knot from its photograph, say what it&apos;s for, tell it apart from its
        look-alike, then put the bowline together in order.
      </p>
      <KnotGame />
    </section>
  );
}
