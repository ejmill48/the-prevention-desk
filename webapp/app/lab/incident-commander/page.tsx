import type { Metadata } from "next";
import Link from "next/link";
import DoorRow from "@/components/DoorRow";
import { LAUNCH_HIDDEN_LAB } from "@/lib/launch-state";
import IncidentCommanderChallenge from "@/components/IncidentCommanderChallenge";

/**
 * The Incident Commander Challenge (FF-II Academy model module) —
 * standalone Lab route. The static segment wins over
 * /lab/[activity], so the Lab hub, the activity registry and the
 * generated lib/lab-data.ts need no edits — the module's content of
 * record is lib/ff2-icc.ts, transcribed whole from the FF-II Academy
 * filing (Nov 7, 2026) as cured by its directed-cure rider (Nov 9,
 * 2026). The filing's seating (§5.2) seats the FF-II instance at
 * C-6's topic step riding the Lab position — this route.
 *
 * STATE (Nov 10, 2026): BUILT, behind PLI's sustained check and
 * PLI's G-06 closure. PLI sustained the authored module whole
 * (Nov 9, 2026) with ONE directed cure — the scored items' key
 * balance — which the rider executed on the filing and PLI's
 * re-verification (Nov 10, 2026) confirmed on the landed filing:
 * keys A×1 · B×5 · C×3 · D×2 at body grain, CK-1 reads D, EX-6
 * reads D, no position empty. G-06 CLOSED on that word; the
 * module was RELEASED TO BUILD on it, and this build seats
 * exactly the authored module — the eleven scored items at
 * their cured keys, the eleven decision nodes, the incident
 * script as data contract, the R-1…R-6 rubric graded from the
 * decision log alone. The route stands in LAUNCH_HIDDEN_LAB
 * inside the Lab batch gate as the line stands: while listed,
 * the route renders the honest face below — the module named,
 * its state stated, doors out (QA batch-2 Presence cure form,
 * Oct 29, 2026). Deleting the launch-state entry on the review
 * chain's unhide act is what opens it. G-04's chain — the
 * Academy's remaining fifteen modules — is NOT part of this
 * act; they author and check in Phase 2 behind the model.
 */
const DESC =
  "The FF-II Academy's model module: a single-story warehouse worked from dispatch to debrief as the firefighter who becomes the incident's memory — eleven decisions, eleven scored items, and a rubric graded from your own decision log.";

export const metadata: Metadata = {
  title: "The Incident Commander Challenge — The Prevention Desk",
  alternates: { canonical: "/lab/incident-commander" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/lab/incident-commander",
    locale: "en_US",
    title: "The Incident Commander Challenge — The Prevention Desk",
    description: DESC,
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Incident Commander Challenge — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Incident Commander Challenge — The Prevention Desk",
    description: DESC,
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Incident Commander Challenge — The Prevention Desk" }],
  },
  description: DESC,
};

export default function IncidentCommanderPage() {
  if (LAUNCH_HIDDEN_LAB.has("incident-commander")) {
    return (
      <section>
        <p className="qotd-domain">Training Lab · Firefighter II Academy</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>
          The Incident Commander Challenge
        </h1>
        <p className="lede" style={{ maxWidth: 720 }}>
          From Firefighter to Operational Leader. A single-story warehouse,
          worked from dispatch to debrief: six stages — Dispatch · Size-up ·
          Operations · Changing Conditions · Accountability · Exam — eleven
          decisions and eleven scored items, and a rubric graded from your
          own decision log.
        </p>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          The challenge is not the chair. The name names the system — the
          whole apparatus of command that a working firefighter feeds,
          serves, and depends on — and the module teaches the FF-II&apos;s
          half of it: disciplined independence, reporting, escalation,
          and accountability as one practiced discipline.
        </p>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          <strong>Built — behind the Lab&apos;s accuracy gate.</strong> The
          module is built whole and its checks have landed: the Desk&apos;s
          verification sustained the authored module and its directed cure
          closed the scored keys&apos; balance — A×1 · B×5 · C×3 · D×2, no
          position empty. Its door opens when its serving release carries
          it, because the Desk ships finished rooms, not placeholders.
          Until then this face, not a play button, is its honest state.
        </p>
        <DoorRow
          label="From here"
          doors={[
            { href: "/lab", label: "Back to the Training Lab" },
            { href: "/cert/ff2", label: "The Firefighter II desk" },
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
      <p className="qotd-domain">Training Lab · Firefighter II Academy</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>
        The Incident Commander Challenge
      </h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        From Firefighter to Operational Leader. Work the warehouse from
        dispatch to debrief — and let the rubric grade the log you leave.
      </p>
      <IncidentCommanderChallenge />
    </section>
  );
}
