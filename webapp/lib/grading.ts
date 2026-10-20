import type { AnswerInput, CertSlug, DomainScore, GradeMode, GradeResult } from "./types";
import { cleanCitation } from "./citation";
import { bankForMode } from "./questions";
import { gradeQuestionAnswer } from "./tei";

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
export function gradeAttempt(cert: CertSlug, mode: GradeMode, answers: AnswerInput[]): GradeResult {
  const bank = bankForMode(cert, mode);
  const byId = new Map(answers.map((a) => [a.questionId, a]));

  const domainMap = new Map<string, { total: number; correct: number }>();
  let correct = 0;

  const review = bank.map((q) => {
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

  const total = bank.length;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

  // Exam Sim readout: raw % is reported on the scaled scale whose pass line
  // is 75 — mirroring Exam 67's scaled-75 reporting for practice purposes.
  const scaledScore = mode === "sim" ? pct : null;

  return {
    cert,
    mode,
    total,
    correct,
    pct,
    scaledScore,
    passed: mode === "sim" ? pct >= 75 : null,
    domains,
    review,
  };
}
