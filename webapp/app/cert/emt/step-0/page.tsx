import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import EmtIntroUnit from "@/components/EmtIntroUnit";
import { getServerAccess } from "@/lib/entitlements.server";

/**
 * /cert/emt/step-0 — EMT INTRO (STEP 0), The Assessment Mind:
 * Reading the EMT Path: Step 0 of the EMT track, built whole
 * from the draft of record (Eric's SME pass, Nov 5, 2026 at
 * the seat — no edits returned; PLI fact-check discharged
 * with one minor conform, executed in the draft as filed).
 * The segment is the seat's ruling (Nov 5, 2026, on the
 * Division's recommendation, Eric ruling whole): `step-0` —
 * lifted from the unit's name of record, "EMT Intro
 * (Step 0)", and standing as the Step 0 family's pattern on
 * every track. The face is the intro family's prose-form
 * mount (the I-8 form — Intro 8's face at
 * app/cert/nims/intro-8 is the pattern of record): a member
 * face in the estate's posture (the miss-journal page's
 * idiom): signed in, the unit serves with the learner's
 * Notebook on their own device; signed out, the sign-in
 * face — and anonymously the estate's film gate stands in
 * front of both, like every member face not on the gate's
 * public list.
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
  title: "EMT Intro (Step 0) — The Assessment Mind · The Prevention Desk",
  description:
    "Step 0 of the EMT track — the front door the track has never had: how an EMT thinks (the assessment order and why the order is the discipline), the adaptive exam honestly explained, the five domains honestly weighted, the two books and the one spine, the practice interlock, a five-question knowledge check answered in your own Notebook, and your next step by where you stand.",
};

async function EmtIntroFace() {
  await connection();
  const access = await getServerAccess();
  const user = access.user;

  if (!user) {
    return (
      <section className="card">
        <h1>EMT Intro (Step 0) — The Assessment Mind: Reading the EMT Path</h1>
        <p>
          Step 0 of the EMT track — the front door the track has never had: how an EMT{" "}
          <em>thinks</em>, in the order that keeps people alive (scene · primary ·
          secondary · treatment and transport — and the order itself is the discipline);
          the adaptive exam honestly explained (70 to 120 questions, no going back,
          length meaningless); the five domains honestly weighted, with Primary
          Assessment at the center; the two books and the one spine the track stands
          on; the practice interlock; a five-question knowledge check answered in your
          own Notebook; and your next step by where you stand. A first session runs
          about 35 minutes.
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

  return <EmtIntroUnit signedIn memberKey={user.id} />;
}

export default function EmtIntroPage() {
  return (
    <Suspense
      fallback={
        <section className="card">
          <p className="labnote">Opening the EMT Intro…</p>
        </section>
      }
    >
      <EmtIntroFace />
    </Suspense>
  );
}
