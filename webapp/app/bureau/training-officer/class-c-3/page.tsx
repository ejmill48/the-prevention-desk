import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import ClassDeck from "@/components/ClassDeck";
import { getServerAccess } from "@/lib/entitlements.server";
import { hasTrainingDivisionMembership } from "@/lib/entitlements";
import { EntitlementsDegradedNotice } from "@/components/EntitlementsDegradedNotice";
import { C3_CLASS, C3_DECK, C3_LESSONS } from "@/lib/class-c3";

/**
 * /bureau/training-officer/class-c-3 — CLASS C-3,
 * Ventilation Tactics: the fourth class face, built on the
 * C-1 pattern (the Decks Layer's form of record — Eric's
 * ruling, Nov 6, 2026: the deck rides as a modality on each
 * class's own face, member-gated with the class, fed by the
 * passed deck files in their own form; the C-3 deck
 * SME-passed whole Nov 6, 2026, PLI-discharged whole, 0
 * defects).
 *
 * PLACEMENT: a sibling route under the Training Division
 * face, in the ESS form — classes door from the Training
 * Division tab's Officer Development section and cross-door
 * from their certification desk (the class form of record,
 * Expansion Program — Line 1 Classes §2); C-3's cross-door
 * stands on the Firefighter I desk, the class's bank floor
 * (Area 7 — Ventilation, the same shelf C-2 stands under).
 *
 * THE FACE'S ANATOMY (Door Standard §8): band + title as its
 * door carried them · the class frame — what the class
 * teaches, the bank shelves it serves (printed), its length
 * labeled as the estimate it is, its fences on their faces
 * (including the door-control figure's FINAL disposition —
 * article level permanently, its upgrade closed as not
 * obtainable in kind; C-2's module keeps its own set's
 * "upgrade owed" wording as its dated record, the two
 * reconciled in C-3's fence of record) · the lessons in
 * order as steps, each carrying its deck section as its
 * runner. The class's state line renders inside the deck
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
  title: "Class C-3 — Ventilation Tactics · The Prevention Desk",
  description:
    "Ventilation as the research shows it, at FF-I level: eight lessons — the double edge, the clock, horizontal and vertical ventilation, positive pressure, the remote-compartment tactic, post-knockdown ventilation, and the modern clock — with the class deck riding on the face, four cards to a lesson.",
};

async function ClassC3Face() {
  await connection();
  const access = await getServerAccess();
  const user = access.user;

  if (!user) {
    return (
      <section className="card">
        <p className="pill-note" style={{ marginTop: 0 }}>
          {C3_CLASS.band}
        </p>
        <h1>Class C-3 — {C3_CLASS.title}</h1>
        <p>
          Ventilation as the research shows it, at Firefighter I level: why every
          opening is a trade, why ventilation is called and not done, horizontal
          and vertical ventilation as the JPRs frame them, positive pressure as a
          flow path with a motor, the remote-compartment tactic in its strict
          order, post-knockdown ventilation — and the modern clock the tactics
          are timed against. On the face, each lesson carries its deck section:
          four cards, Recall · Recognition · Comparison · Application, every back
          carrying its citation.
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
        <p className="pill-note">{C3_CLASS.band}</p>
        <h1>Class C-3 — {C3_CLASS.title}</h1>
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
      <p className="pill-note">{C3_CLASS.band}</p>
      <h1>Class C-3 — {C3_CLASS.title}</h1>

      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>The class frame</h2>
        <p>
          <strong>What it serves.</strong> {C3_CLASS.serves}
        </p>
        <p>
          <strong>Its basis.</strong> {C3_CLASS.basis}
        </p>
        <p>
          <strong>Its length.</strong> {C3_CLASS.length}
        </p>
        <p style={{ marginBottom: 0 }}>
          <strong>Its fences, printed where they govern.</strong> {C3_CLASS.fences}
        </p>
      </section>

      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        The lessons stand in order. Each lesson&apos;s runner on this face is its
        deck section — flip a card for the answer in the Desk&apos;s words and its
        citation, then sort it. This class presumes C-2&apos;s flow path and
        spends it; C-6 takes the same tactics up again as command decisions, and
        the boundary between the two is printed in this set&apos;s Lessons 6–7,
        not left to inference.
      </p>

      <ClassDeck classId={C3_CLASS.id} lessons={C3_LESSONS} cards={C3_DECK} />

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

export default function ClassC3Page() {
  return (
    <Suspense
      fallback={
        <section className="card">
          <p className="labnote">Opening the class…</p>
        </section>
      }
    >
      <ClassC3Face />
    </Suspense>
  );
}
