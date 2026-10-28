import { dayDiff } from "./fsrs";

/**
 * R-7 — the FSRS × Miss Deck Fusion retention parameters (spec:
 * "Research and Intelligence - Spec - FSRS Miss Deck Fusion -
 * 2026-10-26.md" §2.3; ADOPTED at the seat, Oct 27, 2026).
 *
 * THE PARAMETERS (of record — do not re-derive):
 *  · Standing target retention: 0.90.
 *  · Inside the final 21 days before the member's declared exam
 *    date, the target tightens to 0.93.
 *  · No scheduled due day may extend past exam date − 1 day
 *    (spec §2.3: "FSRS proposes, the exam calendar disposes") —
 *    enforced by clampDueToExam while the exam is still ahead.
 *
 * TUNING LAW (of record): both figures are tunable from live usage
 * data; tuning returns are data reports, not new rulings — UNLESS a
 * change would move either figure by more than 0.02, which returns
 * to the seat as a ruling. These constants are the ONLY place the
 * figures live.
 *
 * RESOLUTION IS AT SERVE TIME: the target for a scheduling event is
 * resolved from the member's declared exam date and the day of the
 * event, every event. Nothing is stored per member and no standing
 * due day is ever rewritten by a target change — an entry's stored
 * `due` keeps the promise made when it was scheduled, and its NEXT
 * event schedules under the then-current target.
 *
 * FALLBACKS (named, deliberate):
 *  · No declared exam date → the standing 0.90. (The exam date is
 *    the member's own Profile.examDate, YYYY-MM-DD or null.)
 *  · Exam date in the past → the standing 0.90, and no clamp: the
 *    window has closed, ordinary scheduling resumes.
 *  · Boundary: exactly 21 days out is INSIDE the window (the spec
 *    says "inside the final 21 days" without splitting the boundary
 *    day; the tightening is candidate-protective, so the boundary
 *    day gets it — choice named here and in the build record).
 */

export const RETENTION_TARGET_STANDING = 0.9;
export const RETENTION_TARGET_FINAL_WINDOW = 0.93;
export const FINAL_WINDOW_DAYS = 21;

/**
 * The member's desired-retention target for a scheduling event on
 * `today` (local day string), given their declared exam date
 * (YYYY-MM-DD) or null.
 */
export function retentionTargetFor(
  examDate: string | null | undefined,
  today: string,
): number {
  if (!examDate) return RETENTION_TARGET_STANDING;
  const daysOut = dayDiff(examDate, today);
  if (daysOut >= 0 && daysOut <= FINAL_WINDOW_DAYS) {
    return RETENTION_TARGET_FINAL_WINDOW;
  }
  return RETENTION_TARGET_STANDING;
}

/**
 * The exam-calendar ceiling on a scheduled due day: while the exam
 * is still ahead (tomorrow or later), no due day extends past
 * exam date − 1 day. Returns `due` unchanged when there is no exam
 * date or the exam day has arrived/passed.
 */
export function clampDueToExam(
  due: string,
  examDate: string | null | undefined,
  today: string,
): string {
  if (!examDate) return due;
  if (dayDiff(examDate, today) < 1) return due;
  const ceiling = addDays(examDate, -1);
  return due > ceiling ? ceiling : due;
}

function pad(n: number): string {
  return (n < 10 ? "0" : "") + n;
}
function addDays(dayStr: string, n: number): string {
  const [y, m, dd] = dayStr.split("-").map(Number);
  const d = new Date(y, m - 1, dd + n);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
