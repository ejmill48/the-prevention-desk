/**
 * Learner search index builder — server only (Increment 20).
 *
 * Membership is decided here, by construction, from the SAME bound
 * readers the lesson faces seat from (lib/canonical.ts) — never by
 * reading a bank or body file directly:
 *
 *  - Lessons: all 152 canonical slots by title; learning objectives
 *    only where a bound source states a Learning Objectives section
 *    (lib/objectives-coverage.ts, Increment 21: 43 in the bound body
 *    itself, 1 in a bound reading component, 108 in neither; no
 *    objectives are invented, and a quarantined body contributes
 *    nothing).
 *  - Companions: the seated sets exactly as the faces serve them —
 *    practiceItemsFor / flashcardsFor / scenariosFor in their full
 *    (default-window) form and exercisesFor per lesson. Those
 *    readers already exclude ERG-quarantined items, unkeyed or
 *    multi-select items with no single servable key (FO1-CHK-01),
 *    and the unkeyed CFI/FI-I navigation exercises; the builder
 *    re-checks quarantine and admits recovered-layer items only.
 *    The original-pool layer (origpool:) is ruled seated on lesson
 *    faces + remediation (Row 3, Dec 24/26 2026) but search stays
 *    excluded by that ruling — seating into search would be a
 *    separate labeling decision, not a side effect.
 *  - Stems only: no options, keys, rationales, debriefs, or
 *    flashcard backs are indexed, so search can never leak an
 *    answer the face would have withheld.
 *
 * Rotating-window companions link to a lesson face their window
 * actually seats them on (computed from the same window calls the
 * lesson page makes), labeled academy-level binding.
 */
import {
  canonicalRegistry,
  exercisesFor,
  flashcardsFor,
  isQuarantinedItem,
  practiceItemsFor,
  scenariosFor,
  slotsByTrack,
  type SlotView,
} from "./canonical";
import { objectivesForSlot } from "./objectives-coverage";
import type {
  LearnerSearchEntry,
  LearnerSearchIndex,
  LearnerSearchKind,
} from "./learner-search";

function lessonHref(lessonId: string): string {
  return `/academies/${lessonId}`;
}

/** registryId -> first slot whose rotating window seats the item. */
function seatingMap<T extends { registryId: string }>(
  slots: SlotView[],
  windowFor: (lessonIndex: number, lessonCount: number) => T[],
): Map<string, SlotView> {
  const map = new Map<string, SlotView>();
  slots.forEach((slot, index) => {
    for (const item of windowFor(index, slots.length)) {
      if (!map.has(item.registryId)) map.set(item.registryId, slot);
    }
  });
  return map;
}

export function buildLearnerSearchIndex(): LearnerSearchIndex {
  const entries: LearnerSearchEntry[] = [];
  let objectivesCovered = 0;
  let objectivesInBoundBody = 0;
  let objectivesInReadingComponent = 0;

  for (const group of slotsByTrack()) {
    const { trackId, label: trackLabel, slots } = group;

    for (const slot of slots) {
      /* Increment 21: one objectives reader for search, lesson
       * faces, and the coverage view, so the three can never
       * disagree about what a bound source states. The quarantine
       * fence lives in objectivesForSlot. */
      const slotObjectives = objectivesForSlot(slot);
      const objectives = slotObjectives.plainText;
      if (objectives) objectivesCovered += 1;
      if (slotObjectives.status === "stated-in-bound-body") objectivesInBoundBody += 1;
      if (slotObjectives.status === "stated-in-reading-component")
        objectivesInReadingComponent += 1;
      entries.push({
        id: slot.lesson.lessonId,
        kind: "lesson",
        trackId,
        trackLabel,
        lessonId: slot.lesson.lessonId,
        lessonTitle: slot.lesson.title,
        title: slot.lesson.title,
        text: objectives,
        href: lessonHref(slot.lesson.lessonId),
        attribution: "lesson",
      });
    }

    const practiceSeating = seatingMap(slots, (i, n) => practiceItemsFor(trackId, i, n));
    for (const item of practiceItemsFor(trackId)) {
      if (item.layer !== "recovered" || isQuarantinedItem(item.registryId)) continue;
      const seatedOn = practiceSeating.get(item.registryId) ?? slots[0];
      entries.push({
        id: item.registryId,
        kind: item.kind,
        trackId,
        trackLabel,
        lessonId: seatedOn.lesson.lessonId,
        lessonTitle: seatedOn.lesson.title,
        title: item.title ?? (item.kind === "check" ? "Knowledge check" : "Practice question"),
        text: item.question,
        href: lessonHref(seatedOn.lesson.lessonId),
        attribution: "academy",
      });
    }

    for (const card of flashcardsFor(trackId)) {
      if (isQuarantinedItem(card.registryId)) continue;
      entries.push({
        id: card.registryId,
        kind: "flashcard",
        trackId,
        trackLabel,
        lessonId: slots[0].lesson.lessonId,
        lessonTitle: slots[0].lesson.title,
        title: "Flashcard",
        text: card.front,
        href: lessonHref(slots[0].lesson.lessonId),
        attribution: "academy",
      });
    }

    const scenarioSeating = seatingMap(slots, (i, n) => scenariosFor(trackId, i, n));
    for (const scenario of scenariosFor(trackId)) {
      if (isQuarantinedItem(scenario.registryId)) continue;
      const seatedOn = scenarioSeating.get(scenario.registryId) ?? slots[0];
      entries.push({
        id: scenario.registryId,
        kind: "scenario",
        trackId,
        trackLabel,
        lessonId: seatedOn.lesson.lessonId,
        lessonTitle: seatedOn.lesson.title,
        title: scenario.title,
        text: [scenario.prompt, scenario.situation].filter(Boolean).join(" "),
        href: lessonHref(seatedOn.lesson.lessonId),
        attribution: "academy",
      });
    }

    for (const slot of slots) {
      for (const exercise of exercisesFor(slot.lesson.lessonId)) {
        if (isQuarantinedItem(exercise.registryId)) continue;
        entries.push({
          id: exercise.registryId,
          kind: "exercise",
          trackId,
          trackLabel,
          lessonId: slot.lesson.lessonId,
          lessonTitle: slot.lesson.title,
          title: exercise.title,
          text: exercise.prompt,
          href: lessonHref(slot.lesson.lessonId),
          attribution: "lesson",
        });
      }
    }
  }

  const counts = {
    lesson: 0,
    question: 0,
    check: 0,
    flashcard: 0,
    scenario: 0,
    exercise: 0,
  } satisfies Record<LearnerSearchKind, number>;
  for (const entry of entries) counts[entry.kind] += 1;

  return {
    access: "DEV_ONLY_UNVERIFIED",
    smeVerifiedCount: canonicalRegistry.smeVerifiedCount,
    lessonCount: counts.lesson,
    objectivesCovered,
    objectivesInBoundBody,
    objectivesInReadingComponent,
    counts,
    entries,
  };
}
