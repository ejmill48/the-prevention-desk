import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { accessUnverified, EntitlementsDegradedNotice } from "@/components/EntitlementsDegradedNotice";
import GateResolutionAnnouncer, { GateResolution } from "@/components/GateResolutionAnnouncer";
import { WALKPATH_DATA } from "@/lib/walkpath-data";
import WalkThePath from "@/components/WalkThePath";

/**
 * Walk the Path (GEN2-1 Egress Path, measurement mode; Gold Games W5) —
 * the measurement mode of the Lab's Gate Circuit — The Egress Path
 * entry: trace the egress route on an authored floor diagram, segment
 * by segment, then commit Compliant / Violation and name the breached
 * limit. Keys are computed from the traced route at runtime; the
 * gate-by-gate Egress Path circuit run is a separate follow-on and is
 * not promised here. The scenarios are member content: the gate runs
 * on the SERVER — a signed-out visitor's response carries the locknote
 * and ZERO scenario data (the Watch Me First gate pattern).
 */
export const metadata: Metadata = {
  title: "Walk the Path — The Egress Path, Measurement Mode — The Prevention Desk",
  alternates: { canonical: "/walk-the-path" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/walk-the-path",
    locale: "en_US",
    title: "Walk the Path — The Egress Path, Measurement Mode — The Prevention Desk",
    description: "Trace the real egress path on a floor diagram, segment by segment, and call travel distance and common path against the limits the stem gives you.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Walk the Path — The Egress Path, Measurement Mode — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Walk the Path — The Egress Path, Measurement Mode — The Prevention Desk",
    description: "Trace the real egress path on a floor diagram, segment by segment, and call travel distance and common path against the limits the stem gives you.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Walk the Path — The Egress Path, Measurement Mode — The Prevention Desk" }],
  },
  description:
    "Trace the real egress path on a floor diagram, segment by segment, and call travel distance and common path against the limits the stem gives you.",
};

export default function WalkThePathPage() {
  return (
    <section>
      <p className="qotd-domain">Training Lab · Gate Circuit — The Egress Path</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🚪 Walk the Path — the Egress Path, measured</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        This is the <b>measurement mode</b> of the Lab&apos;s <b>Gate Circuit — The Egress Path</b>: a floor
        diagram, a marked remote point, and a tape that runs as you tap. Trace the route an occupant
        actually walks — along the natural and unobstructed path, never the straight line — and the
        measured length accumulates segment by segment. When your trace reaches an exit entrance, you
        commit: <b>Compliant</b> or <b>Violation</b>, and if violation, which limit broke — <b>travel
        distance</b> or <b>common path</b>. Every limit is given in the stem — check it against your
        adopted code; no code table is reproduced anywhere. An unscored orientation trace comes first,
        once; then the scored scenarios open.
      </p>
      <GateResolutionAnnouncer gateId="walk-the-path" />
      <Suspense fallback={<p role="status" className="lede">Hold on — checking your access…</p>}>
        <WalkGate />
      </Suspense>
      <p style={{ marginTop: 14 }}>
        <Link href="/lab">← Back to the Training Lab</Link>
      </p>
    </section>
  );
}

async function WalkGate() {
  await connection();
  const access = await getServerAccess();

  if (accessUnverified(access)) {
    return (
      <>
        <GateResolution gateId="walk-the-path" message="Access check finished — we can't verify your account right now." />
        <EntitlementsDegradedNotice access={access} retryHref="/walk-the-path" />
      </>
    );
  }
  if (!access.user) {
    return (
      <>
        <GateResolution gateId="walk-the-path" message="Access check finished — sign-in is needed for Walk the Path." />
      <div className="locknote">
        🔒 Walk the Path — the Egress Path measurement mode — is member content: the orientation trace
        and all three scored scenarios (Mercantile + stockroom, Business office, and the Assembly
        restaurant) are free with a member account.
        <br />
        <Link className="btn" href="/signup" style={{ marginTop: 12 }}>
          Join free
        </Link>{" "}
        <Link className="btn alt" href="/login" style={{ marginTop: 12 }}>
          Log in
        </Link>{" "}
        <Link className="btn alt" href="/lab" style={{ marginTop: 12 }}>
          See the Training Lab
        </Link>
      </div>
      </>
    );
  }

  return (
    <>
      <GateResolution gateId="walk-the-path" message="Access check finished — Walk the Path is open." />
      <WalkThePath data={WALKPATH_DATA} />
    </>
  );
}
