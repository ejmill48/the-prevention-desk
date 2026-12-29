import type { Metadata } from "next";
import Link from "next/link";
import { CANONICAL_LESSON_COUNT } from "@/lib/canonical";
import {
  objectivesCoverage,
  type LessonObjectives,
} from "@/lib/objectives-coverage";

/* Website Construction Increment 21 (Dec 23, 2026): objectives-
 * coverage honesty surface. Per academy: how many bound bodies state
 * a Learning Objectives section, how many state none, and the full
 * lesson list behind those counts — the worklist for Eric's SME
 * pass. Nothing here authors objectives: stated lines surface
 * verbatim on each lesson face, labeled source-stated; absent ones
 * say so. A body's "Player Objective:" game line is not a learning
 * objective and is not counted as one. Posture unchanged:
 * DEV_ONLY_UNVERIFIED, SME 0/152, scoredSimulationEligible: false,
 * Talk to Dispatch dark, ERG quarantine fenced, original-pool gate
 * closed, pricing DEFERRED. */
export const metadata: Metadata = {
  title: "Objectives Coverage — stated vs not stated, by academy",
  alternates: { canonical: "/academies/objectives" },
  description:
    `Which of the ${CANONICAL_LESSON_COUNT} canonical lessons state learning objectives in their bound source and which state none, academy by academy — the SME-pass worklist. No objectives are invented. Development build — development only, unverified, SME review pending (not reviewed).`,
};

function statusLabel(lesson: LessonObjectives): string {
  switch (lesson.status) {
    case "stated-in-bound-body":
      return `Objectives stated in bound body · ${lesson.lines.length} lines`;
    case "stated-in-reading-component":
      return `Objectives stated in bound reading component only · ${lesson.lines.length} lines`;
    case "quarantined-not-surfaced":
      return "Objectives not surfaced — bound body quarantined";
    case "not-stated":
      return "Objectives not stated in source";
  }
}

function LessonRow({ lesson }: { lesson: LessonObjectives }) {
  return (
    <article className="card">
      <span className="status">{statusLabel(lesson)}</span>
      <h3>
        <Link
          href={`/academies/${lesson.lessonId}`}
          aria-label={`${lesson.title} (${lesson.lessonId})`}
        >
          {lesson.title}
        </Link>
      </h3>
      <p>
        {lesson.lessonId} · {lesson.moduleId}
      </p>
    </article>
  );
}

export default function AcademiesObjectivesPage() {
  const coverage = objectivesCoverage();
  const surfaced =
    coverage.statedInBoundBody + coverage.statedInReadingComponent;

  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/">The Prevention Desk</Link>{" "} <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/academies">Academies</Link>{" "} <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Objectives coverage</span></li>
        </ol>
      </nav>
      <section>
        <p className="eyebrow">Objectives coverage — SME-pass worklist</p>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>
          Learning objectives, stated or not
        </h1>
        <p className="lede">
          Of the {coverage.lessonCount} canonical lessons,{" "}
          {coverage.statedInBoundBody} bound bodies state their own Learning
          Objectives section and {coverage.statedInReadingComponent} more{" "}
          {coverage.statedInReadingComponent === 1 ? "states" : "state"}{" "}
          objectives in a bound reading component — {surfaced}{" "}
          lessons surface stated objectives ({coverage.objectiveLineCount}{" "}
          lines, verbatim on each lesson face). The other{" "}
          {coverage.notStated} state none in a servable bound source, and
          none are invented for them: authoring those objectives is the SME
          content act this page exists to scope.
        </p>
        <p>
          <span className="chip">
            {coverage.statedInBoundBody} stated in bound body
          </span>{" "}
          <span className="chip">
            {coverage.statedInReadingComponent} stated in reading component
            only
          </span>{" "}
          <span className="chip">{coverage.notStated} not stated</span>
        </p>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          Development build — every lesson development only, unverified, SME review
          pending ({coverage.smeVerifiedCount}/{coverage.lessonCount}).
          Stated objectives are source-stated, not SME-approved. Counting
          rule: a Learning Objectives section in the bound source. A
          body&apos;s &ldquo;Player Objective:&rdquo; game line is not a
          learning objective and is never counted as one; the one
          quarantined body surfaces no objectives and is flagged in its
          academy below.
        </p>
      </section>

      {coverage.academies.map((academy) => {
        const stated = academy.lessons.filter((l) => l.lines.length > 0);
        const absent = academy.lessons.filter((l) => l.lines.length === 0);
        return (
          <section key={academy.trackId}>
            <h2>
              {academy.label}{" "}
              <span style={{ color: "var(--slate)", fontSize: "1rem" }}>
                · {academy.total} lessons
                {academy.inRuledSequence
                  ? ""
                  : " · outside the ruled launch sequence"}
              </span>
            </h2>
            <p>
              <span className="chip">
                {academy.statedInBoundBody} of {academy.total} stated in bound
                body
              </span>{" "}
              {academy.statedInReadingComponent > 0 ? (
                <>
                  <span className="chip">
                    {academy.statedInReadingComponent} stated in reading
                    component only
                  </span>{" "}
                </>
              ) : null}
              <span className="chip">
                {academy.notStated} of {academy.total} not stated
                {academy.quarantined > 0
                  ? ` (including ${academy.quarantined} quarantined, not surfaced)`
                  : ""}
              </span>
            </p>
            <h3>Stated ({stated.length})</h3>
            {stated.length > 0 ? (
              <div className="cards">
                {stated.map((lesson) => (
                  <LessonRow key={lesson.lessonId} lesson={lesson} />
                ))}
              </div>
            ) : (
              <p>No lesson in this academy states objectives in a bound source.</p>
            )}
            <h3>Not stated — SME worklist ({absent.length})</h3>
            {absent.length > 0 ? (
              <div className="cards">
                {absent.map((lesson) => (
                  <LessonRow key={lesson.lessonId} lesson={lesson} />
                ))}
              </div>
            ) : (
              <p>Every lesson in this academy states objectives.</p>
            )}
          </section>
        );
      })}
    </>
  );
}
