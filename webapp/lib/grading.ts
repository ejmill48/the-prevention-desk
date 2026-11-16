import type {
  AcademyGradeResult,
  AnswerInput,
  CertSlug,
  ClassC1PretestGradeResult,
  DomainScore,
  DriverOperatorGradeResult,
  Fi1EgressCheckGradeResult,
  GradeResult,
  HazmatDesk,
  HazmatGradeResult,
  PackageGradeResult,
  PretestGradeResult,
  PretestTrack,
} from "./types";
import { cleanCitation } from "./citation";
import { bankForMode, c1PretestDrawable, driverOperatorBank, fi1EgressCluster, hazmatBankFor, type CodeYear } from "./questions";
import { pretestDraw } from "./pretest";
import { packageById } from "./training-packages";
import { academyCheckQuestions, moduleById } from "./academies";
import { academyBandFor } from "./academy-types";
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
  // be true. Sample and simtaste present their full mode bank
  // (sample = its exact 15, simtaste = its exact 10), so their
  // submissions already map 1:1 to the bank and grade as before.
  // Same byId fence the Run Autopsy applies to its splits.
  const submitted = new Set(answers.map((a) => a.questionId));
  // Run #33 (Oct 26, 2026): the Code-Lookup Timed Run draws 10 of its
  // pool the same way the Sim draws 50 of 102 — the submitted set IS
  // the run, so it grades under the same F-1 fence.
  // Step 12 §14 (Nov 11, 2026): the Exam System joined the drawn
  // modes when the four-way split (Nov 7, 2026) replaced the
  // full-bank system run with per-exam rosters (lib/exam-sets.ts) —
  // a system run now presents ONE exam's roster (CFI Alpha = 13 of
  // the 324-item bank), and the engine submits one answer entry per
  // PRESENTED question. Unfenced, "system" graded the whole cert
  // bank: Exam Alpha's header read "4/324 correct · 1%" for a
  // 4-of-13 run (QA's Step 12 capture), its domains and review
  // carried the whole bank, and the review returned keys for items
  // the run never presented. The fence below is the same discipline
  // as sim/cite and every sibling grader (HazMat · D/O · C-1 ·
  // pre-test): the submitted set IS the run, so total, correct,
  // domains, pct, and the review read on the presented count. EMT's
  // pilot items stand in no bank, so the fence cannot score one —
  // gradePilots below is untouched, exactly as before.
  const runBank =
    mode === "sim" || mode === "cite" || mode === "system"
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

/**
 * FI-I egress check grading (the "Measuring the Means of
 * Egress" lesson's check — Division's FI-I lesson spec §3,
 * built Nov 14, 2026). The Class C-1 pre-test grader's shape,
 * applied to the lesson's own population: the run's bank is
 * the fi1 bank's 17-item egress cluster (lib/questions.ts
 * fi1EgressCluster), and grading fences to the submitted set
 * inside it — an id outside the cluster grades nothing and
 * returns no key. The check is formative — the lesson's
 * closing read on its own teaching — so like the C-1 pre-test
 * it is returned, never recorded in the CertSlug-typed
 * attempts store. Per-item correctness is gradeQuestionAnswer
 * — the one rule, shared with every other grader.
 */
export function gradeFi1EgressCheckAttempt(
  answers: AnswerInput[],
): Fi1EgressCheckGradeResult {
  const bank = fi1EgressCluster();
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

  return { mode: "fi1-egress-check", total, correct, pct, domains, review };
}

/**
 * Cert-door pre-test grading (Pre-Test Step build, Nov 11,
 * 2026 — the Class C-1 pre-test grader's shape, generalized
 * estate-wide by lib/pretest.ts). The run's bank is the
 * track's drawn ten (pretestDraw), and grading fences to the
 * submitted set inside that draw: an id outside the draw —
 * a bank item the draw did not take, a TEI item outside the
 * population, a foreign id — grades nothing and returns no
 * key. The pre-test is a formative baseline, unscored for
 * standing, so like the C-1, HazMat, and D/O runs it is
 * returned, never recorded in the CertSlug-typed attempts
 * store. The route is the serving fence (served tracks only);
 * this grader grades the draw it is handed. Per-item
 * correctness is gradeQuestionAnswer — the one rule, shared
 * with every other grader.
 */
export function gradePretestAttempt(
  track: PretestTrack,
  answers: AnswerInput[],
): PretestGradeResult {
  const bank = pretestDraw(track);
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

  return { track, mode: "pretest", total, correct, pct, domains, review };
}


/**
 * Training Library package practice grading (Package
 * Machinery — Form 1 build, Nov 11, 2026). Part 4 of a seated
 * package is the package's OWN fifteen — transformed stock
 * (condensed stems, rotated keys), graded against the
 * package's own set, never its bank: the bank's answerIndex
 * does not govern the package's printed options. The HazMat
 * grader's shape, verbatim in discipline: grading fences to
 * the submitted set (the F-1 fence), so totals, families, and
 * pct read on the questions the member actually ran, and keys
 * return only for submitted items, only after the attempt.
 * The review's apparatus is the package's own stock (the
 * item's reviewNote + Part 5's scoped citation), carried in
 * the data — no bank explanation ever joins a package grade.
 * Per-item correctness is the one rule's single-answer branch
 * (chosen === answerIndex): package questions are
 * single-answer BY CONSTRUCTION — the package type carries no
 * TEI fields, so no multi/order item can exist in a package —
 * and the review item returned is the pre-TEI shape
 * byte-for-byte, as gradeQuestionAnswer returns it for
 * single-answer items. A package practice grade is formative
 * lesson work: returned, never recorded in the
 * CertSlug-typed attempts store. An unknown package id
 * grades an empty set (the route validates the id first).
 */
export function gradePackageAttempt(
  packageId: string,
  answers: AnswerInput[],
): PackageGradeResult {
  const pkg = packageById(packageId);
  const questions = pkg ? pkg.parts.questions : [];
  const byId = new Map(answers.map((a) => [a.questionId, a]));
  const submitted = new Set(answers.map((a) => a.questionId));
  const runSet = questions.filter((q) => submitted.has(q.id));

  const domainMap = new Map<string, { total: number; correct: number }>();
  let correct = 0;

  const review = runSet.map((q) => {
    const input = byId.get(q.id);
    const isCorrect = input?.chosen != null && input.chosen === q.answerIndex;
    if (isCorrect) correct += 1;
    const d = domainMap.get(q.family) ?? { total: 0, correct: 0 };
    d.total += 1;
    if (isCorrect) d.correct += 1;
    domainMap.set(q.family, d);
    return {
      questionId: q.id,
      chosen: input?.chosen ?? null,
      correctIndex: q.answerIndex,
      correct: isCorrect,
      explanation: q.reviewNote,
      citation: cleanCitation(q.citation),
    };
  });

  const domains: DomainScore[] = [...domainMap.entries()].map(([domain, d]) => ({
    domain,
    total: d.total,
    correct: d.correct,
    pct: d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0,
  }));

  const total = runSet.length;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

  return { packageId, mode: "package", total, correct, pct, domains, review };
}

/**
 * Grade an Academy module check (Academy Seating Machinery
 * build, Nov 12, 2026 — the design of record §4.2, room 4).
 * THE ROSTER FENCE: the run set is the named module's check
 * roster ∩ the submitted set, the roster resolved server-side
 * from the desk's bank (lib/academies.ts's
 * academyCheckQuestions) — an id outside the roster grades
 * nothing and returns no key, and the bank's keys never leave
 * the server pre-attempt (the exam-sets rule: the face holds
 * the roster in PublicQuestion shape only). The band is the
 * band of record at pct grain. Whether the graded attempt
 * RECORDS the module's completion is the grade route's act
 * (D1: a completed attempt records; the record binds module
 * ID + bank pin + learner in academy_progress) — this grader
 * only grades.
 */
export function gradeAcademyAttempt(
  moduleId: string,
  answers: AnswerInput[],
): AcademyGradeResult {
  const mod = moduleById(moduleId);
  const questions = mod ? academyCheckQuestions(mod) : [];
  const byId = new Map(answers.map((a) => [a.questionId, a]));
  const submitted = new Set(answers.map((a) => a.questionId));
  const runSet = questions.filter((q) => submitted.has(q.id));

  const domainMap = new Map<string, { total: number; correct: number }>();
  let correct = 0;

  const review = runSet.map((q) => {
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

  const total = runSet.length;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

  return {
    moduleId,
    academy: mod?.academy ?? "",
    mode: "academy",
    total,
    correct,
    pct,
    band: academyBandFor(pct),
    domains,
    review,
  };
}
