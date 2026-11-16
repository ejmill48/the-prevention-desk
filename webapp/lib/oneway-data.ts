/**
 * The recorded one-way interview — practice form data (A2 build,
 * Oct 31, 2026; the candidate route's four charges, adopted at the
 * seat against R&I's hiring-process team brief).
 *
 * THE FORM: some postings now route candidates through a testing
 * vendor's pre-recorded online interview before any live board —
 * NTN's is the documented form (~15 minutes total, recorded,
 * valid 1 year; East Pierce runs 5 questions × 2 minutes, Medford
 * 6 questions — the posting and the vendor set the details). The
 * shape that matters for preparation: one question, one FIXED
 * short window, no panel in the room, no follow-up, no reaction
 * to read — the recording is scored later by raters who were not
 * there. This module serves the prep form that rehearses exactly
 * that shape, seated on the Interviews page beside the recorder
 * and the practice set.
 *
 * THE ACCURACY GATE (the slate discipline, applied whole): the
 * AUTHORED question set stands STAGED in lib/oneway-data-staged.ts
 * (GREY — Eric's accuracy pass), imported by nothing served. What
 * the player serves while the gate stands open is the FIXTURE set
 * below: plain calibration prompts, labeled fixture on their
 * face, which teach the mechanic (the window, the silence, the
 * single take) and assert no doctrine and no department's
 * questions. The gate state rides as data, so the face prints its
 * true state from this same source.
 *
 * PRIVACY POSTURE (the form's own law, printed on its face):
 * nothing is saved, sent, or scored. Takes live in the member's
 * browser memory for the session and are gone when the page is
 * left. There is no account gate because there is nothing to
 * attach to an account — unlike the recorder beside it, which
 * saves to the member's shelf under its consent.
 */

import type { OneWayQuestion } from "./oneway-data-staged";

export type { OneWayQuestion };

/** The fixed answer window, per question — the form's whole
 *  discipline. Matches the documented per-question window. */
export const ONEWAY_WINDOW_SEC = 120;

/** The accuracy gate, carried as data (the tic-data.ts pattern).
 *  State "open": the authored set is staged GREY and the fixtures
 *  serve. The load act (Step 7) flips this when Eric's pass lands. */
export const ONEWAY_GATE: { step: string; state: "open" | "passed"; note: string } = {
  step: "Eric's accuracy pass on the authored question set",
  state: "open",
  note: "The authored set (lib/oneway-data-staged.ts) is staged GREY. Fixture prompts serve until the pass and the load.",
};

/** The fixture prompts — calibration questions for the instrument,
 *  labeled fixture wherever they print. They carry no doctrine,
 *  mirror no department's questions, and retire to the audit
 *  corpus when the authored set loads. */
export const ONEWAY_FIXTURE_QUESTIONS: readonly OneWayQuestion[] = [
  {
    id: "ow-f1",
    family: "Fixture",
    prompt: "Fixture prompt — introduce yourself to the camera.",
    windowSec: 120,
  },
  {
    id: "ow-f2",
    family: "Fixture",
    prompt: "Fixture prompt — describe a job you have held, and what it taught you.",
    windowSec: 120,
  },
  {
    id: "ow-f3",
    family: "Fixture",
    prompt: "Fixture prompt — talk about a time you had to learn something quickly.",
    windowSec: 120,
  },
  {
    id: "ow-f4",
    family: "Fixture",
    prompt: "Fixture prompt — describe how you handle a disagreement with a coworker.",
    windowSec: 120,
  },
  {
    id: "ow-f5",
    family: "Fixture",
    prompt: "Fixture prompt — explain why steady, ordinary preparation matters.",
    windowSec: 120,
  },
  {
    id: "ow-f6",
    family: "Fixture",
    prompt: "Fixture prompt — close with anything you want the viewer to remember.",
    windowSec: 120,
  },
];

/** The set the player serves today: the fixtures, while the gate
 *  stands open. On the load act this points at the staged export
 *  (the Step-7 import), and the fixtures retire. */
export const ONEWAY_SERVED_QUESTIONS: readonly OneWayQuestion[] = ONEWAY_FIXTURE_QUESTIONS;
