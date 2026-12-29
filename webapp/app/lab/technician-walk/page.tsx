import type { Metadata } from "next";
import Link from "next/link";
import DoorRow from "@/components/DoorRow";
import { LAUNCH_HIDDEN_LAB } from "@/lib/launch-state";
import TechWalk from "@/components/TechWalk";

/**
 * The Technician Walk (A2-16) — standalone Lab route. The static
 * segment wins over /lab/[activity], so the Lab hub, the activity
 * registry and the generated lib/lab-data.ts need no edits — the
 * activity's content of record is lib/a2-16-technician-walk.ts,
 * ingested byte-identical from the Division's staged artifact.
 *
 * STATE (Nov 10, 2026): BUILT, behind PLI's sustained check and
 * the released chain. The Division authored the walk in the Gate
 * Circuits form (Sets 1–4) against the PLI-verified Technician
 * Tranche 1 stock; PLI's check sustained it whole — gate
 * coverage 40 of 40, closers verbatim 5 of 5, the fences held
 * (no figure prints; no technique gated) — and PLI's
 * re-verification of the tranche's banking released this build.
 * The route stands in LAUNCH_HIDDEN_LAB inside the Lab batch
 * gate as the line stands: while listed, the route renders the
 * honest face below — the activity named, its state stated,
 * doors out (QA batch-2 Presence cure form, Oct 29, 2026).
 * Deleting the launch-state entry on the review chain's unhide
 * act is what opens it.
 */
const DESC =
  "NFPA 470 Chapter 11 walked gate by gate: name each station of the Technician traversal from the chapter's own name bank, learn the job it does, and close on five items verbatim from the bank.";

export const metadata: Metadata = {
  title: "The Technician Walk — The Prevention Desk",
  alternates: { canonical: "/lab/technician-walk" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/lab/technician-walk",
    locale: "en_US",
    title: "The Technician Walk — The Prevention Desk",
    description: DESC,
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Technician Walk — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Technician Walk — The Prevention Desk",
    description: DESC,
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Technician Walk — The Prevention Desk" }],
  },
  description: DESC,
};

export default function TechnicianWalkPage() {
  if (LAUNCH_HIDDEN_LAB.has("technician-walk")) {
    return (
      <section>
        <p className="qotd-domain">Training Lab · The Technician Walk</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>The Technician Walk</h1>
        <p className="lede" style={{ maxWidth: 720 }}>
          Chapter 11&apos;s traversal, walked gate by gate: the base the
          chapter builds on, the analysis, the plan, the PPE, the
          implementation, the control functions, the rescue and decon,
          the evaluation, the termination — and the chapter whole. Name
          each station from the chapter&apos;s own name bank, and learn
          the job it does.
        </p>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          The walk stands on the HazMat Technician pathway&apos;s verified
          Tranche 1 stock — every one of its forty items keys exactly one
          gate, and its closer is five of those items verbatim.
        </p>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          <strong>Built — behind the Lab&apos;s accuracy gate.</strong> The
          walk is built whole and its checks have landed: the Desk&apos;s
          verification sustained its coverage and its closers, its fences
          hold — no figure printed anywhere in it, no technique gated —
          and what the corpus does not hold stands named in its register,
          not improvised. Its door opens when its serving release carries
          it, because the Desk ships finished rooms, not placeholders.
          Until then this face, not a play button, is its honest state.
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
      <p className="qotd-domain">Training Lab · The Technician Walk</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>The Technician Walk</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        Chapter 11&apos;s traversal, walked gate by gate. Name each station
        from the chapter&apos;s own name bank — and learn the job it does,
        and the one consequence that makes it matter.
      </p>
      <TechWalk />
    </section>
  );
}
