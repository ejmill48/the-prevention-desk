import type { Metadata } from "next";
import Link from "next/link";
import DoorRow from "@/components/DoorRow";
import { LAUNCH_HIDDEN_LAB } from "@/lib/launch-state";
import { TG_CLEARPATH_DATA } from "@/lib/tg-clearpath-data";
import { cpAvailableShells } from "@/lib/tg-clearpath";
import TgClearPath from "@/components/TgClearPath";

/**
 * Clear Path (NGR-06) — Lab route (Tranche Gold T2). Static segment:
 * this folder wins over the lab [activity] route with zero edits to it.
 * The server passes ONLY the shells this surface may print: every
 * drafted shell is pass:"pending-eric", so the rotation is empty and
 * the page renders the honest accuracy-review state until a shell
 * carries Eric's pass. Harnesses prove the full loop on fixtures.
 */
export const metadata: Metadata = {
  title: "Clear Path — The Prevention Desk",
  alternates: { canonical: "/lab/clear-path" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/lab/clear-path",
    locale: "en_US",
    title: "Clear Path — The Prevention Desk",
    description: "Build the floor plan yourself on a snap grid; a deterministic rule-checker grades your layout against the stem-given egress limits and prints the code section beside every verdict. Every valid layout passes.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Clear Path — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Clear Path — The Prevention Desk",
    description: "Build the floor plan yourself on a snap grid; a deterministic rule-checker grades your layout against the stem-given egress limits and prints the code section beside every verdict. Every valid layout passes.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Clear Path — The Prevention Desk" }],
  },
  description:
    "Build the floor plan yourself on a snap grid; a deterministic rule-checker grades your layout against the stem-given egress limits and prints the code section beside every verdict. Every valid layout passes.",
};

export default function ClearPathPage() {
  // LAUNCH STATE (Gate-Off Readiness Ledger, Oct 26, 2026; census item 18):
  // this game's content awaits Eric's accuracy pass. Removing "clear-path"
  // from LAUNCH_HIDDEN_LAB (lib/launch-state.ts) restores the playable
  // game below the day the pass lands.
  // PRESENCE CURE (QA batch-2, Oct 29, 2026): while the game is listed,
  // its route renders this honest face — the game named, its
  // accuracy-review state stated, doors out — instead of the generic
  // 404 template, which claimed a built game "doesn't exist." The
  // withholding itself is unchanged: no shells render, for any account
  // class, until the pass lands.
  if (LAUNCH_HIDDEN_LAB.has("clear-path")) {
    return (
      <section>
        <p className="qotd-domain">Training Lab · Fire Inspector</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🧭 Clear Path</h1>
        <p className="lede" style={{ maxWidth: 720 }}>
          Build the floor plan yourself on a snap grid; a deterministic
          rule-checker grades your layout against the stem-given egress limits
          and prints the code section beside every verdict. Every valid
          layout passes.
        </p>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          Clear Path stands on the Fire Inspector pathway&apos;s work — egress,
          measured off your own board: travel distances off your tile paths,
          dead ends measured, any room routed through a hazard room called
          out with its citation.
        </p>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          <strong>Still completing — in accuracy review.</strong> The game is
          built and its shells are drafted; every shell sits with the
          Desk&apos;s accuracy review, because the Desk prints nothing it
          hasn&apos;t passed. This route opens as the playable game the day
          the pass lands — until then this face, not a play button, is its
          honest state.
        </p>
        <DoorRow
          label="From here"
          doors={[
            { href: "/lab", label: "Back to the Training Lab" },
            { href: "/cert/fi1#lab", label: "Open the Fire Inspector I desk's Lab section" },
            { href: "/lab/game-deposits", label: "Game deposits" },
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
  const available = cpAvailableShells(TG_CLEARPATH_DATA.shells);
  return (
    <section>
      <p className="qotd-domain">Training Lab · Fire Inspector</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🧭 Clear Path</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        Build the floor plan yourself — tap a fixture, tap a tile to place it — until every room
        connects to an exit. Then the rule-checker runs the rules over <b>your own board</b>:
        travel distances measured off your tile paths, dead ends measured, any room routed
        through a hazard room called out with its citation. <b>No keyed floor plan — every
        valid layout passes.</b> A passing board ends with Fit the Building: you state your
        board&apos;s longest travel distance unaided.
      </p>
      <TgClearPath shells={available} />
    </section>
  );
}
