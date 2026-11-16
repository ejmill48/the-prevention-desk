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
} from "@/lib/a2-08-rookie-scba";

/**
 * Rookie Line — SCBA Drill and Recall Pack (A2-08) — standalone
 * Lab route. The static segment wins over /lab/[activity], so
 * the Lab hub, the activity registry and the generated
 * lib/lab-data.ts need no edits — the pack's content of record
 * is lib/a2-08-rookie-scba.ts, ingested byte-identical from the
 * Division's staged artifact (data/audit-activities/
 * a2-08-rookie-scba.json).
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
  "The Rookie Line's SCBA pack: the set card, a recall run, and a drill layer — application, placement geometry, and a separately scored safety beat — scored against the First-Year Mark.";

export const metadata: Metadata = {
  title: "Rookie Line — SCBA Drill and Recall Pack — The Prevention Desk",
  alternates: { canonical: "/lab/rookie-scba" },
  openGraph: {
    title: "Rookie Line — SCBA Drill and Recall Pack — The Prevention Desk",
    description: DESC,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Rookie Line — SCBA Drill and Recall Pack — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rookie Line — SCBA Drill and Recall Pack — The Prevention Desk",
    description: DESC,
    images: ["/og-image.png"],
  },
  description: DESC,
};

export default function RookieScbaPage() {
  if (LAUNCH_HIDDEN_LAB.has("rookie-scba")) {
    return (
      <section>
        <p className="qotd-domain">Training Lab · Rookie Line — SCBA</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>Rookie Line — SCBA Drill and Recall Pack</h1>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          <strong>Built and passed — opens when its serving release carries it.</strong>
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
      <p className="qotd-domain">Training Lab · Rookie Line — SCBA</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>Rookie Line — SCBA Drill and Recall Pack</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        The set, learned the rookie way: the set card first, then a recall
        run, then the drill layer — application, placement geometry, and a
        safety beat that scores on its own. Every run reads against the
        First-Year Mark, the end-of-first-year line for the pack.
      </p>
      {/* The Lesson Head Plate (CD's form ruling, Nov 14, 2026): the
          passed plate seats between the lede and the first pack run,
          at the face's content measure, natural aspect — the device
          entire in frame, never cover-cropped — with its one
          caption line under it, never overlaid. The srcSet ladder
          is the ScenicBand's gen12 pattern; the band's crop is not
          borrowed. Division authored the caption. */}
      <figure style={{ margin: "18px 0 6px", maxWidth: 680 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/gen12/g12-03-pass-device-1600.webp"
          srcSet="/brand/gen12/g12-03-pass-device-640.webp 640w, /brand/gen12/g12-03-pass-device-1024.webp 1024w, /brand/gen12/g12-03-pass-device-1600.webp 1600w"
          sizes="(max-width: 760px) 94vw, 680px"
          alt="The PASS device riding an SCBA harness"
          style={{
            display: "block",
            width: "100%",
            height: "auto",
            borderRadius: 12,
            border: "1px solid var(--line, #d8d2c4)",
          }}
        />
        <figcaption style={{ fontSize: "0.82rem", color: "var(--slate)", marginTop: 8 }}>
          The PASS device, riding the SCBA harness — it arms with the pack, and its alarm is a
          mayday until proven otherwise.
        </figcaption>
      </figure>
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
        zeroMissPrint="SB-R01 · SB-R02 · SB-R08"
        lsKey="pd_lab_rookie_scba_v1"
      />
      <p className="cite" style={{ maxWidth: 680, marginTop: 16 }}>
        {ALL_ITEMS.length} scored items stand in the pack behind the runs.
      </p>
    </section>
  );
}
