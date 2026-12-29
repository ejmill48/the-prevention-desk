import type { Metadata } from "next";
import Link from "next/link";
import DoorRow from "@/components/DoorRow";
import { LAUNCH_HIDDEN_LAB } from "@/lib/launch-state";
import RookiePackRuns from "@/components/RookiePackRuns";
import {
  ALL_ITEMS,
  DRILL_APPLICATION,
  DRILL_GEOMETRY,
  FIRST_YEAR_MARK,
  NOT_HELD,
  PACK,
  RECALL,
  SAFETY_BEAT,
  STUDY_CARD,
} from "@/lib/a2-08-rookie-hose";

/**
 * Rookie Line — Hose Drill and Recall Pack (A2-08) — standalone
 * Lab route. The static segment wins over /lab/[activity], so
 * the Lab hub, the activity registry and the generated
 * lib/lab-data.ts need no edits — the pack's content of record
 * is lib/a2-08-rookie-hose.ts, ingested byte-identical from the
 * Division's staged artifact (data/audit-activities/
 * a2-08-rookie-hose.json).
 *
 * STATE (Nov 10, 2026): BUILT, behind the verification chain
 * whole — PLI sustained the pack's census, anatomy and keys;
 * the key-position conform landed (option order only, content
 * bytes unmoved) and PLI's re-verification landed clean. The
 * route stands in LAUNCH_HIDDEN_LAB inside the Lab batch gate
 * as the line stands: while listed, the route renders the
 * honest face below — the pack named, its state stated, doors
 * out (QA batch-2 Presence cure form, Oct 29, 2026). Deleting
 * the launch-state entry on the review chain's unhide act is
 * what opens it. The First-Year Mark mechanic it scores
 * against is lib/first-year-mark.ts — one mechanic for the
 * whole Rookie Line.
 */
const DESC =
  "The Rookie Line's Hose pack: the stream card, a recall run, and a drill layer — application, placement geometry, and a separately scored safety beat — scored against the First-Year Mark.";

export const metadata: Metadata = {
  title: "Rookie Line — Hose Drill and Recall Pack — The Prevention Desk",
  alternates: { canonical: "/lab/rookie-hose" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/lab/rookie-hose",
    locale: "en_US",
    title: "Rookie Line — Hose Drill and Recall Pack — The Prevention Desk",
    description: DESC,
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Rookie Line — Hose Drill and Recall Pack — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rookie Line — Hose Drill and Recall Pack — The Prevention Desk",
    description: DESC,
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Rookie Line — Hose Drill and Recall Pack — The Prevention Desk" }],
  },
  description: DESC,
};

export default function RookieHosePage() {
  if (LAUNCH_HIDDEN_LAB.has("rookie-hose")) {
    return (
      <section>
        <p className="qotd-domain">Training Lab · Rookie Line — Hose</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>Rookie Line — Hose Drill and Recall Pack</h1>
        <p className="lede" style={{ maxWidth: 720 }}>
          Hose and streams, learned the rookie way: the stream card first,
          then a recall run, then the drill layer — application, placement
          geometry, and a safety beat that scores on its own. Every run
          reads against the First-Year Mark, the end-of-first-year line
          for the pack.
        </p>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          The Hose pack stands on the Firefighter I pathway&apos;s hose,
          water supply and fire streams family — the lays, the appliances,
          and the physics the nozzle team lives by.
        </p>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          <strong>Built — behind the Lab&apos;s accuracy gate.</strong> The
          pack is built whole and its verification chain has landed: the
          Desk&apos;s check sustained its census and keys, and its
          presentation conform stands re-verified. Its door opens when its
          serving release carries it, because the Desk ships finished
          rooms, not placeholders. Until then this face, not a play button,
          is its honest state.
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
      <p className="qotd-domain">Training Lab · Rookie Line — Hose</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>Rookie Line — Hose Drill and Recall Pack</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        Hose and streams, learned the rookie way: the stream card first,
        then a recall run, then the drill layer — application, placement
        geometry, and a safety beat that scores on its own. Every run
        reads against the First-Year Mark, the end-of-first-year line for
        the pack.
      </p>
      <RookiePackRuns
        packId={PACK.id}
        packName={PACK.name}
        family={PACK.family}
        cardLabel={STUDY_CARD.id}
        cardTitle={STUDY_CARD.title}
        cardInstruction={STUDY_CARD.instruction}
        cardHeads={["Part", "Know it by", "Designated by"]}
        cardRows={STUDY_CARD.rows}
        cardSources={STUDY_CARD.sources}
        recall={RECALL}
        drillApplication={DRILL_APPLICATION}
        drillGeometry={DRILL_GEOMETRY}
        safetyBeat={SAFETY_BEAT}
        notHeld={NOT_HELD}
        mark={FIRST_YEAR_MARK}
        zeroMissPrint="HS-R03 · HS-R04 · HS-R07"
        lsKey="pd_lab_rookie_hose_v1"
      />
      <p className="cite" style={{ maxWidth: 680, marginTop: 16 }}>
        {ALL_ITEMS.length} scored items stand in the pack behind the runs.
      </p>
    </section>
  );
}
