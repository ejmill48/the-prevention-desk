import type { Metadata } from "next";
import Link from "next/link";
import LearnerSearch from "@/components/LearnerSearch";
import { CANONICAL_LESSON_COUNT, SME_COUNT_LABEL, slotsByTrack } from "@/lib/canonical";
import { buildLearnerSearchIndex } from "@/lib/learner-search-index";

/* Website Construction Increment 20 (Dec 23, 2026): learner
 * search/discovery across all 11 academies. The index is built
 * server-side from the seated bound readers (lesson titles, the
 * learning objectives bound sources state, and seated companion
 * stems — lib/learner-search-index.ts) and fetched once by the
 * client face from /academies/search-index; queries run on the
 * device. Quarantined, unseated, and original-pool material is
 * excluded by construction in the builder, and no answer, key, or
 * rationale is indexed. Posture unchanged: DEV_ONLY_UNVERIFIED,
 * SME 0/152, scoredSimulationEligible: false, Talk to Dispatch
 * dark, pricing DEFERRED. */
export const metadata: Metadata = {
  title: "Search the Academies — lessons and seated study items",
  alternates: { canonical: "/academies/search" },
  description:
    `Search all ${CANONICAL_LESSON_COUNT} canonical lessons and their seated practice questions, checks, flashcards, scenarios, and exercises across the Desk's academies. Development build — development only, unverified, SME review pending (not reviewed).`,
};

export default function AcademiesSearchPage() {
  const index = buildLearnerSearchIndex();
  const tracks = slotsByTrack().map((group) => ({
    trackId: group.trackId,
    label: group.label,
  }));

  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/">The Prevention Desk</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/academies">Academies</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Search</span></li>
        </ol>
      </nav>
      <section>
        <p className="eyebrow">Search &amp; discovery</p>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>Search the Academies</h1>
        <p className="lede">
          One search across every academy: lesson titles, the learning
          objectives the bound sources state, and the stems of the study items
          seated on lesson faces. A result opens the lesson face the item is
          seated on; academy-level binding is labeled where it stands.
        </p>
        <p>
          <span className="chip">{index.counts.lesson} lessons</span>{" "}
          <span className="chip">
            {index.counts.question + index.counts.check} practice questions &amp; checks
          </span>{" "}
          <span className="chip">{index.counts.flashcard} flashcards</span>{" "}
          <span className="chip">{index.counts.scenario} scenarios</span>{" "}
          <span className="chip">{index.counts.exercise} exercises</span>
        </p>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          Development build — every result development only, unverified, SME review
          pending ({SME_COUNT_LABEL}). Objectives are searchable where a bound source
          states them ({index.objectivesCovered} of {index.lessonCount}{" "}
          lessons — {index.objectivesInBoundBody} in the bound body itself,{" "}
          {index.objectivesInReadingComponent} in a bound reading component;
          see{" "}
          <Link href="/academies/objectives">objectives coverage</Link>);
          titles are searchable for all. Quarantined, unseated, and
          original-pool material is not indexed, and no answer or key is
          searchable. Queries run on this device; nothing typed here is sent
          anywhere.
        </p>
      </section>
      <LearnerSearch tracks={tracks} />
    </>
  );
}
