/**
 * The recorded one-way interview — the AUTHORED question set,
 * STAGED (A2 build, Oct 31, 2026).
 *
 * ⚠ DRAFT — GREY, UNPASSED. This set is authored content: it
 * stages here for Eric's accuracy pass, in the estate's standing
 * Step-6 form. It is imported by NOTHING the player serves — the
 * served face (lib/oneway-data.ts + components/OneWayRecorder.tsx)
 * runs its labeled FIXTURE prompts while this gate stands open,
 * and this set loads only on the pass, by the Step-7 import act,
 * exactly as staged. Never edit this file to "fix" a served
 * prompt; the served prompts are fixtures and live elsewhere.
 *
 * THE FORM THE SET IS AUTHORED FOR (R&I's hiring-process team
 * brief, Oct 31, 2026 — the documented NTN pre-recorded online
 * interview, hedged per posting): a short set of questions, each
 * answered on camera in one fixed short window (~2 minutes), no
 * panel present, no follow-up, no reaction to read — the
 * recording is scored later by raters who were not in the room.
 * East Pierce's published form runs 5 questions × 2 minutes;
 * Medford runs 6 questions. This set is authored at 6 × 120 s.
 *
 * Sourcing: every prompt is original Desk wording written to the
 * brief's convergent question families (the categories real
 * boards draw from) — no department's actual questions (none
 * publish them), no frequency claims.
 */

export interface OneWayQuestion {
  id: string;
  family: string;
  prompt: string;
  /** The fixed answer window for this question, in seconds. */
  windowSec: 120;
}

export const ONEWAY_STAGED_QUESTIONS: readonly OneWayQuestion[] = [
  {
    id: "ow-s1",
    family: "Opening",
    prompt: "Tell us who you are — and why you are standing, on camera, for this department.",
    windowSec: 120,
  },
  {
    id: "ow-s2",
    family: "Preparation",
    prompt: "What have you done to prepare for this job that nobody assigned you to do?",
    windowSec: 120,
  },
  {
    id: "ow-s3",
    family: "Situational judgment",
    prompt:
      "You arrive first at an emergency scene — off duty, in your own car, with no equipment. Walk us through your first two minutes.",
    windowSec: 120,
  },
  {
    id: "ow-s4",
    family: "Ethics & integrity",
    prompt:
      "A firefighter you respect tells a story in the day room that you know is not true. What happens next — and what is your part in it?",
    windowSec: 120,
  },
  {
    id: "ow-s5",
    family: "Teamwork & station life",
    prompt:
      "Tell us about a time a team you were on started to come apart. What did you do, and what did it cost you?",
    windowSec: 120,
  },
  {
    id: "ow-s6",
    family: "Closing",
    prompt: "You have the last word. What should the people scoring this recording remember about you?",
    windowSec: 120,
  },
];
