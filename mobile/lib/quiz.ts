/**
 * The quiz boundary (Mobile One-Journey Build, Oct 27, 2026).
 *
 * The FF-I pack file (data/ff1-sample.json) is the WORKED sample —
 * its answers are public by design, printed whole on the website.
 * This module is the one door from that file to the quiz player,
 * and it strips every key at the boundary: the player receives
 * { id, stem, options } and nothing else. There is no answerIndex
 * anywhere in the quiz path — not hidden, not encoded, absent —
 * so the app cannot grade locally even by accident. Grading is
 * POST /api/grade, and the result the screen shows is the server's
 * response object, verbatim.
 *
 * The lesson reader does NOT pass through this module: it reads
 * the worked form openly, which is the worked sample's whole point
 * ("read all of it before paying anything").
 */

import pack from "../data/ff1-sample.json";

export interface WorkedItem {
  id: string;
  domain: string;
  stem: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  citation: string | null;
  applied: boolean;
}

export interface QuizQuestion {
  id: string;
  stem: string;
  options: string[];
}

export const FF1_PACK: { cert: string; items: WorkedItem[] } = pack as {
  cert: string;
  items: WorkedItem[];
};

/** The worked pack, in pinned pack order — the lesson's pages. */
export function lessonItems(): WorkedItem[] {
  return FF1_PACK.items;
}

/** The quiz's questions: the same pack with the keys removed at
 *  this boundary. Fresh objects — the pack's rows are never
 *  handed to the player. */
export function quizQuestions(): QuizQuestion[] {
  return FF1_PACK.items.map((q) => ({ id: q.id, stem: q.stem, options: [...q.options] }));
}

/** Build the /api/grade payload from the player's picks. Unanswered
 *  questions are simply not submitted — the server's review says
 *  what was answered and what was not. */
export function gradePayload(
  picks: ReadonlyMap<string, number>,
): { questionId: string; chosen: number }[] {
  return FF1_PACK.items
    .filter((q) => picks.has(q.id))
    .map((q) => ({ questionId: q.id, chosen: picks.get(q.id) as number }));
}
