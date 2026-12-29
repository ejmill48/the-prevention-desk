import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import Intro1Unit from "@/components/Intro1Unit";
import { getServerAccess } from "@/lib/entitlements.server";

/**
 * /cert/ff1/intro-1 — INTRO 1, Firefighter I Foundations: the
 * first intro unit, built whole from the rewrite of record
 * (Eric's SME pass, Nov 4, 2026). A member face in the estate's
 * posture (the miss-journal page's idiom): signed in, the unit
 * serves with the learner's Notebook on their own device;
 * signed out, the sign-in face — and anonymously the estate's
 * film gate stands in front of both, like every member face
 * not on the gate's public list.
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
  title: "Intro 1 — Firefighter I Foundations · The Prevention Desk",
  description:
    "The first Firefighter I unit: fire dynamics, the §6.3 frame, the scenario lab, and your own Notebook — Understand → Explore → Decide → Practice → Explain → Prove → Remember.",
};

async function Intro1Face() {
  await connection();
  const access = await getServerAccess();
  const user = access.user;

  if (!user) {
    return (
      <section className="card">
        <h1>Intro 1 — Firefighter I Foundations</h1>
        <p>
          The first unit of the Firefighter I track: how fire moves, grows, and can be read —
          taught on the pattern every unit runs: Understand → Explore → Decide → Practice →
          Explain → Prove → Remember. Inside it live your baseline, the scenario lab, the games,
          and your Notebook — yours, never reported, graded only by your own teach-back check on your device.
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

  return <Intro1Unit signedIn memberKey={user.id} />;
}

export default function Intro1Page() {
  return (
    <Suspense
      fallback={
        <section className="card">
          <p className="labnote">Opening Intro 1…</p>
        </section>
      }
    >
      <Intro1Face />
    </Suspense>
  );
}
