import type { Metadata } from "next";
import Link from "next/link";
import {
  CANONICAL_LESSON_COUNT,
  SME_COUNT_LABEL,
  SME_VERIFIED_COUNT,
  CANONICAL_REGISTRY_VERSION,
  CURRICULUM_REGISTRY_VERSION,
  allSlots,
  slotsByTrack,
  stateLabel,
  wiredOutsideIndex,
} from "@/lib/canonical";
import ResumeTraining, { type ResumeSlot } from "@/components/ResumeTraining";

/* Website Construction increments 01 + 03 (Dec 19, 2026): the
 * canonical academy structure, data-driven from the canonical
 * navigation registry (candidate v4) joined with the integration
 * registry v2026-12-19.4 and the website lane's supplemental
 * bindings. Every one of the 152 canonical slots is listed with
 * its real state — a bound body, a ruled fail-closed, or not yet
 * integrated. Nothing here upgrades a status: all entries are
 * DEV_ONLY_UNVERIFIED and SME review is pending throughout. */
export const metadata: Metadata = {
  title: "Academies — Canonical Curriculum Index",
  alternates: { canonical: "/academies" },
  description:
    `The canonical ${CANONICAL_LESSON_COUNT}-lesson curriculum index across the Desk's academies, with each lesson's binding state shown honestly. Development build — development only, unverified, SME review pending (not reviewed).`,
};

export default function AcademiesPage() {
  const slots = allSlots();
  const bound = slots.filter((s) => s.state === "BODY_BOUND").length;
  const fenced = slots.filter((s) => s.state === "FAIL_CLOSED_MISSING_BODY").length;
  const open = slots.length - bound - fenced;
  const groups = slotsByTrack();
  const outside = wiredOutsideIndex();

  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/">The Prevention Desk</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Academies</span></li>
        </ol>
      </nav>
      <section>
        <p className="eyebrow">Canonical curriculum index</p>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>The Academies</h1>
        <p className="lede">
          All {slots.length} canonical lessons, bound to the Session 27 index and
          shown in their real state. This is a development build: a bound body
          opens here for development inspection only. SME-verified lessons
          of record: {SME_COUNT_LABEL} — body binding, SME verification, and
          approval/release are separate states, and a bound body is not
          SME approval. A lesson whose body is not in custody says so, in
          so many words — it never opens onto a blank page or a substitute.
        </p>
        <p>
          <span className="chip">
            {bound} of {slots.length} bodies bound — development build,
            SME-verified {SME_COUNT_LABEL}
          </span>{" "}
          {fenced > 0 ? (
            <>
              <span className="chip">{fenced} fail closed — body not in custody</span>{" "}
            </>
          ) : null}
          {open > 0 ? <span className="chip">{open} not integrated yet</span> : null}
        </p>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          Development build — all entries development only, unverified;
          SME-verified {SME_VERIFIED_COUNT} of {slots.length} lessons of
          record, approval/release not granted. Sources: canonical navigation registry{" "}
          {CANONICAL_REGISTRY_VERSION} · integration registry{" "}
          {CURRICULUM_REGISTRY_VERSION}.
        </p>
      </section>

      <section>
        <h2>Start or resume training</h2>
        <p style={{ color: "var(--slate)", fontSize: ".95rem" }}>
          The academies are one ordered curriculum: eleven tracks, the
          ruled launch sequence first, every lesson in canonical order
          with its predecessor and successor named on its own page.
          Resume reads this device&apos;s practice store only — the
          record below is exactly what this device holds, nothing more.
        </p>
        <ResumeTraining
          slots={slots.map((s): ResumeSlot => ({
            lessonId: s.lesson.lessonId,
            title: s.lesson.title,
            trackId: s.lesson.trackId,
            moduleId: s.lesson.moduleId,
            state: s.state,
          }))}
        />
      </section>

      <section>
        <h2>Guided practice</h2>
        <div className="cards">
          <article className="card">
            <span className="status">Concept study — candidate</span>
            <h3>
              <Link href="/academies/guided-practice/cedar-hall">Cedar Hall</Link>
            </h3>
            <p>
              Assembly-occupancy guided practice (Frame 08 concept study).
              Integrated with its deltas against the canonical frame
              recorded on its face — not a Frame 08 replacement.
            </p>
          </article>
          <article className="card">
            <span className="status">Frame 10 asset — guided, unscored</span>
            <h3>
              <Link href="/academies/guided-practice/panel-evidence-lab">
                Panel Evidence Lab
              </Link>
            </h3>
            <p>
              Reading what a panel frame does — and does not — establish
              (Batch 13 Frame 10 asset, byte-exact from custody). Candidate
              destination FI1-M3-L04; the binding is not made and the media
              collision stands unresolved, both recorded on its face.
            </p>
          </article>
          <article className="card">
            <span className="status">Batch 10 rubric — guided, unscored</span>
            <h3>
              <Link href="/academies/guided-practice/assembly-observation">
                Assembly Observation Checkpoints
              </Link>
            </h3>
            <p>
              The Batch 10 cue/caption/evidence rubric as guided practice:
              three observation checkpoints with their amber overlays and
              on-site follow-ups. No player and no media — the media
              reference is an unresolved placeholder, stated on its face.
            </p>
          </article>
          <article className="card">
            <span className="status">Integration Support Pack — website-lane runtime added</span>
            <h3>
              <Link href="/academies/guided-practice/fi1-journey">
                FI-I Integrated Journey
              </Link>
            </h3>
            <p>
              The FI-I capstone bundle&apos;s 16 canonical lessons as one
              ordered journey, now with a website-lane runtime: traversal
              against this device&apos;s practice state and the
              walkthrough&apos;s five observation checkpoints. The bundle
              itself remains NOT RUNTIME INTEGRATED in the joined-build
              sense and its serial acceptance test is still owed — both
              stated on its face.
            </p>
          </article>
          <article className="card">
            <span className="status">Flow package — playable media, SME pending</span>
            <h3>
              <Link href="/academies/guided-practice/flow-media">
                Flow Scene Media
              </Link>
            </h3>
            <p>
              Four custodied Flow scene clips playing in this build with
              the package&apos;s own observation findings, descriptive
              captions, playback-rate control and resume. Six further
              scene records have no media in the package and none stands
              in for them.
            </p>
          </article>
          <article className="card">
            <span className="status">Session 20 package — practice only</span>
            <h3>
              <Link href="/academies/engines">Session 20 Engines</Link>
            </h3>
            <p>
              The shared interactive engine runtime and its three
              fire-prevention academy pages, served byte-exact from
              custody. Keys pending SME approval; per-engine verification
              does not exist and browser behavior is not tested here.
            </p>
          </article>
        </div>
      </section>

      <section>
        <h2>Your record</h2>
        <div className="cards">
          <article className="card">
            <span className="status">Search &amp; discovery — seated material only</span>
            <h3>
              <Link href="/academies/search">Search the Academies</Link>
            </h3>
            <p>
              One search across all {groups.length} academies: lesson titles, stated
              learning objectives, and the stems of seated practice questions,
              checks, flashcards, scenarios, and exercises. Quarantined and
              unseated material is not indexed; no answer is searchable.
            </p>
          </article>
          <article className="card">
            <span className="status">Objectives coverage — SME-pass worklist</span>
            <h3>
              <Link href="/academies/objectives">Objectives Coverage</Link>
            </h3>
            <p>
              Which lessons state learning objectives in their bound source
              and which state none, academy by academy. Stated objectives
              surface verbatim on each lesson face; absent ones are named,
              never invented.
            </p>
          </article>
          <article className="card">
            <span className="status">Lesson ledger — local practice state</span>
            <h3>
              <Link href="/academies/passport">Career Passport</Link>
            </h3>
            <p>
              All {slots.length} lessons keyed by lessonId with the register&apos;s own
              fields, plus this device&apos;s practice record. Not
              server-verified; no credential is awarded.
            </p>
          </article>
          <article className="card">
            <span className="status">Remediation — recorded misses only</span>
            <h3>
              <Link href="/academies/remediation">Review &amp; Remediation</Link>
            </h3>
            <p>
              Missed bound practice items from this device&apos;s recorded
              attempts, each with its own keyed answer, rationale and
              citation, and a route back to the lesson. No invented
              tutoring and no unrecorded misses.
            </p>
          </article>
          <article className="card">
            <span className="status">Student dashboard — My Career</span>
            <h3>
              <Link href="/profile">My Career</Link>
            </h3>
            <p>
              The student dashboard: your record, library, resume, and Get
              Hired runs. In this development build it runs on the
              codebase&apos;s local dev-mode store (no Supabase keys are
              configured here); real account auth is not tested.
            </p>
          </article>
        </div>
      </section>

      {groups.map((g) => (
        <section key={g.trackId}>
          <h2>
            {g.label}{" "}
            <span style={{ color: "var(--slate)", fontSize: "1rem" }}>
              · {g.slots.length} lessons
              {g.inRuledSequence ? "" : " · outside the ruled launch sequence"}
            </span>
          </h2>
          <div className="cards">
            {g.slots.map((s) => (
              <article className="card" key={s.lesson.lessonId}>
                <span className="status">{stateLabel(s.state)}</span>
                <h3>
                  <Link
                    href={`/academies/${s.lesson.lessonId}`}
                    aria-label={`${s.lesson.title} (${s.lesson.lessonId})`}
                  >
                    {s.lesson.title}
                  </Link>
                </h3>
                <p>
                  {s.lesson.lessonId} · {s.lesson.moduleId}
                  {s.wired ? " · wired in the integration tree" : ""}
                </p>
              </article>
            ))}
          </div>
        </section>
      ))}

      {outside.length > 0 && (
        <section aria-label="Wired engine lessons outside the canonical index">
          <h2>
            Wired in the integration tree — outside the {slots.length} index{" "}
            <span style={{ color: "var(--slate)", fontSize: "1rem" }}>
              · {outside.length} engine lessons
            </span>
          </h2>
          <p>
            These lessons are wired in the isolated integration tree (registry{" "}
            {CURRICULUM_REGISTRY_VERSION}) but carry no canonical slot in the
            {slots.length}-lesson index — the Means of Egress pilot set is held separate
            as a legacy pilot. They are listed here so the wiring is visible;
            they do not launch from this build yet.
          </p>
          <div className="cards">
            {outside.map((l) => (
              <article className="card" key={l.lessonId}>
                <span className="status">Wired — integration tree</span>
                <h3>{l.title ?? l.lessonId}</h3>
                <p>
                  {l.lessonId} · {l.trackId}
                  {l.engine ? ` · engine: ${l.engine}` : ""}
                  {l.engines ? ` · engines: ${l.engines.join(", ")}` : ""}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
