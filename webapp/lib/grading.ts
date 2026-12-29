import type {
  AnswerInput,
  CertSlug,
  ClassC1PretestGradeResult,
  DomainScore,
  DriverOperatorGradeResult,
  GradeResult,
  HazmatDesk,
  HazmatGradeResult,
} from "./types";
import { cleanCitation } from "./citation";
import { bankForMode, c1PretestDrawable, driverOperatorBank, hazmatBankFor, type CodeYear } from "./questions";
import { gradeQuestionAnswer } from "./tei";
import { isIBCItem } from "./ibc";
import { gradePilots } from "./pilots.server";

/**
 * Server-side grading. The banks (with answer keys) live here, on the server;
 * the client submits choices and gets back scores + a post-attempt review.
 * Paid-bank answers are never shipped to the browser.
 *
 * Per-item correctness — including the TEI formats (multi / order) and
 * their all-or-nothing scoring rule — lives in lib/tei.ts
 * (gradeQuestionAnswer), shared with the client grader so the rule exists
 * in exactly one place. For single-answer items its review item is the
 * pre-TEI shape byte-for-byte.
 */
export function gradeAttempt(
  cert: CertSlug,
  mode: Parameters<typeof bankForMode>[1],
  answers: AnswerInput[],
  year?: CodeYear,
  eligibleIds?: ReadonlySet<string>,
): GradeResult {
  const bank = bankForMode(cert, mode, year);
  const byId = new Map(answers.map((a) => [a.questionId, a]));

  // F-1 fence (Oct 25, 2026): a Timed Run DRAWS 50 of the 102-item
  // timed bank, and the engine submits one answer entry per RUN
  // question (unanswered entries carry chosen: null) — so for "sim"
  // the submitted set IS the run, and grading fences to it: total,
  // correct, domains, pct, scaled score, and passed all read on the
  // 50 the candidate actually ran. Before the fence, grading mapped
  // the whole bank: total was 102, the scaled score capped at 49,
  // and the scaled-75 pass line was unreachable — passed could never
  // be true. Sample/simtaste present their full mode bank (exact
  // 15 / exact 10), so their submissions already map 1:1 to the
  // bank and grade as before. Same byId fence the Run Autopsy
  // applies to its splits.
  const submitted = new Set(answers.map((a) => a.questionId));
  // Run #33 (Oct 26, 2026): the Code-Lookup Timed Run draws 10 of its
  // pool the same way the Sim draws 50 of 102 — the submitted set IS
  // the run, so it grades under the same F-1 fence.
  // Inc225: the Exam System's four-way split (Nov 7, 2026) made
  // "system" a drawn shape too — each exam presents its roster
  // subset, not the whole bank — but grading still mapped the full
  // bank, so an exam run's total/domains/review carried every
  // unpresented bank item as unanswered. The submitted set is the
  // run here as well; a pre-split full-bank submission still maps
  // 1:1 and grades exactly as before. EMT pilots stay apart below:
  // their presentation ids stand in no bank, so the fence never
  // admits them to the scored set.
  // Inc225-QA01: when the route has tied the submission to a
  // server-derived eligible draw (exam roster ∩ edition bank −
  // exclusions − held), that draw IS the denominator — omitted or
  // unanswered presented items grade as unanswered, never vanish.
  const runBank = eligibleIds
    ? bank.filter((q) => eligibleIds.has(q.id))
    : mode === "sim" || mode === "cite" || mode === "system"
      ? bank.filter((q) => submitted.has(q.id))
      : bank;

  const domainMap = new Map<string, { total: number; correct: number }>();
  const book = { ibc: { total: 0, correct: 0 }, other: { total: 0, correct: 0 } };
  let correct = 0;

  const review = runBank.map((q) => {
    const item = gradeQuestionAnswer(q, byId.get(q.id));
    if (item.correct) correct += 1;
    const d = domainMap.get(q.domain) ?? { total: 0, correct: 0 };
    d.total += 1;
    if (item.correct) d.correct += 1;
    domainMap.set(q.domain, d);
    // Fork 2 Q1 (ruled Oct 25, 2026): the by-book split is computed
    // HERE, at grade time, from the run's own scored set (post-fence),
    // and recorded on the attempt — the snapshot's presence rule: the
    // split exists only when the run actually carried IBC items.
    const bucket = isIBCItem(q) ? book.ibc : book.other;
    bucket.total += 1;
    if (item.correct) bucket.correct += 1;
    return { ...item, citation: cleanCitation(item.citation) };
  });

  const domains: DomainScore[] = [...domainMap.entries()].map(([domain, d]) => ({
    domain,
    total: d.total,
    correct: d.correct,
    pct: d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0,
  }));

  const total = runBank.length;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

  // Timed Run readout: raw % is reported on the scaled scale whose pass line
  // is 75 — mirroring Exam 67's scaled-75 reporting for practice purposes.
  const scaledScore = mode === "sim" || mode === "simtaste" ? pct : null;

  const result: GradeResult = {
    cert,
    mode,
    total,
    correct,
    pct,
    scaledScore,
    passed: mode === "sim" || mode === "simtaste" ? pct >= 75 : null,
    domains,
    bookSplit: book.ibc.total > 0 ? book : null,
    review,
  };

  // EMT pilot items (seat ruling, Oct 27, 2026): an EMT Exam System
  // run presents the scored 150 above PLUS the pilot draw, mixed in
  // unidentified. The score is the 150's alone — the graded set,
  // totals, domains, and pct computed above never see a pilot. The
  // pilot answers grade apart (lib/pilots.server.ts) and ride the
  // result as debrief bonus intel; the grade route records the
  // responses in the pilot stats store at the same claim-winner
  // moment it records the attempt. When the pool draw is empty,
  // gradePilots returns null and the result is exactly the pre-pilot
  // shape.
  if (cert === "emt" && mode === "system") {
    const pilot = gradePilots(answers);
    if (pilot) result.pilot = pilot;
  }

  return result;
}

/**
 * HazMat practice grading (Q-4 corpus load, Oct 29, 2026). The HazMat
 * banks live server-side here like every bank; a practice run submits
 * its drawn set and grading fences to exactly that set (the F-1 fence
 * discipline gradeAttempt applies to its drawn modes): totals,
 * domains, and pct read on the questions the student actually ran,
 * and keys return only for submitted items, only after the attempt.
 * Per-item correctness is gradeQuestionAnswer — the one rule, shared
 * with every other grader.
 */
export function gradeHazmatAttempt(
  desk: HazmatDesk,
  answers: AnswerInput[],
): HazmatGradeResult {
  const bank = hazmatBankFor(desk);
  const byId = new Map(answers.map((a) => [a.questionId, a]));
  const submitted = new Set(answers.map((a) => a.questionId));
  const runBank = bank.filter((q) => submitted.has(q.id));

  const domainMap = new Map<string, { total: number; correct: number }>();
  let correct = 0;

  const review = runBank.map((q) => {
    const item = gradeQuestionAnswer(q, byId.get(q.id));
    if (item.correct) correct += 1;
    const d = domainMap.get(q.domain) ?? { total: 0, correct: 0 };
    d.total += 1;
    if (item.correct) d.correct += 1;
    domainMap.set(q.domain, d);
    return { ...item, citation: cleanCitation(item.citation) };
  });

  const domains: DomainScore[] = [...domainMap.entries()].map(([domain, d]) => ({
    domain,
    total: d.total,
    correct: d.correct,
    pct: d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0,
  }));

  const total = runBank.length;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

  return { desk, mode: "hazmat", total, correct, pct, domains, review };
}

/**
 * Driver/Operator practice grading (D/O Served-Draw Cure, Nov 1,
 * 2026 — QA's Step 12 finding: the written bank's loader bytes were
 * proven, but no served written draw existed on the web). The HazMat
 * grader's shape, verbatim in discipline, over the D/O desk bank
 * (lib/questions.ts driverOperatorBank — the Wave 1 load): grading
 * fences to the submitted draw, so totals, domains, and pct read on
 * the questions the student actually ran, and keys return only for
 * submitted items, only after the attempt. Per-item correctness is
 * gradeQuestionAnswer — the one rule, shared with every other
 * grader. The desk is member-free content (no D/O product exists —
 * products are a separate ruled act), so like HazMat the grade is
 * returned, never recorded in the CertSlug-typed attempts store.
 */
export function gradeDriverOperatorAttempt(
  answers: AnswerInput[],
): DriverOperatorGradeResult {
  const bank = driverOperatorBank();
  const byId = new Map(answers.map((a) => [a.questionId, a]));
  const submitted = new Set(answers.map((a) => a.questionId));
  const runBank = bank.filter((q) => submitted.has(q.id));

  const domainMap = new Map<string, { total: number; correct: number }>();
  let correct = 0;

  const review = runBank.map((q) => {
    const item = gradeQuestionAnswer(q, byId.get(q.id));
    if (item.correct) correct += 1;
    const d = domainMap.get(q.domain) ?? { total: 0, correct: 0 };
    d.total += 1;
    if (item.correct) d.correct += 1;
    domainMap.set(q.domain, d);
    return { ...item, citation: cleanCitation(item.citation) };
  });

  const domains: DomainScore[] = [...domainMap.entries()].map(([domain, d]) => ({
    domain,
    total: d.total,
    correct: d.correct,
    pct: d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0,
  }));

  const total = runBank.length;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

  return { desk: "driver-operator", mode: "driver-operator", total, correct, pct, domains, review };
}

/**
 * Class C-1 pre-test grading (Lesson Flow Template §8, rule
 * F-8 — the Step 2 instrument, built Nov 9, 2026). The
 * HazMat grader's shape, applied to C-1's population: the
 * run's bank is the ff1 Area 2 + Area 13 drawable set (the
 * population of 21 at the live pin, less the two exhibit
 * items the F-8 draw excludes), and grading fences to the
 * submitted draw inside it — an id outside the drawable set
 * grades nothing and returns no key. The pre-test is a
 * formative baseline, unscored for standing, so like the
 * HazMat and D/O runs it is returned, never recorded in the
 * CertSlug-typed attempts store. Per-item correctness is
 * gradeQuestionAnswer — the one rule, shared with every
 * other grader.
 */
export function gradeClassC1PretestAttempt(
  answers: AnswerInput[],
): ClassC1PretestGradeResult {
  const bank = c1PretestDrawable();
  const byId = new Map(answers.map((a) => [a.questionId, a]));
  const submitted = new Set(answers.map((a) => a.questionId));
  const runBank = bank.filter((q) => submitted.has(q.id));

  const domainMap = new Map<string, { total: number; correct: number }>();
  let correct = 0;

  const review = runBank.map((q) => {
    const item = gradeQuestionAnswer(q, byId.get(q.id));
    if (item.correct) correct += 1;
    const d = domainMap.get(q.domain) ?? { total: 0, correct: 0 };
    d.total += 1;
    if (item.correct) d.correct += 1;
    domainMap.set(q.domain, d);
    return { ...item, citation: cleanCitation(item.citation) };
  });

  const domains: DomainScore[] = [...domainMap.entries()].map(([domain, d]) => ({
    domain,
    total: d.total,
    correct: d.correct,
    pct: d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0,
  }));

  const total = runBank.length;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

  return { mode: "class-c1-pretest", total, correct, pct, domains, review };
}
