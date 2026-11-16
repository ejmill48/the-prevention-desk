/**
 * The pre-test's client-safe core: the step's size and its score
 * bands. This module imports NOTHING — the runner
 * (components/PreTest.tsx) reads the band law from here so no
 * bank byte is ever pulled into a client bundle by an import
 * chain; the server half of the mechanism (the track table, the
 * banks, the draw) lives in lib/pretest.ts, and the grader in
 * lib/grading.ts.
 *
 * THE SIZE — 10 questions. A pre-test is a step on Eric's
 * ten-step door path (overview → pre-test → vocabulary → lesson
 * media → quiz → interactive → deep-dive → flashcards → timed
 * exam → what's next), not a sitting: ten is the estate's own
 * step grain (the Code-Lookup Timed Run's CITE_COUNT is 10; the
 * Sim taste set is 10), roughly ten minutes taken cold. Against
 * the smallest served bank (FI-II, 56 items) ten questions are
 * an 18% slice — deep enough, under the stratified draw, to
 * read by section; shallow enough to leave the bank's study
 * depth intact behind the door. The 15-question grain belongs
 * to other instruments (the pinned public sample packs; the
 * Class C-1 pre-test reading a two-section class population)
 * and is not this step's.
 */
export const PRETEST_COUNT = 10;

/**
 * The score bands — the Training Library Content Design
 * Specification v1.0's bands of record (§ score bands; spec
 * lines 1297–1303): below 70 Needs review · 70–79 Developing ·
 * 80–89 Proficient · 90–100 Mastered. On a ten-question draw
 * the bands land on whole questions: 0–6 correct Needs review,
 * 7 Developing, 8 Proficient, 9–10 Mastered. The band is a
 * score read, never a readiness claim: the pre-test is a
 * formative baseline, and the copy below keeps it one.
 */
export interface PretestBand {
  key: "needs-review" | "developing" | "proficient" | "mastered";
  label: string;
  line: string;
}

export function pretestBandFor(pct: number): PretestBand {
  if (pct >= 90) {
    return {
      key: "mastered",
      label: "Mastered",
      line: "Top band on a cold draw. The section read below shows the whole picture, and the pathway turns a strong start into depth.",
    };
  }
  if (pct >= 80) {
    return {
      key: "proficient",
      label: "Proficient",
      line: "A strong starting point — most sections are already carrying weight. The read below shows the few that are not.",
    };
  }
  if (pct >= 70) {
    return {
      key: "developing",
      label: "Developing",
      line: "Some ground is solid and some is still soft. The section read below shows exactly where to lean in.",
    };
  }
  return {
    key: "needs-review",
    label: "Needs review",
    line: "The ground here is new — that is what the pathway is for. Start with the sections below and let the lessons do their work.",
  };
}
