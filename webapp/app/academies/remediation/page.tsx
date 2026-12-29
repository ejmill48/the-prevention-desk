import type { Metadata } from "next";
import Link from "next/link";
import RemediationPanel, {
  type RemediationTrack,
} from "@/components/RemediationPanel";
import {
  CANONICAL_LESSON_COUNT,
  SME_COUNT_LABEL,
  TRACK_LABELS,
  practiceItemsFor,
  slotsByTrack,
} from "@/lib/canonical";
import { MISS_CAUSES } from "@/lib/miss-journal";

/* Website Construction Increment 10 (Dec 20, 2026): contextual
 * remediation.
 *
 * The server side builds the catalog from the academy's full
 * servable practice bank (practiceItemsFor's default form,
 * quarantine-filtered in lib/canonical.ts; Increment 14 seats
 * rotating windows of that bank on lesson faces, so the catalog
 * must span the whole bank for every recorded miss to resolve)
 * plus each
 * track's canonical lesson list. The client panel joins that catalog
 * to this device's per-item practice details — records the reader
 * writes at finalize time under the practice store's contracts —
 * and shows each recorded miss with the item's own bound key,
 * rationale and citation.
 *
 * Fences kept on the face: items bind at academy level (no
 * per-lesson section mapping exists, so none is invented); no
 * generated tutoring is added; the Miss Journal cause list is the
 * ruled vocabulary and cause selection happens in the journal, not
 * here; Talk to Dispatch is not invoked and stays DARK. */
export const metadata: Metadata = {
  title: "Review & Remediation — recorded misses, bound answers",
  alternates: { canonical: "/academies/remediation" },
  description:
    "Contextual remediation from this device's recorded practice misses: each missed bound item with its own keyed answer, rationale and citation, and a link back to the lesson that recorded it. No invented tutoring. Development build — development only, unverified, SME review pending (not reviewed).",
};

export default function RemediationPage() {
  const groups = slotsByTrack();
  const catalog: RemediationTrack[] = groups.map((group) => ({
    trackId: group.trackId,
    trackLabel: TRACK_LABELS[group.trackId] ?? group.label,
    /* Increment 19 explicit field pick, extended Dec 26 2026
     * (Row 3): layer/attributionGrain ride the pick so original
     * items render labeled in remediation — ruling C requires
     * every item carry its layer of origin; unlabeled seating
     * into this catalog would breach it. */
    items: practiceItemsFor(group.trackId).map((item) => ({
      registryId: item.registryId,
      kind: item.kind,
      title: item.title,
      question: item.question,
      options: item.options,
      correctIndex: item.correctIndex,
      rationale: item.rationale,
      citation: item.citation,
      layer: item.layer,
      attributionGrain: item.attributionGrain,
    })),
    lessons: group.slots.map((slot) => ({
      lessonId: slot.lesson.lessonId,
      title: slot.lesson.title,
      moduleId: slot.lesson.moduleId,
      state: slot.state,
    })),
  }));
  const causes = MISS_CAUSES.map((cause) => ({ id: cause.id, label: cause.label }));

  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/">The Prevention Desk</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/academies">Academies</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Review &amp; remediation</span></li>
        </ol>
      </nav>
      <section>
        <p className="eyebrow">Review &amp; remediation</p>
        <h1 style={{ fontSize: "2.2rem", marginBottom: 10 }}>
          Review &amp; Remediation
        </h1>
        <p>
          <span className="chip">Built from this device&apos;s recorded practice detail</span>{" "}
          <span className="chip">Bound content only — no invented tutoring</span>{" "}
          <span className="chip">Unscored · not checked by the server</span>{" "}
          <span className="chip">
            Development only — unverified · SME {SME_COUNT_LABEL} · not eligible for scored simulation
          </span>
        </p>
        <p className="lede">
          When a finalized practice attempt records a missed item, the
          item appears here with its own bound key, rationale and
          citation, and a route back to the lesson that recorded it.
          Nothing is generated for this surface: if a miss was not
          recorded on this device, it is not shown. A journaled miss
          arrives here by registry id only and seats a focused practice
          draw — the journaled item first, then the academy&apos;s
          catalog in bound order. Counts only: no score, grade, or
          percentage anywhere on this surface.
        </p>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          Related record surfaces: the{" "}
          <Link href="/academies/passport">Career Passport</Link> (lesson
          ledger), the <Link href="/profile/miss-journal">Miss Journal</Link>{" "}
          (your own causes and fixes), and the{" "}
          <Link href="/academies">Academies index</Link> (all {CANONICAL_LESSON_COUNT} canonical
          slots in their real state).
        </p>
      </section>
      <RemediationPanel catalog={catalog} causes={causes} smeCountLabel={SME_COUNT_LABEL} />
    </>
  );
}
