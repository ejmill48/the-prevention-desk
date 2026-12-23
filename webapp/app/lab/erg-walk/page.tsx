import type { Metadata } from "next";
import Link from "next/link";
import DoorRow from "@/components/DoorRow";
import { LAUNCH_HIDDEN_LAB } from "@/lib/launch-state";
import ErgWalk from "@/components/ErgWalk";

/**
 * The ERG Walk, Performed (A2-12) — standalone Lab route. The
 * static segment wins over /lab/[activity], so the Lab hub, the
 * activity registry and the generated lib/lab-data.ts need no
 * edits — the activity's content of record is
 * lib/a2-12-erg-walk.ts, ingested byte-identical from the
 * Division's staged artifact.
 *
 * STATE (Nov 10, 2026): BUILT, behind PLI's sustained check.
 * The Division authored the walk against the serving HazMat
 * Operations bank; PLI's check sustained it whole — the fence
 * holds on the face (no distance prints; the one guide number
 * rides inside the bank item's own verbatim statement), the
 * verbatim carriages verify, and hazops-015/024 stand NOT
 * SPENT. The route stands in LAUNCH_HIDDEN_LAB inside the Lab
 * batch gate as the line stands: while listed, the route
 * renders the honest face below — the activity named, its
 * state stated, doors out (QA batch-2 Presence cure form,
 * Oct 29, 2026). Deleting the launch-state entry on the
 * review chain's unhide act is what opens it.
 *
 * SCOPE: this route seats the ERG Walk mechanic only. Batch
 * 3's dock scene (A2-18), which carries the walk by this
 * mechanic, remains behind Eric's photograph P-16 and is not
 * part of this build.
 */
const DESC =
  "The Emergency Response Guidebook lookup, performed in order at Operations grain: the identification, the indexes, the guide, and the facts the guide directs to — distances read at the scene, never recalled.";

export const metadata: Metadata = {
  title: "The ERG Walk, Performed — The Prevention Desk",
  alternates: { canonical: "/lab/erg-walk" },
  openGraph: {
    title: "The ERG Walk, Performed — The Prevention Desk",
    description: DESC,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "The ERG Walk, Performed — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The ERG Walk, Performed — The Prevention Desk",
    description: DESC,
    images: ["/og-image.png"],
  },
  description: DESC,
};

export default function ErgWalkPage() {
  if (LAUNCH_HIDDEN_LAB.has("erg-walk")) {
    return (
      <section>
        <p className="qotd-domain">Training Lab · The ERG Walk, Performed</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>The ERG Walk, Performed</h1>
        <p className="lede" style={{ maxWidth: 720 }}>
          A presented identification, walked in order: the indexes, the
          guide, and the facts the guide directs to. The walk teaches the
          route — distances are read at the scene, from this
          incident&apos;s guide, never recalled.
        </p>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          The ERG Walk stands on the HazMat Operations pathway&apos;s work —
          the lookup chain every Operations responder performs, drilled here
          as a sequence.
        </p>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          <strong>Built — behind the Lab&apos;s accuracy gate.</strong> The
          walk is built whole and its check has landed: the Desk&apos;s
          verification sustained it on its face — no distance printed
          anywhere in it, its one performed guide number carried inside the
          source item&apos;s own statement, its unspent items held
          unspent. Its door opens when its serving release carries it,
          because the Desk ships finished rooms, not placeholders. Until
          then this face, not a play button, is its honest state.
        </p>
        <DoorRow
          label="From here"
          doors={[
            { href: "/lab", label: "Back to the Training Lab" },
            { href: "/cert/hazmat-operations", label: "The HazMat Operations desk" },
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
      <p className="qotd-domain">Training Lab · The ERG Walk, Performed</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>The ERG Walk, Performed</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        A presented identification, walked in order: the indexes, the guide,
        and the facts the guide directs to. The walk teaches the route —
        distances are read at the scene, from this incident&apos;s guide,
        never recalled.
      </p>
      <ErgWalk />
    </section>
  );
}
