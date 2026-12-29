import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import DoIntroUnit from "@/components/DoIntroUnit";
import { getServerAccess } from "@/lib/entitlements.server";

/**
 * /cert/driver-operator/step-0 — DRIVER/OPERATOR INTRO
 * (STEP 0), The Machine, the Road, the Water: Reading
 * the Driver/Operator Path: Step 0 of the
 * Driver/Operator track, built whole from the draft of
 * record (Eric's SME pass, Nov 6, 2026 at the seat — the
 * pass stands whole; PLI fact-check discharged clean, 0
 * defects). Its build home stands ruled in the draft's
 * own header: /cert/driver-operator/step-0, under the
 * step-0 family pattern (the EMT Intro's shell at
 * app/cert/emt/step-0 is the pattern of record). With
 * this unit the Step 0 pass line stands complete: EMT ·
 * HazMat · Driver/Operator.
 *
 * The face is the intro family's prose-form mount (the
 * I-8 form): a member face in the estate's posture —
 * signed in, the unit serves with the learner's
 * Notebook on their own device; signed out, the
 * sign-in face — and anonymously the estate's film
 * gate stands in front of both, like every member face
 * not on the gate's public list.
 *
 * The route is a static three-segment /cert path — the
 * estate's route guard judges cert paths only at
 * exactly two segments ("deeper cert paths are static
 * routes"), so no validity-manifest entry is owed, and
 * none is added; the build record carries the guard
 * probe.
 *
 * The Notebook is DEVICE-FIRST (Eric's ruling, Nov 4,
 * 2026): it lives in the member's browser storage,
 * namespaced by their account id, and this page passes
 * only that key — no note crosses the server, because
 * the Desk holds no Notebook store. (Migration 0066
 * stands STAGED-NOT-APPLIED, untouched; its disposition
 * is the Launch Sitting's.) When the device's storage
 * refuses, the unit's notes surfaces render their honest
 * state — the unit itself serves whole.
 */

export const metadata: Metadata = {
  title: "Driver/Operator Intro (Step 0) — The Machine, the Road, the Water · The Prevention Desk",
  description:
    "Step 0 of the Driver/Operator track — the last Step 0 the family owed: how a driver/operator thinks (the order — machine, road, position, water, pump, proof — and why the order is the discipline), the seat's two crafts, the bank's five domains and the standard's two chapters at chapter grain honestly claimed, hydraulics as worked math with a line worked in the open, the practice interlock, a five-question knowledge check answered in your own Notebook, and your next step by where you stand.",
  robots: { index: false, follow: false },
};

async function DoIntroFace() {
  await connection();
  const access = await getServerAccess();
  const user = access.user;

  if (!user) {
    return (
      <section className="card">
        <h1>Driver/Operator Intro (Step 0) — The Machine, the Road, the Water: Reading the Driver/Operator Path</h1>
        <p>
          Step 0 of the Driver/Operator track — the last Step 0 the family owed: how a
          driver/operator <em>thinks</em>, in the order that makes the fire workable (the
          machine · the road · position · the water · the pump · proof throughout — and the
          order itself is the discipline); the seat&apos;s two crafts, driving and pumping,
          kept distinct; the bank&apos;s five domains and the standard&apos;s two chapters,
          claimed at chapter grain and no finer; hydraulics taught as worked math — no
          formula without a worked line; the practice interlock; a five-question knowledge
          check answered in your own Notebook; and your next step by where you stand. A
          first session runs about 35 minutes.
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

  return <DoIntroUnit signedIn memberKey={user.id} />;
}

export default function DoIntroPage() {
  return (
    <Suspense
      fallback={
        <section className="card">
          <p className="labnote">Opening the Driver/Operator Intro…</p>
        </section>
      }
    >
      <DoIntroFace />
    </Suspense>
  );
}
