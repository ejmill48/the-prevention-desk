import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import Intro5Unit from "@/components/Intro5Unit";
import { getServerAccess } from "@/lib/entitlements.server";

/**
 * /cert/systems-literacy/intro-5 — INTRO 5 (MICRO),
 * Sprinkler Vocabulary: Speaking Water-Based Protection:
 * the systems-literacy Step 0. The micro's content set was
 * built whole Nov 5, 2026 from the draft of record (Eric's
 * SME pass, no edits returned; PLI fact-check discharged
 * clean) with its placement limb HELD — the draft settles
 * no Desk placement (§1 of the build record): it stands on
 * "the inspector-and-firefighter shelf", serves "anyone
 * whose work touches a sprinklered building", fronts
 * NFSA's own ladder, and names no Desk track. This shell
 * discharges the held limb.
 *
 * PLACEMENT (recommendation (d), adopted whole by Eric
 * through the seat, Nov 5, 2026): the micro seats as the
 * SYSTEMS-LITERACY STEP 0 on the intro family's generic
 * member face, UNDER THE MEMBER GATE — any signed-in
 * member; NO cert entitlement is read anywhere in this
 * shell; it is NOT the free layer (the gate was ruled
 * expressly, not defaulted) — pointed to from Intro 4's
 * and the inspector intros' (3 · 2 · 1) next-step surfaces
 * rather than contained by any of them. The face is the
 * family's standing mount — Intros 1–4's faces
 * (app/cert/ff1/intro-1 · app/cert/ff2/intro-2 ·
 * app/cert/fi1/intro-3 · app/cert/cfi/intro-4) and Intro
 * 8's beside-the-tracks mount (app/cert/nims/intro-8) are
 * the patterns of record: signed in, the unit serves with
 * the learner's Notebook on their own device; signed out,
 * the sign-in face — and anonymously the estate's film
 * gate stands in front of both, like every member face
 * not on the gate's public list. lib/intro5.ts carries
 * NO cert constant, by the design the ruling ratified —
 * the unit slug is the only key.
 *
 * THE ROUTE — derivation of record. The ruling names the
 * seat, not a literal path; this segment is the
 * least-invention reading of the estate's own vocabulary.
 * Every intro face stands at /cert/<ground>/intro-N, and
 * where the ground is not a packet track the estate names
 * it descriptively: hazmat-awareness (Intro 9), nims
 * (Intro 8). The ground here is named by the ruling
 * itself and by the draft's own words — "systems
 * literacy" ("Behind this micro, the Desk's systems
 * literacy deepens in the CFI track (Intro 4) and the
 * inspector intros (Intros 3 · 2 · 1)") — so the segment
 * is "systems-literacy". Rejected: a packet track's
 * segment (cfi · fi1 · ff2 · ff1) — the ruling forbids
 * containment by any track, and each such segment would
 * claim one; "systems" bare — the estate's word for a
 * product kind (the Guide/System packets), not for this
 * ground, and a reader could mistake the segment for the
 * Systems packet ground; "sprinkler" — names the
 * micro's content, narrower than the ground the ruling
 * names; "micro" — a size word, not a ground; any path
 * outside /cert — the family's every face stands under
 * /cert, and leaving it is the most invention of all.
 *
 * The route is a static three-segment /cert path — the
 * estate's route guard judges cert paths only at exactly
 * two segments ("deeper cert paths are static routes"),
 * so no validity-manifest entry is owed, and none is
 * added. The one difference from the packet-track mounts,
 * stated plainly (Intro 8's /cert/nims posture, exactly):
 * the two-segment parent /cert/systems-literacy is not a
 * live face ("systems-literacy" is neither a CERT_ORDER
 * slug nor a STATIC_SIBLINGS cert entry, so the guard
 * judges the parent itself invalid and the proxy answers
 * the branded 404 there). Nothing in the estate links to
 * the parent — the pointers on Intros 1 · 2 · 3 · 4's
 * faces link directly to this route.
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
  title: "Intro 5 — Sprinkler Vocabulary · The Prevention Desk",
  description:
    "The systems-literacy Step 0: the vocabulary of water-based protection taught first, in about twenty minutes — the four word-families, the riser-room scene, the word games, twenty flashcards, and your own Notebook — for anyone whose work touches a sprinklered building, standing in front of NFSA's own ladder and belonging to no cert track.",
};

async function Intro5Face() {
  await connection();
  const access = await getServerAccess();
  const user = access.user;

  if (!user) {
    return (
      <section className="card">
        <h1>Intro 5 — Sprinkler Vocabulary: Speaking Water-Based Protection</h1>
        <p>
          The systems-literacy Step 0: the smallest unit on the shelf, and the one the
          others quietly presume — the vocabulary of water-based protection, taught
          first in one short sitting for anyone whose work touches a sprinklered
          building: the inspector reading a system, the firefighter standing under
          one, the candidate meeting the systems domain of an exam. It fronts
          NFSA&apos;s own introductory training and belongs to no cert track. Inside it
          live the four word-families, the riser-room scene, the word games, the
          twenty flashcards, and your Notebook — yours, never reported.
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

  return <Intro5Unit signedIn memberKey={user.id} />;
}

export default function Intro5Page() {
  return (
    <Suspense
      fallback={
        <section className="card">
          <p className="labnote">Opening Intro 5…</p>
        </section>
      }
    >
      <Intro5Face />
    </Suspense>
  );
}
