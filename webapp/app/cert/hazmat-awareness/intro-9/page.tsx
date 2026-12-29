import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import Intro9Unit from "@/components/Intro9Unit";
import { getServerAccess } from "@/lib/entitlements.server";

/**
 * /cert/hazmat-awareness/intro-9 — INTRO 9 (BRIDGE),
 * AWR-160: WMD Awareness, Across the Bridge: Step 0 on
 * the HazMat Awareness path (the seating of record,
 * Source-Pin Pack — Intro 9 §2), built whole from the
 * draft of record (Eric's SME pass, Nov 5, 2026 — no
 * edits returned; PLI fact-check discharged whole).
 * The face is the intro family's bridge mount — the
 * I-8 orientation face is the form of record. A member
 * face in the estate's posture: signed in, the bridge
 * serves with the learner's Notebook on their own
 * device; signed out, the sign-in face — and
 * anonymously the estate's film gate stands in front
 * of both, like every member face not on the gate's
 * public list.
 *
 * The route is a static three-segment /cert path — the
 * estate's route guard judges cert paths only at
 * exactly two segments ("deeper cert paths are static
 * routes"), so no validity-manifest entry is owed, and
 * none is added. The route stands in the Awareness
 * desk's own subroute idiom (erg-drill · practice ·
 * test-day stand beside it).
 *
 * The Notebook is DEVICE-FIRST (Eric's ruling, Nov 4,
 * 2026): it lives in the member's browser storage,
 * namespaced by their account id, and this page passes
 * only that key — no note crosses the server, because
 * the Desk holds no Notebook store. (Migration 0066
 * stands STAGED-NOT-APPLIED, untouched; its disposition
 * is the Launch Sitting's.) When the device's storage
 * refuses, the bridge's notes surfaces render their
 * honest state — the bridge itself serves whole.
 *
 * The bridge's only link-out is TEEX's course link,
 * rendered at the crossing (§6) inside the unit face —
 * this shell adds no link of its own beyond the
 * estate's sign-in furniture. The Desk bridges; it
 * never certifies.
 */

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "I-9 (Bridge) — AWR-160: WMD Awareness, Across the Bridge · The Prevention Desk",
  description:
    "Step 0 on the HazMat Awareness path: the Desk-authored bridge to TEEX's AWR-160-W — what the course is, the NFPA 470 Chapter 5 alignment, how the eight hours actually run, how to arrive ready, and the crossing to TEEX's door.",
};

async function Intro9Face() {
  await connection();
  const access = await getServerAccess();
  const user = access.user;

  if (!user) {
    return (
      <section className="card">
        <h1>I-9 (Bridge) — AWR-160: WMD Awareness, Across the Bridge</h1>
        <p>
          Step 0 on the HazMat Awareness path: some credentials the Desk prepares you
          for; this one it walks you to. AWR-160-W is TEEX&apos;s course — federally
          funded, free to take, built to NFPA 470 Chapter 5, this Desk&apos;s own
          Awareness chapter. Inside the bridge: what the course is, what awareness does
          and does not make you, how the eight hours actually run, how to arrive
          ready, and your own self-check — then the crossing, at the end, to
          TEEX&apos;s door.
        </p>
        <p>
          The bridge is a member face. Sign in to walk it; your self-check answers live
          in your Notebook, on your device, behind your own wall.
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

  return <Intro9Unit signedIn memberKey={user.id} />;
}

export default function Intro9Page() {
  return (
    <Suspense
      fallback={
        <section className="card">
          <p className="labnote">Opening the bridge…</p>
        </section>
      }
    >
      <Intro9Face />
    </Suspense>
  );
}
