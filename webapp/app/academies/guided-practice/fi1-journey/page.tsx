import type { Metadata } from "next";
import Link from "next/link";
import journeyJson from "@/data/fi1-journey/TPD_FI1_Integrated_Journey_Bundle.json";
import Fi1JourneyRuntime from "@/components/Fi1JourneyRuntime";
import { slotById, stateLabel } from "@/lib/canonical";

/* Website Construction Increment 09 (Dec 20, 2026): the FI-I
 * capstone linkage surface.
 *
 * What this is: the Integration Support Pack's FI-I Integrated
 * Journey Bundle (custody: ~/workspace/gemini-session11-custody/
 * TPD_Integration_Support_Pack_20261219.zip, manifest-verified; the
 * bundle JSON + companion MD are preserved byte-exact at
 * data/fi1-journey/, sha256-pinned and asserted by the canonical
 * route check). The bundle is a LINKAGE document: it names the 16
 * canonical Fire Inspector I lessons as one ordered journey. This
 * page wires that journey to the 16 lessons' existing bound routes
 * in this build — navigation and linkage only.
 *
 * Increment 10 adds a website-lane runtime around the bundle's
 * byte-exact data (ordered lesson traversal against the practice
 * store, plus the companion record's AdvExp19 walkthrough as five
 * device-local observation checkpoints). The runtime is an addition
 * around the bundle, not an edit to it and not an upgrade of its
 * own recorded status.
 *
 * What this is NOT:
 *  - The bundle's own status is EDUCATIONAL_INPUTS_READY_NOT_RUNTIME_INTEGRATED
 *    and that status is NOT upgraded here: the website-lane runtime
 *    does not make the bundle itself runtime-integrated in the
 *    joined Expo sense its acceptance script contemplates.
 *  - The bundle's supporting assets are Drive references; their
 *    bytes are not in this tree's custody and nothing here stands
 *    in for them.
 *  - The bundle's required serial acceptance test (offline attempt
 *    -> force-terminate -> duplicated sync -> instructor
 *    observation against the AdvExp08 LAB-FI1-01 rubric -> exactly
 *    4 Career Passport record types -> exactly 1 Miss Journal
 *    follow-up) runs against the joined Increment 04 / Expo build,
 *    which is not this tree. It is recorded below as OWED and
 *    NOT RUN here — it was not simulated, approximated, or
 *    partially executed in this lane.
 *  - scoredSimulationEligible: false. SME: PENDING — NOT GRANTED.
 *    CLOSURE_ACTIVE / RC1 HOLD stand. */
export const metadata: Metadata = {
  title: "Fire Inspector I — Integrated Journey (capstone linkage)",
  alternates: { canonical: "/academies/guided-practice/fi1-journey" },
  description:
    "The FI-I Integrated Journey Bundle's 16 canonical lessons as one ordered journey, linked to their bound lesson routes in this build. The bundle itself is NOT RUNTIME INTEGRATED; its serial acceptance test is owed against the joined build.",
};

interface JourneyLesson {
  id: string;
  status: string;
}
interface JourneyBundle {
  document_id: string;
  academy_track: string;
  certification_lane: string;
  status: string;
  scoredSimulationEligible: boolean;
  standing_holds: string[];
  canonical_lessons_16: JourneyLesson[];
  required_serial_acceptance_test_script: string[];
}
const bundle = journeyJson as unknown as JourneyBundle;

/* Increment 41: bundle status tokens render in plain words
 * (mechanical de-underscore; unknown values verbatim, data unchanged). */
const PLAIN_STATUS: Record<string, string> = {
  EDUCATIONAL_INPUTS_READY_NOT_RUNTIME_INTEGRATED:
    "educational inputs ready — not runtime integrated",
  COMPLETE_DRAFT: "complete draft",
};
/* Inc375 (Inc41 QA01): own-property guard — inherited keys
 * (constructor/toString/__proto__) fall back verbatim, never to
 * Object.prototype members. */
const plainStatus = (v: string) =>
  Object.prototype.hasOwnProperty.call(PLAIN_STATUS, v) ? PLAIN_STATUS[v] : v;
const plainHold = (v: string) =>
  v.replaceAll("CLOSURE_ACTIVE", "public closure active");

export default function Fi1JourneyPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/">The Prevention Desk</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/academies">Academies</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Fire Inspector I — Integrated Journey</span></li>
        </ol>
      </nav>
      <section>
        <p className="eyebrow">Fire Inspector I · capstone linkage</p>
        <h1 style={{ fontSize: "2.2rem", marginBottom: 10 }}>
          The FI-I Integrated Journey
        </h1>
        <p>
          <span className="chip">Bundle status: {plainStatus(bundle.status)}</span>{" "}
          <span className="chip">Not eligible for scored simulation</span>{" "}
          <span className="chip">SME: PENDING — NOT GRANTED</span>
        </p>
        <p style={{ color: "var(--slate)", fontSize: ".95rem" }}>
          Bundle {bundle.document_id} — {bundle.certification_lane}. Standing
          holds recorded by the bundle: {bundle.standing_holds.map(plainHold).join(" · ")}.
        </p>
        <p>
          This page wires the bundle&apos;s 16 canonical lessons, in the
          bundle&apos;s order, to the lessons&apos; bound routes in this
          build. Increment 10 adds a website-lane runtime around that
          byte-exact bundle data below: ordered traversal with this
          device&apos;s real practice state, and the companion
          record&apos;s AdvExp19 walkthrough as five savable
          observation checkpoints. That runtime does not upgrade the
          bundle&apos;s own status — the bundle itself remains{" "}
          <strong>NOT RUNTIME INTEGRATED</strong> in the joined-build
          sense its acceptance script contemplates; its supporting
          assets remain Drive references whose bytes are not in this
          tree; and no part of the journey is scored. The website-lane
          runtime also does <strong>not</strong> satisfy the bundle&apos;s
          required serial acceptance test, which remains owed against
          the joined Increment 04 / Expo build.
        </p>
      </section>
      <Fi1JourneyRuntime lessonIds={bundle.canonical_lessons_16.map((entry) => entry.id)} />
      <section aria-label="The 16 canonical FI-I lessons, in journey order">
        <h2>The journey, in order</h2>
        <ol>
          {bundle.canonical_lessons_16.map((entry) => {
            const slot = slotById(entry.id);
            return (
              <li key={entry.id} style={{ marginBottom: ".4rem" }}>
                <Link href={`/academies/${entry.id}`}>
                  {entry.id} — {slot ? slot.lesson.title : "slot not found"}
                </Link>{" "}
                <span style={{ color: "var(--slate)", fontSize: ".85rem" }}>
                  (bundle status: {plainStatus(entry.status)}; this build:{" "}
                  {slot ? stateLabel(slot.state) : "slot not found"})
                </span>
              </li>
            );
          })}
        </ol>
      </section>
      <section aria-label="Serial acceptance test — owed, not run here">
        <h2>Required serial acceptance test — owed, NOT RUN in this tree</h2>
        <p>
          The bundle requires a serial acceptance run against the joined
          Increment 04 / Expo build (offline attempt, force-terminate,
          duplicated sync, instructor observation, exactly 4 Career
          Passport record types, exactly 1 Miss Journal follow-up). That
          joined build is not this tree, so the run belongs to the
          construction lanes that hold it. It is recorded here as owed —
          not simulated, not approximated, not partially executed:
        </p>
        <ol>
          {bundle.required_serial_acceptance_test_script.map((step) => (
            <li key={step.slice(0, 24)} style={{ marginBottom: ".3rem" }}>
              {step}
            </li>
          ))}
        </ol>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          Related surfaces in this build: the{" "}
          <Link href="/academies/passport">Career Passport</Link>, the{" "}
          <Link href="/profile/miss-journal">Miss Journal</Link>, and the{" "}
          <Link href="/academies/guided-practice/panel-evidence-lab">
            Panel Evidence Lab
          </Link>{" "}
          guided practice.
        </p>
      </section>
    </>
  );
}
