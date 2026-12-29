import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import Intro4Unit from "@/components/Intro4Unit";
import { getServerAccess } from "@/lib/entitlements.server";

/**
 * /cert/cfi/intro-4 — INTRO 4, The Certified Fire Inspector:
 * Reading the CFI Path: Step 0 of the CFI track, built whole
 * from the draft of record (Eric's SME pass, Nov 5, 2026 —
 * no edits returned; PLI fact-check discharged, no
 * corrections). The face is the intro family's fourth-unit
 * mount — Intros 1 + 2 + 3's faces (app/cert/ff1/intro-1 ·
 * app/cert/ff2/intro-2 · app/cert/fi1/intro-3) are the
 * pattern of record. A member face in the estate's posture
 * (the miss-journal page's idiom): signed in, the unit
 * serves with the learner's Notebook on their own device;
 * signed out, the sign-in face — and anonymously the
 * estate's film gate stands in front of both, like every
 * member face not on the gate's public list.
 *
 * The route is a static three-segment /cert path — the
 * estate's route guard judges cert paths only at exactly
 * two segments ("deeper cert paths are static routes"), so
 * no validity-manifest entry is owed, and none is added.
 *
 * The Notebook is DEVICE-FIRST (Eric's ruling, Nov 4, 2026):
 * it lives in the member's browser storage, namespaced by
 * their account id, and this page passes only that key — no
 * note crosses the server, because the Desk holds no
 * Notebook store. (Migration 0066 stands STAGED-NOT-APPLIED,
 * untouched; its disposition is the Launch Sitting's.) When
 * the device's storage refuses, the unit's notes surfaces
 * render their honest state — the unit itself serves whole.
 */

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Intro 4 — The Certified Fire Inspector · The Prevention Desk",
  description:
    "The CFI track's Step 0 unit: Chapter 7's four families weighted Field-first, the open book read honestly, the closed five-code set, the practicum and its twelve-month clock, the AHJ caution at the path's head, and your own Notebook — Understand → Explore → Decide → Practice → Explain → Prove → Remember.",
};

async function Intro4Face() {
  await connection();
  const access = await getServerAccess();
  const user = access.user;

  if (!user) {
    return (
      <section className="card">
        <h1>Intro 4 — The Certified Fire Inspector: Reading the CFI Path</h1>
        <p>
          Step 0 of the CFI track: the whole path read honestly before a dollar or a month
          is spent on it — Chapter 7&apos;s four families and their weighting, the open
          book and the closed set it admits, the practicum&apos;s seventeen activities
          inside the same twelve-month clock, and NFPA&apos;s own caution carried at the
          head of the path. Inside it live your baseline, the scenario lab, the games,
          and your Notebook — yours, never reported, graded only by your own teach-back
          check on your device.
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

  return <Intro4Unit signedIn memberKey={user.id} />;
}

export default function Intro4Page() {
  return (
    <Suspense
      fallback={
        <section className="card">
          <p className="labnote">Opening Intro 4…</p>
        </section>
      }
    >
      <Intro4Face />
    </Suspense>
  );
}
