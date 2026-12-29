import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { hasTrainingDivisionMembership } from "@/lib/entitlements";
import { EntitlementsDegradedNotice } from "@/components/EntitlementsDegradedNotice";
import {
  C10_CLASS,
  C10_LESSONS,
  C10_TRACK_NAMES,
  c10KeyRest,
  c10KeysForLesson,
} from "@/lib/class-c10";

/**
 * /bureau/training-officer/class-c-10 — CLASS C-10,
 * ESS and Lithium-Ion Response: the inspector-ladder
 * class face, built on the C-1 pattern (the Decks
 * Layer's form of record — Eric's ruling, Nov 6, 2026).
 *
 * WHAT THIS FACE IS: the class's catalogue face. It
 * presents the class frame, its seven lessons in order,
 * and — the build's charge — each lesson's CATALOGUE
 * KEYS onto the three inspector tracks (Fire Inspector
 * I · Fire Inspector II · Certified Fire Inspector),
 * seated on Division's catalogue keying (Nov 12, 2026,
 * §5 seating block) as PLI sustained it whole. The keys
 * are catalogue metadata: they state where this class's
 * competence lands on each ladder — DIRECT 3 ·
 * SUPPORTING 18 · NONE 3 over the 21 lesson-track
 * cells — and nothing more. The class's lesson set
 * (Division, Nov 5, 2026) does not move for this
 * seating; Eric's delta-only SME pass on the set stands
 * as the set's own gate, independent of the face,
 * exactly as the keying filing carries it. The class's
 * deck and flow steps seat on this face under their
 * own charges (the G-C10 line), in their siblings'
 * form, as they land — they are not this build.
 *
 * PRINT DISCIPLINE (the filing's §2 — PLI's condition,
 * verbatim law for this face): a SUPPORTING key is not
 * a coverage claim and never prints as one. The legend
 * below states the three grades in the filing's own
 * terms; each key row prints only what the block
 * carries (grade · domain · subsection · JPR family ·
 * item); the three NONE cells print as honest absences
 * with the filing's reasons — never as gaps, never as
 * coming-soon states; and no bank item's content ever
 * prints — the one item-exact key (Lesson 6) prints as
 * a catalogue entry, its subsection and item id, never
 * its stem, options, or key.
 *
 * PLACEMENT: a sibling route under the Training
 * Division face — classes door from the Training
 * Division tab's Officer Development section and
 * cross-door from their certification desks (the class
 * form of record, Expansion Program — Line 1 Classes
 * §2). C-10 is the first class keyed onto the inspector
 * ladder, so its cross-doors stand on all three
 * inspector desks (FI-I · FI-II · CFI), in each desk's
 * pathway in pathway order — the keying's own terms:
 * the face seats inside the inspector-ladder pathways.
 *
 * ENTITLEMENT-HARD GATING (the C-1 pattern, so every
 * class face stands the same): the Training Division
 * membership carries the classes
 * (hasTrainingDivisionMembership, lib/entitlements.ts;
 * the membership contains PLUS). Three renders, the
 * ladder keys crossing in none but the entitled one:
 * signed out, the sign-in card; signed in without the
 * class, the membership locknote; signed in and
 * entitled, the face whole. A degraded entitlement read
 * answers with the estate's degraded notice. No price
 * prints here (pricing is Eric's gate).
 *
 * ROUTE VALIDITY: a static three-segment /bureau
 * route. The estate's route guard judges bureau paths
 * only at /bureau/training-officer/field-mode/<state> —
 * its static siblings (ess-table-training ·
 * nims-training · the class faces) stand admitted by
 * the same fall-through — so no validity-manifest
 * entry is owed, and none is added; the build record
 * carries the guard probe over the whole prefix census.
 */

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Class C-10 — ESS and Lithium-Ion Response · The Prevention Desk",
  description:
    "The Desk's ESS and lithium-ion response class: seven lessons on the passed ESS packet's ground — thermal runaway, the gas problem, the planning architecture, testing as evidence, response operations, the damaged/defective/recalled chain, and the plan's living cycle — each lesson carrying its catalogue keys onto the Fire Inspector I, Fire Inspector II, and Certified Fire Inspector ladders.",
};

async function ClassC10Face() {
  await connection();
  const access = await getServerAccess();
  const user = access.user;

  if (!user) {
    return (
      <section className="card">
        <p className="pill-note" style={{ marginTop: 0 }}>
          {C10_CLASS.band}
        </p>
        <h1>Class C-10 — {C10_CLASS.title}</h1>
        <p>
          The Desk&apos;s ESS and lithium-ion response class: seven lessons built
          on the passed ESS Batteries packet — thermal runaway, the gas problem,
          NFPA 855&apos;s planning architecture, testing as the standard&apos;s
          evidence, response operations, the damaged/defective/recalled chain,
          and the cycle that keeps the plan alive between incidents. It is the
          first class keyed onto the inspector ladder: on the face, each lesson
          carries its catalogue keys onto the Fire Inspector I, Fire Inspector
          II, and Certified Fire Inspector tracks, graded as the keying grades
          them — direct where the lesson teaches a ladder area&apos;s own
          subject, supporting where it builds competence the area draws on, and
          none, with its reason, where it honestly does not land.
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
        <p className="pill-note">{C10_CLASS.band}</p>
        <h1>Class C-10 — {C10_CLASS.title}</h1>
        <div className="locknote">
          🔒 This class is Training Division content, checked on the server. The
          Training Division membership carries the classes — this one included —
          and contains PLUS. Members with the membership open the class whole:
          the frame, the seven lessons, and their catalogue keys onto the three
          inspector ladders.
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
      <p className="pill-note">{C10_CLASS.band}</p>
      <h1>Class C-10 — {C10_CLASS.title}</h1>

      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>Step 1 — The overview</h2>
        <p>
          <strong>What it serves.</strong> {C10_CLASS.serves}
        </p>
        <p>
          <strong>Its basis.</strong> {C10_CLASS.basis}
        </p>
        <p>
          <strong>Its length.</strong> {C10_CLASS.length}
        </p>
        <p>
          <strong>Its fences, printed where they govern.</strong> {C10_CLASS.fences}
        </p>
        <p style={{ marginBottom: 0 }}>
          This class rides the{" "}
          <Link href="/pricing">Training Division membership</Link> — the
          membership is the door; its price stands on Pricing.
        </p>
      </section>

      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>The ladder keys — how to read them</h2>
        <p>
          Every lesson below carries its catalogue keys onto the three inspector
          tracks. The grades are the keying&apos;s own, and they print exactly as
          graded:
        </p>
        <ul className="i1-list">
          <li>
            <strong>Direct</strong> — the lesson teaches the keyed area&apos;s own
            subject matter.
          </li>
          <li>
            <strong>Supporting</strong> — the lesson builds competence the keyed
            area draws on, without teaching its code content. A supporting key is
            a relation, never a coverage claim.
          </li>
          <li>
            <strong>No key</strong> — the lesson honestly does not land on that
            track. The reason prints with it; nothing is padded to fill the cell.
          </li>
        </ul>
        <p style={{ marginBottom: 0 }}>
          One key in this class is item-exact: Lesson 6 meets a question standing
          in the CFI bank itself. Every other key lands on a domain, a
          subsection, or a JPR family — the grain the banks actually carry. A
          census of the three banks finds exactly one ESS item among them, and
          this face claims no item coverage that does not exist.
        </p>
      </section>

      <h2>The seven lessons, and where each lands</h2>
      {C10_LESSONS.map((lesson) => (
        <section key={lesson.n} className="card" style={{ marginBottom: 16 }}>
          <h3 style={{ marginTop: 0 }}>
            Lesson {lesson.n} — {lesson.title}
          </h3>
          <p>{lesson.point}</p>
          <p style={{ marginBottom: 6 }}>
            <strong>On the ladder:</strong>
          </p>
          <ul className="i1-list" style={{ marginBottom: 0 }}>
            {c10KeysForLesson(lesson.n).map((k, i) => (
              <li key={`${k.track}-${i}`}>
                <strong>{C10_TRACK_NAMES[k.track]}</strong> · {c10KeyRest(k)}
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>What stands around this face</h2>
        <p style={{ marginBottom: 0 }}>
          The lessons&apos; full teaching stands in the class&apos;s lesson set;
          this face is the class&apos;s catalogue face — its frame, its seven
          lessons, and their ladder keys. The class&apos;s own deck and flow
          steps seat on this face under their own charges (the G-C10 line), in
          the same form as its sibling classes, as they land. The class&apos;s
          rehearsal ground stands passed already: the ESS Batteries packet&apos;s
          scenarios and decision keys, which Lesson 5 teaches around and never
          re-keys.
        </p>
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>Where this class doors from</h2>
        <p style={{ marginBottom: 0 }}>
          One class, one face, four doors: the Training Division board&apos;s
          Officer Development section, and the three inspector desks whose
          ladders its keys land on.{" "}
          <Link href="/bureau/training-officer#officer-development">
            Back to Officer Development →
          </Link>{" "}
          · <Link href="/cert/fi1">Open the Fire Inspector I desk →</Link> ·{" "}
          <Link href="/cert/fi2">Open the Fire Inspector II desk →</Link> ·{" "}
          <Link href="/cert/cfi">
            Open the Certified Fire Inspector desk →
          </Link>
        </p>
      </section>
    </div>
  );
}

export default function ClassC10Page() {
  return (
    <Suspense
      fallback={
        <section className="card">
          <p className="labnote">Opening the class…</p>
        </section>
      }
    >
      <ClassC10Face />
    </Suspense>
  );
}
