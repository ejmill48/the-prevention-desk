import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import ClassDeck from "@/components/ClassDeck";
import ClassC1Pretest from "@/components/ClassC1Pretest";
import { C1FormativeQuiz, C1Games, C1Vocabulary } from "@/components/ClassC1Flow";
import { c1PretestDraw, c1PretestPopulation, toPublicSet } from "@/lib/questions";
import { getServerAccess } from "@/lib/entitlements.server";
import { hasTrainingDivisionMembership } from "@/lib/entitlements";
import { EntitlementsDegradedNotice } from "@/components/EntitlementsDegradedNotice";
import { C1_CLASS, C1_DECK, C1_LESSONS } from "@/lib/class-c1";

/**
 * /bureau/training-officer/class-c-1 — CLASS C-1,
 * Fire Behavior and Dynamics Foundations: the first
 * class face, and the pattern for the Decks Layer (Eric's
 * ruling, Nov 6, 2026: the deck rides as a modality on each
 * class's own face, member-gated with the class, fed by the
 * passed deck files in their own form).
 *
 * PLACEMENT: a sibling route under the Training Division
 * face, in the ESS form (ess-table-training · nims-training
 * stand beside it) — classes door from the Training
 * Division tab's Officer Development section and cross-door
 * from their certification desk (the class form of record,
 * Expansion Program — Line 1 Classes §2); C-1's cross-door
 * stands on the Firefighter I desk. The Training Lab is not
 * a class home — the Lab runs activities; a class is a face.
 *
 * THE FACE'S ANATOMY (Door Standard §8): band + title as its
 * door carried them · the class frame — what the class
 * teaches, the bank shelves it serves (printed), its length
 * labeled as the estimate it is, its fences on their faces ·
 * the lessons in order as steps, each carrying its deck
 * section as its runner · the weave named (Reading Smoke,
 * this set's native simulation tenant, stands under its own
 * charge — named here, not doored, until it builds). The
 * class's state line renders inside the deck modality in
 * Desk-known verbs, from the member's own device store.
 *
 * LESSON FLOW SEATING (Template §8 build, Nov 9, 2026): the
 * flow's steps now seat as units on this face — Step 2's
 * pre-test runner (the F-8 draw executed in lib/questions.ts:
 * 15 of the Area 2 + Area 13 population of 21, the sample
 * exhibit excluded; graded on the server, mode
 * "class-c1-pretest") · Step 3's vocabulary (G-C1-2, the
 * PLI-sustained gather, in lib/class-c1-flow.ts) · Step 5's
 * formative open-book quiz (G-C1-4, the PLI-sustained 16) ·
 * Step 6's four game hooks BUILT (G-C1-5 — Match the
 * Mechanism · Find the Indicator · the Indicator Set ·
 * Starving or Dying, designs from the lessons' own words).
 * Each step carries its purchase door in the §6 form (item
 * named, priced by link to /pricing only; no figure prints
 * here). Steps 4 and 7 and Addition A seat as placeholders
 * of record (G-C1-3 · G-C1-6 · G-C1-7); Addition B's three
 * audio walks seat named (G-C1-8). Step 1's overview sheet
 * (G-C1-1, authored + PLI-sustained) does NOT seat in this
 * act: Step 1 stands as the frame built Nov 7, 2026, and the
 * sheet's seating is a separate act on its own record.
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
 * siblings (ess-table-training · nims-training · studio)
 * stand admitted by the same fall-through — so no
 * validity-manifest entry is owed, and none is added; the
 * build record carries the guard probe.
 */

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Class C-1 — Fire Behavior and Dynamics Foundations · The Prevention Desk",
  description:
    "The Desk's first authored class: eight lessons on what fire does and why — products of combustion, heat transfer, the neutral plane, the stages, flashover, backdraft, the ventilation-limited fire, and modern fuels — with the class deck riding on the face, four cards to a lesson.",
};

async function ClassC1Face() {
  await connection();
  const access = await getServerAccess();
  const user = access.user;

  if (!user) {
    return (
      <section className="card">
        <p className="pill-note" style={{ marginTop: 0 }}>
          {C1_CLASS.band}
        </p>
        <h1>Class C-1 — {C1_CLASS.title}</h1>
        <p>
          The Desk&apos;s first authored class: eight lessons on what a compartment
          fire produces, how its heat moves, how it grows, and why the modern fuel
          load runs on a shorter clock — the WHY layer under the Firefighter I
          bank&apos;s fire-behavior topics. On the face, each lesson carries its
          deck section: four cards, Recall · Recognition · Comparison ·
          Application, every back carrying its citation.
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
        <p className="pill-note">{C1_CLASS.band}</p>
        <h1>Class C-1 — {C1_CLASS.title}</h1>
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

  const pretestQuestions = toPublicSet(c1PretestDraw());
  const pretestPopulation = c1PretestPopulation().length;

  return (
    <div>
      <p className="pill-note">{C1_CLASS.band}</p>
      <h1>Class C-1 — {C1_CLASS.title}</h1>

      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>Step 1 — The overview</h2>
        <p>
          <strong>What it serves.</strong> {C1_CLASS.serves}
        </p>
        <p>
          <strong>Its basis.</strong> {C1_CLASS.basis}
        </p>
        <p>
          <strong>Its length.</strong> {C1_CLASS.length}
        </p>
        <p>
          <strong>Its fences, printed where they govern.</strong> {C1_CLASS.fences}
        </p>
        <p style={{ marginBottom: 0 }}>
          This class rides the{" "}
          <Link href="/pricing">Training Division membership</Link> — the
          membership is the door; its price stands on Pricing.
        </p>
      </section>

      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        The lessons stand in order. Each lesson&apos;s runner on this face is its
        deck section — flip a card for the answer in the Desk&apos;s words and its
        citation, then sort it. The flow below runs the class whole: the pre-test,
        the vocabulary, the open-book quiz, and the four games are built and seat
        at their steps. The class&apos;s other hooked forms — the layer explorer,
        the audio roll-call — stand named in the lesson set and build under their
        own charges; Reading Smoke, this set&apos;s native simulation tenant,
        likewise stands under its own.
      </p>

      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>The flow of this class</h2>
        <p>
          Every Desk class runs the same flow. Here is C-1&apos;s, step by
          step — what stands on this face today, and what seats as its
          charges land.
        </p>
        <ol className="i1-list">
          <li>
            <strong>Step 1 — Overview.</strong> The frame above: what the
            class serves, its basis, its length, its fences.
          </li>
          <li>
            <strong>Step 2 — Pre-test.</strong> Fifteen questions drawn from
            the bank&apos;s fire-behavior shelves (Areas 2 and 13), the Free
            Sample Pack&apos;s printed exhibit excluded from the draw. Its
            runner seats below, at its step.
          </li>
          <li>
            <strong>Step 3 — Vocabulary.</strong> The class&apos;s terms,
            gathered as one set — seated below, at its step.
          </li>
          <li>
            <strong>Step 4 — Watch and read.</strong> The lessons&apos; media
            form — video or slides — seats here (charge G-C1-3).
          </li>
          <li>
            <strong>Step 5 — Open-book quiz.</strong> The formative check,
            book open, seats below, at its step. The checks inside the
            lessons are the lessons&apos; own — they are not this quiz.
          </li>
          <li>
            <strong>Step 6 — Interactive games.</strong> The four hooks are
            built and seat below, at their step: Match the Mechanism · Find
            the Indicator · the Indicator Set · Starving or Dying.
          </li>
          <li>
            <strong>Step 7 — Deep-dive media.</strong> The enrichment layer
            seats here (charge G-C1-6).
          </li>
          <li>
            <strong>Step 8 — Flashcards.</strong> The class deck —{" "}
            <a href="#deck">on this face, below</a>: 32 cards, four to a
            lesson.
          </li>
          <li>
            <strong>Step 9 — Timed exam.</strong> Firefighter I is a
            closed-book recall exam; its timed form is the track&apos;s{" "}
            <Link href="/practice/ff1/system">Exam System</Link> — four
            sets, on the desk&apos;s engine.
          </li>
        </ol>
        <p>
          <strong>The additions.</strong> A worked scenario seats after the
          timed step as a placeholder of record (charge G-C1-7) · the
          class&apos;s three named audio walks seat beside it as
          placeholders of record (charge G-C1-8) · the teach-back and the
          lessons&apos; own checks stand in the deck below, today.
        </p>
        <p style={{ marginBottom: 0 }}>
          <strong>Reading Smoke seats inside this flow:</strong> its
          doorway set after Lesson 3, its closed-house set after Lesson 6,
          its sign trainer after Lesson 7, and the whole simulation after
          Lesson 8 — named here, building under its own charge.
        </p>
      </section>

      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>Step 2 — Pre-test</h2>
        <p>
          A baseline, taken cold: fifteen questions from this class&apos;s
          shelves, before the teaching, so the teaching lands against known
          gaps. Formative and unscored for standing — a mirror, not a gate.
        </p>
        <ClassC1Pretest questions={pretestQuestions} population={pretestPopulation} />
        <p style={{ marginBottom: 0 }}>
          The full bank this draw samples is the Firefighter I{" "}
          <Link href="/pricing">Exam System</Link> — named here, priced on
          Pricing.
        </p>
      </section>

      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>Step 3 — Vocabulary study</h2>
        <C1Vocabulary />
        <p style={{ marginBottom: 0 }}>
          The study stock for this step is the class&apos;s{" "}
          <Link href="/pricing">Guide</Link> and its deck below — named here,
          priced on Pricing.
        </p>
      </section>

      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>Step 4 — Watch and read</h2>
        <p style={{ marginBottom: 0 }}>
          The lessons in presentation form — the class&apos;s media stock —
          seat at this step when their production charge lands (charge
          G-C1-3). Any photography the presentation needs is Eric&apos;s to
          make under the standing arrangement; nothing is generated around
          the gap. Until then, the lessons&apos; teaching stands in the deck
          below and the steps around this one.
        </p>
      </section>

      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>Step 5 — Open-book quiz</h2>
        <C1FormativeQuiz />
        <p style={{ marginBottom: 0 }}>
          The formative stock&apos;s full form is the Firefighter I{" "}
          <Link href="/pricing">Exam System</Link> — named here, priced on
          Pricing.
        </p>
      </section>

      <section style={{ marginBottom: 16 }}>
        <h2>Step 6 — Interactive games</h2>
        <p style={{ maxWidth: 680 }}>
          The topic rehearsed as play — four games, each built from its
          lesson&apos;s own words: Match the Mechanism (Lesson 2) · Find the
          Indicator (Lesson 5) · the Indicator Set (Lesson 6) · Starving or
          Dying (Lesson 7).
        </p>
        <C1Games />
        <p>
          The full game stock rides the{" "}
          <Link href="/pricing">Training Division membership</Link> — named
          here, priced on Pricing.
        </p>
      </section>

      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>Step 7 — Deep-dive</h2>
        <p style={{ marginBottom: 0 }}>
          The depth layer&apos;s substance stands in Lessons 7 and 8 — the
          ventilation-limited fire, and modern fuels on the shorter clock,
          the Kerber research at its pins, Lesson 8&apos;s figure labeled as
          it stands. Those lessons&apos; deep-dive media form seats at this
          step when its production charge lands (charge G-C1-6, on the same
          photography discipline as Step 4).
        </p>
      </section>

      <h2 id="deck" tabIndex={-1}>Step 8 — Flashcards</h2>
      <ClassDeck classId={C1_CLASS.id} lessons={C1_LESSONS} cards={C1_DECK} />

      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>Step 9 — Timed exam</h2>
        <p>
          The proof, under the clock. Firefighter I is a closed-book recall
          track: its timed form is the track&apos;s{" "}
          <Link href="/practice/ff1/system">Exam System</Link> — four sets,
          on the desk&apos;s engine, drawing on this class&apos;s shelves
          (Areas 2 and 13) inside the track&apos;s forms of record.
        </p>
        <p style={{ marginBottom: 0 }}>
          The full exam stock is the <Link href="/pricing">Exam System</Link>{" "}
          and the <Link href="/pricing">Systems Bundle</Link> — named here,
          priced on Pricing.
        </p>
      </section>

      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>The additions</h2>
        <p>
          <strong>Addition A — the worked scenario.</strong> C-1&apos;s
          Tranche 6 scenario set (doorway and interior decisions on Lessons
          3–5&apos;s reads) seats here as a placeholder of record: it stands
          charged under the Tranche 6 instrument as Band 1&apos;s first act
          (charge G-C1-7) and authors there, in that instrument&apos;s
          order. Reading Smoke&apos;s inserts named above are this
          class&apos;s rehearsal in the meantime; they do not discharge the
          set.
        </p>
        <p>
          <strong>Addition B — the audio walks.</strong> Three named walks
          seat here as placeholders of record until their production act
          runs (charge G-C1-8): the products roll-call, ninety seconds
          (Lesson 1) · the five-stage walk, three minutes (Lesson 4) · the
          evidence and its limits, two minutes (Lesson 8).
        </p>
        <p style={{ marginBottom: 0 }}>
          <strong>Addition C — the teach-back.</strong> Every lesson&apos;s
          Teach-Back stands in its deck section above: saying the concept in
          your own words is the deepest retention act the set authors, and
          it seats at each lesson&apos;s close, today.
        </p>
      </section>

      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>What&apos;s next?</h2>
        <p>
          The next class on the Firefighter I pathway is{" "}
          <Link href="/bureau/training-officer/class-c-2">
            Class C-2 — Understanding Flow Paths: Air, Heat, and Control
          </Link>
          — its first step is Lesson 1 of that class, on its own face.
          Reading Smoke&apos;s sets seat into this class&apos;s flow as they
          land — any insert not yet run is the second showing here. And to
          stay and deepen on this class: the deck above, and the four games
          at Step 6, are the standing work. To go deeper on the bank itself,
          the <Link href="/cert/ff1">Firefighter I desk</Link> carries the
          full shelf.
        </p>
      </section>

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

export default function ClassC1Page() {
  return (
    <Suspense
      fallback={
        <section className="card">
          <p className="labnote">Opening the class…</p>
        </section>
      }
    >
      <ClassC1Face />
    </Suspense>
  );
}
