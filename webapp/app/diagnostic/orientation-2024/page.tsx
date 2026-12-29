import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getServerAccess } from "@/lib/entitlements.server";
import { accessUnverified, EntitlementsDegradedNotice } from "@/components/EntitlementsDegradedNotice";
import GateResolutionAnnouncer, { GateResolution } from "@/components/GateResolutionAnnouncer";
import OrientationStamp from "@/components/OrientationStamp";
import IdentificationPractice2024 from "@/components/IdentificationPractice2024";
import EnrolledProgramRefusal from "@/components/EnrolledProgramRefusal";

/**
 * Early Training — 2024 ROUTE (Run #9, Oct 26, 2026). The conformed
 * Day 1 shape of record (Diagnostic Day 1 Conform, §6 re-key surface
 * list) inherited whole — (1) the class · (2) practice identifying
 * sections · (3) book layout · (4) test day · (5) only then the reps —
 * with its content re-keyed to the 2024 books ONLY where estate-held
 * material verifies the 2024 fact (sources named in the build
 * record's disposition table). Mechanics named edition-
 * independent by the conform record (two clocks, triage, Blank-Out,
 * stamp, advisory posture) carry unchanged. (Completion build,
 * Oct 26, 2026: every Day 1 anchor on this module is now verified
 * and served — the full 8-prompt / 6-row Blank-Out set; what stays
 * gated is the drill stack, not this module's content.)
 *
 * The 2024 route does not run its forms or reps until it clears the
 * same verification bar as the 2021 route; this module is its Day 1.
 */
export const metadata: Metadata = {
  title: "Early Training — 2024 Route — Know the Book Before You Race It — The Prevention Desk",
  robots: { index: false, follow: false },
};

export default function Orientation2024Page() {
  return (
    <section>
      <h1>Early Training — 2024 Route — Know the Book Before You Race It</h1>
      <p>
        This is Day 1 of the Fire Inspector I Readiness Check — 66 Sprint on the{" "}
        <strong>2024 route</strong>: the 2024 IFC and IBC, the books your exam entry
        tests on. The module runs in the sprint&apos;s fixed order — the class first, then
        practice naming where things live, then your book&apos;s layout, then the exam
        itself — and only then the reps.
      </p>
      <p>
        A note on this route&apos;s honesty: every 2024 statement in this module is one the
        Desk has verified against the 2024 books&apos; own record — the module&apos;s full Day 1
        set now serves on verified anchors, and where a 2024 fact could not be verified
        the module said less rather than guessing. The drill stack opens when the route
        clears the same verification bar as the 2021 route.
      </p>
      {/* CX3h H6: one check, inside the gate below — the separate
          degraded gate suspended behind fallback={null} and raced it. */}
      <GateResolutionAnnouncer gateId="orientation-2024" />
      <Suspense fallback={<p role="status">Checking your sign-in…</p>}>
        <Orientation2024Gate />
      </Suspense>
    </section>
  );
}

async function Orientation2024Gate() {
  await connection();
  const access = await getServerAccess();
  // CX3h H1: unverified renders the degraded face instead of the
  // sign-in card or the not-enrolled refusal — never stacked.
  if (accessUnverified(access)) {
    return (
      <>
        <GateResolution gateId="orientation-2024" message="Access check finished — we can't verify your account right now." />
        <EntitlementsDegradedNotice access={access} retryHref="/diagnostic/orientation-2024" />
      </>
    );
  }
  if (!access.user) {
    return (
      <>
        <GateResolution gateId="orientation-2024" message="Access check finished — sign-in is needed for Early Training." />
      <div className="card">
        <h2>Sign in for Early Training</h2>
        <p>
          The module is part of the sprint and lives under your account.{" "}
          <Link href="/login">Sign in</Link> · <Link href="/signup">Create an account</Link>
        </p>
      </div>
      </>
    );
  }
  // Enrolment gate (Diagnostic Code Enforcement, Oct 26, 2026): this
  // is the 2024 route's Early Training — it requires the 2024 route
  // grant specifically (the grant is route-level; a 2021-only
  // enrolment does not open the 2024 module, and vice versa).
  if (!access.canDiagnostic(2024)) {
    return (
      <>
        <GateResolution gateId="orientation-2024" message="Access check finished — this account is not enrolled on this route." />
      <EnrolledProgramRefusal>
        <p>
          Early Training is part of the Fire Inspector I Readiness Check — 66 Sprint,
          which enrols through the pilot path: department cohorts and individual seats
          are issued by the Desk, and each enrolment opens one route — this module is
          the 2024 route&rsquo;s. This account doesn&rsquo;t hold a 2024-route diagnostic
          enrolment.
        </p>
      </EnrolledProgramRefusal>
      </>
    );
  }
  return (
    <>
      <GateResolution gateId="orientation-2024" message="Access check finished — Early Training is open." />
      <div className="card">
        <h2>1 · How the book is set up</h2>
        <p>
          The IFC is not a pile of chapters; it is an argument in a fixed order. The front
          administers — scope, enforcement, permits, and the definitions everything else
          leans on. The middle protects — general precautions, fire service features, the
          systems chapters, and means of egress. The back regulates — materials and
          processes, chapter by chapter, each with its own requirements. Sections are
          numbered by their chapter, so a citation is an address: §907 lives in Chapter 9,
          and Chapter 9 is fire protection and life safety systems.
        </p>
        <p>
          The IBC is built in parallel for the design side of the same world — occupancy
          classification, construction types, height and area, and its own Chapter 10 on
          egress design. Inspector questions cross between them constantly; knowing which
          book a question lives in is the first lookup skill, and it is decided before any
          page turns.
        </p>
      </div>
      <div className="card">
        <h2>2 · Build your chapter skeleton</h2>
        <p>
          Open your book&apos;s table of contents and write — by hand, once — a one-page skeleton:
          each chapter&apos;s number and its subject, for both books. Anchor the ones verified
          on this route until they are reflexes: Chapter 1 administers, Chapter 2 defines,
          Chapter 9 protects (systems), IBC Chapter 10 designs the way out (egress). Then
          learn the neighbourhoods: which chapters cover the occupancies you inspect, which
          cover the materials you regulate.
        </p>
        <p>
          The skeleton is what turns a lookup from a search into a walk. Every rep you run
          in this sprint starts from it — chapter hypothesis first, index second.
        </p>
      </div>
      <div className="card">
        <h2>3 · Definitions live in Chapter 2</h2>
        <p>
          When a question turns on a term, the term is defined — in Chapter 2 of each book —
          and the definition governs, even when the trade uses the word more loosely. Build
          the habit early: a defined term in a stem sends you to Chapter 2 before it sends
          you anywhere else. The 2024 IFC keeps its definitions at §202 — and adds new ones
          the 2021 book never carried, the emergency responder communications enhancement
          system (ERCES) among them.
        </p>
      </div>
      <div className="card">
        <h2>4 · Read a table the way it was written</h2>
        <p>
          Tables are where the values live, and they punish casual reading. The order that
          works: the title first — what, exactly, does this table govern? Then the column
          logic — which column is your condition (sprinklered or not, which occupancy,
          which construction type)? Then the row. Then, before you use the number, every
          footnote attached to your cell — footnotes change values and add conditions.
          Title, columns, footnotes: in that order, every time. In the 2024 books the
          tables sit grouped immediately after the section they belong to — learn to use
          that: the table is never far from its rule.
        </p>
      </div>
      <div className="card">
        <h2>What is new in the 2024 books — the verified map</h2>
        <p>
          The 2024 editions are physically different instruments: single-column text, and
          QR codes in the margin where the old change bars stood — each code takes you to
          the section&apos;s text and its change history. Know the moves that matter to this
          exam before they cost you a lookup: occupancy classification text moved out of
          the Chapter 2 definitions into its own Section 203, to line up with the IBC.
          Battery storage (§320) and powered micromobility devices (§322) are new
          sections in Chapter 3 — and §320 in the 2021 book is a different subject
          entirely, so never carry a number across editions on memory. Section 510 is
          now the ERCES section, rewritten around the enhancement system and NFPA 1225.
          Carbon monoxide detection is restructured and expanded — §915 in both books,
          required across occupancies where a CO source is present. A whole new
          Chapter 41 carries temporary heating and cooking operations, with provisions
          relocated into it from elsewhere in the book. And the biggest carry on this
          route: IBC Chapter 10, means of egress, is the chapter the 2024
          significant-changes record calls unchanged.
        </p>
      </div>
      <div className="card">
        <h2>Practice · Name the book, name the chapter</h2>
        <IdentificationPractice2024 />
      </div>
      <div className="card">
        <h2>Book layout · Tab the skeleton — and audit the book</h2>
        <p>
          Tab chapters, the tables you actually open, and the appendices your exam pulls —
          roughly thirty to forty tabs a book, every one earnable: a tab exists because a
          rep sent you there. The room&apos;s rules are strict and they are part of the training:
          <strong> permanent tabs only</strong>, your own pre-existing ink and highlighting
          are fine, and nothing gets written in the book during the exam. Movable tabs and
          loose sheets can cost you the sitting. On the 2024 books, work with the margin
          QR codes rather than against them — they mark where the text changed, which is
          exactly where a route like this one earns its keep.
        </p>
        <p>
          Layout includes what you mark. Highlight like you&apos;ll search: numbers,
          thresholds, and conditions — the things your eye will hunt for mid-exam. A page
          that glows everywhere tells you nothing; every highlight should be paired with
          a rep that sent you to that page.
        </p>
        <p>
          The last drill of the sprint, the night before your exam, is the book audit:
          bound and intact, permanent tabs only, no loose sheets, nothing to write with
          that the room forbids. Run it on Day 13, not in the parking lot.
        </p>
      </div>
      <div className="card">
        <h2>Test day · The exam and what to expect</h2>
        <p>
          Exam 66 is sixty multiple-choice questions, two hours, open book, delivered on
          screen through PRONTO — the same shape at the 2024 code year: ICC&apos;s catalog
          rule is that selecting the code year changes the references, not the question
          count or the time. The books in the room are the ones you trained with — the
          2024 IFC and IBC, tabbed the way the layout lesson set them. Nothing about
          the sitting rewards a new trick; it pays the habits this sprint builds.
        </p>
        <p>
          <strong>Your two clocks.</strong> The exam runs at 2:00 a question. Work in
          checkpoints: question 15 by 30:00, question 30 by 60:00, question 45 by 90:00.
          If a checkpoint finds you behind, you learn it with three quarters of the exam
          left to fix — and the fix is a script, not a spiral: shrink the lookup budget,
          go recall-only for the next five, re-check at the next checkpoint.
        </p>
        <p>
          <strong>Working the sitting.</strong> At your per-question budget, pick the
          best answer you have, flag it, and move — no question may eat two questions&apos;
          time. The second pass then works the flags in triage order: knew-but-unverified
          first, then table lookups, then exception-chases, and true unknowns last —
          guessed, never blank.
        </p>
        <p>
          <strong>The screen.</strong> On-screen delivery is chapter-scoped: choose the
          chapter first, then find within it — the DC-for-Exams mode the drill stack
          practises. Exam day should hold no first touches, so the reps work the screen
          the same way the room will.
        </p>
        <p>
          <strong>The room and your book.</strong> Your book&apos;s room rules are the layout
          lesson&apos;s, above: permanent tabs only, nothing written in the book during the
          exam, no loose sheets — and the night before is the Day 13 book audit, run
          before you sleep, not in the parking lot.
        </p>
        <p>
          One piece of advice, offered as advice: read your scheduling confirmation the
          night before, alongside the book audit — it is the authority on when to arrive
          and what identification to bring — and arrive with time to spare. After that,
          the only job left is the one you trained: book first, chapter hypothesis, work
          the checkpoints.
        </p>
      </div>
      <div className="card">
        <h2>Then the reps</h2>
        <OrientationStamp edition={2024} />
        <p>
          With the map built, the drill stack opens — on this route, when the route
          clears: stacked reps against your diagnostic&apos;s weakest domain, drawn only from
          items verified against the 2024 books, pace layering on progressively.
        </p>
        <p>
          <Link href="/diagnostic/reps">Open the Rep Loop</Link> ·{" "}
          <Link href="/diagnostic">Back to the diagnostic</Link> ·{" "}
          <Link href="/diagnostic/orientation">The 2021 route&apos;s Early Training</Link>
        </p>
      </div>
    </>
  );
}
