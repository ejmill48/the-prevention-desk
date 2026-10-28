import type { PublicQuestion } from "./types";

/**
 * Per-run shuffling for the paid practice sets (Exam System + Timed Run).
 *
 * Design (Retention audit F1/F2 fix, Oct 17, 2026): the run is a pure
 * function of (questions, seed). The practice pages render at request time
 * and hand QuizEngine a fresh random seed per page load; the SAME seed
 * produces the SAME shuffled run during SSR and during client hydration,
 * so there is no hydration mismatch and no client/server divergence.
 *
 * Grading safety: the shuffle is presentation-only. The permutation maps
 * each displayed option back to its index in the bank's original option
 * order, and QuizEngine records answers in ORIGINAL bank index space —
 * the /api/grade request is exactly the contract that existed before the
 * shuffle. The permutation itself carries no key information: it says
 * where options moved, never which one is correct (PublicQuestion has no
 * answerIndex, and the bank stays on the server).
 */

export interface ShuffledRun {
  /** Questions in display order, each with its options permuted. */
  questions: PublicQuestion[];
  /** optionPerms[questionId][displayIndex] = original (bank) option index. */
  optionPerms: Record<string, number[]>;
}

/** mulberry32 — small deterministic PRNG; same seed, same stream. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher–Yates over index positions, driven by the supplied stream. */
function shuffledIndices(length: number, random: () => number): number[] {
  const idx = Array.from({ length }, (_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const tmp = idx[i];
    idx[i] = idx[j];
    idx[j] = tmp;
  }
  return idx;
}

/**
 * Build one shuffled run from a public question set. Question order is
 * permuted, and each question's options are permuted independently.
 * The input array and its questions are not mutated.
 */
export function buildShuffledRun(questions: PublicQuestion[], seed: number): ShuffledRun {
  const random = seededRandom(seed);
  const questionOrder = shuffledIndices(questions.length, random);
  const optionPerms: Record<string, number[]> = {};
  const shuffled = questionOrder.map((qi) => {
    const q = questions[qi];
    const perm = shuffledIndices(q.options.length, random);
    optionPerms[q.id] = perm;
    return { ...q, options: perm.map((oi) => q.options[oi]) };
  });
  return { questions: shuffled, optionPerms };
}

/** A fresh run seed (server, request time). */
export function newRunSeed(): number {
  return Math.floor(Math.random() * 0x7fffffff);
}
