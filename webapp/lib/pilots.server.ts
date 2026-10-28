import type { AnswerInput, GradeReviewItem, Question } from "./types";
import { bankFor } from "./questions";
import { seededRandom } from "./quizrun";
import { gradeQuestionAnswer } from "./tei";
import { cleanCitation } from "./citation";
import pilotPoolData from "@/data/questions/emt-pilots.json";

/**
 * SERVER-ONLY — EMT Exam System pilot (field-test) items.
 * Seat ruling (Eric, Oct 27, 2026, on the QA-44 blueprint return):
 * EMT scored runs gain the real exam's shape — 10 unscored pilot
 * items per run, under a four-limb design:
 *
 *   (1) Pilots are UNIDENTIFIED in-run. Nothing in the client
 *       payload, the DOM, ordering metadata, or item shape marks
 *       one: a pilot crosses to the browser through the same
 *       toPublic() shape as a scored item, under a PRESENTATION id
 *       drawn from the bank's own id sequence (see below). The
 *       scored/pilot split exists only here, on the server.
 *   (2) The run's framing DISCLOSES their presence (the system
 *       page's lede, when a draw is active) without naming which.
 *   (3) Scoring counts the scored 150 only — gradeAttempt grades
 *       the bank exactly as before; pilot answers are graded HERE,
 *       apart, and ride the result as bonus intel for the debrief.
 *   (4) Pilot responses are recorded durably per item
 *       (lib/pilot-stats.server.ts) so difficulty/discrimination
 *       evidence accumulates. A pilot joins the scored bank only
 *       on that evidence AND Eric's accuracy pass — the promotion
 *       act is a bank landing, never this module.
 *
 * THE POOL — data/questions/emt-pilots.json, the pool of record.
 * It ships EMPTY: no Eric-passed EMT item exists outside the scored
 * bank today. The estate's candidate material — the 150 Run 8 draft
 * items (emt-draft-001…150, hidden_files/bank-growth-2026-10-23/) —
 * carries a delegated accuracy pass (Oct 25: 131 approved · 19 held,
 * the held set including 2 defective items), and its own record
 * states those are DELEGATION approvals, not Eric's passes; every
 * item's stamp still reads "draft — queue for Eric's accuracy pass".
 * Seeding this pool is therefore a deliberate act AFTER Eric's
 * accuracy pass on candidate items: drop the passed items into the
 * JSON (bank item shape verbatim, true ids intact) and the draw
 * below activates on the next run. Until then, runs present the
 * scored 150 alone, exactly as before this module existed.
 *
 * PRESENTATION IDS: a pool item's true id (emt-draft-021) never
 * crosses to the client. In-run it carries the id the bank's own
 * sequence assigns its pool position — emt-151 + pool index — the
 * same id space the bank's growth ladder already reserves for these
 * items. The mapping lives only in this module; grading translates
 * submitted presentation ids back to true ids for the stats store,
 * and the debrief (post-run, where identification is allowed)
 * renders under the presentation id the run carried.
 *
 * THE DRAW is a pure function of the pool: a seeded shuffle
 * (PILOT_DRAW_SEED) over pool positions, first PILOT_COUNT taken.
 * Fixed-seed by design — the system page serves the run set per
 * load and the run-state resume rebuilds from the served set, so
 * set membership must be stable across loads; a pool edit (seeding,
 * a promotion landing) is the deliberate act that re-draws, and it
 * re-draws for future runs only. In-flight saved runs keep the set
 * they were served; a pilot answer the current draw no longer
 * carries is simply not pilot-graded (it is not in the scored bank
 * either, so it grades as nothing — never against the score).
 */

export const PILOT_COUNT = 10;
export const PILOT_DRAW_SEED = 20261027;

export interface PilotEntry {
  /** The item's true id in the pool of record (stats/promotion key). */
  trueId: string;
  /** The id the run presents — the only id the client ever sees. */
  presentationId: string;
  /** The item under its presentation id (toPublic/grade shape). */
  question: Question;
}

const SCORED_BANK: Question[] = bankFor("emt");
const POOL: Question[] = pilotPoolData as unknown as Question[];

/** Presentation id for a pool position: emt-151 + index. */
function presentationIdFor(poolIndex: number): string {
  return `emt-${SCORED_BANK.length + 1 + poolIndex}`;
}

const ENTRIES: PilotEntry[] = POOL.map((item, i) => ({
  trueId: item.id,
  presentationId: presentationIdFor(i),
  question: { ...item, id: presentationIdFor(i) },
}));

// Fail loud at module load (the QOTD pool's discipline): a pool that
// collides with the scored bank — by true id, or by a presentation
// id a bank growth landing has since taken — must never serve.
{
  const bankIds = new Set(SCORED_BANK.map((q) => q.id));
  const seenTrue = new Set<string>();
  for (const entry of ENTRIES) {
    if (bankIds.has(entry.trueId)) {
      throw new Error(`emt-pilots pool: true id ${entry.trueId} is already in the scored bank`);
    }
    if (seenTrue.has(entry.trueId)) {
      throw new Error(`emt-pilots pool: duplicate true id ${entry.trueId}`);
    }
    seenTrue.add(entry.trueId);
    if (bankIds.has(entry.presentationId)) {
      throw new Error(
        `emt-pilots pool: presentation id ${entry.presentationId} collides with a scored bank id`,
      );
    }
  }
}

const BY_PRESENTATION_ID: Map<string, PilotEntry> = new Map(
  ENTRIES.map((e) => [e.presentationId, e]),
);

/** The run's drawn pilots — seeded, stable across loads. */
export function drawnPilots(): PilotEntry[] {
  if (ENTRIES.length === 0) return [];
  const random = seededRandom(PILOT_DRAW_SEED);
  const order = ENTRIES.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const tmp = order[i];
    order[i] = order[j];
    order[j] = tmp;
  }
  return order.slice(0, Math.min(PILOT_COUNT, order.length)).map((i) => ENTRIES[i]);
}

/** How many pilots the next EMT Exam System run carries (0 = inert). */
export function pilotRunCount(): number {
  return drawnPilots().length;
}

/** The full EMT Exam System run set: the scored bank + drawn pilots. */
export function emtSystemRunQuestions(): Question[] {
  return [...SCORED_BANK, ...drawnPilots().map((e) => e.question)];
}

/** Resolve a submitted/presentation id to its pilot entry, if it is one. */
export function pilotByPresentationId(id: string): PilotEntry | null {
  return BY_PRESENTATION_ID.get(id) ?? null;
}

export interface PilotGrade {
  presented: number;
  answered: number;
  correct: number;
  review: GradeReviewItem[];
}

/**
 * Grade the pilot limb of an EMT system submission — apart from the
 * score, under the same per-item grader (lib/tei.ts) and citation
 * cleaning the scored grader applies, so a pilot's debrief row is
 * the scored row's exact shape. Returns null when the draw is empty:
 * the result then carries no pilot field and stays byte-identical
 * to the pre-pilot contract.
 */
export function gradePilots(answers: AnswerInput[]): PilotGrade | null {
  const drawn = drawnPilots();
  if (drawn.length === 0) return null;
  const byId = new Map(answers.map((a) => [a.questionId, a]));
  let answered = 0;
  let correct = 0;
  const review = drawn.map((entry) => {
    const input = byId.get(entry.presentationId);
    if (input && (input.chosen !== null || (input.selected?.length ?? 0) > 0 || (input.order?.length ?? 0) > 0)) {
      answered += 1;
    }
    const item = gradeQuestionAnswer(entry.question, input);
    if (item.correct) correct += 1;
    return { ...item, citation: cleanCitation(item.citation) };
  });
  return { presented: drawn.length, answered, correct, review };
}
