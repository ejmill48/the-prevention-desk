import { EXAM_IDS, type ExamId } from "./exam-sets";

/**
 * PER-EXAM SCORE RECORDS — the four-way split's My Career limb
 * (Eric's ruling, Nov 7, 2026: "the score saves to their My
 * Career for that exam"; the scoping's Flag 5 default, confirmed
 * at the release: latest score + best score + attempt count per
 * exam).
 *
 * Device-first, per the estate's persistence pattern (the Desk
 * Marks / diagnostics records live the same way): one store per
 * cert under pd_examscores_<cert>, registered in
 * lib/device-stores.ts in the same build (the account-deletion
 * sweep carries the prefix). A record lands when a graded result
 * lands for that exam's run — exactly once per graded run, from
 * the engine's graded-result path — and is read by the chooser
 * and the My Career faces. Scores are the member's own study
 * record; nothing here is reported or aggregated anywhere.
 */

export interface ExamScoreEntry {
  pct: number;
  correct: number;
  total: number;
  /** ISO date (yyyy-mm-dd) the graded run landed. */
  date: string;
}

export interface ExamScoreRecord {
  latest: ExamScoreEntry;
  best: ExamScoreEntry;
  attempts: number;
}

export type ExamScores = Partial<Record<ExamId, ExamScoreRecord>>;

function key(cert: string): string {
  return `pd_examscores_${cert}`;
}

export function loadExamScores(cert: string): ExamScores {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(key(cert));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as ExamScores;
    if (!parsed || typeof parsed !== "object") return {};
    const out: ExamScores = {};
    for (const exam of EXAM_IDS) {
      const rec = parsed[exam];
      if (
        rec &&
        typeof rec.attempts === "number" &&
        rec.latest &&
        typeof rec.latest.pct === "number" &&
        rec.best &&
        typeof rec.best.pct === "number"
      ) {
        out[exam] = rec;
      }
    }
    return out;
  } catch {
    return {}; // storage unavailable or corrupt — the record degrades to empty, never throws
  }
}

/** Record one graded run for an exam: attempts + 1, latest =
 *  this run, best = the higher pct (a tie keeps the standing
 *  best's date — the first time the member reached it). */
export function recordExamScore(
  cert: string,
  exam: ExamId,
  entry: ExamScoreEntry,
): void {
  if (typeof window === "undefined") return;
  try {
    const scores = loadExamScores(cert);
    const prev = scores[exam];
    scores[exam] = {
      latest: entry,
      best: prev && prev.best.pct >= entry.pct ? prev.best : entry,
      attempts: (prev?.attempts ?? 0) + 1,
    };
    localStorage.setItem(key(cert), JSON.stringify(scores));
  } catch {
    // private mode etc. — the grade itself already landed; the
    // record is a study aid, never a reason to fail a submit.
  }
}
