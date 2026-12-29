import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import ClassDeck from "@/components/ClassDeck";
import { getServerAccess } from "@/lib/entitlements.server";
import { hasTrainingDivisionMembership } from "@/lib/entitlements";
import { EntitlementsDegradedNotice } from "@/components/EntitlementsDegradedNotice";
import { C8_CLASS, C8_DECK, C8_LESSONS } from "@/lib/class-c8";

/**
 * /bureau/training-officer/class-c-8 — CLASS C-8, Search &
 * Rescue (the FF-II half of the S&R campaign) + Live-Fire
 * Training Safety: the sixth and final class face, built
 * on the C-1 pattern (the Decks Layer's form of record —
 * Eric's ruling, Nov 6, 2026: the deck rides as a modality
 * on each class's own face, member-gated with the class, fed
 * by the passed deck files in their own form; the C-8 deck
 * passed at the seat on Eric's standing word Nov 6, 2026,
 * PLI-discharged whole, 32 verified, 0 defects). With this
 * build the deck build queue stands complete at six.
 *
 * PLACEMENT: a sibling route under the Training Division
 * face, in the ESS form — classes door from the Training
 * Division tab's Officer Development section and cross-door
 * from their certification desk (the class form of record,
 * Expansion Program — Line 1 Classes §2); C-8's cross-door
 * stands on the Firefighter II desk, the FF-II line's desk —
 * honestly, as the class's own face prints: there is no
 * Search & Rescue area in that bank to anchor on, and the
 * class creates the concentration.
 *
 * THE FACE'S ANATOMY (Door Standard §8): band + title as its
 * door carried them · the class frame — the two parts in
 * their separation (Part A the search as an operation,
 * Lessons 1–5; Part B live-fire training safety, Lessons
 * 6–8), the honest bank center printed plainly, its length
 * labeled as the estimate it is, its fences on their faces
 * (Part B's requirement grain held at the set's pins, finer
 * grain named as Eric's pass to confirm) · the lessons in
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
  title: "Class C-8 — Search & Rescue (FF-II Half) + Live-Fire Training Safety · The Prevention Desk",
  description:
    "The FF-II half of the Search & Rescue campaign plus live-fire training safety: eight lessons — suppression-and-search timing, VEIS assignment, compartment isolation as an operation, post-suppression phase ownership, Part IV as construction, and NFPA 1400's frame, prerequisites, and the training officer's safety system — with the class deck riding on the face.",
};

async function ClassC8Face() {
  await connection();
  const access = await getServerAccess();
  const user = access.user;

  if (!user) {
    return (
      <section className="card">
        <p className="pill-note" style={{ marginTop: 0 }}>
          {C8_CLASS.band}
        </p>
        <h1>Class C-8 — {C8_CLASS.title}</h1>
        <p>
          The Firefighter II half of the Search &amp; Rescue campaign, in two
          visibly separated parts. Part A is the search as an operation — the
          coordination altitude: suppression-and-search timing, VEIS as an
          assignment, compartment isolation as an operation, post-suppression
          phase ownership, and Part IV built as construction. Part B is
          live-fire training safety — NFPA 1400&apos;s frame, participant
          prerequisites, and the training officer&apos;s safety system. On the
          face, each lesson carries its deck section: four cards, Recall ·
          Recognition · Comparison · Application, every back carrying its
          citation.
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
        <p className="pill-note">{C8_CLASS.band}</p>
        <h1>Class C-8 — {C8_CLASS.title}</h1>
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
      <p className="pill-note">{C8_CLASS.band}</p>
      <h1>Class C-8 — {C8_CLASS.title}</h1>

      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>The class frame</h2>
        <p>
          <strong>What it serves.</strong> {C8_CLASS.serves}
        </p>
        <p>
          <strong>Its basis.</strong> {C8_CLASS.basis}
        </p>
        <p>
          <strong>Its length.</strong> {C8_CLASS.length}
        </p>
        <p style={{ marginBottom: 0 }}>
          <strong>Its fences, printed where they govern.</strong> {C8_CLASS.fences}
        </p>
      </section>

      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        The lessons stand in order — Part A first (Lessons 1–5, the operation),
        then Part B (Lessons 6–8, live-fire safety), the two parts separated as
        the set prints them. Each lesson&apos;s runner on this face is its deck
        section — flip a card for the answer in the Desk&apos;s words and its
        citation, then sort it. The class presumes C-5&apos;s techniques and
        C-6&apos;s synthesis; it re-teaches neither.
      </p>

      <ClassDeck classId={C8_CLASS.id} lessons={C8_LESSONS} cards={C8_DECK} />

      <section className="card">
        <h2 style={{ marginTop: 0 }}>Where this class doors from</h2>
        <p style={{ marginBottom: 0 }}>
          One class, one face, two doors: the Training Division board&apos;s
          Officer Development section, and the Firefighter II desk — the member
          meets the class from its line&apos;s desk too.{" "}
          <Link href="/bureau/training-officer#officer-development">
            Back to Officer Development →
          </Link>{" "}
          · <Link href="/cert/ff2">Open the Firefighter II desk →</Link>
        </p>
      </section>
    </div>
  );
}

export default function ClassC8Page() {
  return (
    <Suspense
      fallback={
        <section className="card">
          <p className="labnote">Opening the class…</p>
        </section>
      }
    >
      <ClassC8Face />
    </Suspense>
  );
}
