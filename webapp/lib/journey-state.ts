"use client";

/**
 * FI-I journey checkpoint state — Website Construction Increment 10.
 *
 * The device-local record for the FI-I journey runtime's
 * observation checkpoints (the AdvExp19 walkthrough checkpoints
 * named in the FI-I Integrated Journey Bundle's companion record).
 * Same contracts as the practice store (lib/practice-state.ts):
 *
 *  - ONE localStorage key, ONE setItem per write — failed writes
 *    are atomic and never throw; saves return { saved, saveError }
 *    for visible feedback with retry.
 *  - One record per checkpoint ID — re-saving a checkpoint updates
 *    its record in place (idempotent by checkpoint identity).
 *  - Records carry serverVerified: false / credentialAward: false.
 *    The verdicts are the learner's own observation self-check
 *    against the bundle's LAB-FI1-01 rubric postures (Pass / Needs
 *    Coaching) — they are NOT instructor observations, NOT the
 *    bundle's serial acceptance test (which runs against the
 *    joined Expo build and remains owed), and not scored.
 */
export const JOURNEY_STATE_KEY = "tpd_fi1_journey_state_v1";

export type JourneyVerdict = "pass" | "needs-coaching";

export interface CheckpointRecord {
  checkpointId: string;
  observation: string;
  verdict: JourneyVerdict;
  at: string;
  serverVerified: false;
  credentialAward: false;
}

export interface JourneyState {
  checkpoints: Record<string, CheckpointRecord>;
}

export interface SaveResult {
  saved: boolean;
  saveError: string | null;
}

function readState(): JourneyState {
  try {
    const raw = window.localStorage.getItem(JOURNEY_STATE_KEY);
    if (!raw) return { checkpoints: {} };
    const parsed = JSON.parse(raw) as Partial<JourneyState>;
    if (!parsed || typeof parsed !== "object" || typeof parsed.checkpoints !== "object" || parsed.checkpoints === null) {
      return { checkpoints: {} };
    }
    return { checkpoints: parsed.checkpoints as JourneyState["checkpoints"] };
  } catch {
    return { checkpoints: {} };
  }
}

export function loadJourneyState(): JourneyState {
  try {
    return readState();
  } catch {
    return { checkpoints: {} };
  }
}

/** Save (or update in place) one checkpoint's observation record. */
export function saveCheckpoint(checkpointId: string, observation: string, verdict: JourneyVerdict): SaveResult {
  try {
    const state = readState();
    state.checkpoints = {
      ...state.checkpoints,
      [checkpointId]: {
        checkpointId,
        observation,
        verdict,
        at: new Date().toISOString(),
        serverVerified: false as const,
        credentialAward: false as const,
      },
    };
    window.localStorage.setItem(JOURNEY_STATE_KEY, JSON.stringify(state));
  } catch {
    return {
      saved: false,
      saveError:
        "This device's storage refused the write (unavailable or full). The checkpoint was not recorded.",
    };
  }
  try {
    window.dispatchEvent(new Event("pd-journey-state"));
  } catch {
    /* the write landed; a missing UI refresh is not a save failure */
  }
  return { saved: true, saveError: null };
}
