import type { Metadata } from "next";
import { notFound } from "next/navigation";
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
    title: "Clear Path — The Prevention Desk",
    description: "Build the floor plan yourself on a snap grid; a deterministic rule-checker grades your layout against the stem-given egress limits and prints the code section beside every verdict. Every valid layout passes.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Clear Path — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Clear Path — The Prevention Desk",
    description: "Build the floor plan yourself on a snap grid; a deterministic rule-checker grades your layout against the stem-given egress limits and prints the code section beside every verdict. Every valid layout passes.",
    images: ["/og-image.png"],
  },
  description:
    "Build the floor plan yourself on a snap grid; a deterministic rule-checker grades your layout against the stem-given egress limits and prints the code section beside every verdict. Every valid layout passes.",
};

export default function ClearPathPage() {
  // LAUNCH STATE (Gate-Off Readiness Ledger, Oct 26, 2026; census item 18):
  // this game's content awaits Eric's accuracy pass — absent at gate-off,
  // never a holding state. Removing "clear-path" from LAUNCH_HIDDEN_LAB
  // (lib/launch-state.ts) restores it the day the pass lands.
  if (LAUNCH_HIDDEN_LAB.has("clear-path")) notFound();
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
