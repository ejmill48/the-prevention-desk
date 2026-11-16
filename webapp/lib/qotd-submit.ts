/**
 * The Daily Size-Up graded submission — input grammar (QOTD
 * gate-at-submit conform, Eric's ruling via the seat, Oct 30, 2026:
 * REQUIRE SIGN-IN TO SUBMIT).
 *
 * The ruled disposition: an anonymous visitor may VIEW and TRY the
 * day's question (read it, pick an answer on the device); the GRADED
 * SUBMISSION — the act that reveals the grade and counts — requires
 * a signed-in account. This module is the submission's whole input
 * shape, kept beside lib/rep-log.ts's grammar in the same posture:
 *
 * The body carries ONLY the pick. It cannot carry the question, the
 * day, the answer, or any identity — the route resolves the day's
 * question server-side (lib/questions.qotdToday, the canonical pick)
 * and the member from the server access seam, so a crafted body can
 * neither submit against another day's question nor name another
 * member. Unknown fields are refused, not ignored.
 */

export interface QotdSubmitInput {
  /** Index into today's options, as rendered. Bounded again at the
   *  route against the day's actual option count. */
  picked: number;
}

export type QotdSubmitParse =
  | { ok: true; input: QotdSubmitInput }
  | { ok: false; error: string };

export function parseQotdSubmitInput(raw: unknown): QotdSubmitParse {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "body must be an object" };
  }
  const keys = Object.keys(raw as Record<string, unknown>);
  if (keys.length !== 1 || keys[0] !== "picked") {
    return {
      ok: false,
      error: "only 'picked' is accepted — the day, the question, and the member are resolved server-side",
    };
  }
  const picked = (raw as { picked: unknown }).picked;
  if (typeof picked !== "number" || !Number.isInteger(picked) || picked < 0 || picked > 9) {
    return { ok: false, error: "picked must be an option index" };
  }
  return { ok: true, input: { picked } };
}

/** One recorded graded submission, as the log keeps it. Metadata
 *  only: the member key (the account's auth id), the canonical QOTD
 *  day number, the question's id, the pick, and the grade the server
 *  computed. No device data, no email, no name, no free text. */
export interface QotdSubmission {
  memberKey: string;
  day: number;
  questionId: string;
  picked: number;
  correct: boolean;
  at: string;
}
