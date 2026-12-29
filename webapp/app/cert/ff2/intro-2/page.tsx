import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import Intro2Unit from "@/components/Intro2Unit";
import { getServerAccess } from "@/lib/entitlements.server";

/**
 * /cert/ff2/intro-2 — INTRO 2, Firefighter II Foundations: the
 * Firefighter II track's first training unit, built whole from
 * the draft of record (Eric's SME pass, Nov 4, 2026). The face
 * is the intro family's second-unit mount — Intro 1's face
 * (app/cert/ff1/intro-1) is the pattern of record. A member
 * face in the estate's posture (the miss-journal page's
 * idiom): signed in, the unit serves with the learner's
 * Notebook on their own device; signed out, the sign-in face —
 * and anonymously the estate's film gate stands in front of
 * both, like every member face not on the gate's public list.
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
  title: "Intro 2 — Firefighter II Foundations · The Prevention Desk",
  description:
    "The Firefighter II intro unit: coordination and the LCAN discipline, the Chapter 7 frame, the scenario lab, and your own Notebook — Understand → Explore → Decide → Practice → Explain → Prove → Remember.",
};

async function Intro2Face() {
  await connection();
  const access = await getServerAccess();
  const user = access.user;

  if (!user) {
    return (
      <section className="card">
        <h1>Intro 2 — Firefighter II Foundations</h1>
        <p>
          The first unit of the Firefighter II track: how a crew&apos;s separate work is
          timed into one act — coordination, communication, and judgment — taught on the
          pattern every unit runs: Understand → Explore → Decide → Practice → Explain →
          Prove → Remember. Inside it live your baseline, the scenario lab, the games, and
          your Notebook — yours, never reported, graded only by your own teach-back check on
          your device.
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

  return <Intro2Unit signedIn memberKey={user.id} />;
}

export default function Intro2Page() {
  return (
    <Suspense
      fallback={
        <section className="card">
          <p className="labnote">Opening Intro 2…</p>
        </section>
      }
    >
      <Intro2Face />
    </Suspense>
  );
}
