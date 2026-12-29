import type { Metadata } from "next";
import Link from "next/link";
import DoorRow from "@/components/DoorRow";
import { LAUNCH_HIDDEN_LAB } from "@/lib/launch-state";
import PumpPanel from "@/components/PumpPanel";

/**
 * Pump Panel, Worked (A2-15) — standalone Lab route. The
 * static segment wins over /lab/[activity], so the Lab hub,
 * the activity registry and the generated lib/lab-data.ts
 * need no edits — the set's content of record is
 * lib/a2-15-pump-panel.ts, ingested byte-identical from the
 * Division's staged artifact.
 *
 * STATE (Nov 10, 2026): BUILT, behind PLI's sustained check
 * and the discharged G-34 gate. The Division authored the
 * set against the Driver/Operator bank; PLI's check
 * sustained it whole — all twelve keys recompute from their
 * printed inputs, every distractor derives from its named
 * slip — and PLI's G-34 re-verification discharged the
 * build gate (the companion's `module` field read in its
 * contract meaning: the item's SOURCE module, never the
 * administering assessment module; this set's provenance is
 * its bank source items, a stock the companion stands in no
 * derivation relation to). The route stands in
 * LAUNCH_HIDDEN_LAB inside the Lab batch gate as the line
 * stands: while listed, the route renders the honest face
 * below — the set named, its state stated, doors out (QA
 * batch-2 Presence cure form, Oct 29, 2026). Deleting the
 * launch-state entry on the review chain's unhide act is
 * what opens it.
 */
const DESC =
  "Driver/Operator hydraulics, worked on the panel: friction loss, nozzle flow, pump discharge pressure, and net pump pressure — every key computed from printed inputs, every wrong value a named slip with its derivation shown.";

export const metadata: Metadata = {
  title: "Pump Panel, Worked — The Prevention Desk",
  alternates: { canonical: "/lab/pump-panel" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/lab/pump-panel",
    locale: "en_US",
    title: "Pump Panel, Worked — The Prevention Desk",
    description: DESC,
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Pump Panel, Worked — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pump Panel, Worked — The Prevention Desk",
    description: DESC,
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Pump Panel, Worked — The Prevention Desk" }],
  },
  description: DESC,
};

export default function PumpPanelPage() {
  if (LAUNCH_HIDDEN_LAB.has("pump-panel")) {
    return (
      <section>
        <p className="qotd-domain">Training Lab · Pump Panel, Worked</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>Pump Panel, Worked</h1>
        <p className="lede" style={{ maxWidth: 720 }}>
          Twelve hydraulics problems, computed on the panel: friction loss,
          nozzle flow, pump discharge pressure, and net pump pressure —
          every key computed from the inputs printed with its problem,
          every wrong value a slip with a name and a derivation.
        </p>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          The set stands on the Driver/Operator pathway&apos;s hydraulics —
          the worked math of the pump craft, where a formula you have not
          pushed numbers through deserts you at the panel.
        </p>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          <strong>Built — behind the Lab&apos;s accuracy gate.</strong> The
          set is built whole and its checks have landed: the Desk&apos;s
          verification recomputed every key from its printed inputs and
          traced every wrong value to the slip that produces it. Its door
          opens when its serving release carries it, because the Desk
          ships finished rooms, not placeholders. Until then this face,
          not a play button, is its honest state.
        </p>
        <DoorRow
          label="From here"
          doors={[
            { href: "/lab", label: "Back to the Training Lab" },
            { href: "/cert/driver-operator", label: "The Driver/Operator desk" },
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
      <p className="qotd-domain">Training Lab · Pump Panel, Worked</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>Pump Panel, Worked</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        Twelve hydraulics problems, computed on the panel: friction loss,
        nozzle flow, pump discharge pressure, and net pump pressure —
        every key computed from the inputs printed with its problem, every
        wrong value a slip with a name and a derivation.
      </p>
      <PumpPanel />
    </section>
  );
}
