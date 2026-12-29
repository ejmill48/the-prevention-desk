import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import ClassDeck from "@/components/ClassDeck";
import { getServerAccess } from "@/lib/entitlements.server";
import { hasTrainingDivisionMembership } from "@/lib/entitlements";
import { EntitlementsDegradedNotice } from "@/components/EntitlementsDegradedNotice";
import { C2_CLASS, C2_DECK, C2_LESSONS } from "@/lib/class-c2";

/**
 * /bureau/training-officer/class-c-2 — CLASS C-2,
 * Understanding Flow Paths: the second class face, built
 * on the C-1 pattern (the Decks Layer's form of record —
 * Eric's ruling, Nov 6, 2026: the deck rides as a modality
 * on each class's own face, member-gated with the class,
 * fed by the passed deck files in their own form; the C-2
 * and C-6 decks SME-passed whole Nov 6, 2026, PLI-discharged
 * whole, 0 defects).
 *
 * PLACEMENT: a sibling route under the Training Division
 * face, in the ESS form — classes door from the Training
 * Division tab's Officer Development section and cross-door
 * from their certification desk (the class form of record,
 * Expansion Program — Line 1 Classes §2); C-2's cross-door
 * stands on the Firefighter I desk, beside C-1's. The
 * Training Lab is not a class home.
 *
 * THE FACE'S ANATOMY (Door Standard §8): band + title as its
 * door carried them · the class frame — what the class
 * teaches, the bank shelves it serves (printed), its length,
 * its fences on their faces · the lessons in order as steps,
 * each carrying its deck section as its runner · the weave
 * named (Reading Smoke, a native simulation tenant of this
 * set, and The Paper Incident, anchored here, stand under
 * their own charges — named here, not doored, until they
 * build). The class's state line renders inside the deck
 * modality in Desk-known verbs, from the member's own
 * device store.
 *
 * ENTITLEMENT-HARD GATING (seat conform, Nov 6, 2026 — the
 * class's own gating, applied on the C-1 pattern so every
 * class face stands the same): the deck serves only to a
 * member entitled to the class — the Training Division
 * membership carries the classes (hasTrainingDivisionMembership,
 * lib/entitlements.ts; the membership contains PLUS). The
 * intro-family signed-in posture does NOT govern class
 * faces. Three renders, deck data crossing in none but the
 * entitled one: signed out, the sign-in card; signed in
 * without the class, the membership locknote (the estate's
 * Sim/practicals idiom — what the content is, what carries
 * it, the door to it); signed in and entitled, the face
 * whole. A degraded entitlement read answers with the
 * estate's degraded notice, never presenting an unverified
 * empty as the member's holdings. No price prints here
 * (pricing is Eric's gate). The signed-out card carries
 * Sign in alone: this face does not extend the /register
 * dead-door class the Layer-2 sweep named on the older shells.
 *
 * ROUTE VALIDITY: a static three-segment /bureau route.
 * The estate's route guard judges bureau paths only at
 * /bureau/training-officer/field-mode/<state> — its static
 * siblings stand admitted by the same fall-through — so no
 * validity-manifest entry is owed, and none is added; the
 * build record carries the guard probe.
 */

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Class C-2 — Understanding Flow Paths · The Prevention Desk",
  description:
    "The Desk's second authored class: eight lessons on the flow path — its anatomy, the doorway read, windows and new openings, the front door, door control, timing, isolation in search, and the honest map of the evidence — with the class deck riding on the face, four cards to a lesson.",
};

async function ClassC2Face() {
  await connection();
  const access = await getServerAccess();
  const user = access.user;

  if (!user) {
    return (
      <section className="card">
        <p className="pill-note" style={{ marginTop: 0 }}>
          {C2_CLASS.band}
        </p>
        <h1>Class C-2 — {C2_CLASS.title}</h1>
        <p>
          Eight lessons on the route between an inlet and an exhaust: the flow
          path&apos;s anatomy, the doorway&apos;s two currents, why every new
          opening redraws the map, the front door as the fire&apos;s inlet, door
          control as the path&apos;s throttle, the timing of ventilation against
          water, isolation as you search — and an honest map of the evidence the
          class stands on. On the face, each lesson carries its deck section:
          four cards, Recall · Recognition · Comparison · Application, every
          back carrying its citation.
        </p>
        <p>
          A class face is a member face. Sign in to open it; your deck sort lives
          on your own device, behind your own wall.
        </p>
        <div className="actions">
          <Link className="btn" href="/login">
            Sign in
          </Link>
        </div>
      </section>
    );
  }

  if (!hasTrainingDivisionMembership(access.entitlements)) {
    return (
      <div>
        <EntitlementsDegradedNotice access={access} />
        <p className="pill-note">{C2_CLASS.band}</p>
        <h1>Class C-2 — {C2_CLASS.title}</h1>
        <div className="locknote">
          🔒 This class is Training Division content, checked on the server. The
          Training Division membership carries the classes — this one included —
          and contains PLUS. Members with the membership open the class whole:
          the frame, the eight lessons, and the deck on the face.
          <br />
          <Link className="btn" href="/store/all-access#training-division">
            See the Training Division membership
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="pill-note">{C2_CLASS.band}</p>
      <h1>Class C-2 — {C2_CLASS.title}</h1>

      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>The class frame</h2>
        <p>
          <strong>What it serves.</strong> {C2_CLASS.serves}
        </p>
        <p>
          <strong>Its basis.</strong> {C2_CLASS.basis}
        </p>
        <p>
          <strong>Its length.</strong> {C2_CLASS.length}
        </p>
        <p style={{ marginBottom: 0 }}>
          <strong>Its fences, printed where they govern.</strong> {C2_CLASS.fences}
        </p>
      </section>

      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        The lessons stand in order. Each lesson&apos;s runner on this face is its
        deck section — flip a card for the answer in the Desk&apos;s words and its
        citation, then sort it. The class&apos;s other hooked forms — the Path
        Tracer among them — stand named in the lesson set and build under their
        own charges; Reading Smoke, a native simulation tenant of this set, and
        The Paper Incident, anchored here, likewise stand under theirs.
      </p>

      <ClassDeck classId={C2_CLASS.id} lessons={C2_LESSONS} cards={C2_DECK} />

      <section className="card">
        <h2 style={{ marginTop: 0 }}>Where this class doors from</h2>
        <p style={{ marginBottom: 0 }}>
          One class, one face, two doors: the Training Division board&apos;s
          Officer Development section, and the Firefighter I desk — the member
          meets the class from the bank&apos;s home too.{" "}
          <Link href="/bureau/training-officer#officer-development">
            Back to Officer Development →
          </Link>{" "}
          · <Link href="/cert/ff1">Open the Firefighter I desk →</Link>
        </p>
      </section>
    </div>
  );
}

export default function ClassC2Page() {
  return (
    <Suspense
      fallback={
        <section className="card">
          <p className="labnote">Opening the class…</p>
        </section>
      }
    >
      <ClassC2Face />
    </Suspense>
  );
}
