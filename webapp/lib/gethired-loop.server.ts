/**
 * SERVER-ONLY Get Hired loop bookkeeping (Wave 2a + Addendum 2).
 *
 * TERMINAL-STATUS RECONCILIATION. The write paths keep the statuses
 * the design names at each step (a submitted run sits in
 * awaiting_letter for EVERY outcome — the wait is blind; a graded
 * resume sits in band_issued). But a loop system needs finished runs
 * to release the one-live-run slot, and GH_TERMINAL_STATUSES is the
 * seam's fixed list (screened_out · completed · abandoned). So the
 * read paths reconcile LAZILY, from revealed facts only:
 *  · awaiting_letter + Letter 1 revealed + terminal outcome
 *    (screen-fail or integrity) → screened_out.
 *  · band_issued with Band 1–3 → completed (Bands 1–3 route to help
 *    and the next loop; only Band 4 continues, to the interview).
 *  · interview_done with a Hold / Not Selected readout → completed.
 *  · interview_invited whose interview record is closed not-taken —
 *    or still "open" past its expiry with no submitted result —
 *    → completed (RT-05: the not-taken close. The band stands, the
 *    loop ends, the member can draw again. Before this branch, an
 *    expired interview left the run non-terminal forever and locked
 *    the account out of the game permanently.)
 * A reconciliation never fires on an unrevealed verdict, and never
 * touches a run whose arc is still open. This is an adaptation of the
 * storage dialect to the loop law (§3.8: a loop is a new run under a
 * fresh access check) — recorded here because the seam's status list
 * itself is not ours to change.
 *
 * RESTART INFO. restartForRun() pairs a stored run with its sealed
 * view and derives the Addendum-2 restart block (reason + weakest
 * dimension) — computed server-side because the sealed view alone
 * doesn't carry the mechanics breakdown the comparison needs.
 */
import type { SessionUser } from "./types";
import {
  getInterview,
  listLetters,
  listRuns,
  saveInterview,
  updateRun,
  type GhRunRecord,
} from "./gethired.server";
import { parseSession } from "./gethired-interview";
import {
  isLetter1Revealed,
  readBandRound,
  readScreenResult,
  restartInfoForView,
  sealedRunViewForStored,
  type GhRestartInfo,
} from "./gethired-view";
import type { InterviewScoreResult } from "./gethired";

export async function reconcileRunStatuses(user: SessionUser): Promise<void> {
  const runs = await listRuns(user, 50);
  const now = new Date();
  for (const run of runs) {
    try {
      if (run.status === "awaiting_letter") {
        const screen = readScreenResult(run.screenJson);
        if (screen && (!screen.screen.passed || screen.integrityFail)) {
          const letters = await listLetters(user, run.id);
          if (isLetter1Revealed(run, letters, now)) {
            await updateRun(user, run.id, { status: "screened_out" });
          }
        }
      } else if (run.status === "band_issued") {
        if (run.finalBand === 1 || run.finalBand === 2 || run.finalBand === 3) {
          await updateRun(user, run.id, { status: "completed" });
        }
      } else if (run.status === "interview_invited") {
        // RT-05 — the not-taken close. A Band 4 run whose interview
        // window lapses unsubmitted must END: band stands, loop
        // closes, the one-live-run slot releases. The session is
        // stamped not_taken here (the same close the interview GET
        // performs) so every surface reads one record.
        const interview = await getInterview(user, run.id);
        const session = interview ? parseSession(interview.questionsJson) : null;
        if (interview && session && !interview.resultJson) {
          const expiredOpen =
            session.status === "open" && Date.parse(session.expiresAt) <= now.getTime();
          if (session.status === "not_taken" || expiredOpen) {
            if (session.status === "open") {
              await saveInterview(user, {
                runId: run.id,
                questionsJson: { ...session, status: "not_taken" as const },
                answersJson: interview.answersJson,
                resultJson: interview.resultJson,
                id: interview.id,
              });
            }
            await updateRun(user, run.id, { status: "completed" });
          }
        }
      } else if (run.status === "interview_done") {
        const interview = await getInterview(user, run.id);
        const score = (interview?.resultJson ?? null) as InterviewScoreResult | null;
        if (score && score.outcome !== "advance") {
          await updateRun(user, run.id, { status: "completed" });
        }
      }
    } catch {
      // Reconciliation is bookkeeping: a failure here must never break
      // the read that triggered it. The next read retries.
    }
  }
}

/**
 * The account's in-game review history, read off the stored band
 * rounds: how many in-game E5(b) reviews have actually RUN (a stored
 * review on a band round), and when the latest one issued (the run's
 * resume reveal stamp). The resume route's eligibility ladder reads
 * this: never reviewed → the first is free (E-2); PLUS → one per
 * term month. A round whose review provider was unavailable stored
 * reviewBasis "none" with no review — it does not burn the free
 * first, because no review ran.
 */
export async function inGameReviewHistory(
  user: SessionUser,
): Promise<{ count: number; lastAt: string | null }> {
  const runs = await listRuns(user, 100);
  let count = 0;
  let lastAt: string | null = null;
  for (const run of runs) {
    const bandRound = readBandRound(run.screenJson);
    if (bandRound && bandRound.review) {
      count++;
      const at = run.resumeRevealAt ?? run.updatedAt;
      if (!lastAt || at > lastAt) lastAt = at;
    }
  }
  return { count, lastAt };
}

/* ------------------------------------------------------------------ */
/* RT-09 — the abandon budget. A drawn posting is a public job ad,    */
/* but costless instant draw→abandon cycling enumerated the whole     */
/* 12-posting pool (instructions + gates) for free. Ruling: at most   */
/* 3 abandons per rolling 24h per account; a draw beyond the budget  */
/* is refused with the DATE/TIME the next draw opens (never a         */
/* countdown). The stamp read here is the run record's own updatedAt  */
/* — server-written by updateRun on every write in both backends,    */
/* and an abandoned run is terminal (nothing writes it afterwards),  */
/* so for abandoned runs updatedAt IS the server abandon stamp.       */
/* Abandoned postings themselves stay out of the player's pool until  */
/* the pool cycles — the draw route's exclusion reads every run the   */
/* account has ever drawn, abandoned included (verified, RT-09a).    */
/* ------------------------------------------------------------------ */

export const ABANDON_BUDGET_LIMIT = 3;
export const ABANDON_BUDGET_WINDOW_MS = 24 * 3600 * 1000;

export interface AbandonBudget {
  used: number;
  limit: number;
  /** ISO instant the next draw opens (oldest in-window abandon
   *  + 24h); null while the budget has room. */
  nextDrawAt: string | null;
}

export async function abandonBudget(user: SessionUser, now: Date = new Date()): Promise<AbandonBudget> {
  const runs = await listRuns(user, 200);
  const stamps = runs
    .filter((r) => r.status === "abandoned")
    .map((r) => Date.parse(r.updatedAt))
    .filter((t) => Number.isFinite(t) && now.getTime() - t < ABANDON_BUDGET_WINDOW_MS && t <= now.getTime())
    .sort((a, b) => a - b);
  const used = stamps.length;
  return {
    used,
    limit: ABANDON_BUDGET_LIMIT,
    nextDrawAt:
      used >= ABANDON_BUDGET_LIMIT
        ? // The draw reopens when enough stamps age out to drop the
          // in-window count below the limit: the (used − limit)-th
          // oldest stamp is the one whose expiry does that.
          new Date(stamps[used - ABANDON_BUDGET_LIMIT] + ABANDON_BUDGET_WINDOW_MS).toISOString()
        : null,
  };
}

/** The restart block data for one stored run, or null when the run
 *  isn't a revealed terminal loop. */
export async function restartForRun(
  user: SessionUser,
  run: GhRunRecord,
): Promise<GhRestartInfo | null> {
  const [letters, interview] = await Promise.all([
    listLetters(user, run.id),
    getInterview(user, run.id),
  ]);
  const view = sealedRunViewForStored(run, letters, interview);
  return restartInfoForView(view, {
    screen: readScreenResult(run.screenJson),
    bandRound: readBandRound(run.screenJson),
  });
}
