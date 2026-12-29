import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import Intro8Unit from "@/components/Intro8Unit";
import { getServerAccess } from "@/lib/entitlements.server";

/**
 * /cert/nims/intro-8 — INTRO 8 (ORIENTATION), FEMA EMI: The
 * Federal Ground: the front porch of the ruled ICS/NIMS
 * free-prep program, built whole from the draft of record
 * (Eric's SME pass, Nov 5, 2026 — no edits returned; PLI
 * fact-check discharged whole, no corrections). The face is
 * the intro family's orientation-form mount — Intros 1–4's
 * faces (app/cert/ff1/intro-1 · app/cert/ff2/intro-2 ·
 * app/cert/fi1/intro-3 · app/cert/cfi/intro-4) are the
 * pattern of record, and Intro 9's mount
 * (app/cert/hazmat-awareness/intro-9) is the precedent for a
 * unit whose home ground is named beside the packet tracks
 * rather than on one.
 *
 * PLACEMENT (mount (b), the Division's answer through the
 * seat, Nov 5, 2026): the orientation mounts as a unit of
 * the intro family under the signed-in member gate, doored
 * from the Training Division command board's NIMS Training
 * section. The governing citation is the Nov 3 settlement's
 * FREE ruling and its express build condition, inscribed at
 * ruling time: "FREE ruling stands in full, so the build's
 * access mechanics must honor free" — the alternative mount
 * (the bureau tab's granted-console law: officer grant or
 * Training Division membership) would fence the free
 * front-door program's porch behind the wall the ruling
 * forbids, so the member gate governs, as it governs every
 * intro-family face. The route follows the family's standing
 * pattern, /cert/<ground>/intro-N, with the ground named as
 * the estate names it everywhere (the NIMS TRAINING door ·
 * the Desk's NIMS line): "nims" is the only segment the
 * estate's vocabulary yields for this ground — "ics" stands
 * nowhere in the estate as a slug or segment.
 *
 * The route is a static three-segment /cert path — the
 * estate's route guard judges cert paths only at exactly
 * two segments ("deeper cert paths are static routes"), so
 * no validity-manifest entry is owed, and none is added.
 * The one difference from the sibling mounts, stated
 * plainly: the two-segment parent /cert/nims is not a live
 * face ("nims" is neither a CERT_ORDER slug nor a
 * STATIC_SIBLINGS cert entry, so the guard judges the
 * parent itself invalid and the proxy answers the branded
 * 404 there). Nothing in the estate links to the parent —
 * the board's door links directly to this route, and the
 * orientation's own §7 doors out to the NIMS TRAINING door
 * on the board.
 *
 * The Notebook is DEVICE-FIRST (Eric's ruling, Nov 4,
 * 2026): it lives in the member's browser storage,
 * namespaced by their account id, and this page passes
 * only that key — no note crosses the server, because the
 * Desk holds no Notebook store. (Migration 0066 stands
 * STAGED-NOT-APPLIED, untouched; its disposition is the
 * Launch Sitting's.) When the device's storage refuses,
 * the unit's notes surfaces render their honest state —
 * the unit itself serves whole.
 */

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Intro 8 — FEMA EMI: The Federal Ground · The Prevention Desk",
  description:
    "The orientation to FEMA's ground: what EMI is, the two doors, the three-step start under your own FEMA SID, the Desk's four in FEMA's chain order, the PDS horizon, a four-question self-check in your own Notebook, and the NIMS TRAINING door — the courses, the exams, and the certificates are FEMA's.",
};

async function Intro8Face() {
  await connection();
  const access = await getServerAccess();
  const user = access.user;

  if (!user) {
    return (
      <section className="card">
        <h1>Intro 8 — FEMA EMI: The Federal Ground</h1>
        <p>
          The front porch of the Desk&apos;s ICS/NIMS free-prep program: the orientation
          that makes the federal ground easy to walk — what EMI is, how you start, what
          the four courses in the Desk&apos;s NIMS line actually are, and what stands
          beyond them. The courses, the exams, and the certificates are FEMA&apos;s,
          taken at FEMA, under your own FEMA Student ID; this Desk prepares you for
          FEMA&apos;s courses and orients you to FEMA&apos;s ground. Inside it lives the
          four-question self-check, answered in your own Notebook — yours, never
          reported.
        </p>
        <p>
          The unit is a member face. Sign in to walk it; your notes and your progress live
          behind your own wall.
        </p>
        <div className="actions">
          <Link className="btn" href="/login">
            Sign in
          </Link>
          <Link className="btn ghost" href="/register">
            Create free account
          </Link>
        </div>
      </section>
    );
  }

  return <Intro8Unit signedIn memberKey={user.id} />;
}

export default function Intro8Page() {
  return (
    <Suspense
      fallback={
        <section className="card">
          <p className="labnote">Opening Intro 8…</p>
        </section>
      }
    >
      <Intro8Face />
    </Suspense>
  );
}
