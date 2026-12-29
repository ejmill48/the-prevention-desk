import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import Intro3Unit from "@/components/Intro3Unit";
import { getServerAccess } from "@/lib/entitlements.server";

/**
 * /cert/fi1/intro-3 — INTRO 3, Reading Buildings: Construction
 * Foundations for the Inspector Track: Step 0 of the inspector
 * direction, built whole from the draft of record (Eric's SME
 * pass, Nov 5, 2026 — no edits returned; PLI fact-check
 * discharged with no corrections). The face is the intro
 * family's third-unit mount — Intros 1 + 2's faces
 * (app/cert/ff1/intro-1 · app/cert/ff2/intro-2) are the pattern
 * of record. A member face in the estate's posture (the
 * miss-journal page's idiom): signed in, the unit serves with
 * the learner's Notebook on their own device; signed out, the
 * sign-in face — and anonymously the estate's film gate stands
 * in front of both, like every member face not on the gate's
 * public list.
 *
 * The route is a static three-segment /cert path — the
 * estate's route guard judges cert paths only at exactly two
 * segments ("deeper cert paths are static routes"), so no
 * validity-manifest entry is owed, and none is added.
 *
 * The Notebook is DEVICE-FIRST (Eric's ruling, Nov 4, 2026):
 * it lives in the member's browser storage, namespaced by
 * their account id, and this page passes only that key — no
 * note crosses the server, because the Desk holds no Notebook
 * store. (Migration 0066 stands STAGED-NOT-APPLIED, untouched;
 * its disposition is the Launch Sitting's.) When the device's
 * storage refuses, the unit's notes surfaces render their
 * honest state — the unit itself serves whole.
 */

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Intro 3 — Reading Buildings · The Prevention Desk",
  description:
    "The inspector track's Step 0 unit: the five construction types read as predictions, the carrying system, the inspector's three questions, the federal chain read whole, and your own Notebook — Understand → Explore → Decide → Practice → Explain → Prove → Remember.",
};

async function Intro3Face() {
  await connection();
  const access = await getServerAccess();
  const user = access.user;

  if (!user) {
    return (
      <section className="card">
        <h1>Intro 3 — Reading Buildings: Construction Foundations for the Inspector Track</h1>
        <p>
          Step 0 of the inspector direction: the literacy the inspector tracks presuppose —
          what a building is made of, how it carries itself, and what fire will do to it —
          taught on the pattern every unit runs: Understand → Explore → Decide → Practice →
          Explain → Prove → Remember. Inside it live your baseline, the scenario lab, the
          games, and your Notebook — yours, never reported, graded only by your own
          teach-back check on your device.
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

  return <Intro3Unit signedIn memberKey={user.id} />;
}

export default function Intro3Page() {
  return (
    <Suspense
      fallback={
        <section className="card">
          <p className="labnote">Opening Intro 3…</p>
        </section>
      }
    >
      <Intro3Face />
    </Suspense>
  );
}
