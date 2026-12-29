"use client";

import { useEffect, useState } from "react";
import { EXAM_IDS, EXAM_LABELS } from "@/lib/exam-sets";
import { loadExamScores, type ExamScores } from "@/lib/exam-scores";
import { runMirrorKey, sanitizeRunState } from "@/lib/runstate";
import type { CertSlug } from "@/lib/types";

/**
 * The four exams' score lines for one track — the My Career face
 * of the per-exam score record (lib/exam-scores.ts, device-first).
 * Renders latest + best + attempts per exam from the device
 * record, plus an in-progress mark read from the exam's device
 * mirror (the same mirror the engine resumes from). Server faces
 * mount this island; before hydration (and for a member with no
 * record yet) every exam reads "Not taken yet" - the honest
 * empty state, never a placeholder score.
 */
export default function ExamScoreLines({
  cert,
  hideEmpty = false,
}: {
  cert: CertSlug;
  /** My Career form: a track with no record and nothing in
   *  progress renders nothing at all - the chooser leaves this
   *  off, so a first visit still names all four exams. */
  hideEmpty?: boolean;
}) {
  const [scores, setScores] = useState<ExamScores>({});
  const [progress, setProgress] = useState<Partial<Record<string, number>>>({});

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration read: localStorage exam scores/mirrors is browser-only and initial state is the server-rendered default; a lazy initializer would hydration-mismatch and useSyncExternalStore would change first-paint sequencing (parsed values also need a cached-identity snapshot) — one mount/key-change update, no cascade
    setScores(loadExamScores(cert));
    const marks: Partial<Record<string, number>> = {};
    for (const exam of EXAM_IDS) {
      try {
        const raw = localStorage.getItem(runMirrorKey(cert, "system", exam));
        if (!raw) continue;
        const state = sanitizeRunState(JSON.parse(raw), cert, "system");
        if (!state || state.exam !== exam) continue;
        const answered =
          Object.keys(state.answers).length +
          Object.keys(state.multiAnswers).length +
          Object.keys(state.orderAnswers).length;
        if (answered > 0) marks[exam] = answered;
      } catch {
        // an unreadable mirror is no mark at all
      }
    }
    setProgress(marks);
  }, [cert]);

  const anyRecord = EXAM_IDS.some((exam) => scores[exam] || progress[exam]);
  if (hideEmpty && !anyRecord) return null;

  return (
    <ul role="list" className="exam-score-lines">
      {EXAM_IDS.map((exam) => {
        const rec = scores[exam];
        const inProgress = progress[exam];
        return (
          <li key={exam}>
            <b>{EXAM_LABELS[exam]}</b>
            {" — "}
            {rec ? (
              <>
                latest {rec.latest.pct}% ({rec.latest.correct}/{rec.latest.total},{" "}
                {rec.latest.date}) · best {rec.best.pct}% · {rec.attempts}{" "}
                {rec.attempts === 1 ? "attempt" : "attempts"}
              </>
            ) : (
              "not taken yet"
            )}
            {inProgress ? <> · in progress — {inProgress} answered</> : null}
          </li>
        );
      })}
    </ul>
  );
}
