/**
 * SERVER-ONLY practice-circulation exclusions (Annex #11
 * measurement integrity, Nov 1, 2026) — the serving half of
 * lib/measurement.ts. The practice faces (System sets, cite draws,
 * the IBC module quizzes) serve from the same banks the Gauge and
 * the 66 Sprint measure from; what must NOT circulate there:
 *
 *  · THE RESERVE — each Gauge track's held-out slice
 *    (reserveIdsFor), for every visitor, signed in or not: the
 *    reserve is what keeps a re-measurement draw able to run on
 *    items no amount of practice could have covered.
 *  · THE FORM-B HOLDOUT (FI-I, signed-in members) — the Form B
 *    items of every sprint enrolment whose B is still takeable
 *    (not yet submitted, and either Form A is still open or B is
 *    inside its FIX-3 window). The Sprint's reps route already
 *    excludes the live session's Form B; this extends the same
 *    hold to the open practice faces for the whole window, so the
 *    re-measurement form cannot be rehearsed anywhere practice
 *    circulates. Once B is submitted or its window closes, the
 *    items return to circulation.
 *
 * Applied at the SERVING points only — never inside bankFor /
 * bankForMode, which grading also reads: filtering there would
 * break grading of runs already taken. Best-effort: a read failure
 * degrades to the reserve alone (or nothing), never to a failed
 * page.
 */
import { isFormBWithinSprintWindow } from "./diagnostic";
import { listDiagnosticSessions } from "./diagnostic.server";
import { reserveIdsFor, RESERVE_TRACKS } from "./measurement";
import { bankFor, isHeldFromSeatingBankItem } from "./questions";
import type { CertSlug, SessionUser } from "./types";

export async function practiceExclusions(
  user: SessionUser | null,
  cert: CertSlug,
): Promise<Set<string>> {
  const out = new Set<string>();
  // Inc224: held-from-seating bank items (ff2-099, uncited pending
  // PLI) circulate on no practice face — the Exam System chooser
  // count, the cite draw, and the IBC faces all subtract this set,
  // so the roster of record (generated, untouched) never seats it.
  for (const q of bankFor(cert)) {
    if (isHeldFromSeatingBankItem(q)) out.add(q.id);
  }
  if ((RESERVE_TRACKS as readonly string[]).includes(cert)) {
    for (const id of reserveIdsFor(cert)) out.add(id);
  }
  if (user && cert === "fi1") {
    try {
      const now = new Date().toISOString();
      for (const session of await listDiagnosticSessions(user)) {
        if (session.submissions.B) continue;
        const a = session.submissions.A;
        if (a && !isFormBWithinSprintWindow(a.submittedAt, now)) continue;
        for (const id of session.forms.B.itemIds) out.add(id);
      }
    } catch (e) {
      console.error(
        `[measurement] form-B holdout read failed for ${user.id}: ${
          e instanceof Error ? e.message : String(e)
        }`,
      );
    }
  }
  return out;
}

/** Filter a served practice set against the exclusions — the one
 *  shape every serving point applies. */
export function withoutExcluded<T extends { id: string }>(
  items: readonly T[],
  excluded: ReadonlySet<string>,
): T[] {
  if (excluded.size === 0) return [...items];
  return items.filter((q) => !excluded.has(q.id));
}
