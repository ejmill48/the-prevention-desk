/**
 * FSRS-6 — the scheduler core (Rail #44, Oct 27, 2026).
 *
 * A faithful TypeScript port of the FSRS-6 memory model as specified
 * by the reference implementation: open-spaced-repetition/py-fsrs,
 * `fsrs/scheduler.py` (FSRS-6) — the 21-parameter model with the
 * trainable decay w[20]. Formulas ported function-for-function:
 * initial stability/difficulty, retrievability, next difficulty
 * (linear damping + mean reversion), next recall/forget stability,
 * short-term (same-day) stability, and the day interval at the
 * desired retention. The differential harness
 * (scripts/fsrs-missdeck-audit.mjs) pins this port against the
 * reference implementation's own outputs on scripted review
 * sequences; any drift fails the audit.
 *
 * DAY-GRANULAR PROJECTION: the reference scheduler works on
 * datetimes with minute-scale learning steps. The Desk's surfaces
 * (the Miss Deck pile) are day-granular, so the scheduler runs in
 * the reference's supported empty-steps configuration
 * (learning_steps = (), relearning_steps = ()): every review lands
 * directly in the Review state with a whole-day interval, and the
 * elapsed time between reviews is whole days between local day
 * strings. Fuzzing is OFF — a member's due day is a promise, never
 * a dice roll.
 *
 * F-3 RE-OPEN TRIGGER (chair ruling: ACCEPT THE GRAIN, DELEGATED,
 * Oct 27, 2026): the day-granular projection's divergence from
 * timestamp-exact FSRS is bounded ONLY while reviews are served
 * from due entries — if any future surface lets a member re-answer
 * non-due pile entries at will (a whole-pile / "drill the whole
 * pile" mode), F-3 RE-OPENS and the store moves to timestamps in
 * that same act.
 */

/** FSRS-6 default parameters (py-fsrs DEFAULT_PARAMETERS, w[0..20]). */
export const FSRS6_PARAMETERS: readonly number[] = [
  0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666,
  0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912,
  0.0658, 0.1542,
];

/** The model's default desired retention — also the R-7 standing
 *  target (lib/retention-target.ts). Kept as the default argument
 *  everywhere so un-parameterized callers keep pinned behavior. */
export const FSRS6_DESIRED_RETENTION = 0.9;
export const FSRS6_MAXIMUM_INTERVAL_DAYS = 36500;

const W = FSRS6_PARAMETERS;
const DECAY = -W[20];
const FACTOR = 0.9 ** (1 / DECAY) - 1;
const STABILITY_MIN = 0.001; // py-fsrs STABILITY_MIN

export type FsrsRating = 1 | 2 | 3 | 4; // Again · Hard · Good · Easy

export interface FsrsState {
  /** Stability (days). */
  s: number;
  /** Difficulty, 1..10. */
  d: number;
  /** Local day string of the last review event. */
  lastDay: string;
  /** Total review events applied (graded misses + deck re-answers). */
  reps: number;
  /** Review events rated Again. */
  lapses: number;
}

function clampDifficulty(d: number): number {
  return Math.min(Math.max(d, 1), 10);
}
function clampStability(s: number): number {
  return Math.max(s, STABILITY_MIN);
}

/** S0(G) = w[G-1] (py-fsrs _initial_stability). */
export function initialStability(rating: FsrsRating): number {
  return clampStability(W[rating - 1]);
}

/** D0(G) = w[4] − e^(w[5]·(G−1)) + 1 (py-fsrs _initial_difficulty). */
export function initialDifficulty(rating: FsrsRating, clamp = true): number {
  const d = W[4] - Math.exp(W[5] * (rating - 1)) + 1;
  return clamp ? clampDifficulty(d) : d;
}

/** R(t, S) = (1 + FACTOR · t/S)^DECAY (py-fsrs get_card_retrievability). */
export function retrievability(stability: number, elapsedDays: number): number {
  const t = Math.max(0, elapsedDays);
  return (1 + (FACTOR * t) / stability) ** DECAY;
}

/**
 * Whole-day interval at the desired retention (py-fsrs _next_interval):
 * round(S/FACTOR · (r^(1/DECAY) − 1)), at least 1, at most the maximum.
 *
 * R-7 (FSRS × Miss Deck Fusion, adopted at the seat Oct 27, 2026):
 * the desired retention is a per-member target, not a model constant.
 * The parameter defaults to FSRS6_DESIRED_RETENTION (0.9 — the
 * standing target), so every caller that passes nothing gets exactly
 * the pre-fusion behavior the differential audit pins. Callers that
 * serve a member resolve the target through lib/retention-target.ts
 * (0.90 standing · 0.93 inside the final 21 days before the member's
 * declared exam date) and pass it in.
 */
export function nextIntervalDays(
  stability: number,
  desiredRetention: number = FSRS6_DESIRED_RETENTION,
): number {
  const days = Math.round(
    (stability / FACTOR) * (desiredRetention ** (1 / DECAY) - 1),
  );
  return Math.min(Math.max(days, 1), FSRS6_MAXIMUM_INTERVAL_DAYS);
}

/** Same-day stability (py-fsrs _short_term_stability). */
export function shortTermStability(stability: number, rating: FsrsRating): number {
  let inc = Math.exp(W[17] * (rating - 3 + W[18])) * stability ** -W[19];
  if (rating >= 2) inc = Math.max(inc, 1.0);
  return clampStability(stability * inc);
}

/** Next difficulty (py-fsrs _next_difficulty: damping + mean reversion). */
export function nextDifficulty(difficulty: number, rating: FsrsRating): number {
  const delta = -(W[6] * (rating - 3));
  const damped = difficulty + ((10.0 - difficulty) * delta) / 9.0;
  const reverted = W[7] * initialDifficulty(4, false) + (1 - W[7]) * damped;
  return clampDifficulty(reverted);
}

/** Post-lapse stability (py-fsrs _next_forget_stability). */
export function nextForgetStability(
  difficulty: number,
  stability: number,
  r: number,
): number {
  const longTerm =
    W[11] *
    difficulty ** -W[12] *
    ((stability + 1) ** W[13] - 1) *
    Math.exp((1 - r) * W[14]);
  const shortTermCap = stability / Math.exp(W[17] * W[18]);
  return Math.min(longTerm, shortTermCap);
}

/** Post-recall stability (py-fsrs _next_recall_stability). */
export function nextRecallStability(
  difficulty: number,
  stability: number,
  r: number,
  rating: FsrsRating,
): number {
  const hardPenalty = rating === 2 ? W[15] : 1;
  const easyBonus = rating === 4 ? W[16] : 1;
  return (
    stability *
    (1 +
      Math.exp(W[8]) *
        (11 - difficulty) *
        stability ** -W[9] *
        (Math.exp((1 - r) * W[10]) - 1) *
        hardPenalty *
        easyBonus)
  );
}

/** Whole days between two local day strings ("YYYY-MM-DD"). */
export function dayDiff(laterDay: string, earlierDay: string): number {
  const n = (day: string) => {
    const [y, m, d] = day.split("-").map(Number);
    return Math.floor(Date.UTC(y, (m ?? 1) - 1, d ?? 1) / 86_400_000);
  };
  return n(laterDay) - n(earlierDay);
}

export interface FsrsReviewResult {
  state: FsrsState;
  /** Whole days until the card comes due again. */
  intervalDays: number;
}

/**
 * Apply one review event — the day-granular projection of py-fsrs
 * review_card with learning/relearning steps disabled. Stability is
 * updated with the PRE-review difficulty; difficulty updates after,
 * exactly as the reference orders it. A null prev is a card's first
 * event: initial stability/difficulty from the rating.
 */
export function reviewFsrs(
  prev: FsrsState | null,
  rating: FsrsRating,
  today: string,
  desiredRetention: number = FSRS6_DESIRED_RETENTION,
): FsrsReviewResult {
  if (!prev) {
    const s = initialStability(rating);
    const state: FsrsState = {
      s,
      d: initialDifficulty(rating),
      lastDay: today,
      reps: 1,
      lapses: rating === 1 ? 1 : 0,
    };
    return { state, intervalDays: nextIntervalDays(s, desiredRetention) };
  }
  const elapsed = Math.max(0, dayDiff(today, prev.lastDay));
  let s: number;
  if (elapsed < 1) {
    s = shortTermStability(prev.s, rating);
  } else {
    const r = retrievability(prev.s, elapsed);
    s =
      rating === 1
        ? clampStability(nextForgetStability(prev.d, prev.s, r))
        : clampStability(nextRecallStability(prev.d, prev.s, r, rating));
  }
  const state: FsrsState = {
    s,
    d: nextDifficulty(prev.d, rating),
    lastDay: today,
    reps: prev.reps + 1,
    lapses: prev.lapses + (rating === 1 ? 1 : 0),
  };
  return { state, intervalDays: nextIntervalDays(s, desiredRetention) };
}
