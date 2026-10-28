import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LAUNCH_HIDDEN_LAB } from "@/lib/launch-state";
import { TG_MARKSTEM_DATA } from "@/lib/tg-markstem-data";
import { msPlayableSets } from "@/lib/tg-markstem";
import TgMarkStem from "@/components/TgMarkStem";

/**
 * Mark the Stem (NGR-11) — standalone Lab route (Tranche Gold T1).
 * The static segment wins over /lab/[activity], so the dirty lab hub and
 * the activity registry need no edits. Only PASSED sets are passed to the
 * component (msPlayableSets); pilot sets carry pass:"pending-eric", so
 * until Eric rules per item the surface renders its honest shell state —
 * the explainer plus "first sets are in accuracy review". The full loop is
 * proven against the pending fixtures by the node harness.
 */
export const metadata: Metadata = {
  title: "Mark the Stem — The Prevention Desk",
  alternates: { canonical: "/lab/mark-stem" },
  openGraph: {
    title: "Mark the Stem — The Prevention Desk",
    description: "The answers stay covered until you mark what in the question decides it — then the autopsy tells you whether the miss was in the reading or in the knowledge.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Mark the Stem — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mark the Stem — The Prevention Desk",
    description: "The answers stay covered until you mark what in the question decides it — then the autopsy tells you whether the miss was in the reading or in the knowledge.",
    images: ["/og-image.png"],
  },
  description:
    "The answers stay covered until you mark what in the question decides it — then the autopsy tells you whether the miss was in the reading or in the knowledge.",
};

export default function MarkStemPage() {
  // LAUNCH STATE (Gate-Off Readiness Ledger, Oct 26, 2026; census item 17):
  // this game's content awaits Eric's accuracy pass — absent at gate-off,
  // never a holding state. Removing "mark-stem" from LAUNCH_HIDDEN_LAB
  // (lib/launch-state.ts) restores it the day the pass lands.
  if (LAUNCH_HIDDEN_LAB.has("mark-stem")) notFound();
  return (
    <section>
      <p className="qotd-domain">Training Lab · Mark the Stem</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>✎️ Mark the Stem</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        Most missed questions are missed twice: once in the reading, once in the knowledge — and
        ordinary practice never tells you which. Mark the Stem separates them, one item at a time.
        <b> No timer.</b>
      </p>
      <TgMarkStem
        sets={msPlayableSets(TG_MARKSTEM_DATA)}
        evidence={TG_MARKSTEM_DATA.evidence}
        capNote={TG_MARKSTEM_DATA.capNote}
      />
    </section>
  );
}
