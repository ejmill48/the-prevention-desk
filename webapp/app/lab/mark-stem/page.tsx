import type { Metadata } from "next";
import Link from "next/link";
import DoorRow from "@/components/DoorRow";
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
    type: "website",
    siteName: "The Prevention Desk",
    url: "/lab/mark-stem",
    locale: "en_US",
    title: "Mark the Stem — The Prevention Desk",
    description: "The answers stay covered until you mark what in the question decides it — then the autopsy tells you whether the miss was in the reading or in the knowledge.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Mark the Stem — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mark the Stem — The Prevention Desk",
    description: "The answers stay covered until you mark what in the question decides it — then the autopsy tells you whether the miss was in the reading or in the knowledge.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Mark the Stem — The Prevention Desk" }],
  },
  description:
    "The answers stay covered until you mark what in the question decides it — then the autopsy tells you whether the miss was in the reading or in the knowledge.",
};

export default function MarkStemPage() {
  // LAUNCH STATE (Gate-Off Readiness Ledger, Oct 26, 2026; census item 17):
  // this game's content awaits Eric's accuracy pass. Removing "mark-stem"
  // from LAUNCH_HIDDEN_LAB (lib/launch-state.ts) restores the playable
  // game below the day the pass lands.
  // PRESENCE CURE (QA batch-2, Oct 29, 2026): while the game is listed,
  // its route renders this honest face — the game named, its
  // accuracy-review state stated, doors out — instead of the generic
  // 404 template, which claimed a built game "doesn't exist." The
  // withholding itself is unchanged: no sets render, for any account
  // class, until the pass lands.
  if (LAUNCH_HIDDEN_LAB.has("mark-stem")) {
    return (
      <section>
        <p className="qotd-domain">Training Lab · Mark the Stem</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>✎️ Mark the Stem</h1>
        <p className="lede" style={{ maxWidth: 720 }}>
          Most missed questions are missed twice: once in the reading, once in the
          knowledge — and ordinary practice never tells you which. Mark the Stem
          separates them: the answers stay covered until you mark what in the
          question decides it, then the autopsy tells you which miss it was.
        </p>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          Mark the Stem stands in the Lab room as the Desk&apos;s cross-track
          reading lab — it belongs to no single pathway, so it sharpens every
          one of them.
        </p>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          <strong>Still completing — in accuracy review.</strong> The game is
          built and its first sets are written; they sit with the Desk&apos;s
          accuracy review, because the Desk prints nothing it hasn&apos;t
          passed. This route opens as the playable game the day the pass
          lands — until then this face, not a play button, is its honest state.
        </p>
        <DoorRow
          label="From here"
          doors={[
            { href: "/lab", label: "Back to the Training Lab" },
            { href: "/lab/word-games", label: "Word Games" },
            { href: "/lab/casebook", label: "The Casebook" },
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
